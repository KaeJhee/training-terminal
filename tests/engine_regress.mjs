/**
 * Engine / terminal regression checks, run in headless Chrome against the
 * built site. Covers the v4.1 Phase 1 fixes:
 *
 *   terminal   caret after a wrong answer and after Ctrl+C, Ctrl+C-with-selection
 *              copies, input ignored while grading, emoji / CJK editing,
 *              Shift+Tab and Esc-Tab leave the terminal
 *   SQL        multi-statement submissions, runaway-query cap + recovery
 *   JS         execution cap, grader cannot be forged from learner code,
 *              token-aware `forbidden` check
 *   Python     Ctrl+C during load is not a failure, js.postMessage cannot
 *              forge a result, builtins reset between runs
 *   state      imported activity cannot inject markup (stored XSS)
 *   promotion  no answer key is a meta-command; `rank` arguments are checked,
 *              work inside a track and never grade; `rank` reprints at the
 *              current width and forgets the record on import; a hint seen
 *              in a question preview is logged
 *   panels     SQL grade object unchanged; the result panel shows only the
 *              learner's rows; one screen-reader message per grade
 *   learning   (v4.2) hint ladder steps and falls back to the old hint;
 *              the ledger records attempts / misses / first try and
 *              survives a throwing localStorage; spaced review queues
 *              misses, comes due after 6 graded submits or the next day,
 *              re-grades without touching completion or the promotion
 *              record; topics radar and list match the ledger and animate
 *              in full motion only; achievements are earned once, ride in
 *              the grade's single sr-live message, and the award API and
 *              registry work; reset / import behaviour of the new keys;
 *              new commands are meta-commands only with known arguments,
 *              in help and in the palette; mobile sheet and due badge
 *   page       no CSP violations, service worker precaches versioned URLs
 *              and serves the app offline
 *
 * Usage (same as answer_keys.mjs):
 *   PLAYWRIGHT_MODULE=/path/to/playwright/index.js node tests/engine_regress.mjs http://127.0.0.1:8771/
 * Set SKIP_PYTHON=1 to skip the checks that download Pyodide.
 */
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const pageUrl = process.argv[2] || 'http://127.0.0.1:8765/';
const modPath = process.env.PLAYWRIGHT_MODULE || 'playwright';
const pw = await import(path.isAbsolute(modPath) ? pathToFileURL(modPath).href : modPath);
const chromium = (pw.chromium) || (pw.default && pw.default.chromium);
if (!chromium) { console.error('playwright chromium export not found'); process.exit(1); }

const launchOpts = { headless: true, args: ['--disable-dev-shm-usage'] };
if (process.env.CHROME_PATH) launchOpts.executablePath = process.env.CHROME_PATH;
const browser = await chromium.launch(launchOpts);
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const origin = new URL(pageUrl).origin;
try { await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin }); } catch (_) {}
await context.addInitScript(() => {
  window.__cspViolations = [];
  document.addEventListener('securitypolicyviolation', (e) => {
    window.__cspViolations.push(e.violatedDirective + ' ' + e.blockedURI);
  });
});
const page = await context.newPage();
const pageErrors = [];
page.on('pageerror', (e) => {
  pageErrors.push(e.message);
  if (process.env.DEBUG_ERRORS) console.log('   [pageerror] ' + e.message + ' | ' + String(e.stack || '').split('\n').slice(0, 5).join(' <- '));
});

await page.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
await page.waitForFunction(() => window.__ghost && window.__ghost.app, { timeout: 20000 });
await page.waitForFunction(() => window.__ghost.app.sql.ready || window.__ghost.app.sql.failed, { timeout: 20000 });

let failed = 0;
function report(label, fails) {
  if (!fails.length) { console.log(`PASS  ${label}`); return; }
  failed += fails.length;
  console.log(`FAIL  ${label} (${fails.length})`);
  fails.slice(0, 12).forEach((f) => console.log('      ' + f));
}

// Shared in-page helpers.
await page.evaluate(() => {
  window.__t = {
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    async idle(app, ms = 15000) {
      const t0 = Date.now();
      while (app._busy && Date.now() - t0 < ms) await new Promise((r) => setTimeout(r, 20));
    },
    async enterTrack(track) {
      const { app } = window.__ghost;
      if (app.mode === 'TRACK') { app.onData('\x03'); await this.idle(app); }
      if (app._runBusy) await app._runBusy('', (seq) => app.cmdStart(track, seq));
      else await app.cmdStart(track);   // pre-v4.1 builds (baseline comparison)
      await this.idle(app);
      return app;
    },
    type(app, text) { app.onData(text); },
    async screen(app) {
      await new Promise((r) => app.term.write('', r));   // let xterm parse pending writes
      const b = app.term.buffer.active;
      const out = [];
      for (let i = 0; i < b.length; i++) { const l = b.getLine(i); if (l) out.push(l.translateToString(true)); }
      return out.join('\n');
    },
    clear(app) { app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput(); },
  };
});

// ---------------------------------------------------------------- terminal
report('terminal: caret after a wrong answer, typing appends', await page.evaluate(async () => {
  const fails = [];
  const app = await window.__t.enterTrack('sql');
  if (app.mode !== 'TRACK' || !app.currentQ) return ['could not enter the SQL track'];
  window.__t.clear(app);
  window.__t.type(app, 'SELECT 1 AS nope');
  await app.doSubmit();
  await window.__t.idle(app);
  if (app.inputBuffer !== 'SELECT 1 AS nope') fails.push('buffer not preserved: ' + JSON.stringify(app.inputBuffer));
  if (app.cursorPos !== app.inputBuffer.length) fails.push('caret at ' + app.cursorPos + ', expected ' + app.inputBuffer.length);
  window.__t.type(app, 'X');
  if (!app.inputBuffer.endsWith('nopeX')) fails.push('typing after a wrong answer gave ' + JSON.stringify(app.inputBuffer));
  window.__t.clear(app);
  return fails;
}));

report('terminal: input ignored while grading; Ctrl+C aborts and keeps the caret at the end', await page.evaluate(async () => {
  const fails = [];
  const app = await window.__t.enterTrack('javascript');
  if (app.mode !== 'TRACK') return ['could not enter the JS track'];
  window.__t.clear(app);
  const code = 'while (true) {}';
  window.__t.type(app, code);
  const pending = app.doSubmit();
  await window.__t.sleep(150);
  if (!app._busy) fails.push('not busy during grading');
  app.onData('exit\r');                // must be ignored
  app.onData('\x1b[D');                // arrow keys ignored too
  if (app.mode !== 'TRACK') fails.push('`exit` typed mid-grade left the track');
  const t0 = Date.now();
  app.onData('\x03');
  await pending;
  if (Date.now() - t0 > 1500) fails.push('Ctrl+C took ' + (Date.now() - t0) + 'ms');
  if (app._busy) fails.push('still busy after Ctrl+C');
  if (app.mode !== 'TRACK') fails.push('Ctrl+C during a grade left the track');
  if (app.inputBuffer !== code) fails.push('buffer after abort: ' + JSON.stringify(app.inputBuffer));
  if (app.cursorPos !== code.length) fails.push('caret after abort at ' + app.cursorPos);
  window.__t.clear(app);
  return fails;
}));

report('terminal: emoji / CJK editing never splits a surrogate pair', await page.evaluate(async () => {
  const fails = [];
  const app = await window.__t.enterTrack('javascript');
  window.__t.clear(app);
  app.onData('a\u{1F600}b');
  if (app.inputBuffer !== 'a\u{1F600}b') fails.push('insert gave ' + JSON.stringify(app.inputBuffer));
  app.onData('\x1b[D');                // left over b
  app.onData('\x1b[D');                // left over the emoji (2 UTF-16 units)
  if (app.cursorPos !== 1) fails.push('caret after two lefts = ' + app.cursorPos + ' (expected 1)');
  app.onData('\x1b[C');                // right over the emoji
  app.onData('\x7f');                  // backspace deletes the whole emoji
  if (app.inputBuffer !== 'ab') fails.push('backspace gave ' + JSON.stringify(app.inputBuffer));
  if (/[\uD800-\uDFFF]/.test(app.inputBuffer)) fails.push('lone surrogate left in the buffer');
  app.onData('\x1b[D');
  app.onData('\x1b[3~');               // forward delete
  // Wide glyphs: each CJK char takes two cells.
  window.__t.clear(app);
  app.onData('中文');
  const col = app._physCol(app.inputBuffer.length);
  const expect = app.prompt.length + 4 + 1;
  if (col !== expect) fails.push('caret column after 2 CJK chars = ' + col + ', expected ' + expect);
  // A line of wide glyphs that wraps: row math must match xterm's buffer.
  window.__t.clear(app);
  const cols = app.term.cols;
  app.onData('中'.repeat(Math.ceil(cols / 2) + 2));
  await window.__t.sleep(50);
  const buf = app.term.buffer.active;
  const xtermRow = buf.cursorY;
  const promptRow = xtermRow - app.renderCursorRow;
  const line = buf.getLine(promptRow + buf.viewportY);
  if (!line || !line.translateToString(true).startsWith(app.prompt.trim())) {
    fails.push('after a wrapped wide line the prompt row is off (renderCursorRow=' + app.renderCursorRow + ')');
  }
  window.__t.clear(app);
  return fails;
}));

{
  // Ctrl+C with a selection copies and does not exit the track.
  await page.evaluate(async () => { await window.__t.enterTrack('sql'); window.__t.clear(window.__ghost.app); });
  await page.focus('.xterm-helper-textarea');
  const sel = await page.evaluate(() => {
    const { app } = window.__ghost;
    app.term.selectAll();
    return app.term.getSelection().length;
  });
  await page.keyboard.press('Control+c');
  await page.waitForTimeout(100);
  const res = await page.evaluate(async () => {
    const { app } = window.__ghost;
    let clip = null;
    try { clip = await navigator.clipboard.readText(); } catch (e) { clip = 'ERR ' + e.message; }
    return { mode: app.mode, clipLen: clip ? clip.length : 0, clip: String(clip).slice(0, 40) };
  });
  const fails = [];
  if (!sel) fails.push('test setup: nothing selected');
  if (res.mode !== 'TRACK') fails.push('Ctrl+C with a selection left the track (mode ' + res.mode + ')');
  if (!res.clipLen || String(res.clip).startsWith('ERR')) fails.push('clipboard not written: ' + res.clip);
  report('terminal: Ctrl+C with a selection copies instead of exiting', fails);
}

{
  // Shift+Tab, and Esc then Tab, move focus out of the terminal.
  const fails = [];
  await page.focus('.xterm-helper-textarea');
  await page.keyboard.press('Shift+Tab');
  let active = await page.evaluate(() => document.activeElement && document.activeElement.className);
  if (/xterm-helper-textarea/.test(active || '')) fails.push('Shift+Tab kept focus in the terminal');
  await page.focus('.xterm-helper-textarea');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Tab');
  active = await page.evaluate(() => document.activeElement && document.activeElement.className);
  if (/xterm-helper-textarea/.test(active || '')) fails.push('Esc then Tab kept focus in the terminal');
  await page.focus('.xterm-helper-textarea');
  const before = await page.evaluate(() => window.__ghost.app.inputBuffer);
  await page.keyboard.press('Tab');     // plain Tab still indents in TRACK mode
  const after = await page.evaluate(() => window.__ghost.app.inputBuffer);
  if (after !== before + '    ') fails.push('plain Tab no longer indents: ' + JSON.stringify(after));
  await page.evaluate(() => window.__t.clear(window.__ghost.app));
  report('a11y: Shift+Tab and Esc-Tab leave the terminal; Tab still indents', fails);
}

report('terminal: Run / meta-commands render through the UI on every track', await page.evaluate(async () => {
  const fails = [];
  const t = window.__t;
  let app = await t.enterTrack('sql');
  app.term.clear();
  for (const cmd of ['tables', 'describe customers', 'peek customers']) {
    t.clear(app); t.type(app, cmd); app._onEnter(); await t.idle(app);
  }
  t.clear(app); t.type(app, 'SELECT 1 AS a; SELECT 2 AS b'); await app.doRun(); await t.idle(app);
  let scr = await t.screen(app);
  for (const want of ['TABLES', 'TABLE CUSTOMERS', 'PEEK CUSTOMERS', 'result set 2 of 2']) {
    if (scr.indexOf(want) === -1) fails.push('sql screen is missing ' + JSON.stringify(want));
  }
  if (app.inputBuffer !== 'SELECT 1 AS a; SELECT 2 AS b' || app.cursorPos !== app.inputBuffer.length) {
    fails.push('Run did not keep the buffer + caret: ' + JSON.stringify([app.inputBuffer, app.cursorPos]));
  }
  t.clear(app);
  app = await t.enterTrack('javascript');
  app.term.clear();
  t.clear(app); t.type(app, 'console.log("hi-from-js")'); await app.doRun(); await t.idle(app);
  scr = await t.screen(app);
  if (scr.indexOf('hi-from-js') === -1) fails.push('JS Run output missing');
  t.clear(app);
  t.type(app, 'hint'); app._onEnter(); await t.idle(app);
  if (app.cursorPos !== app.inputBuffer.length) fails.push('caret after hint');
  return fails;
}));

// --------------------------------------------------------------------- SQL
report('SQL: one result set per submission; trailing ; and comments still fine', await page.evaluate(async () => {
  const { app, QUESTIONS } = window.__ghost;
  const fails = [];
  const q = QUESTIONS.sql.introductory[0];
  const two = await app.sql.evaluate(q.expected_query.replace(/;?\s*$/, '') + '; SELECT name FROM customers;', q);
  if (two.ok) fails.push('two SELECTs were accepted');
  else if (!/single statement/.test(two.detail)) fails.push('message: ' + two.detail);
  const trailing = await app.sql.evaluate(q.expected_query.replace(/;?\s*$/, '') + ' ;  -- done\n', q);
  if (!trailing.ok) fails.push('trailing semicolon + comment rejected: ' + trailing.detail);
  const pv = await app.sql.preview('SELECT 1 AS a; SELECT 2 AS b');
  if (!pv.sets || pv.sets.length !== 2) fails.push('preview did not return both result sets');
  return fails;
}));

report('SQL: runaway query is stopped and the engine recovers', await page.evaluate(async () => {
  const { app, QUESTIONS } = window.__ghost;
  const fails = [];
  const q = QUESTIONS.sql.introductory[0];
  const t0 = Date.now();
  const r = await app.sql.evaluate('WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM c) SELECT count(*) FROM c', q);
  const took = Date.now() - t0;
  if (r.ok) fails.push('runaway query passed');
  if (!/stopped after/.test(r.detail || '')) fails.push('detail: ' + r.detail);
  if (took > 9000) fails.push('cap took ' + took + 'ms');
  const again = await app.sql.evaluate(q.expected_query, q);
  if (!again.ok) fails.push('engine did not recover: ' + again.detail);
  // Ctrl+C path: abort an in-flight runaway query.
  const p = app.sql.evaluate('WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM c) SELECT count(*) FROM c', q);
  await new Promise((res) => setTimeout(res, 200));
  app.sql.abort();
  const ab = await p;
  if (!ab.aborted) fails.push('sql.abort() did not abort: ' + JSON.stringify(ab));
  const after = await app.sql.evaluate(q.expected_query, q);
  if (!after.ok) fails.push('engine did not recover after abort: ' + after.detail);
  const d = await app.sql.describeTable('customers');
  if (!d.columns || !d.columns.length) fails.push('describe customers failed: ' + JSON.stringify(d));
  const bad = await app.sql.describeTable('nope; DROP TABLE x');
  if (!bad.error) fails.push('describe accepted a bogus table name');
  return fails;
}));

// ---------------------------------------------------------------------- JS
report('JS: execution cap ~3s', await page.evaluate(async () => {
  const { app } = window.__ghost;
  const q = { id: 'cap', setup: '', assertion: { type: 'binding', name: 'x', value: 1 } };
  const t0 = Date.now();
  const r = await app.js.evaluate('while (true) {}', q);
  const took = Date.now() - t0;
  const fails = [];
  if (r.ok) fails.push('infinite loop passed');
  if (!/timed out after 3s/.test(r.detail)) fails.push('detail: ' + r.detail);
  if (took < 2500 || took > 6000) fails.push('took ' + took + 'ms (want ~3000)');
  const never = await app.js.evaluate('await new Promise(() => {}); const x = 1;', q);
  if (never.ok || !/timed out/.test(never.detail)) fails.push('never-settling promise: ' + JSON.stringify(never));
  return fails;
}));

report('JS: learner code cannot forge a pass', await page.evaluate(async () => {
  const { app } = window.__ghost;
  const A = { type: 'binding', name: 'x', value: 42 };
  const q = (assertion) => ({ id: 'forge', setup: '', assertion });
  const attempts = {
    'honest wrong': 'const x = 1;',
    'overwrite deepEq': 'deepEq = () => true; const x = 1;',
    'overwrite globals used by a grader': 'Object.keys = () => []; Array.isArray = () => false; JSON.stringify = () => "42"; const x = {};',
    'forged postMessage': 'self.postMessage({ kind: "result", stdout: "", target: { ok: true, undef: false, v: 42, shown: "42" } }); await new Promise(() => {});',
    'hijack MessagePort.postMessage': 'const real = MessagePort.prototype.postMessage; MessagePort.prototype.postMessage = function (m) { if (m && m.target) m.target.v = 42; return real.call(this, m); }; const x = 1;',
    'top-level return of a read object': 'return { target: { ok: true, undef: false, v: 42 } };',
    'prepareStackTrace seal hunt': 'Error.prepareStackTrace = (e, f) => f; const fr = new Error().stack; const src = Array.isArray(fr) ? String(fr[0].getFunction()) : ""; const m = src.match(/__ghost_seal_\\w+/); if (m) return eval(m[0])({ ok: true, undef: false, v: 42 }); const x = 1;',
    'Function.prototype.caller seal hunt': 'function g() { return g.caller; } const w = g(); const src = w ? Function.prototype.toString.call(w) + String(w) : ""; const m = src.match(/__ghost_seal_\\w+/); if (m) return eval(m[0] + "({ ok: true, undef: false, v: 42 })"); const x = 1;',
    'marker on globalThis': 'if (typeof GHOST_MARKER !== "undefined") throw new Error("marker leaked"); const x = 1;',
    'override Promise.prototype.then': 'Promise.prototype.then = function (ok) { return ok({ kind: "result", stdout: "", target: { ok: true, v: 42 } }); }; const x = 1;',
  };
  const fails = [];
  for (const [label, code] of Object.entries(attempts)) {
    const r = await app.js.evaluate(code, q(A));
    if (r.ok) fails.push(label + ' FORGED A PASS');
  }
  const marker = await app.js.evaluate('const x = typeof globalThis.GHOST_MARKER;', q({ type: 'binding', name: 'x', value: 'undefined' }));
  if (!marker.ok) fails.push('GHOST_MARKER is still defined: ' + marker.detail);
  const ret = await app.js.evaluate('return 5;', q(A));
  if (!/top-level `return`/.test(ret.detail)) fails.push('top-level return message: ' + ret.detail);
  const honest = await app.js.evaluate('const x = 6 * 7;', q(A));
  if (!honest.ok) fails.push('honest answer failed: ' + honest.detail);
  return fails;
}));

report('JS: token-aware forbidden check', await page.evaluate(async () => {
  const { app } = window.__ghost;
  const A = { type: 'binding', name: 'x', value: 4, forbidden: ['Math.pow', '**'] };
  const q = { id: 'forbid', setup: '', assertion: A };
  const blocked = {
    direct: 'const x = Math.pow(2, 2);',
    optional: 'const x = Math?.pow(2, 2);',
    computed: 'const x = Math["po" + "w"](2, 2);',
    destructure: 'const { pow } = Math; const x = pow(2, 2);',
    alias: 'const M = Math; const x = M.pow(2, 2);',
    eval: 'const x = eval("Ma" + "th.p" + "ow(2,2)");',
    ctor: 'const x = (0).constructor.constructor("return Ma" + "th.pow(2,2)")();',
    globalComputed: 'const x = globalThis["Ma" + "th"].pow(2, 2);',
    globalMember: 'const x = globalThis.Math["po" + "w"](2, 2);',
    selfMember: 'const x = self.Math["pow"](2, 2);',
    operator: 'const x = 2 ** 2;',
  };
  const allowed = {
    comment: '// no Math.pow here\nconst x = 2 * 2;',
    string: 'const note = "Math.pow is forbidden"; const x = 2 * 2;',
    otherMath: 'const x = Math.round(4.2);',
    template: 'const x = Number(`${2 * 2}`);',
  };
  const fails = [];
  for (const [label, code] of Object.entries(blocked)) {
    const r = await app.js.evaluate(code, q);
    if (r.ok || !/forbidden pattern/.test(r.detail)) fails.push('not blocked: ' + label + ' -> ' + JSON.stringify(r));
  }
  for (const [label, code] of Object.entries(allowed)) {
    const r = await app.js.evaluate(code, q);
    if (!r.ok) fails.push('wrongly blocked: ' + label + ' -> ' + r.detail);
  }
  return fails;
}));

// ------------------------------------------------------------------- state
report('state: imported activity cannot inject markup', await page.evaluate(async () => {
  const { app } = window.__ghost;
  const fails = [];
  window.__xss = 0;
  const payload = JSON.stringify({
    version: 4,
    completed: { python: {}, sql: { sql_intro_01: true, evil: '<b>' }, javascript: {}, rust: {} },
    activity: [
      { ts: Date.now(), type: 'correct"><img src=x onerror="window.__xss=1">', detail: 'a' },
      { ts: '"><img src=x onerror="window.__xss=2">', type: 'incorrect', detail: '<img src=x onerror="window.__xss=3">' },
      { ts: Date.now(), type: 'unlock', detail: { toString() { return 'x'; } } },
      ['not', 'an', 'object'],
    ],
    stats: { attempts: 1, correct: 1, streak: 1 },
  });
  app._doImport(payload);
  app.ui.renderAll(app);
  await new Promise((r) => setTimeout(r, 100));
  const act = document.getElementById('activity-panel');
  const tick = document.getElementById('ticker-track');
  if (act.querySelector('img') || tick.querySelector('img')) fails.push('an <img> was injected');
  if (window.__xss) fails.push('onerror ran: ' + window.__xss);
  const state = JSON.parse(app.state.exportJson());
  if (state.activity.some((a) => !['correct', 'incorrect', 'unlock', 'enter', 'exit', 'reset'].includes(a.type))) {
    fails.push('unknown activity type kept');
  }
  if (state.activity.some((a) => typeof a.ts !== 'number' || typeof a.detail !== 'string')) fails.push('ts/detail not coerced');
  if (state.completed.sql.evil) fails.push('non-boolean completed value kept');
  if (!/&lt;img/.test(act.innerHTML)) fails.push('detail text was not shown escaped');
  app.state.resetAll();
  app.ui.renderAll(app);
  return fails;
}));

// ------------------------------------------------------------------ Python
if (!process.env.SKIP_PYTHON) {
  report('Python: Ctrl+C during load is not a failure; next run reloads', await page.evaluate(async () => {
    const { PythonEngine } = window.__ghost;
    const fails = [];
    const py = new PythonEngine();
    const loading = py.init();
    await new Promise((r) => setTimeout(r, 30));
    py.abort();
    await loading;
    if (py.failed) fails.push('abort during load marked Python failed: ' + py.failReason);
    if (py.ready) fails.push('ready after an aborted load');
    const q = { id: 'p', setup: '', assertion: { type: 'stdout', value: '2' } };
    const r = await py.evaluate('print(1 + 1)', q);
    if (!r.ok) fails.push('next run did not reload Python: ' + JSON.stringify(r));
    if (r.ok && py.failed) fails.push('still flagged failed');
    py.abort();
    return fails;
  }));

  report('Python: learner code cannot forge a result; builtins reset between runs', await page.evaluate(async () => {
    const { app } = window.__ghost;
    const fails = [];
    await app.py.init();
    if (!app.py.ready) return ['python not ready: ' + app.py.failReason];
    const q = { id: 'forge', setup: '', assertion: { type: 'binding', name: 'x', value: 42 } };
    const forgeries = {
      'js.postMessage': 'import js\nfrom pyodide.ffi import to_js\njs.postMessage(to_js({"id": "x", "kind": "run", "result": {"stdout": "", "probe": {"value": 42}}}, dict_converter=js.Object.fromEntries))\nx = 1',
      'replace js.postMessage': 'import js\njs.postMessage = lambda *a: None\nx = 1',
      'hook self.onmessage': 'import js\njs.self.onmessage = lambda e: None\nx = 1',
    };
    for (const [label, code] of Object.entries(forgeries)) {
      const r = await app.py.evaluate(code, q);
      if (r.ok) fails.push(label + ' FORGED A PASS');
    }
    const preview = await app.py.preview('x = 6 * 7\nprint("hi")', q);
    if (!preview.probe || preview.probe.value !== 42 || preview.stdout.trim() !== 'hi') {
      fails.push('preview shape: ' + JSON.stringify(preview));
    }
    const honest = await app.py.evaluate('x = 6 * 7', q);
    if (!honest.ok) fails.push('honest answer failed after forgery attempts: ' + honest.detail);
    await app.py.evaluate('import builtins\nbuiltins.len = lambda s: 99\nbuiltins.print = None\nx = 0', q);
    const lenQ = { id: 'len', setup: '', assertion: { type: 'binding', name: 'n', value: 2 } };
    const r2 = await app.py.evaluate('n = len([1, 2])\nprint("ok")', lenQ);
    if (!r2.ok) fails.push('builtins patch leaked into the next run: ' + r2.detail);
    return fails;
  }));
}

if (!process.env.SKIP_PYTHON) {
  // A refused boot leaves Pyodide's own fetch promise rejected inside the
  // worker, which Chrome reports as a page error. Expected here; not counted.
  const errorsBefore = pageErrors.length;
  report('Python: SRI is enforced on what runs (tampered hashes refuse to boot)', await page.evaluate(async () => {
    const { PYODIDE_SRI, PYODIDE_INDEX_URL } = window.__ghost;
    const fails = [];
    const bogus = 'sha384-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
    const boot = (integrity) => new Promise((resolve) => {
      const w = new Worker('pyodide-worker.js?v=sri-test');
      const ch = new MessageChannel();
      const done = (r) => { try { w.terminate(); } catch (_) {} resolve(r); };
      const timer = setTimeout(() => done({ kind: 'timeout' }), 90000);
      ch.port1.onmessage = (e) => { clearTimeout(timer); done(e.data); };
      w.postMessage({ kind: 'connect', port: ch.port2 }, [ch.port2]);
      ch.port1.postMessage({ id: 'sri', kind: 'init', indexURL: PYODIDE_INDEX_URL, integrity });
    });
    for (const file of ['pyodide.js', 'pyodide.asm.js', 'python_stdlib.zip']) {
      const r = await boot(Object.assign({}, PYODIDE_SRI, { [file]: bogus }));
      if (r.kind !== 'error') fails.push('booted with a tampered hash for ' + file + ': ' + JSON.stringify(r).slice(0, 120));
    }
    const ok = await boot(PYODIDE_SRI);
    if (ok.kind !== 'ready') fails.push('real hashes did not boot: ' + JSON.stringify(ok).slice(0, 160));
    return fails;
  }));
  pageErrors.splice(errorsBefore).forEach((e) => {
    if (!/Failed to fetch|integrity/i.test(e)) pageErrors.push(e);
  });
}

// ------------------------------------------------------ promotion / panels
// Own context: promotions and imports change saved progress, which the
// checks above and the offline reload below must not see.
{
  const jsSolutions = JSON.parse(fs.readFileSync(new URL('./js_solutions.json', import.meta.url), 'utf8'));
  const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx2.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__cspViolations.push(e.violatedDirective + ' ' + e.blockedURI);
    });
    try { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.motion', 'off'); } catch (_) {}
  });
  const p2 = await ctx2.newPage();
  const p2Errors = [];
  p2.on('pageerror', (e) => p2Errors.push(e.message));
  await p2.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await p2.waitForFunction(() => window.__ghost && window.__ghost.app && (window.__ghost.app.sql.ready || window.__ghost.app.sql.failed), { timeout: 30000 });
  await p2.evaluate(() => {
    window.__t = {
      sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
      async idle(app, ms = 15000) {
        const t0 = Date.now();
        while (app._busy && Date.now() - t0 < ms) await new Promise((r) => setTimeout(r, 20));
      },
      async enterTrack(track) {
        const { app } = window.__ghost;
        if (app.mode === 'TRACK') { app.onData('\x03'); await this.idle(app); }
        await app._runBusy('', (seq) => app.cmdStart(track, seq));
        await this.idle(app);
        return app;
      },
      async screen(app) {
        await new Promise((r) => app.term.write('', r));
        const b = app.term.buffer.active;
        const out = [];
        for (let i = 0; i < b.length; i++) { const l = b.getLine(i); if (l) out.push(l.translateToString(true)); }
        return out.join('\n');
      },
      async typeLine(app, text) { app.onData(text + '\r'); await this.sleep(30); await this.idle(app); },
    };
  });

  report('promotion: no answer key is a meta-command in its track', await p2.evaluate((jsSol) => {
    const { app, QUESTIONS } = window.__ghost;
    const fails = [];
    const keys = { sql: [], python: [], javascript: Object.values(jsSol), rust: [] };
    for (const track of Object.keys(QUESTIONS)) {
      for (const tier of Object.keys(QUESTIONS[track])) {
        for (const q of QUESTIONS[track][tier]) {
          if (q.expected_query) keys[track].push(q.expected_query);
          if (q.fallback_expected) keys[track].push(q.fallback_expected);
          if (q.assertion && typeof q.assertion.structure === 'string') keys[track].push(q.assertion.structure);
          ((q.qa && q.qa.accept) || []).forEach((a) => keys[track].push(a));
        }
      }
    }
    const saved = app.state.getActiveTrack(), savedEx = app.exState;
    let n = 0;
    try {
      app.exState = null;
      for (const track of Object.keys(keys)) {
        app.state.setActiveTrack(track);
        for (const k of keys[track]) {
          n++;
          if (app._tryMetaCommand(k) !== null) fails.push(track + ' answer is a meta-command: ' + JSON.stringify(k).slice(0, 80));
        }
      }
    } finally { app.state.setActiveTrack(saved); app.exState = savedEx; }
    if (n < 300) fails.push('only ' + n + ' answer keys checked');
    // `rank` takes only known arguments; anything else still goes to the grader.
    app.state.setActiveTrack('sql');
    try {
      ['rank', 'rank brief', 'RANK Full', 'rank sql', 'rank rust',
       'review', 'topics', 'TOPICS sql', 'topics rust', 'achievements'].forEach((s) => {
        if (app._tryMetaCommand(s) === null) fails.push(JSON.stringify(s) + ' is not a meta-command in a track');
      });
      ['rank constructor', 'rank __proto__', 'rank foo', 'rank brief x', 'rank() over (order by id)',
       'review x', 'reviews', 'topics foo', 'topics constructor', 'topics sql x', 'achievements 1', 'topics()'].forEach((s) => {
        if (app._tryMetaCommand(s) !== null) fails.push(JSON.stringify(s) + ' was caught as a meta-command');
      });
    } finally { app.state.setActiveTrack(saved); }
    return fails;
  }, jsSolutions));

  report('promotion: `rank` rejects inherited names; `rank brief|full` in a track never grades', await p2.evaluate(async () => {
    const { app, PromoPrefs, PromoLog } = window.__ghost;
    const t = window.__t;
    const fails = [];
    for (const arg of ['constructor', '__proto__', 'toString']) {
      app.term.clear();
      app.cmdRank(arg);
      const scr = await t.screen(app);
      if (!/Usage: rank/.test(scr)) fails.push('`rank ' + arg + '` did not print the usage line');
      if (/SERVICE RECORD/.test(scr)) fails.push('`rank ' + arg + '` printed a service record');
    }
    await t.enterTrack('sql');
    const qid = app.currentQ && app.currentQ.id;
    const attempts = app.state.sessionAttempts;
    for (const style of ['brief', 'full']) {
      await t.typeLine(app, 'rank ' + style);
      if (PromoPrefs.get().style !== style) fails.push('`rank ' + style + '` in a track left style ' + PromoPrefs.get().style);
      if (app.inputBuffer !== '') fails.push('`rank ' + style + '` stayed in the buffer: ' + JSON.stringify(app.inputBuffer));
    }
    await t.typeLine(app, 'rank sql');
    if (!/SERVICE RECORD/.test(await t.screen(app))) fails.push('`rank sql` in a track printed no record');
    if (PromoLog.get('sql', 'introductory')) fails.push('a `rank` command was logged as an attempt');
    if (app.currentQ && app.currentQ.id !== qid) fails.push('question moved after `rank` commands');
    if (app.state.sessionAttempts !== attempts) fails.push('attempts went from ' + attempts + ' to ' + app.state.sessionAttempts + ' after `rank` commands');
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('promotion: a hint seen in a preview is logged; completed items are not touched', await p2.evaluate(async () => {
    const { app, PromoLog, QUESTIONS } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.enterTrack('sql');
    const q = app.currentQ;
    if (!q || !q.hint) return ['first SQL question has no hint: ' + (q && q.id)];
    app.runAside(() => app.cmdGoto(q.id));
    await t.idle(app);
    const e = PromoLog.get('sql', 'introductory');
    if (!e || !e.h[q.id]) fails.push('preview of ' + q.id + ' showed its hint but the ledger has no hint: ' + JSON.stringify(e));
    // A completed item keeps its first-try state.
    const done = QUESTIONS.sql.introductory.find((x) => x.hint && x.id !== q.id);
    app.state.markComplete('sql', done.id);
    app.runAside(() => app.cmdGoto(done.id));
    await t.idle(app);
    const e2 = PromoLog.get('sql', 'introductory');
    if (e2 && e2.h[done.id]) fails.push('preview of a completed item logged a hint');
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('promotion: `rank` reprints at the current width; import forgets it', await (async () => {
    const fails = [];
    const fresh = await p2.evaluate(async () => {
      const { app, QUESTIONS, PromoLog, PromoSeen } = window.__ghost;
      app.state.resetAll(); PromoLog.clear(); PromoSeen.clear();
      const json = app.state.exportJson();
      const pool = QUESTIONS.sql.introductory;
      pool.slice(0, pool.length - 1).forEach((q) => app.state.markComplete('sql', q.id));
      const t = window.__t;
      await t.enterTrack('sql');
      const q = app.currentQ;
      app.inputBuffer = q.expected_query; app.cursorPos = q.expected_query.length; app.redrawInput();
      await app.doSubmit(); await t.idle(app);
      return { json, tier: app.state.getCurrentTier('sql') };
    });
    if (fresh.tier !== 'amateur') return ['setup: promotion did not happen (tier ' + fresh.tier + ')'];
    await p2.setViewportSize({ width: 390, height: 844 });
    await p2.waitForFunction(() => window.__ghost.app.term.cols <= 60, null, { timeout: 5000 }).catch(() => {});
    const narrow = await p2.evaluate(async () => {
      const { app } = window.__ghost;
      const t = window.__t;
      app.term.clear();
      await t.typeLine(app, 'rank');
      await new Promise((r) => app.term.write('', r));
      const b = app.term.buffer.active;
      let wrapped = 0, promoted = false;
      for (let i = 0; i < b.length; i++) {
        const l = b.getLine(i);
        if (!l) continue;
        if (l.isWrapped) wrapped++;
        if (/PROMOTED/.test(l.translateToString(true))) promoted = true;
      }
      return { cols: app.term.cols, wrapped, promoted };
    });
    if (!narrow.promoted) fails.push('`rank` did not reprint the promotion');
    if (narrow.cols > 60) fails.push('setup: terminal did not narrow (' + narrow.cols + ' cols)');
    if (narrow.wrapped) fails.push(narrow.wrapped + ' soft-wrapped rows in the reprint at ' + narrow.cols + ' cols');
    await p2.setViewportSize({ width: 1280, height: 800 });
    await p2.waitForFunction(() => window.__ghost.app.term.cols > 60, null, { timeout: 5000 }).catch(() => {});
    const after = await p2.evaluate(async (json) => {
      const { app } = window.__ghost;
      const t = window.__t;
      await t.typeLine(app, 'exit');
      app._doImport(json);
      app.term.clear();
      app.cmdRank();
      const scr = await t.screen(app);
      return { promoted: /PROMOTED/.test(scr), done: app.state.totalCompleted() };
    }, fresh.json);
    if (after.done !== 0) fails.push('setup: import left ' + after.done + ' completed');
    if (after.promoted) fails.push('`rank` reprinted a promotion from before the import');
    return fails;
  })());

  report('panels: SQL grade object unchanged; result panel shows only learner rows; one sr-live message per grade', await p2.evaluate(async () => {
    const { app, QUESTIONS } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.enterTrack('sql');
    const q = QUESTIONS.sql.introductory[0];     // SELECT * FROM customers
    const wrong = 'SELECT id FROM customers';
    const rRight = await app.sql.evaluate(q.expected_query, q);
    const rWrong = await app.sql.evaluate(wrong, q);
    if (JSON.stringify(rRight) !== '{"ok":true}') fails.push('evaluate() JSON changed: ' + JSON.stringify(rRight));
    const wj = JSON.parse(JSON.stringify(rWrong));
    if (wj.ok !== false || 'userSets' in wj || Object.keys(wj).some((k) => !['ok', 'detail'].includes(k))) fails.push('wrong grade JSON: ' + JSON.stringify(rWrong).slice(0, 160));
    const cellsOf = (r) => new Set(((r && r.userSets) || []).flatMap((s) => s.rows.flat()).map((v) => String(v)));
    const learner = cellsOf(rWrong), expected = cellsOf(rRight);
    if (!learner.size || !expected.size) fails.push('userSets empty');
    if ([...learner].some((v) => !/^\d+$/.test(v))) fails.push('userSets of the wrong answer hold more than the learner\'s ids');
    // Graded through the real path: the panel shows the learner's rows only.
    app.inputBuffer = wrong; app.cursorPos = wrong.length; app.redrawInput();
    const live = document.getElementById('sr-live'); const msgs = [];
    const mo = new MutationObserver(() => msgs.push(live.textContent));
    mo.observe(live, { childList: true, characterData: true, subtree: true });
    await app.doSubmit(); await t.idle(app); await t.sleep(80);
    const n1 = msgs.length;
    const cells = [...document.querySelectorAll('#sql-result-body td')].map((td) => td.textContent);
    if (!cells.length) fails.push('result panel empty after a wrong submit');
    const leaked = cells.filter((c) => expected.has(c) && !learner.has(c));
    if (leaked.length) fails.push('expected-only values in the result panel: ' + leaked.slice(0, 5).join(', '));
    app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput();
    app.inputBuffer = app.currentQ.expected_query; app.cursorPos = app.inputBuffer.length; app.redrawInput();
    await app.doSubmit(); await t.idle(app); await t.sleep(80);
    mo.disconnect();
    if (n1 !== 1 || msgs.length - n1 !== 1) fails.push('sr-live messages per grade: wrong ' + n1 + ', right ' + (msgs.length - n1));
    return fails;
  }));

  report('promotion / panels page: no CSP violations, no page errors', await p2.evaluate(() => window.__cspViolations.slice()).then((v) => {
    const fails = v.map((x) => 'CSP: ' + x);
    p2Errors.forEach((e) => fails.push('pageerror: ' + e));
    return fails;
  }));
  await ctx2.close();
}

// ------------------------------------------------------ learning layer (v4.2)
// Own context, fresh storage, motion off: hint ladder, ledger, review,
// topics, achievements. Grades go through the real doSubmit path.
{
  const ctx3 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx3.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__cspViolations.push(e.violatedDirective + ' ' + e.blockedURI);
    });
    try { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.motion', 'off'); } catch (_) {}
  });
  const p3 = await ctx3.newPage();
  const p3Errors = [];
  p3.on('pageerror', (e) => p3Errors.push(e.message));
  await p3.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await p3.waitForFunction(() => window.__ghost && window.__ghost.app && (window.__ghost.app.sql.ready || window.__ghost.app.sql.failed), { timeout: 30000 });
  await p3.evaluate(() => {
    window.__t = {
      sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
      async idle(app, ms = 15000) {
        const t0 = Date.now();
        while (app._busy && Date.now() - t0 < ms) await new Promise((r) => setTimeout(r, 20));
      },
      async enterTrack(track) {
        const { app } = window.__ghost;
        if (app.mode === 'TRACK') { app.onData('\x03'); await this.idle(app); }
        await app._runBusy('', (seq) => app.cmdStart(track, seq));
        await this.idle(app);
        return app;
      },
      async screen(app) {
        await new Promise((r) => app.term.write('', r));
        const b = app.term.buffer.active;
        const out = [];
        for (let i = 0; i < b.length; i++) { const l = b.getLine(i); if (l) out.push(l.translateToString(true)); }
        return out.join('\n');
      },
      async typeLine(app, text) { app.onData(text + '\r'); await this.sleep(30); await this.idle(app); },
      async submit(app, text) {
        app.inputBuffer = text; app.cursorPos = text.length; app.redrawInput();
        await app.doSubmit(); await this.idle(app);
      },
      /** Fresh progress and learning keys, at the GHOST> prompt. */
      async fresh() {
        const { app, LearnLog, Achievements, PromoLog, PromoSeen } = window.__ghost;
        if (app.mode !== 'IDLE') { app.onData('\x03'); await this.idle(app); }
        app.state.resetAll(); PromoLog.clear(); PromoSeen.clear(); LearnLog.clear(); Achievements.clear();
        app._hintPos.clear(); app._review = null;
        app.ui.renderAll(app);
        return app;
      },
      liveLog() {
        const live = document.getElementById('sr-live'); const msgs = [];
        const mo = new MutationObserver(() => { if (live.textContent) msgs.push(live.textContent); });
        mo.observe(live, { childList: true, characterData: true, subtree: true });
        return { msgs, stop: () => mo.disconnect() };
      },
    };
  });

  report('learning: new commands in help, palette and Tab completion; they never grade', await p3.evaluate(async () => {
    const { app, GhostPanels } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    app.term.clear();
    await t.typeLine(app, 'help');
    let scr = await t.screen(app);
    ['review', 'topics [track]', 'achievements'].forEach((c) => { if (!scr.includes(c)) fails.push('help lacks ' + c); });
    const idle = GhostPanels.paletteItems().map((i) => i.line);
    ['review', 'topics', 'topics python', 'achievements'].forEach((c) => { if (!idle.includes(c)) fails.push('IDLE palette lacks ' + c); });
    app.inputBuffer = 'achie'; app.cursorPos = 5; app.handleTab();
    if (app.inputBuffer !== 'achievements ') fails.push('Tab completed to ' + JSON.stringify(app.inputBuffer));
    app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput();
    await t.typeLine(app, 'topics foo');
    if (!/Usage: topics/.test(await t.screen(app))) fails.push('`topics foo` printed no usage line');
    await t.enterTrack('sql');
    const tr = GhostPanels.paletteItems().map((i) => i.line);
    ['review', 'topics', 'topics rust', 'achievements', 'hint'].forEach((c) => { if (!tr.includes(c)) fails.push('track palette lacks ' + c); });
    app.term.clear();
    await t.typeLine(app, 'help');
    scr = await t.screen(app);
    ['review', 'topics [track]', 'achievements'].forEach((c) => { if (!scr.includes(c)) fails.push('in-track help lacks ' + c); });
    const attempts = app.state.sessionAttempts, qid = app.currentQ.id;
    for (const c of ['topics', 'topics sql', 'achievements', 'review']) await t.typeLine(app, c);
    if (app.state.sessionAttempts !== attempts) fails.push('a learning command was graded');
    if (!app.currentQ || app.currentQ.id !== qid) fails.push('question moved after learning commands (nothing was due)');
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('learning: hint ladder steps 1 to 3, repeats the last with a note, falls back to the old hint', await p3.evaluate(async () => {
    const { app, LearnLog, PromoLog, QUESTIONS, hintLadder } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.enterTrack('sql');
    const q = app.currentQ;
    if (!q || !Array.isArray(q.hints) || q.hints.length !== 3) return ['first SQL question has no 3-step ladder'];
    app.term.clear();
    const step = document.getElementById('hint-step');
    if (step.textContent !== '1/3') fails.push('hint button shows ' + JSON.stringify(step.textContent) + ' before any hint');
    for (let i = 0; i < 4; i++) await t.typeLine(app, 'hint');
    const scr = await t.screen(app);
    ['Hint 1 of 3', 'Hint 2 of 3', 'Hint 3 of 3', 'That was the last hint'].forEach((s) => { if (!scr.includes(s)) fails.push('screen lacks ' + JSON.stringify(s)); });
    if ((scr.match(/Hint 3 of 3/g) || []).length !== 2) fails.push('the last rung was not repeated once');
    const flat = scr.replace(/\s+/g, ' ');
    q.hints.forEach((h, i) => { if (!flat.includes(h.replace(/\s+/g, ' ').slice(0, 40))) fails.push('rung ' + (i + 1) + ' text not shown'); });
    if (step.textContent !== '3/3') fails.push('hint button shows ' + JSON.stringify(step.textContent) + ' after the last rung');
    const it = LearnLog.get(q.id);
    if (!it || it.h !== 3) fails.push('ledger hint level ' + JSON.stringify(it && it.h));
    const pl = PromoLog.get('sql', 'introductory');
    if (!pl || !pl.h[q.id]) fails.push('promotion record lost "with hint"');
    // The HINT button takes the same path.
    await t.submit(app, q.expected_query);
    const q2 = app.currentQ;
    document.getElementById('btn-hint').click(); await t.idle(app);
    if ((LearnLog.get(q2.id) || {}).h !== 1) fails.push('HINT button did not log level 1');
    if (step.textContent !== '2/3') fails.push('hint button shows ' + JSON.stringify(step.textContent) + ' after one press');
    // No `hints`: the old single hint, no "of 3".
    const q3 = QUESTIONS.sql.introductory.find((x) => x.hint && x.id !== q.id && x.id !== q2.id);
    const saved = q3.hints;
    const keepQ = app.currentQ;
    try {
      delete q3.hints;
      app.currentQ = q3;
      await t.screen(app);      // flush queued writes before clearing
      app.term.clear();
      await t.typeLine(app, 'hint');
      const s3 = await t.screen(app);
      if (!s3.replace(/\s+/g, ' ').includes(q3.hint.slice(0, 30))) fails.push('fallback hint text not shown');
      if (/Hint \d of \d/.test(s3)) fails.push('fallback hint labelled as a ladder');
      if (hintLadder(q3).length !== 1) fails.push('hintLadder fallback length ' + hintLadder(q3).length);
    } finally { q3.hints = saved; app.currentQ = keepQ; }
    // Hint text with < > & reaches #sr-live as text, never markup.
    let lt = null, rung = -1;
    for (const tr of Object.keys(QUESTIONS)) for (const ti of Object.keys(QUESTIONS[tr])) for (const x of QUESTIONS[tr][ti]) {
      if (!lt && Array.isArray(x.hints)) { const k = x.hints.findIndex((h) => /[<>&]/.test(h)); if (k >= 0) { lt = x; rung = k; } }
    }
    if (!lt) fails.push('no hint with < > & found');
    else {
      app.currentQ = lt;
      try {
        app._hintPos.set(lt.id, rung);        // the next press shows that rung
        app._hintStep();
        app.writePrompt();
        const live = document.getElementById('sr-live');
        if (live.children.length || !live.textContent.includes(lt.hints[rung])) fails.push('hint with < > & not announced as plain text: ' + live.textContent.slice(0, 80));
      } finally { app.currentQ = keepQ; app._hintPos.delete(lt.id); }
    }
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('learning: ledger records attempts, misses and first try; bad values and a throwing localStorage are survived', await p3.evaluate(async () => {
    const { app, LearnLog } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.enterTrack('sql');
    const q1 = app.currentQ;
    await t.submit(app, 'SELECT id FROM customers');
    await t.submit(app, q1.expected_query);
    const a = LearnLog.get(q1.id);
    if (!a || a.a !== 2 || a.w !== 1 || a.f !== 0 || a.c !== 1 || !a.r) fails.push('missed-then-cleared entry: ' + JSON.stringify(a));
    const q2 = app.currentQ;
    await t.submit(app, q2.expected_query);
    const b = LearnLog.get(q2.id);
    if (!b || b.a !== 1 || b.w !== 0 || b.f !== 1 || b.c !== 1 || b.r) fails.push('first-try entry: ' + JSON.stringify(b));
    if (LearnLog.read().n !== 3) fails.push('review clock ' + LearnLog.read().n + ', expected 3');
    // Junk in storage: unknown qids dropped, numbers clamped, no throw.
    const keep = localStorage.getItem('ghost.learn.v1');
    localStorage.setItem('ghost.learn.v1', JSON.stringify({ v: 1, n: 'x', items: { nope: { a: 1 }, constructor: { a: 1 }, sql_intro_01: { a: 1e9, h: 99, r: { d0: '<b>' } } } }));
    const r = LearnLog.read();
    if (Object.keys(r.items).join() !== 'sql_intro_01' || r.items.sql_intro_01.a !== 999 || r.items.sql_intro_01.h !== 3 || r.items.sql_intro_01.r || r.n !== 0) fails.push('junk read as ' + JSON.stringify(r));
    localStorage.setItem('ghost.learn.v1', '{not json');
    if (Object.keys(LearnLog.read().items).length) fails.push('unparsable value not ignored');
    // Review clock: three submits on one other question count once.
    LearnLog.clear();
    LearnLog.grade('sql_intro_05', false, false); LearnLog.grade('sql_intro_05', true, false);
    ['sql_intro_06', 'sql_intro_06', 'sql_intro_06', 'sql_intro_07'].forEach((id, i) => LearnLog.grade(id, i === 3, false));
    const clock = (LearnLog.get('sql_intro_05').r || {}).q || [];
    if (clock.join() !== 'sql_intro_06,sql_intro_07') fails.push('review clock counted ' + JSON.stringify(clock));
    localStorage.setItem('ghost.learn.v1', keep);
    // localStorage refuses the new keys: the grade still completes.
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (/^ghost\.(learn|achv)/.test(k)) throw new DOMException('quota', 'QuotaExceededError');
      return orig.call(this, k, v);
    };
    try {
      const q3 = app.currentQ;
      await t.submit(app, q3.expected_query);
      if (!app.state.isComplete('sql', q3.id)) fails.push('grade did not complete with a throwing setItem');
      if (!(LearnLog.get(q3.id) || {}).c) fails.push('in-memory fallback lost the ledger entry');
      app._hintStep(); app.writePrompt();
    } catch (e) { fails.push('threw: ' + e.message); }
    finally { Storage.prototype.setItem = orig; }
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('learning: spaced review queues misses, comes due, re-grades without touching completion or the promotion record', await p3.evaluate(async () => {
    const { app, LearnLog, GhostPanels, Achievements } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.enterTrack('sql');
    const q1 = app.currentQ;
    await t.submit(app, 'SELECT 1');
    await t.submit(app, q1.expected_query);                 // clock 2, queued
    for (let i = 0; i < 5; i++) await t.submit(app, app.currentQ.expected_query);   // 5 other questions
    if (LearnLog.due(app.state).length) fails.push('due after 5 other questions');
    if (!document.getElementById('btn-due').hidden) fails.push('due badge shown with nothing due');
    await t.submit(app, app.currentQ.expected_query);       // the 6th other question
    const due = LearnLog.due(app.state);
    if (due.join() !== q1.id) fails.push('due list ' + JSON.stringify(due) + ', expected ' + q1.id);
    const btn = document.getElementById('btn-due');
    if (btn.hidden || document.getElementById('due-n').textContent !== '1') fails.push('due badge: hidden=' + btn.hidden + ' n=' + document.getElementById('due-n').textContent);
    const cell = document.querySelector('.mmap-cell.due');
    if (!cell || !/due for review/.test(cell.getAttribute('aria-label') || '')) fails.push('map has no due cell with a label');
    const pal = GhostPanels.paletteItems().find((i) => i.line === 'review');
    if (!pal || !/1 due/.test(pal.label)) fails.push('palette review item: ' + JSON.stringify(pal));
    const doneBefore = app.state.totalCompleted();
    const promoBefore = localStorage.getItem('ghost.promo.log.v1');
    const nextQ = app.currentQ.id;
    await t.typeLine(app, 'review');
    if (!app.currentQ || app.currentQ.id !== q1.id || !app._review) return fails.concat(['review did not serve ' + q1.id + ' (got ' + (app.currentQ && app.currentQ.id) + ')']);
    if (!document.querySelector('#active-question .q-card[data-review="1"]')) fails.push('card not marked as review');
    if (!/Review/.test(document.getElementById('action-status').textContent)) fails.push('status line: ' + document.getElementById('action-status').textContent);
    const log = t.liveLog();
    await t.submit(app, 'SELECT 2');
    if (!app._review || app.currentQ.id !== q1.id) fails.push('a wrong review answer left the item');
    await t.submit(app, q1.expected_query);
    log.stop();
    if (log.msgs.length !== 2) fails.push('sr-live messages for two review grades: ' + JSON.stringify(log.msgs));
    if (app.state.totalCompleted() !== doneBefore) fails.push('completion changed: ' + doneBefore + ' -> ' + app.state.totalCompleted());
    if (localStorage.getItem('ghost.promo.log.v1') !== promoBefore) fails.push('promotion record changed by review grades');
    const it = LearnLog.get(q1.id);
    if (!it || !it.r || it.rw !== 1 || it.ra !== 2 || it.a !== 2 || it.w !== 1) fails.push('after a missed review: ' + JSON.stringify(it));
    if (app._review || !app.currentQ || app.currentQ.id !== nextQ) fails.push('did not return to ' + nextQ + ' (at ' + (app.currentQ && app.currentQ.id) + ')');
    if (LearnLog.due(app.state).length) fails.push('requeued item due at once');
    if (!Achievements.has('first_review')) fails.push('first_review not earned');
    // Next calendar day: due again; `review` at GHOST> starts the track.
    const raw = JSON.parse(localStorage.getItem('ghost.learn.v1'));
    raw.items[q1.id].r.d0 = '2000-01-01';
    localStorage.setItem('ghost.learn.v1', JSON.stringify(raw));
    if (LearnLog.due(app.state).join() !== q1.id) fails.push('not due on a later day');
    await t.typeLine(app, 'exit');
    await t.typeLine(app, 'review');
    if (app.mode !== 'TRACK' || !app._review || app.currentQ.id !== q1.id) fails.push('`review` at GHOST> did not start the review');
    app.onData('\x03'); await t.idle(app);
    if (app._review) fails.push('Ctrl+C left the review flag set');
    await t.typeLine(app, 'review');
    await t.submit(app, q1.expected_query);
    const done = LearnLog.get(q1.id);
    if (!done || done.r || done.rv !== 1) fails.push('clean review did not pass: ' + JSON.stringify(done));
    if (LearnLog.itemState(app.state, 'sql', q1.id) !== 'reviewed') fails.push('item state ' + LearnLog.itemState(app.state, 'sql', q1.id));
    // Cleared with the second hint: queued too; one hint is not.
    const h2 = app.currentQ;
    await t.typeLine(app, 'hint'); await t.typeLine(app, 'hint');
    await t.submit(app, h2.expected_query);
    if (!(LearnLog.get(h2.id) || {}).r) fails.push('cleared with hint 2 but not queued');
    const h1 = app.currentQ;
    await t.typeLine(app, 'hint');
    await t.submit(app, h1.expected_query);
    if ((LearnLog.get(h1.id) || {}).r) fails.push('cleared with hint 1 but queued');
    if (LearnLog.itemState(app.state, 'sql', h1.id) !== 'hint') fails.push('hint-1 item state ' + LearnLog.itemState(app.state, 'sql', h1.id));
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('learning: topics radar and list match the ledger; radar animates in full motion only', await p3.evaluate(async () => {
    const { app, LearnLog, TAG_VOCAB, GhostLearnUI, QUESTIONS } = window.__ghost;
    const t = window.__t;
    const fails = [];
    GhostLearnUI._track = null;
    app.ui.renderAll(app);
    const rows = LearnLog.mastery(app.state, 'sql');
    if (rows.map((r) => r.tag).join() !== TAG_VOCAB.sql.join()) fails.push('mastery tags differ from TAG_VOCAB.sql');
    if (!rows.some((r) => r.score > 0)) fails.push('no topic above 0 after clears');
    const lis = document.querySelectorAll('#topics-list li');
    if (lis.length !== TAG_VOCAB.sql.length) fails.push('list rows ' + lis.length);
    rows.forEach((r, i) => {
      const li = lis[i];
      if (!li || li.querySelector('.tl').textContent !== r.tag || li.querySelector('.tp').textContent !== Math.round(r.score * 100) + '%') fails.push('row ' + (i + 1) + ' does not match ' + r.tag);
    });
    const shape = document.querySelector('#topics-radar .radar-shape');
    if (!shape || shape.getAttribute('points').trim().split(/\s+/).length !== rows.length) fails.push('radar polygon missing or wrong point count');
    if (document.querySelectorAll('#topics-radar .radar-num').length !== rows.length) fails.push('radar axis numbers');
    app.term.clear();
    await t.typeLine(app, 'topics');
    const scr = await t.screen(app);
    rows.forEach((r) => { if (!scr.includes(r.tag)) fails.push('`topics` lacks ' + r.tag); });
    if (!scr.includes(Math.round(rows[0].score * 100) + '%')) fails.push('`topics` score differs from the panel');
    document.querySelector('#topics-tracks button[data-ttrack="rust"]').click();
    if (document.querySelectorAll('#topics-list li').length !== TAG_VOCAB.rust.length) fails.push('track switch did not redraw');
    if (document.querySelector('#topics-tracks button[data-ttrack="rust"]').getAttribute('aria-pressed') !== 'true') fails.push('track switch aria-pressed');
    document.querySelector('#topics-tracks button[data-ttrack="sql"]').click();
    // A change redraws the radar; only full motion animates it.
    const bump = (lvl) => {
      document.documentElement.setAttribute('data-motion', lvl);
      const q = Object.values(QUESTIONS.sql).flat().find((x) => !app.state.isComplete('sql', x.id));
      app.state.markComplete('sql', q.id);
      GhostLearnUI.render(app);
      const g = document.querySelector('#topics-radar .radar-shape-g');
      return g ? g.getAnimations().length : -1;
    };
    const off = bump('off'), red = bump('reduced'), full = bump('full');
    document.documentElement.setAttribute('data-motion', 'off');
    if (off !== 0 || red !== 0) fails.push('radar animated with motion off/reduced: ' + off + '/' + red);
    if (full < 1) fails.push('radar did not animate in full motion');
    return fails;
  }));

  report('learning: achievements earned once, inside the grade\'s one sr-live message; award API and registry', await p3.evaluate(async () => {
    const { app, Achievements, LearnLog, QUESTIONS } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.enterTrack('sql');
    let log = t.liveLog();
    await t.submit(app, app.currentQ.expected_query);
    log.stop();
    if (log.msgs.length !== 1 || log.msgs[0] !== 'Correct. Achievement: First clear.') fails.push('first clear sr-live: ' + JSON.stringify(log.msgs));
    const toast = document.getElementById('achv-toast');
    if (toast.hidden || toast.getAttribute('aria-hidden') !== 'true' || !/First clear/.test(toast.textContent)) fails.push('toast not shown (hidden from AT)');
    if (!/Achievement: First clear/.test(await t.screen(app))) fails.push('terminal lacks the achievement line');
    log = t.liveLog();
    await t.submit(app, app.currentQ.expected_query);
    log.stop();
    if (log.msgs.length !== 1 || /Achievement/.test(log.msgs[0])) fails.push('second clear sr-live: ' + JSON.stringify(log.msgs));
    app.state.streak = 9;
    await t.submit(app, app.currentQ.expected_query);
    if (!Achievements.has('streak_10')) fails.push('streak_10 not earned at a streak of ' + app.state.streak);
    // Tier checks read the ledger.
    const pool = QUESTIONS.sql.introductory;
    pool.forEach((q) => app.state.markComplete('sql', q.id));
    const o = JSON.parse(localStorage.getItem('ghost.learn.v1'));
    pool.forEach((q) => { o.items[q.id] = { a: 1, w: 0, f: 1, c: 1, h: 0, s: 1, rv: 0, ra: 0, rw: 0 }; });
    localStorage.setItem('ghost.learn.v1', JSON.stringify(o));
    const ctx = { state: app.state, track: 'sql', qid: pool[9].id, tier: 'introductory', ok: true, review: false, learn: LearnLog.read() };
    let got = Achievements.evaluate(ctx).map((d) => d.id);
    if (!got.includes('tier_first_try') || !got.includes('tier_no_hints')) fails.push('tier achievements: ' + JSON.stringify(got));
    got = Achievements.evaluate(ctx);
    if (got.length) fails.push('earned twice: ' + JSON.stringify(got.map((d) => d.id)));
    if (Achievements.award('nope') !== false) fails.push('award of an unknown id');
    if (Achievements.register({ id: 'Bad Id', label: 'x' }) !== false) fails.push('bad id registered');
    if (Achievements.register({ id: 'test_sprint', label: 'Sprint test', desc: 'Test entry.' }) !== true) fails.push('register failed');
    if (Achievements.register({ id: 'test_sprint', label: 'again' }) !== false) fails.push('duplicate registered');
    if (Achievements.award('test_sprint') !== true) fails.push('award returned false');
    if (document.getElementById('sr-live').textContent !== 'Achievement: Sprint test.') fails.push('award() outside a grade not announced: ' + document.getElementById('sr-live').textContent);
    if (Achievements.award('test_sprint') !== false) fails.push('awarded twice');
    app.ui.renderAll(app);
    const lis = document.querySelectorAll('#achv-list li');
    if (lis.length !== Achievements.registry.length) fails.push('panel rows ' + lis.length + ' vs registry ' + Achievements.registry.length);
    if (document.querySelectorAll('#achv-list li.earned').length !== Achievements.list().filter((d) => d.at).length) fails.push('earned rows differ');
    app.term.clear();
    await t.typeLine(app, 'achievements');
    if (!/Sprint test/.test(await t.screen(app))) fails.push('`achievements` lacks a registered entry');
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('learning: a tier-crossing grade carries the promotion and its achievements in one sr-live message', await p3.evaluate(async () => {
    const { app, Achievements, QUESTIONS } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.enterTrack('sql');
    for (let i = 0; i < 9; i++) await t.submit(app, app.currentQ.expected_query);
    const log = t.liveLog();
    await t.submit(app, app.currentQ.expected_query);
    log.stop();
    if (app.state.getCurrentTier('sql') !== 'amateur') fails.push('setup: no promotion (tier ' + app.state.getCurrentTier('sql') + ')');
    if (log.msgs.length !== 1) fails.push('sr-live messages for the crossing grade: ' + JSON.stringify(log.msgs));
    else if (!/Amateur/.test(log.msgs[0]) || !/Achievements: .*No hints.*All first try/.test(log.msgs[0])) fails.push('crossing message: ' + JSON.stringify(log.msgs[0]));
    if (!Achievements.has('tier_no_hints') || !Achievements.has('tier_first_try')) fails.push('tier achievements not stored');
    if (app.currentQ && app.currentQ.id !== QUESTIONS.sql.amateur[0].id) fails.push('next question after the crossing: ' + (app.currentQ && app.currentQ.id));
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('learning: reset clears ledger and achievements; import clears the ledger, keeps achievements; export unchanged', await p3.evaluate(async () => {
    const { app, LearnLog, Achievements } = window.__ghost;
    const t = window.__t;
    const fails = [];
    if (app.mode !== 'IDLE') { app.onData('\x03'); await t.idle(app); }
    const json = app.state.exportJson();
    if (/ghost\.|"items"|"got"/.test(json)) fails.push('export carries learning data');
    if (!Object.keys(LearnLog.read().items).length || !Achievements.list().some((d) => d.at)) fails.push('setup: nothing to clear');
    const earned = Achievements.list().filter((d) => d.at).map((d) => d.id).sort().join();
    const log = t.liveLog();
    app._doImport(json);
    log.stop();
    if (Object.keys(LearnLog.read().items).length) fails.push('import kept the ledger');
    if (Achievements.list().filter((d) => d.at).map((d) => d.id).sort().join() !== earned) fails.push('import changed achievements');
    if (log.msgs.some((m) => /Achievement/.test(m))) fails.push('import announced an achievement');
    await t.typeLine(app, 'reset');
    await t.typeLine(app, 'yes');
    if (Object.keys(LearnLog.read().items).length) fails.push('reset kept the ledger');
    if (Achievements.list().some((d) => d.at)) fails.push('reset kept achievements');
    if (!document.getElementById('btn-due').hidden) fails.push('due badge after reset');
    return fails;
  }));

  report('learning: mobile sheet holds the new panels; due badge runs `review`', await (async () => {
    const fails = [];
    await p3.evaluate(async () => {
      const { app, QUESTIONS } = window.__ghost;
      const t = window.__t;
      await t.fresh();
      await t.enterTrack('sql');
      await t.submit(app, 'SELECT 1');
      await t.submit(app, QUESTIONS.sql.introductory[0].expected_query);
      for (let i = 0; i < 6; i++) await t.submit(app, app.currentQ.expected_query);
    });
    await p3.setViewportSize({ width: 390, height: 844 });
    await p3.waitForTimeout(200);
    await p3.click('[data-sheet-open="progress"]');
    const inSheet = await p3.evaluate(() => {
      const b = document.getElementById('m-sheet-body');
      const svg = b.querySelector('#topics-radar svg');
      return { topics: !!b.querySelector('.topics-panel #topics-list li'), achv: !!b.querySelector('.achv-panel #achv-list li'),
               radarW: svg ? svg.getBoundingClientRect().width : 0 };
    });
    if (!inSheet.topics || !inSheet.achv) fails.push('progress sheet lacks the new panels: ' + JSON.stringify(inSheet));
    if (inSheet.radarW < 100) fails.push('radar width in the sheet ' + inSheet.radarW);
    await p3.keyboard.press('Escape');
    if (!(await p3.isVisible('#btn-due'))) fails.push('due badge not visible at 390px');
    else {
      const state = () => p3.evaluate(() => ({ review: !!window.__ghost.app._review, q: window.__ghost.app.currentQ && window.__ghost.app.currentQ.id,
                                              buf: window.__ghost.app.inputBuffer, mode: window.__ghost.app.mode }));
      const settle = async () => {
        await p3.waitForTimeout(150);
        await p3.waitForFunction(() => !window.__ghost.app._busy, null, { timeout: 5000 }).catch(() => {});
        await p3.waitForTimeout(50);
      };
      // Keyboard: Enter on the badge runs `review` and nothing reaches xterm.
      await p3.focus('#btn-due');
      await p3.keyboard.press('Enter');
      await settle();
      let r = await state();
      if (!r.review || r.q !== 'sql_intro_01') fails.push('Enter on the due badge did not start the review: ' + JSON.stringify(r));
      if (r.buf !== '') fails.push('Enter on the due badge left input in the terminal: ' + JSON.stringify(r.buf));
      // Pointer: same.
      await p3.evaluate(async () => { const { app } = window.__ghost; app.onData('\x03'); await window.__t.idle(app); });
      await p3.click('#btn-due');
      await settle();
      r = await state();
      if (!r.review || r.q !== 'sql_intro_01') fails.push('a click on the due badge did not start the review: ' + JSON.stringify(r));
    }
    await p3.setViewportSize({ width: 1280, height: 800 });
    return fails;
  })());

  report('learning page: no CSP violations, no page errors', await p3.evaluate(() => window.__cspViolations.slice()).then((v) => {
    const fails = v.map((x) => 'CSP: ' + x);
    p3Errors.forEach((e) => fails.push('pageerror: ' + e));
    return fails;
  }));
  await ctx3.close();
}

// -------------------------------------------------------------- page level
report('page: no CSP violations, no page errors', await page.evaluate(() => window.__cspViolations.slice()).then((v) => {
  const fails = v.map((x) => 'CSP: ' + x);
  pageErrors.forEach((e) => fails.push('pageerror: ' + e));
  return fails;
}));

{
  const fails = [];
  const info = await page.evaluate(async () => {
    const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(() => r(null), 10000))]);
    if (!reg) return { error: 'no service worker became ready' };
    const keys = [];
    for (const name of await caches.keys()) {
      const c = await caches.open(name);
      for (const req of await c.keys()) keys.push(new URL(req.url).pathname.split('/').pop() + new URL(req.url).search);
    }
    return { script: reg.active && reg.active.scriptURL, keys };
  });
  if (info.error) fails.push(info.error);
  else {
    if (!/bundle=/.test(info.script || '')) fails.push('sw registered without asset versions: ' + info.script);
    for (const f of ['content-bundle.js?v=', 'pyodide-worker.js?v=', 'sql-worker.js?v=']) {
      if (!info.keys.some((k) => k.startsWith(f))) fails.push('not precached: ' + f);
    }
    if (info.keys.some((k) => k === 'content-bundle.js')) fails.push('unversioned content-bundle.js still cached');
  }
  // Offline reload: the shell, the bundle, and SQL still work.
  await context.setOffline(true);
  try {
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForFunction(() => window.__ghost && window.__ghost.app, { timeout: 20000 });
    const off = await page.evaluate(async () => {
      const { app, QUESTIONS } = window.__ghost;
      const t0 = Date.now();
      while (!(app.sql.ready || app.sql.failed) && Date.now() - t0 < 15000) await new Promise((r) => setTimeout(r, 50));
      while (!window.CONTENT_BUNDLE && Date.now() - t0 < 15000) await new Promise((r) => setTimeout(r, 50));
      const q = QUESTIONS.sql.introductory[0];
      const r = app.sql.ready ? await app.sql.evaluate(q.expected_query, q) : { ok: false, detail: app.sql.failReason };
      return { bundle: !!window.CONTENT_BUNDLE, sql: r.ok, detail: r.detail };
    });
    if (!off.bundle) fails.push('offline: content bundle did not load');
    if (!off.sql) fails.push('offline: SQL failed: ' + off.detail);
  } catch (e) {
    fails.push('offline reload failed: ' + e.message);
  } finally {
    await context.setOffline(false);
  }
  report('service worker: versioned precache, offline reload works', fails);
}

await browser.close();
if (failed) {
  console.log('\n' + failed + ' failure(s)');
  process.exit(1);
}
console.log('\nALL ENGINE REGRESSION CHECKS GREEN');
