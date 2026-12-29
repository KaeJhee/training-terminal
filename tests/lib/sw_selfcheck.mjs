/**
 * The install step of sw.js, run in Node with a stand-in cache (docs/v5/ENGINEERING.md E82).
 * A beginner-bundle.js that is missing or hangs must not cost the page its offline copy;
 * a missing file of the page itself must still fail the install. And its answer to a visit:
 * the stored page when the network hangs or fails, and only a whole page of ours is stored.
 * Of the other files only the right bytes: not what a filter sends with status 200 (E82).
 * tests/beginner_guards.py runs it.
 *
 *   node tests/lib/sw_selfcheck.mjs
 */
import { createHash, webcrypto } from 'crypto';
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { REPO, loadCourses } from './template_extract.mjs';

// The hashes are made off this thread, on a busy computer slowly: a step is over when none is left and nothing follows.
let hashing = 0;
const counted = { subtle: { digest: async (...a) => { hashing++; try { return await webcrypto.subtle.digest(...a); } finally { hashing--; } } } };
const settle = async () => { for (let quiet = 0; quiet < 20; quiet = hashing ? 0 : quiet + 1) await new Promise((r) => setImmediate(r)); };

const src = fs.readFileSync(path.join(REPO, 'sw.js'), 'utf8');

const stamp = (t) => createHash('sha256').update(t).digest('hex').slice(0, 12);
const COURSES = Object.keys(loadCourses());
const TEXT = { beginner: 'window.B = 1;', bundle: 'window.C = 1;', pyworker: '1;', sqlworker: '2;', themeboot: '3;', book_cpp: '{"schema":1}',
  ...Object.fromEntries(COURSES.flatMap((c) => [['book_' + c, `{"schema":1,"track":"${c}"}`], ['gloss_' + c, `{"schema":1,"track":"${c}","entries":[]}`]])) }, V = Object.fromEntries(Object.entries(TEXT).map(([k, t]) => [k, stamp(t)]));
const PARAMS = new URLSearchParams(V).toString(), HTML = '<!DOCTYPE html><meta http-equiv="Content-Security-Policy" content="x"><p>page</p></html>\n';
const TYPE = { js: 'text/javascript', css: 'text/css', json: 'application/json', wasm: 'application/wasm' };
/** What the server has at `url`. */
const real = (url) => {
  const p = new URL(url, 'http://x/').pathname, name = p.split('/').pop(), key = { 'beginner-bundle.js': 'beginner', 'content-bundle.js': 'bundle', 'pyodide-worker.js': 'pyworker', 'sql-worker.js': 'sqlworker', 'theme-boot.js': 'themeboot', 'book-cpp.json': 'book_cpp', ...Object.fromEntries(COURSES.flatMap((c) => [[`book-${c}.json`, 'book_' + c], [`glossary-${c}.json`, 'gloss_' + c]])) }[name];
  const html = !name || name === 'index.html', body = html ? HTML : key ? TEXT[key] : fs.readFileSync(path.join(REPO, p));
  return { body, type: html ? 'text/html' : TYPE[name.split('.').pop()] || 'image/png' };
};
const send = (body, type, status = 200) => new Response(body, { status, headers: { 'Content-Type': type } });
/** Answers with status 200 that are not the file: a filter's words, an error in JSON, a file cut short. */
const WRONG = { text: () => send('Blocked by the network policy.', 'text/plain'), json: () => send('{"error":"blocked"}', 'application/json'), cut: (r) => send(r.body.slice(0, r.body.length >> 1), r.type), 'right type': (r) => send('Blocked.', r.type) };

/** Install with `answer(url)` = 'ok', 'fail', 'hang' or a name of WRONG per file. */
async function install(answer) {
  const stored = new Set(), on = {}, waits = [], timers = [];
  let skipped = false;
  const cache = { put: async (u) => { stored.add(u); } };
  const fetch = async (req) => {
    const a = answer(req.url), r = real(req.url);
    if (req.cache !== 'reload') throw new Error('the precache must not read the browser cache');
    if (a === 'hang') await new Promise(() => {});
    return a === 'fail' ? send('', 'text/html', 404) : a === 'ok' ? send(r.body, r.type) : WRONG[a](r);
  };
  const self = {
    location: { href: 'http://x/sw.js?' + PARAMS, origin: 'http://x' },
    addEventListener: (name, fn) => { on[name] = fn; },
    skipWaiting: async () => { skipped = true; },
  };
  vm.runInNewContext(src, { self, URL, TypeError, crypto: counted, btoa, fetch, caches: { open: async () => cache }, Request: class { constructor(url, o) { this.url = url; Object.assign(this, o); } },
    setTimeout: (fn, ms) => { timers.push([fn, ms]); }, encodeURIComponent });
  on.install({ waitUntil: (p) => waits.push(p) });
  let state = 'waiting';
  Promise.all(waits).then(() => { state = 'installed'; }, () => { state = 'failed'; });
  await settle();
  const before = state;
  timers.forEach(([fn]) => fn());
  await settle();
  return { before, state, skipped, stored, longest: Math.max(0, ...timers.map((t) => t[1])) };
}

const BEG = './beginner-bundle.js?v=' + V.beginner, BUNDLE = './content-bundle.js?v=' + V.bundle;
let bad = 0;
const check = (ok, label, more) => { bad += !ok; console.log((ok ? 'PASS  ' : 'FAIL  ') + label + (ok ? '' : '  ' + JSON.stringify(more))); };
const shown = (r) => ({ ...r, stored: [...r.stored] });
const all = await install(() => 'ok');
check(all.before === 'installed' && all.skipped && all.stored.has(BEG) && all.stored.has(BUNDLE) && all.stored.has('./index.html'),
  'sw: every file is stored', shown(all));
for (const how of ['fail', 'hang', ...Object.keys(WRONG)]) {
  const r = await install((u) => (u === BEG ? how : 'ok'));
  check(r.state === 'installed' && r.skipped && r.stored.size === all.stored.size - 1 && !r.stored.has(BEG),
    `sw: beginner-bundle.js, answer "${how}", costs only itself`, shown(r));
  check(how !== 'hang' ? r.before === 'installed' : r.before === 'waiting' && r.longest <= 5000, `sw: the install waits at most 5 s for a file with the answer "${how}"`, shown(r));
}
for (const u of ['./index.html', BUNDLE, './vendor/sql.js/sql-wasm.wasm', './vendor/xterm/xterm.js', './vendor/xterm/xterm.css']) for (const how of ['fail', ...Object.keys(WRONG)]) {
  const r = await install((x) => (x === u ? how : 'ok'));
  check(r.state === 'failed' && !r.skipped && [...r.stored].every((x) => x === BEG), `sw: ${u}, answer "${how}", fails the install, and no file of the page is stored`, shown(r));
}
const libs = JSON.parse(fs.readFileSync(path.join(REPO, 'vendor', 'MANIFEST.json'), 'utf8')).files, list = [...src.matchAll(/^  '\/(vendor\/[^']+)': '([^']+)',$/gm)].map((m) => [m[1], m[2]]);
check(list.length === new Set(src.match(/'\.\/vendor\/[^']+'/g)).size && list.length > 7 && list.every(([f, h]) => libs[f] && libs[f].sha384 === 'sha384-' + h), 'sw: the hashes of VENDOR are those of vendor/MANIFEST.json, for every vendored file that is stored', list);

/** A visit to `at` with `stored` (address -> text) in the cache and `net()` as the network.
 *  `first`: what was served before the 4 s ran out, `then`: after them; `kept`: the cache in the end. */
async function visit(stored, net, at = 'http://x/', { late, mode = 'navigate' } = {}) {
  let asked;
  const on = {}, waits = [], timers = [], kept = new Map(Object.entries(stored)), bare = (u) => u.split('?')[0];
  const cache = {
    match: async (r, o) => {
      const u = new URL(typeof r === 'string' ? r : r.url, 'http://x/').href;
      const hit = [...kept.keys()].find((k) => (o && o.ignoreSearch ? bare(k) === bare(u) : k === u));
      return hit && new Response(kept.get(hit));
    },
    put: async (r, res) => { kept.set(r.url || r, await res.text()); },
    keys: async () => [...kept.keys()].map((url) => ({ url })), delete: async (r) => kept.delete(r.url),
  };
  const self = { location: { href: 'http://x/sw.js?' + PARAMS, origin: 'http://x' }, addEventListener: (name, fn) => { on[name] = fn; } };
  let go;
  const held = new Promise((r) => { go = r; });
  vm.runInNewContext(src, { self, URL, Response, TypeError, crypto: counted, btoa, caches: { open: async () => cache }, fetch: async (r, o) => { asked = o && o.cache; if (late) await held; return net(); }, setTimeout: (fn, ms) => { timers.push([fn, ms]); }, encodeURIComponent });
  let first, then, memory;
  const body = async (p) => { try { const r = await p; memory = r.headers && r.headers.get('Cache-Control'); return await r.text(); } catch (e) { return 'error: ' + e.name; } };
  on.fetch({ request: { url: at, method: 'GET', mode }, waitUntil: (p) => waits.push(p), respondWith: (p) => { body(p).then((t) => { if (first === undefined) first = t; then = t; }); } });
  await settle();
  const before = first;
  timers.forEach(([fn]) => fn());
  await settle();
  go();
  await settle();
  await Promise.race([Promise.all(waits), settle()]);
  return { before, then, asked, memory, kept: Object.fromEntries(kept), ms: Math.max(0, ...timers.map((t) => t[1])) };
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

// Every kind of file that is served from the store: a wrong answer with status 200 is passed on and never kept.
const file = (f, k) => 'http://x/' + f + (k ? '?v=' + V[k] : '');
for (const [at, lib] of [[file('books/book-cpp.json', 'book_cpp')], ...COURSES.flatMap((c) => [[file(`books/book-${c}.json`, 'book_' + c)], [file(`books/glossary-${c}.json`, 'gloss_' + c)]]), [file('beginner-bundle.js', 'beginner')], [file('content-bundle.js', 'bundle')], [file('sub/vendor/xterm/xterm.js'), 'vendor/xterm/xterm.js'], ['https://cdn.jsdelivr.net/pyodide/x.wasm', 0], ['https://cdn.jsdelivr.net/pyodide/x.zip', 0]]) {
  const cdn = lib === 0, r = cdn ? { body: 'bytes', type: at.endsWith('wasm') ? 'application/wasm' : 'application/zip' } : lib ? { body: fs.readFileSync(path.join(REPO, lib)), type: TYPE.js } : real(at);
  const good = await visit({}, () => send(r.body, r.type), at, { mode: 'cors' }), name = at.split('/').pop().split('?')[0];
  check(good.kept[at] === String(r.body), `sw: ${name} is stored`, Object.keys(good.kept));
  for (const how of ['text', 'json', ...(cdn ? [] : ['cut', 'right type'])]) {   // nobody knows the hash of a file of the CDN here; the page checks the main ones
    const bad = await visit({}, () => WRONG[how](r), at, { mode: 'cors' });
    check(!Object.keys(bad.kept).length && !/^error/.test(bad.before), `sw: ${name}, answer "${how}": passed on, not stored`, bad);
    if (/\?v=/.test(at)) check(bad.memory === 'no-store' && good.memory !== 'no-store', `sw: ${name}, answer "${how}": the tab does not keep it for the next reload either`, bad);
  }
}
const book = file('books/book-cpp.json', 'book_cpp'), again = await visit({ [file('books/book-cpp.json') + '?v=old']: 'old' }, () => send(TEXT.book_cpp, TYPE.json), book + '&r=2', { mode: 'cors' });
check(JSON.stringify(Object.keys(again.kept)) === JSON.stringify([book]) && again.asked === 'no-cache', 'sw: a second try is stored under the plain address, past the browser cache, and the old version goes', again);

for (const [f, k] of [['books/book-cpp.json', 'book_cpp'], ['beginner-bundle.js', 'beginner']]) {
  const old = await visit({ [file(f) + '?v=old']: 'old' }, dead, file(f, k), { mode: 'cors' });
  check(old.before === 'old' && old.memory === 'no-store' && Object.keys(old.kept).join() === file(f) + '?v=old', `sw: ${f}, offline after a release: the old copy answers, and the tab does not keep it under the new address`, old);
}

/** Activate with these caches (name -> address -> text). `full`: the disk takes nothing more. */
async function activate(have, full) {
  const all = new Map(Object.entries(have).map(([n, files]) => [n, new Map(Object.entries(files))])), on = {}, bare = (u) => u.split('?')[0];
  const open = async (n) => {
    if (!all.has(n)) all.set(n, new Map());
    const kept = all.get(n);
    return { keys: async () => [...kept.keys()].map((url) => ({ url })), delete: async (r) => kept.delete(r.url),
      match: async (r, o) => { const k = [...kept.keys()].find((x) => (o && o.ignoreSearch ? bare(x) === bare(r.url) : x === r.url)); return k && new Response(kept.get(k), { headers: { 'Content-Type': TYPE[bare(k).split('.').pop()] || 'text/html' } }); },
      put: async (r, body) => { if (full) throw new Error('QuotaExceededError'); kept.set(r.url, await body.text()); } };
  };
  let claimed = false, wait;
  const self = { location: { href: 'http://x/sw.js?bundle=c2&reader=r2&book_cpp=b2&gloss_sql=g1', origin: 'http://x' }, addEventListener: (name, fn) => { on[name] = fn; }, clients: { claim: async () => { claimed = true; } } };
  vm.runInNewContext(src, { self, URL, crypto: counted, btoa, caches: { open, keys: async () => [...all.keys()], delete: async (n) => all.delete(n) }, encodeURIComponent });
  on.activate({ waitUntil: (p) => { wait = p; } });
  await wait.catch(() => {});
  return { claimed, all: Object.fromEntries([...all].map(([n, m]) => [n, Object.fromEntries(m)])) };
}
const NAME = /const CACHE = '([^']+)'/.exec(src)[1], at = (f) => 'http://x/' + f, [r1, b1, g1] = ['r1', 'b1', 'g1'].map(stamp);
const before = { [at('')]: 'page', [at('content-bundle.js?v=c1')]: 'c1', [at(`book-reader.js?v=${r1}`)]: 'r1', [at(`books/book-cpp.json?v=${b1}`)]: 'b1', [at(`books/glossary-sql.json?v=${g1}`)]: 'g1', 'https://cdn.jsdelivr.net/x.js': 'cdn' };
const same = (label, r, want) => check(r.claimed && JSON.stringify(r.all) === JSON.stringify(want), 'sw: ' + label, r);
same('a release takes over the reader, books and glossaries, and nothing else', await activate({ [NAME]: { [at('')]: 'new' }, 'ghost-training-v0': before }),
  { [NAME]: { [at('')]: 'new', [at(`book-reader.js?v=${r1}`)]: 'r1', [at(`books/book-cpp.json?v=${b1}`)]: 'b1', [at(`books/glossary-sql.json?v=${g1}`)]: 'g1' } });
same('a stored copy that is not the file is not taken over', await activate({ [NAME]: { [at('')]: 'new' }, 'ghost-training-v0': { [at(`books/book-cpp.json?v=${b1}`)]: 'Blocked.' } }), { [NAME]: { [at('')]: 'new' } });
same('a new version that is there already wins', await activate({ [NAME]: { [at('books/book-cpp.json?v=b2')]: 'b2' }, 'ghost-training-v0': { [at('books/book-cpp.json?v=b1')]: 'b1' } }), { [NAME]: { [at('books/book-cpp.json?v=b2')]: 'b2' } });
same('the same release with another book keeps the old book, and drops the old bundle', await activate({ [NAME]: { [at('books/book-cpp.json?v=b1')]: 'b1', [at('content-bundle.js?v=c1')]: 'c1' } }), { [NAME]: { [at('books/book-cpp.json?v=b1')]: 'b1' } });
same('a full disk does not stop the update', await activate({ [NAME]: { [at('')]: 'new' }, 'ghost-training-v0': before }, true), { [NAME]: { [at('')]: 'new' } });
process.exit(bad ? 1 : 0);
