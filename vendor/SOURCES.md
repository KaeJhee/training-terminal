# Vendored libraries

These files are served from this repository so the terminal shell and SQL
engine work when a CDN is blocked. Upstream licenses apply (MIT).

| File | Upstream | Version |
|---|---|---|
| `xterm/xterm.js`, `xterm/xterm.css` | [@xterm/xterm](https://www.npmjs.com/package/@xterm/xterm) | 5.5.0 |
| `xterm/addon-fit.js` | [@xterm/addon-fit](https://www.npmjs.com/package/@xterm/addon-fit) | 0.10.0 |
| `sql.js/sql-wasm.js`, `sql.js/sql-wasm.wasm` | [sql.js](https://github.com/sql-js/sql.js) | 1.17.0 (SQLite 3.54.1) |
| `fonts/*` | [DM Sans](https://fonts.google.com/specimen/DM+Sans), [DM Mono](https://fonts.google.com/specimen/DM+Mono) (SIL Open Font License) | latin subsets |

xterm 6 changes the browser bundle shape the line editor is written against,
so this stays on the 5.5 line of the renamed `@xterm/xterm` package (up from
the old `xterm@5.3.0` CDN build).

sql.js 1.17.0 is the npm package's `dist/` build, byte-identical to the
registry tarball (`dist.integrity` sha512 verified) and to jsDelivr's listed
sha256 per file:

| File | Bytes | sha384 |
|---|---|---|
| `sql.js/sql-wasm.js` | 63,692 | `sha384-o9sSRwR4Uvda2Zu4YdRBgsSybZmTPOsq8vagmU5DPs+UOjuqhOnaUwUfH0sTimHM` |
| `sql.js/sql-wasm.wasm` | 688,280 | `sha384-b2P1OTthx4V8B5/OadI7Wk+QdOLiRywJNk5VedSNeaBpiJXpD9iYRLyagv3EKH8i` |

Since 1.16 sql.js keeps the legacy extension functions (`sqrt`, `power`,
`median`, ...) on by default but warns on every call; `sql-worker.js` shows
each distinct warning once. Do not pass `useOldExtensionFunctions: false`:
native `log(x)` is base 10 where the legacy one is natural, so results change.

Pyodide stays on jsDelivr and loads only when the Python track starts.
