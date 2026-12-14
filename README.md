# Ghost Training Terminal

[![CI](https://github.com/KaeJhee/training-terminal/actions/workflows/ci.yml/badge.svg)](https://github.com/KaeJhee/training-terminal/actions/workflows/ci.yml)
![version](https://img.shields.io/badge/version-v4.2.0-e8a020?style=flat-square)

**Live demo:** [kaejhee.github.io/training-terminal](https://kaejhee.github.io/training-terminal/)

![First screen, with a start button for each track](docs/screenshots/first-screen.png)

A browser trainer for SQL, Python, JavaScript, Rust and C++, plus a CUDA
specialization. Six tracks, five tiers, ten questions each (300 total).
CUDA opens once you clear C++ Intermediate. It looks like a terminal. It is a
practice tool, not a brokerage product and not investment advice.

## What you can do with it

- Pick a track and answer questions in the page. SQL runs in SQLite, Python
  runs in Pyodide, JavaScript runs in a Web Worker. Rust, C++ and CUDA are
  checked against a canonical form. There is no compiler in the page.
- Read a short lesson and a language cheatsheet beside the question.
- Ask for a hint one step at a time: a nudge, then the concept, then the
  usual near miss.
- Come back to items you missed, or cleared only after a second hint, with
  `review` once a few other questions have gone by or the next day.
  `topics` shows how each topic went (also as a radar in the left rail),
  and `achievements` lists what you have earned on this device.
- Practice outside the tier order:
  - `sprint`: five random questions from the tiers you have unlocked,
    against the clock, with a best-times board.
  - `daily`: one question per open track, picked by date, with a streak.
  - `scratch`: free SQL, Python or JavaScript runs that are never graded
    (not Rust, C++ or CUDA: those are pattern-graded).
  - `debrief`: time, attempts, accuracy and topics for the visit or the
    session.
- See SQL results as a table, point at the schema for column types and sample
  rows, and click a table or column to insert it at the cursor.
- Clear a tier to get a promotion record: rank insignia, how each of the ten
  items went (first try, retried, hint), and what the next tier covers.
  `rank` repeats it; `rank <track>` shows the whole track.
- Track all 300 items on the mission map. Ctrl+K opens a command palette.
- Settings: motion (full, reduced, off), glow, dark or paper theme, terminal
  font size, screen-reader mode.
- Progress stays in this browser (`localStorage`). `share` prints a short
  code (about 70 characters) for your completions and copies it;
  `import <code>` restores them in another browser. `export` / `import`
  still work with the full JSON. The code has a checksum to catch typos;
  it is not a signature and proves nothing about who did the work. A v4.2
  code (four tracks) still imports and leaves C++ and CUDA progress alone.

## How an answer is checked

| Track | What runs | What "correct" means |
|---|---|---|
| SQL | sql.js (SQLite, vendored), in a worker | Your result set matches the expected query. The database is rebuilt between the two. Submit one statement: two result sets are rejected. |
| Python | Pyodide 314.0.8 (Python 3.14), in a module worker, loaded when you start Python | A variable, a printed line, or a call matches the expected value. Some questions run a second hidden input so a pasted literal does not pass. |
| JavaScript | A fresh Web Worker per attempt | Same idea, plus floating-point checks with an explicit tolerance. Questions that ask for a method (no loop, no `await`) refuse the shortcut. |
| Rust | No execution | Your answer and the key go through the same canonical form (closure parameter names, turbofish vs `let` type, operand order, match-arm order, `where` clauses, inline format args, trailing `;`), then are compared. A type annotation you write must be the right type. Every accepted form is compiled with `rustc` in CI. |
| C++ | No execution | Pattern match against a canonical form, C++17. `tests/cpp_compile_gate.py` compiles the keys. |
| CUDA | No execution, no GPU | Pattern match against a canonical form, Ampere-era `sm_80` baseline. A specialization: opens after C++ Intermediate. |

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
- **Rust is not compiled in the page.** CI compiles every key and every
  accepted variant, but a correct program written in a shape the canonical
  form does not cover can still be marked wrong.
- **Python needs jsDelivr** the first time you open that track (about 10 MB).
  If that CDN is blocked, Python falls back to a strict text match and says
  so. SQL, JavaScript, and the terminal shell are files in this repo.
- **Answer keys are in the page source.** This is practice, not an exam.
- Progress does not sync across devices. See `docs/performance.md`.

## Run it

```bash
python3 -m http.server
# open http://127.0.0.1:8000/
```

Opening `index.html` as a file will not load the worker or the wasm. Serve
the directory.

```bash
python3 build.py           # rebuild index.html and content-bundle.js
python3 build.py --check   # lint only
python3 tests/qa_harness.py         # Rust grader accept/reject cases
python3 tests/rust_variants.py
python3 tests/rust_compile_gate.py   # needs rustc (or --playground)
python3 tests/rust_engine_parity.py  # JS RustEngine vs its Python port
python3 tests/secret_scan.py
node tests/answer_leak.mjs           # no lesson snippet passes a question
```

CI runs those, rebuilds, and in headless Chrome grades every SQL, Python,
and JavaScript answer key (`tests/answer_keys.mjs`) and runs the engine
regression checks (`tests/engine_regress.mjs`).

## Layout

```
index.html                  built shell (committed)
content-bundle.js           built lessons (committed)
pyodide-worker.js           Python worker (runs code; the page grades)
sql-worker.js               SQL worker (sql.js with a time cap)
sw.js                       repeat-visit cache
theme-boot.js               sets the saved theme and motion before first paint
build.py
src/index.template.html     page, questions, engines
src/js-worker.js            JavaScript worker source (build.py inlines it)
src/grade-helpers.js        shared grading helpers (build.py copies them in)
src/content/{sql,python,javascript,rust}/
vendor/                     xterm, sql.js, fonts
tests/                      graders, compile gate, leak check, browser runners
docs/                       how it was built, performance notes
.github/workflows/ci.yml
CHANGELOG.md                version history
PROMPTS.md                  agent work plan (historical)
```

Version history lives in [CHANGELOG.md](CHANGELOG.md). How the agents were
checked lives in [docs/how-this-was-built.md](docs/how-this-was-built.md).

— Ghost Strategies LLC
