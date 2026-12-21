/**
 * The install step of sw.js, run in Node with a stand-in cache (docs/v5/ENGINEERING.md E82).
 * A beginner-bundle.js that is missing or hangs must not cost the page its offline copy;
 * a missing file of the page itself must still fail the install. tests/beginner_guards.py
 * runs it.
 *
 *   node tests/lib/sw_selfcheck.mjs
 */
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { REPO } from './template_extract.mjs';

const src = fs.readFileSync(path.join(REPO, 'sw.js'), 'utf8');

/** Install with `answer(url)` = 'ok', 'fail' or 'hang' per file. */
async function install(answer) {
  const stored = new Set(), on = {}, waits = [], timers = [];
  let skipped = false;
  const add = (req) => new Promise((resolve, reject) => {
    const a = answer(req.url);
    if (a === 'ok') { stored.add(req.url); resolve(); }
    if (a === 'fail') reject(new TypeError('bad response'));
  });
  const cache = {
    add,
    // Like the real one: all files or none.
    addAll: async (reqs) => {
      const bad = reqs.map((r) => answer(r.url));
      if (bad.includes('fail')) throw new TypeError('bad response');
      if (bad.includes('hang')) await new Promise(() => {});
      reqs.forEach((r) => stored.add(r.url));
    },
  };
  const self = {
    location: { href: 'http://x/sw.js?beginner=b1&bundle=c1&pyworker=p1&sqlworker=s1&themeboot=t1', origin: 'http://x' },
    addEventListener: (name, fn) => { on[name] = fn; },
    skipWaiting: async () => { skipped = true; },
  };
  vm.runInNewContext(src, { self, URL, caches: { open: async () => cache }, Request: class { constructor(url, o) { this.url = url; Object.assign(this, o); } },
    setTimeout: (fn, ms) => { timers.push([fn, ms]); }, encodeURIComponent });
  on.install({ waitUntil: (p) => waits.push(p) });
  let state = 'waiting';
  Promise.all(waits).then(() => { state = 'installed'; }, () => { state = 'failed'; });
  const settle = () => new Promise((r) => setImmediate(() => setImmediate(r)));
  await settle();
  const before = state;
  timers.forEach(([fn]) => fn());
  await settle();
  return { before, state, skipped, stored, longest: Math.max(0, ...timers.map((t) => t[1])) };
}

const BEG = './beginner-bundle.js?v=b1';
let bad = 0;
const check = (ok, label, more) => { bad += !ok; console.log((ok ? 'PASS  ' : 'FAIL  ') + label + (ok ? '' : '  ' + JSON.stringify(more))); };
const shown = (r) => ({ ...r, stored: [...r.stored] });
const all = await install(() => 'ok');
check(all.before === 'installed' && all.skipped && all.stored.has(BEG) && all.stored.has('./content-bundle.js?v=c1') && all.stored.has('./index.html'),
  'sw: every file is stored', shown(all));
for (const how of ['fail', 'hang']) {
  const r = await install((u) => (u === BEG ? how : 'ok'));
  check(r.state === 'installed' && r.skipped && r.stored.size === all.stored.size - 1 && !r.stored.has(BEG),
    `sw: beginner-bundle.js that ${how}s costs only itself`, shown(r));
  check(how === 'fail' ? r.before === 'installed' : r.before === 'waiting' && r.longest <= 5000, `sw: the install waits for a file that ${how}s at most 5 s`, shown(r));
}
for (const u of ['./index.html', './content-bundle.js?v=c1', './vendor/sql.js/sql-wasm.wasm']) {
  const r = await install((x) => (x === u ? 'fail' : 'ok'));
  check(r.state === 'failed' && !r.skipped, `sw: a missing ${u} still fails the install`, shown(r));
}
process.exit(bad ? 1 : 0);
