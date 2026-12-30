# Ghost Training Terminal

[![CI](https://github.com/KaeJhee/training-terminal/actions/workflows/ci.yml/badge.svg)](https://github.com/KaeJhee/training-terminal/actions/workflows/ci.yml)
![version](https://img.shields.io/badge/version-v5.0.0-e8a020?style=flat-square)

**Live demo:** [kaejhee.github.io/training-terminal](https://kaejhee.github.io/training-terminal/)

![First screen, with a start button for each track](docs/screenshots/first-screen.png)

On a phone the same page is one terminal with tabbed sheets:
[mobile screenshot](docs/screenshots/mobile.png) (390 x 844).

| Ten steps from zero | A book for every track |
|---|---|
| ![The first steps in Python, for people who have never coded](docs/screenshots/beginner.png) | ![A page of the Python book, with its list of contents](docs/screenshots/book.png) |

A browser trainer for SQL, Python, JavaScript, Rust and C++, plus CUDA and
HIP specializations. Seven tracks, five tiers, ten questions each (350 total),
plus a 10-step Absolute Beginner tier per track for people who have never
written code, and a book with a glossary per track. Beside the tracks stand
three courses in Python and SQL: Databases and Data Cleaning, Testing AI Output,
and RAG: Answers from Your Own Documents.
What is new in v5.0.0, in plain words:
[release notes](docs/v5/RELEASE-NOTES.md).
It looks like a terminal. It is a practice tool, not a brokerage product and
not investment advice.

**How CUDA unlocks.** CUDA is a specialization that branches off C++. Its
start button, map band and palette entries are visible from the start but
locked: they open once your C++ track is past Intermediate (ten of ten
cleared in Introductory, Amateur and Intermediate). Clearing any CUDA question also keeps CUDA
open for good, so importing older progress never locks work you have done.
HIP opens the same way after CUDA Intermediate; while CUDA is still locked,
`start hip` points you at C++ first.
CUDA targets an Ampere-era baseline (`sm_80`) and the CUDA 12 runtime API:
grids, shared memory, streams and events, warp shuffles and WMMA tensor-core
fragments. Hopper and Blackwell features (thread-block clusters, TMA,
`wgmma`, FP8) are not covered.

## What you can do with it

- Start from zero: each track opens with Absolute Beginner, ten short items
  with a page to read before each new idea. Who knows the basics starts a track
  and takes the test-out exam instead (`exam`: 12 questions, 10 right opens Introductory).
  Progress from before v5.0 goes straight on to its next question.
- Read the book of a track: in a track, `book` opens it at the page for your
  question. `book python 1.4` opens that section from anywhere. Esc brings you
  back to the question with your half-typed answer. Six chapters each, one per
  tier, with pictures that move, small exercises and questions to check
  yourself. Nothing in a book is graded, and all seven are open from the start.
- Take the course Databases and Data Cleaning: `book data`, or the link on the
  first screen. Seven chapters: design tables, load messy files, fix them, match
  two systems, write checks, measure quality, and a project that you do alone,
  in seven steps. When a check fails, the page says what it expected, what came
  and, if it knows the mistake, the likely cause. SQL and Python run in the page,
  all data is invented, and nothing in it is graded or locked.
- Take the course Testing AI Output: `book evals`, or its link on the first
  screen. How good is what an AI tool says? Seven chapters: say what good means,
  build a test set, write checks in code, let an AI judge and judge the judge,
  tell better from lucky, decide and watch after the release, and a project of
  eight steps that tests a tool which writes SQL. No AI runs in the page: all
  answers are invented and saved. Nothing in it is graded or locked.
- Take the course RAG: Answers from Your Own Documents: `book rag`, or its link on
  the first screen. Let an AI answer from your papers, and prove it. Seven
  chapters: cut the papers, search by words, search by meaning, mix both, write
  the prompt and check the sources, and a project of seven steps that ends in one
  page: may the assistant start? The searches really run in the page. No language
  model does: its answers are invented and saved. Nothing in it is graded or locked.
- Look up a word: `glossary pointer` prints what it means, `glossary` opens
  the whole list.
- Pick a track and answer questions in the page. SQL runs in SQLite, Python
  runs in Pyodide, JavaScript runs in a Web Worker. Rust, C++, CUDA and HIP
  are checked against a canonical form. There is no compiler in the page.
- Read a short lesson and a language cheatsheet beside the question.
- Ask for a hint one step at a time: a nudge, then the concept, then the
  usual near miss.
- Come back to items you missed, or cleared only after a second hint, with
  `review` once a few other questions have gone by or the next day.
  `topics` shows how each topic went (also as a radar in the left rail),
  and `achievements` lists what you have earned on this device.
- Practice outside the tier order
  (each track joins once its Absolute Beginner tier is passed or tested out):
  - `sprint`: five random questions from the tiers you have unlocked,
    against the clock, with a best-times board.
  - `daily`: one question per open track, picked by date, with a streak.
  - `scratch`: free SQL, Python or JavaScript runs that are never graded
    (not Rust, C++, CUDA or HIP: those are pattern-graded).
  - `debrief`: time, attempts, accuracy and topics for the visit or the
    session.
- `stats` shows your own figures per track and tier: first-try rate, hints
  opened, tries per clear, most-missed items, the review queue, sprint bests,
  daily drills, time on task (counted only while the page is visible, at most
  2 minutes per pause) and accuracy over 7 and 30 days. `stats export` saves
  them as JSON and `stats export csv` as CSV. All of it is made and kept in
  this browser; nothing is sent anywhere.
- See SQL results as a table, point at the schema for column types and sample
  rows, and click a table or column to insert it at the cursor.
- Clear a tier to get a promotion record: rank insignia, how each of the ten
  items went (first try, retried, hint), and what the next tier covers.
  `rank` repeats it; `rank <track>` shows the whole track.
- Track every item on the mission map (three bands; HIP has its own). Ctrl+K opens a command palette.
- Settings: motion (full, reduced, off), glow, dark or paper theme, terminal
  font size, screen-reader mode.
- The code you type into a book or a project step is kept in this browser too,
  with the date a step was passed. "Download my work" on the contents page of
  a book, and below each project step, saves all of it for that book as one file
  you can read, and "Load a file" brings it back, on another computer too.
  Nothing is sent anywhere. A private window forgets it when you close it.
  `reset` leaves this code alone unless you say `yes all`.
- Progress stays in this browser (`localStorage`). `share` prints a short
  code for your completions and copies it (76 characters that start with `GT1-`,
  or 94 with `GT2-` once it carries Absolute Beginner progress);
  `import <code>` restores them in another browser. `export` / `import`
  still work with the full JSON. The code has a checksum to catch typos;
  it is not a signature and proves nothing about who did the work. Older
  codes still import: a v4.2 code (four tracks) leaves C++, CUDA and HIP
  progress alone, a v4.3 / v4.4 code (six tracks) leaves HIP progress alone,
  and the terminal says which tracks it replaced.

## How an answer is checked

| Track | What runs | What "correct" means |
|---|---|---|
| SQL | sql.js (SQLite, vendored), in a worker | Your result set matches the expected query. The database is rebuilt between the two. Submit one statement: two result sets are rejected. 25 questions also check the method, a column's name or a border case. |
| Python | Pyodide 314.0.8 (Python 3.14), in a module worker, loaded when you start Python | A variable, a printed line, or a call matches the expected value. Some questions run a second hidden input so a pasted literal does not pass, and where the task names a method (an f-string, a `while` loop), the answer has to use it. |
| JavaScript | A fresh Web Worker per attempt | Same idea, plus floating-point checks with an explicit tolerance. Questions that ask for a method (`map`, no loop, `await`) refuse another way. |
| Rust | No execution | Your answer and the key go through the same canonical form (closure parameter names, turbofish vs `let` type, operand order, match-arm order, `where` clauses, inline format args, trailing `;`), then are compared. A type annotation you write must be the right type. Every accepted form is compiled with `rustc` in CI. |
| C++ | No execution | Your answer and the key go through the same canonical form (C++17): `std::` where a `using` covers it, east/west `const`, init forms on scalars, operand order where it is exact, braces on one-statement bodies, `endl` vs `"\n"`, and similar. `auto` must deduce the key's type from your own initialiser. CI compiles every key, alternate and accepted form with g++ 13.3, and checks that each rejected form either fails to compile or carries a reason. |
| CUDA | No execution, no GPU | The C++ rules plus CUDA ones (qualifier order, default launch arguments, `dim3` trailing 1s, `cudaMalloc` casts, error-check macros). Ampere-era `sm_80`, CUDA 12. CI compiles every accepted form with nvcc 12.9. A specialization: opens after C++ Intermediate. |
| HIP | No execution, no GPU | The CUDA rules with HIP's names, plus HIP ones (`hipLaunchKernelGGL` as a launch, 64-bit lane masks, `warpSize` as the wave width, `HIP_SYMBOL`). ROCm 10.0, `gfx942`, wave64. CI compiles every accepted form with AMD's `amdclang++`. A specialization: opens after CUDA Intermediate. |

The page grades. A worker only runs your code and reports values back, so
code in an answer cannot declare itself correct.

Ctrl+C aborts a running SQL, Python, or JavaScript attempt. Runaway code is
stopped (SQL after 4 seconds, JavaScript after 3, Python after 5) and the
engine restarts. With text selected in the terminal, Ctrl+C copies.

## Honest limits

- **JavaScript is not a sealed sandbox.** `fetch` and the other network and
  storage names are deleted on the worker global and on its prototypes, and
  the page Content-Security-Policy limits connections to this site and the
  pinned Pyodide folder on jsDelivr. The JS grader uses `eval`, so
  `'unsafe-eval'` stays in the policy. Do not paste secrets into an answer.
- **Python can reach the network.** Python code can use the network through
  `import js`, and the page policy does not cover that worker.
- **Rust, C++, CUDA and HIP are not compiled in the page.** CI compiles every key
  and every accepted variant, but a correct program written in a shape the
  canonical form does not cover can still be marked wrong. After three
  misses on a question, `reveal` shows a canonical answer (it counts as a
  full hint).
- **CUDA and HIP never run on a GPU here.** CUDA stops at Ampere-era
  features, and HIP leaves out WMMA. The outputs in their books were worked
  out on an ordinary processor.
- **Books, glossaries and courses need the network once.** Each is loaded
  when you first open it and works offline from then on. The Python cells of the
  courses need Python's own download, too (next point).
- **Python needs jsDelivr** the first time you open that track (about 10 MB).
  If that CDN is blocked, Python falls back to a strict text match and says
  so. SQL, JavaScript, and the terminal shell are files in this repo.
- **Answer keys are in the page source.** This is practice. The test-out exam
  opens the next tier for you; it proves nothing to anybody else.
- **On a slow network you may see the version of your last visit once.** When
  the page does not come within 4 seconds, the stored copy opens and the new
  one is there the next time.
- Progress does not sync across devices. See `docs/performance.md`.

## Run it

```bash
python3 -m http.server
# open http://127.0.0.1:8000/
```

Opening `index.html` as a file will not load the worker or the wasm. Serve
the directory.

```bash
python3 build.py           # rebuild index.html, the bundles, the books and glossaries
python3 build.py --check   # lint only
python3 tests/qa_harness.py         # Rust grader accept/reject cases
python3 tests/rust_variants.py
python3 tests/rust_compile_gate.py   # needs rustc (or --playground)
python3 tests/rust_engine_parity.py  # JS RustEngine vs its Python port
python3 tests/secret_scan.py
node tests/pattern_qa.mjs --track cpp,cuda,hip   # C++/CUDA/HIP grader: qa, corpus, fuzz, leaks
python3 tests/cpp_compile_gate.py --track cpp    # needs g++ (or --godbolt)
python3 tests/cpp_compile_gate.py --track cuda   # needs nvcc (or --godbolt)
python3 tests/cpp_compile_gate.py --track hip --fixtures --codegen   # needs ROCm 10.0 amdclang++ (or --godbolt)
python3 tests/gate_selftest.py       # HIP compile gate logic, offline (no compiler)
python3 tests/hip_guards.py          # the HIP bank guards catch their mutations (throwaway copies)
node tests/hip_guards_browser.mjs http://127.0.0.1:8765/   # the same for engine_regress (needs PLAYWRIGHT_MODULE)
node tests/answer_leak.mjs           # no lesson snippet passes a question
python3 tests/book_gate.py --book python   # runs the code of a book and its glossary (any of the seven, or data, evals and rag, the three courses; Rust, C++, CUDA and HIP need a compiler or --godbolt)
python3 tests/beginner_tiers.py      # the Absolute Beginner tiers (tests/beginner_*.py and .mjs: one per track)
node tests/redteam.mjs               # C++/CUDA/HIP and beginner red-team sets: no false accepts, no new false rejects, case counts at their floors
```

CI runs those, rebuilds and diffs the built files, and in headless Chrome
grades every answer key in all seven tracks (`tests/answer_keys.mjs`), walks a
new learner through each track (`tests/first_steps.mjs`) and runs the engine
regression checks (`tests/engine_regress.mjs`). The answer keys and
`tests/page_rows.mjs` run in Firefox too. The code of all seven books and of all three
courses is run, or compiled and run; CUDA and HIP code is compiled by the GPU compiler and then
run on the CPU. Separate jobs run the Rust compile gate with `rustc`, the C++ gate with g++, the CUDA gate with
nvcc 12.9 from NVIDIA's apt repository, and the HIP gate with ROCm 10.0's
`amdclang++` from AMD's.

## Regenerating images

`og.png` (the 1200 x 630 social card) and the four README screenshots come
from scripts in `tools/`. They are dev-only: like the browser tests they
need Playwright with Chromium (point `PLAYWRIGHT_MODULE` at its
`index.mjs`) and a served copy of the built site. Nothing in the build uses
them.

```bash
python3 -m http.server 8765 --bind 127.0.0.1
PLAYWRIGHT_MODULE=… node tools/og_shot.mjs http://127.0.0.1:8765/ og.png
PLAYWRIGHT_MODULE=… node tools/readme_shot.mjs http://127.0.0.1:8765/ docs/screenshots/first-screen.png 1440 900
PLAYWRIGHT_MODULE=… node tools/readme_shot.mjs http://127.0.0.1:8765/ docs/screenshots/mobile.png 390 844
PLAYWRIGHT_MODULE=… node tools/readme_shot.mjs http://127.0.0.1:8765/ docs/screenshots/beginner.png 1280 800 "start python"
PLAYWRIGHT_MODULE=… node tools/readme_shot.mjs http://127.0.0.1:8765/ docs/screenshots/book.png 1280 800 "book python 1.4"
```

`og_shot.mjs` fills progress in every track and clears C++ Intermediate,
so the card shows a promotion and CUDA opening; the answer key is never on
screen. Each script prints `errors: none` when the page loaded cleanly.

## Layout

```
index.html                  built shell (committed)
content-bundle.js           built lessons (committed)
beginner-bundle.js          built Absolute Beginner tiers and exams (committed)
book-reader.js, .css, books/   built book reader, seven books, three courses and the glossaries (committed; loaded when first opened)
pyodide-worker.js           Python worker (runs code; the page grades)
book-work.js                your own code in the books, and the file for it (loaded with the reader)
sql-worker.js               SQL worker (sql.js with a time cap)
sw.js                       repeat-visit cache
theme-boot.js               sets the saved theme and motion before first paint
build.py
src/index.template.html     page, questions, engines
src/book-reader.js          book reader source (build.py writes book-reader.js from it)
src/js-worker.js            JavaScript worker source (build.py inlines it)
src/grade-helpers.js        shared grading helpers (build.py copies them in)
src/content/{sql,python,javascript,rust,cpp,cuda,hip}/
src/content/beginner/       the ten steps and the exam questions of each track
src/content/{books,glossary}/   one folder per track, and data/, evals/ and rag/ for the courses
vendor/                     xterm, sql.js, fonts
tests/                      graders, compile gate, leak check, browser runners
tools/                      og.png and README screenshot scripts, and rag/, which makes the vectors of a course (dev-only)
docs/                       how it was built, performance notes, the C++/CUDA and HIP specs, the courses (docs/data/, docs/evals/, docs/rag/)
.github/workflows/ci.yml
CHANGELOG.md                version history
PROMPTS.md                  agent work plan (historical)
```

Version history lives in [CHANGELOG.md](CHANGELOG.md). How the agents were
checked lives in [docs/how-this-was-built.md](docs/how-this-was-built.md).

— Ghost Strategies LLC
