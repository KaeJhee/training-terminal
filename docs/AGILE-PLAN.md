# Ghost Training Terminal: agile plan after v4.3.0

Prepared 2026-12-14. Baseline: `main` = `b5ac423` (v4.3.0 + six-track `og.png`), live at https://kaejhee.github.io/training-terminal/.

> **Status (2026-12-14):**
> - All §2 recommendations were signed off by the owner ("go with your recommendations, start sprint 1").
> - Sprint 1 (v4.3.1) is in progress on `feature/v4.3.1`.
> - Two adversarial reviewers checked this plan (facts against the repo; plan quality) and their 16 findings are folded in. Change log at the end.

---

## 1. Product goal and how we work

**Goal for this cycle:**
- Make what we already have more reliable and fairer.
- Give learners a view of their own progress.
- Then add the two features with the most learning value:
  - an AMD HIP track;
  - real C++ compiler feedback.
- Do the cheap, safe work first. Settle the risky work with small timed experiments before committing to it.

### How Scrum maps onto an agent-built project

| Scrum piece | What it is here |
|---|---|
| **Product owner** | You. You sign off scope and the decisions in §2, nothing else. |
| **Scrum master / dev team** | Me, plus agent lanes I run in parallel, each in its own clone. Most work lands in one 24k-line file, `src/index.template.html`, so lanes may share it but own disjoint regions (named per lane). They merge in a stated order, with a rebuild and the full suite after each merge. |
| **Sprint** | One shippable release (v4.3.1, v4.4.0, …). A sprint ends when the release is live and verified, not at a fixed date. |
| **Sprint planning** | A short spec per sprint: stories, acceptance criteria, lane split. For a large sprint (the HIP track) it is a decision log like `docs/CPP-CUDA-SPEC.md`. |
| **Daily stand-up** | A checkpoint after each lane: what landed, CI status, blockers. I verify each lane's claims myself before merging; agent reports are not proof. |
| **Sprint review** | A live-site browser check of the shipped release, plus the CHANGELOG entry. |
| **Retrospective** | Handoff notes in `PROMPTS.md`: what shipped, deviations, what to do differently. |
| **Backlog refinement** | After each sprint, re-rank §4 with what was learned. |
| **Spike** | A time-boxed experiment with a written go/no-go. Sprint 0 has already been run (§3). |

### Definition of Ready (a story can start when)
- It has acceptance criteria that name the test or check that proves it.
- Its files are known, and so is its region of `src/index.template.html` if it touches the template. The merge order is set.
- Any product decision it depends on is signed off.

### Definition of Done (the release gate; every sprint)
1. `python3 build.py --check` is lint clean, and `--selftest-tags` passes.
2. All suites are green: `qa_harness`, `pattern_qa`, `answer_leak`, `answer_keys`, `engine_regress` and (from v4.3.1) the red-team runner, plus the compile gates for any touched track.
3. A version bump touches all seven places:
   - footer
   - `CONTENT BUNDLE (vX.Y.Z)` comment
   - both boot banners
   - README badge
   - CHANGELOG with md5s
   - `sw.js` `CACHE`

   D30 lists six; the bundle comment has been bumped by hand every release and E1-7 adds it to `CLAUDE.md`.
4. Every CI job is green on the branch and on `main`, and the Pages deploy succeeded.
5. A live browser check finds the new version, no page errors, and the sprint's headline behaviour working.
6. Docs are updated: `CLAUDE.md` (state, commands, any new `ghost.*` key with its reset and import rules), `PROMPTS.md` handoff, README if user-facing.
7. **Never regress:** 0 false accepts on the red-team sets (`tests/redteam.mjs`, committed in E1-8); `STATE_VERSION` stays 4; `TRACKS` is append-only; no build dependencies; one hashed inline script.
8. **Rollback rule:** a bad release is rolled back by reverting on `main` and shipping vX.Y.Z+1 with a **new** `CACHE` name, never by re-deploying an old `CACHE` name. The service worker calls `skipWaiting` and `clients.claim`, so every open tab picks up whatever ships.
9. **Spikes never block a release:** tracer bullets run on their own `spike/*` branches, which never merge into a release branch or `main`. Their results go into `PROMPTS.md`.

### Working agreements that keep it efficient
- **WIP limit:** at most 4 parallel lanes per sprint, split by files.
- **Integration order:** one integration branch per sprint (`feature/vX.Y`). Lanes merge into it only after I re-run their checks.
- **Spikes first:** the two tracer bullets in Sprint 1 decide Sprints 3 and 4 before any work is invested in them.
- **Ship small:** a sprint that runs long is split, never forced. v4.3's rule was "ship C++ first if CUDA stalls".

---

## 2. Decisions that need your sign-off

| # | Decision | Recommendation | Why |
|---|---|---|---|
| **D-A** | Which epics are in | **E1 Hardening, E2 Stats, E3 Fairer grading now; E4 HIP and E5 C++ compile only if their tracer bullet passes. Signed off.** | E1–E3 are low risk and quick. E4 and E5 depend on facts that a 3-point experiment settles. |
| **D-B** | Telemetry | **Local-only `stats` command.** No remote analytics. **Signed off.** | Remote analytics needs a CSP change, a third-party service or backend, a privacy policy and possibly consent banners (legal review). Nothing needs it today. |
| **D-C** | HIP track shape | **A full 50-question graded track.** It opens after CUDA Intermediate, is compile-gated against ROCm 10.0 on `gfx942` (CDNA, wave64), and has no WMMA. **Signed off.** | Every question must compile, as in v4.3, and Compiler Explorer has a matching ROCm 10.0 compiler for the local gate. HIP is taught as porting from CUDA, so CUDA is the natural prerequisite. Fallback if CI cannot install ROCm: a lessons-only "Porting to HIP" appendix in the CUDA track (3 points). |
| **D-D** | Real execution | **C++ only, in the page, opt-in download of about 23 MB.** Pattern grading stays the only grader. Run shows real clang diagnostics, and `scratch cpp` compiles and runs. Rust and CUDA stay pattern-only. **No remote compile services. Signed off.** | No realistic in-browser Rust compiler exists. CUDA cannot run in a browser. Remote APIs would send learner code and IPs to third parties. The C++ toolchain (YoWASP clang 22) is unofficial and depends on browser performance, so it is gated on a timed prototype. |

**Smaller calls I will make unless you object:**
- **Command name:** `stats`, with Tab listing both `stats` and `status`.
- **New `ghost.stats.v1` key:** cleared on `reset` and on `import`, like the learning and promotion logs it sits beside, because it describes graded history.
- **SQL schema panel:** hidden outside the SQL track.
- **Policy rejects:** the 11 kept on purpose stay rejected, for example `warpSize` treated as 32.
- **Stale tabs:** no forced reload from the service worker. Instead, a "new version, reload" prompt and a progress mirror key (E1-9).
- **HIP achievements:**
  - `full_clear` keeps its id; its rule is pinned to the six original tracks and it is relabelled "All 300 (six)".
  - A new "All 350" uses a new id and a new seen key `all:full7`.
  - New `hip_unlocked` and `hip_closed`.
  - The track id is `hip`, label "HIP".

---

## 3. Sprint 0: spike results (done 2026-12-14)

Three research agents worked read-only from primary sources. I re-checked the key repo claims myself:
- `build.py` still says "Add [/] to balance";
- C++ and CUDA lessons have 0 `<<qid:…>>` links;
- the JS cross-references are already under the right headings;
- no `controllerchange` listener exists;
- Compiler Explorer lists `hipclang-rocm-100000`.

| Candidate | Verdict | Key facts |
|---|---|---|
| **Local `stats`** | GO | Most numbers can come from existing logs: LearnLog, PromoLog, SprintLog, DailyLog, achievements. Time on task and trends need one new key, `ghost.stats.v1`, holding 90 days and under 15 KB. |
| **Remote analytics** | NO-GO for now | Needs a CSP `connect-src` and `script-src` change, a vendor or backend, a privacy policy and an opt-out. Offline sessions are never counted. |
| **HIP track** | CONDITIONAL-GO | Latest is ROCm 10.2 (2026-11-18). Compiler Explorer has ROCm 10.0 HIP-Clang. Ubuntu 24.04 apt has 10.0–10.2, about 344 MB download and about 3.1 GB installed (not yet run on a runner). `HipEngine extends CudaEngine` needs about 85 CUDA-named literals made overridable first. Real porting lessons: 64-bit `*_sync` masks, `warpSize` 64/32 and not `constexpr`, `[[nodiscard]] hipError_t`, `hipLaunchKernelGGL`. |
| **C++ real compile (in page)** | CONDITIONAL-GO | YoWASP clang 22.1.6 on jsDelivr is about 22.6 MB compressed, with libc++ for wasm32-wasip1. It can be SRI-pinned like Pyodide (needs a loader rewrite, unproven). Latency, memory, Safari and phone behaviour are unmeasured. No key, alternative or qa case uses `throw`; `cpp_exp_04` (noexcept move) and `cpp_exp_06` (mutex) are the exception-adjacent items to check under clang/libc++. No question has a `main()`, so the value is diagnostics on Run plus a C++ scratch pad. |
| **Rust real execution** | NO-GO | Only "extremely experimental" Miri-in-wasm exists, with no crates or I/O. A full rustc needs SharedArrayBuffer and COOP/COEP, which Pages cannot send. |
| **CUDA execution** | NO-GO | Not possible in a browser. |
| **Remote execution (any)** | NO-GO | Third-party data handling: Compiler Explorer keeps logs, and analytics keeps hashed source up to a year. No SLA, breaks offline. This goes beyond the spec's risk 6, which allows Compiler Explorer for local runs only with public snippets. |

**Debt audit:**

| Item | Status |
|---|---|
| JS cross-references | Already fixed (7f9710c moved `js_int_09`, f46b993 fixed `js_mas_07`). `PROMPTS.md` is stale. |
| Rust qid links | Already fixed: 8 links (7 ids); `tier-experienced` has none. New gap: C++ and CUDA lessons have none. |
| Resize-reflow re-anchoring | Fixed in v4.0.4. |
| Rust alternatives library groups | `STRING_TYPE` and `ITER_COLLECT` were replaced in v4.0.6 (3c73e43); `RUST_ALTERNATIVES_LIBRARY` now holds `FILTER_DEREF`, `MAP_DEREF` and `NUMERIC_LITERAL_SUFFIXES`. `docs/v4.0-authoring-notes.md` still describes the old groups. |
| Stray-marker scan | **Open.** Three malformed markers render silently, and two build errors (EOF, and an open tag at a header line) still name legacy `[/]` syntax. |
| SQL schema panel | **Open bug.** Visible in every track; clicking a table inserts SQL names into a C++ answer. |
| Stale v4.2 tab | **Open.** It also erases C++/CUDA learning-ledger entries, not just completions. |
| Screenshot and `og.png` scripts | **Open.** Only in a temp folder. Six of the seven screenshots are not linked from the README (`mobile.png` included). |
| Vendored files | **Open.** No integrity check. The fonts have no recorded hashes, and `fonts.css` is CRLF in this Windows checkout. |
| SQL `exp_03` / `mas_01` | **Open.** The intended technique is not enforced. |
| **49 false rejects** | Confirmed 31 C++ / 18 CUDA, 0 false accepts. About 32 fixable with data only (init classes and compile-gated `structure_alts`); about 6 need exact new rules; 11 stay rejected as policy. **The red-team sets themselves are not in the repo**, so E1-8 commits them. |

**CI today:** 5m27s wall time; the critical path is the `test` job (5m23s). Source: run 49309589850 on `b5ac423`.

---

## 4. Product backlog

Points are Fibonacci and relative. **Starting velocity is an estimate, not a measurement:** the spike agents sized the HIP track at about 46 points / 6–7 agent sessions and C++ compile at about 24 points / 3–4 sessions. That works out to **roughly 7 points per session**. Sprint 1's actual velocity replaces this estimate.

Priority is MoSCoW: **M**ust, **S**hould, **C**ould, **W**on't (this cycle).

### E1: Hardening (Sprint 1, release v4.3.1)

| ID | Story | Acceptance criteria (proof) | Pts | Pri |
|---|---|---|---|---|
| E1-1 | As a learner in a non-SQL track, I don't see the SQL schema, and clicking it can't put SQL into my answer. | The schema section and the mobile Schema tab are hidden outside `sql` (and SQL scratch). `insertAtCaret` refuses outside SQL. A new `engine_regress` check: start cpp, the schema is not visible, and clicking does nothing; start sql, it is visible and works. | 2 | M |
| E1-2 | As an author, a malformed colour tag fails the build instead of shipping. | `build.py` flags **malformed tag shapes** in rendered prose, not every `<<` / `>>`:<br>• `<<name` with no `>>`<br>• `<name>>`<br>• `<<qid:` with no `>>`<br>• `<</name` with no `>>`<br>The three probe cases (`<amber>>x`, `<<qid:js_int_09>`, `<<amber x`) error. Existing legitimate prose still passes as must-pass probes, for example C++ `operator<<` / `cout << x` and SQL `<<bold>>->><</bold>>`. Both legacy error messages (the EOF one and the open-tag-at-header one) name `<</tag>>`. The probes go into `--selftest-tags`, and all six tracks build clean. | 2 | M |
| E1-3 | As the maintainer, I can regenerate `og.png` and the README screenshots from the repo. | `tools/og_shot.mjs` and `tools/readme_shot.mjs` are committed (dev-only, `PLAYWRIGHT_MODULE` like the tests). The README gets a "Regenerating images" note. README links `first-screen.png` and `mobile.png`; the other five unlinked screenshots are deleted. | 2 | S |
| E1-4 | As a learner reading C++ / CUDA (and Rust Experienced) lessons, I can jump to the related question. | At least one `<<qid:…>>` link per C++ / CUDA tier file and in Rust `tier-experienced.md`. `build.py` validates the ids. `answer_leak` still passes. | 2 | S |
| E1-5 | As a learner with a tab open when a release ships, I'm told to reload. | A `controllerchange` listener shows a "New version: reload" banner (keyboard-reachable, announced, no auto-reload). A `storage` listener notices another tab writing `ghostTerminal.state` and reloads state from storage, then applies the E1-9 mirror merge, so a stale writer cannot silently erase work in this tab. `engine_regress` covers both events, including a stale-shaped writer. | 2 | M |
| E1-6 | As the maintainer, a tampered vendored file fails the build. | Every file under `vendor/` (fonts included) has a sha384 in a machine-readable manifest `vendor/MANIFEST.json`, referenced from `SOURCES.md`. Hashes are over the git blob form (LF-normalised text), so Windows and OneDrive checkouts pass. `build.py --check` verifies them. A one-byte change to any vendor file fails `--check`. | 2 | S |
| E1-7 | Docs match the code. | **`PROMPTS.md`:**<br>• the stale JS cross-reference and Rust qid items are marked resolved;<br>• the version index row for v4.0 is marked shipped;<br>• the v4.3 handoff gains a "Next: see AGILE-PLAN.md" pointer, and the "POST-v4.1 CANDIDATE WORK" list is marked superseded.<br>**`docs/v4.0-authoring-notes.md`:** gets a note that the alternatives-library groups changed in v4.0.6.<br>**`CLAUDE.md`:**<br>• Versioning lists seven sites, adding the `CONTENT BUNDLE` comment;<br>• the rollback rule is added;<br>• the new commands are listed (`tests/redteam.mjs`, `tools/*`). | 1 | S |
| E1-8 | As the maintainer, the red-team evidence is reproducible. | Add these files:<br>• `tests/redteam_cpp.json` (675 cases)<br>• `tests/redteam_cuda.json` (628 cases)<br>• `tests/redteam.mjs`, which grades every case through `template_extract` and prints false accepts and false rejects<br>`tests/redteam.mjs` fails on any false accept, or on any false reject not in its committed baseline list (today's 31 + 18 ids). It is wired into the CI `test` job. A prerequisite for E3-1, E3-2 and E4-1. | 2 | M |
| E1-9 | As a learner, a stale tab running an older release can't silently erase my newer-track progress. | Mirror key `ghost.progress.mirror.v1` (via `PromoStore`, validated) holds every track's completed ids and its LearnLog entries for tracks the oldest live release may not know. Today that is cpp and cuda; the mirror is generic, so it also covers HIP later. On load and on `storage` events, if `ghostTerminal.state` lacks mirrored completions, they are merged back. **Rules:**<br>• `reset` clears the mirror;<br>• `import` replaces it with the imported progress, so it never re-adds a qid an import removed.<br>The `CLAUDE.md` key table is updated. `engine_regress`: a v4.2-shaped state written over a v4.3.1 one is restored; after import or reset nothing comes back. | 3 | M |

**E1 total:** 18 points.

### E0: Tracer bullets (Sprint 1, parallel lanes on `spike/*` branches, never merged)

| ID | Story | Go / no-go | Pts |
|---|---|---|---|
| T-HIP | On branch `spike/hip`, a throwaway CI job on ubuntu-24.04 installs ROCm 10.0 (`amdrocm-llvm10.0` + `amdrocm-runtime-dev10.0`, or a `dpkg -x` subset). It compiles 5 seed kernels with `--offload-arch=gfx942 -std=c++17 -fsyntax-only`, including a 64-bit-mask `__shfl_down_sync` and a `hipLaunchKernelGGL`. The same 5 compile on Compiler Explorer `hipclang-rocm-100000`. | **GO** if green, install plus compile ≤ 10 min, and disk fits. Record wall time and disk use. **NO-GO** means the lessons-only HIP appendix (3 points) replaces E4. | 3 |
| T-CLANG | A throwaway page served locally loads YoWASP clang from jsDelivr through an SRI-checked worker. **Sub-gate 1 (fail fast):** the SRI loader works in Chromium; otherwise stop. Then it runs `-fsyntax-only` on 10 C++ keys, and compiles and runs one `main()` under a WASI shim. Timed with Playwright on Chromium, Firefox and WebKit, plus Chromium with mobile emulation (4× CPU throttle) as the phone proxy. A real-phone check is optional and the owner's to run (a one-page script is provided). | **GO** if: cold load ≤ 30 s at 50 Mbit/s; warm check ≤ 3 s on desktop and ≤ 8 s on the phone proxy; no out-of-memory; the SRI loader works; the 10 keys agree with g++. Otherwise E5 is dropped and recorded in `PROMPTS.md`. | 5 |

**Tracer results (2026-12-14):**

- **T-HIP: GO.** [Run 49323546197](https://github.com/KaeJhee/training-terminal/actions/runs/49323546197) passed on `spike/hip`:
  - ROCm 10.0.0-4 from AMD's `stable` apt repo (deb822 source, `amdrocm.gpg` key).
  - Download about 386 MiB, installed about 3.3 GB (2 GB of it `amdrocm-llvm-dev10.0`); disk was fine.
  - Timed path 100 s; whole job 121 s.
  - `amdclang++ -x hip --offload-arch=gfx942 -std=c++17 -fsyntax-only --rocm-path=/opt/rocm/core-10.0` compiled all 5 seed kernels.
  - The 32-bit-mask kernel failed with "The mask must be a 64-bit integer".
  - Compiler Explorer `hipclang-rocm-100000` is the same compiler commit (clang 23.0.0git 8f497e0) and gave the same results.
- **T-CLANG: NO-GO as written.** E5 is shelved.
  - **Chromium passes everything:**
    - cold 5.7 s at 50 Mbit/s;
    - warm about 0.7 s per check;
    - phone proxy at most 6.1 s;
    - the SRI loader works in all three engines.
  - **Firefox 141 misses:** warm check 4.2–8.6 s, over the 3 s limit.
  - **Playwright WebKit on Windows misses:** it crashed after about 14 compiles (14–19 GB).
  - **What any revival must solve:**
    - The download is 22.4 MB brotli (104 MB raw).
    - The wasm32 target can't compile `<immintrin.h>`, so `cpp_mas_08` (AVX) can never compile.
    - The scratch pad must link with `-fno-exceptions`, because libc++abi has no exception support.
    - The licence is ISC on npm but Apache-2.0 in the README.
  - **Revival options for the owner:**
    - a Chromium-only feature flag;
    - or a re-measure on stock Firefox and real Safari/iOS.

### E2: Learner stats, local only (Sprint 2)

| ID | Story | Acceptance criteria | Pts | Pri |
|---|---|---|---|---|
| E2-1 | As a learner, `stats` shows the cross-track picture `topics` / `debrief` / `rank` don't. | Per track and tier: first-try rate, hint dependence, attempts to clear, most-missed items, review backlog and pass rate, daily streak, sprint bests, last practice. Built only from existing stores. In `help`, the palette, Tab completion (`stat` lists both) and the meta-command answer-key check. Terminal output plus one `announce()`. | 3 | M |
| E2-2 | As a learner, I see my time on task and accuracy trend. | New `ghost.stats.v1` holding `{v:1, days:{date:{track:{a,ok,ms}}}}`: newest 90 days, active-time capped per gap, paused while hidden. Read and written through `PromoStore` with validation. Reset and import both clear it; `engine_regress` checks that after an import no `stats` figure comes from the pre-import history. The `CLAUDE.md` key table is updated. `engine_regress` covers corrupt values, the cap and reset/import. | 5 | S |
| E2-3 | As a learner, I can export my stats. | `stats export` downloads JSON (and CSV) through a Blob, with no network. Output escapes text and never uses `innerHTML`. | 2 | C |

**E2 total:** 10 points.

### E3: Fairer C++ / CUDA grading (Sprint 2, parallel lane)

| ID | Story | Acceptance criteria | Pts | Pri |
|---|---|---|---|---|
| E3-1 | As a learner, correct answers in common alternative forms are accepted. | About 32 red-team false rejects fixed with per-question `init` classes and `structure_alts` only. Each alternative passes the g++ / nvcc gates, `pattern_qa` (fuzz injectivity, feedback leak 0) and `answer_leak`. `tests/redteam.mjs`: 0 false accepts, and every flipped case id is removed from the baseline list. | 5 | M |
| E3-2 | Same, for shapes that need an exact rule. | Up to 6 new exact rules, each with a written equivalence proof, qa cases and corpus entries: `is_same_v` symmetry, `!c ? a : b`, a learner-added `noexcept` on a destructor, the literal-suffix rule in C++, `fill_fragment(…, 0)`, if-constexpr else-after-return. Each rule's criteria name the red-team ids it flips. No existing qa result changes. | 3 | S |
| E3-3 | *(moved to Sprint 1 as E1-9)* | | 0 | |
| E3-4 | SQL `exp_03` / `mas_01` enforce the technique they teach. | Optional `required` pattern, with qa accept and reject cases. | 1 | C |
| E3-5 | *(new after Sprint 2)* `cuda_int_01.a9` accepted through a constant-folding rule. | A written equivalence proof, qa accept plus near-miss rejects, red-team id removed from the baseline, 0 false accepts. | 2 | C |

**Sprint 2 total (E2 + E3):** about 19 points, released as **v4.4.0**.

**Sprint 2 template regions and merge order:**
1. Stats: new `Stats` module near `SprintLog`, plus command wiring.
2. Exact rules in `CppEngine` / `CudaEngine` (E3-2).
3. Bank JSON edits (E3-1, E3-4).

Rebuild and run the full suite after each merge.

### E4: HIP track (Sprint 3; only if T-HIP passes and D-C is signed off)

| ID | Story | Pts |
|---|---|---|
| E4-1 | Refactor `CudaEngine` into overridable statics: API prefix, alloc/copy tables, check macros, default args. **Zero diff** in CUDA `pattern_qa`, corpus, gate output and red-team re-grade. | 5 |
| E4-2 | `HipEngine extends CudaEngine`: `hipLaunchKernelGGL` ≡ `<<<…>>>`, `HIP_SYMBOL(x)` ≡ `x`, 64-bit mask detector, `warpSize` default width, narrowing hard error, `hipError_t` capture, `HIP_CHECK`. | 8 |
| E4-3 | Plumbing:<br>• `TRACKS += 'hip'`;<br>• `TRACK_META.hip` with `requires` CUDA Intermediate;<br>• a `LEGACY_6` share-code table (72-character body; real 47- and 64-character codes still decode);<br>• totals 350.<br>**Migration:**<br>• `full_clear` is pinned to the six original tracks;<br>• the seven-track capstone is gated on a new `all:full7` seen key, with a test that a device holding `all:full` still gets the ceremony;<br>• `PROMO_SEEN_RE` adds `hip:unlocked`;<br>• the E1-9 mirror covers `hip`, tested by a v4.4-shaped page writing over a v4.5 ledger.<br>Start bar, map and mobile pass at 768 px and 900 px in `engine_regress`. | 8 |
| E4-4 | Question bank: 50 questions with ctx, qa, hints and tags. At least 25 HIP-specific (porting, wave64/32, masks, LDS, hipify, error handling); none a near-copy of a CUDA key. | 13 |
| E4-5 | Lessons: a cheatsheet plus 5 tier files, with a CUDA → HIP porting table and qid links. | 5 |
| E4-6 | Tests and CI: `cpp_compile_gate.py --track hip` (CI apt ROCm 10.0 plus the local Compiler Explorer gate), `pattern_qa`, `answer_leak`, `template_extract` slice, and a `hip` CI job. | 5 |
| E4-7 | Release v4.5.0: six version sites, README, `og.png` regenerated with E1-3's script, CHANGELOG, spec `docs/HIP-SPEC.md`. | 2 |

**E4 total:** about 46 points, released as **v4.5.0**. It runs in three phases like v4.3:
1. Engine and plumbing.
2. Content: bank and lessons, in parallel lanes.
3. Gates, review and release.

### E5: Real C++ compiler feedback (Sprint 4; only if T-CLANG passes and D-D is signed off)

| ID | Story | Pts |
|---|---|---|
| E5-1 | `clang-worker.js`:<br>• a module worker;<br>• an SRI-pinned YoWASP loader that refuses any byte-altered or unlisted file (tested); this is the real control, because a worker's fetches are not governed by the page's meta CSP;<br>• terminate on timeout and Ctrl+C;<br>• registered in `VERSIONED_WORKERS`, `ASSET_V` and `sw.js` (runtime cache-first, never precached).<br>The page CSP is changed only if the page itself fetches. | 5 |
| E5-2 | Opt-in: a `toolchain` command or a Run prompt states the about 23 MB download. A declined or failed download leaves grading untouched. | 2 |
| E5-3 | Run in C++ shows clang diagnostics on the wrapped answer (a JS port of `wrap()` / `build_tu`). A reject that compiles says "compiles, but not what was asked". **Pass/fail never changes.** | 5 |
| E5-4 | `scratch cpp` compiles, links and runs under a WASI shim with stdout, a time cap and abort. Amends spec D29. | 3 |
| E5-5 | CI parity job: every key, accept and reject under the pinned YoWASP clang in Node, reconciled with the g++ gate (including the `throw` and `mutex` items). | 5 |
| E5-6 | Tests and release v4.6.0: `engine_regress` covers CSP, SW, offline after the first download, abort and decline. Docs. | 3 |

**E5 total:** 23 points, released as **v4.6.0**.

### Icebox (Won't this cycle; recorded so they aren't re-proposed blindly)
- Rust or CUDA execution in the browser: no viable toolchain.
- Remote compile or execute services: privacy, no SLA, beyond spec risk 6.
- Remote analytics: needs your separate decision and legal review.
- Forced service-worker reload of stale tabs: can lose typed input.
- WMMA / rocWMMA in HIP: not available in the Compiler Explorer toolchain.
- The LangChain / LangGraph track: the grading model is unresolved (`PROMPTS.md` exploratory note).

---

## 5. Release plan and timeline

| Sprint | Release | Scope | Points | Agent sessions |
|---|---|---|---|---|
| 1 | **v4.3.1** "Hardening" | E1 (including the progress mirror), plus tracer bullets T-HIP and T-CLANG | 18 + 8 | about 3 |
| 2 | **v4.4.0** "Stats and fairer grading" | E2, E3, plus v4.3.1 carry-overs: **shipped 2026-12-14** | about 19 + 3 | 3 lanes × (build, 2 verifiers, fix, re-verify) |
| 3 | **v4.5.0** "HIP" | E4: **shipped 2026-12-20** | about 55-60 | spec, 6 Phase A lanes, 4 content lanes, 1 review round |
| 4 | ~~v4.6.0 "Real C++ diagnostics"~~ | E5: **shelved** (T-CLANG NO-GO) | 0 | 0 |

**Sprint 1 lanes** (each in its own clone, merged in this order):

| # | Lane | Stories | Template region |
|---|---|---|---|
| 1 | build and tooling | E1-2, E1-6, E1-8 | none; `build.py`, `vendor/`, `tests/`, `ci.yml` |
| 2 | app | E1-1, E1-5, E1-9 | schema section and `insertAtCaret`; SW registration; a new mirror module next to `PromoStore`; `engine_regress` |
| 3 | content, docs and tools | E1-3, E1-4, E1-7 | none; `src/content/`, docs, `tools/`, README |
| 4 | tracer bullets | T-HIP, T-CLANG | separate `spike/*` branches |

**Totals:**
- Must and Should only: about 110 points, about 15 agent sessions in all.
- If both tracer bullets fail: E4 shrinks to the 3-point HIP appendix and E5 is dropped. The cycle is then about 48 points, about 6–7 sessions.

**Why this order:**
- **Value against risk:** Sprints 1–2 are small, certain and fix things learners hit today (schema bug, false rejects, lost progress).
- **Tracers run alongside Sprint 1:** the go/no-go for the expensive epics is known before anything is invested.
- **HIP before C++ compile:**
  - HIP reuses a proven recipe and an existing compile gate path.
  - E5 depends on an unofficial third-party toolchain and browser limits.

**Usage:** Sprint 3 is the large one, roughly half of v4.3's effort. The others are each smaller than a v4.2-sized release. If weekly limits are tight, Sprints 1–2 stand alone: each is a complete, shippable release.

---

## 6. Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| ROCm install too big or slow for CI | Medium | E4 blocked | T-HIP decides before Sprint 3. `dpkg -x` subset. Fallback: appendix. |
| YoWASP too slow, crashes on phones, or its loader resists SRI | Medium–High | E5 dropped | T-CLANG decides. No sunk cost beyond 3 points. |
| YoWASP licence mismatch (ISC on npm, Apache-2.0 in README) or project abandoned | Medium | E5 maintenance | Pin an exact version. Record the licence question in D-D. The feature is opt-in and grading never depends on it. |
| A new `structure_alts` or rule creates a false accept | Low | High | Compile gate, fuzz injectivity, and `tests/redteam.mjs` in CI must stay at 0 false accepts (DoD 7). |
| Seventh track breaks the start bar or map on small screens | Medium | Medium | E4-3 acceptance includes 768 px / 900 px / mobile checks. |
| Share code growth breaks old codes | Low | High | `LEGACY_6` table. Tests decode real 47- and 64-character codes. |
| CI wall time creeps (`test` job is already 5m23s) | Medium | Low | Run `pattern_qa` for HIP in its own job. Track wall time in each sprint review. |

---

## 7. Metrics tracked every sprint review
- False accepts on the red-team sets: must be **0**.
- False rejects, from `tests/redteam.mjs`: C++ 31 / CUDA 18 today. The target after Sprint 2 is ≤ 11 + (exact rules from E3-2 not shipped); the 11 are the policy rejects.
  - **After Sprint 2 (v4.4.0): C++ 7 / CUDA 6 = 13, against the target of 12.** Decision (scrum master, recorded for the PO): `cpp_int_03#04` (`size() const noexcept`) is reclassified as a policy reject, because `noexcept` changes the function type and the value of `noexcept(t.size())`, so it is not an equivalence. That makes 12 policy rejects. `cuda_int_01.a9` needs a constant-folding rule E3-2 never scoped; it goes to the backlog as E3-5. The target is now ≤ 12 policy + open rules (1). Labelling note: unqualified `move` red-team cases are labelled accept (borderline) while the new unqualified `size` / `begin` / `end` cases are labelled reject; both are D11 policy, and neither labelling hides a false accept.
- CI wall time, with 5m27s today as the baseline.
- First-load bytes for a learner who never opts into the C++ toolchain: must not grow by more than a few KB.
- Live check passed, and page errors: 0.
- Velocity, as points per agent session, to re-forecast the remaining sprints.

---

## Change log
- **2026-12-14, review fixes.** Two reviewers found 16 issues; all are folded in:
  - **E1-2:** the stray-tag check now targets malformed shapes only, with must-pass probes for C++ `<<` and SQL `->>`, and fixes both legacy messages.
  - **E1-8 (new):** commits the red-team sets and a runner, so the 0-false-accept gate is reproducible in CI.
  - **E1-9 (was E3-3):** the progress mirror moves into Sprint 1 and becomes generic, with explicit reset and import rules.
  - **E1-5:** the storage listener reloads state and then merges the mirror.
  - **E1-6:** hashes every vendor file over its LF-normalised form.
  - **E2-2:** stats are cleared on import.
  - **E4-3:** adds the migration work for a seventh track.
  - **E5-1:** the worker's SRI allowlist, not the page CSP, is the control.
  - **T-CLANG:** rescoped to Playwright Chromium, Firefox and WebKit plus a throttled mobile proxy, with a fail-fast sub-gate, and raised to 5 points.
  - **Tracers** run on `spike/*` branches.
  - **DoD:** adds seven version sites and a rollback rule.
  - **Lanes:** now share the template by region with a merge order.
  - **Fact fixes:** no question uses `throw`; the spec risk 6 citation; qid counts (8 Rust links); six unlinked screenshots; commit attributions; the CI run id.
- **2026-12-14, sign-off.** The owner approved every §2 recommendation and started Sprint 1.
- **2026-12-14, Sprint 1 done.** v4.3.1 shipped: E1-1 to E1-9 (18 points). Tracers: T-HIP GO (Sprint 3 stays), T-CLANG NO-GO (E5 shelved). Carry-overs: the minor mirror and tag-shape limits in `CHANGELOG.md` [v4.3.1], plus the ledger proof reading localStorage first. Next: Sprint 2, v4.4.0.
- **2026-12-14, Sprint 2 done.** v4.4.0 shipped: E2-1 to E2-3, E3-1, E3-2, E3-4 and the v4.3.1 carry-overs (mirror lineage read, tag shapes). Red-team false rejects 49 → 13, false accepts 0. §7 records the reclassified policy reject and the new E3-5. Next: Sprint 3, v4.5.0 HIP.
- **2026-12-20, Sprint 3 done.** v4.5.0 shipped: E4-1 to E4-7 plus E4-1b and lane A0. 50 HIP questions, red-team 0 false accepts and 4 policy false rejects. The final re-verify found one new false accept (a helper line without its `;`), fixed before release. Follow-up: helper variables for C++ and CUDA (HIP-SPEC H-P6). Next: v5.0.0 "Foundations" (`docs/v5/`).
- **2026-12-29, v5.0.0 "Foundations".** Released after this plan ended: the Absolute Beginner tier, the exam, seven books and glossaries (`docs/v5/README.md`, `CHANGELOG.md`).
