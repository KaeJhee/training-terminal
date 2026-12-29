// js-worker.js — runs INSIDE the worker on startup (browser or worker_threads).
// Applies the sandbox, then waits for ONE message carrying a private
// MessagePort plus the code to run. It replies only on that port.
//
// build.py inlines this file into index.html as JsEngine.BOOT_SOURCE (a
// template literal; it escapes \, ` and ${), and the page turns that string
// into a Blob URL per run. The browser never loads this file by URL. Edit it
// as plain JS, then run `python build.py`. No closing script tag in here:
// it would end the page's inline script (build.py --check rejects one).
//
// INTEGRITY MODEL (v4.1)
// - Everything below lives inside one IIFE, so learner code (which runs via
//   indirect eval at global scope) cannot name or overwrite any helper here.
// - The worker never receives expected values. It runs setup + learner code,
//   reads the expression the assertion names, and returns plain data. The
//   PAGE grades it (JsEngine on the main thread). Forging a pass from inside
//   the worker therefore means producing the expected value, which is the
//   same as answering the question.
// - The reply port arrives in the first message and is captured (with a
//   bound postMessage) before any learner code runs. Learner code can call
//   self.postMessage, but the page does not listen on that channel.
// - Top-level `return` in learner code is rejected: the reads are handed to a
//   per-run, randomly named seal function, and the result only counts if the
//   wrapper returned the seal's private token.

(function () {
'use strict';

// ============================================================================
// PRIMORDIALS — captured before learner code can patch them.
// ============================================================================

const G = globalThis;
const ObjectKeys = Object.keys;
const defineProperty = Object.defineProperty;
const isArray = Array.isArray;
const toStr = Object.prototype.toString;
const jsonStringify = JSON.stringify;
const StringCtor = String;
const indirectEval = G.eval;
const reflectApply = Reflect.apply;
const ArrayBufferIsView = ArrayBuffer.isView;
const fnToString = Function.prototype.toString;
const HIDDEN_SOURCE = new WeakSet();
const weakSetHas = WeakSet.prototype.has;
const weakSetAdd = WeakSet.prototype.add;
const getRandomValues = (G.crypto && G.crypto.getRandomValues) ? G.crypto.getRandomValues.bind(G.crypto) : null;

// deepEq, truncate, cleanError: src/grade-helpers.js, pasted here by build.py
// (only cleanError is used in the worker; it keeps an error's first 3 lines).
/*@GRADE_HELPERS*/

function put(obj, key, value) {
  defineProperty(obj, key, { value, writable: true, enumerable: true, configurable: true });
}

// ============================================================================
// SANDBOX CONFIG
// ============================================================================

// The execution time cap (JS_EXEC_CAP_MS) is enforced by the page, which
// terminates this worker; a busy loop here cannot be interrupted from inside.
const SANDBOX_LIMITS = {
  maxNestedWorkers: 0,
};

const SANDBOX_DELETIONS = [
  // Network egress
  'fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts',
  // Cross-context messaging — MessageChannel KEPT
  'BroadcastChannel',
  // Persistent storage
  'indexedDB', 'Cache', 'caches',
  // UI side effects
  'Notification',
];

// ============================================================================
// SANDBOX APPLICATION — runs once at boot, before any user code.
// ============================================================================

function nuke(prop) {
  // Delete the name on globalThis AND on every prototype up the chain.
  // Shadowing globalThis.fetch is not enough: WorkerGlobalScope.prototype.fetch
  // is still reachable via Object.getPrototypeOf.
  let obj = G;
  const seen = [];
  while (obj && seen.indexOf(obj) === -1) {
    seen.push(obj);
    try { delete obj[prop]; } catch (_) { /* ignore */ }
    try {
      defineProperty(obj, prop, {
        value: undefined, writable: false, configurable: false,
      });
    } catch (_) { /* ignore */ }
    try { obj[prop] = undefined; } catch (_) { /* ignore */ }
    try { obj = Object.getPrototypeOf(obj); } catch (_) { break; }
  }
}

function installCryptoAllowlist() {
  if (!G.crypto) return;
  const c = G.crypto;
  const safe = Object.freeze({
    getRandomValues: c.getRandomValues.bind(c),
    randomUUID: c.randomUUID ? c.randomUUID.bind(c) : undefined,
  });
  try {
    defineProperty(G, 'crypto', {
      value: safe, writable: false, configurable: false,
    });
  } catch (_) { /* fallback assignment */ G.crypto = safe; }
}

function installPerformanceAllowlist() {
  if (!G.performance) return;
  const p = G.performance;
  const safe = Object.freeze({
    now:           p.now.bind(p),
    mark:          p.mark          ? p.mark.bind(p)          : undefined,
    measure:       p.measure       ? p.measure.bind(p)       : undefined,
    clearMarks:    p.clearMarks    ? p.clearMarks.bind(p)    : undefined,
    clearMeasures: p.clearMeasures ? p.clearMeasures.bind(p) : undefined,
  });
  try {
    defineProperty(G, 'performance', {
      value: safe, writable: false, configurable: false,
    });
  } catch (_) { G.performance = safe; }
}

function installNavigatorPatch() {
  if (!G.navigator) return;
  try { delete G.navigator.sendBeacon; } catch (_) {}
  try {
    defineProperty(G.navigator, 'sendBeacon', {
      value: undefined, writable: false, configurable: false,
    });
  } catch (_) {}
}

function installWorkerProxy() {
  if (!G.Worker) return;
  const RealWorker = G.Worker;
  let count = 0;
  const ProxyWorker = new Proxy(RealWorker, {
    construct(target, args, newTarget) {
      if (count >= SANDBOX_LIMITS.maxNestedWorkers) {
        throw new Error(
          'nested Worker construction denied (limit: ' +
          SANDBOX_LIMITS.maxNestedWorkers + ')'
        );
      }
      count++;
      return Reflect.construct(target, args, newTarget);
    },
  });
  try {
    defineProperty(G, 'Worker', {
      value: ProxyWorker, writable: false, configurable: false,
    });
  } catch (_) { G.Worker = ProxyWorker; }
}

function lockStackTraceApi() {
  // V8's structured stack traces (Error.prepareStackTrace) hand out function
  // objects for sloppy frames, which would expose the wrapper's source and
  // with it the seal name. Pin the hook to undefined.
  try {
    defineProperty(Error, 'prepareStackTrace', {
      value: undefined, writable: false, configurable: false,
    });
  } catch (_) {}
}

// Learner code runs in a sloppy function, so a learner function can reach
// the wrapper through `fn.caller` (V8 gives sloppy functions a
// non-configurable own `caller`). The wrapper's source names the seal, so
// hide the source of functions registered here: toString() on them returns
// a native-code stub. The real toString is only held in this closure.
function hideSourceOf(fn) { reflectApply(weakSetAdd, HIDDEN_SOURCE, [fn]); }
function lockFunctionSource() {
  const toString = function toString() {
    if (reflectApply(weakSetHas, HIDDEN_SOURCE, [this])) return 'function () { [native code] }';
    return reflectApply(fnToString, this, []);
  };
  hideSourceOf(toString);
  try {
    defineProperty(Function.prototype, 'toString', {
      value: toString, writable: true, enumerable: false, configurable: true,
    });
  } catch (_) {}
}

function applySandbox() {
  // Patches FIRST (they read existing API surface before it's gutted), then
  // deletions. Ordering matters for crypto / performance / navigator.
  installCryptoAllowlist();
  installPerformanceAllowlist();
  installNavigatorPatch();
  installWorkerProxy();
  lockStackTraceApi();
  lockFunctionSource();
  for (const prop of SANDBOX_DELETIONS) nuke(prop);
  // Older builds passed a marker on a global; make sure nothing is left there.
  try { delete G.GHOST_MARKER; } catch (_) {}
}

applySandbox();

// ============================================================================
// CHANNEL — the first inbound message carries the private reply port.
// ============================================================================

let handled = false;

async function onFirstMessage(data) {
  if (handled) return;              // one job per worker; ignore anything later
  handled = true;
  const port = data && data.port;
  if (!port || typeof port.postMessage !== 'function') return;
  // Bound now, before learner code runs: patching MessagePort.prototype
  // later does not affect this function.
  const send = port.postMessage.bind(port);
  const kind = data.kind;
  if (kind !== 'evaluate' && kind !== 'preview') return;
  send({ kind: 'started' });
  // Learner code comes after the page's answer. Firefox may still hold the message above while the
  // port opens, and a loop that never ends would keep it there: the page would think nothing started.
  // Node (the test harness) has `once`; its `onmessage` would load a fetch that the sandbox has locked.
  await new Promise((r) => { if (port.once) port.once('message', r); else port.onmessage = r; });
  let out;
  try {
    out = await runUserCode(StringCtor(data.userCode || ''), StringCtor(data.setup || ''), data.read);
  } catch (e) {
    out = { kind: 'result', error: 'internal error: ' + cleanError(e), stdout: '' };
  }
  try { send(out); }
  catch (e) {
    // e.g. DataCloneError from something toPlain did not anticipate.
    send({ kind: 'result', error: 'could not report the result: ' + cleanError(e), stdout: '' });
  }
}

if (typeof self !== 'undefined' && typeof self.addEventListener === 'function') {
  self.onmessage = (e) => { self.onmessage = null; onFirstMessage(e.data); };
} else {
  // Node worker_threads (test harness).
  const { parentPort } = require('worker_threads');
  parentPort.once('message', onFirstMessage);
}

// ============================================================================
// USER CODE EXECUTION
// ============================================================================

function randomIdent() {
  let hex = '';
  if (getRandomValues) {
    const b = new Uint8Array(12);
    getRandomValues(b);
    for (let i = 0; i < b.length; i++) hex += (b[i] < 16 ? '0' : '') + b[i].toString(16);
  } else {
    hex = Date.now().toString(16) + Math.random().toString(16).slice(2);
  }
  return '__ghost_seal_' + hex;
}

// =====================================================================
// runUserCode — execute setup + user code and evaluate the read
// expression IN THE SAME SCOPE.
//
// User code runs inside an async arrow function. Top-level `const` and
// `let` declarations are visible to the read because the read expression
// is concatenated INSIDE the same function body. (Indirect eval at global
// scope would only leak `var` declarations.)
//
//   - Top-level `await` works (the wrapper is async).
//   - User declarations don't pollute globalThis.
//   - Top-level `return` is an error, as in a real script: the wrapper only
//     counts if it returns the seal token.
//   - Top-level `throw` propagates as a user-code error.
// =====================================================================
async function runUserCode(userCode, setupCode, read) {
  // Stdout capture: replace console with a buffer-pushing facade. Frozen so
  // user code can't restore the real console mid-run.
  const stdoutLines = [];
  const log = (...a) => { put(stdoutLines, stdoutLines.length, a.map(stringifyArg).join(' ')); };
  const consoleFacade = Object.freeze({ log, info: log, warn: log, error: log, debug: log });
  try {
    defineProperty(G, 'console', {
      value: consoleFacade, writable: false, configurable: false,
    });
  } catch (_) { /* ok if already frozen on retry */ }
  const stdoutText = () => stdoutLines.join('\n');

  // The read: one expression (variable name, call, or expression), wrapped
  // in its own try/catch so an undefined binding or thrown getter is
  // reported, not fatal. It may use await (safe_predict, delayed_increment).
  const expr = (read && typeof read.expr === 'string') ? read.expr : null;
  const readSrc = expr === null ? 'null' :
    'await (async function(){ try { var __v=(' + expr + ');' +
    ' return { ok:true, undef:(typeof __v==="undefined"), v:__v }; }' +
    ' catch(e){ return { ok:false, err:String(e && e.message || e) }; } })()';

  const sealName = randomIdent();
  const SEAL_TOKEN = {};
  let sealed = null;
  let sealCount = 0;
  const seal = (r) => { sealCount++; sealed = r; return SEAL_TOKEN; };

  const script =
    '(async (' + sealName + ') => {\n' +
    (setupCode || '') + '\n' +
    (userCode || '') + '\n' +
    ';return ' + sealName + '(' + readSrc + ');\n' +
    '})';

  let ret;
  try {
    const fn = indirectEval(script);
    hideSourceOf(fn);
    ret = await fn(seal);
  } catch (e) {
    const name = e && e.stack && e.name;      // ReferenceError and the like, as a console shows it
    return { kind: 'result', error: (name ? name + ': ' : '') + cleanError(e), stdout: stdoutText() };
  }
  if (ret !== SEAL_TOKEN || sealCount !== 1) {
    return {
      kind: 'result',
      error: 'SyntaxError: a top-level `return` is not allowed here (only inside a function).',
      stdout: stdoutText(),
    };
  }

  const out = { kind: 'result', stdout: stdoutText(), target: null };
  const r = sealed;
  if (r && typeof r === 'object') {
    if (r.ok) {
      out.target = { ok: true, undef: !!r.undef, v: toPlain(r.v, 0, []), shown: showValue(r.v) };
    } else {
      out.target = { ok: false, err: StringCtor(r.err) };
    }
  }
  return out;
}

// ============================================================================
// VALUE TRANSPORT — reduce a learner value to structured-clone-safe data that
// the page's deepEq treats exactly like the original: own enumerable keys for
// objects (Map/Set/Date have none), index-by-index for arrays. Functions,
// symbols, cycles, and very deep values become marker strings that never
// equal an expected value.
// ============================================================================

const UNCLONABLE = '\u0000ghost:';

function toPlain(v, depth, seen) {
  const t = typeof v;
  if (v === null || t === 'undefined' || t === 'number' || t === 'string' ||
      t === 'boolean' || t === 'bigint') return v;
  if (t === 'function' || t === 'symbol') return UNCLONABLE + t;
  if (depth > 100 || seen.indexOf(v) !== -1) return UNCLONABLE + 'cycle';
  seen[seen.length] = v;
  try {
    if (isArray(v)) {
      const out = [];
      const n = v.length;
      for (let i = 0; i < n; i++) put(out, i, toPlain(v[i], depth + 1, seen));
      return out;
    }
    const out = {};
    const keys = ObjectKeys(v);
    for (let i = 0; i < keys.length; i++) put(out, keys[i], toPlain(v[keys[i]], depth + 1, seen));
    return out;
  } catch (e) {
    return UNCLONABLE + 'error';
  } finally {
    seen.length = seen.length - 1;
  }
}

// Display form of a value for "got ..." feedback and Run previews. JSON-like,
// but NaN, Infinity, -0 and undefined print as themselves: JSON.stringify
// turns them into null, which hides exactly the bug some questions teach
// (js_mas_07's NaN from a shadowed parameter).
const brand = (x) => reflectApply(toStr, x, []).slice(8, -1);

function showValue(v) {
  const seen = [];
  const fmt = (x, depth) => {
    if (x === undefined) return 'undefined';
    if (x === null) return 'null';
    const t = typeof x;
    if (t === 'number') return (x === 0 && 1 / x < 0) ? '-0' : StringCtor(x);
    if (t === 'string') return jsonStringify(x);
    if (t === 'boolean') return x ? 'true' : 'false';
    if (t === 'bigint') return StringCtor(x) + 'n';
    if (t === 'symbol') return StringCtor(x);
    if (t === 'function') return '[Function' + (x.name ? ' ' + x.name : '') + ']';
    if (seen.indexOf(x) !== -1) return '[Circular]';
    const kind = brand(x);
    if (kind === 'Error') return StringCtor(x);
    if (kind === 'Date') return jsonStringify(x);
    const listy = isArray(x) || (ArrayBufferIsView(x) && typeof x.length === 'number');
    if (depth > 4) return listy ? '[…]' : '{…}';
    if (typeof x.then === 'function') return 'a Promise: wait for it with await';
    seen.push(x);
    const parts = [];
    if (kind === 'Map' || kind === 'Set') {
      x.forEach((v, k) => { if (parts.length < 50) parts.push((kind === 'Map' ? fmt(k, depth + 1) + ' => ' : '') + fmt(v, depth + 1)); });
      seen.pop();
      return kind + '(' + x.size + ') {' + parts.join(', ') + '}';
    }
    if (listy) {
      const n = x.length;
      for (let i = 0; i < n && i < 50; i++) parts.push(fmt(x[i], depth + 1));
      if (n > 50) parts.push('…');
    } else {
      const keys = ObjectKeys(x);
      for (let i = 0; i < keys.length && i < 50; i++) {
        parts.push(jsonStringify(keys[i]) + ':' + fmt(x[keys[i]], depth + 1));
      }
      if (keys.length > 50) parts.push('…');
    }
    seen.pop();
    return listy ? '[' + parts.join(',') + ']' : '{' + parts.join(',') + '}';
  };
  try { return fmt(v, 0); } catch (_) {
    try { return StringCtor(v); } catch (__) { return '[unprintable]'; }
  }
}

function stringifyArg(v) {
  return typeof v === 'string' ? v : showValue(v);
}

})();
