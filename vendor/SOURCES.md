# Vendored libraries

These files are served from this repository so the terminal shell and SQL
engine work when a CDN is blocked. Upstream licenses apply (MIT).

| File | Upstream | Version |
|---|---|---|
| `xterm/xterm.js`, `xterm/xterm.css` | [@xterm/xterm](https://www.npmjs.com/package/@xterm/xterm) | 6.0.0 |
| `xterm/addon-fit.js` | [@xterm/addon-fit](https://www.npmjs.com/package/@xterm/addon-fit) | 0.11.0 |
| `sql.js/sql-wasm.js`, `sql.js/sql-wasm.wasm` | [sql.js](https://github.com/sql-js/sql.js) | 1.17.0 (SQLite 3.54.1) |
| `fonts/*` | [DM Sans](https://fonts.google.com/specimen/DM+Sans), [DM Mono](https://fonts.google.com/specimen/DM+Mono) (SIL Open Font License) | latin subsets |

**Integrity manifest.** [`MANIFEST.json`](MANIFEST.json) lists a sha384
(`sha384-<base64>`, the SRI form) for every git-tracked file under `vendor/`,
fonts and this file included; only the manifest itself is left out. The
hash is over the git blob form: text files (`.js .mjs .css .md .json .txt
.html .svg`) have CRLF turned into LF first, binary files (`.woff2 .wasm`
...) are hashed as they are, and any other extension is text unless it
has a NUL byte in its first 8000 bytes (git's `text=auto` rule). So a CRLF
checkout on Windows or OneDrive and an LF checkout in CI give the same
hashes. `python build.py --check` (and every build) fails on a changed
file, a listed file that is missing, or a file under `vendor/` that the
manifest does not list. After an intended change to a vendored file,
record it below, change `sw.js`, and run
`python build.py --update-vendor-manifest`.

xterm 6.0.0 and addon-fit 0.11.0 are the packages' `lib/*.js` and `css/`
files, byte-identical to the registry tarballs (`dist.integrity` sha512
verified) and to jsDelivr's listed sha256 per file:

| File | Bytes | sha384 |
|---|---|---|
| `xterm/xterm.js` | 488,663 | `sha384-f/1U6Z9wM4D71a5eRXEZnyOTMOvjqxr2XLwh+Go1OvIl3L3tOcvUrzudnhbECwl4` |
| `xterm/xterm.css` | 7,112 | `sha384-n2n7twoohnW+d3myBKaUgl7DSiwidw6MkQy9oesGzkPpMjejKRR3XlnD+5yCdtBD` |
| `xterm/addon-fit.js` | 1,521 | `sha384-txoiwu4RR2GD3qySbaj+BbzibkLbSJRcfqGYMu6z1EqHil4A2dyBiBW5dlacG6OR` |

xterm 6 still ships the UMD build (`lib/xterm.js` sets the `Terminal`
global; `lib/addon-fit.js` sets `FitAddon`), so the page loads both with
plain `<script>` tags and the CSP is unchanged; `lib/xterm.mjs` is not used.
The DOM renderer, row height, box-drawing output, `minimumContrastRatio`
and the private `_core.unicodeService.wcwidth` the line editor reads are
the same as 5.5. What changed, and what the page does about it:

- Scrolling now goes through VS Code's scrollable element (xterm.js #5096)
  with its own scroll bar, coloured by the `scrollbarSlider*` keys in
  `XTERM_THEMES`. One wheel notch moved half as far as in 5.5, so the page
  sets `scrollSensitivity: 2`. Touch drags do not scroll at all in 6.0.0
  (xterm.js #5489; fixed in #5563/#5685 for 7.0, not released), so the
  page scrolls by whole rows from `touchmove`, cancelling each move unless
  the scrollback is already at that end (as 5.5 did). Both apply only when
  `.xterm-scrollable-element` exists. Remove the touch block on a release
  with the fix.
- Alt+Left/Right are no longer rewritten to Ctrl+Left/Right (#5346); the
  line editor maps `ESC[1;3D`/`ESC[1;3C` itself.
- addon-fit 0.11 reserves a fixed 14 px for the scroll bar instead of
  measuring it (`viewport.scrollBarWidth` is gone, so fit 0.10 does not work
  with xterm 6): one column fewer than 5.5 at some desktop widths, the same
  on phones. `overviewRuler.width` would change it but adds a ruler canvas.
- `reflowCursorLine` stays at its default (`false`): that is 5.5's
  behaviour for the wrapped input line on resize.
- `vendor/` is not content-hashed, so `sw.js` names the vendored versions:
  changing a vendored file must change `sw.js` or returning visitors keep
  the old copies.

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
It is pinned to **314.0.8** (Python 3.14.2) by `PYODIDE_VERSION` and
`PYODIDE_SRI` in `src/index.template.html`. Pyodide 314 ships ES modules
(`pyodide.mjs`, `pyodide.asm.mjs`) and refuses classic workers, so
`pyodide-worker.js` runs as a module worker. Each file below was downloaded
from `https://cdn.jsdelivr.net/pyodide/v314.0.8/full/`, is byte-identical to
the same file in the npm tarball `pyodide-314.0.8.tgz` (whose sha512 matches
the registry's `dist.integrity`), and matches jsDelivr's listed sha256:

| File | Bytes | sha384 |
|---|---|---|
| `pyodide.mjs` | 17,758 | `sha384-VR+eYp8LZKGhhQ7Nql3TONJIMizM0VRxz87k6V7IyuQHElicjy7ULmkOuB2LFR3b` |
| `pyodide.asm.mjs` | 1,250,259 | `sha384-zZV4ZBUhsbFzcmaHqwfipWI/BS8YH7Duesu1Rrtyx1HRqFAyz+Mt/HRiMtNyWdwU` |
| `pyodide.asm.wasm` | 9,597,892 | `sha384-L3e25SSwmf8Q0I8qcgGD/PNkK1wyivO8lWFSko3xXQZ8uLNcYkZXJlX8LU3oVH/o` |
| `python_stdlib.zip` | 2,545,550 | `sha384-ShW1Tjb4ytDLumQGuwRa/PTLxHcN6agBzp2wIRZSJNK8tEt2QMRDnG69N58KhHqM` |
| `pyodide-lock.json` | 119,077 | `sha384-o8SQQvpVlZnOl04+3dFTJipKxul9GbViVusA379wlOrfHSgxbzt0yPiqCTxOiYES` |

The classic `pyodide.js` is still in the release but is not used: it loads
`pyodide.asm.mjs` with `import()` and also refuses classic workers.
