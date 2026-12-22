#!/usr/bin/env node
/**
 * Checkpoint B of docs/v5/README.md section 5, on the page as it is served, with nothing
 * switched on or replaced by the test: a new learner gets from `start <track>` through the
 * ten steps of Absolute Beginner and the lesson to the first core question.
 *
 *   keyboard   each of the seven tracks at 1280 px with real key presses and no click: first
 *              screen, pages, ten items, a reload in the middle, the lesson, and the first
 *              core question, which is then answered (CUDA and HIP with the tracks before
 *              them finished, as their lock asks)
 *   phone      each track at 375 x 812 with taps (typing only where text is asked), a reload
 *              in the middle; nothing is wider than the screen
 *   exam       each track: `start <track>`, `exam`, a reload at question 5, 12 right answers,
 *              the lesson, the first core question
 *   v4.5       progress that the v4.5.0 page wrote itself (tests/fixtures/v45_progress.json):
 *              each `start` serves the next core question, no beginner step comes, nothing is
 *              lost, the share code is the same GT1 code as before
 *   share      that GT1 code, and a GT2 code of a learner who finished the tier, on a fresh
 *              browser: both lead to the core question
 *   offline    after one visit: SQL, JavaScript, Rust and C++ from `start` to an answered core
 *              question without a network; Python up to its engine, which is not stored
 *
 *   PLAYWRIGHT_MODULE=... node tests/first_steps.mjs http://127.0.0.1:8765/ [part ...]
 * Parts: keyboard phone exam v45 share offline. Python's core question needs jsDelivr
 * (SKIP_PYTHON=1 leaves only that question out). Exit 0 green, 1 on a failure.
 */
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const pageUrl = /^https?:/.test(process.argv[2] || '') ? process.argv[2] : 'http://127.0.0.1:8765/';
const parts = process.argv.slice(2).filter((a) => !/^https?:/.test(a));
const PARTS = ['keyboard', 'phone', 'exam', 'v45', 'share', 'offline'];
if (parts.some((x) => !PARTS.includes(x))) { console.error('parts: ' + PARTS.join(' ')); process.exit(2); }
const wants = (x) => !parts.length || parts.includes(x);
const modPath = process.env.PLAYWRIGHT_MODULE || 'playwright';
const pw = await import(path.isAbsolute(modPath) ? pathToFileURL(modPath).href : modPath);
const chromium = pw.chromium || pw.default.chromium;
const launch = { headless: true, args: ['--disable-dev-shm-usage'] };
if (process.env.CHROME_PATH) launch.executablePath = process.env.CHROME_PATH;
const browser = await chromium.launch(launch);

const read = (file) => JSON.parse(fs.readFileSync(new URL(file, import.meta.url), 'utf8'));
const TRACKS = read('../src/content/beginner/index.json').open;
const V45 = read('./fixtures/v45_progress.json');
const JS = read('./js_solutions.json');
const BEFORE = { cuda: ['cpp'], hip: ['cpp', 'cuda'] };
const NEEDS_NET = (t) => t === 'python' && !!process.env.SKIP_PYTHON;

let failures = 0;
const report = (label, fails) => {
  console.log((fails.length ? 'FAIL  ' : 'PASS  ') + label);
  fails.slice(0, 12).forEach((f) => console.log('      ' + f));
  failures += fails.length;
};
const same = (fails, label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fails.push(`${label}: ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); };

/** A browser that never saw the page, or one with `storage` in it. */
async function visit(storage = {}, opts = {}, fails = []) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block', ...opts });
  await ctx.addInitScript((s) => {
    if (localStorage.length) return;                       // a reload keeps what the page wrote
    Object.entries({ 'ghost.motion': 'off', ...s }).forEach(([k, v]) => localStorage.setItem(k, v));
  }, storage);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { if (!/pyodide-worker\.js/.test(e.stack || '')) fails.push('pageerror: ' + e.message); });
  await p.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await ready(p);
  return p;
}
const ready = async (p) => {
  await p.waitForFunction(() => window.__ghost && window.__ghost.app && window.__ghost.app.sql.ready && window.BEGINNER_BUNDLE && window.CONTENT_BUNDLE, null, { timeout: 30000 });
  await idle(p);
};
async function idle(p) {
  await p.waitForTimeout(30);
  await p.waitForFunction(() => !window.__ghost.app._busy, null, { timeout: 90000 });
  await p.evaluate(() => new Promise((r) => window.__ghost.app.term.write('', r)));
}
/** Where the learner is, and what somebody who knows would type now. */
const here = (p) => p.evaluate((js) => {
  const { app, begState } = window.__ghost, B = app._beg, x = B && B.path[B.pos], it = x && x.item, q = app.currentQ, track = app.state.getActiveTrack();
  const letters = !!(it && it.options), key = (q) => q.expected_query || q.fallback_expected || (q.assertion && q.assertion.structure) || js[q.id] || '';
  return {
    at: !B ? (q ? q.id : app.mode) : B.mode === 'exam' ? 'question ' + x.n : !x ? 'first' : x.page ? 'page ' + x.n : 'item ' + x.n,
    state: track && begState(app.state, track), letters, write: !!(it && it.q), id: it && it.id,
    right: !B ? [q ? key(q) : ''] : !it ? [''] : it.steps ? [it.steps[B.step].line] : it.blanks ? (it.sets ? it.sets[0] : it.blanks.map((b) => b.accept[0]))
      : letters ? ['ABCDE'[B.order.indexOf(it.options.findIndex((o) => o.ok))]] : [it.q ? key(it.q) : it.fmt === 'predict' ? it.expect : String(it.answer)],
    wide: document.documentElement.scrollWidth - innerWidth,
    small: [...document.querySelectorAll('#guided-bar button, #btn-submit')].filter((b) => b.offsetParent && (b.offsetHeight < 40 || b.offsetWidth < 40)).map((b) => b.id || b.dataset.beg),
  };
}, Object.fromEntries(Object.entries(JS).map(([id, v]) => [id, typeof v === 'string' ? v : v.code])));
/** All that the terminal holds, one space for each gap. */
const text = (p) => p.evaluate(() => { const b = window.__ghost.app.term.buffer.active, out = []; for (let i = 0; i < b.length; i++) out.push((b.getLine(i).isWrapped ? '' : ' ') + b.getLine(i).translateToString(true)); return out.join('').replace(/\s+/g, ' '); });
const first = (p, t, n = 0) => p.evaluate(([t, n]) => Object.values(window.__ghost.QUESTIONS[t]).flat()[n].id, [t, n]);
const ids = (p, t) => p.evaluate((t) => Object.values(window.__ghost.QUESTIONS[t]).flat().map((q) => q.id), t);

/** Tab until the terminal has the focus, as somebody without a mouse does. */
async function reach(p) {
  const there = () => p.evaluate(() => document.activeElement === window.__ghost.app.term.textarea);
  for (let i = 0; i < 40; i++) { if (await there()) return i; await p.keyboard.press('Tab'); }
  throw new Error('Tab does not reach the terminal');
}
/** Two ways to answer: keys only, or a finger on a phone. */
const keys = {
  async say(p, words) { await reach(p); await p.keyboard.type(words); await p.keyboard.press('Enter'); await idle(p); },
  async answer(p, h) {
    for (const line of h.right) {
      const rows = line.split('\n');
      for (let i = 0; i < rows.length; i++) { if (i) await p.keyboard.press('Enter'); await p.keyboard.type(rows[i]); }
      await p.keyboard.press(h.core ? 'Control+Shift+Enter' : h.write ? 'Control+Enter' : 'Enter');
      await idle(p);
    }
  },
};
const finger = {
  async say(p, words) { await p.locator('.xterm-screen').tap(); await p.keyboard.type(words); await p.keyboard.press('Enter'); await idle(p); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(360); },
  async answer(p, h) {
    for (const line of h.right) {
      if (h.letters) await p.locator(`#guided-bar [data-beg="${line}"]`).tap();
      else {
        if (line) { await p.locator('.xterm-screen').tap(); const rows = line.split('\n'); for (let i = 0; i < rows.length; i++) { if (i) await p.keyboard.press('Enter'); await p.keyboard.type(rows[i]); } }
        await p.locator('#btn-submit').tap();
      }
      await idle(p);
      await p.evaluate(() => document.activeElement.blur());
      await p.waitForTimeout(360);                          // nobody reads a step sooner (E68)
    }
  },
};

/** From the present step to the end of the tier or the exam. Returns the steps met. */
async function walk(p, hand, track, fails, { phone = false, stop = '' } = {}) {
  const met = [];
  for (let i = 0; i < 60; i++) {
    const h = await here(p);
    if (phone && (h.wide > 0 || h.small.length)) fails.push(`${h.at}: ${h.wide} px too wide, small buttons ${h.small}`);
    if (!/^(first|page|item|question) ?\d*$/.test(h.at) || h.at === stop) return met;
    if (h.at === met[met.length - 1] && !(met.again = (met.again || 0) + 1 < 9)) { fails.push('stuck at ' + h.at); return met; }
    if (h.at !== met[met.length - 1]) met.push(h.at);
    await hand.answer(p, h);
  }
  fails.push('no end after ' + met.join(', '));
  return met;
}
/** The lesson was shown, the first core question waits; answered, it counts. */
async function core(p, hand, track, fails, state = 'done') {
  const want = await first(p, track), h = await here(p), seen = await text(p);
  same(fails, 'the first core question', [h.at, h.state], [want, state]);
  if (!/ · INTRODUCTORY · CONCEPTS/.test(seen)) fails.push('the lesson was not shown: ' + seen.slice(-200));
  if (NEEDS_NET(track) || h.at !== want) return;
  await hand.answer(p, { ...h, core: true });
  same(fails, 'the first core question is answered', await p.evaluate(([t, q]) => window.__ghost.app.state.isComplete(t, q), [track, want]), true);
}
const seedFor = (track, all) => {
  const cleared = BEFORE[track] || [];
  if (!cleared.length) return {};
  const completed = Object.fromEntries(['python', 'sql', 'javascript', 'rust', 'cpp', 'cuda', 'hip'].map((t) => [t, cleared.includes(t) ? Object.fromEntries(all[t].slice(0, 30).map((q) => [q, true])) : {}]));
  return { 'ghostTerminal.state': JSON.stringify({ version: 4, activeTrack: null, completed, activity: [], stats: { attempts: 0, correct: 0, streak: 0 } }) };
};
/** A few browsers at a time. */
async function each(list, n, fn) { const left = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (left.length) await fn(left.shift()); })); }

let all;
{
  const p = await visit();
  all = Object.fromEntries(await Promise.all(TRACKS.map(async (t) => [t, await ids(p, t)])));
  const fails = [];
  same(fails, 'open tracks', [...TRACKS].sort(), ['cpp', 'cuda', 'hip', 'javascript', 'python', 'rust', 'sql']);
  same(fails, 'the page', await p.evaluate(() => window.__ghost.BEG_TRACKS), TRACKS);
  same(fails, 'locked for a new learner', await p.evaluate(() => window.__ghost.TRACKS.filter((t) => !window.__ghost.trackUnlocked(window.__ghost.app.state, t))), ['cuda', 'hip']);
  report('E7: all seven tiers are open in the page as served; CUDA and HIP keep their lock', fails);
  await p.context().close();
}

const WAY = (pages) => ['first', ...pages.flatMap((n, i) => [...(n ? n.map((k) => 'page ' + k) : []), 'item ' + (i + 1)])];
const wayOf = (p, track) => p.evaluate((t) => { const T = window.BEGINNER_BUNDLE.tracks[t]; return T.items.map((_, i) => T.pages.map((x, k) => (x.before === i + 1 ? k + 1 : 0)).filter(Boolean)); }, track);

for (const [part, hand, opts] of [['keyboard', keys, {}], ['phone', finger, { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true }]]) {
  if (!wants(part)) continue;
  await each(TRACKS, 4, async (track) => {
    const fails = [], p = await visit(seedFor(track, all), opts, fails), phone = part === 'phone';
    const want = WAY(await wayOf(p, track));
    await hand.say(p, 'start ' + track);
    same(fails, '`start ' + track + '`', (await here(p)).at, 'first');
    const met = await walk(p, hand, track, fails, { phone, stop: 'item 6' });
    await p.reload({ waitUntil: 'domcontentloaded' });
    await ready(p);
    await hand.say(p, 'start ' + track);
    same(fails, 'after a reload', (await here(p)).at, 'item 6');
    met.push(...await walk(p, hand, track, fails, { phone }));
    same(fails, 'the way', met, want);
    await core(p, hand, track, fails);
    report(`${part}, ${track}: ${want.length - 1} steps, a reload before item 6, the lesson, the first core question`, fails);
    await p.context().close();
  });
}

if (wants('exam')) await each(TRACKS, 4, async (track) => {
  const fails = [], p = await visit(seedFor(track, all), {}, fails);
  await keys.say(p, 'start ' + track);
  await keys.say(p, 'exam');
  await walk(p, keys, track, fails, { stop: 'question 5' });
  const was = await here(p);
  await p.reload({ waitUntil: 'domcontentloaded' });
  await ready(p);
  await keys.say(p, `start ${track} beginner exam`);
  const now = await here(p);
  same(fails, 'the same question after a reload', [now.at, now.id, now.right], ['question 5', was.id, was.right]);
  await walk(p, keys, track, fails);
  if (!(await text(p)).includes('12 of 12 right. You passed.')) fails.push('no result: ' + (await text(p)).slice(-300));
  await core(p, keys, track, fails, 'tested');
  same(fails, 'what is stored', await p.evaluate((t) => { const b = window.__ghost.BegLog.get(t); return [b.d.length, b.x.n, b.x.b, !!b.x.p]; }, track), [0, 1, 12, true]);
  report(`exam, ${track}: 12 right answers with a reload at question 5, the lesson, the first core question`, fails);
  await p.context().close();
});

/** What a learner can lose: everything the page stores but the clock of the session. */
const kept = (p) => p.evaluate(() => {
  const J = (k) => JSON.parse(localStorage.getItem(k) || 'null'), s = window.__ghost.app.state.state;
  return { completed: s.completed, learn: J('ghost.learn.v1'), promo: J('ghost.promo.log.v1'), stats: (J('ghost.stats.v1') || {}).days, achv: Object.keys((J('ghost.achv.v1') || {}).got || J('ghost.achv.v1') || {}), seen: J('ghost.promo.seen') };
});
const NEXT = { sql: 4, python: 3, javascript: 12, rust: 2, cpp: 31, cuda: 30, hip: 5 };   // answered in the fixture

async function returning(p, fails, label) {
  const before = await kept(p);
  for (const track of TRACKS) {
    await keys.say(p, 'start ' + track);
    await p.waitForFunction(() => window.__ghost.app.currentQ || window.__ghost.app.mode === 'IDLE', null, { timeout: 90000 });
    same(fails, `${label}, start ${track}`, (await here(p)).at, all[track][NEXT[track]]);
    await keys.say(p, 'exit');
  }
  const seen = await text(p), after = await kept(p);
  if (/first steps in|Know the basics already|Absolute Beginner, \d/.test(seen)) fails.push(label + ': a beginner step came: ' + seen.slice(0, 300));
  for (const k of ['completed', 'promo']) same(fails, `${label}, ${k}`, after[k], before[k]);
  // A question that is shown gets a line in the ledger; those of answered questions stay as they are.
  const old = Object.fromEntries(Object.entries((before.learn || {}).items || {}).filter(([, x]) => x.a));
  same(fails, `${label}, ledger`, Object.fromEntries(Object.keys(old).map((q) => [q, after.learn.items[q]])), old);
  for (const k of ['achv', 'seen']) { const lost = (before[k] || []).filter((x) => !(after[k] || []).includes(x)); if (lost.length) fails.push(`${label}, ${k}: lost ${lost}`); }
  same(fails, label + ', no beginner progress is made up', await p.evaluate(() => (JSON.parse(localStorage.getItem('ghost.beg.v1')) || { t: {} }).t), {});
}

if (wants('v45')) {
  const fails = [], p = await visit(V45.storage, {}, fails), was = JSON.parse(V45.storage['ghostTerminal.state']).completed;
  same(fails, 'loaded', (await kept(p)).completed, was);
  same(fails, 'the ledger', (await kept(p)).learn, JSON.parse(V45.storage['ghost.learn.v1']));
  await returning(p, fails, 'v4.5 progress');
  same(fails, 'days with answers', Object.keys((await kept(p)).stats).filter((d) => d in JSON.parse(V45.storage['ghost.stats.v1']).days), Object.keys(JSON.parse(V45.storage['ghost.stats.v1']).days));
  await keys.say(p, 'start cpp');
  const h = await here(p);
  same(fails, 'the share code is the v4.5 one', await p.evaluate(() => window.__ghost.app.state.exportCode()), V45.code);
  await keys.answer(p, { ...h, core: true });
  same(fails, 'one more answer counts', Object.keys((await kept(p)).completed.cpp).length, Object.keys(was.cpp).length + 1);
  await keys.say(p, 'exit');
  await keys.say(p, 'start cpp beginner');
  same(fails, 'the tier is there for who asks', (await here(p)).at, 'page 1');
  report('v4.5 progress: each of the seven `start` commands serves the next core question at once, and nothing is lost', fails);
  await p.context().close();
}

if (wants('share')) {
  const fails = [];
  let p = await visit({}, {}, fails);
  await keys.say(p, 'import ' + V45.code);
  same(fails, 'GT1, completions', (await kept(p)).completed, JSON.parse(V45.storage['ghostTerminal.state']).completed);
  await returning(p, fails, 'GT1');
  await p.context().close();
  report('share: a GT1 code of v4.5 on a fresh browser: each `start` serves the next core question, no beginner step', fails);

  const more = [], a = await visit({}, {}, more);
  await keys.say(a, 'start sql');
  await walk(a, keys, 'sql', more);
  await core(a, keys, 'sql', more);
  await keys.say(a, 'exit');
  await keys.say(a, 'start cpp');
  await walk(a, keys, 'cpp', more, { stop: 'item 4' });
  await keys.say(a, 'exit');
  await keys.say(a, 'share');
  const code = (/GT2-[A-Za-z0-9_-]{90}/.exec((await text(a)).replace(/ /g, '')) || [''])[0];
  same(more, 'the printed code', code, await a.evaluate(() => window.__ghost.app.state.exportCode()));
  await a.context().close();
  p = await visit({}, {}, more);
  await keys.say(p, 'import ' + code);
  await keys.say(p, 'start sql');
  same(more, 'GT2, start sql', (await here(p)).at, all.sql[1]);
  await keys.say(p, 'exit');
  await keys.say(p, 'start cpp');
  same(more, 'GT2, start cpp goes on in the tier', (await here(p)).at.replace(/^page \d+$/, 'item 4'), 'item 4');
  same(more, 'GT2, the code comes out again', await p.evaluate(() => window.__ghost.app.state.exportCode()).then((x) => x.slice(0, 4)), 'GT2-');
  await p.context().close();
  report('share: a GT2 code carries a finished tier (straight to the second core question) and one half done (item 4)', more);
}

if (wants('offline')) {
  const fails = [], p = await visit({}, { serviceWorkers: 'allow' }, fails);
  await p.evaluate(() => navigator.serviceWorker.ready.then((r) => new Promise((ok) => { const w = r.active; if (w.state === 'activated') ok(); else w.addEventListener('statechange', () => w.state === 'activated' && ok()); })));
  await p.context().setOffline(true);
  await p.reload({ waitUntil: 'domcontentloaded' });
  await ready(p);
  for (const track of ['sql', 'javascript', 'rust', 'cpp']) {
    await keys.say(p, 'start ' + track);
    const met = await walk(p, keys, track, fails);
    same(fails, track + ', items', met.filter((x) => /^item/.test(x)).length, 10);
    await core(p, keys, track, fails);
    await keys.say(p, 'exit');
  }
  await keys.say(p, 'start python');
  await walk(p, keys, 'python', fails);
  same(fails, 'python, the tier is done', await p.evaluate(() => window.__ghost.begState(window.__ghost.app.state, 'python')), 'done');
  await p.context().setOffline(false);
  report('offline after the first visit: SQL, JavaScript, Rust and C++ from `start` to an answered core question; the whole Python tier', fails);
  await p.context().close();
}

await browser.close();
console.log(failures ? `\nfirst_steps: ${failures} failure(s)` : '\nfirst_steps: all green');
process.exit(failures ? 1 : 0);
