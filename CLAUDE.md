# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Current state

- **v4.0.6 shipped.** Audit fixes: grading moved to the page for JS and Python (workers only return values), SQL runs in a capped worker and accepts one statement, the Rust grader canonicalises answer and key the same way (CI compiles every accepted form), lesson snippets can no longer pass graded questions (`tests/answer_leak.mjs`), terminal input fixes, CSP hashes the inline script, asset URLs are content-hashed. See `CHANGELOG.md`.
- **v4.0 Rust track is in the product**, graded by pattern match (no in-browser Rust runtime). `PROMPTS.md` is the historical stage plan, not the current status.
- **v4.1.0 shipped: Ghost HUD.** Reskin (HSL tokens, corner-tick panels, paper theme), `GhostMotion` (every tween snaps to its end state on a timer), settings dialog (`ghost.*` keys), tier promotion records (`PromoSeen`/`PromoLog`/`PromoText`, `rank` command; ceremony state lives in `ghost.promo.*` keys, never in the versioned state), SQL result panel, interactive schema, mission map, Ctrl+K palette, mobile sheets, ANSI-aware word wrap. UI effects hang off `app._fx(name, …)` hooks, each wrapped in try/catch so an animation can never break grading.
- **v4.2.0 shipped: practice and learning.** On top of v4.1.0:
  - Maintenance: one copy of the grade helpers (`src/grade-helpers.js`) and of the JS worker boot source (`src/js-worker.js`), both injected by `build.py`; a `TRACKS` constant.
  - Content: every question has topic `tags` (from `TAG_VOCAB`) and a three-rung `hints` ladder; new lessons in all four tracks.
  - Learning layer: hint ladder, learning ledger, spaced `review`, Topics radar (`topics`), `achievements`.
  - Practice modes: `sprint`, `daily`, `scratch`, `debrief`.
  - `share` (GT1 progress code; `import` takes it), `theme-boot.js` (theme and motion before the first paint), a new `og.png`.
  - Dependencies: sql.js 1.17.0 (SQLite 3.54.1), Pyodide 314.0.8 (Python 3.14, module worker), xterm 6.0.0 + addon-fit 0.11.0.
- **v4.3.0 shipped: C++ track + CUDA specialization.** Build spec: `docs/CPP-CUDA-SPEC.md` (its decisions D1-D30, plus the release amendments under D30). On top of v4.2.0:
  - Two pattern-graded tracks: `cpp` (50 questions, C++17) and `cuda` (50, Ampere-era `sm_80`, CUDA 12), graded by `CppEngine` and `CudaEngine extends CppEngine`. Six tracks, 300 questions.
  - CUDA is a specialization: locked until C++ is past Intermediate (or any CUDA item is complete). One rule, `trackUnlocked`.
  - `reveal` on Rust / C++ / CUDA after 3 misses; Rust feedback no longer prints the key (D5).
  - GT1 share codes cover 300 questions and still decode v4.2 codes (D18). New achievements (`full_clear` "All 300", `cuda_unlocked` "Specialist", `cpp_closed`, `cuda_closed`); `all_clear` is relabelled "Original four".
  - build.py tag parser change (D28): `<<` / `>>` / `<<<…>>>` in code lines are literal, so C++ and CUDA code renders. `--selftest-tags` probes it.
  - CI: `cpp` (g++) and `cuda` (nvcc 12.9) compile-gate jobs, and `pattern_qa` in the test job.
- **v4.3.1 shipped: Hardening (Sprint 1 of `docs/AGILE-PLAN.md`).** Progress mirror `ghost.progress.mirror.v1` (stale tabs cannot erase C++ / CUDA work), cross-tab `storage` sync, new-version banner, SQL schema only in SQL, malformed-tag lint, `vendor/MANIFEST.json`, red-team gate `tests/redteam.mjs` in CI, `tools/og_shot.mjs` / `tools/readme_shot.mjs`.
- **v4.4.0 shipped: stats and fairer grading (Sprint 2).** `stats` / `stats export [json|csv]` with `ghost.stats.v1` (local only); exact passes P21-P24 and C16 plus 29 compile-gated alternates (red-team false rejects 49 -> 13, false accepts 0); trailing commas inside parentheses rejected; SQL `required` technique checks on `sql_exp_03` / `sql_mas_01`; mirror lineage read from localStorage first; stricter tag shapes.
- **v4.5.0 shipped: HIP specialization (Sprint 3).** Build spec: `docs/HIP-SPEC.md` (decisions H1-H31), facts: `docs/HIP-FACTS.md`. Seven tracks, 350 questions.
  - `hip` (50 questions, 39 `hip_specific`; ROCm 10.0, `gfx942`, wave64), graded by `HipEngine extends CudaEngine`; opens after CUDA Intermediate.
  - Share codes are 72 characters after `GT1-` and still decode the 64- and 47-character forms. Achievements `full_clear7` ("All 350"), `hip_unlocked` ("Porter"), `hip_closed`; `full_clear` is relabelled "All 300 (six)".
  - A JSON export without a `hip` key keeps this device's HIP progress on import.
  - CI `hip` job (AMD's compiler), `tests/redteam_hip.json` (509 cases, 0 false accepts), near-copy check against the CUDA bank. `tests/engine_diff.mjs` is a local tool now (base 43a2c1f).
  - Rollback rule: hide HIP with a v4.5.1 (CHANGELOG), never revert to v4.4 code.
  - Next: v5.0.0 "Foundations", spec in `docs/v5/README.md`.

## Commands

```bash
python3 build.py                # build: writes index.html, prints md5 + size + per-track word counts
python3 build.py --check        # lint only; no write. Exit 1 on warnings.
python3 build.py --migrate-tags # one-shot legacy [tag] → <<tag>> rewrite over src/content/. Idempotent.
python3 build.py --selftest-tags # tag-parser probes (C++ `<<` / CUDA `<<<…>>>` vs color tags)
python3 tests/tag_grid_diff.py [OLD] [NEW]  # dev-only: tag-shape reader grid differential (git rev or path; default 114e279 vs this tree); exit 1 on a lost detection
python3 build.py --update-vendor-manifest  # regenerate vendor/MANIFEST.json (build.py --check verifies it)
python3 -m http.server          # serve the built site locally; no bundler / node_modules
python3 tests/qa_harness.py         # Rust grader accept/reject cases + SQL `required` technique cases in sqlite3 (262/203: rust 254/183, sql 8/20)
python3 tests/rust_variants.py
python3 tests/rust_compile_gate.py   # compiles every Rust key + accepted variant (rustc, or --playground)
python3 tests/rust_engine_parity.py  # JS RustEngine vs its Python port
python3 tests/secret_scan.py
node tests/pattern_qa.mjs --track cpp,cuda,hip   # C++/CUDA/HIP grader: qa, data lint, corpus (tests/cpp_variants.mjs), fuzz, feedback leak, reveal, cost bounds, preview
python3 tests/cpp_compile_gate.py --track cpp  [--godbolt --cache DIR] [--jobs N] [-v]   # g++ (CI) / godbolt g133 (local)
python3 tests/cpp_compile_gate.py --track cuda [--godbolt --cache DIR] [--jobs N] [-v]   # nvcc 12.9 (CI) / godbolt nvcc129u1 (local)
python3 tests/cpp_compile_gate.py --track hip  [--godbolt --cache DIR] [--codegen] [--fixtures] [-v]   # ROCm 10.0 amdclang++ gfx942 (CI) / godbolt hipclang-rocm-100000 (local); --fixtures self-tests tests/hip_fixtures/, --codegen adds the device and host code-generation passes; TRACKS without 'hip' (before lane A0) or an empty HIP block: notice, exit 0; TRACKS with 'hip' but no HIP markers: error
python3 tests/cpp_compile_gate.py --track hip --bank tests/hip_gate_selftest.json --codegen   # the gate's fixed HIP self-test bank (8 questions, fails_in device and host); CI runs it on every push
python3 tests/gate_selftest.py       # offline (fake backend, no compiler): the HIP gate's marker, --only, decl_types, codegen and fixtures logic, and the CI hip job's text
node tests/answer_leak.mjs           # fails if any lesson code block (or hint, reveal_why, reveal key) passes a graded question; CUDA blocks also vs C++, HIP blocks also vs CUDA and C++, and the HIP cheatsheet's HIP_CHECK must equal PRELUDE['hip'] in cpp_compile_gate.py, and no HIP lesson snippet may be a HIP key under other variable names (near-copy similarity at most 0.90); with cpp also the C++ book and glossary (docs/v5/BOOK-CPP.md 7, tests/lib/book_leak.mjs; `--book DIR` for one folder)
node tests/redteam.mjs [--track cpp,cuda,hip,guided] [--verbose]  # red-team sets (all by default; `guided` = the beginner formats, docs/v5/ENGINEERING.md 11.2): fails on any false accept, a false reject not in tests/redteam_baseline.json, a case count below the baseline's floors, an empty case file, or an unknown question id
node tests/guided_qa.mjs [--verbose]  # GuidedEngine (v5 beginner formats): accept/reject per rule and language, E66 targets, feedback texts, every beginner item, coach tables of docs/v5/LEARNING.md, 20,000 seeded mutations, cost; then drawExam over 200 seeds and the near-copy test of the exam pool (L-42, `tests/lib/exam_copies.mjs`)
python3 tests/beginner_gate.py [--track cpp,python,sql,javascript,rust,cuda,hip] [--godbolt --cache DIR] [--dry-run]   # runs the code of every beginner item and exam question that has `run` (docs/v5/ENGINEERING.md E94): g++, CPython, sqlite3, node, rustc, nvcc and amdclang++ in CI, godbolt locally for C++, Rust, CUDA and HIP; self-test first; a new track adds a runner to RUNNERS
python3 tests/beginner_tiers.py       # every tier in `ready`: concepts explained before they are needed, each needed by an item and an exam question, no word of another language (glossary of a track without a book included), pages have colour tags
python3 tests/beginner_python.py      # the Python tier by a real CPython: pages, glossary, coach rows (tests/coach_rows/python.json), core questions against every piece of code
python3 tests/beginner_sql.py         # the SQL tier in sqlite3 with the site's own tables: pages, glossary, coach rows (tests/coach_rows/sql.json: `accepted`, `refused`, `not`)
node tests/beginner_javascript.mjs    # the JavaScript tier through src/js-worker.js and the page's grader: pages, glossary, coach rows (tests/coach_rows/javascript.json), L-17 to L-19, L-48
python3 tests/beginner_rust.py        # the Rust tier: pages, glossary, coach rows (tests/coach_rows/rust.json); needs rustc and node, or --godbolt --cache DIR
python3 tests/beginner_gate.py --track cuda [--godbolt --cache DIR]   # nvcc compiles the CUDA beginner tier and its glossary; g++ then runs the same lines on the CPU, one call per thread (class Cuda)
node tests/beginner_cuda.mjs          # the CUDA beginner tier through CudaEngine: coach rows (tests/coach_rows/cuda.json), item 10's spellings, near misses, glossary against the core questions (shared with HIP: `tests/lib/gpu_tier.mjs`)
python3 tests/beginner_gate.py --track hip [--godbolt --cache DIR]   # the same for HIP with amdclang++ for gfx942, then g++ on the CPU (class Hip)
node tests/beginner_hip.mjs           # the HIP beginner tier through HipEngine: tests/coach_rows/hip.json; every text that gives the size of a wave names the GPU
node tests/answer_leak.mjs --beginner DIR [--track cpp]   # only the beginner tiers in DIR; a normal run checks src/content/beginner too
python3 tests/beginner_guards.py     # v5 beginner content and books: each lint of docs/v5/ENGINEERING.md E77 on a broken copy, size budgets, the empty `open` build, the install step of `sw.js` (`tests/lib/sw_selfcheck.mjs`); then GuidedEngine grades the fixture and the built bundle, and its E66 verdicts must equal build.py's
python3 build.py --dump-book cpp [--content DIR]   # the parsed C++ book as JSON for the gates; exit 1 on a lint error
python3 tests/book_gate.py [--godbolt --cache DIR [--record]] [--dry-run]   # compiles and runs the C++ book and glossary (g++ in CI / godbolt g133 local) and the samples in tests/fixtures/book, which must equal docs/v5/BOOK-CPP.md 5 and 6.2; --dry-run: every check without a compiler; --record refreshes the self-test's results
python3 tests/book_guards.py [--keep]   # each lint of the book, the gate and the book part of answer_leak on a broken copy of the samples
PLAYWRIGHT_MODULE=… node tests/answer_keys.mjs http://127.0.0.1:8765/     # browser: all answer keys
PLAYWRIGHT_MODULE=… node tests/reader.mjs [T3 T7 ...]   # browser, own server: the book reader on the fixture book (T1-T19 of docs/v5/READER.md 9), and that the shipped page shows nothing of it while no book is final. By hand: node tests/lib/book_site.mjs --serve 9300
PLAYWRIGHT_MODULE=… node tests/engine_regress.mjs http://127.0.0.1:8765/  # browser: terminal, sandbox, workers, learning, practice, share, stats, first frame, CSP, SW; HIP rows wait for hip questions (hasHip) or the full bank (hipComplete) and say so
node tests/pattern_qa.mjs --track hip [--verbose]   # HIP grader: as cpp/cuda, plus the hip data lints and the near-copy check (HIP-SPEC 7.4, tests/lib/near_copy.mjs: 0 CudaEngine accepts of four CUDA spellings, masked similarity under 0.80 / 0.85 / 0.85), hard from the first hip question
python3 tests/hip_guards.py [--keep]          # the HIP bank guards (build.py shape lint, pattern_qa, answer_leak, the lesson rules, redteam) catch one mutation each, in copies under .tmp/hip_guards/
PLAYWRIGHT_MODULE=… node tests/hip_guards_browser.mjs http://127.0.0.1:8765/ [--keep]   # the same for engine_regress: a one-question HIP copy runs to its summary; final=true with an empty bank fails #8 and the bank-size row only
PLAYWRIGHT_MODULE=… node tools/og_shot.mjs http://127.0.0.1:8765/ og.png        # dev-only: regenerate the 1200x630 social card
PLAYWRIGHT_MODULE=… node tools/readme_shot.mjs http://127.0.0.1:8765/ docs/screenshots/first-screen.png 1440 900   # dev-only: README screenshot (mobile.png is 390 844)
```

GitHub Actions (`.github/workflows/ci.yml`) rebuilds `index.html` and `content-bundle.js` and diffs them, runs the Rust harness, the C++/CUDA `pattern_qa`, the red-team runner (`tests/redteam.mjs`: C++, CUDA, HIP and the beginner tiers), and the answer keys, reader and engine regression checks in headless Chrome (job `test`). The job `content` runs the slow checks that need no browser: the HIP, beginner and book guards, `book_gate.py --dry-run` and the answer-leak check. A separate `rust` job runs the compile gate with a real `rustc`; `cpp` (g++) and `cuda` (nvcc 12.9 from NVIDIA's apt repo) run `cpp_compile_gate.py` on one worker per CPU; `hip` installs ROCm 10.0 (`amdrocm-*10.0=10.0.0-4` from AMD's apt repo, .deb files cached) and runs `tests/gate_selftest.py`, the header probe, `cpp_compile_gate.py --track hip --fixtures`, then `--codegen` on `tests/hip_gate_selftest.json` and on the template, then `pattern_qa` and `redteam` for hip (skipped with a notice until the template's `TRACKS` has `hip`; after that a missing or empty `tests/redteam_hip.json` is an error). The built `index.html` and `content-bundle.js` are committed and are what ships. `.gitattributes` keeps text files LF: the CSP pins the inline script's sha256, so a CRLF checkout would break the page.

`tests/hip_bank.json` `final` (HIP-SPEC 7.2) is the Checkpoint B switch: while `false`, the full-bank checks (pattern_qa's 10-per-tier and tag lints, engine_regress #8, build.py's empty-bank allowance) print a notice on a partial HIP bank; the Checkpoint B PR sets it to `true` and from then on an incomplete bank fails. `HIP_BANK_FINAL=1` turns it on for one run and can never turn it off. engine_regress size pins are computed from the bank while it is partial (350 / 72 characters once it is full).

## Architecture

### Build pipeline

`build.py` is a markdown → ANSI/HTML bundler. It reads `src/content/{sql,python,javascript,rust,cpp,cuda,hip}/{cheatsheet,tier-*}.md`, renders each file to ANSI (for terminal display) and optionally HTML (cheatsheets only), and writes the JSON dict to `content-bundle.js` (`window.CONTENT_BUNDLE = …`). The `{{CONTENT_BUNDLE_JSON}}` token in `src/index.template.html` is replaced with the word `external` so the shell does not inline the teaching material.

It also assembles the page from three sources and stamps it:

- **`src/grade-helpers.js`** (`deepEq` / `truncate` / `cleanError`) is the one copy of the grading helpers. It replaces the line holding only `/*@GRADE_HELPERS*/` in the template and in `src/js-worker.js`. In `pyodide-worker.js`, a shipped file, it rewrites the `/*@GRADE_HELPERS*/ … /*@END_GRADE_HELPERS*/` region in place. After changing the helpers, run `build.py` and commit `pyodide-worker.js` too: `--check` fails when that region is stale, and CI diffs the file.
- **`src/js-worker.js`** is `JsEngine.BOOT_SOURCE`. It is escaped for a template literal and put in place of `{{JS_WORKER_SOURCE}}`, so it must not contain `</script`. `--check` lints this.
- **Absolute Beginner content (v5, in progress).** `src/content/beginner/<track>/` holds `items.json` (10 items, 6 groups), `exam.json` (36 questions) and `page-N.md`; `index.json` lists `ready` tracks (every lint is an error) and `open` ones (shown to learners; empty until chunk 11). `build.py` writes `beginner-bundle.js`. The C++ tier is the model: its texts also stand in docs/v5/LEARNING.md 2 and 6.5 and in `tests/fixtures/beginner/cpp`, so change all three together. A table that is drawn in `code` has its name on the first line, the column names on the next and a line of `---+---` below them: the flow then leaves out line numbers, and the SQL gate builds the table from it.
- **Books and glossary (v5, in progress).** `src/content/books/<track>/*.md` and `src/content/glossary/<track>/*.md` are parsed once, by `BookParser` / `read_glossary` in `build.py` (docs/v5/READER.md 4-5, BOOK-CPP.md). The first written section makes the build write `books/book-<track>.json`; `book.json` (`final`) decides whether missing parts are notices or errors. Books have their own widgets and fences; lessons may link to a section with `<<sec:track:id>>`, but only once that book is `final`.
- **`const TRACKS`** (`['python','sql','javascript','rust','cpp','cuda','hip']`, append-only: share-code bit positions depend on the order) must match `TRACKS` in `build.py` as a set. Display order is `TRACKS_DISPLAY` (SQL, Python, JavaScript, Rust, C++, CUDA, HIP; `TRACKS_SQL_FIRST` is the same list). Per-track facts live in `TRACK_META` (label, short label, engine, `scratch`, `kind`, and `requires` for a specialization); `TRACK_ALIASES` maps `c++` / `cu` / `js` / `py` / `rs`. `--check` compares the template's TRACKS with build.py's.
- **Question blocks.** The C++, CUDA and HIP banks sit between `/* CPP_QUESTIONS_BEGIN */ … /* CPP_QUESTIONS_END */`, the CUDA pair and the HIP pair, as pure JSON (the tests parse them with `JSON.parse`). `QID_TRACK_PREFIX` maps `cpp_` / `cuda_` / `hip_` ids to their tracks for `<<qid:…>>` links. The shape lint checks every cpp/cuda/hip question.
- **Tag parser (D28).** `<<name>>` / `<</name>>` match only with `(?<!<)` / `(?!>)` lookarounds, and inside code lines an unknown name is literal text (prose still errors). So `a << b`, `k<<<g, b>>>(…)` and `[[nodiscard]]` render as code. `--selftest-tags` runs the probes; `answer_leak.mjs stripTags` mirrors the parser.
  - Since v4.3.1 the parser also **errors on malformed tag shapes in prose** (a `<<name` with no `>>` when the name starts lowercase, a colour `<name>>` or `</name>>` (lowercase first), a `<<qid:` with no `>>`, a `<</name` with no `>>`, extra chevrons around a colour tag or a link (a CUDA-style `<<<amber>>>` and PHP `<<<amber` excepted), a colour tag name with capitals, digits or underscores, a qid id outside `[a-z0-9_]`, and any tag on a `#` header line), so a typo fails the build instead of rendering as literal text. A name that starts with a capital and is not a colour name (`<<EOF`, `<<T>>`, `<<Foo>>`) is not a shape outside `<</`, and `<Red>>` stays a generic. An unspaced shift by a colour-named constant (`px<<RED_SHIFT>>8`, `1<<dim`) fails with a hint to write the spaces (`px << RED_SHIFT >> 8`). It is a shape check, not a ban on `<<` / `>>`: C++ `operator<<` / `cout << x` and SQL `<<bold>>->><</bold>>` still build. `--selftest-tags` holds the must-fail probes (`<amber>>x`, `<<qid:js_int_09>`, `<<amber x`) and these must-pass ones.
  - v4.4.0 restores shapes the shipped v4.3.1 reader let through (a colour name in mixed case that starts lowercase with no `>>`, `<<aMber x`; a tailed name with 3+ `>`, `<<amber1>>>x`, `<</fOo>>>`) and adds: extra chevrons around a link (`<<qid:foo>>>`, `<<<qid:foo>>`, `<</qid:foo>>`); colour names (and colour names with a tail) in 3/2, 3/4+ and 4+/any chevron runs (`<<<amber>>>>`, `<<<amber1>>`, `<<<<amber x`); `<aMber>>`; a colour name with a capital and a tail before `>>` (`<<Amber1>>`, `<<AMBER_X>>`); and any `<</` closer, whatever its name (`<</Amber x`, `<</EOF>>`, `<</foo>>>x`), since no construct starts `<</`. A shift written next to its operand (`1<<dim`, `arr[i]<<k`, `p->q<<n`, also in a header, one sentence for every shift there) gets the shift hint with the whole left operand. `a<<b>>>c`, `k<<<amber>>>`, `<<EOF`, `<<Amber x` still build. An unspaced shift before `>>>` builds only when the right operand is plain lowercase letters (`a<<b>>>c`); `a<<b1>>>c`, `hash<<nBits>>>0` error with the shift hint. `tests/tag_grid_diff.py` compares two readers over a 48,000-input grid (flags, byte-identical rendering of clean inputs, and the tag-like text NEW lets through).
- **Asset versions.** `ASSET_V` between `/*@ASSET_V*/ … /*@END_ASSET_V*/` gets the 12-hex md5 of `content-bundle.js`, `pyodide-worker.js`, `sql-worker.js` and `theme-boot.js` (`VERSIONED_WORKERS`).
  - The page loads each one as `<file>?v=<hash>`.
  - The service worker is registered as `sw.js?bundle=…&pyworker=…&sqlworker=…&themeboot=…`, and `sw.js` precaches exactly those URLs.
  - `theme-boot.js` is a static `<script src>` in `<head>` that runs before `ASSET_V` exists, so its hash goes in through the `{{THEME_BOOT_V}}` token.
  - A new file loaded by URL needs an entry in `VERSIONED_WORKERS`, in `ASSET_V`'s template default, and in `VERSIONED` / `PRECACHE` in `sw.js` (`PRECACHE_OPTIONAL` for a file the page can do without: `PRECACHE` is all or nothing; the book reader, books and glossaries are only in `VERSIONED` and are stored when first opened).
- **Vendor manifest (v4.3.1).** `vendor/MANIFEST.json` (referenced from `vendor/SOURCES.md`) records a sha384 for every file under `vendor/`, fonts included, hashed over the git blob form (LF-normalised text) so Windows and OneDrive checkouts match. `build.py --check` verifies it; a one-byte change to any vendored file fails the check. After a deliberate vendor change, run `build.py --update-vendor-manifest` and commit the manifest.
- **CSP.** The sha256 of the one inline `<script>` replaces `{{CSP_SCRIPT_HASHES}}` last. `--check` requires:
  - exactly one inline script;
  - every other `<script>` is a plain same-origin `src`;
  - `theme-boot.js` sits in `<head>`, after the CSP and before the styles;
  - no `on*=` attributes.

The pipeline is symmetric across all seven tracks. v3.10 reconstructed the SQL markdown that v3.9 had lost.

### The two halves of the content model

- **Content bundle** (`src/content/`) — teaching material: cheatsheets, per-tier concepts, per-tier examples. Goes through `build.py`'s markdown renderer.
- **Question bank** (`QUESTIONS` const in `src/index.template.html`) — graded items. Lives in template body, NOT in content bundle. `build.py` parses `id:'...'` strings out of the template to validate `<<qid:foo>>` references in content. Fields:
  - `id`, `prompt`, `assertion`, optional `setup` / `fallback_expected` (SQL keys are `expected_query`).
  - `tags: [...]`: 1-3 topic tags from `TAG_VOCAB[track]` (a JSON object in the template, linted by `build.py`). They drive the Topics radar, `topics` and the debrief.
  - `hints: [nudge, concept, nearMiss]`: exactly three non-empty strings; `hint` / the HINT button shows one rung per press. The old single `hint` is still there and is the fallback when `hints` is missing (`hintLadder(q)`).
  - Rust only: `grader_tags` (closed set `RUST_QUESTION_TAGS` in `build.py`; picks RustEngine's mismatch message; this was `tags` before v4.2) and `qa` accept/reject cases.
  - C++ / CUDA (pure JSON, no `grader_tags`): `ctx` (`{kind: 'fn'|'item'|'member', sig, head/tail, prelude, pre}`: the code around the answer, used by the grader and by the compile gate), `assertion: {type:'pattern', structure, structure_alts, required, forbidden, decl_types: {name: {type, deduce}}, init: {name: 'copy'|'direct'|'list'}, counts, free_names}`, optional `reveal_why`, `gate_flags`, and `qa: {accept: [...], reject: [{input, expect_msg, why | intentional}]}`. A reject that compiles needs `intentional`; one that does not compile carries `why` (the compile gate checks which). `structure_alts` are whole alternate keys, each compile-gated; there is no alternatives library (D7).
  - SQL only (v4.4.0, E3-4): optional `required: {pattern, label, why, extra_seed?, extra_why?}` and `qa: {accept, reject: [{input, expect_msg, why}]}`, both written as strict JSON (`tests/qa_harness.py` parses them). A question with `required` takes a single statement (`SqlEngine.statementMiss`, checked before the rows). Once the rows match, `SqlEngine.techniqueMiss` rejects a query without the case-insensitive `pattern` (matched after `SqlEngine.techniqueText` drops comments and blanks strings and quoted identifiers) with "the rows match, but this question asks for <label>. <why>". Then, with `extra_seed` (SQL run after the seed, e.g. a row that makes a tie), the learner's query and the key run again and must still match ("…not with more rows: <extra_why>"). A pattern spells whitespace `[ \t\n\r\f]`, never `\s` (JS `\s` also matches U+00A0, which SQLite reads as part of a name; the harness fails on `\s`). On `sql_exp_03` (a subquery, plus a tie row) and `sql_mas_01` (a CTE). `qa_harness.py` mirrors all of it in sqlite3, checks that `extra_seed` changes the key's rows, and needs a reject that returns the right rows without the technique.
  - Hint text contains literal `< > &` (generics): render it with `textContent` or the terminal, never `innerHTML`. `tests/answer_leak.mjs` checks that no hint text (and no lesson snippet) passes a question.

If a task says "reframe Q26" or "add a question," the change is in `src/index.template.html`, not under `src/content/`. If it says "edit cheatsheet" or "add an example," the change is under `src/content/`.

### Tag syntax (v3.10+)

Inline color tags use `<<tag>>...<</tag>>` with **named closers**. Valid tags: `bold amber teal green blue purple red dim`. Question references: `<<qid:py_intro_03>>` is clickable in the cheatsheet panel; underlined text in terminal lessons.

Legacy `[tag]...[/]` syntax is rejected by the build (`TAG_LEGACY_MODE = "error"` in `build.py`). The migration tool stays around for forks. The rationale: legacy `[a-z]{3,}` open-tag regex collided with code identifiers (`[prop]`, `[mut]`, `[Vec]`), and v4.0 Rust authoring would hit this immediately.

Named-closer mismatch (`<<amber>>foo<</dim>>`) is a structural error. Tags can span lines and paragraph breaks; the renderer closes/re-opens ANSI codes at each line boundary so terminals that reset SGR on `\n` render consistently.

### Markdown format

- `# HEADER` lines become bold-amber section headers.
- Consecutive 2-space-indented prose lines merge into one paragraph. A blank line starts the next paragraph.
- 4-space-indented lines = code (consecutive lines collapsed into one `<pre>`).
- For tier files: `---` divider splits concepts (above) from examples (below). Each example starts with `# EXAMPLE N`.

Soft warning at 15 lines per code block. Long blocks should be split.

### Execution engines

Seven engines, booted from `index.html`:

- **`SqlEngine`** — vendored sql.js 1.17.0 (WASM SQLite 3.54.1) in `sql-worker.js`. Schema + seed data hard-coded in `SCHEMA_SQL`/`SEED_SQL`. DB is rebuilt before the user query and again before the expected query. A query is capped at `SQL_EVAL_TIMEOUT_MS` (4s); a timeout or Ctrl+C terminates and respawns the worker. More than one result set is rejected ("submit a single statement"). A first load slower than `SQL_INIT_TIMEOUT_MS` fails with a retryable error. Legacy extension functions stay on (sql.js 1.16+ default); the worker shows each legacy-function deprecation warning once, since one per row made big queries ~100x slower. Never set `useOldExtensionFunctions: false` (it changes `log()` and drops `median` etc.).
- **`PythonEngine`** — Pyodide 314.0.8 (Python 3.14.2) from jsDelivr, loaded only when the Python track starts, inside `pyodide-worker.js`, which the page starts as a **module worker** (`{type:'module'}`; Pyodide 314+ throws in classic workers). The worker runs code and returns stdout and the named value over a private MessagePort with a per-call nonce; the **page** grades. Builtins are restored from a boot snapshot before every run. `pyodide.mjs`/`pyodide.asm.mjs` are fetched with SRI, re-hashed with SubtleCrypto and `import()`ed from Blob URLs; the asm module goes to `loadPyodide` as `createPyodideModule` so Pyodide never imports it from the CDN itself. The wasm, stdlib and lock file are SRI-checked through a fetch wrapper that also refuses any other file under the index URL during boot (`PYODIDE_SRI`, 5 hashes). A failed check ends the boot at once. 5s eval wall; Ctrl+C aborts (an abort during load is not a failure). Falls back to `normPythonSource()` pattern matching if Pyodide fails to load (`degraded:true`, skips hidden checks).
- **`JsEngine`** — a fresh Web Worker from a Blob URL per round. `JsEngine.BOOT_SOURCE` (source: `src/js-worker.js`, inlined by `build.py`) is one IIFE that captures its primordials before learner code runs, receives a private MessagePort, runs setup + learner code in a sloppy async wrapper, and returns only values (`target.v`, `target.shown`); the **page** grades with `gradeJsResult`. A per-run random seal rejects a top-level `return`; `Error.prepareStackTrace` is locked and `Function.prototype.toString` hides the wrapper source so `fn.caller` cannot reveal the seal. Caps: `JS_EXEC_CAP_MS` 3s after start, `JS_BOOT_CAP_MS` 5s. `forbidden` is token-aware (`jsForbiddenCheck`): member entries like `Math.pow` also refuse computed/aliased access, `eval`, `Function`, `.constructor` and computed global access.
- **`RustEngine`** — pattern match against a canonical form; no compiler in the page. Answer and key go through the same canonicalisation (literals hidden, `use`/attributes/`pub` dropped, inline format args, turbofish ⇄ `let` annotation, `where` folded, closure params renamed, commutative `*`/`+` sorted, non-overlapping match arms sorted, trailing `;` after unit statements). Annotations the learner writes are checked against the type the code has (`closure_types`, `let` types); `_` matches anything except where inference needs the type. `free_names` lets learners rename identifiers the prompt does not fix. `tests/rust_compile_gate.py` compiles every key/accept and requires an `intentional` reason on any reject that compiles.
- **`CppEngine`** / **`CudaEngine extends CppEngine`** — pattern match, no compiler in the page; placed after RustEngine, which is not refactored (D4). `grade(code, q)` is pure and synchronous: lex (bracket cap `MAX_NEST` 256), preprocessor gate, `forbidden` / `required` / `counts` on raw text, then parse (template arguments nest at most `MAX_TPL_NEST` 8; deeper input is "too deeply nested to grade"), the class-`using` / bad-specifier / bare-`std` checks (D11) on the parsed answer, then the passes P1-P20 (`CppEngine.PASSES`; CUDA appends C1-C15) on the answer and on every key, and an exact text compare. Declared types are checked against `decl_types` (D14): an answer's `auto` deduces from its own initialiser when its type is known, keys use `deduce`. On a mismatch the detectors (spec §2.8) pick one message; detector 22 quotes the learner's own text near the first difference and never a key (`_quoteHoldsAnswer` grades the shown part of the quote). `CppEngine.canonicalSource(code, q)` prints the canonicalised answer (the Run button's preview). `CudaEngine` adds launch tokens `<<<` `>>>`, the CUDA qualifiers and C-rules. `tests/pattern_qa.mjs` and `tests/cpp_variants.mjs` test them in Node through `tests/lib/template_extract.mjs`; `tests/cpp_compile_gate.py` compiles every key, alternate, accept and generated init form (g++ 13.3 / nvcc 12.9 in CI, Compiler Explorer `--godbolt` locally) and checks each reject's compile status. v4.4.0 adds exact passes P21 (`is_same_v` argument order), P22 (a negated condition swaps the `?:` / `if-else` branches; integer `<=` / `!=` too; never return-holding branches in a deduced-return function), P23 (a learner `noexcept` on a destructor of a base-less class with scalar members) and P24 (integer literal suffix against an unsigned operand), and CUDA C16 (`wmma::fill_fragment` int / double literal on a float fragment). Before any pass, `_trailingComma` rejects a comma before `)` `]` `>` `>>` `>>>` `;` (only braced lists may end in one), and D11 also covers one-argument unqualified `begin` / `end` / `size` / `data` / `empty` (ADL). Proofs are in docs/CPP-CUDA-SPEC.md "Amendments in v4.4.0". A new rule needs a written proof, qa accept plus near-miss reject cases, corpus entries and red-team near misses; skip it rather than risk a false accept. `tests/redteam.mjs` fails on a duplicate (question, input) case.
- **`HipEngine extends CudaEngine`** (v4.5, HIP-SPEC 2.2-2.5) — the HIP track's pattern grader, after `/* END_CUDA_ENGINE */` (block ends `/* END_HIP_ENGINE */`). Target: ROCm 10.0, `gfx942`, wave64, no WMMA (`VENDOR_NS = null`, D-C). It adds the `hipLaunchKernelGGL` / `HIP_KERNEL_NAME` / `HIP_SYMBOL` / `HIP_CHECK` spellings, three HIP passes (H-P1 the launch macro to a launch node, H-P2 `HIP_SYMBOL`, H-P3 the full 64-bit lane mask: an 8-byte unsigned 2^64-1 on LP64 and LLP64, read from the raw tokens where a `long` literal makes the models differ) and the H detectors (H-D1 CUDA names, H-D4b launch slots, H-D5 macro splits, H-D6..H-D8 mask width, value and portability, H-D9/H-D11 `warpSize` as a constant or on the host, H-D12 hard-coded wave sizes, H-D13 the 64 KiB LDS). It reads CudaEngine's API statics, so its method bodies hold no `cuda` literal outside the H-D1 tables (pattern_qa's literal lint). Tested by `pattern_qa --track hip` (with the near-copy check, `tests/lib/near_copy.mjs`) and the `hip_*` cases of `tests/cpp_variants.mjs`.
- **`GuidedEngine`** (v5 "Foundations", in progress; `docs/v5/ENGINEERING.md` 5) — grades the guided beginner formats (`type_along`, `fill_gap`, `predict`, `choose`, `spot_mistake`) for all seven languages, after `/* END_HIP_ENGINE */` (block ends `/* END_GUIDED_ENGINE */`). Pure, synchronous, never throws, and uses no name from outside its block (`loadGuidedEngine` in `tests/lib/template_extract.mjs`). Two lines are equal when their tokens are equal, so a new operator, quote or number form goes into `GuidedEngine.LANGS` with an accept and a refuse row in `tests/guided_qa.mjs`. Only `BeginnerFlow` calls it.
- **`BookHost`** (v5, `docs/v5/READER.md` 1 and 8.1) — the book's words (`book`, `glossary`), address, history, loading and focus, between `READER_BEGIN` and `READER_END`; the pages are `book-reader.js` and `book-reader.css`, loaded on the first opening, which get only what `BookHost.host()` hands them (no grading, no storage of their own). `BOOKS_ON` (filled by `build.py` with the books that are `final`) is the switch: empty, nothing of it can be seen. A download that hangs is asked for again as `&r=<n>`, which `sw.js` drops from the name it stores. No other feature may use `history` or the hash without going through it.
- **`BeginnerFlow`** (v5, `docs/v5/ENGINEERING.md` 5.3, 5.4, 6, 7) — the Absolute Beginner tier: first screen, pages, items, clearing, answer buttons (`#guided-bar`) and question card, and the test-out exam (`mode: 'exam'`, drawn by the pure `drawExam`, stored by `ExamRun`; whether an answer was right is never printed, announced or put in the DOM before the result). Its place is `app._beg` (null outside the tier), `app.currentQ` is then a stand-in without a key, and `TerminalApp` only has one-line hooks. Every way into another mode calls `_leaveBeginner()` before it sets its own state. An answer prints and announces one step through `_ready()`: one `announce()` per step. A screen or command that leads to core questions asks `coreOpen` (`BeginnerFlow.gate` has the text, `_refuseBeginner` prints it), not `trackUnlocked`; sprint and the daily drill use `drillTracks`. No learner can reach it while `BEG_TRACKS` is `[]`; the tests switch it on with `openBeginner` and `fixtureBundle` (`tests/lib/beg_seed.mjs`).

### JS sandbox (`SANDBOX_DELETIONS` in `src/js-worker.js`, mirrored as `JS_SANDBOX_DELETIONS` in `build.py`)

At worker boot, the following are removed on `globalThis` and on each prototype up the chain, before any user code runs: `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `importScripts`, `BroadcastChannel`, `indexedDB`, `Cache`, `caches`, `Notification`. `crypto` and `performance` are replaced with frozen allowlist proxies. Nested `Worker` construction is denied. A meta Content-Security-Policy limits `connect-src` to this origin and jsDelivr. **Keep the deletion list in sync** between the boot source and `build.py`'s `JS_SANDBOX_DELETIONS` — `build.py` lints fenced JS code blocks in content for references to deleted APIs so examples don't tell users to write code that throws. The page CSP includes `'unsafe-eval'` because the JavaScript grader runs learner code with `eval`.

### Assertion types (in `QUESTIONS`)

- `binding` — variable name + expected value (deep-equal)
- `stdout` — expected captured stdout, trimmed
- `call` / `expression` — string evaluated in the user's namespace, compared to `expected`
- `approx` (JS only, v3.9+) — floating-point comparison; required `tol` (no default); optional `forbidden:[...]` for "implement X without Y" questions

### Persistence

Progress in `localStorage` under a versioned key, `ghostTerminal.state`. `STATE_VERSION = 4`. `GATE_SIZE = 10` (questions per tier). `TIER_ORDER = ['introductory','amateur','intermediate','experienced','master']`. `load()` and `importJson()` reject a shape that is missing `completed` (object keyed by track) or `activity` (array) and fall back to defaults instead of saving it. Migration keeps python, sql, javascript, rust, cpp and cuda: an old save gets empty `cpp` / `cuda` maps, and an unknown track key in `completed` (a forward save) is carried unchanged, not dropped. Session attempt counts live in `state.stats` and survive reload; the session clock does not.

**Track gating (v4.3; v4.5 adds HIP):** `trackUnlocked(state, track)` is the one rule; `hip` (`requires = {track:'cuda', tier:'intermediate'}`) follows it the same way, and a specialization with no questions in the build stays locked ("HIP has no questions in this build yet"). A chained lock names the first step that opens (`trackLockStep`): with CUDA locked, HIP says "HIP unlocks after CUDA Intermediate (CUDA opens after C++ Intermediate first)", the rail and ticker show "LOCKED · C++ INT n/10", and `start hip` points at `start cpp` (`trackLockStart`). `cuda` (`TRACK_META.cuda.requires = {track:'cpp', tier:'intermediate'}`) opens when the C++ current tier is past Intermediate, or when any cuda item is complete (sticky: an import or a later reset of cpp progress never re-locks earned work). Every way in (`start`, `sprint`, `daily`, `review`, the `[data-track]` buttons, the palette) goes through `cmdStart` / `_refuseLocked`; a refusal changes no state. In a track, the palette's `start <locked track>` calls `_refuseLocked` in place (no `exit` first). A locked CUDA map cell also prints `_refuseLocked`'s text and announces it (its aria-label names the lock); an open cell previews through `cmdGoto`, and a tier-locked cell does nothing. Totals (`totalAuthored`, map, ticker, share) count locked CUDA in the denominator; the daily drill counts open tracks only, and `daily_all` compares today's credits in open tracks with the number of open tracks (a credit in a track an import has locked again does not count).

**Everything added since v4.0 lives in separate `ghost.*` keys, never in `ghostTerminal.state`** (so `STATE_VERSION` stays 4). Rules for these keys:

- Promotion, learning and practice keys are read and written only through `PromoStore`, which catches storage errors and falls back to memory. Settings use their own guarded `GhostSettings` / `theme-boot.js` reads.
- Every read validates the stored value. A new key needs a reset rule and an import rule.
- `ProgressMirror`'s ledger proof (v4.4.0) reads `ghost.learn.v1` from `localStorage` first (`_ledgerText`), and then drops a failed write's memory copy. The storage listener does that re-read at once on every progress or ledger event, not only at the settle, and a ledger write that failed is not mirrored (its `n` exists only in memory). So this tab's stale copy does not undo a reset or import made in another tab. Trade-off (pinned in `engine_regress`): a completion whose ledger write failed has no stored proof, so a stale v4.3.0 save drops it.

| Key | Holds | `reset` | `import` (JSON or code) |
|---|---|---|---|
| `ghost.motion` `ghost.glow` `ghost.theme` `ghost.termFont` `ghost.sr` | settings (`GhostSettings`; theme/motion/glow also read by `theme-boot.js`) | kept | kept |
| `ghost.promo.seen` | tiers whose promotion was shown (`PromoSeen`); also `all:closed` (v4.2: four tracks), `all:full` (v4.3; since v4.5 it keeps that meaning: the six original tracks, `ShareCode.LEGACY_6`, closed), `all:full7` (v4.5: all seven closed; gates the FULL CLEARANCE capstone), `<spec>:unlocked` for each specialization (`cuda:unlocked`, `hip:unlocked`) and `hip:announced` (the one-time "New in v4.5: HIP track open" boot line, also marked by the in-session unlock). `PROMO_SEEN_RE` must keep every key an older release wrote: `list()` returns `[]` if any stored key fails it | cleared | kept, and the imported progress's tiers, `all:full`, `all:full7` and each open specialization's `:unlocked` are added (`reconcile`; `hip:announced` is never added by an import) |
| `ghost.promo.log.v1` | per-tier first try / retry / hint record (`PromoLog`) | cleared | cleared |
| `ghost.promo.prefs` | record style, `rank brief` / `full` (`PromoPrefs`) | kept | kept |
| `ghost.learn.v1` | learning ledger + review queue (`LearnLog`) | cleared | cleared |
| `ghost.achv.v1` | achievements (`Achievements`) | cleared | kept; progress-proven ones added silently (`reconcile`) |
| `ghost.sprint.v1` | top-5 sprint runs per track (`SprintLog`) | cleared | kept (device data) |
| `ghost.daily.v1` | daily picks and completions, newest 60 days (`DailyLog`) | cleared | kept |
| `ghost.stats.v1` | `{v:1, days:{'YYYY-MM-DD':{track:{a,ok,ms}}}, since?, pre?, sb?, ra?}`: graded submits, correct ones and active ms per local day and track (`Stats`, v4.4.0). `a`/`ok` <= 999, `ms` <= 24 h; the newest 90 recorded days up to tomorrow (keys further ahead, from a clock that was ahead or set back, only fill what is left and are dropped first; no calendar cut, so a clock jump never wipes real days) and at most `STATS_MAX_CHARS` (32768) characters: 90 days x 6 tracks at the clamps is ~23.6 KB and x 7 ~27.5 KB, so every day is kept; past that the oldest days go. A read rejects a longer value, junk or another `v` (a later release's `v` is discarded and overwritten by the next write), drops bad days / entries one by one, ignores unknown fields and carries a later release's well-formed track ids (exported per day; the headline sums `TRACKS` only, so it equals the rows). `all`, `constructor` and `prototype` are never track ids. Active time: each key / pointer / input / wheel event credits the gap since the last one, capped at `STATS_GAP_CAP_MS` (2 min), to the graded track on screen (not GHOST>, not scratch), split at local midnight; nothing while the page is hidden. Pending time is written on a grade, every 15 s of credit, on hide / `pagehide` and on `stats`; time held from before a reset or import (this tab, or another one via the `storage` event or the `since` check on write) is dropped. `since` (import time) and `pre` (tracks whose daily drill was already done that day) make `stats` leave out the sprint runs, daily drills and achievements an import keeps; a `since` more than a day ahead is read as now and saved once (one less than a day ahead is kept and does not drop held time). After an import only: `sb` = best sprint run per track since it (validated by the board's own run rules, `SprintLog._run`; the kept top-5 board can hide it), `ra` = ids of achievements held from before it whose check passed again (counted; `ghost.achv.v1` is not touched) | cleared | deleted first, then holds only `since` / `pre` |
| `ghost.progress.mirror.v1` | `{v:1, ln, tracks:{cpp\|cuda\|hip:{done:[qid], learn:{qid:item}}}}`: completed qids and `ghost.learn.v1` items for `MIRROR_TRACKS` (cpp, cuda, hip), `ln` = the ledger's `n` when last seen, so a tab running an older release cannot erase them (`ProgressMirror`; merged at boot and on the `storage` event). **hip (v4.5, HIP-SPEC R3):** `GameState.save()` writes a writer marker `tracks: TRACKS` into the stored `ghostTerminal.state` (save only; never exported, never kept in memory, dropped by `_normalize`, so an older build's save has none; reset and import save, so both rewrite it; `ProgressMirror.writerTracks` validates it: an array of at most 32 track-shaped strings). A parsed state whose marker does not name hip (a v4.4 or v4.3.0 tab, whose `hip` map may be stale, or a v4.2 / v4.1 tab or a reset in any older release, which writes no hip key) gets mirrored hip qids back only when the lineage holds (ledger present, `n >= ln`); when it fails, the mirror's hip `done` list is cleared before `ln` moves, so a later ledger write cannot bring back what that reset removed, when a v4.5 merge sees the reset before the old tab's new ledger reaches `ln`. Still open (rare): a reset in an older tab that no v4.5 tab sees, followed by enough graded answers there to reach `n >= ln` (one answer after a v4.5 import, which sets `ln` to 0), brings the mirrored HIP qids back at the next v4.5 merge; pinned as a known limit in `engine_regress` ("v4.5 R3 known limit"). A writer whose marker names hip needs the per-qid `c:1` proof below. `restoreMissing` (at once on the storage event) handles cpp / cuda only; the listener collects, over the settle window, the tracks each adopted writer did not know and passes them to the settle merge. cpp / cuda keep these rules unchanged: a stored `completed` without the track key (v4.2, or a corrupt / rejected state) gets every mirrored qid back, at once on the storage event. With the key present (a v4.3.0+ writer, possibly stale) a mirrored qid comes back only if `ghost.learn.v1` exists, its `n >= ln` and it holds the qid with `c:1` (judged before any mirrored item is put back, after a 150 ms settle on the storage event); otherwise the key stands and the mirror follows it, keeping only the ledger items stored now. Not protected from a stale v4.3.0 writer: completions with no `c:1` in the ledger (imported progress); likewise imported HIP progress is not protected from a stale v4.4 / v4.3 / v4.2 / v4.1 save that lands before the next ledger write (the import cleared the ledger, so the lineage fails). Written through `PromoStore`; read from `localStorage` first (memory copy only when the read throws); validated and size-capped; a later release's tracks are carried unchanged | cleared | replaced with the imported progress, ledger part emptied (a legacy code keeps this device's completions in the tracks it does not cover: a 47-character v4.2 code keeps cpp / cuda / hip, a 64-character v4.3 / v4.4 code keeps hip) |
| `ghost.book.v1`, `ghost.gloss.v1` | v5.0 book reader: place, pages read, checkpoints and bookmarks per track; words looked up (`BookHost.update`, docs/v5/READER.md 8.2). 65,536 characters each, cleared by reset, kept by import |
| `ghost.beg.v1` | v5.0 Absolute Beginner progress per track: items done, pages read, misses, exams (`BegLog`; shape and caps in docs/v5/ENGINEERING.md 8.1). Every read is validated and frozen, every write reads storage first and only adds. `begState` / `begCleared` / `coreOpen` are the only rules built on it | cleared | replaced by a GT2 code or a JSON file with `beginner`; kept by anything else |
| `ghost.exam.v1` | v5.0 the running or paused test-out exam, one per browser (`ExamRun`) | cleared | cleared |
| `ghost.booted` (sessionStorage) | boot animation already shown this tab | — | — |

**Export and share:**
- `export` prints `ghostTerminal.state` as JSON, plus `beginner` when there is Absolute Beginner progress (GT2 below); nothing else.
- `share` prints a **GT1 share code** (`ShareCode`): `"GT1-"` + base64url of version, active track, a 16-bit question-set tag (CRC-32 of the ordered ids), the question count, a bitset of all 350 completions in `TRACKS × TIER_ORDER × pool` order, and a CRC-32 (54 bytes, 72 characters after `GT1-`; the length is `6 + ceil(n/8) + 4` bytes, so it follows the bank while it is partial).
- **GT2** (v5.0): a device with Absolute Beginner progress shares 90 characters after `GT2-`: the GT1 bytes, then a set tag, a count and 77 bits (10 items and "exam passed" per track). Without such progress the code is GT1, byte for byte as before. `export` adds `beginner: {v:1, t:{track:{d, p}}}` in the same case; v4.5 and earlier ignore the field and refuse a GT2 code by its version.
- Legacy decode (D18, v4.5 C1-C3): the body length picks the candidate tables (`TRACKS`, then `LEGACY_6` (the six v4.3 / v4.4 tracks, 300 questions, 64 characters), then `LEGACY_4` (v4.2, 200 questions, 47 characters)); the header's count and set tag pick one of them (a partial HIP bank can give the current table the same length as a legacy one). The first 300 ids (`LEGACY_6` order) must never be renamed or reordered. A legacy import replaces only the tracks that code covers and keeps this device's other completions, and prints "Imported a <v4.2 | v4.3/v4.4> code: … replaced; … progress on this device kept." `importCode` returns `{legacy, tracks}` and `importAny` `{kind: 'code' | 'json', legacy, tracks}` (`legacy` is `false`, `'v4.2'` or `'v4.3'`). The encoder only writes the current form. It copies the code to the clipboard when the command is typed or picked in the palette.
- The CRC is a checksum against typos, not a signature: a code proves nothing.
- `import` accepts a code or JSON (`GameState.importAny`). A code is untrusted input: it is length-capped, alphabet-checked, then its length, CRC, version, count, set tag, track and canonical form are validated (the active-track byte must name a track with questions in the chosen table, and `encode` writes no active track for a track with none, so an empty HIP bank never yields active `hip`). Error messages never echo the input; a wrong count on a legacy-length code names both sizes ("a v4.3 code holds 300 (this page has 350)").
- A code import replaces completions and the active track, empties the activity log and keeps the session counts. Everything else follows the table above.
- Review grades never touch completion or the promotion record. Each grade makes exactly one `#sr-live` message, and achievements and promotions ride in it.

### Commands added in v4.2

All of them are in `help`, in the Ctrl+K palette (`GhostPanels.paletteItems`) and in Tab completion (`COMMANDS_IDLE`).

- **Learning:** `review`, `topics [track]`, `achievements`.
- **Practice:** `sprint [track]`, `sprint board`, `daily [track]`, `scratch [track]`, `debrief`. `skip` exists only during a sprint.
- **Data:** `share`.

**In a track,** words become meta-commands only through `_tryMetaCommand`:
- Exact words, with known track names (or `board`) as the only arguments.
- `share`, `export`, `import` and `reset` stay GHOST>-only. The in-track palette runs them as `exit` + command.
- Any new word must be added to the answer-key check in `tests/engine_regress.mjs`, so that no answer key becomes a command.

**`reveal` (v4.3, spec §4).** In a Rust, C++, CUDA or HIP question, after 3 graded incorrect submits on that question in this visit (`_missPos`, session only, keyed like `_hintPos`, cleared on exit / reset / import / each review round; blank submits do not count), `reveal` prints `assertion.structure` verbatim (`writeWrapped(…, { code: true })`: `wrapAnsiLine` hands a code line to `wrapCodeLine`, which breaks only at spaces outside literals) plus `reveal_why` (fallback `hints[1]`), terminal only with one `announce()`. It records a full hint (`LearnLog.hint(qid, 3)`, `PromoLog.hint`) with no new storage, never fills the buffer, and is refused in a sprint. The REVEAL button and the palette entry show only while it is available; help and Tab (`COMMANDS_IDLE`) list it. `tests/answer_leak.mjs` grades `reveal_why` like a hint and checks that each structure passes its own question and no other in its track.

### Commands added in v4.4.0

`stats` (per track and tier: first-try rate, hint dependence, tries per clear, most-missed items, review backlog and pass rate, sprint best, daily, last practice; plus time on task and 7 / 30-day accuracy from `ghost.stats.v1`; one `announce()`; built for 41 columns) and `stats export [json|csv]` (help row `stats export`; a Blob and a temporary `<a download>`, no network; CSV cells neutralise a leading `= + - @` tab or CR, then RFC 4180 quoting). Figures come from `Stats.summary(state)`; nothing is rendered as HTML. In a track, `stats`, `stats export`, `stats export json` and `stats export csv` are meta-commands; any other `stats …` text goes to the grader. During a running sprint `stats` prints one line instead (the table would scroll the question away); `stats export` still works. Grades reach `Stats.grade` from one line after `recordAttempt` in `_gradeInput`; `Stats.sprint` from `_sprintClose`, `Stats.reearn` from `_learnGrade` (same ctx as `Achievements.evaluate`); the input, `visibilitychange`, `pagehide` and `storage` listeners sit after `window.__ghost`.

### UI hooks

`app._fx(name, …)` calls `GhostFX[name]` inside try/catch, so presentation can never break grading. The hooks:

- `gradeStart` / `gradeEnd`
- `onGraded` (`{ok, track, qid, tierBefore, review?}`)
- `questionShown`
- `sqlResult`
- `openSettings`
- `statsReset`
- `learnChanged`
- `achievements`
- `practiceChanged`
- `report` / `reportHide`

Motion goes through `GhostMotion` (`html[data-motion=full|reduced|off]`): every tween snaps to its end state on a timer. `off` means no animation, `reduced` means fades only.

## Conventions

### Authoring

- Voice is direct, no padding. Explain "why" after "what."
- Each tier's last example previews the next tier.
- Examples never duplicate the graded questions — submitting an exact-match example answer should NOT pass.
- Cheatsheets are whole-language references, not per-tier.
- ML-adjacent framing welcome (e.g., "training loop intuition") but no question may *require* ML knowledge.

### Versioning

Loose SemVer, with patch-style letters (`v3.8a`, `v3.8b`) only when a milestone splits across releases that must ship together. **A version bump touches seven places** (D30 listed six; the bundle comment had always been bumped by hand, so it is on the list now):

1. Footer line in `src/index.template.html`
2. `CONTENT BUNDLE (vX.Y.Z)` comment in `src/index.template.html` (above the `{{CONTENT_BUNDLE_JSON}}` token)
3. Mobile boot banner (`TerminalApp.boot()` in template)
4. Desktop boot banner (same area)
5. README badge
6. New `CHANGELOG.md` entry (with the build md5s)
7. `CACHE` in `sw.js` (`ghost-training-vX.Y.Z`)

**Rollback rule.** A bad release is rolled back by reverting on `main` and shipping vX.Y.Z+1 with a **new** `sw.js` `CACHE` name. Never re-deploy an old `CACHE` name. The service worker calls `skipWaiting` and `clients.claim`, so every open tab picks up whatever ships; a new name makes the fix a fresh install whose `activate` deletes every other cache, including the bad release's cache-first vendor files (they are not content-hashed).

### CHANGELOG and PROMPTS

- `CHANGELOG.md` is the source of truth for "what exists in this codebase." One entry per version, with build-artifact md5 + per-track bundle md5 audit. Read it before assuming what a feature does — it captures rationales that aren't in the code.
- `PROMPTS.md` is the multi-version work plan with per-version kickoff prompts and handoff notes. Treat it as project context, not as instructions for the current session.

### Things to avoid

- Don't author or accept legacy `[tag]` syntax — `build.py` will block the build.
- Don't add the SQL `cheatsheet.html` to the repo; HTML is regenerated from the markdown source by every build.
- Don't introduce build dependencies (no node_modules, no bundler, no transpiler). The site is built by one Python script. CI may install Playwright; that is not a build dependency.
- xterm is vendored: `@xterm/xterm` 6.0.0 + `@xterm/addon-fit` 0.11.0 (UMD `lib/*.js`, plain `<script>` tags; bump them together, fit 0.10 does not work with xterm 6). The page patches two 6.0.0 gaps only when `.xterm-scrollable-element` exists: `scrollSensitivity: 2` (wheel parity with 5.5) and a `touchmove` scroller (touch scrolling is broken upstream until 7.0, xterm.js #5489). Do not set `reflowCursorLine: true` (5.5 left the input line alone on resize; the redraw anchor assumes that). `tests/engine_regress.mjs` checks Alt/Ctrl+Arrow, wheel and touch scrolling. After changing any file under `vendor/`, change `sw.js` too (its "Vendored:" line): vendor files are not content-hashed and the service worker serves them cache-first. Then run `python3 build.py --update-vendor-manifest`, or `--check` fails on the changed hash.
- Pyodide stays on jsDelivr (`PYODIDE_VERSION`, `PYODIDE_SRI`). sql.js is vendored. If you bump Pyodide, recompute **all five** sha384 hashes in `PYODIDE_SRI` (`pyodide.mjs`, `pyodide.asm.mjs`, `pyodide.asm.wasm`, `python_stdlib.zip`, `pyodide-lock.json`; see `vendor/SOURCES.md`) and re-run `tests/answer_keys.mjs` and `tests/engine_regress.mjs`. The CSP's pinned jsDelivr path is substituted from `PYODIDE_VERSION` by `build.py`. Keep `pyodide-worker.js` free of static `import`/`export` so a browser that ignores `type:'module'` still parses it and falls back. Do not add `blob:` to `script-src`: the worker gets its policy from its own response, not the page's meta tag.
- Don't add inline event handlers (`onclick=` …) or a second inline `<script>`: the CSP allows only the hashed inline script, and `build.py --check` lints for both.
- Don't hand-edit the built `index.html`: its CSP hash would no longer match and the browser blocks the script. Rebuild instead.
- When changing `SANDBOX_DELETIONS`, change both `src/js-worker.js` AND `JS_SANDBOX_DELETIONS` in `build.py`.
- Don't paste the grade helpers or the JS worker source into the template or `pyodide-worker.js` by hand; edit `src/grade-helpers.js` / `src/js-worker.js` and rebuild.
- `theme-boot.js` and `GhostSettings` validate `ghost.theme` / `ghost.motion` / `ghost.glow` the same way; change both together.
- Don't render hint text, imported data or share-code text with `innerHTML`.

### Verification discipline

When making claims about work done — file edits, test runs, builds — the corresponding tool calls must produce real artifacts visible to the user. Don't summarize "all green" without showing the underlying output. Don't claim scaffolding exists without viewing it first. Files do not vanish between turns in a single session.

This convention exists because v4.0's first attempt fabricated a full `RustEngine` + 10 questions + passing harness, none of which existed on disk. The lesson: detailed, confident reports without supporting tool-call evidence should be treated as fabricated until verified.

### v4.0 is shipped

The Rust track, the pattern-match grader, and the QA harness are in the tree. `PROMPTS.md` records how that work was staged. The C++ / CUDA tracks (v4.3) did not reuse RustEngine's code (D4) but follow its approach: one canonical form for answer and key, exact tolerance rules, qa cases, a compile gate. New pattern-track work should extend `CppEngine` and its tests the same way.
