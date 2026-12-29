/**
 * The site with the C++ book switched on, for tests/reader.mjs and for looking at a book
 * (docs/v5/READER.md 9). It serves the repository with the files of tests/lib/book_fixture.py
 * over it, and the built index.html with BOOKS_ON, BEG_TRACKS, the hashes of ASSET_V and the
 * hash in the CSP filled in. Nothing is written to the repository.
 *
 *   const site = await bookSite({ beg: [] });     // site.url, site.files, site.book, site.close()
 *   site.files.set('/books/book-cpp.json', text)  // serve something else from now on
 *   site.wait.set('/book-reader.js', 3000)        // answer late, or never: Infinity
 *   site.fail.add('/book-reader.js')              // drop the connection
 *   site.type.set('/book-reader.js', 'text/html') // another Content-Type, as from a sign-in page
 *   site.asked                                    // the paths that were asked for
 *   site.cache = 'max-age=600'                    // the Cache-Control of every answer, here that of GitHub Pages ('no-cache' at first)
 *
 * `on` takes cuda, sql, javascript and python too: small books that hold only widgets
 * (tests/fixtures/book/widgets), without an index in beginner-bundle.js. With `all`, every track has its
 * own fixture book of two sections, with a glossary and an index (tests/fixtures/book/books), and so has the course `data`.
 *
 * `shipped`: the checkout as it is, no fixture; with `on` (also []) only the list of open books in the page differs.
 *
 * By hand, for reading a draft in the page:
 *   node tests/lib/book_site.mjs --serve 8790 [--content src/content] [--all] [--open cpp]
 * `--content`: a folder like src/content, instead of the fixture; every book in it is switched on. `--open`: the Absolute
 * Beginner tier of these tracks (fixture items), comma between them.
 */
import { createHash } from 'crypto';
import { spawnSync } from 'child_process';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { loadCourses } from './template_extract.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon' };
const TRACKS = ['python', 'sql', 'javascript', 'rust', 'cpp', 'cuda', 'hip'];
const BOOKS = [...TRACKS, ...Object.keys(loadCourses())];   // the courses stand behind the tracks, as in BOOKS_ON
const PREFIX = { python: 'py', sql: 'sql', javascript: 'js', rust: 'rs', cuda: 'cuda', hip: 'hip' };

export function fixture(content, all) {
  const args = [path.join(REPO, 'tests', 'lib', 'book_fixture.py'), ...(content ? ['--content', path.resolve(content)] : []), ...(all ? ['--all'] : [])];
  let last = '';
  for (const python of process.platform === 'win32' ? ['python', 'python3'] : ['python3', 'python']) {
    const r = spawnSync(python, args, { encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
    if (r.status === 0) return JSON.parse(r.stdout);
    last = r.error ? String(r.error) : r.stderr;
  }
  throw new Error('no fixture book: ' + last);
}

/** Text for the sections that the fixture leaves empty, so that every page can be opened. */
function fill(book) {
  book.welcome = [{ t: 'html', h: '<p>This book starts from nothing and goes a long way.</p>' }];
  const line = '<p>Some words to read, so that this page is taller than any window that a test opens. A loaf goes in, a loaf comes out.</p>';
  book.chapters.forEach((c) => c.sections.forEach((s) => {
    if (s.blocks.length) return;
    s.min = 1;
    s.blocks = Array.from({ length: 14 }, (_, i) => ({ t: 'html', h: i === 6 ? '<h2>Half way</h2>' : line }));
  }));
  return book;
}

/** Two words for a track that has no glossary yet. */
const smallGlossary = (t) => ({ schema: 1, track: t, entries: ['input', 'output'].map((w, i) => ({
  id: w, term: w, also: [], keys: [], section: `${PREFIX[t]}_beg_0${i + 2}`, def: `What goes ${i ? 'out' : 'in'}.`, h: `What goes ${i ? 'out' : 'in'}.`, example: w, x: w, see: [i ? 'input' : 'output'], q: [] })) });

/** The page with other lists in its marks ({ BOOKS_ON: ['cpp'] }), and the hash of its script in the CSP. `edit` changes
 *  the page before that, such as for courses that do not exist. */
export function withMarks(html, marks, edit = (x) => x) {
  const csp = () => {
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    if (scripts.length !== 1) throw new Error('expected one inline script, found ' + scripts.length);
    return "'sha256-" + createHash('sha256').update(scripts[0][1]).digest('base64') + "'";
  };
  const was = csp();
  if (!html.includes(was)) throw new Error('the hash of the inline script is not in the CSP');
  html = edit(html);
  Object.entries(marks).forEach(([name, value]) => {
    const re = new RegExp(`/\\*@${name}\\*/.*?/\\*@END_${name}\\*/`);
    if (!re.test(html)) throw new Error('the page has no ' + name);
    html = html.replace(re, () => `/*@${name}*/${JSON.stringify(value)}/*@END_${name}*/`);
  });
  return html.replace(was, csp());
}

export async function bookSite({ port = 0, beg = [], content = '', all = false, on = null, shipped = false } = {}) {
  let html = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
  if (shipped) return serve({ port, files: new Map([['/index.html', on ? withMarks(html, { BOOKS_ON: on }) : html]]) });
  const made = fixture(content, all), files = new Map();
  const book = content ? JSON.parse(made['books/book-cpp.json']) : fill(JSON.parse(made['books/book-cpp.json']));
  const put = (name, body) => files.set('/' + name, body);
  put('beginner-bundle.js', made['beginner-bundle.js']);
  put('books/book-cpp.json', JSON.stringify(book));
  if (!on) on = content || all ? BOOKS.filter((t) => made[`books/book-${t}.json`]) : ['cpp'];
  const small = on.filter((t) => t !== 'cpp');
  small.forEach((t) => put(`books/book-${t}.json`, made[`books/book-${t}.json`]));
  const lists = BOOKS.filter((t) => TRACKS.includes(t) || made[`books/glossary-${t}.json`]);
  lists.forEach((t) => put(`books/glossary-${t}.json`, made[`books/glossary-${t}.json`] || JSON.stringify(smallGlossary(t))));

  const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 12);
  const keys = JSON.parse(/\/\*@ASSET_V\*\/(.*?)\/\*@END_ASSET_V\*\//.exec(html)[1]);
  html = withMarks(html, { BOOKS_ON: on, BEG_TRACKS: beg, ASSET_V: { ...keys, beginner: hash(files.get('/beginner-bundle.js')), ...Object.fromEntries(['cpp', ...small].map((t) => ['book_' + t, hash(files.get(`/books/book-${t}.json`))])),
    ...Object.fromEntries(lists.map((t) => ['gloss_' + t, hash(files.get(`/books/glossary-${t}.json`))])) } });
  put('index.html', html);
  return { ...await serve({ port, files }), book, books: { ...Object.fromEntries(small.map((t) => [t, JSON.parse(made[`books/book-${t}.json`])])), cpp: book }, glossary: JSON.parse(made['books/glossary-cpp.json']), html };
}

/** The checkout on a port, with `files` (path to text) in place of its own. */
async function serve({ port, files }) {
  const wait = new Map(), type = new Map(), fail = new Set(), asked = [], site = { cache: 'no-cache' };
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    asked.push(p);
    if (fail.has(p)) { req.socket.destroy(); return; }
    const send = () => {
      const real = path.join(REPO, p);
      let body = files.get(p);
      if (body === undefined && real.startsWith(REPO) && fs.existsSync(real) && fs.statSync(real).isFile()) body = fs.readFileSync(real);
      if (body === undefined) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': type.get(p) || (MIME[path.extname(p)] || 'application/octet-stream') + (/\.(html|js|mjs|css|json)$/.test(p) ? '; charset=utf-8' : ''), 'Cache-Control': site.cache });
      res.end(body);
    };
    const ms = wait.get(p) || 0;
    if (ms === Infinity) return;
    if (ms) setTimeout(send, ms); else send();
  });
  await new Promise((ok, no) => { server.on('error', no); server.listen(port, '127.0.0.1', ok); });
  return Object.assign(site, { url: `http://127.0.0.1:${server.address().port}/`, files, wait, type, fail, asked,
    close: () => new Promise((ok) => { server.closeAllConnections(); server.close(ok); }) });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : ''; };
  if (!arg('--serve')) { console.error('node tests/lib/book_site.mjs --serve PORT [--content DIR] [--all] [--open cpp]'); process.exit(2); }
  const site = await bookSite({ port: Number(arg('--serve')), content: arg('--content'), all: process.argv.includes('--all'), on: arg('--content') || process.argv.includes('--all') ? null : ['cpp', 'cuda', 'sql', 'javascript', 'python'], beg: arg('--open') ? arg('--open').split(',') : [] });
  console.log(`${site.url}#book/cpp  (Ctrl+C stops it)`);
}
