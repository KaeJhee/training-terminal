# Testing AI Output: what to build

The course is one more book with the id `evals`. The engine of the first course carries it: two languages in one book, files, a world, the judge of a guided project, the ladder of hints. That is described in `docs/data/ENGINEERING.md` and not repeated here. This file holds only what is missing, as numbered jobs.

T = `src/index.template.html`, B = `build.py`, R = `book-reader.js`. Line numbers are those of commit `3c83f9c`. "Tried" means that a scout built it in a throw-away copy with a stub course; the rest was read in the code.

**Not touched by any job:** `TRACKS`, question ids, tiers, gates, share codes, `STATE_VERSION`, the workers, the engines, `vendor/`, the version number.

**The test after every job:** `git diff --exit-code books` for the eight books that are there now (data and seven others), `python build.py --check`, and the proof of the job.

## 1. What is short

| | Limit | Today | After job 1 |
|---|---|---|---|
| `book-reader.js`, gzipped | 34,816 bytes | 21 bytes left | about 3,700 left (tried) |
| `index.html`, gzipped | | 10,977 left | the course costs about 150 |
| `beginner-bundle.js`, gzipped | | 19,110 left | the index of the course about 1,100 |
| `book-evals.json` | 740 KB raw, 180 KB gzipped | as the first course: 716 KB for 17,000 words | set in job 2 |
| SQL world | 16,000 characters | | `docs/evals/world/world.sql` has 11,408 |

Limits of the page that the plan already keeps: 5 s for a Python run (the longest snippet, 2,000 rounds, stays far below 0.5 s on a computer), 34 signs a line on a phone, CSV files without a backslash, no `input()`, no numpy, SQLite 3.39.0 inside Python and 3.54.1 in SQL cells. **What the learner types is not kept**, so each project step holds the result of the one before.

## 2. The jobs

Jobs 1 to 4 are the engine, in this order. 5 needs 2 and 3. 6 to 12 are the chapters, side by side. 13 to 15 are the whole.

### Job 1. Room in the reader, names from the page, a lint for forgotten wiring

**Files:** `book-reader.js` to `src/book-reader.js`, `build.py`, `src/index.template.html`, `tests/book_guards.py`, docs that name the file.

1. The source moves to `src/book-reader.js`. `build()` writes the root file without whole-line comments, and `--check` compares the two, as for `pyodide-worker.js`. `drop_comment_lines` (B:2097) must learn lines of `/* ... */` and accept the single backtick in ``split('`')``.
2. `NAMES` (R:9) goes. The page gives the name: `label` beside `recordOf` in `BookHost.host()` (T:13460), read in the seven places that used the table.
3. New lint in `check_template_tokens` (B:2024): the ids of `COURSES` in the template (T:12312) are those of `build.COURSES`, and each text with a version in `ASSET_V` stands in `VERSIONED` of `sw.js`. Without it the build is green and the course writes its progress into `ghost.book.v1` (tried).

**Proof:** sizes from `build.py`; `tests/reader.mjs` as before, all parts, Chromium and Firefox; two new guards that go red when a course is taken out of the template, and when a file is taken out of `sw.js`; the eight books byte-identical.

### Job 2. One place for each course

**Files:** `build.py`, `sw.js`, `src/index.template.html`, `tests/answer_leak.mjs`, `tests/book_set.py`, `tests/book_gate.py`, `tests/lib/book_site.mjs`, `tests/reader.mjs`, `tests/book_guards.py`, `tests/lib/sw_selfcheck.mjs`, `tools/suite.sh`, `.github/workflows/ci.yml`; `src/content/books/evals/` and `src/content/glossary/evals/` as a stub.

1. `COURSES` (B:104) gets `evals` and three new keys for every course: `words`, `world`, `plain` (the stems with 14 words a sentence). `BOOK_WORDS`, `BOOK_WORLD_SIZE` and `BOOK_SENTENCE_AVERAGE` read them.

```python
"evals": {"langs": ("python", "sql"), "words": (12_500, 17_000), "world": 16_000, "plain": ("good", "cases"), "chapters": {
    "good": ("beginner", "Say what good means"), "cases": ("introductory", "Build the test set"),
    "rules": ("amateur", "Checks in code"), "judge": ("intermediate", "Let an AI judge, and judge the judge"),
    "compare": ("experienced", "Better, or lucky?"), "decide": ("master", "Decide, release, watch"),
    "scribe": ("master", "The project: may the office use Scribe?")}}
```

   The tier is a colour only. Ids of courses and chapters are permanent.
2. `SIZE_BUDGETS` (B:2245): 740 and 180 KB for each course.
3. Page: `ASSET_V` gets `book_evals` and `gloss_evals`; `COURSES` (T:12312) gets `evals: { label: 'AI testing', title: 'Testing AI Output', langs, about }`. `sw.js` `VERSIONED` gets `/book-evals.json` and `/glossary-evals.json`; the name of the cache stays.
4. Tests that know only `data`: `answer_leak.mjs` :130 and :133, `book_set.py` :18 (read the ids from `build.py`), `book_gate.py` :879 (`EXAMPLES.get`) and `other_book` (skip the fixture if it has no sample), `book_site.mjs` :36, `reader.mjs` :291, :2161, :2258, `book_guards.py` :1056, the `TEXT` list of `sw_selfcheck.mjs`, `suite.sh` :84 and :91, `ci.yml` :268.
5. `reader.mjs WRITTEN:<name>` fails if no book has that name. Today it passes and looks at nothing (tried).
6. The stub: `book.json` with the 55 sections of COURSE.md (`"final": false`), `files/` and `world.sql` from `docs/evals/world/`, one entry `index` in the glossary, `terms.json`.

**Proof:** `python build.py`; `python tests/book_gate.py --book evals`; `node tests/answer_leak.mjs --track evals`; `python tests/book_set.py`; `reader.mjs COURSE` and `WRITTEN:evals`; `sw_selfcheck`; `book evals 1.2` and `glossary evals index` in the page; the record of a page read goes to `ghost.course.v1`.

### Job 3. Saved answers as text

**Files:** `build.py`, `tests/book_guards.py`, `docs/v5/READER.md` 5 (the grammar).

A `file` fence takes 60 signs a line, and an answer of an AI is longer. A new form of the same fence:

````
```file name=answers.csv records=3-5 fields=question,answer
```
````

The build reads the records from the course's file and writes them as wrapped paragraphs, `{t: 'html'}`, which the reader knows. The names of the fields stand in front in small type. So the text cannot differ from the data. No code in the reader. All text from the file goes through the build's escaping. Rules: the file and the fields exist, at most five records, and the words count for the section.

**Proof:** guards for a wrong name, a wrong field, a range outside the file, and a `<` in an answer; the page at 375 px without a sideways scroll bar; the other books byte-identical.

### Job 4. The courses on the home screen

**Files:** `src/index.template.html`, `tests/reader.mjs`, `docs/COMMANDS.md`.

1. In the empty question card (T:18003), under the seven start buttons: "Or take a course. They are always open, in any order." Then a real `<ul>`: a link for each course and one short line below, both from `COURSES`. For this course: "Say how good an answer is, with numbers". 40 px high under `@media (pointer: coarse)`.
2. The greeting (T:29417) gets one sentence for all courses: "Courses, always open: `book data`, `book evals`."
3. The help row (T:13515) names the languages of `COURSES[c].langs`, not "in SQL and Python" for all.

**Proof:** `reader.mjs` with the new words (:1736, :1763, :1904, :2261), looped over all courses; the card at 1280 and 375 px, tried with five courses: 486 px high; keyboard and screen reader names.

### Job 5. The world in the course, and its own proof

**Files:** `src/content/books/evals/files/`, `world.sql`, `tests/book_gate.py` (or a module beside it).

`facts()` of `docs/evals/world/check.py` becomes the course's `world_proof`: 46 facts, each worked out from the files. It runs with `book_gate.py --book evals`. As for the first course, each rule must go red on a copy with one mistake: at least one changed mark, one changed query of Scribe, one changed row of `tables.csv`, one changed number in `world.sql`.

`python docs/evals/world/check.py --replies tests/fixtures/book_replies.evals.json` writes what each wrong answer must be told, in the form that the gate reads. Add to it, for every task and step, two or three right answers that a reader would type in another way.

**Proof:** the gate green, and red on each broken copy.

### Jobs 6 to 12. The seven chapters

**Files, each job its own:** `src/content/books/evals/NN-<stem>.md`, `src/content/glossary/evals/<stem>.md`, and nothing else. `terms.json`, `book.json` and `world/cells/` have one owner, who runs job 13.

| Job | Chapter | Sections | Words |
|---|---|---|---|
| 6 | `good` | 7 | 1,760 |
| 7 | `cases` | 7 | 1,740 |
| 8 | `rules` | 9 | 2,330 |
| 9 | `judge` | 7 | 1,840 |
| 10 | `compare` | 8 | 2,090 |
| 11 | `decide` | 9 | 2,370 |
| 12 | `scribe` | 8 | 1,780 |

The numbers are targets for the text of the chapter; ten percent over is the most. The cells are copied from `docs/evals/world/cells/` without the `reply:` lines. If something in a cell must change, the writer changes it there and runs `check.py --only <stem>`.

**Proof for each:** `python build.py` without a voice error; `book_gate.py --book evals --only <stem>` if the gate has it, else the whole; `WRITTEN:evals` at 375 px; a fresh reader who does every task by the text alone; an expert who checks each claim against FACTS.md, above all 4.3 to 4.6, 5.3 to 5.6, 6.4 and 6.7.

### Job 13. The frame

**Files:** `00-welcome.md` (150 words: what it is, that all answers are invented and saved, where to start), `book.json`, `terms.json`, links between the chapters, the "Before it" lines, `common_words`.

**Proof:** total between 12,500 and 17,000 words, aim 15,500; no word explained twice; each word of COURSE.md 8 has its entry; every `<<sec:...>>` leads somewhere; each "What it cannot tell" is there (41 of them).

### Job 14. The project, as a stranger does it

Somebody who has not seen the keys does steps 7.1 to 7.8 in the page, with the hints and with wrong answers. For each step: at least three wrong programs that are in no list. They must fail, and no cause may be wrong. Then the same with the coach file and an AI assistant that has only that file: it must not write the answer.

**Also here:** the longest step (`scribe-rows`, 81 lines) on a real phone. It builds a castle 120 times and takes 0.16 s on a computer, and a step runs once more for each check with a `run`. If a phone needs more than 2 s, build each castle once and reset it.

**Optional, only after job 1:** a Copy button beside an output, for the verdict of 7.8. Without it, select and copy works.

### Job 15. Release

`"final": true`; `CHANGELOG.md` under v5.0.0, without a new number; `README.md` (21, 50, 137 to 139, 176, 186, 218, 229, 233), `docs/PRODUCT.md`, `docs/COMMANDS.md`, `docs/ARCHITECTURE.md` (116, 212), `docs/v5/READER.md` 424, the comment at B:5741. The full suite. Then `docs/evals/world/` may go, as with the first course: first a script finds each snippet of `cells/` in the chapters, and `facts()` lives in the gate.

**Proof:** `tools/suite.sh full`; offline after one visit; the page of version 5.0.0 with an old record in `ghost.course.v1` keeps it.

## 3. How a snippet is judged today

`docs/evals/world/check.py` uses the repository's own parts, not a copy of them: it writes `cells/*.md` into a throw-away book, lets `build.py --dump-book` read it, and gives the result to `tests/book_bench.py` and `tests/lib/step_checks.py`. So the grammar is the one of the final book. Rules it adds: each wrong answer has the reply that the reader will get; 34 signs a line; at least one other right answer and two wrong ones for each task; the widget words of a section stay under its target; every id stands once in COURSE.md. `leak.py` does the same for `tests/answer_leak.mjs`.

It registers the course in memory only (`course(build)`), so it runs before job 2. After job 2 that function can go.

## 4. Not checked

- The snippets ran in CPython 3.14 and in the SQL bench of the repository, not in the page's Pyodide. The calls that differ most (`sqlite3` with `query_only`, `set_progress_handler`, a cell of 5 s) were measured there by the scout. Job 5 runs the rest there.
- A real phone, Safari, and a screen reader.
- Whether a beginner understands it: job 14, and the owner's own reading.
