# Changelog

All notable changes to Ghost Training Terminal are documented here.

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

Nothing yet.

---

## [v5.0.0] — 2026-12-28 — Foundations

A first tier for people who have never coded, a test-out exam, and a book with a glossary for each of the seven tracks. Build spec: `docs/v5/README.md`; in plain words for learners: `docs/v5/RELEASE-NOTES.md`. Progress, share codes and every v4.5.0 key load unchanged; core question ids, order, tiers and answer keys are those of v4.5.0.

### Build artifact

- **`index.html`** md5: `cea8ebf23a077dccffed6aa26dcd0df6` (1,932,430 bytes)
- **`content-bundle.js`** md5: `32448484765727da56de04a91ede6238` (777,937 bytes)
- **`beginner-bundle.js`** md5: `2127d652803ba1f85d4d5f03aed9722d` (381,289 bytes)
- **`book-reader.js`** md5: `882b984ad34293143060747632d35869` (101,413 bytes)
- **`book-reader.css`** md5: `df9a26937825982f2f2e1251cba89f91` (32,760 bytes)
- **`book-work.js`** md5: `ce69245dbcca810e9130430416823b7e` (34,808 bytes)
- **`books/book-sql.json`** md5: `d040b5a0fa509ab361b870f0d592a329` (424,339 bytes)
- **`books/glossary-sql.json`** md5: `15c0320768b16a50f37d31a4d7014181` (72,275 bytes)
- **`books/book-python.json`** md5: `0fcf4e871b62f61496dc508e3aa1879a` (514,517 bytes)
- **`books/glossary-python.json`** md5: `bd87c963dba8d0dde8e77694f4a27509` (108,768 bytes)
- **`books/book-javascript.json`** md5: `ef9954f4ff3cd025429f9262160c9aab` (506,305 bytes)
- **`books/glossary-javascript.json`** md5: `0ebb8589055664f85a030911aa90fb7b` (123,836 bytes)
- **`books/book-rust.json`** md5: `6b6461f17f63aa611c822684af079642` (584,791 bytes)
- **`books/glossary-rust.json`** md5: `6f0deb59dd261e37de89b2ed18f5b460` (122,677 bytes)
- **`books/book-cpp.json`** md5: `618a54b0a640b8cf5b62644aea6e83f0` (595,110 bytes)
- **`books/glossary-cpp.json`** md5: `3a5b6715c8a73f6e4fd60c3ce37d6d0a` (144,180 bytes)
- **`books/book-cuda.json`** md5: `cfac4a4cc3cad53f8995dc98ea7cdad4` (478,426 bytes)
- **`books/glossary-cuda.json`** md5: `c8995a30b8571264051e48bc40d34790` (70,963 bytes)
- **`books/book-hip.json`** md5: `ff3bdd15224f17a10e15e741ee6ade63` (407,936 bytes)
- **`books/glossary-hip.json`** md5: `2ef5d767e6ca685de34de21bd8856125` (94,609 bytes)
- **`books/book-data.json`** md5: `6e1ab918adf9147a1755bc56fcf2bc06` (716,476 bytes)
- **`books/glossary-data.json`** md5: `16baef0d786c5f1abd772d843393b5fb` (65,204 bytes)
- **`books/book-evals.json`** md5: `7135db1b4a3967a32d95d8ed4b68ce89` (665,431 bytes)
- **`books/glossary-evals.json`** md5: `3705589898078ede683752937c095d0f` (71,333 bytes)
- **`books/book-rag.json`** md5: `dba16921d635f70031afcf42a2994e98` (691,019 bytes)
- **`books/glossary-rag.json`** md5: `6ec0ed6b226bbed6a4420ee6b3394cdc` (71,584 bytes)

### Added after the release, same version

- **2026-12-30, a third course: RAG: Answers from Your Own Documents.** Seven chapters with 44 pages and 80 glossary words, in Python and SQL, both run in the page: why an AI needs your papers, get the text out and cut it, search by words (BM25), search by meaning, mix, filter and rank again, write the prompt and check the sources. The searches are real, and so are the vectors: an embedding model made them once, outside the page. **No language model runs in the page:** its answers are invented and saved, nothing is sent, nothing costs anything, and no number says anything about a real product. For each method the text says what it cannot tell.
- **Its chapter 7 is a guided project of seven steps:** an assistant for a small seed library, from the raw papers to one page that says whether it may start. 243 known mistakes have their own cause.
- **Ways in:** its link on the first screen, `book rag`, the palette and `help`. Always open, nothing in it is graded. Its record stands beside those of the other courses in `ghost.course.v1`. The nine other books are the same, byte for byte.
- **Three fresh readers tried it before it opened:** one read it all, one did the project as a beginner, one tried to pass its checks with wrong programs. All three were AI helpers. What they found is mended (`docs/rag/DECISIONS.md`).
- **2026-12-29, a second course: Testing AI Output.** Seven chapters with 55 pages and 81 glossary words, in Python and SQL, both run in the page: say what a good answer is, build a test set, write checks in code, let an AI judge and judge the judge, tell better from lucky, decide and watch after the release. For each method the text says what it cannot tell. **No AI runs in the page:** all answers, marks and verdicts are invented and saved, nothing is sent, nothing costs anything, and no number says anything about a real product.
- **Its chapter 7 is a guided project of eight steps:** a whole test for a tool that turns questions into SQL, with a written verdict at the end. 210 known mistakes have their own cause.
- **Ways in:** its link on the first screen, `book evals`, the palette and `help`. Always open, nothing in it is graded. Its record stands beside that of the first course in `ghost.course.v1`; what stood there before stays as it was.
- **2026-12-29, the first course: Databases and Data Cleaning.** Seven chapters with 58 pages and 84 glossary words, in SQL and Python, both run in the page: design tables, load messy files, fix them, match two systems, write checks, measure quality. All its data is invented. Notes say where Snowflake differs; they were checked against its documentation, and nothing was run there.
- **Chapter 7 is a guided project of seven steps.** Each step has named checks. A failed one shows what was expected, what came, and the likely cause if the page knows it, never a guess. Hints open one at a time; the answer of the step comes last.
- **Ways in:** the link on the first screen, `book data`, the palette and `help`. Always open, nothing in it is graded. It is a book and no eighth track: the 350 questions, `STATE_VERSION` 4 and the share codes are unchanged, and the files of the seven books are the same, byte for byte.
- **One new storage key, `ghost.course.v1`:** place, pages read, checkpoints and bookmarks. `reset` clears it, an import keeps it. The record of the seven books stays as it was.
- **`exit()` in a Python cell** ends that run only. Before, the next run could fail.
- **2026-12-29, room for more courses:** the first screen has a list of the courses, each with one line about it, the greeting names them all in one sentence, and `help` says which languages each has.
- **2026-12-29, the code you type into a book is kept.** Every cell of all books and courses, in this browser only, under one new key, `ghost.work.v1`. It is there after a reload, a closed page or an update, also when a later release has another start code. (After a crash of the browser the last seconds can be missing, in Firefox more than in Edge.) Reset can be undone, and earlier code stays in a list until you delete it. A passed project step is recorded with its first date, the code and its output. "Download my work", on the contents page of each book and below each project step, makes one readable file with code, steps, place, pages, checkpoints and bookmarks; "Load a file" checks it, shows what differs, in a cell or in a passed step, and asks before it replaces anything; what gives way stays as earlier code. The contents page names the pages with your code and the page you were last on. A private window forgets all of it, and the page says so. Full, forbidden or damaged storage and two open tabs lose nothing without a word. What one tab does on purpose, such as Reset, the other takes over. Offline right after a release the book may still open with the reader of before; the next load online brings the new one, in Edge, too (`sw.js`). `reset` keeps the code, says so, and names what goes of the books; `yes all` deletes it. New file `book-work.js`, loaded with the reader (`docs/v5/READER.md` 8.4).
- **2026-12-29, five things in the books and courses:** lines of 34 signs fit on a phone of 360 px. "Copy the output" stands below each program, and "Copy this text" above the coach file. A project step sees a line too many, shows it and says to take the print out. A program that was stopped after 5 seconds, also inside a check of a step, can hear its likely cause. In a course that begins with Python a scene can show a table.
- **To take a course back:** `"final": false` in its `book.json` (in `src/content/books/data/`, `evals/` or `rag/`), then `python3 build.py`. Every way in disappears, the other books stay, and a learner's record waits unread. Pages of the second course link to the first, and those of the third to both, so take the later ones back with an earlier one.
- **Not tested, in all three courses:** a real phone, Safari, a screen reader; no person who is new to SQL or to programming has tried them.

### Absolute Beginner

- **A new first tier in all seven tracks:** ten graded items and four read pages each (70 items, 28 pages), in five guided formats and one line to write. `start <track> beginner [n]` comes back to it. The totals stay: 350 core questions, plus a 10-step Absolute Beginner tier per track.
- **Test-out exam:** `exam`, or `start <track> beginner exam`. 12 questions drawn from 36, 10 right open Introductory, no hints, any number of tries; a failed exam names the pages and the sections of the book to read.
- **Nobody is pushed back.** A track with at least one right core answer goes on at its next question. A track with misses or hints only starts with the new tier.
- **Graded by `GuidedEngine`.** Red team: 1,808 cases, 0 false accepts, 5 known false rejects.

### Fixed after the release, same version

- **2026-12-29, a JavaScript loop that never ends, in Firefox:** on a busy computer the page could say after 5 seconds that the worker did not start. It now always stops the loop after 3 seconds and says that it never ends: the worker runs the learner's code only after the page has answered its "started" (`tests/page_rows.mjs`, row `loop`).
- **2026-12-28, new lines in Absolute Beginner:** in items 1 to 9 every form of Enter sent the answer, Shift+Enter too, and it counted as a try. Shift+Enter now starts a new line in every question where you type code, and code split over lines is accepted where the language allows it. The question card says which key does what, in the core questions as well.
- **2026-12-28, the demos in the books:** a part that left the picture faded out, came back for a quarter of a second and then vanished, most visibly with Back. It now fades and stays away (`book-reader.js`; R103 in `tests/reader.mjs`).

### Seven books and glossaries

- **SQL, Python, JavaScript, Rust, C++, CUDA and HIP:** six chapters each, 416 sections with their recaps, 884 glossary entries. Moving scenes, code to take apart, outputs to predict, lines to repair, cells to write in, and a check at the end of nearly every section.
- **The reader** opens over the terminal with `book`, the BOOK button, a link or an address, and Esc returns to the same question with the typed text. `glossary <word>` answers in the terminal, `glossary cuda kernel` from another language. Nothing in a book is graded, and all are open from the start.
- **No false claims:** SQL, Python and JavaScript cells run. The other four are read by the track's engine, and the page says so. CUDA and HIP outputs were worked out on an ordinary processor.
- **Checked by programs:** the code of all seven books and glossaries is run by `tests/book_gate.py` with the real language or compiler; `tests/answer_leak.mjs` holds the books against the core questions.

### The 350 core questions

- **Audit** (`docs/v5/AUDIT.md`): prompts, hints and lessons rewritten so that no question needs an idea that was not explained before; `src/content/concepts.json` and `tests/concept_check.py` hold that. Facts read again and code compiled.
- **Replies for the first five questions of every track** (C++: four) say what is right and what to change.

**Checked more strictly.** Finished questions stay finished.

- **90 questions in Python (34), SQL (24) and JavaScript (32)** refuse at least one answer that v4.5.0 accepted: the method a prompt names, the kind of value, the name of a column, or a second run with other data (`src/content/asks/`, `tests/asks.mjs`).
- Six of the SQL questions (`sql_am_01`, `sql_am_08`, `sql_am_10`, `sql_int_06`, `sql_exp_02`, `sql_exp_09`) are graded again with rows on the border of the prompt.
- **Rust** refuses commas where the language allows none (`iter(,)`, `{ x * 2 ,}`), broken paths, wrong attributes and a stray `return`. **C++, CUDA and HIP** refuse `return` without `;`, a stray `inline`, an open quote and `0f`. A real compiler refuses these too.
- **Accepted now:** in Rust, the last comma of every list that may end in one, mirrored comparisons (`1000 < cost`) and nested comments. A JavaScript line without `const` or `let` still counts, with a note.

### Around it

- **Share codes:** `GT2-` and 90 characters once there is Absolute Beginner progress, else GT1 as before. GT1 codes of v4.2 to v4.5 import. `export` adds the field `beginner`.
- **Four new storage keys:** `ghost.beg.v1`, `ghost.exam.v1`, `ghost.book.v1`, `ghost.gloss.v1`. `STATE_VERSION` stays 4.
- **Six achievements:** Tested out, From zero, First page, Chapter done, Bookworm, Lexicon.
- **`concepts [tier]`, `examples` and `cheatsheet`** also work at `GHOST>`.
- **Loading:** books and glossaries are fetched when first opened and then work offline, also after an update. On a network slower than 4 seconds the stored copy of the page opens; the new one is there the next time.

### Fixed

- Python and SQL start again after a failed or hanging download.
- Phone keyboards, dictation and pasted lines reach the terminal whole; 41 columns from 320 px on; the bottom bar uses the visible height of the screen.
- Full or blocked storage is reported once, in one line; an imported file over 262,144 characters is refused with a reason.
- **The service worker stores a file only when its hash is right.** A sign-in page, the notice of a filter or half a file is never kept as the app, a book or a glossary. `?v=` is now the start of the SHA-256.
- `concepts`, `cheatsheet`, `examples`, `help` and `stats` start at their first line, on a phone too. After a promotion one line says that `concepts` teaches the next ten questions.
- REF on a phone keeps the line that is being typed. Words that work elsewhere (`back`, `next`, `status`, `start sql`) get a reply at a core question instead of becoming code.
- **For a screen reader:** the lesson and the examples of a tier are text in the Question panel, and `help` says that Shift+Tab leaves the terminal.
- Outlines of controls have a contrast of at least 3:1 in both themes.

### Known limits

- **Not tested:** a real phone, Safari itself (its engine, WebKit, was tested on Windows, also offline), a screen reader, a real GPU.
- **No person who has never coded has tried the tier** (the hallway test L-20 was not done). AI agents read it in that role.
- An unusual right answer can still be refused, most of all in the four tracks that are compared with a pattern. Known false rejects: C++ 7, CUDA 6, HIP 4, beginner items 5.

### Downgrading and rolling back

- **v4.5 ignores Absolute Beginner progress and cannot read GT2 codes.** It refuses such a code with a message about the version. A learner with beginner progress only sees Introductory 0/10 there. Nothing is lost: v5.0 finds the progress again. A reset in a v4.5 tab leaves it in place.
- **Rollback rule:** ship v5.0.1 with a new `sw.js` `CACHE` name and `"open": []` in `src/content/beginner/index.json` (or the list without one bad track). The tier disappears, the books stay, and all stored progress, GT2 codes and achievements remain. A full return to the v4.5 code under a new number and a new `CACHE` name is safe too. Never deploy an old `CACHE` name again.

---

## [v4.5.0] — 2026-12-20 — HIP: AMD GPU programming

Sprint 3 of `docs/AGILE-PLAN.md`. A seventh track. Build spec: `docs/HIP-SPEC.md`; the platform facts it rests on: `docs/HIP-FACTS.md`. Progress, share codes and every v4.4.0 key load unchanged.

### Build artifact

- **`index.html`** md5: `5fa807b62141fbb13cfe6d6571059307` (1,787,320 bytes)
- **`content-bundle.js`** md5: `578188859bdf82cb3c8fcefe556d4b34` (499,348 bytes; the HIP lessons are new, the other tracks' text is unchanged)

### The HIP track

- **50 questions, 10 per tier,** 39 of them about something HIP does differently from CUDA. Seven tracks, 350 questions. Target: ROCm 10.0, `gfx942` (MI300), 64-lane wavefronts.
- **Porting is the subject:** renamed calls and error codes, `hipLaunchKernelGGL`, 64-bit lane masks, `warpSize` that is not a compile-time constant, the LDS budget, and code that must not assume 32 lanes.
- **HIP opens after CUDA Intermediate,** as CUDA opens after C++ Intermediate. A lock names the first step that opens. Learners who already qualify see one line at boot.
- **Five lessons and a CUDA-to-HIP porting cheatsheet** (about 9,600 words).
- **Graded by pattern** (`HipEngine`, on top of `CudaEngine`): nothing is compiled or run in the page. CI compiles every key, alternate and accepted answer with AMD's compiler, device and host code included.
- **Messages for porting slips:** a CUDA name left behind, a 32-bit mask, a hard-coded wave size, swapped launch slots, a missing `HIP_CHECK`.
- **Red team:** 509 cases written without sight of the grader. 0 false accepts, 4 known false rejects (policy, listed in the spec).

### Around it

- **Share codes** are 72 characters after `GT1-` and cover 350 questions. v4.2 (47) and v4.3 / v4.4 (64) codes still import and leave the tracks they do not cover alone.
- **`import` of JSON** exported by v4.4 or older keeps this device's HIP progress and says so.
- **Achievements:** Porter, HIP closed and All 350. "All 300" is now "All 300 (six)" and stays earned.
- The map, stats, daily drill, topics, sprint, palette and progress panels hold seven tracks, on phones too. `rank` fits one row per track at 375 px.
- An older tab left open cannot erase HIP progress (progress mirror).

### Fixed

- At exactly 900 px wide, `cheatsheet` and REF opened a panel the layout hides. They print in the terminal now.
- Dividers no longer wrap on a 375 px phone.
- C++ questions no longer ignore a `using namespace nvcuda;` line, which does not compile there.

### Known limits

- HIP code is checked against patterns, not run; there is no AMD GPU in the browser.
- The Matrix Core (WMMA) style extensions of the CUDA track have no HIP counterpart here.
- HIP accepts a helper variable that only names part of an answer; C++ and CUDA do not yet.

### Downgrading and rolling back

- **A v4.4 page** (for example a tab that was never reloaded) keeps HIP completions but drops the HIP daily drills, so a day with only a HIP drill leaves the streak. It refuses 72-character codes. After it has run, the "New in v4.5" line can show once more.
- **Rollback rule:** ship v4.5.1 with a new `sw.js` `CACHE` name that hides HIP (`TRACK_META.hip.hidden`); keep `hip` in `TRACKS`, `PROMO_SEEN_RE`, the 72-character decoder, the mirror and the achievement ids. Do not revert to v4.4 code: its reader rejects the new promotion keys.

---

## [v4.4.0] — 2026-12-14 — Stats and fairer grading

Sprint 2 of `docs/AGILE-PLAN.md`. Three lanes (grading, hygiene, stats); each was built, reviewed by two independent adversarial verifiers, fixed and re-verified before the merge. Progress, share codes and every v4.3.1 key load unchanged; one new key, `ghost.stats.v1`.

### Build artifact

- **`index.html`** md5: `e8e536f3176d61036cb8412a4ebbc349` (1,496,762 bytes)
- **`content-bundle.js`** md5: `b2f605f753b205153e88c024d74e547e` (395,947 bytes; lessons unchanged since v4.3.1)

### Learner stats (E2)

- **`stats`** shows your own figures per track and tier, built from what the page already records: first-try rate, hint dependence, tries per clear, the three most-missed items, the review backlog and review accuracy, sprint best, last daily drill and last practice, plus cleared totals, achievements and the daily streak. Locked CUDA is listed as locked with its reason. The output fits a 41-column phone terminal and desktop, and makes one screen-reader announcement. During a running sprint `stats` prints one line, so the question stays on screen.
- **Time on task and accuracy trend.** A new key, `ghost.stats.v1` (`{v:1, days:{date:{track:{a,ok,ms}}}}`), records graded submits, correct ones and active time per local day and track. Active time counts only while the page is visible and in a graded track, at most 2 minutes per pause between inputs, split at local midnight. `stats` shows time and accuracy over 7 and 30 days with a trend mark.
- **Storage rules.** The newest 90 recorded days, in at most 32,768 characters (90 days of six or seven tracks fit whole). Junk, another version and oversized values are rejected without throwing; a later release's tracks are carried. `reset` clears it; `import` deletes it and keeps only the import time, so `stats` leaves out everything from before an import.
- **`stats export`** downloads JSON and **`stats export csv`** downloads CSV (long format), made in the page with a Blob: no network. CSV cells starting with `=`, `+`, `-`, `@`, a tab or CR are prefixed with `'` against formula injection, then quoted per RFC 4180.
- `stats` is in `help`, the Ctrl+K palette and Tab completion (`stat` lists `status` and `stats`). In a track, `stats` and the exact `stats export` forms are meta-commands; any other text starting with `stats` is graded as an answer.

### Fairer C++ / CUDA grading (E3-1, E3-2)

- **36 of 49 known false rejects now pass, with still 0 false accepts** (red-team: C++ 31 → 7, CUDA 18 → 6). The 13 kept are listed with a category each in `docs/CPP-CUDA-SPEC.md`.
- **New exact rules,** each with a written proof in the spec ("Amendments in v4.4.0"): P21 `is_same_v` argument order; P22 a negated condition with swapped `?:` / `if-else` branches (never return-holding branches of a function with a deduced return type); P23 a learner `noexcept` on a destructor that is already non-throwing; P24 an integer literal's suffix against an unsigned operand; C16 `wmma::fill_fragment(frag, 0)` on a float fragment.
- **29 new equivalent alternates and 2 init classes** accept common idioms (`std::begin` / `std::end` / `std::size`, `insert(end(), x)`, `= T(...)` / `= {}`, `>= 1` / `!= 0` loop bounds, shift-for-divide in unsigned reductions, `cond ? true : false`), all compile-gated on g++ 13.3 and nvcc 12.9.1.
- **Fixed: a trailing comma inside parentheses was accepted** (since v4.3), for example `int n(4, );` or `dim3 block(16, 16, );`. It is now rejected; a braced list such as `std::vector<int>{1, 2, 3, }` is still accepted.
- **Unqualified `size(v)` / `begin(v)` / `end(v)` now need `std::`,** like `move` (D11).
- **Tests:** 58 new near-miss red-team rejects and 3 accepts (floors C++ 275 / 438, CUDA 249 / 402); `tests/redteam.mjs` fails on a duplicate case; qa and corpus cases for every rule.

### SQL technique checks (E3-4)

- `sql_exp_03` needs a subquery and `sql_mas_01` a CTE. An answer that returns the right rows another way (`ORDER BY … LIMIT 1`, a derived table instead of a CTE) is told which technique the question asks for, without the key. The check ignores comments, strings and quoted identifiers; these questions take a single statement.
- `sql_exp_03` is graded again with extra work orders that tie two mechanics at a new top total, so sort-and-keep answers with a fixed `LIMIT`, and a hard-coded top value, fail.
- No other SQL question's grading changed. `tests/qa_harness.py` runs the new cases in sqlite3 (262 accept / 203 reject in all) and `engine_regress` runs them in the page.

### Progress mirror and build hygiene (v4.3.1 carry-overs)

- The mirror's ledger-lineage proof reads `ghost.learn.v1` from localStorage first, and a ledger write that failed (storage full) is no longer mirrored, so a reset or import in another tab can no longer be undone after a failed write.
- **Tag shapes:** the build again rejects the typo shapes v4.3.1 let through (`<<aMber x`, `<<amber1>>>x`) and now also any `<</` closer, extra chevrons around a link, colour runs such as `<<<amber>>>>` and `<<</amber`, and capitalised tailed colour names. CUDA `k<<<amber>>>`, PHP `<<<amber` and `a<<b>>>c` still build. Shift hints keep bracketed operands whole (`arr[i] << k`) and cover colour-named operands (`1<<dim`, `px<<RED_SHIFT>>8`). `--selftest-tags` runs 124 probes; `tests/tag_grid_diff.py` (dev-only) compares two readers.

### Known limits

- The SQL technique check is a pattern match.
- 13 C++ / CUDA false rejects remain: 12 policy rejects (listed in the spec) and `cuda_int_01.a9`, which needs a constant-folding rule (backlog).
- After a mirror shrink, ledger items of completions that were kept are not put back (putting them back could restore pre-import history after a v4.3.0 import). A v4.3.0 import that keeps every mirrored qid, followed by enough new work before a newer tab merges, can bring old ledger items back (rare, pre-existing).
- `stats` counts achievements re-earned after an import only when their check passes again on a graded submit.

---

## [v4.3.1] — 2026-12-14 — Hardening

Sprint 1 of `docs/AGILE-PLAN.md`. No question, key or grading rule changed; progress and share codes from v4.3.0 load unchanged. Three lanes (build, app, content) were each reviewed, fixed and re-verified before the merge.

### Build artifact

- **`index.html`** md5: `2844dd64d48a5a3ce564447bda56095c` (1,420,772 bytes)
- **`content-bundle.js`** md5: `b2f605f753b205153e88c024d74e547e` (395,947 bytes)
- **per-track words:** sql ~4635, python ~4837, javascript ~6689, rust ~4838, cpp ~4039, cuda ~3446 (only the lesson links below changed the text)

### Progress safety (E1-9, E1-5)

- **Progress mirror (`ghost.progress.mirror.v1`).** C++ and CUDA completions and their learning-ledger items are copied to a second key. When a tab running an older release saves progress without the C++ / CUDA keys (v4.2), the mirror puts every mirrored completion back, at once in an open tab and on the next load otherwise. When the keys are present (a v4.3.0 tab opened before newer work), a mirrored completion is restored only if the learning ledger still has the same lineage (present, `n` at least the mirror's `ln`) and holds that question with `c:1`. A reset or import clears the ledger, so it is never undone. `reset` clears the mirror; `import` replaces it (a legacy 47-character code keeps this device's C++ / CUDA completions). A corrupt or rejected stored state at boot no longer wipes the mirror.
- **Other tabs.** A `storage` listener reloads progress written by another tab and merges the mirror, so two open tabs no longer overwrite each other's work.
- **New-version banner.** When another build's service worker takes over an open page (including after a hard reload), a banner offers a reload instead of leaving a stale page running.

### Interface (E1-1)

- The SQL schema panel, the mobile Schema tab and click-to-insert only appear in the SQL track; `exit` from SQL closes an open Schema sheet.

### Build and CI (E1-2, E1-6, E1-8)

- **Malformed tags fail the build.** `build.py` now errors on tag typos in prose (`<<amber` with no `>>`, `<amber>>`, `<</amber`, extra chevrons, capitals, digits or underscores in a tag name, bad qid ids) and on any tag in a `#` header line, with a hint for a C++ shift operator written without spaces. C++ `<<` / `>>`, CUDA `<<<...>>>` and SQL `->>` still build. `--selftest-tags` runs 71 probes.
- **Vendored files are pinned.** `vendor/MANIFEST.json` holds the sha384 of every file under `vendor/` (LF-normalised); `--check` fails on any drift and `--update-vendor-manifest` rewrites it. `.gitattributes` marks every vendored binary type as binary.
- **Red-team gate in CI.** `tests/redteam.mjs` grades 675 C++ and 628 CUDA red-team cases; it fails on any false accept, a false reject not in `tests/redteam_baseline.json` (31 C++ / 18 CUDA today), a case count below the baseline's floors, or an unknown question id. CI runs it after `pattern_qa`.

### Content and docs (E1-3, E1-4, E1-7)

- **Lesson links:** the C++, CUDA and Rust Experienced lessons and both new cheatsheets link to their questions (`<<qid:...>>`); links are clickable in the cheatsheet panel.
- **Image scripts:** `tools/og_shot.mjs` and `tools/readme_shot.mjs` regenerate `og.png` and the README screenshots; `og_shot` validates its arguments and exits 1 on a page error or when no promotion shows. Five unused screenshots are removed.
- **Docs:** CLAUDE.md lists the seven version sites, the rollback rule, the new commands and the mirror key; PROMPTS.md and the authoring notes are brought up to date.

### Tracer bullets (not shipped)

- **AMD HIP: GO.** ROCm 10.0 installs in CI in about 100 s and `amdclang++ -x hip --offload-arch=gfx942 -fsyntax-only` compiled 5/5 seed kernels and rejected the bad one. v4.5.0 builds the HIP specialization.
- **In-browser C++ compile (clang in wasm): shelved.** Chromium meets the limits (warm check about 0.7 s), but Firefox takes 4-9 s, WebKit ran out of memory after about 14 compiles, `<immintrin.h>` does not compile and exceptions are unsupported.

### Known limits

- Progress that arrived by import has no `c:1` ledger item, so a stale v4.3.0 tab can still drop it.
- In an open tab, protection against a v4.3.0 reset or import arriving from another tab relies on a 150 ms settle window.
- Rare: a stale v4.2 ledger write and a stale v4.3.0 state save both landing before a v4.3.1 tab merges clears the mirror's C++ / CUDA ledger items (the completions that survived are kept).
- Malformed tag shapes the parser still lets through: a few mixed-case or three-chevron typos (`<<aMber x`, `<<amber1>>>x`), and a shift written next to a colour name (`1<<dim`) gets the tag hint.

---

## [v4.3.0] — 2026-12-14 — C++ track and CUDA specialization

Adds two pattern-graded tracks: C++ (50 questions, C++17) and a CUDA specialization (50 questions, Ampere-era `sm_80`, CUDA 12 runtime) that opens after C++ Intermediate. Six tracks, 300 questions. The build spec is `docs/CPP-CUDA-SPEC.md`; its "Amendments made at release" block records the rules the release review tightened. SQL, Python, JavaScript and Rust grading is unchanged except that Rust feedback no longer prints the key.

### Build artifact

- **`index.html`** md5: `45e2a54d1139e0ca14ad3e0fcbae6bfb` (1,395,177 bytes)
- **`content-bundle.js`** md5: `9a1290881cc3be65f818849e7634146a` (395,038 bytes)
- **per-track bundles** (md5 of each track's JSON as it appears in `content-bundle.js`): sql `979fb0af…`, python `bed46e37…`, javascript `579087ca…`, rust `73110347…` (all four byte-identical to the v4.3 branch before the review fixes), cpp `3a3896e6…` (new), cuda `d57fa9be…` (new)
- **per-track words:** sql ~4635, python ~4837, javascript ~6689, rust ~4836, cpp ~4025, cuda ~3434

### C++ and CUDA tracks

- **Questions:** 50 C++ and 50 CUDA, ten per tier, from first declarations and `std::cout` to templates, smart pointers and SIMD intrinsics (C++), and from thread indexing to shared-memory tiling, streams, events, warp shuffles and WMMA fragments (CUDA). Every question has topic tags, a three-rung hint ladder, a compile context (`ctx`) and qa cases.
- **Lessons:** a cheatsheet and five tier files per track. The CUDA cheatsheet opens with a grid / block / thread diagram that fits a phone terminal.
- **CUDA is a specialization.** Locked until C++ is past Intermediate, or once any CUDA item is complete (sticky, so an import never re-locks earned work). Locked CUDA stays visible (start bar, map band, palette) with the reason; every way in refuses without changing state.

### Grading: CppEngine and CudaEngine

No compiler runs in the page. The answer and every key go through the same canonical form and are compared as text. `CudaEngine extends CppEngine`; RustEngine is untouched apart from D5.

- **Expression rules (exact):** integer `*` chains of one width fold and sort; one `+ * == != & | ^` node sorts its two operands (floating-point chains are never re-associated); `a > b` is `b < a`; pure `&&` / `||` operands sort; class and unknown types never reorder; redundant parentheses vanish; `fmaxf`-style commutative calls sort (not `std::max` / `std::min`); `x op= e` is `x = x op (e)` for a pure lvalue; `++x` / `x++` / `x += 1` agree as statements only.
- **C++ tolerance rules (P1-P20):** `#include`s and `using namespace std;` / `using std::X;` dropped; `std::` stripped where a `using` would cover it (a bare `cout` without one is rejected, D11), never in front of a keyword; type spelling and specifier order; east/west `const`; `_v` / `_t` traits; `class` ≡ `typename`, `class X { public:` ≡ `struct X {`; function trailing return types; optional specifiers dropped (`inline` on functions and namespace-scope variables, `__forceinline__`, `[[nodiscard]]`, `[[maybe_unused]]`, `__restrict__`, namespace-scope `static`, function `constexpr` when C++17 could evaluate the body); a learner `constexpr` satisfies a key `const`, never the reverse; a learner-added top-level `const` on an initialised local or a by-value parameter that is never written; one declaration per declarator; array parameters as pointers (`float a[]` ≡ `float* a`); init forms (`= e` ≡ `(e)` ≡ `{e}` on scalars, per-question `copy` / `direct` / `list` classes on class types, narrowing braces kept apart); declared types against `decl_types` (an answer's `auto` deduces from its own initialiser); braces on one-statement bodies; ostream chains (`'\n'` ≡ `"\n"` ≡ a final `std::endl`); `int main(void)`; trailing commas in braced lists; guard / early return in void bodies.
- **CUDA rules (C1-C15; there is no C8):** CUDA qualifiers join the specifier sort (`__device__ __host__` ≡ `__host__ __device__`); default launch arguments and `dim3(e)` in launch slots (`<<<g, b, 0, 0>>>` ≡ `<<<g, b>>>`); `dim3` trailing 1s; the `(void**)` cast on a `cudaMalloc`-family first argument; `sizeof(*p)` ≡ `sizeof(T)`; error-check macros and `(void)` around `cuda*` calls; an unused status capture when the key has none (one-directional); `atomic*(&p[0], v)` ≡ `atomic*(p, v)`; `__shared__` / `__constant__` bounds folded; literal conversions at a known destination type (`0` → `0.0f`, `0u` in comparisons); learner-added default arguments of runtime calls and `__shfl*_sync` (one-directional); `using namespace nvcuda::wmma`; `*(p + i)` ≡ `p[i]`, `&kernel` as a runtime-call argument, and a learner-added `static_cast<T>` in a `T` initialiser. `__syncthreads()` is never moved or made optional (`counts` pins it).
- **Never accepted:** code the compiler would reject in the answer's context. Placeholders with nothing to deduce from, `auto` on a data member, `std::int`, `const` / `volatile` / `inline` on a class definition with no variable, `inline` inside a function body, a `const` object with no initialiser, a `constexpr` function that calls a non-constexpr function.
- **Feedback** names one problem (bare `std`, stream direction, declared type, narrowing braces, missing `const`, a missing return, raw `new`, launch arity, and more), or quotes the learner's own text at the first difference. It never prints a key: `pattern_qa` checks every reject, corpus case and fuzz input for that.
- **Bounded cost.** Template arguments nest at most 8 deep, and the quote guard grades only what the message shows, so a pasted program or nested `std::vector<` input grades in milliseconds.

### Reveal and Rust feedback

- **`reveal`** on Rust, C++ and CUDA questions after 3 graded misses on the question in this visit: prints the canonical answer and a short why in the terminal (long lines break at spaces, never inside a token), records a full hint, and queues the item for review. Off in a sprint; a REVEAL button and palette entry appear only while it is available.
- **Rust feedback no longer prints the key** (D5, JS and Python grader together). Hints, the first-difference pointer and `reveal` replace it.

### Six-track UI, sharing, achievements

- Start bar (short labels at 900px and below), mission map in two bands, palette, daily grid, topics radar, ticker and help cover six tracks. `start c++` / `start cu` are aliases. `scratch cpp` / `scratch cuda` explain that these tracks are pattern-graded.
- **Share codes** stay GT1 and now cover 300 questions (64 characters after `GT1-`). A v4.2 code (47 characters, four tracks) still imports and keeps this device's C++ and CUDA progress (D18).
- **Achievements:** `full_clear` ("All 300"), `cuda_unlocked` ("Specialist"), `cpp_closed`, `cuda_closed`. `all_clear` keeps its id, relabelled "Original four". `daily_all` counts today's drills in the tracks open now.
- **Build (D28):** the tag parser treats `<<` / `>>` / `<<<…>>>` in code lines as text, so C++ streams and CUDA launches render; prose still errors on an unknown tag. `build.py --selftest-tags` runs 21 probes.
- **Images:** `og.png` (1200×630 social card: clearing C++ Intermediate, the promotion to Experienced that opens CUDA, six-track rails) and the README screenshots `docs/screenshots/first-screen.png` / `mobile.png` show the six-track page.

### Release review fixes

Found by a review of the finished branch and fixed before release, each with a regression test: `auto` resolved from the key instead of the answer (`auto ms = 0;` passed a `float` key; the Run preview showed the key's type); `const` dropped on an uninitialised declaration; `std::` stripped before keywords; cv / `inline` on class definitions ignored; function `constexpr` dropped on bodies C++17 cannot evaluate; a pasted 60-line program took about 5 s to grade and deep `std::vector<` nesting minutes (both on the main thread); the palette's `start cuda` inside a track left the track (ending a sprint) before refusing; `daily_all` counted a credit in a track an import had locked again; a locked CUDA map cell did nothing and said nothing; at phone width the grader detail and reveal lines broke mid-word or mid-token and the CUDA grid diagram wrapped; the C++ cheatsheet's struct/class and lambda trailing-return claims.

### CI

- **`cpp` job:** `tests/cpp_compile_gate.py --track cpp` on g++ 13.3 (`-std=c++17 -pedantic-errors`): every key, alternate, accept and generated init form compiles; every reject either fails to compile or carries an `intentional` reason.
- **`cuda` job:** the same with nvcc 12.9 from NVIDIA's apt repository (`-std=c++17 -arch=sm_80`), after a header probe.
- **`test` job:** adds `node tests/pattern_qa.mjs --track cpp,cuda`; answer keys and the answer-leak check cover six tracks.

### Tests

- `pattern_qa`: C++ 239 accepts / 169 rejects, CUDA 230 / 169; data lint, reachability, idempotence, variations, 2,000 fuzz mutants per track with no injectivity violation, feedback leak 0, reveal and cross-question 0, cost bounds, preview; corpus `tests/cpp_variants.mjs` 311 cases (194 C++, 117 CUDA).
- Compile gate (Compiler Explorer g133 / nvcc129u1, same flags as CI): C++ 50 keys, 21 alternates, 168 accepts, 70 init forms, 169 rejects (80 do not compile, 89 intentional); CUDA 50 / 10 / 170 / 36 init forms / 90 scalar forms, 169 rejects (59 / 110). Six generated C++ scalar forms do not compile (informational and unchanged from before the review; the grader rejects all six).
- `engine_regress.mjs`: 82 checks, including the v4.3 checks #1-#14 with the real CUDA bank and four for the review fixes. `answer_keys.mjs` all six tracks. `answer_leak.mjs`: lessons, 900 hints and the reveal cross-check in six tracks, and CUDA lessons against C++ questions.
- Unchanged suites green: lint, `--selftest-tags` 21/21, qa_harness (254 / 183), rust_variants (94), rust_engine_parity (2002), secret scan.

### Known limits

- **Pattern grading has false rejects, on purpose.** A blind red-team set of answers written without the keys: C++ 675 cases, CUDA 628, 0 false accepts; 31 C++ and 18 CUDA answers that compile and are correct are still rejected, because no exact rule covers their shape. Rules are only added when they are exact; the fallback is a `structure_alts` entry.
- **CUDA baseline is Ampere-era** (`sm_80`, CUDA 12): no thread-block clusters, TMA, `wgmma` or FP8. Nothing runs on a GPU; the compile gate proves only that nvcc accepts the code.
- **Downgrade:** a stale v4.2 page (an offline service-worker copy or a tab left open across the deploy) drops C++ / CUDA completions when it saves, and resets its promotion "seen" list. The HTML is network-first, so the window is small.

---

## [v4.2.0] — 2026-12-13 — Practice and learning

Adds a learning layer and practice modes, three-step hints and topic tags for all 200 questions, new lessons in every track, and current versions of sql.js, Pyodide and xterm. Grading semantics and answers are unchanged. The C++/CUDA milestone moves to v4.3.

### Build artifact

- **`index.html`** md5: `d94485eabd7896342b1ddbe55dedca1d` (864,151 bytes)
- **`content-bundle.js`** md5: `51036ebac1a470c42ee2a334df16332e` (296,818 bytes)
- **per-track words:** sql ~4635, python ~4837, javascript ~6689, rust ~4836

### Questions and lessons

- **Topic tags:** every question has 1–3 `tags` from a per-track `TAG_VOCAB` (12–14 topics per track). `build.py --check` validates them.
- **Hint ladders:** every question has `hints: [nudge, concept, near-miss]`. The near-miss is a worked example on different data. `tests/answer_leak.mjs` now runs every hint's code against every question in its track and fails if any passes.
- **Rust:** the grader's own field is renamed `grader_tags` (it picks RustEngine's mismatch messages); behaviour unchanged.
- **New lessons:** SQLite FILTER, LAG/LEAD, JSON `->`/`->>`, RETURNING and UPSERT, STRICT and generated columns; Python 3.10–3.14 (match, walrus, dict union, `pairwise`/`batched`, PEP 695, except*); JavaScript ES2023–2025 (`toSorted` and friends, `findLast`, `Object.groupBy`, `Promise.withResolvers`, Set methods, iterator helpers); Rust Edition 2024 (let chains, `use<..>` precise capturing, `if let` rescoping, never-type fallback).

### Learning layer

- **Hint ladder:** `hint` shows one rung per press ("Hint 2 of 3"); the HINT button shows the next rung.
- **Learning ledger** (`ghost.learn.v1`): attempts, misses, first try, hint level and review state per question.
- **Spaced review:** items missed before clearing, or cleared after the second hint, come due after 6 other questions or the next day. `review` serves them without changing completion; a "Due N" badge, palette entry and map rings show what is due.
- **Topics:** a radar per track (and `topics [track]` in the terminal) scored from the ledger and the tags.
- **Achievements** (`ghost.achv.v1`): first clear, ten in a row, a tier with no hints, a tier all first try, track closed, all 200, first review, plus sprint and daily ones. `achievements` lists them.

### Practice modes

- **`sprint [track]`:** five random reachable questions against a wall-clock timer, with a local best board (`ghost.sprint.v1`). Esc or `exit` abandons.
- **`daily`:** one seeded question per track per day, a streak and a 28-day strip (`ghost.daily.v1`).
- **`scratch [track]`:** run SQL, Python or JavaScript freely without grading; nothing touches progress.
- **`debrief`** (and on leaving a track): a session summary with time, accuracy, best streak, topics practised and the weakest topic; "Save image" downloads it as a PNG.

### Sharing and polish

- **`share`:** a compact `GT1-` progress code (completion bitset with a CRC32 checksum; a checksum, not a signature). `import` accepts it as well as JSON, both strictly validated.
- **`theme-boot.js`:** a small same-origin script in `<head>` applies the saved theme and motion setting before the first paint, so paper no longer flashes dark.
- **`og.png`** regenerated from the current UI.

### Dependencies

- **sql.js 1.14.2 → 1.17.0** (SQLite 3.49.1 → 3.54.1). Identical results on every answer key and lesson snippet. The worker shows each legacy-function deprecation warning once (one per row made large queries much slower).
- **Pyodide 0.29.5 → 314.0.8** (Python 3.13 → 3.14.2). Pyodide 314 only runs in module workers, so `pyodide-worker.js` is now started with `{type:'module'}`. `pyodide.mjs` and `pyodide.asm.mjs` are fetched with SRI, re-hashed and imported from Blob URLs; the wasm, stdlib and lock file are SRI-checked, any other file under the index URL is refused during boot, and a failed check ends the boot at once. All five `PYODIDE_SRI` hashes recomputed; the CSP only changes its pinned path.
- **xterm 5.5.0 → 6.0.0, addon-fit 0.10.0 → 0.11.0.** Still the UMD build, still the DOM renderer, no CSP change. Page fixes for 6.0: touch-drag scrolling (an upstream regression), wheel speed, and Alt+Left/Right.

### Maintenance

- One source for the grade helpers (`src/grade-helpers.js`) and the JS worker (`src/js-worker.js`), both inlined by `build.py` (the helpers also into a build-managed region of `pyodide-worker.js`, which CI now diffs). JS grading stays strict and Python keeps its 1e-9 tolerance; a 200,000-pair fuzz against the old copies found no difference.
- One `TRACKS` constant. `build.py --check` now compares the worker's `SANDBOX_DELETIONS` with `JS_SANDBOX_DELETIONS` (nothing did before).

### Tests

- `tests/engine_regress.mjs` grows to 63 checks: learning layer, practice modes, share codes, review fixes, meta-command capture for every new command word.
- All suites green: lint, qa_harness (254 / 183), rust_variants (94), rust_engine_parity (2002), secret scan, answer_leak (4 tracks + 600 hints), answer_keys, engine_regress.

### Known limits

- Vendored files (xterm, sql.js) are trusted as same-origin files and carry no integrity check of their own, as before.
- Achievements and the learning ledger are per device; `share` codes carry completions only.
- No variables inspector.

---

## [v4.1.0] — 2026-12-13 — Ghost HUD

Redesign release. The terminal moves to the Ghost HUD design language used by the Valuation Model, gains a motion system, a settings dialog, a tier promotion experience and new panels. Grading, engines, questions and lessons are unchanged. The C++/CUDA milestone moves to v4.2.

### Build artifact

- **`index.html`** md5: `be60bdcb0f20b01b54c52c9b6e8a91a0` (609,374 bytes)
- **`content-bundle.js`** md5: `59f68a1d102ad8828f4a051b94640d09` (241,461 bytes, unchanged)
- **per-track words:** sql ~3775, python ~3919, javascript ~5582, rust ~3938

### Look

- **HUD palette as HSL tokens:** stage `#05090d`, panels `#0b1217`, teal for correct, crimson for wrong, amber as accent, violet and magenta for the upper tiers. The old variable names still work as aliases. Body text is light; amber is no longer the text colour.
- **Corner-tick panels**, square corners, HUD labels, chips and buttons, and a static grid and scanline stage.
- **Tier colours:** Introductory teal-dim, Amateur teal, Intermediate amber, Experienced violet, Master magenta with a crimson glow.
- **xterm themes** to match (ghost and paper), amber block cursor, `minimumContrastRatio` 4.5. Terminal colour codes moved to the 16-colour slots so the theme controls them.
- **Paper (light) theme.**
- **No text below 11px**, one `:focus-visible` style.

### Motion

- `html[data-motion]` is full, reduced (short fades only) or off (no animation or transition). Auto follows the OS setting.
- `GhostMotion` (Web Animations API): `countUp`, `flash`, `decode`, `reveal`, `shake`, `sweep`, `ring`, `grow`, `pop`, `draw`. Every tween also has a timer that snaps it to its end state, so a throttled background tab never leaves a number half-counted.
- **Moments:** a once-per-session boot log with real engine status (any key skips it), a grading sweep and busy Submit button, a teal flash and count-up on correct, a crimson flash and shake on wrong, a decode on the next question, KPI count-ups and a session accuracy sparkline, a streak chip.
- **Ticker:** pauses on hover and focus, with a pause/play button (WCAG 2.2.2).

### Tier promotion

Before this release, clearing a tier rolled over silently: the "Rank unlocked" lines only ran at the final Master clear, and the 10th answer printed "Progress: 0/10" in the next tier.

- **The crossing is detected at grading time** (`_gradeInput`, tier captured before `markComplete`). The progress line reads "10/10 in <cleared tier>".
- **Promotion record in the terminal**, written once and synchronously before the next question: an insignia that escalates by tier (pips, frame, colour), the ten items of the cleared tier marked first try / retried / hint, the item that took the most submits, the next tier's lede and topics. Wide, narrow and brief layouts; nothing wraps on a 390px phone.
- **Capstones:** clearing Master prints the track's full service record (all 50 items); clearing all four tracks prints FULL CLEARANCE.
- **HUD echo** above 900px: a corner stamp, a rank decode in the header, a ladder pulse and dot ring. Any key or click finishes it at once; it never takes input or delays the next question.
- **Once per unlock.** Seen promotions and the per-item ledger live in `ghost.promo.*` keys, outside the versioned state (`STATE_VERSION` stays 4). Reset re-arms them; import marks gates the imported progress already passed. The full ceremony plays the first time you reach a rank in any track, a shorter one after that.
- **`rank` command:** repeats the last record at the current width; `rank <track>` shows a service record; `rank brief` / `rank full` set the record style.
- **Teaching flow change:** on promotion the next tier's full concepts block is no longer dumped above the first question; the record shows its lede and topics and `concepts` prints the full notes. `PROMO_SUPPRESS_CONCEPTS = false` restores the old behaviour.

### Panels and interaction

- **SQL result table** under the question card after Run or Submit (your rows only; expected rows never reach the page), 50-row cap.
- **Interactive schema:** click a table or column to insert it at the cursor; point at it for column types and 3 sample rows (parsed on the page from the seed data); an ER sketch.
- **Mission map:** all 200 items, tier-coloured, keyboard navigable; click an unlocked cell to preview it.
- **Command palette** (Ctrl+K or the header button). Commands run through the same path as typing them. Ctrl+K no longer deletes to the end of the line in the terminal; Ctrl+U still deletes to the start.
- **Settings dialog** (header button, `settings`, Ctrl+,): motion, glow, theme, terminal font size, screen-reader mode, keyboard shortcuts. Stored under `ghost.motion`, `ghost.glow`, `ghost.theme`, `ghost.termFont`, `ghost.sr`.
- **Screen-reader mode is now off by default.** With it on, xterm drops typed text from IME and emoji input; it is a toggle in settings.
- **Product nav** links are live and include the Valuation Model.
- **Mobile:** bottom tabs open Progress / Question / Schema / Activity sheets (focus trapped, swipe down or Esc to close), 40px touch targets, and ANSI-aware word wrap so prose no longer breaks mid-word.
- **Keyboard:** arrow keys and Home/End on the rail tabs; one `#sr-live` message per grade.

### Tests

- `tests/engine_regress.mjs` adds checks that no answer key is caught as a meta-command (`rank`, `settings`), that `rank` arguments behave, that preview hints are logged, that `rank` reprints at the current width and clears on import, that the SQL grade JSON is unchanged and the result panel shows no expected-only values, one `#sr-live` message per grade, and no CSP violations on the new panels.
- All suites green: lint, qa_harness (254 accept / 183 reject), rust_variants (94), rust_engine_parity (2002 inputs), secret scan, answer_leak (4 tracks), answer_keys, engine_regress.

### Known limits

- Settings apply when the inline script starts, so a paper-theme user may see one dark frame on load.
- No variables inspector: it would need the sandboxed workers to return every binding.

---

## [v4.0.6] — 2026-12-08

Audit release. A full audit of all four tracks and the engines (every SQL, Python and JavaScript answer key executed; 62 idiomatic Rust variants run through the grader) found that the SQL/Python/JS keys were correct but the Rust grader rejected most correct answers, learner code could fake a pass, and lessons handed out graded answers. This release fixes those, plus the terminal bugs found in the same pass. No new tracks or features.

### Build artifact

- **`index.html`** md5: `da887adf4e4105eb829ec451a795a237` (425,589 bytes). build.py now writes LF, so the printed md5 matches the file on Windows too.
- **`content-bundle.js`** md5: `59f68a1d102ad8828f4a051b94640d09` (241,461 bytes)
- **per-track words:** sql ~3775, python ~3919, javascript ~5582, rust ~3938

### Fixed: grading integrity

- **JavaScript and Python are graded on the page.** Workers run setup + learner code and return values only, over a private `MessagePort`; they never see the expected value. Python uses a random per-call nonce and restores builtins from a boot snapshot before every run.
- **The JS worker can no longer be talked into a pass.** All five audit bypasses are closed (overwriting `deepEq`, forged `postMessage`, reading the marker, a top-level `return` of a read object, `Math["po"+"w"]` past `forbidden`), plus `Function.prototype.caller` / `prepareStackTrace` seal hunts. `forbidden` is token-aware and also refuses computed, aliased and `globalThis.`-prefixed access, `eval`, `Function` and `.constructor`.
- **SQL accepts one statement.** `SELECT *…; SELECT name…` used to pass on the first result set; more than one result set is now rejected with "submit a single statement". Trailing `;` and comments are fine.
- **Stored XSS through progress import is closed.** Imported activity is whitelisted and coerced, and every activity/ticker interpolation is escaped.
- **Pyodide SRI covers what runs.** `pyodide.js` and `pyodide.asm.js` are fetched with sha384 and run from Blob URLs; the wasm, stdlib and lock file are checked too (`PYODIDE_SRI`).
- **CSP:** `'unsafe-inline'` is gone from `script-src` (build.py injects the inline script's sha256), jsDelivr is pinned to `/pyodide/v0.29.5/full/`, and inline `on*` handlers are removed. `'unsafe-eval'` stays (the JS grader evals learner code).

### Fixed: Rust grader

- **Canonical answers that did not compile.** `filter(|&w| w > 0.0)` on `.iter()` is E0308 (filter's closure gets `&&f64`); `rs_int_05/09` keys and hints now use `|&&w|`, accepting `|w| **w` and `|&w| *w`. `map`/`fold` no longer accept the non-compiling `|&&x|` and now accept `|x| x * x`.
- **Answer and key are canonicalised the same way:** string literals hidden, `use`/attributes/`pub` dropped, inline format args, turbofish ⇄ `let` annotation, `where` folded, closure parameters renamed, commutative `*`/`+` and non-overlapping match arms sorted, `return x` ⇄ `x`, `;` after unit statements optional. Type annotations a learner writes are checked against the type the code actually has (`closure_types`, `let` types) instead of being dropped. `free_names` lets learners rename identifiers the prompt does not fix.
- **Question fixes:** `rs_ama_02` accepts `String::from("Hello")` without an annotation, `rs_int_01` accepts `&[i32]`, `rs_mas_07` uses `#[unsafe(no_mangle)]`, `rs_mas_09` accepts `total_cmp`, `rs_mas_10` accepts `.zip(b)`, and the exp-tier questions no longer grade names the prompt never gave.
- **Result on the audit corpus:** 61 of 62 correct idiomatic answers accepted (was 8) and 0 of 8 non-compiling answers accepted (was 6). QA cases: 239 accept / 162 reject (was 168 / 151).
- **Content:** filter vs map closure shapes, when `move` is needed, float literal defaults, the `;` rule, Edition 2024 FFI (`#[unsafe(no_mangle)]`, `unsafe extern`), and short notes on let-else, `where`, async fn in traits, async closures and `total_cmp`.

### Fixed: SQL, Python and JavaScript content and questions

- **No lesson snippet passes a graded question any more.** About 40 example, concept and cheatsheet blocks across the four tracks did; each now teaches the same idea with different names, tables or shapes.
- **SQL:**
  - `sql_exp_02` prompt matches its key.
  - Prompts that need `SELECT *` say "(all columns)".
  - `sql_exp_05` now ranks over tied data, so DENSE_RANK is actually tested.
  - `sql_exp_09`'s threshold makes the WHERE shortcut fail.
  - `sql_mas_01` is a new CTE question rather than a repeat of `sql_int_06`.
  - Hints that were the full answer are now nudges.
  - Teaching-text corrections:
    - type affinity
    - a row predicate in HAVING is *wrong* in SQLite, not slow
    - the default window frame includes tied rows
    - FROM is optional
    - LIKE is ASCII case-insensitive
  - The cheatsheet gains FILTER, RETURNING, UPSERT, STRICT and JSON `->>`.
- **Python:**
  - Hidden checks stop pasted literals and skipped techniques: am_03/04, int_02/05/06, exp_03, mas_02/03/05/07/08/09/10.
  - `py_intro_05` and `py_exp_10` prompts clarified.
  - Content fixes:
    - the `namedtuple` syntax error
    - lost `p['team']` brackets
    - fib call counts
    - iterators vs iterables
    - `nonlocal` is for rebinding
    - optimizer `param_groups`
    - `functools.wraps` and `functools.cache`
    - runnable Master Example 2
  - The cheatsheet gains `match`, `:=`, type hints, `with` and `{x=}`.
- **JavaScript:**
  - Prompts that demand a method now enforce it with `forbidden` (no loops for am_01/02/03/09, no `await` for exp_03, real concurrency for int_06).
  - `js_exp_04`'s fake fetch has `ok`/`status`, so the taught pattern passes.
  - Corrections:
    - reduce on an empty array throws
    - an awaited rejection throws at the `await`
    - Float32Array reads return a Number
    - ASI, JSON and `Promise.all` wording
  - The "this binding" section is rewritten to match `js_mas_07`.
  - The cheatsheet gains `??`, `.at()`, `toSorted`/`with`, `Object.groupBy`, `structuredClone`, iterator helpers, `Promise.withResolvers`, Set methods and `Promise.try`.
- **Failure feedback shows `NaN`, `undefined`, `Infinity` and `-0` as themselves.** It used to show `null`, which hid `js_mas_07`'s whole lesson.

### Fixed: terminal and engines

- **Wrong answer or Ctrl+C:** after either, the caret stays at the end of the preserved answer; retyping used to prepend.
- **SQL in a worker:** sql.js runs in `sql-worker.js` with a 4s cap. A runaway recursive CTE no longer freezes the tab, and Ctrl+C aborts it. A first load slower than 30s fails with a retryable message instead of restarting in a loop.
- **Input while busy:** while a grade or run is in flight, only Ctrl+C is accepted. Typing `exit` mid-grade used to leave and then re-enter the track.
- **Copy:** Ctrl+C with text selected copies instead of aborting or exiting.
- **Python abort during load:** a Ctrl+C while Python is (re)loading no longer drops it to pattern-match mode for the rest of the session.
- **Emoji and CJK:** the line editor works by code point and measures wide characters, so editing them no longer splits surrogate pairs.
- **JS time cap:** the documented 3s cap is enforced (only an 8s outer cap existed).
- **Service worker:** `content-bundle.js`, `pyodide-worker.js` and `sql-worker.js` load with content-hash `?v=` URLs, so a deploy can no longer serve a new page with an old bundle or worker.
- **Accessibility:**
  - `:focus-visible` on the rail tabs and action buttons.
  - Shift+Tab (or Esc then Tab) leaves the terminal.
  - The ticker is `aria-hidden` and pauses on hover and focus.

### Added: guardrails

- `tests/answer_leak.mjs` grades every lesson code block against its track's questions and fails CI on a leak.
- `tests/rust_compile_gate.py` compiles every Rust key and accepted variant with `rustc` in a new CI job, and requires an `intentional` reason on any reject that compiles. `--playground` runs it without a local toolchain.
- `tests/rust_engine_parity.py` checks the JS RustEngine against its Python port (2002 inputs).
- `tests/engine_regress.mjs` (headless Chrome) covers the terminal fixes, both sandboxes, the SQL/Python workers, CSP and the service worker.
- `.gitattributes` keeps text files LF. The CSP hash is computed over LF text, so a CRLF checkout would block the page script.

### Known limitations

- **IME and emoji-picker input:** xterm's `screenReaderMode`, enabled in v4.0.5, ignores `insertText` input events. Typing works, but some IME and emoji-picker input does not reach the terminal. A setting to toggle screen-reader mode belongs with the redesign.
- **Rust:** still a canonical-form matcher. A correct program in a shape it does not cover can be marked wrong.
- **Unenforced techniques:** SQL `exp_03` (subquery) and `mas_01` (CTE) name a technique the grader cannot enforce.

---

## [v4.0.5] — 2026-09-28

Review fixes. The terminal shell, SQL, and JavaScript no longer depend on a CDN. Python loads only when that track starts, runs in a worker, and can be aborted. Rust accepts type ascriptions and comments. Progress import is validated.

### Build artifact

- **`index.html`** md5: `9bce02d9792dad5f28c038936f795e41`
- **size:** 324,183 (build.py character count) / 325,552 bytes (`wc -c`)
- **`content-bundle.js`** md5: `2306bbe6dd04074f1445d349dc57495f` (203,973 bytes). Lessons are no longer inlined into `index.html`.
- **per-track words:** sql ~3160, python ~3465, javascript ~4605, rust ~3466

### Fixed

- Python `None` is compared as `null`, so `py_exp_04` accepts its reference answer and the Master tier unlocks.
- Python runs in `pyodide-worker.js`. Ctrl+C and a 5s wall terminate the worker. The tab does not freeze.
- A progress file without `completed` (object) and `activity` (array) is rejected before save. A bad `localStorage` value resets to an empty profile.
- The header starts at LOADING and becomes ONLINE only when the shell and SQL are up. A blocked jsDelivr shows DEGRADED and leaves the terminal usable. Python stays idle until that track opens. Hovering or focusing Start Python starts the download without flipping the header to LOADING.
- GARAGE and PORTFOLIO link to the live sibling sites. There is no Budget product, so that pill is gone.
- JavaScript `fetch` is removed on the worker prototypes as well as `globalThis`. The page sets a Content-Security-Policy. `'unsafe-eval'` stays because the grader runs learner code.
- The Rust grader strips comments and accepts an extra `: Type` on the user's side. The existing 319 cases still pass. A missing semicolon is reported only when the semicolon is actually missing.
- The first screen has a start button per track. Inside a track, Enter runs a one-line command such as `hint` or `exit`.
- Cheatsheet prose lines in a paragraph merge. The hint is not printed on the question card. Submit is Ctrl+Shift+Enter.
- Session attempt counts persist. Migration keeps JavaScript and Rust progress.
- Assertion expressions may `await`, so the JavaScript questions that check an async call can be graded.

---

## [v4.0.4] — 2026-07-06

Patch release. Completes the terminal line editor's resize handling: a mid-edit window resize now re-anchors cleanly with **no leftover duplicate** — the cosmetic remainder v4.0.2 left after it removed the resize data-loss. Line-editing / boot JS only; all four per-track content bundles are byte-identical to v4.0.3.

### Build artifact

- **`index.html`** md5: `3c7b3b2b155fe6e1ed08979c771e6354`
- **size:** 516,133 (build.py char count, consistent with prior entries; 517,528 bytes via `wc -c`)
- **per-track bundles:** all four byte-identical to v4.0.3 (`aeeb9113…` / `7e727096…` / `f28fcdd2…` / `54f7ec93…`).

### Fixed

- **Resize mid-edit left a cosmetic duplicate of the current line (the v4.0.2 follow-up, now complete).** On a width change, xterm reflows the wrapped input in place (the screen stays correct), but the app's redraw anchor was reset to `0`, so the next redraw anchored at the cursor's row and left the rows above it as a duplicate. Fix: on resize, re-sync the anchor to the cursor's *true* physical row at the new width (`_physRow(cursorPos)`, which reads `term.cols` live post-`fit()`) instead of `0` — the next redraw then erases from the real block top. Also removed the now-stale v4.0.2 comment that described the anchor-reset mitigation. Browser-confirmed: resize mid-edit (including across a wrap boundary) leaves no duplicate and never erases the question text above. Falls back safely to the v4.0.2 anchor-reset if the model can't compute a row. This closes the resize follow-up: v4.0.2 removed the resize *data-loss*, v4.0.4 removes the residual *cosmetic* duplicate.

---

## [v4.0.3] — 2026-07-06

Patch release. Adds command-history in-progress-line preservation to the terminal line editor (bash/zsh behavior). Line-editing JS only — no content, question, or grading changes, so all four per-track content bundles are byte-identical to v4.0.2.

### Build artifact

- **`index.html`** md5: `0af8495326bbadbbe359562e1405d8c5`
- **size:** 515,950 (build.py char count, consistent with prior entries; 517,343 bytes via `wc -c`)
- **per-track bundles:** all four byte-identical to v4.0.2 (`aeeb9113…` / `7e727096…` / `f28fcdd2…` / `54f7ec93…`).

### Fixed

- **History navigation discarded your in-progress line.** Up/Down navigate command history, but the unsubmitted line you were typing wasn't preserved — pressing Up replaced (and lost) it, and Down returned to an empty prompt rather than your working text. Fix: stash the in-progress line when history nav leaves the working line (first Up), restore it when Down returns to the bottom (matching bash/zsh), and clear the stash on a new submission. Verified with a 10-case logic test (stash-on-leave, restore-on-return, no-op at both bounds, submit clears).

### Known issues / follow-up

- **Full resize-reflow re-anchoring (v4.0.4 candidate, low priority).** v4.0.2 removed the resize erase-above (data-loss); a resize mid-edit can still leave a *cosmetic* duplicate of the current line. A complete fix re-anchors/redraws to the reflowed screen.

---

## [v4.0.2] — 2026-07-06

Patch release. Fixes the pre-existing line-**wrap** cursor bug (flagged in v4.0.1's known issues) with a width-aware physical-row cursor model, plus two edge fixes from an adversarial audit and the `println!` cheatsheet gap. Browser-confirmed (wrap + resize spot-checks).

### Build artifact

- **`index.html`** md5: `220403c888b86e76c42ccff716481724`
- **size:** 515,372 (build.py char count, consistent with prior entries; 516,765 bytes via `wc -c` — delta is multi-byte UTF-8)
- **per-track bundles:** sql / python / javascript byte-identical to v4.0 (`aeeb9113…` / `7e727096…` / `f28fcdd2…`); rust new (`54f7ec93…`) — the cheatsheet gained a MACROS section.

### Fixed

- **Line-wrap corruption in the terminal line editor (HIGH — the v4.0.1 known issue).** A logical line longer than the terminal width wraps onto multiple *physical* rows, but the cursor model counted logical lines only (no `term.cols` awareness), so long lines garbled/duplicated on left-arrow and desynced the cursor. Fix: a wrap-aware physical-row model — new helpers `_cols` / `_prefixLen` / `_lineRows` / `_physRow` / `_physCol` / `_physTotalRows` (deferred-wrap aware: a line of exactly `cols` chars occupies one row); `redrawInput`, `_moveCursorToPosition`, and the insert/backspace/Enter fast paths all count physical rows. Verified with a deferred-wrap terminal-grid emulator across 12 scenarios (non-wrap regression + wrap/edge incl. the exact-`cols` boundary and backspace-across-wrap), an independent adversarial audit that built its own emulator and confirmed the core model, and a real-browser spot-check.
- **Backspace off-by-one at the exact-fill wrap boundary (audit finding).** The fast `\b \b` path is ambiguous when a line fills a physical row exactly (`\b` from a pending-wrap cell varies across xterm versions). Fix: strict `<` guard — fall through to a full redraw at that boundary (always correct).
- **Resize mid-edit could erase output above the input (audit finding).** After a width change xterm reflows wrapped lines, leaving the tracked cursor row stale; the next redraw could overshoot above the prompt and erase the question. Mitigation: reset the redraw anchor on resize so the next redraw can't move up past the prompt. Worst case now is a cosmetic duplicate of the current line, re-synced on the next keystroke (full reflow re-anchoring is v4.0.3).

### Added

- **`println!` in the Rust cheatsheet.** A MACROS section (`println!` / `format!` / `vec!`, the `!`-marks-a-macro concept) — previously `println!` was taught in the tier content and graded (`rs_intro_04`) but absent from the whole-language reference.

### Known issues / follow-up (v4.0.3)

- **Full resize-reflow re-anchoring.** The v4.0.2 mitigation prevents the erase-above data-loss but can leave a cosmetic duplicate of the current line after a resize mid-edit; a complete fix re-anchors/redraws to the reflowed screen.
- **History in-progress-line preservation.** Up/Down navigate command history, but the in-progress (unsubmitted) line isn't stashed/restored the way bash/zsh do — pressing Up discards what you were typing, and Down returns to an empty line rather than your working text. Pre-existing; a small enhancement.

---

## [v4.0.1] — 2026-07-06

Patch release. Fixes a critical multi-line cursor bug in the terminal's line editor (reported against v4.0), plus a minor caret jump on the Hint button. No content, question, or grading changes — the fixes are entirely in `TerminalApp`'s line-editing JavaScript (template body), so all four per-track content bundles are byte-identical to v4.0.

### Build artifact

- **`index.html`** md5: `9277a3dd57e6981a3eb23bef9a93ef6a`
- **size:** 510,799 (build.py char count, consistent with prior entries; 512,176 bytes via `wc -c` — delta is multi-byte UTF-8)
- **per-track bundles:** sql / python / javascript / rust all byte-identical to v4.0 (`aeeb9113…` / `7e727096…` / `f28fcdd2…` / `e95604cf…`) — the fix touches no content.

### Fixed

- **Left-arrow in multi-line input deleted lines of output above the input (critical).** `redrawInput()` moved the cursor up `renderedLines - 1` rows to return to the prompt row, assuming the physical cursor was on the *last* rendered row. But `_moveCursorToPosition()` parks the cursor on an *upper* row as soon as a left-arrow (or Home/kill) crosses a line boundary; the next redraw's blind move-up then overshot *above* the prompt, and its `\x1b[J` (erase-to-end-of-screen) destroyed the printed question/instructions. Fix: track the cursor's actual physical row in a new `renderCursorRow` field and move up by that, updating it wherever the cursor is repositioned (constructor, `writePrompt`, end of `redrawInput`, the `_onEnter` fast path). Verified with a deterministic terminal-grid model across 6 keystroke scenarios (instructions survive, rendered input matches the buffer, cursor lands correctly) plus an independent adversarial audit that reproduced the original trace and confirmed the fix resolves it.
- **Hint button snapped the caret to the start of the buffer (minor).** `showHint()` called `writePrompt()` (which resets `cursorPos` to 0) then redrew, so the caret jumped to column 0 of a multi-line buffer. Fix: restore `cursorPos` to the end of the preserved input before redraw (mirrors the incorrect-answer path).

### Known issues / follow-up

- **Line-wrap corruption (pre-existing since v3.7, HIGH — scoped as the next patch).** Long logical lines that wrap onto multiple *physical* terminal rows are not accounted for: the cursor model counts one logical line (`\n`) as one physical row and has no `term.cols` awareness anywhere in the input path. A left-arrow on a wrapped line garbles or duplicates it and desyncs the cursor. Realistic on narrow/mobile terminals with long queries. Not a regression (predates the Rust track). Surfaced by the v4.0.1 audit; the fix needs a width-aware physical-row model and its own verification harness — deferred to v4.0.2.

---

## [v4.0] — 2026-06-22

Adds **Rust** as the fourth track — and the first graded by pattern-matching rather than execution. No sandbox, no runtime: a `RustEngine` normalizes the submission and compares it against a canonical structure with an alternatives mechanic, refining failures through grammar-lite tag-driven messages. Complete track: 50 questions across 5 tiers, a 6-file content tree, and `start rust` wired through the UI.

### Build artifact

- **`index.html`** md5: `97614561a6e9e885c9398de1531eb3a7`
- **size:** 509,223 (build.py char count, consistent with prior entries; 510,596 bytes via `wc -c` — delta is multi-byte UTF-8 in the template)
- **build pipeline:** Symmetric across all four tracks. `build.py` now iterates `("sql","python","javascript","rust")`; the qid-extraction regex was widened to match Rust's quoted-key `"id":"rs_..."` form alongside the legacy bare-key `id:'...'` form (all 200 qids now extract, 50 per track).

### Per-track bundle audit (vs v3.10)

| Track | v4.0 md5 | v3.10 reference | Expected |
|---|---|---|---|
| sql | `aeeb91131bf238fb34e6cacd0c949390` | `aeeb91131bf238fb34e6cacd0c949390` | ✅ byte-identical (no SQL content changed) |
| python | `7e7270968e5d7ca25f919f03c76aa828` | `7e7270968e5d7ca25f919f03c76aa828` | ✅ byte-identical (no Python content changed) |
| javascript | `f28fcdd26a2a6aacf321ba6569fdfff5` | `f28fcdd26a2a6aacf321ba6569fdfff5` | ✅ byte-identical (no JS content changed) |
| rust | `e95604cf32b3ebc51540da5f36cfb10a` | — | new (cheatsheet + 5 tier files) |

The full `index.html` md5 will differ from v3.10 because the template body gained the `start rust` wiring, the v4.0 version stamps, and the embedded Rust content bundle. The three existing tracks' content bundles are expected byte-identical to v3.10 (their source markdown is untouched) — confirmed by the task-11 per-track audit, same method as v3.10's audit vs v3.9.

### Headline result

**The Stage 2 grader graded the entire 50-question bank without a single modification.** The pattern-match-plus-grammar-lite architecture locked in Stage 1 held from boolean binding (`rs_intro_01`) through a dot-product forward-pass (`rs_mas_10`) across all five tiers — no engine change, no alternatives-mechanic change, no build.py grading change across the 40 questions added in Stage 3. The staged design (Stage 1 paper spec → Stage 2 representative slice + harness → Stage 3 full authoring) was validated: the spec was right.

### Added

- **`RustEngine`** (pattern-match grader, no execution) — grades in order forbidden → required → structure-with-alternatives, then refines structure-mismatch failures with grammar-lite tag-driven messages (mutability, missing `;`, borrow-syntax, missing `for <Type>`). Whitespace normalization is string/char/lifetime-aware. Alternatives substitution is whole-token, longest-match-first, single-pass.
- **`RUST_ALTERNATIVES_LIBRARY`** — five named equivalence groups (`CLOSURE_DEREF_VARIANTS`, `NUMERIC_LITERAL_SUFFIXES`, `STRING_TYPE_VARIANTS`, `ITER_COLLECT_VARIANTS`, `RESULT_PROPAGATION`).
- **50 Rust questions** across 5 tiers (10 each): Introductory (let/mut, types, println!, Vec, tuples, if/else, match, fn), Amateur (Vec/String/Option/Result, if let, match-on-Option), Intermediate (ownership/borrowing, iterators, closures incl. closure-deref), Experienced (traits, generics, lifetimes-in-context, Result+`?`), Master (async/.await, smart pointers, unsafe/FFI, and the `rs_mas_10` dot-product capstone).
- **Rust content tree** in `src/content/rust/` — `cheatsheet.md` (~608 words) plus 5 tier files (~2,800 words total), `<<tag>>` syntax, with ASCII ownership diagrams in the cheatsheet and Intermediate tier file.
- **`start rust` wired into TerminalApp** — `RustEngine` constructed at boot and routed via the engine-selector ternaries; rust added to the KPI rollups, left rail, ticker, cmdGoto, reset counts, footer engine-status, and the help/usage/placeholder text.
- **`RUST_QUESTION_TAGS`** closed-set lint in `build.py` (from Stage 2) and the `rust words` build-summary line.

### Fixed

- **Two latent JavaScript bugs**, surfaced by wiring rust parallel to js:
  - `cmdStart` usage string read `Usage: start <python|sql>` — never updated when JS shipped in v3.9. Now `<python|sql|javascript|rust>`.
  - `cmdReset` computed `jsDone` but never summed it into the total or the warning message (only PYTHON + SQL counted) — under-reporting JS completions since v3.9. Now sums and lists all four tracks.

### Verified

- **QA harness** (`tests/qa_harness.py`): **168 accept / 0 fail, 151 reject / 0 fail** across all 50 questions. Permanent regression home; reused by v4.1.
- **Content sweep** (all 6 files): rendered-output stray-marker scan = 0; block-level zero-accept = 0 across all 20 worked examples (no example's code grades as a correct answer to any question in its tier); targeted lint = 0.
- **build.py --check**: Lint clean with rust in the track loop; 200 qids extracted.
- **Ship-gate verification (task 11, complete):** full JS↔Python grader parity — 319 cases (168 accept + 151 reject), 0 disagreements (the JS `RustEngine` from the shipped artifact agrees with the Python grader on every case); sabotage test on `rs_mas_10` (capstone) — breaking the canonical (`x * y`→`x - y`) flips all 5 accept cases to fail, revert clean; per-track bundle md5 audit — SQL/Python/JS byte-identical to v3.10, rust new (table above); browser smoke test — **PASS** (architect-confirmed, screenshot evidence): `start rust` routes to a Rust question (not JS), the v4.0 banner + four-track usage string render live, left-rail/ticker/KPI show RUST (TOTAL 0/200), the cheatsheet ASCII ownership diagram renders with zero stray `<<`/`>>` markers, and the full grade→reject-with-grammar-lite-reason→accept→advance loop runs on `rs_intro_01`.

### Documented

Reusable authoring principles distilled from the sprint (the detailed per-question record lives in `docs/v4.0-authoring-notes.md`):

- **Required-vs-alternatives boundary.** When a token has accepted variants, put the *invariant prefix* in `required` and let `alternatives` handle the parametrization — the grader checks `required` before substituting alternatives, so a parametrized token in `required` makes the alternative dead code (a correct answer fails). The dominant authoring pitfall — appeared eight times across the bank; the mode of resolution improved monotonically from harness-caught (through the fifth, `rs_exp_09`) to self-caught pre-insertion to avoided-by-construction for the capstone. *(worked examples: `rs_int_04` and `rs_exp_09` harness-caught; `rs_mas_10` avoided by construction)*
- **A library group's equivalence claim is tier-relative — and this is the one error class the harness cannot catch.** Forms equivalent at a "get-the-value" tier can be semantically distinct at a "handle-the-failure" tier. `RESULT_PROPAGATION` treats `?` ≈ `.unwrap()` ≈ `.expect()`, but `?` *propagates* while the others *panic* — opposite behavior. A wrong answer using the mismatched form would pass the harness silently while teaching a falsehood; only author judgment guards this. *(worked example: `rs_exp_10`, which uses no alternatives and adds a teaching-reject)*
- **Lint verifies structure, not rendered correctness.** Two gaps proved this: `build.py` didn't lint rust content until the track joined the build loop, and a tag malformed into literal text (`<<amber>` with a single `>`) renders raw markup yet passes lint with zero errors (no tag opened, nothing unbalanced). The detector is a rendered-output stray-marker scan, not the lint. *(worked example: `tier-intermediate` EX4, caught before disk)*
- **Nested-generic discipline: no adjacent `>>` in rendered visible text.** Dual purpose — render-safety (`>>` collides with the `<<tag>>` close) and detector-trustworthiness (a legitimate `>>` makes the stray-marker scan unable to tell good from malformed; the binding reason, since it holds even where rendering is fine). Teach inherently-nested types via *inferred code* (`Rc::new(vec![...])`, not `let x: Rc<Vec<f64>>`). *(worked example: `tier-master`)*
- **Capstone selection is structure-tolerance-constrained in a pattern-match track.** With no execution, the capstone is graded by structure compare, so it must fit one clean structure string — dot product (`zip().map().sum()`) fit; embedding+cosine-similarity would have strained it. *(worked example: `rs_mas_10`)*
- **Cross-language-habit catch is a deliberate through-line, Intro→Master.** The grader flags "your previous language's idiom is wrong here" at every tier: lowercase booleans, explicit `mut`, `.len()` not `.length()` (Intro); postfix `.await` not prefix (Master).

### Known issues / v4.1 candidates

- **2-of-5 library-group coverage.** Only `NUMERIC_LITERAL_SUFFIXES` and `CLOSURE_DEREF_VARIANTS` are exercised by v4.0 questions. `RESULT_PROPAGATION` is deliberately unused (mis-scoped — see Documented; v4.1 should rename it `RESULT_VALUE_EXTRACTION` or split panic-forms from `?`). `STRING_TYPE_VARIANTS` and `ITER_COLLECT_VARIANTS` are unused because no question's prompt scope needs them — not forced in, to honor "structure matches the prompt." All three are authored, tested, and available for v4.1.
- **qid cross-references in Rust content deferred.** The widened qid regex now makes `<<qid:rs_...>>` references valid, but the content ships without them (the JS track has them). A post-v4.0 polish pass, not load-bearing.
- **Math-operator errors fall to "structure mismatch."** Grammar-lite has no arithmetic-intent rule, so `x + x` vs `x * x` (sum-of-doubles vs sum-of-squares) gets the generic structure diff. A documented boundary of pattern-match grading, not a fixable gap — arithmetic intent would need partial execution.

---

## [v3.10] — 2026-05-06

Consolidation pass between v3.9 and v4.0. Pure technical-debt cleanup — no new tracks, questions, or features. The four items below were planned in v3.9's `[Unreleased]` section as prerequisites for Rust authoring; all four are done and verified.

### Build artifact

- **`index.html`** md5: `7f55f5c1045b0068a378d58b79b23478`
- **size:** 375,635 bytes (vs v3.9's 374,334; +1,301 bytes from version-string changes, four question rewrites, and the SQL bundle being rebuilt from source rather than overlaid)
- **build pipeline:** Symmetric across all three tracks. `build.py` reads `src/content/{sql,python,javascript}/*.md` and concatenates into `index.html` via `src/index.template.html`. The v3.9 two-step "build then overlay SQL bytes from v3.8b" workflow is gone.

### Per-track bundle audit (vs v3.9 reference)

| Track | v3.10 md5 | v3.9 reference | Status |
|---|---|---|---|
| sql | `aeeb91131bf238fb34e6cacd0c949390` | `aeeb91131bf238fb34e6cacd0c949390` | byte-identical (reconstructed from ANSI → markdown, rebuilds cleanly to v3.9 bytes) |
| python | `7e7270968e5d7ca25f919f03c76aa828` | `7e7270968e5d7ca25f919f03c76aa828` | byte-identical (only the source markdown's tag-token bytes changed; rendered ANSI/HTML output is unchanged) |
| javascript | `f28fcdd26a2a6aacf321ba6569fdfff5` | `f28fcdd26a2a6aacf321ba6569fdfff5` | byte-identical (same — content bundle is cheatsheet + tier prose + examples, not the question array; question reframings live in template body) |

The full `index.html` md5 differs from v3.9 because Q26/27/29/47's prompt strings and Q47's setup live in the template's `QUESTIONS.javascript` array, which is template body outside the content placeholder. The track content bundles themselves are unchanged byte-for-byte.

### Added

- **`build.py --migrate-tags`** — one-shot migration tool that walks every content file under `src/content/` and rewrites legacy `[tag]...[/]` syntax to `<<tag>>...<</tag>>` in place, using a tag stack so legacy `[/]` closers get rewritten to the correct named `<</tag>>` closer. Idempotent; preserved in source for any future fork or contributor still on legacy syntax. Used once for v3.10's migration: 12 files, 2,586 tag tokens rewritten total.
- **`TAG_LEGACY_MODE` config** at the top of `build.py` (`"warn" | "error" | "off"`). Set to `"error"` as of v3.10 ship — anyone slipping back to legacy syntax now gets an immediate build failure.
- **`warn_legacy_tag_usage` lint** — scans every content file for legacy `[tag]` opens, `[/]` closes, and `[qid:...]` refs. Per-file finding cap of one to keep the report short during migration.
- **Dual-syntax inline parser** in `build.py`. Recognizes both legacy and v3.10 tokens during the migration window. After cutover (with `TAG_LEGACY_MODE = "error"`) the parser still handles legacy syntax mechanically, but the lint blocks any build that tries to use it.
- **Named-closer mismatch detection.** `<<amber>>foo<</dim>>` is now a structural error; the v3.10 closer carries the tag name explicitly so the parser can validate it. (Legacy `[/]` was anonymous, so this class of bug couldn't be detected.)

### Changed

- **Tag syntax** migrated across every content file. `[amber]...[/]` → `<<amber>>...<</amber>>`. Legacy `[a-z]{3,}` regex collided with code identifiers; the new `<<...>>` form has no overlap with any planned-track syntax. The lossy v3.9 workaround of using single-letter names in code examples (`p` instead of `prop` in Proxy traps) is no longer needed.
- **SQL source markdown reconstructed.** `.work/reconstruct_sql.py` walks the v3.9 SQL bundle's ANSI strings and emits markdown directly in `<<tag>>` syntax (skipping the legacy intermediate). Cheatsheet + 5 tier files. The reconstructed source rebuilds to a SQL bundle byte-identical to v3.9.
- **Q26 (`js_int_06`) reframed for ML-adjacency.** "Three async functions fetch_a/b/c" → "fetch_checkpoint_a/b/c", "their sum" → "total size in MB". Same Promise.all + destructure + sum skill; same numbers (10+20+30=60); binding renamed `total` → `total_mb`.
- **Q27 (`js_int_07`) reframed for ML-adjacency.** `status_counts` (Open/Closed/InProgress/OnHold) → `class_correct` (cat/dog/fish/bird). Same Object.values + reduce skill; same total (22); binding renamed `total_orders` → `total_correct`.
- **Q29 (`js_int_09`) reframed for ML-adjacency.** "Parse JSON for `count` property" → "await `predict_logits(input)` and return max logit, or null on rejection / NaN value". Same try/catch + validate-result + return-null pattern, now exercised against an async source and a numerical-instability case. Test cases cover happy path, Promise rejection, NaN in array, and a valid negative-logit case (so users don't accidentally filter on positive only).
- **Q47 (`js_mas_07`) redesigned.** v3.9's two-part contract (define `Counter.prototype.tick` AND bind `next_value` at top level) collapsed to a single free function `delayed_increment(start)`. Same lexical-scope-in-callbacks lesson, different angle: a regular `function(start) { return start + 1; }` inside `.then` shadows the outer-scope `start` with its own parameter, and since `Promise.resolve()` with no argument resolves to `undefined`, you get `NaN`. An arrow function with no parameter closes over the outer `start` cleanly. Smoke test verifies the gotcha: the documented naive implementation actually produces `NaN` as the prompt claims.
- **Version bumped** v3.9 → v3.10 in five places: `src/index.template.html` footer, mobile boot banner, desktop boot banner, `CONTENT BUNDLE` comment, and `README.md` badge.

### Fixed

- **Legacy `[a-z]{3,}` regex collisions** with code identifiers — addressed structurally by the syntax migration. v3.9 worked around `[prop]`, `[key]`, `[idx]` in JS Master content with single-letter renames; those workarounds are no longer necessary. Rust authoring will not hit the same problem with `[ref]`, `[mut]`, `[box]`, `[Vec]`, `[Option]`, `[Result]`. Smoke test confirms 12/12 collision-prone identifiers pass through as literal text under the new parser.
- **Asymmetric build pipeline.** v3.9 needed a manual SQL-overlay step because the source markdown was unavailable; v3.10's reconstruction makes `python3 build.py` a single-step build for all three tracks.

### Documented

- **Authoring conventions for `<<tag>>` syntax** captured in `README.md` — named closers required (`<<amber>>foo<</amber>>`, not `<<amber>>foo<</>>`); mismatched closer is a lint failure; legacy syntax rejected by build by default.
- **Reconstruction history** captured in `src/content/sql/README.md` — explains where the SQL source came from, links to `.work/reconstruct_sql.py` for any future need to redo it.
- **Process improvements for v4.0** carried forward as inline comments in `build.py` (the migration tool stays around for forks; `TAG_LEGACY_MODE` is the kill switch). The "tag-syntax decision before authoring" note from v3.9's `[Unreleased]` is now a settled fact rather than a deferred decision.

### Known follow-ups for v4.0

- The cheatsheet/tier markdown still cross-references Q29 (in JS Intermediate's JSON section, "See `<<qid:js_int_09>>`") and Q47 (in JS Master's `THE THIS BINDING GOTCHA` section, "See `<<qid:js_mas_07>>`") with text that's now slightly imprecise — Q29 is no longer specifically about JSON.parse, and Q47 is no longer specifically about `this` binding. Both references stay defensible because the questions still exercise the broader skill (try/catch around async work; lexical-scope-in-callbacks). Edits to the surrounding teaching prose were out of scope for v3.10. Sweep candidate during v4.0 authoring.

---

## [v3.9] — 2026-04-28

Adds JavaScript as the third track, with native in-browser execution and a complete content tree (cheatsheet + 5 tier files + 50 graded questions). Includes new sandboxing infrastructure for JS execution and a new `approx` assertion type for floating-point ML primitives.

### Build artifact
- **`index.html`** md5: `fb49ffa82ee4cf837bf490edc63507e3`
- **size:** 374,334 bytes
- **build pipeline:** Two-step. `build.py` produces a fresh bundle from `src/content/{python,javascript}/*.md`; the `sql` slice is then overlaid byte-for-byte from the v3.8b bundle (see "SQL overlay carry-forward" note below). Python rebuild was verified to be byte-identical to v3.8b's embedded Python bundle, validating the build pipeline against regressions.
- **SQL overlay carry-forward.** The SQL portion of the embedded `CONTENT_BUNDLE` was carried forward verbatim from v3.8b's pre-rendered bundle, NOT regenerated from source markdown. The original SQL `.md` source files were not available during the v3.9 sprint. `src/content/sql/README.md` documents this. **v3.10 prerequisite:** reconstruct the SQL source markdown from the bundle (mechanical reverse-conversion from ANSI back to `[amber]...[/]` form) so the build pipeline is symmetric across all three tracks. Do not begin v4.0 Rust authoring until this is done — different build semantics for different tracks would make Rust integration harder to reason about.

### Tier ML-flavor ratio (final tally)

| Tier | Target (P/A/E) | Actual | Status |
|---|---|---|---|
| Introductory | 100/0/0 | **100/0/0** | on target |
| Amateur | 60/20/20 | 70/10/20 | mild drift; defensible (kept domain framing for thematic continuity) |
| Intermediate | 30/30/40 | **60/0/40** | off target on adjacent-framing — flagged for v3.10 realignment |
| Experienced | 20/20/60 | 50/0/50 | classes-half pure-JS by necessity; ML half on target |
| Master | 10/10/80 | **40/10/50** | structural concepts (generators, Proxy, this-binding) earn pure-JS framing; minor adjacency miss |

P = pure-JS, A = ML-adjacent framing, E = explicit-ML primitive. v3.10 will reframe Q26 / Q27 / Q29 to bring Intermediate to target without changing the JS skill being tested.

### Added
- **`JsEngine` class** in `index.template.html` parallel to `PythonEngine` and `SqlEngine`. Each grading round runs in a fresh Web Worker spun up from a Blob URL. The Worker source is a UUID marker assignment followed by `boot.js` (sandbox + assertion runtime). Single-use workers ensure the 3000ms execution budget is per-question, not per-session.
- **Sandbox at boot** — the Worker deletes network APIs (`fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `importScripts`, `BroadcastChannel`), persistent storage (`indexedDB`, `Cache`, `caches`), and `Notification` before any user code runs. `crypto` and `performance` are allowlist-trimmed; `Worker` construction is denied via Proxy (typeof check still returns `'function'`). `MessageChannel` retained per the v3.9 review. Marker-gated message handler drops any postMessage that doesn't carry the per-worker UUID.
- **`approx` assertion type** for floating-point ML primitives. Three forms: scalar (binding name + `tol`), array (flat array + `tol`), expression (read expression + `tol`). All require explicit `tol` (no default — inconsistent tolerances make grading feel arbitrary). NaN and ±Infinity always fail; shape mismatches fail before numeric compare. Optional `forbidden:[...]` companion field for "implement X without Y" questions. Failure detail format: `expected v ≈ 0.665200 (±0.001)\n   got      v = 0.700000 (Δ=0.0348)`.
- **`QUESTIONS.javascript`** — 50 questions across 5 tiers. Q1–Q10 introductory (variable bindings, simple collections, console.log, template literals). Q11–Q20 amateur (array methods, destructuring, default args, spread, light ML: one-hot, argmax). Q21–Q30 intermediate (closures, async/await, JSON, Promise.all, try/catch, plus softmax, cosine similarity, dot product, euclidean distance). Q31–Q40 experienced (classes, inheritance, getters/setters, fetch idioms, plus vec_add, vec_mean, stable_softmax, tiny feedforward, cross-entropy). Q41–Q50 master (generators, Proxy, Float32Array, memoization, this-binding gotcha, plus embedding lookup, layer normalization, top-k, matvec, and Q50 capstone: nearest-embedding semantic search).
- **JavaScript learning content** in `src/content/javascript/` — `cheatsheet.md` (565 words) plus 5 tier files (concepts + 3 worked examples per tier, ~4047 words total).
- **`globalThis.<api>`-deletion lint** in `build.py` — scans fenced code blocks in JS content for references to sandbox-deleted APIs (`globalThis.fetch`, `self.fetch`, `window.fetch`, etc.). Fires only on JS track content; does not fire on prose mentions, only on code-block usage. A code block telling the user to write `globalThis.fetch(...)` would mislead them since that throws inside the worker.
- **JS engine status** in the footer (`engines · python: ready · sql: ready · js: ready`).

### Changed
- **Track loop in `build.py`** now iterates `("sql", "python", "javascript")` instead of `("sql", "python")`.
- **Build summary** prints `js words: ~N` alongside the existing SQL and Python word counts.
- **Twelve hardcoded `['python','sql']` literals** in the template promoted to include `'javascript'` (KPI rollups, completion checks, tier-progression rollover, cmdGoto track loop, etc.).
- **Engine ternary** `track === 'python' ? this.py : this.sql` rewritten as a chained ternary covering the third track: `track === 'python' ? this.py : track === 'sql' ? this.sql : this.js`. Three call sites updated.
- **`TerminalApp` constructor** takes a `js` parameter alongside `py` and `sql`. Construction call site at `new TerminalApp(...)` updated.
- **Engine wiring** at the boot path adds `const js = new JsEngine();` alongside `py` and `sql`. JsEngine is synchronous-ready after construction (no async load like Pyodide); it only fails if `Worker` or `Blob` are unavailable.
- **Version bumped** from v3.8b to v3.9 across boot banners, footer, CONTENT_BUNDLE comment, and README badges.

### Fixed
- **Indirect-eval scope leak** discovered during Q5 review: `(0, eval)` at global scope only leaks `var` declarations onto `globalThis`; `const`/`let` create script-scope bindings invisible to subsequent eval. Fix: collapse user-code execution and assertion reads into a single async IIFE so reads share scope with declarations. Top-level `await` works for free as a side effect. The IIFE constraint is documented inline at the top of `runUserCode` in boot.js.
- **`[prop]` tag collision** in tier-master content: `target[prop]` was being parsed as a markdown color tag (since `prop` matched the build.py tag regex `[a-z]{3,}`). Renamed to `target[p]` in two places. Lint now passes clean.
- **Q39 (tiny_forward) assertion was too loose**: original test case had both row outputs positive pre-ReLU, so a "skipped ReLU" answer accidentally passed. Replaced with a 4-row forward pass where Row 1 is negative pre-ReLU (catches the missing-ReLU bug). Single test case keeps the assertion expression a flat array (preserves `approx` type's "flat arrays only" rule).
- **Q36 (vec_add) and Q49 (matvec) used `approx` with nested-array `expected`**, which violates the locked spec ("flat arrays only; nested arrays must use `expression` + `deepEq`"). Switched both to `expression` type. Both questions use integer arithmetic with no float drift, so plain `deepEq` is correct.

### Documented
- **Authoring principle for assertion tightness**, captured as a comment block in `QUESTIONS.javascript`: *if an alternate solution demonstrates the same or adjacent skills, accept it (the prompt is the contract, the assertion is the verifier); if it demonstrates nothing, tighten the assertion; when in doubt, lean simpler*. Discovered during Q23 (JSON parse/stringify) review when a regex-shortcut alternate solution beat tightened assertions and tightening became a defensiveness exercise.
- **Approx-tolerance defaults**, captured at the top of `QUESTIONS.javascript`: `1e-3` for single softmax-class probabilities, `1e-4` for cosine similarity, `1e-2` for tiny feedforward logits, `1e-9` for one-hot integer casts. New tolerances need a documented reason — inconsistent tolerances make grading feel arbitrary to users.
- **Tier ML-flavor ramp** target ratios: Introductory 100/0/0 (pure-JS / ML-adjacent / explicit-ML), Amateur ~60/20/20, Intermediate ~30/30/40, Experienced ~20/20/60, Master ~10/10/80. Final tally landed at 100/0/0, 70/10/20, 60/0/40, 50/0/50, 40/10/50 — Intermediate and Master both off target on adjacent-framing; flagged as v3.10 calibration candidate.
- **`[a-z]{3,}` tag-regex compatibility** with v3.8a parser preserved. JS-specific variable names that happen to be 3+ lowercase chars (`prop`, `key`, `idx`) collide with the tag parser; the convention going forward is to use single-letter or non-purely-lowercase names in code examples.

---

## [v3.8b] — 2026-04-26

Authored real SQL and Python learning content into the v3.8a infrastructure, plus three small infra improvements pulled forward from v3.8a's handoff notes.

### Added
- **SQL learning content** in `src/content/sql/` — `cheatsheet.md` (whole-language reference) plus 5 tier files (concepts + 2-3 worked examples per tier).
- **Python learning content** in `src/content/python/` — same structure.
- **Multi-line tag support in build.py parser.** Tags can now span paragraphs; balance is checked at EOF rather than per-line. EOF-balance approach chosen over paragraph-grouping for simpler implementation.
- **Clickable `[qid:...]` references** in the cheatsheet/concepts panel. Click handler calls `cmdGoto(qid)` which prints a preview of the referenced question. Terminal-side click handling deferred to a future polish.
- **`cmdGoto` resolver** — looks up question by id across all tracks, prints prompt + assertion type. Acts as a lightweight "show me this question" command without changing track.

### Fixed
- **Concepts auto-show on tier rollover.** v3.8a's CHANGELOG framed this as "appears one beat late" but tracing `getCurrentTier` revealed intra-track tier transitions never hit the `q === null` branch at all (the function auto-rolls forward as soon as a tier hits `GATE_SIZE`). The real bug was concepts never appearing on rollover; the fix is in the question-served path via a new `_maybeAutoShowConcepts` hook tracking `shownConcepts` per track.

### Changed
- Tag-regex tightened from `[a-z]+` to `[a-z]{3,}` so Python indexing like `obj[i]`, `cache[n]`, `d[k]` passes through as literal text in code blocks. Side effect: 1-2 char tag names now silently pass through as literal — design future tag names with 3+ chars.
- ANSI header close-code emit order changed from `\x1b[22m\x1b[39m` to `\x1b[39m\x1b[22m`. Renders identically. Means v3.8b output is not byte-identical to a hypothetical v3.8a re-encoding; idempotent build claim now holds within v3.8b but not across versions.

### Documented
- README updated with content authoring conventions.
- Tier validation walkthrough documented for manual verification (not yet performed in browser; needs human pass).

---

## [v3.8a] — 2026-04-25

Infrastructure-only release introducing the learning layer foundation. No user-facing learning content yet — that lands in v3.8b. This version proves the architecture works end-to-end.

### Added
- **Build step:** `build.py` reads content files from `src/content/<track>/` and concatenates them into `index.html` via `src/index.template.html`. Idempotent — md5 stable across runs.
- **Content file format:** Markdown with `[amber]...[/]` style ANSI color tags. Parser supports the full color palette used in the terminal.
- **`build.py --check`** mode lints content without writing — catches unclosed tags, missing question references, code blocks over 15 lines.
- **Three new in-track commands:**
  - `concepts` — show current tier's concepts block (auto-shown on tier entry)
  - `cheatsheet` — open the language reference panel in the right rail
  - `examples` — walk 2-3 worked problems with `next` / `back` navigation
- **Right-rail tab toggle:** `[QUESTION] [CHEATSHEET]` — defaults to question, cheatsheet shows on demand.
- **Action bar gets a `📖 REF` button** alongside Run/Submit/Hint that toggles the cheatsheet tab.
- **Mobile fallback:** on narrow viewports the rail hides, so `cheatsheet` prints to the terminal output instead of the panel.

### Changed
- File structure: content now lives in `src/content/<track>/<file>.md`, `index.html` is a build artifact regenerated by `build.py`.
- `[qid:...]` references render as styled links in the panel (clickable wiring deferred to v3.8b).

### Known limitations (resolved in v3.8b)
- Tags must close on the line they open. Multi-line `[dim]...[/]` blocks not yet supported by parser.
- `[qid:...]` references are styled but not yet click-handled.
- `concepts` auto-show fires one beat late on tier unlock (next question served, not unlock event).

---

## [v3.7] — 2026-04-22

### Added
- Full line-editing support in the terminal:
  - `←` `→` arrow keys move cursor character-by-character (wraps across newlines)
  - `Home` / `Ctrl+A` jump to start of current line
  - `End` / `Ctrl+E` jump to end of current line
  - `Delete` removes character at cursor (forward delete)
  - `Ctrl+K` kills from cursor to end of line
  - `Ctrl+U` kills from start of line to cursor
- `cursorPos` state tracking in `TerminalApp`
- `_bufferIndexToRowCol()` and `_moveCursorToPosition()` helpers for cursor math
- Fast path for insert/backspace at end-of-buffer (no full redraw)

### Changed
- `onData` now parses a wider set of ANSI key sequences (Home, End, Delete, Ctrl+Arrow)
- Every `inputBuffer` mutation now paired with `cursorPos` update
- `_onEnter` inserts `\n` at cursor (could be mid-buffer, not just append)

## [v3.6] — 2026-04-22

### Added
- `Tab` key inserts 4 spaces for indentation in TRACK mode (maintains IDLE-mode tab-completion)

## [v3.5] — 2026-04-21

### Fixed
- Ctrl+Enter double-newline bug: keyboard handler now fully suppresses xterm's default Enter processing in TRACK mode. Every Enter press routes through exactly one code path.

## [v3.4] — 2026-04-21

### Fixed
- Duplicate `doSubmit` method from v3.2 was silently overriding the v3.3 implementation. Removed orphan.
- Dead `lastInput` field removed.
- Enter now unconditionally creates a newline in TRACK mode — meta-commands (`exit`, `schema`, `help`, etc.) execute only via ▶ RUN / Ctrl+Enter or ✓ SUBMIT / Ctrl+Shift+Enter.

### Added
- `_tryMetaCommand(buf)` helper unifying how meta-commands are recognized in both Run and Submit flows.

## [v3.3] — 2026-04-21

### Added
- Persistent action bar below the terminal with three buttons:
  - **▶ RUN** (amber) — previews query, preserves buffer for editing
  - **✓ SUBMIT** (green) — grades the current query
  - **💡 HINT** — shows hint for active question
- Keyboard shortcuts: `Ctrl+Enter` = Run, `Ctrl+Shift+Enter` = Submit
- Action-bar status pill showing `TRACK · TIER · Q N of 10`
- `action-btn` CSS with hover/active/disabled states
- `updateActionBar()` method on `TerminalApp`

### Changed
- Enter in TRACK mode is now a newline only (never grades)
- Typed `submit` command removed — use the button

## [v3.2] — 2026-04-21

### Added
- SQL in-track commands: `tables`, `describe <table>`, `peek <table>`
- `SqlEngine.preview()`, `listTables()`, `describeTable()`
- `PythonEngine.preview()` — runs code with stdout capture and assertion-target probe
- SQL result renderer: column-aligned table with up to 10 rows
- Continuation prompt `...>` for multi-line queries
- `writeContinuationPrompt()`, `redrawInput()`, `renderedLines` tracking

## [v3.1] — 2026-04-21

### Added
- Question bank expanded to 100 total: 10 per tier × 5 tiers × 2 tracks
- Cross-terminal nav pills in header (`GARAGE · PORTFOLIO · BUDGET · TRAINING`)
- ResizeObserver on terminal container for clean re-fit across breakpoints
- Customers 9 (Riley Evans) and 10 (Pat Zhao) added to seed with NULL phone for `IS NULL` questions
- `reset` command now shows concrete count of questions to wipe

### Fixed
- SQL engine rebuilds database before every evaluation to prevent DML leakage
- Ticker animation uses `translate3d` + `backface-visibility` for iOS Safari GPU layer fix

## [v3.0] — 2026-04-20

### Added
- Bloomberg-style multi-panel UI: left rail (tier watchlist + KPIs), center terminal, right rail (active question + schema + activity feed)
- Ticker tape scrolling across top
- Activity log tracking last 10 events (correct/incorrect/unlock/enter/exit/reset)
- Live KPIs: session attempts, accuracy, streak, session timer

## [v2.x and earlier]

- v2.1: iOS Pyodide hardening — 90s timeout, pattern-match fallback, DEGRADED state
- v2.0: Real Pyodide + sql.js execution, 5-tier rename (novice removed, master added), tab completion, command history, export/import
- v1.x: Initial terminal with xterm.js, string-match stub validation, basic progression

---

## Versioning

Ghost Training Terminal uses a loose SemVer scheme:
- **Major** bumps on significant architectural shifts (rare)
- **Minor** bumps on new tracks or major feature additions
- **Patch-style letters** (e.g. v3.8a, v3.8b) indicate split sub-versions that must ship together to complete a milestone

Each shipped version updates the `v3.X` string in:
1. `index.html` footer
2. `index.html` boot banner (both mobile and desktop variants)
3. `README.md` version badge
