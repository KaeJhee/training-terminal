/* Repeat-visit cache. HTML is network-first so a new deploy shows up.
   Vendor files and the Pyodide CDN are cache-first.

   Versioned assets: the page loads the files listed in VERSIONED as
   `<file>?v=<content hash>` (build.py stamps the hashes), and registers this
   worker as `sw.js?beginner=…&bundle=…&…`, one parameter per file.
   So a deploy that changes any of them (a) requests a URL this cache has
   never seen and (b) changes this script's URL, which installs a fresh
   worker that precaches the new versions and drops the old ones. A stale
   bundle or worker can no longer be served next to a new index.html.

   vendor/ files are NOT content-hashed and are served cache-first, so a
   returning visitor keeps the copies its worker precached. Any change to a
   vendored file must also change this script (the line below is enough):
   the browser re-installs a worker whose bytes changed, and install
   re-fetches every PRECACHE and PRECACHE_OPTIONAL entry with cache:'reload'.
   Vendored: @xterm/xterm 6.0.0, @xterm/addon-fit 0.11.0, sql.js 1.17.0.
   Their hashes stand in VENDOR (tests/lib/sw_selfcheck.mjs holds them against
   vendor/MANIFEST.json), so a change that forgets this script is noticed.

   Nothing is stored unseen (`right`): an answer with status 200 can be the
   notice of a filter, an error in JSON or half a file, and a stored copy is
   never asked for again. `?v=` is the start of the file's sha256. */
const CACHE = 'ghost-training-v5.0.0';

const PARAMS = new URL(self.location.href).searchParams;
const VERSIONED = {
  '/content-bundle.js':  PARAMS.get('bundle'),
  '/beginner-bundle.js': PARAMS.get('beginner'),
  '/pyodide-worker.js':  PARAMS.get('pyworker'),
  '/sql-worker.js':      PARAMS.get('sqlworker'),
  '/theme-boot.js':      PARAMS.get('themeboot'),
  // The reader, its books and glossaries: stored when one is first opened,
  // never at install (docs/v5/ENGINEERING.md E82). '' while a file is not there.
  '/book-reader.js':     PARAMS.get('reader'),
  '/book-reader.css':    PARAMS.get('readercss'),
  '/book-work.js':       PARAMS.get('work'),
  '/book-python.json':        PARAMS.get('book_python'),
  '/book-sql.json':           PARAMS.get('book_sql'),
  '/book-javascript.json':    PARAMS.get('book_javascript'),
  '/book-rust.json':          PARAMS.get('book_rust'),
  '/book-cpp.json':           PARAMS.get('book_cpp'),
  '/book-cuda.json':          PARAMS.get('book_cuda'),
  '/book-hip.json':           PARAMS.get('book_hip'),
  '/book-data.json':          PARAMS.get('book_data'),
  '/book-evals.json':         PARAMS.get('book_evals'),
  '/book-rag.json':           PARAMS.get('book_rag'),
  '/glossary-python.json':     PARAMS.get('gloss_python'),
  '/glossary-sql.json':        PARAMS.get('gloss_sql'),
  '/glossary-javascript.json': PARAMS.get('gloss_javascript'),
  '/glossary-rust.json':       PARAMS.get('gloss_rust'),
  '/glossary-cpp.json':        PARAMS.get('gloss_cpp'),
  '/glossary-cuda.json':       PARAMS.get('gloss_cuda'),
  '/glossary-hip.json':        PARAMS.get('gloss_hip'),
  '/glossary-data.json':       PARAMS.get('gloss_data'),
  '/glossary-evals.json':      PARAMS.get('gloss_evals'),
  '/glossary-rag.json':        PARAMS.get('gloss_rag'),
};
const ON_DEMAND = /^\/(book|glossary)-/;
/* sha384 of the vendored files. */
const VENDOR = {
  '/vendor/fonts/fonts.css': 'cqjrip2++ohXPO2KaC+eO4ysspsGMysKf1jx6qOlcvlmrscz3M/g98fz576fMmWl',
  '/vendor/fonts/dm-mono-400.woff2': 'bgsAntM55gGJi6NL7igITP+LX3AWvywL4GDDouTD8pWMk938Qo2W0OHz+OdlWYzm',
  '/vendor/fonts/dm-mono-500.woff2': 'Wa6M1qCKQzAHOmP4zxRSjIVPnrIYCgs66XQUoYW3tjLI5CXP2Iu2zxOMrMbqsPl1',
  '/vendor/fonts/dm-sans-latin.woff2': 'peHPb6JvfWdMLW/PEYQq9S2GB30qKCRhW6sS8gOYX0BWM0Asqyz/uKWHjG0grpQm',
  '/vendor/xterm/xterm.css': 'n2n7twoohnW+d3myBKaUgl7DSiwidw6MkQy9oesGzkPpMjejKRR3XlnD+5yCdtBD',
  '/vendor/xterm/xterm.js': 'f/1U6Z9wM4D71a5eRXEZnyOTMOvjqxr2XLwh+Go1OvIl3L3tOcvUrzudnhbECwl4',
  '/vendor/xterm/addon-fit.js': 'txoiwu4RR2GD3qySbaj+BbzibkLbSJRcfqGYMu6z1EqHil4A2dyBiBW5dlacG6OR',
  '/vendor/sql.js/sql-wasm.js': 'o9sSRwR4Uvda2Zu4YdRBgsSybZmTPOsq8vagmU5DPs+UOjuqhOnaUwUfH0sTimHM',
  '/vendor/sql.js/sql-wasm.wasm': 'b2P1OTthx4V8B5/OadI7Wk+QdOLiRywJNk5VedSNeaBpiJXpD9iYRLyagv3EKH8i',
};
function versioned(file, v) {
  return v ? file + '?v=' + encodeURIComponent(v) : file;
}

const PRECACHE = [
  './',
  './index.html',
  versioned('./content-bundle.js', VERSIONED['/content-bundle.js']),
  versioned('./pyodide-worker.js', VERSIONED['/pyodide-worker.js']),
  versioned('./sql-worker.js', VERSIONED['/sql-worker.js']),
  versioned('./theme-boot.js', VERSIONED['/theme-boot.js']),
  './favicon.ico',
  './favicon.svg',
  './favicon-32x32.png',
  './apple-touch-icon.png',
  './og.png',
  './vendor/fonts/fonts.css',
  './vendor/fonts/dm-mono-400.woff2',
  './vendor/fonts/dm-mono-500.woff2',
  './vendor/fonts/dm-sans-latin.woff2',
  './vendor/xterm/xterm.css',
  './vendor/xterm/xterm.js',
  './vendor/xterm/addon-fit.js',
  './vendor/sql.js/sql-wasm.js',
  './vendor/sql.js/sql-wasm.wasm',
];
/* Files the page can do without. One that fails or hangs must not cost the
   rest their offline copy: each is added on its own, and the install waits
   for them at most OPTIONAL_WAIT_MS. versionedFirst stores one that was
   missed on a later visit. */
const PRECACHE_OPTIONAL = [
  versioned('./beginner-bundle.js', VERSIONED['/beginner-bundle.js']),
];
const OPTIONAL_WAIT_MS = 5000;
const HTML_WAIT_MS = 4000;

/* The versioned file a same-origin URL refers to ('/content-bundle.js', …),
   matched on the path's last segment so it works under any base path
   (e.g. GitHub Pages /training-terminal/). */
function versionedKey(url) {
  const name = '/' + url.pathname.split('/').pop();
  return Object.prototype.hasOwnProperty.call(VERSIONED, name) ? name : null;
}

/* Is this the page, and whole? Not a sign-in page, not half of ours. */
const whole = async (res) => /Content-Security-Policy[\s\S]*<\/html>\s*$/.test(await res.text());

const TYPES = { js: /javascript/i, json: /json/i, css: /css/i, wasm: /wasm/i };
/* Is `res` the file of this address? By its hash where we know one, else by its type. */
async function right(res, url) {
  if (!res || res.type === 'opaque') return !!res;
  if (!res.ok) return false;
  if (url.origin === self.location.origin) {
    if (/\/(index\.html)?$/.test(url.pathname)) return whole(res.clone());
    const v = versionedKey(url) && url.searchParams.get('v'), lib = Object.keys(VENDOR).find((f) => url.pathname.endsWith(f));
    if (v || lib) {
      const sum = new Uint8Array(await crypto.subtle.digest(v ? 'SHA-256' : 'SHA-384', await res.clone().arrayBuffer()));
      return v ? [...sum].map((b) => b.toString(16).padStart(2, '0')).join('').startsWith(v) : btoa(String.fromCharCode(...sum)) === VENDOR[lib];
    }
  }
  const type = res.headers.get('Content-Type') || '', want = TYPES[url.pathname.split('.').pop()];
  return want ? want.test(type) : !/^text\/|json/i.test(type);
}

/* Remove cached copies of a versioned file other than `keepSearch`. */
async function pruneVersions(cache, key, keepSearch) {
  const requests = await cache.keys();
  await Promise.all(requests.map((req) => {
    const u = new URL(req.url);
    if (u.origin !== self.location.origin || versionedKey(u) !== key) return null;
    return u.search === keepSearch ? null : cache.delete(req);
  }));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // cache:'reload' so the precache never copies a stale HTTP-cache entry.
    const get = async (u) => {
      const res = await fetch(new Request(u, { cache: 'reload' }));
      if (!await right(res, new URL(u, self.location.href))) throw new TypeError('not the file: ' + u);
      return () => cache.put(u, res);
    };
    const optional = Promise.all(PRECACHE_OPTIONAL.map((u) => get(u).then((put) => put()).catch(() => {})));
    // All files of the page or none.
    const puts = await Promise.all(PRECACHE.map(get));
    await Promise.all(puts.map((put) => put()));
    await Promise.race([optional, new Promise((done) => setTimeout(done, OPTIONAL_WAIT_MS))]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const cache = await caches.open(CACHE), old = keys.filter((k) => k !== CACHE);
    // What was fetched on demand stays readable offline until its new version is stored.
    for (const k of old) {
      const from = await caches.open(k);
      for (const req of await from.keys()) {
        if (!ON_DEMAND.test(versionedKey(new URL(req.url))) || await cache.match(req, { ignoreSearch: true })) continue;
        try {
          const copy = await from.match(req);
          if (await right(copy, new URL(req.url))) await cache.put(req, copy);
        } catch (_) {}   // a full disk costs this copy, not the update
      }
    }
    await Promise.all(old.map((k) => caches.delete(k)));
    // Same CACHE name across deploys: drop versions this worker does not use.
    await Promise.all(Object.keys(VERSIONED).map((key) => {
      const v = VERSIONED[key];
      return v && !ON_DEMAND.test(key) ? pruneVersions(cache, key, '?v=' + encodeURIComponent(v)) : null;
    }));
    await self.clients.claim();
  })());
});

function isHtml(request, url) {
  return request.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/');
}

/* The page, from the network. The stored copy of the same address answers when
   the network does not within HTML_WAIT_MS, or answers with an error (a 503,
   the redirect of a sign-in page), a foreign page or half a page; offline, any address gets the app. The
   download goes on behind it and is stored for the next visit. */
async function networkFirst(event) {
  const { request } = event, cache = await caches.open(CACHE);
  const own = await cache.match(request) || await cache.match(request, { ignoreSearch: true });
  const load = fetch(request).then(async (fresh) => {
    if (!fresh.ok) return own || fresh;
    const kept = fresh.clone(), good = whole(fresh.clone());
    event.waitUntil(good.then((yes) => yes && cache.put(request, kept)).catch(() => {}));
    // With a stored copy at hand, nobody sees the other kind either.
    return own && !(await good) ? own : fresh;
  });
  event.waitUntil(load.catch(() => {}));
  const page = load.catch(async (err) => {
    const any = own || await cache.match('./index.html');
    if (any) return any;
    throw err;
  });
  return own ? Promise.race([page, new Promise((done) => setTimeout(() => done(own), HTML_WAIT_MS))]) : page;
}

/* A cached opaque (no-cors) response must not answer a CORS request: the
   page would get a network error. Older builds cached Pyodide files opaque
   (importScripts), and the worker now fetches them with SRI in CORS mode. */
function usable(cached, request) {
  return cached && !(cached.type === 'opaque' && request.mode !== 'no-cors');
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (usable(cached, request)) return cached;
  const fresh = await fetch(request);
  try { if (await right(fresh, new URL(request.url))) await cache.put(request, fresh.clone()); } catch (_) {}
  return fresh;
}

/* `<file>?v=<hash>` is immutable: serve the exact match, else fetch, cache,
   and drop the older versions. Offline with no exact match, fall back to any
   cached copy of the file rather than failing outright. */
async function versionedFirst(request, url, key) {
  const cache = await caches.open(CACHE);
  // `&r=<n>` marks another try at a download that hung (BookHost.urls): the same file.
  const search = url.search.replace(/&r=\d+$/, '');
  const stored = search === url.search ? request : url.origin + url.pathname + search;
  const cached = await cache.match(stored);
  if (cached) return cached;
  try {
    // Asked of the server: the browser's own cache may hold a wrong answer too.
    const fresh = await fetch(request, { cache: 'no-cache' });
    try {
      if (await right(fresh, url)) {
        await cache.put(stored, fresh.clone());
        if (search) await pruneVersions(cache, key, search);
      } else if (fresh.ok) {
        // The page says what is wrong. The memory of the tab must not keep it: a reload would find it there.
        return new Response(fresh.body, { headers: { 'Content-Type': fresh.headers.get('Content-Type') || '', 'Cache-Control': 'no-store' } });
      }
    } catch (_) {}
    return fresh;
  } catch (err) {
    const any = await cache.match(request, { ignoreSearch: true });
    // An older copy under the new address: the memory of the tab must not keep it, or a reload finds it there, online too.
    if (any) return new Response(any.body, { headers: { 'Content-Type': any.headers.get('Content-Type') || '', 'Cache-Control': 'no-store' } });
    throw err;
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    if (isHtml(request, url)) { event.respondWith(networkFirst(event)); return; }
    const key = versionedKey(url);
    event.respondWith(key ? versionedFirst(request, url, key) : cacheFirst(request));
    return;
  }
  if (url.hostname === 'cdn.jsdelivr.net') {
    event.respondWith(cacheFirst(request));
  }
});
