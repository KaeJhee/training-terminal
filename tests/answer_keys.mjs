/**
 * Grade every shipped answer key in a headless browser, Chrome unless BROWSER says otherwise.
 *
 *   SQL:      each expected_query, through SqlEngine
 *   Python:   each fallback_expected, through Pyodide (includes hidden checks)
 *   JavaScript: tests/js_solutions.json, through JsEngine
 *   Rust:     each qa.accept / qa.reject, through the page's RustEngine
 *   C++:      each qa.accept / qa.reject, through the page's CppEngine
 *   CUDA:     the same through CudaEngine
 *   HIP:      the same through HipEngine, once the hip bank has questions
 *             (hasHip); before that a notice (HIP-SPEC section 8, Phase A)
 *
 *   Beginner: the key of each tier's `write` item, through its track's engine (v5.0)
 *
 * Also checks progress validation, the JS sandbox, and Python abort.
 *
 * Usage:
 *   PLAYWRIGHT_MODULE=/path/to/playwright/index.js \
 *   CHROME_PATH=/usr/bin/google-chrome \
 *   node tests/answer_keys.mjs http://127.0.0.1:8765/
 *   BROWSER=firefox … runs them in Playwright's Firefox (its workers differ: CI does both)
 */
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const pageUrl = process.argv[2] || 'http://127.0.0.1:8765/';
const modPath = process.env.PLAYWRIGHT_MODULE || 'playwright';
const pw = await import(path.isAbsolute(modPath) ? pathToFileURL(modPath).href : modPath);
const name = process.env.BROWSER || 'chromium';   // also firefox, webkit
const type = pw[name] || (pw.default && pw.default[name]);
if (!type) {
  console.error(`playwright ${name} export not found`);
  process.exit(1);
}

const solutions = JSON.parse(
  fs.readFileSync(new URL('./js_solutions.json', import.meta.url), 'utf8')
);

const launchOpts = { headless: true, args: name === 'chromium' ? ['--disable-dev-shm-usage'] : [] };
if (process.env.CHROME_PATH && name === 'chromium') launchOpts.executablePath = process.env.CHROME_PATH;

const browser = await type.launch(launchOpts);
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

const open = async () => {
  await page.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction(() => window.__ghost && window.__ghost.app, { timeout: 20000 });
};
await open();
// A job's log needs a sign-in on GitHub, an annotation does not.
const annotate = (level, text) => { if (process.env.GITHUB_ACTIONS) console.log(`::${level} title=answer keys, ${name}::${text.replace(/%/g, '%25').replace(/\r?\n/g, '%0A')}`); };

function report(label, fails) {
  if (!fails.length) {
    console.log(`PASS  ${label}`);
    return 0;
  }
  console.log(`FAIL  ${label} (${fails.length})`);
  fails.slice(0, 12).forEach((f) => console.log('      ' + f));
  annotate('error', [label, ...fails.slice(0, 12)].join('\n'));
  return fails.length;
}

let failed = 0;

const sqlFails = await page.evaluate(async () => {
  const { QUESTIONS, app } = window.__ghost;
  const fails = [];
  const t0 = Date.now();
  while (!app.sql.ready && !app.sql.failed && Date.now() - t0 < 15000) {
    await new Promise((r) => setTimeout(r, 50));
  }
  if (!app.sql.ready) return ['sql engine not ready: ' + (app.sql.failReason || 'timeout')];
  for (const tier of Object.keys(QUESTIONS.sql)) {
    for (const q of QUESTIONS.sql[tier]) {
      const r = await app.sql.evaluate(q.expected_query, q);
      if (!r.ok) fails.push(q.id + ': ' + (r.detail || 'not ok'));
    }
  }
  // Ties make RANK differ from DENSE_RANK; a zero-count status makes WHERE differ from CASE.
  const sqlById = {};
  for (const tier of Object.keys(QUESTIONS.sql)) for (const q of QUESTIONS.sql[tier]) sqlById[q.id] = q;
  const mustReject = [
    ['sql_exp_05', 'SELECT mechanic_id, COUNT(*), RANK() OVER (ORDER BY COUNT(*) DESC) FROM work_orders GROUP BY mechanic_id'],
    ['sql_exp_09', 'SELECT status, COUNT(*) FROM work_orders WHERE total_cost >= 4000 GROUP BY status'],
  ];
  for (const [qid, query] of mustReject) {
    const r = await app.sql.evaluate(query, sqlById[qid]);
    if (r.ok) fails.push(qid + ' accepted: ' + query);
  }
  return fails;
});
failed += report('SQL expected queries', sqlFails);

const jsFails = await page.evaluate(async (sols) => {
  const { QUESTIONS, app } = window.__ghost;
  const fails = [];
  const ids = [];
  for (const tier of Object.keys(QUESTIONS.javascript)) {
    for (const q of QUESTIONS.javascript[tier]) ids.push(q);
  }
  for (const q of ids) {
    const code = sols[q.id];
    if (!code) { fails.push(q.id + ': missing reference solution'); continue; }
    const r = await app.js.evaluate(code, q);
    if (!r.ok) fails.push(q.id + ': ' + (r.detail || 'not ok'));
  }
  return fails;
}, solutions);
failed += report('JavaScript reference solutions', jsFails);

const rustFails = await page.evaluate(async () => {
  const { QUESTIONS, RustEngine } = window.__ghost;
  const engine = new RustEngine();
  const fails = [];
  let accept = 0;
  let reject = 0;
  for (const tier of Object.keys(QUESTIONS.rust)) {
    for (const q of QUESTIONS.rust[tier]) {
      const qa = q.qa || { accept: [], reject: [] };
      if (!(qa.accept || []).length || !(qa.reject || []).length) fails.push(q.id + ' has no qa accept or reject cases');
      for (const src of qa.accept || []) {
        accept++;
        const r = await engine.evaluate(src, q);
        if (!r.ok) fails.push(q.id + ' accept ' + JSON.stringify(src) + ' -> ' + (r.detail || ''));
      }
      for (const item of qa.reject || []) {
        reject++;
        const r = await engine.evaluate(item.input, q);
        if (r.ok) fails.push(q.id + ' reject was accepted: ' + JSON.stringify(item.input));
        else if (item.expect_msg && String(r.detail || '').indexOf(item.expect_msg) === -1) {
          fails.push(q.id + ' reject msg ' + JSON.stringify(r.detail) + ' missing ' + item.expect_msg);
        }
      }
    }
  }
  const variants = [
    ['rs_intro_01', 'let shop_open: bool = true;', true, null],
    ['rs_intro_01', 'let shop_open = true; // open', true, null],
    ['rs_intro_02', 'let mut counter: i32 = 0;', true, null],
    ['rs_intro_01', 'let shop_open = true // open', false, 'missing `;`'],
  ];
  const byId = {};
  for (const tier of Object.keys(QUESTIONS.rust)) {
    for (const q of QUESTIONS.rust[tier]) byId[q.id] = q;
  }
  for (const [qid, src, expectOk, msg] of variants) {
    const r = await engine.evaluate(src, byId[qid]);
    if (!!r.ok !== expectOk) fails.push('variant ' + qid + ' ' + src + ' ok=' + r.ok + ' ' + (r.detail || ''));
    else if (msg && String(r.detail || '').indexOf(msg) === -1) fails.push('variant msg ' + r.detail);
  }
  // Counts come from the data (tests/qa_harness.py owns the lists); only an
  // empty extraction fails here.
  if (!accept || !reject) fails.push('no rust qa cases found: accept ' + accept + ' reject ' + reject);
  return fails;
});
failed += report('Rust grader (qa cases + variants)', rustFails);

// v4.3: the page's C++ and CUDA graders on every cpp / cuda qa case
// (tests/pattern_qa.mjs owns the full checks; this proves the built page
// wires the same engines).
const cppFails = await page.evaluate(async () => {
  const { QUESTIONS, CppEngine, CudaEngine, app } = window.__ghost;
  const fails = [];
  if (!CppEngine || !CudaEngine) return ['CppEngine / CudaEngine not exported on window.__ghost'];
  if (app._engineFor('cpp') !== app.engines.cpp || !(app.engines.cpp instanceof CppEngine)) fails.push('cpp does not route to CppEngine');
  if (app._engineFor('cuda') !== app.engines.cuda || !(app.engines.cuda instanceof CudaEngine)) fails.push('cuda does not route to CudaEngine');
  for (const track of ['cpp', 'cuda']) {
    const engine = app.engines[track];
    let accept = 0;
    let reject = 0;
    for (const tier of Object.keys(QUESTIONS[track] || {})) {
      for (const q of QUESTIONS[track][tier]) {
        const qa = q.qa || { accept: [], reject: [] };
        for (const src of qa.accept || []) {
          accept++;
          const r = await engine.evaluate(src, q);
          if (!r.ok) fails.push(q.id + ' accept ' + JSON.stringify(src) + ' -> ' + (r.detail || ''));
        }
        for (const item of qa.reject || []) {
          reject++;
          const r = await engine.evaluate(item.input, q);
          if (r.ok) fails.push(q.id + ' reject was accepted: ' + JSON.stringify(item.input));
          else if (String(r.detail || '').indexOf(item.expect_msg || '') === -1) {
            fails.push(q.id + ' reject msg ' + JSON.stringify(r.detail) + ' missing ' + item.expect_msg);
          }
        }
      }
    }
    if (!accept || !reject) fails.push('no ' + track + ' qa cases found: accept ' + accept + ' reject ' + reject);
  }
  return fails;
});
failed += report('C++ and CUDA graders (qa cases)', cppFails);

// v4.5 (HIP-SPEC 3.3): hip routes to HipEngine and grades every hip qa case,
// once the bank has a hip_* question (hasHip). An empty bank (Phase A) has no
// HipEngine yet: a notice, not a pass.
const hipRes = await page.evaluate(async () => {
  const { QUESTIONS, HipEngine, app } = window.__ghost;
  const bank = QUESTIONS.hip || {};
  const qs = Object.keys(bank).reduce((a, ti) => a.concat(bank[ti] || []), []);
  const hasHip = qs.some((q) => q && /^hip_/.test(q.id));
  if (!hasHip) return { skip: 'no hip questions yet (' + qs.length + ' in the bank)' + (HipEngine ? '' : ', no HipEngine on window.__ghost') };
  const fails = [];
  if (!HipEngine) return { fails: ['the bank has ' + qs.length + ' hip questions but HipEngine is not exported on window.__ghost'] };
  let engine = null;
  try { engine = app._engineFor('hip'); } catch (e) { fails.push('hip has no engine: ' + e.message); }
  if (engine && (engine !== app.engines.hip || !(engine instanceof HipEngine))) fails.push('hip does not route to HipEngine');
  if (!engine) return { fails };
  let accept = 0;
  let reject = 0;
  for (const q of qs) {
    const qa = q.qa || { accept: [], reject: [] };
    for (const src of qa.accept || []) {
      accept++;
      const r = await engine.evaluate(src, q);
      if (!r.ok) fails.push(q.id + ' accept ' + JSON.stringify(src) + ' -> ' + (r.detail || ''));
    }
    for (const item of qa.reject || []) {
      reject++;
      const r = await engine.evaluate(item.input, q);
      if (r.ok) fails.push(q.id + ' reject was accepted: ' + JSON.stringify(item.input));
      else if (String(r.detail || '').indexOf(item.expect_msg || '') === -1) {
        fails.push(q.id + ' reject msg ' + JSON.stringify(r.detail) + ' missing ' + item.expect_msg);
      }
    }
  }
  if (!accept || !reject) fails.push('no hip qa cases found: accept ' + accept + ' reject ' + reject);
  return { fails };
});
if (hipRes.skip) console.log('NOTE  HIP grader (qa cases): ' + hipRes.skip);
else failed += report('HIP grader (qa cases)', hipRes.fails);

const stateFails = await page.evaluate(() => {
  const { GameState } = window.__ghost;
  const fails = [];
  const gs = new GameState();
  const before = gs.exportJson();
  let threw = false;
  try { gs.importJson('{"version":4}'); }
  catch (e) {
    threw = true;
    if (!/completed/.test(String(e.message))) fails.push('bad import message: ' + e.message);
  }
  if (!threw) fails.push('malformed import did not throw');
  if (gs.exportJson() !== before) fails.push('malformed import changed saved state');
  localStorage.setItem('ghostTerminal.state', '{"version":4}');
  const recovered = new GameState();
  const parsed = JSON.parse(recovered.exportJson());
  if (!parsed.completed || !parsed.completed.python || !Array.isArray(parsed.activity)) {
    fails.push('load() did not recover a valid shape from {"version":4}');
  }
  if (recovered.getCurrentTier('python') !== 'introductory') {
    fails.push('recovered state is not at introductory');
  }
  // Old saves that only knew python/sql must keep javascript and rust keys.
  localStorage.setItem('ghostTerminal.state', JSON.stringify({
    version: 3,
    completed: { python: { py_intro_01: true }, sql: {} },
    activity: [],
  }));
  const migrated = new GameState();
  const m = JSON.parse(migrated.exportJson());
  if (!m.completed.javascript || !m.completed.rust) fails.push('migration dropped javascript or rust');
  // v4.3: an old save gets empty cpp / cuda maps (D19), in TRACKS order.
  if (JSON.stringify(m.completed.cpp) !== '{}' || JSON.stringify(m.completed.cuda) !== '{}') fails.push('migration did not add empty cpp / cuda: ' + JSON.stringify(m.completed));
  if (Object.keys(m.completed).join() !== window.__ghost.TRACKS.join()) fails.push('migrated track keys: ' + Object.keys(m.completed).join());
  if (!m.completed.python.py_intro_01) fails.push('migration dropped existing python progress');
  localStorage.removeItem('ghostTerminal.state');
  return fails;
});
failed += report('progress validation and migration', stateFails);

const sandboxFails = await page.evaluate(async () => {
  const { app } = window.__ghost;
  const fails = [];
  const code = [
    'let fetch_type = typeof fetch;',
    'let proto_type = "missing";',
    'try {',
    '  const proto = Object.getPrototypeOf(Object.getPrototypeOf(self));',
    '  proto_type = typeof (proto && proto.fetch);',
    '} catch (e) { proto_type = "throw"; }',
    'let beacon_type = typeof (navigator && navigator.sendBeacon);',
  ].join('\n');
  const q = {
    id: 'sandbox_probe',
    setup: '',
    assertion: {
      type: 'expression',
      expression: '[fetch_type, proto_type, beacon_type]',
      expected: ['undefined', 'undefined', 'undefined'],
    },
  };
  const r = await app.js.evaluate(code, q);
  if (!r.ok) fails.push(r.detail || 'sandbox probe failed');
  return fails;
});
failed += report('JS sandbox (fetch removed from prototype)', sandboxFails);

console.log('Python engine loading (Pyodide)…');
const pyStart = Date.now();
// Pyodide comes over the network. One broken download is a warning; the second one in a row is a failure.
const pyWhy = await page.evaluate(async () => { const { app } = window.__ghost; await app.py.init(); return app.py.ready ? '' : app.py.failReason || 'unknown'; });
if (pyWhy) {
  console.log('WARN  Python did not load at the first try: ' + pyWhy);
  annotate('warning', 'Python did not load at the first try: ' + pyWhy);
  await open();
}
const pyFails = await page.evaluate(async () => {
  const { QUESTIONS, app } = window.__ghost;
  const fails = [];
  await app.py.init();
  if (!app.py.ready) return ['python not ready: ' + (app.py.failReason || 'unknown')];
  for (const tier of ['introductory', 'amateur', 'intermediate', 'experienced', 'master']) {
    for (const q of QUESTIONS.python[tier]) {
      if (!q.fallback_expected) { fails.push(q.id + ': no fallback_expected'); continue; }
      const r = await app.py.evaluate(q.fallback_expected, q);
      if (!r.ok) fails.push(q.id + ': ' + (r.detail || 'not ok'));
    }
  }
  // Literal expected value should not pass a question that has a hidden check.
  const intro = QUESTIONS.python.introductory.find((q) => q.id === 'py_intro_04');
  const cheat = await app.py.evaluate('total = 15', intro);
  if (cheat.ok) fails.push('py_intro_04 accepted the literal total = 15');
  // Hidden checks that reject pasted literals or a skipped technique.
  const pyById = {};
  for (const tier of Object.keys(QUESTIONS.python)) for (const q of QUESTIONS.python[tier]) pyById[q.id] = q;
  const mustReject = [
    ['py_am_04', 'nums = []\nfor i in range(1, n + 1):\n    nums.append(i)'],
    ['py_int_05', 'evens = [x for x in nums if x % 2 == 0]'],
    ['py_int_06', 'doubled = [x * 2 for x in nums]'],
    ['py_mas_03', 'result = [1, 2, 3, 4]'],
    ['py_mas_05', 'total = sum(nums)'],
    ['py_mas_05', 'import functools\ntotal = 0\nfor x in nums:\n    total += x'],
    ['py_mas_02', 'def factorial(n):\n    out = 1\n    for i in range(2, n + 1):\n        out *= i\n    return out'],
    ['py_mas_07', 'def make_counter():\n    box = [0]\n    def inner():\n        box[0] += 1\n        return box[0]\n    return inner\nc = make_counter()'],
    ['py_mas_08', 'coords = [3, 4]'],
    ['py_mas_09', "info = ['Nissan', 2020]"],
  ];
  for (const [qid, code] of mustReject) {
    const r = await app.py.evaluate(code, pyById[qid]);
    if (r.ok) fails.push(qid + ' accepted a shortcut: ' + JSON.stringify(code));
  }
  // Correct answers written another way must still pass the hidden checks.
  const mustAccept = [
    ['py_mas_05', 'import functools as ft\ntotal = ft.reduce(lambda a, b: a + b, nums)'],
    ['py_mas_05', 'from functools import reduce as fold\ntotal = fold(lambda a, b: a + b, nums)'],
    ['py_mas_02', 'import functools\n@functools.cache\ndef factorial(n):\n    return 1 if n <= 1 else n * factorial(n - 1)'],
    ['py_mas_02', 'from functools import lru_cache\n@lru_cache(maxsize=None)\ndef factorial(n):\n    return 1 if n <= 1 else n * factorial(n - 1)'],
  ];
  for (const [qid, code] of mustAccept) {
    const r = await app.py.evaluate(code, pyById[qid]);
    if (!r.ok) fails.push(qid + ' rejected a correct answer: ' + JSON.stringify(code) + ' -> ' + (r.detail || ''));
  }
  // The py_mas_05 check must never modify the real functools module, even when the run errors.
  await app.py.evaluate('total = sum(nums)', pyById.py_mas_05);
  const restored = await app.py.evaluate("import functools, _functools\nsame = functools.reduce is _functools.reduce",
    { id:'reduce_restored', setup:'', assertion:{ type:'binding', name:'same', value:true } });
  if (!restored.ok) fails.push('functools.reduce was modified by a py_mas_05 run: ' + (restored.detail || ''));
  const exp = QUESTIONS.python.experienced.find((q) => q.id === 'py_exp_04');
  const noneCheck = await app.py.evaluate(exp.fallback_expected, exp);
  if (!noneCheck.ok) fails.push('py_exp_04 reference failed: ' + noneCheck.detail);
  // Unlock Master once every experienced question is recorded complete.
  const gs = app.state;
  for (const tier of ['introductory', 'amateur', 'intermediate', 'experienced']) {
    for (const q of QUESTIONS.python[tier]) gs.markComplete('python', q.id);
  }
  if (gs.getCurrentTier('python') !== 'master') {
    fails.push('python tier after experienced gate is ' + gs.getCurrentTier('python'));
  }
  const next = gs.getNextQuestion('python');
  if (!next || !String(next.id).startsWith('py_mas_')) {
    fails.push('next python question is not a master item: ' + (next && next.id));
  }
  return fails;
});
console.log('Python grading took ' + ((Date.now() - pyStart) / 1000).toFixed(1) + 's');
failed += report('Python reference answers + Master unlock', pyFails);

// v5.0 (E90): the key of every beginner tier's `write` item, through the engine the page uses.
const beg = await page.evaluate(async (sols) => {
  const { app } = window.__ghost, tracks = (window.BEGINNER_BUNDLE || {}).tracks, fails = [], seen = [];
  if (!tracks) return { fails: ['beginner-bundle.js did not load'], seen };
  for (const track of Object.keys(tracks)) {
    for (const it of tracks[track].items.filter((x) => x.fmt === 'write')) {
      const a = it.q.assertion || {}, key = it.q.expected_query || it.q.fallback_expected || a.structure || sols[it.id];
      if (!key) { fails.push(it.id + ': no key'); continue; }
      const r = await app._engineFor(track).evaluate(key, it.q);
      if (!r.ok) fails.push(it.id + ' refuses its own key: ' + (r.detail || ''));
      const none = await app._engineFor(track).evaluate(key.replace(/\w+/, 'zzz'), it.q);
      if (none.ok) fails.push(it.id + ' accepts its key with another first word');
      seen.push(it.id);
    }
  }
  return { fails, seen };
}, solutions);
failed += report('Beginner `write` items: ' + (beg.seen.join(', ') || 'none written yet'), beg.fails);

const abortFails = await page.evaluate(async () => {
  const { app } = window.__ghost;
  const fails = [];
  if (!app.py.ready) await app.py.init();
  if (!app.py.ready) return ['python not ready for abort test'];
  const q = {
    id: 'abort_probe',
    setup: '',
    assertion: { type: 'stdout', value: 'hi' },
    fallback_expected: 'print("hi")',
  };
  const pending = app.py.evaluate('while True:\n    pass', q);
  await new Promise((r) => setTimeout(r, 200));
  const t0 = Date.now();
  app.py.abort();
  const result = await pending;
  const elapsed = Date.now() - t0;
  if (!result.aborted && !/abort/i.test(result.detail || '')) {
    fails.push('abort did not stop the loop: ' + JSON.stringify(result));
  }
  if (elapsed > 4000) fails.push('abort took ' + elapsed + 'ms');
  const again = await app.py.evaluate('print(1 + 1)', {
    id: 'after_abort',
    setup: '',
    assertion: { type: 'stdout', value: '2' },
  });
  if (!again.ok) fails.push('python did not recover after abort: ' + (again.detail || ''));
  return fails;
});
failed += report('Python infinite-loop abort', abortFails);

if (errors.length) {
  console.log('page errors:');
  errors.slice(0, 8).forEach((e) => console.log('  ' + e));
  failed += errors.length;
}

await browser.close();
if (failed) {
  console.log('\n' + failed + ' failure(s)');
  process.exit(1);
}
console.log('\nALL ANSWER KEYS GREEN');
