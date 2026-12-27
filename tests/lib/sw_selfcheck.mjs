/**
 * The install step of sw.js, run in Node with a stand-in cache (docs/v5/ENGINEERING.md E82).
 * A beginner-bundle.js that is missing or hangs must not cost the page its offline copy;
 * a missing file of the page itself must still fail the install. And its answer to a visit:
 * the stored page when the network hangs or fails, and only a whole page of ours is stored.
 * tests/beginner_guards.py runs it.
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

/** A visit to `at` with `stored` (address -> text) in the cache and `net()` as the network.
 *  `first`: what was served before the 4 s ran out, `then`: after them; `kept`: the cache in the end. */
async function visit(stored, net, at = 'http://x/', { late } = {}) {
  const on = {}, waits = [], timers = [], kept = new Map(Object.entries(stored)), bare = (u) => u.split('?')[0];
  const cache = {
    match: async (r, o) => {
      const u = new URL(typeof r === 'string' ? r : r.url, 'http://x/').href;
      const hit = [...kept.keys()].find((k) => (o && o.ignoreSearch ? bare(k) === bare(u) : k === u));
      return hit && new Response(kept.get(hit));
    },
    put: async (r, res) => { kept.set(r.url, await res.text()); },
  };
  const self = { location: { href: 'http://x/sw.js', origin: 'http://x' }, addEventListener: (name, fn) => { on[name] = fn; } };
  let go;
  const held = new Promise((r) => { go = r; });
  vm.runInNewContext(src, { self, URL, Response, TypeError, caches: { open: async () => cache }, fetch: async () => { if (late) await held; return net(); }, setTimeout: (fn, ms) => { timers.push([fn, ms]); }, encodeURIComponent });
  let first, then;
  const settle = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r)); };
  const body = async (p) => { try { return await (await p).text(); } catch (e) { return 'error: ' + e.name; } };
  on.fetch({ request: { url: at, method: 'GET', mode: 'navigate' }, waitUntil: (p) => waits.push(p), respondWith: (p) => { body(p).then((t) => { if (first === undefined) first = t; then = t; }); } });
  await settle();
  const before = first;
  timers.forEach(([fn]) => fn());
  await settle();
  go();
  await settle();
  await Promise.race([Promise.all(waits), settle()]);
  return { before, then, kept: Object.fromEntries(kept), ms: Math.max(0, ...timers.map((t) => t[1])) };
}
const page = (n) => `<!DOCTYPE html><meta http-equiv="Content-Security-Policy" content="x"><p>${n}</p></html>\n`;
const OLD = page('old'), NEW = page('new'), have = { 'http://x/': OLD, 'http://x/index.html': OLD };
const ok = (t) => () => new Response(t);
const cut = () => { let n = 0; return new Response(new ReadableStream({ pull(c) { if (n++) c.error(new TypeError('cut')); else c.enqueue(new TextEncoder().encode(NEW.slice(0, 40))); } })); };
const hang = () => new Promise(() => {}), dead = () => { throw new TypeError('no network'); };
const sees = (label, r, want) => check(Object.entries(want).every(([k, v]) => (k === 'root' ? r.kept['http://x/'] : k === 'files' ? Object.keys(r.kept).length : r[k]) === v), 'sw: ' + label, r);
sees('a good page is served at once and stored', await visit(have, ok(NEW)), { before: NEW, root: NEW });
sees('a network that hangs: the stored page after 4 s', await visit(have, hang), { before: undefined, then: OLD, ms: 4000, root: OLD });
sees('a page that comes after the 4 s is stored for the next visit', await visit(have, ok(NEW), 'http://x/', { late: true }), { then: OLD, root: NEW });
sees('an address with ?x=1 gets the stored page too', await visit(have, hang, 'http://x/?x=1'), { then: OLD });
sees('a 503 is answered with the stored page', await visit(have, () => new Response('busy', { status: 503 })), { before: OLD, root: OLD });
sees('a redirect (a sign-in page) is answered with the stored page', await visit(have, () => ({ ok: false, type: 'opaqueredirect', text: async () => 'login' })), { before: OLD, root: OLD });
sees('a foreign page with status 200 is not stored, and the stored page is shown', await visit(have, ok('<html><p>Sign in</p></html>')), { before: OLD, root: OLD });
sees('a page that is cut off is not stored, and the stored page is shown', await visit(have, cut), { before: OLD, root: OLD });
sees('no network: the stored page at once', await visit(have, dead), { before: OLD, root: OLD });
sees('no network, an address that is not stored: the app', await visit(have, dead, 'http://x/other/'), { before: OLD });
sees('a missing page of this site stays missing, and is not stored', await visit(have, () => new Response('not here', { status: 404 }), 'http://x/other/'), { before: 'not here', files: 2 });
sees('a first visit with nothing stored', await visit({}, ok(NEW)), { before: NEW, root: NEW });
sees('nothing stored and a 503', await visit({}, () => new Response('busy', { status: 503 })), { before: 'busy', files: 0 });
sees('nothing stored and no network is an error', await visit({}, dead), { before: 'error: TypeError' });

/** Activate with these caches (name -> address -> text). `full`: the disk takes nothing more. */
async function activate(have, full) {
  const all = new Map(Object.entries(have).map(([n, files]) => [n, new Map(Object.entries(files))])), on = {}, bare = (u) => u.split('?')[0];
  const open = async (n) => {
    if (!all.has(n)) all.set(n, new Map());
    const kept = all.get(n);
    return { keys: async () => [...kept.keys()].map((url) => ({ url })), delete: async (r) => kept.delete(r.url),
      match: async (r, o) => kept.get([...kept.keys()].find((k) => (o && o.ignoreSearch ? bare(k) === bare(r.url) : k === r.url))),
      put: async (r, body) => { if (full) throw new Error('QuotaExceededError'); kept.set(r.url, body); } };
  };
  let claimed = false, wait;
  const self = { location: { href: 'http://x/sw.js?bundle=c2&reader=r2&book_cpp=b2&gloss_sql=g1', origin: 'http://x' }, addEventListener: (name, fn) => { on[name] = fn; }, clients: { claim: async () => { claimed = true; } } };
  vm.runInNewContext(src, { self, URL, caches: { open, keys: async () => [...all.keys()], delete: async (n) => all.delete(n) }, encodeURIComponent });
  on.activate({ waitUntil: (p) => { wait = p; } });
  await wait.catch(() => {});
  return { claimed, all: Object.fromEntries([...all].map(([n, m]) => [n, Object.fromEntries(m)])) };
}
const NAME = /const CACHE = '([^']+)'/.exec(src)[1], at = (f) => 'http://x/' + f;
const before = { [at('')]: 'page', [at('content-bundle.js?v=c1')]: 'c1', [at('book-reader.js?v=r1')]: 'r1', [at('books/book-cpp.json?v=b1')]: 'b1', [at('books/glossary-sql.json?v=g1')]: 'g1', 'https://cdn.jsdelivr.net/x.js': 'cdn' };
const same = (label, r, want) => check(r.claimed && JSON.stringify(r.all) === JSON.stringify(want), 'sw: ' + label, r);
same('a release takes over the reader, books and glossaries, and nothing else', await activate({ [NAME]: { [at('')]: 'new' }, 'ghost-training-v0': before }),
  { [NAME]: { [at('')]: 'new', [at('book-reader.js?v=r1')]: 'r1', [at('books/book-cpp.json?v=b1')]: 'b1', [at('books/glossary-sql.json?v=g1')]: 'g1' } });
same('a new version that is there already wins', await activate({ [NAME]: { [at('books/book-cpp.json?v=b2')]: 'b2' }, 'ghost-training-v0': { [at('books/book-cpp.json?v=b1')]: 'b1' } }), { [NAME]: { [at('books/book-cpp.json?v=b2')]: 'b2' } });
same('the same release with another book keeps the old book, and drops the old bundle', await activate({ [NAME]: { [at('books/book-cpp.json?v=b1')]: 'b1', [at('content-bundle.js?v=c1')]: 'c1' } }), { [NAME]: { [at('books/book-cpp.json?v=b1')]: 'b1' } });
same('a full disk does not stop the update', await activate({ [NAME]: { [at('')]: 'new' }, 'ghost-training-v0': before }, true), { [NAME]: { [at('')]: 'new' } });
process.exit(bad ? 1 : 0);
