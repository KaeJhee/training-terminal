# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Current state

- **v4.0.6 shipped.** Audit fixes: grading moved to the page for JS and Python (workers only return values), SQL runs in a capped worker and accepts one statement, the Rust grader canonicalises answer and key the same way (CI compiles every accepted form), lesson snippets can no longer pass graded questions (`tests/answer_leak.mjs`), terminal input fixes, CSP hashes the inline script, asset URLs are content-hashed. See `CHANGELOG.md`.
- **v4.0 Rust track is in the product**, graded by pattern match (no in-browser Rust runtime). `PROMPTS.md` is the historical stage plan, not the current status.
- **v4.1.0 shipped: Ghost HUD.** Reskin (HSL tokens, corner-tick panels, paper theme), `GhostMotion` (every tween snaps to its end state on a timer), settings dialog (`ghost.*` keys), tier promotion records (`PromoSeen`/`PromoLog`/`PromoText`, `rank` command; ceremony state lives in `ghost.promo.*` keys, never in the versioned state), SQL result panel, interactive schema, mission map, Ctrl+K palette, mobile sheets, ANSI-aware word wrap. UI effects hang off `app._fx(name, …)` hooks, each wrapped in try/catch so an animation can never break grading.
- **v4.2 next.** C++ + CUDA, both reusing v4.0's pattern-match infrastructure.

## Commands

```bash
python3 build.py                # build: writes index.html, prints md5 + size + per-track word counts
python3 build.py --check        # lint only; no write. Exit 1 on warnings.
python3 build.py --migrate-tags # one-shot legacy [tag] → <<tag>> rewrite over src/content/. Idempotent.
python3 -m http.server          # serve the built site locally; no bundler / node_modules
python3 tests/qa_harness.py         # Rust grader accept/reject cases (239/162)
python3 tests/rust_variants.py
python3 tests/rust_compile_gate.py   # compiles every Rust key + accepted variant (rustc, or --playground)
python3 tests/rust_engine_parity.py  # JS RustEngine vs its Python port
python3 tests/secret_scan.py
node tests/answer_leak.mjs           # fails if any lesson code block passes a graded question
PLAYWRIGHT_MODULE=… node tests/answer_keys.mjs http://127.0.0.1:8765/     # browser: all answer keys
PLAYWRIGHT_MODULE=… node tests/engine_regress.mjs http://127.0.0.1:8765/  # browser: terminal, sandbox, workers, CSP, SW
```

GitHub Actions (`.github/workflows/ci.yml`) rebuilds `index.html` and `content-bundle.js` and diffs them, runs the Rust harness, the answer keys and engine regression checks in headless Chrome, and the answer-leak check. A separate `rust` job runs the compile gate with a real `rustc`. The built `index.html` and `content-bundle.js` are committed and are what ships. `.gitattributes` keeps text files LF: the CSP pins the inline script's sha256, so a CRLF checkout would break the page.

## Architecture

### Build pipeline

`build.py` is a markdown → ANSI/HTML bundler. It reads `src/content/{sql,python,javascript,rust}/{cheatsheet,tier-*}.md`, renders each file to ANSI (for terminal display) and optionally HTML (cheatsheets only), and writes the JSON dict to `content-bundle.js` (`window.CONTENT_BUNDLE = …`). The `{{CONTENT_BUNDLE_JSON}}` token in `src/index.template.html` is replaced with the word `external` so the shell does not inline the teaching material.

The pipeline is symmetric across all four tracks. v3.10 reconstructed the SQL markdown that v3.9 had lost.

### The two halves of the content model

- **Content bundle** (`src/content/`) — teaching material: cheatsheets, per-tier concepts, per-tier examples. Goes through `build.py`'s markdown renderer.
- **Question bank** (`QUESTIONS` const in `src/index.template.html`) — graded items with `id`, `prompt`, `assertion`, optional `setup`/`hint`/`fallback_expected`. Lives in template body, NOT in content bundle. `build.py` parses `id:'...'` strings out of the template to validate `<<qid:foo>>` references in content.

If a task says "reframe Q26" or "add a question," the change is in `src/index.template.html`, not under `src/content/`. If it says "edit cheatsheet" or "add an example," the change is under `src/content/`.

### Tag syntax (v3.10+)

Inline color tags use `<<tag>>...<</tag>>` with **named closers**. Valid tags: `bold amber teal green blue purple red dim`. Question references: `<<qid:py_intro_03>>` becomes a clickable link.

Legacy `[tag]...[/]` syntax is rejected by the build (`TAG_LEGACY_MODE = "error"` in `build.py`). The migration tool stays around for forks. The rationale: legacy `[a-z]{3,}` open-tag regex collided with code identifiers (`[prop]`, `[mut]`, `[Vec]`), and v4.0 Rust authoring would hit this immediately.

Named-closer mismatch (`<<amber>>foo<</dim>>`) is a structural error. Tags can span lines and paragraph breaks; the renderer closes/re-opens ANSI codes at each line boundary so terminals that reset SGR on `\n` render consistently.

### Markdown format

- `# HEADER` lines become bold-amber section headers.
- Consecutive 2-space-indented prose lines merge into one paragraph. A blank line starts the next paragraph.
- 4-space-indented lines = code (consecutive lines collapsed into one `<pre>`).
- For tier files: `---` divider splits concepts (above) from examples (below). Each example starts with `# EXAMPLE N`.

Soft warning at 15 lines per code block. Long blocks should be split.

### Execution engines

Four engines, booted from `index.html`:

- **`SqlEngine`** — vendored sql.js 1.17.0 (WASM SQLite 3.54.1) in `sql-worker.js`. Schema + seed data hard-coded in `SCHEMA_SQL`/`SEED_SQL`. DB is rebuilt before the user query and again before the expected query. A query is capped at `SQL_EVAL_TIMEOUT_MS` (4s); a timeout or Ctrl+C terminates and respawns the worker. More than one result set is rejected ("submit a single statement"). A first load slower than `SQL_INIT_TIMEOUT_MS` fails with a retryable error. Legacy extension functions stay on (sql.js 1.16+ default); the worker shows each legacy-function deprecation warning once, since one per row made big queries ~100x slower. Never set `useOldExtensionFunctions: false` (it changes `log()` and drops `median` etc.).
- **`PythonEngine`** — Pyodide 314.0.8 (Python 3.14.2) from jsDelivr, loaded only when the Python track starts, inside `pyodide-worker.js`, which the page starts as a **module worker** (`{type:'module'}`; Pyodide 314+ throws in classic workers). The worker runs code and returns stdout and the named value over a private MessagePort with a per-call nonce; the **page** grades. Builtins are restored from a boot snapshot before every run. `pyodide.mjs`/`pyodide.asm.mjs` are fetched with SRI, re-hashed with SubtleCrypto and `import()`ed from Blob URLs; the asm module goes to `loadPyodide` as `createPyodideModule` so Pyodide never imports it from the CDN itself. The wasm, stdlib and lock file are SRI-checked through a fetch wrapper that also refuses any other file under the index URL during boot (`PYODIDE_SRI`, 5 hashes). A failed check ends the boot at once. 5s eval wall; Ctrl+C aborts (an abort during load is not a failure). Falls back to `normPythonSource()` pattern matching if Pyodide fails to load (`degraded:true`, skips hidden checks).
- **`JsEngine`** — a fresh Web Worker from a Blob URL per round. `JsEngine.BOOT_SOURCE` is one IIFE that captures its primordials before learner code runs, receives a private MessagePort, runs setup + learner code in a sloppy async wrapper, and returns only values (`target.v`, `target.shown`); the **page** grades with `gradeJsResult`. A per-run random seal rejects a top-level `return`; `Error.prepareStackTrace` is locked and `Function.prototype.toString` hides the wrapper source so `fn.caller` cannot reveal the seal. Caps: `JS_EXEC_CAP_MS` 3s after start, `JS_BOOT_CAP_MS` 5s. `forbidden` is token-aware (`jsForbiddenCheck`): member entries like `Math.pow` also refuse computed/aliased access, `eval`, `Function`, `.constructor` and computed global access.
- **`RustEngine`** — pattern match against a canonical form; no compiler in the page. Answer and key go through the same canonicalisation (literals hidden, `use`/attributes/`pub` dropped, inline format args, turbofish ⇄ `let` annotation, `where` folded, closure params renamed, commutative `*`/`+` sorted, non-overlapping match arms sorted, trailing `;` after unit statements). Annotations the learner writes are checked against the type the code has (`closure_types`, `let` types); `_` matches anything except where inference needs the type. `free_names` lets learners rename identifiers the prompt does not fix. `tests/rust_compile_gate.py` compiles every key/accept and requires an `intentional` reason on any reject that compiles.

### JS sandbox (`SANDBOX_DELETIONS` in boot source, mirrored as `JS_SANDBOX_DELETIONS` in `build.py`)

At worker boot, the following are removed on `globalThis` and on each prototype up the chain, before any user code runs: `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `importScripts`, `BroadcastChannel`, `indexedDB`, `Cache`, `caches`, `Notification`. `crypto` and `performance` are replaced with frozen allowlist proxies. Nested `Worker` construction is denied. A meta Content-Security-Policy limits `connect-src` to this origin and jsDelivr. **Keep the deletion list in sync** between the boot source and `build.py`'s `JS_SANDBOX_DELETIONS` — `build.py` lints fenced JS code blocks in content for references to deleted APIs so examples don't tell users to write code that throws. The page CSP includes `'unsafe-eval'` because the JavaScript grader runs learner code with `eval`.

### Assertion types (in `QUESTIONS`)

- `binding` — variable name + expected value (deep-equal)
- `stdout` — expected captured stdout, trimmed
- `call` / `expression` — string evaluated in the user's namespace, compared to `expected`
- `approx` (JS only, v3.9+) — floating-point comparison; required `tol` (no default); optional `forbidden:[...]` for "implement X without Y" questions

### Persistence

Progress in `localStorage` under a versioned key. `STATE_VERSION = 4`. `GATE_SIZE = 10` (questions per tier). `TIER_ORDER = ['introductory','amateur','intermediate','experienced','master']`. `load()` and `importJson()` reject a shape that is missing `completed` (object keyed by track) or `activity` (array) and fall back to defaults instead of saving it. Migration keeps python, sql, javascript, and rust. Session attempt counts live in `state.stats` and survive reload; the session clock does not.

## Conventions

### Authoring

- Voice is direct, no padding. Explain "why" after "what."
- Each tier's last example previews the next tier.
- Examples never duplicate the graded questions — submitting an exact-match example answer should NOT pass.
- Cheatsheets are whole-language references, not per-tier.
- ML-adjacent framing welcome (e.g., "training loop intuition") but no question may *require* ML knowledge.

### Versioning

Loose SemVer, with patch-style letters (`v3.8a`, `v3.8b`) only when a milestone splits across releases that must ship together. **A version bump touches five places**:

1. Footer line in `src/index.template.html`
2. Mobile boot banner (`TerminalApp.boot()` in template)
3. Desktop boot banner (same area)
4. README badge
5. New `CHANGELOG.md` entry

### CHANGELOG and PROMPTS

- `CHANGELOG.md` is the source of truth for "what exists in this codebase." One entry per version, with build-artifact md5 + per-track bundle md5 audit. Read it before assuming what a feature does — it captures rationales that aren't in the code.
- `PROMPTS.md` is the multi-version work plan with per-version kickoff prompts and handoff notes. Treat it as project context, not as instructions for the current session.

### Things to avoid

- Don't author or accept legacy `[tag]` syntax — `build.py` will block the build.
- Don't add the SQL `cheatsheet.html` to the repo; HTML is regenerated from the markdown source by every build.
- Don't introduce build dependencies (no node_modules, no bundler, no transpiler). The site is built by one Python script. CI may install Playwright; that is not a build dependency.
- xterm is vendored: `@xterm/xterm` 6.0.0 + `@xterm/addon-fit` 0.11.0 (UMD `lib/*.js`, plain `<script>` tags; bump them together, fit 0.10 does not work with xterm 6). The page patches two 6.0.0 gaps only when `.xterm-scrollable-element` exists: `scrollSensitivity: 2` (wheel parity with 5.5) and a `touchmove` scroller (touch scrolling is broken upstream until 7.0, xterm.js #5489). Do not set `reflowCursorLine: true` (5.5 left the input line alone on resize; the redraw anchor assumes that). `tests/engine_regress.mjs` checks Alt/Ctrl+Arrow, wheel and touch scrolling. After changing any file under `vendor/`, change `sw.js` too (its "Vendored:" line): vendor files are not content-hashed and the service worker serves them cache-first.
- Pyodide stays on jsDelivr (`PYODIDE_VERSION`, `PYODIDE_SRI`). sql.js is vendored. If you bump Pyodide, recompute **all five** sha384 hashes in `PYODIDE_SRI` (`pyodide.mjs`, `pyodide.asm.mjs`, `pyodide.asm.wasm`, `python_stdlib.zip`, `pyodide-lock.json`; see `vendor/SOURCES.md`) and re-run `tests/answer_keys.mjs` and `tests/engine_regress.mjs`. The CSP's pinned jsDelivr path is substituted from `PYODIDE_VERSION` by `build.py`. Keep `pyodide-worker.js` free of static `import`/`export` so a browser that ignores `type:'module'` still parses it and falls back. Do not add `blob:` to `script-src`: the worker gets its policy from its own response, not the page's meta tag.
- Don't add inline event handlers (`onclick=` …) or a second inline `<script>`: the CSP allows only the hashed inline script, and `build.py --check` lints for both.
- Don't hand-edit the built `index.html`: its CSP hash would no longer match and the browser blocks the script. Rebuild instead.
- When changing `SANDBOX_DELETIONS`, change both the boot source in the template AND `JS_SANDBOX_DELETIONS` in `build.py`.

### Verification discipline

When making claims about work done — file edits, test runs, builds — the corresponding tool calls must produce real artifacts visible to the user. Don't summarize "all green" without showing the underlying output. Don't claim scaffolding exists without viewing it first. Files do not vanish between turns in a single session.

This convention exists because v4.0's first attempt fabricated a full `RustEngine` + 10 questions + passing harness, none of which existed on disk. The lesson: detailed, confident reports without supporting tool-call evidence should be treated as fabricated until verified.

### v4.0 is shipped

The Rust track, the pattern-match grader, and the QA harness are in the tree. `PROMPTS.md` records how that work was staged. New track work (v4.2 C++ / CUDA) should reuse that grader rather than re-opening the design stages.
