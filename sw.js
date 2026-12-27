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
   Vendored: @xterm/xterm 6.0.0, @xterm/addon-fit 0.11.0, sql.js 1.17.0. */
const CACHE = 'ghost-training-v4.5.0';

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
  '/book-python.json':        PARAMS.get('book_python'),
  '/book-sql.json':           PARAMS.get('book_sql'),
  '/book-javascript.json':    PARAMS.get('book_javascript'),
  '/book-rust.json':          PARAMS.get('book_rust'),
  '/book-cpp.json':           PARAMS.get('book_cpp'),
  '/book-cuda.json':          PARAMS.get('book_cuda'),
  '/book-hip.json':           PARAMS.get('book_hip'),
  '/glossary-python.json':     PARAMS.get('gloss_python'),
  '/glossary-sql.json':        PARAMS.get('gloss_sql'),
  '/glossary-javascript.json': PARAMS.get('gloss_javascript'),
  '/glossary-rust.json':       PARAMS.get('gloss_rust'),
  '/glossary-cpp.json':        PARAMS.get('gloss_cpp'),
  '/glossary-cuda.json':       PARAMS.get('gloss_cuda'),
  '/glossary-hip.json':        PARAMS.get('gloss_hip'),
};
const ON_DEMAND = /^\/(book|glossary)-/;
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
    const fresh = (u) => new Request(u, { cache: 'reload' });
    const optional = Promise.all(PRECACHE_OPTIONAL.map((u) => cache.add(fresh(u)).catch(() => {})));
    await cache.addAll(PRECACHE.map(fresh));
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
        try { await cache.put(req, await from.match(req)); } catch (_) {}   // a full disk costs this copy, not the update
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
    // Stored only when it is this page and whole: not a sign-in page, not half of ours.
    const kept = fresh.clone(), whole = fresh.clone().text().then((t) => /Content-Security-Policy[\s\S]*<\/html>\s*$/.test(t));
    event.waitUntil(whole.then((yes) => yes && cache.put(request, kept)).catch(() => {}));
    // With a stored copy at hand, nobody sees the other kind either.
    return own && !(await whole) ? own : fresh;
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
  if (fresh && (fresh.ok || fresh.type === 'opaque')) {
    try { await cache.put(request, fresh.clone()); } catch (_) {}
  }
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
    const fresh = await fetch(request);
    // A sign-in page of the network that answers in place of the file is not kept.
    if (fresh && fresh.ok && !/html/i.test(fresh.headers.get('Content-Type') || '')) {
      try {
        await cache.put(stored, fresh.clone());
        if (search) await pruneVersions(cache, key, search);
      } catch (_) {}
    }
    return fresh;
  } catch (err) {
    const any = await cache.match(request, { ignoreSearch: true });
    if (any) return any;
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
