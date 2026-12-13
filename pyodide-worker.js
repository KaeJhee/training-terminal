/* Pyodide runs in this worker so a Python infinite loop can be terminated
   from the main thread.

   Protocol
   - The page posts one {kind:'connect', port} message on the worker's own
     channel. Everything after that goes over that private MessagePort:
     the page sends {id, kind, ...} and this file replies {id, kind, ...}.
   - This worker never sees expected answers. It runs setup + learner code,
     reads the value the assertion names, and returns plain data. The page
     compares it with the expected value. Learner code can therefore not
     forge a pass by patching anything in here.

   Integrity
   - pyodide.js and pyodide.asm.js are fetched with their sha384 SRI and run
     from Blob URLs (indirect-eval fallback, same bytes), so the bytes that
     were verified are the bytes that run.
   - pyodide.asm.wasm, python_stdlib.zip, and pyodide-lock.json are fetched
     by Pyodide itself; a fetch wrapper adds their SRI while loadPyodide runs.
     Packages from the lock file are verified by Pyodide's own lock-file hashes.

   Privacy from learner code
   - Everything lives inside this IIFE. Python can reach the worker's global
     scope through `import js`, but not the port, the helpers, or the reset
     hook below. Replies use a postMessage bound before any learner code ran.
   - Python builtins are restored to their post-boot snapshot before every
     run, so `builtins.len = ...` in one submission cannot leak into the next.
     sys.modules is not reset; a learner can still monkeypatch a stdlib module
     for later runs of their own code. That cannot forge a pass because
     grading happens on the page. */
(function () {
  'use strict';

  const G = self;
  const realFetch = G.fetch.bind(G);
  const realImportScripts = G.importScripts.bind(G);
  const ObjectKeys = Object.keys;
  const isArray = Array.isArray;
  const StringCtor = String;

  // Generated: build.py copies src/grade-helpers.js between these markers.
  // Edit that file, not this block. Only cleanError is used here, with
  // 'tail': a Python traceback ends with the line that names the error.
  /*@GRADE_HELPERS*/
  // grade-helpers.js — the one copy of deepEq / truncate / cleanError.
  //
  // build.py pastes this file, indented to match, in three places:
  //   - src/index.template.html and src/js-worker.js: in place of a line that
  //     holds only the GRADE_HELPERS marker comment (at build time);
  //   - pyodide-worker.js, which ships as written: between its GRADE_HELPERS
  //     and END_GRADE_HELPERS marker lines, rewritten in place.
  // Edit this file, then run `python build.py`. `build.py --check` fails while
  // pyodide-worker.js holds an older copy. tests/answer_leak.mjs and
  // tests/rust_engine_parity.py load the helpers from this file too.
  //
  // The helpers live in their own closure and capture the built-ins they use
  // when this text runs. In the workers that is at boot, before learner code,
  // so learner code that replaces String or Object.keys cannot change them.
  const { deepEq, truncate, cleanError } = (function () {
    'use strict';
    const StringCtor = String;
    const ObjectKeys = Object.keys;
    const isArray = Array.isArray;
    const abs = Math.abs;

    // Structural equality for graded values: arrays by index, plain objects by
    // own enumerable keys, everything else by ===.
    //
    // Numbers: equal under === unless `tol` is a positive number, then equal
    // when |a - b| < tol. The two graders that call this differ on purpose:
    //   - Python passes 1e-9. Values arrive as converted Python floats, and an
    //     answer that sums or divides in a different order than the key can
    //     differ in the last bits; that should not fail a right answer.
    //   - JavaScript passes nothing (strict). Its float questions use an
    //     `approx` assertion with an explicit `tol`; a binding/call answer must
    //     match exactly, as it always has.
    // Before v4.2 these were two functions (deepEq, jsDeepEq) that differed only
    // in that line. Grading is unchanged for both tracks.
    function deepEq(a, b, tol) {
      if (a === b) return true;
      if (typeof a !== typeof b) return false;
      if (a === null || b === null) return a === b;
      if (isArray(a)) {
        if (!isArray(b) || a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) if (!deepEq(a[i], b[i], tol)) return false;
        return true;
      }
      if (typeof a === 'object') {
        const ak = ObjectKeys(a), bk = ObjectKeys(b);
        if (ak.length !== bk.length) return false;
        for (const k of ak) if (!deepEq(a[k], b[k], tol)) return false;
        return true;
      }
      if (typeof a === 'number' && typeof b === 'number') return tol > 0 && abs(a - b) < tol;
      return false;
    }

    // Shorten text for a one-line message: at most n characters, ending in an
    // ellipsis (U+2026) when cut.
    function truncate(s, n = 120) {
      s = StringCtor(s);
      return s.length > n ? s.slice(0, n - 1) + '\u2026' : s;
    }

    // An error as at most 3 non-empty lines, joined with the indent the
    // terminal uses for continuation lines. `keep` picks which 3:
    //   'head' (default) — JavaScript: the message leads with the useful line.
    //   'tail'           — Python: a traceback ends with `Type: message`, and
    //                      its first line is always "Traceback (most recent
    //                      call last):".
    function cleanError(e, keep) {
      const msg = StringCtor((e && e.message) || e);
      const lines = msg.split('\n').map((l) => l.trimEnd()).filter((l) => l.length);
      return (keep === 'tail' ? lines.slice(-3) : lines.slice(0, 3)).join('\n   ');
    }

    return { deepEq, truncate, cleanError };
  })();
  /*@END_GRADE_HELPERS*/

  let pyodide = null;
  let resetRun = null;   // PyProxy: restores builtins, installs fresh stdout, returns it
  let send = null;       // bound MessagePort.postMessage
  let connected = false;

  function pyToJs(val) {
    // Pyodide turns Python None into JS undefined. Graders compare against null.
    if (val === undefined || val === null) return null;
    if (typeof val === 'object' && typeof val.toJs === 'function') {
      let js;
      try {
        js = val.toJs({ dict_converter: Object.fromEntries });
      } finally {
        try { if (typeof val.destroy === 'function' && js !== val) val.destroy(); } catch (_) {}
      }
      if (js === undefined || js === null) return null;
      return js;
    }
    return val;
  }

  function isPyProxy(v) {
    try {
      const P = pyodide && pyodide.ffi && pyodide.ffi.PyProxy;
      return !!(P && v instanceof P);
    } catch (_) { return false; }
  }

  /* Reduce a converted value to structured-clone-safe data. Values the old
     in-worker deepEq could never match (functions, unconverted PyProxies,
     cycles) become marker strings, which also never match an expected value. */
  function toPlain(v, depth, seen) {
    if (v === undefined) return undefined;
    if (v === null) return null;
    const t = typeof v;
    if (t === 'number' || t === 'string' || t === 'boolean' || t === 'bigint') return v;
    if (isPyProxy(v)) {
      let name = 'object';
      try { name = StringCtor(v.type); } catch (_) {}
      try { v.destroy(); } catch (_) {}
      return '<python ' + name + '>';
    }
    if (t === 'function' || t === 'symbol') return '<' + t + '>';
    if (depth > 64 || seen.indexOf(v) !== -1) return '<cycle>';
    seen.push(v);
    try {
      if (isArray(v)) {
        const out = [];
        for (let i = 0; i < v.length; i++) out[i] = toPlain(v[i], depth + 1, seen);
        return out;
      }
      if (v instanceof Map) {
        const out = new Map();
        v.forEach((val, key) => out.set(toPlain(key, depth + 1, seen), toPlain(val, depth + 1, seen)));
        return out;
      }
      if (v instanceof Set) {
        const out = new Set();
        v.forEach((val) => out.add(toPlain(val, depth + 1, seen)));
        return out;
      }
      if (v instanceof Date || ArrayBuffer.isView(v)) return v;
      const out = {};
      const keys = ObjectKeys(v);
      for (let i = 0; i < keys.length; i++) out[keys[i]] = toPlain(v[keys[i]], depth + 1, seen);
      return out;
    } finally {
      seen.pop();
    }
  }

  /* Run setup + learner code in a fresh namespace and read what the probe
     names. Returns one of:
       { setupError }  { userError }  { stdout, probe }
     probe: { undef:true } | { value } | { error } | null */
  async function runOnce(userCode, setup, probe) {
    const out = resetRun();
    const ns = pyodide.toPy({});
    try {
      if (setup) {
        try { await pyodide.runPythonAsync(setup, { globals: ns }); }
        catch (e) { return { setupError: cleanError(e, 'tail') }; }
      }
      try { await pyodide.runPythonAsync(userCode, { globals: ns }); }
      catch (e) { return { userError: cleanError(e, 'tail') }; }
      let stdout = '';
      try { stdout = StringCtor(out.getvalue()); } catch (_) {}
      let result = null;
      if (probe && probe.name) {
        const v = ns.get(probe.name);
        result = (v === undefined) ? { undef: true } : { value: toPlain(pyToJs(v), 0, []) };
      } else if (probe && probe.expr) {
        try {
          const r = await pyodide.runPythonAsync(probe.expr, { globals: ns });
          result = { value: toPlain(pyToJs(r), 0, []) };
        } catch (e) {
          result = { error: cleanError(e, 'tail') };
        }
      }
      return { stdout, probe: result };
    } finally {
      try { out.destroy(); } catch (_) {}
      try { if (ns && ns.destroy) ns.destroy(); } catch (_) {}
    }
  }

  /* Fetch a script with SRI. Returns { blob, text }: a Blob URL of the
     verified bytes, and the same bytes as text for the eval fallback. */
  async function verifiedScript(url, integrity) {
    const res = await realFetch(url, { integrity, mode: 'cors', credentials: 'omit' });
    if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + url);
    // fetch() rejects the body if it does not match `integrity`.
    const text = await res.text();
    return { blob: URL.createObjectURL(new Blob([text], { type: 'text/javascript' })), text };
  }

  /* Run a verified script in the worker's global scope. importScripts(blob:)
     is the normal path. A browser that applies the page's CSP to this worker
     (no blob: in script-src) refuses it; indirect eval of the SAME verified
     text is the fallback ('unsafe-eval' is in that policy for the JS grader). */
  function runVerified(script) {
    try { realImportScripts(script.blob); }
    catch (e) { (0, eval)(script.text); }
  }

  async function boot(msg) {
    const indexURL = StringCtor(msg.indexURL || '');
    const sri = msg.integrity || {};
    if (!sri['pyodide.js']) throw new Error('missing SRI for pyodide.js');
    const scripts = {};
    scripts[indexURL + 'pyodide.js'] = await verifiedScript(indexURL + 'pyodide.js', sri['pyodide.js']);
    if (sri['pyodide.asm.js']) {
      scripts[indexURL + 'pyodide.asm.js'] = await verifiedScript(indexURL + 'pyodide.asm.js', sri['pyodide.asm.js']);
    }
    // While Pyodide boots: scripts it asks for come from the verified copies,
    // and its own fetches of pinned files carry their SRI.
    G.importScripts = function (...urls) {
      for (const u of urls) {
        const v = scripts[StringCtor(u)];
        if (v) runVerified(v); else realImportScripts(u);
      }
    };
    G.fetch = function (input, init) {
      let url = '';
      try { url = StringCtor((input && input.url) || input); } catch (_) {}
      if (url.indexOf(indexURL) === 0) {
        const name = url.slice(indexURL.length).split('?')[0];
        if (sri[name]) init = Object.assign({}, init || {}, { integrity: sri[name] });
      }
      return realFetch(input, init);
    };
    try {
      runVerified(scripts[indexURL + 'pyodide.js']);
      pyodide = await G.loadPyodide({ indexURL });
    } finally {
      G.importScripts = realImportScripts;
      G.fetch = realFetch;
      Object.keys(scripts).forEach(k => { try { URL.revokeObjectURL(scripts[k].blob); } catch (_) {} });
    }
    // Snapshot builtins now, before any learner code. The tuple cannot be
    // mutated, and the closure is only reachable from this IIFE.
    const priv = pyodide.toPy({});
    try {
      pyodide.runPython(
        'def _ghost_make_reset():\n' +
        '    import builtins, sys, io\n' +
        '    snap = tuple(builtins.__dict__.items())\n' +
        '    SIO = io.StringIO\n' +
        '    d = builtins.__dict__\n' +
        '    def reset():\n' +
        '        d.clear()\n' +
        '        d.update(snap)\n' +
        '        buf = SIO()\n' +
        '        sys.stdout = buf\n' +
        '        return buf\n' +
        '    return reset\n',
        { globals: priv }
      );
      const make = priv.get('_ghost_make_reset');
      resetRun = make();
      make.destroy();
    } finally {
      priv.destroy();
    }
  }

  async function handle(msg) {
    const id = msg.id;
    try {
      if (msg.kind === 'init') {
        if (!pyodide) await boot(msg);
        send({ id, kind: 'ready' });
        return;
      }
      if (!pyodide) {
        send({ id, kind: 'error', detail: 'Python runtime is not initialized.' });
        return;
      }
      if (msg.kind === 'run') {
        const r = await runOnce(StringCtor(msg.userCode || ''), StringCtor(msg.setup || ''), msg.probe || null);
        send({ id, kind: 'run', result: r });
        return;
      }
      send({ id, kind: 'error', detail: 'Unknown worker message.' });
    } catch (err) {
      send({ id, kind: 'error', detail: StringCtor((err && err.message) || err) });
    }
  }

  // Only the first message on the worker's own channel is honoured: it hands
  // over the private port. Later messages there (or synthetic events dispatched
  // from Python) are ignored.
  G.onmessage = (event) => {
    if (connected) return;
    const data = event.data || {};
    const port = data.port;
    if (data.kind !== 'connect' || !port || typeof port.postMessage !== 'function') return;
    connected = true;
    G.onmessage = null;
    send = MessagePort.prototype.postMessage.bind(port);
    port.onmessage = (e) => { handle(e.data || {}); };
  };
})();
