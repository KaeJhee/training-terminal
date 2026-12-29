# Testing AI Output: what to build

The course is one more book with the id `evals`. The engine of the first course carries it: two languages in one book, files, a world, the judge of a guided project, the ladder of hints. That is described in `docs/data/ENGINEERING.md` and not repeated here. This file holds only what was missing, as numbered jobs. All of them are done, and the course is open since job 15 (2026-12-29). `docs/evals/world/`, which many of them name, was the place of the snippets until then.

T = `src/index.template.html`, B = `build.py`, R = `book-reader.js`. Line numbers are those of commit `3c83f9c`. "Tried" means that a scout built it in a throw-away copy with a stub course; the rest was read in the code.

**Not touched by any job:** `TRACKS`, question ids, tiers, gates, share codes, `STATE_VERSION`, the workers, the engines, `vendor/`, the version number.

**The test after every job:** `git diff --exit-code books` for the eight books that are there now (data and seven others), `python build.py --check`, and the proof of the job.

## 1. What is short

| | Limit | Today | After job 1 |
|---|---|---|---|
| `book-reader.js`, gzipped | 34,816 bytes | 21 bytes left | about 3,900 left (tried twice) |
| `index.html`, gzipped | | 10,977 left | the course costs about 150 |
| `beginner-bundle.js`, gzipped | | 19,110 left | the index of the course about 1,100 |
| `book-evals.json` | 740 KB raw, 180 KB gzipped | as the first course: 716 KB for 17,000 words | set in job 2 |
| SQL world | 16,000 characters | | `docs/evals/world/world.sql` has 11,666 |

Limits of the page that the plan already keeps: 5 s for a Python run (the longest snippet, 2,000 rounds, stays far below 0.5 s on a computer), 34 signs a line on a phone, CSV files without a backslash, no `input()`, no numpy, SQLite 3.39.0 inside Python and 3.54.1 in SQL cells. What the learner types is kept in this browser (docs/v5/READER.md 8.4), but **no cell reads another**, so each project step holds the result of the one before.

## 2. The jobs

Jobs 1 to 4 are the engine, in this order. 5 needs 2 and 3. 6 to 12 are the chapters, side by side. 13 to 15 are the whole.

### Job 1. Room in the reader, names from the page, a lint for forgotten wiring

**Done.** `book-reader.js` has 31,091 bytes gzipped, so 3,725 are left. Different from the text below: the pattern also knows a regular expression behind `[`; `label` may be missing, for a page of an older release can still be open when the new reader is there, and then the reader names the eight books of that page itself (`BEFORE`); and comments of the form `/* ... */` go from the reader only, so the engines in the page are as they were. `python tests/book_guards.py wiring` runs the new guards alone. The count of backticks below was not enough: a line that opens two literals, one in the other, has an even number. So `js_open` reads each line sign by sign and says what is open at its end: a template literal, a quoted string or a comment. Each of them is an error, and where a slash could be two things, a doubt is one, too.

**Files:** `book-reader.js` to `src/book-reader.js`, `build.py`, `src/index.template.html`, `tests/book_guards.py`, docs that name the file.

1. The source moves to `src/book-reader.js`. `build()` writes the root file without whole-line comments, and `--check` compares the two, as for `pyodide-worker.js`. `drop_comment_lines` (B:2097) must learn lines of `/* ... */`. Its rule about an even number of backticks refuses eight lines of the reader (609, 615, 638, 654, 701, 725, 731, 950): each holds a backtick inside quotes or inside a regular expression. The rule stays, for it protects a text over two lines whose second line begins with `//`. But it counts only after quoted strings and regular expressions are taken out of the line; with this pattern none of the eight is left, and a real template over two lines is still refused (tried):

   ```python
   r"""(?<=[=(:,!&|?\s])/(?![/*\s])(?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\\n\[])+/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*\""""
   ```

   A trial with the comments cut gave 30,846 bytes gzipped, a clean `node --check`, and the eight books unchanged.
2. `NAMES` (R:9) goes. The page gives the name: `label` beside `recordOf` in `BookHost.host()` (T:13460), read in the seven places that used the table.
3. New lint in `check_template_tokens` (B:2024): the ids of `COURSES` in the template (T:12312) are those of `build.COURSES`, and each text with a version in `ASSET_V` stands in `VERSIONED` of `sw.js`. Without it the build is green and the course writes its progress into `ghost.book.v1` (tried).

**Proof:** sizes from `build.py`; `node --check` on the file that is written; `tests/reader.mjs` as before, all parts, Chromium and Firefox; new guards that go red when a course is taken out of the template, when a file is taken out of `sw.js`, and when `src/book-reader.js` gets a template over two lines; the eight books byte-identical.

### Job 2. One place for each course

**Done.** `build.py --check` also compares the languages and wants each course of the page on one line with `label`, `title`, `langs` and `about`; the Node tests read them there (`loadCourses` in `tests/lib/template_extract.mjs`). `WRITTEN:evals` reads the empty pages of the stub, too. The reader's `SHIPPED` part shows for each draft course that no way in names it and that no file of it is asked for.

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
6. The stub: `book.json` with the 55 sections of COURSE.md (`"final": false`), one entry `index` in the glossary, and `terms.json` with **all 81 ids** of COURSE.md 8. An entry that `terms.json` does not list is an error (B61), so without them no chapter job could build.
7. The data: `files/` and `world.sql` are copied from `docs/evals/world/`. `check.py` compares the two copies on each run (`twice`), so nobody can change one of them alone.

**Proof:** `python build.py`; `python tests/book_gate.py --book evals`; `node tests/answer_leak.mjs --track evals`; `python tests/book_set.py`; `reader.mjs COURSE` and `WRITTEN:evals`; `sw_selfcheck`; a draft does not open in the built page, so look at it with `node tests/lib/book_site.mjs --serve 8000 --content src/content` and the address `#book/evals`: section 1.2 and the glossary entry `index`; the record of a page read goes to `ghost.course.v1`.

### Job 3. Saved answers as text

**Done.** `BookParser.records` in `build.py`, rule R176 in `docs/v5/READER.md` 5.8. Added to the text below: in front of a field stand its id and its version, too, for a cell speaks of them by these; an id with several records needs `version=`; a second file that gives nothing, a value twice in a key and a double space in a shown field are errors; an empty field says `(empty)`. After a review: `version=` counts for each of the two files that has such a column, and every value names its own version, so a mark of version 1 cannot stand beside a query of version 2. And a second form, `list=`, shows one field of a whole file as a numbered list (R177), for the sheet of 1.1 fits neither 60 signs nor five records. `python tests/book_guards.py course world` runs its guards.

**Files:** `build.py`, `tests/book_guards.py`, `docs/v5/READER.md` 5 (the grammar).

A `file` fence takes 60 signs a line, and an answer of an AI is longer. A new form of the same fence:

````
```file name=answers.csv ids=Q08,Q11 version=1,3 fields=question,answer with=cases.csv
```
````

- `ids=`: the records with these values in the column `id`, in this order. `answers.csv` has one row for each version, so Q11 stands there four times, 60 rows apart, and a range could not show 1 beside 3.
- `version=`: for the first file, the second, or both: whichever has that column. The versions of one id follow each other.
- `with=`: a second file with one row for each id, or for each id and version. A field that the first file does not have comes from there: `question` stands in `cases.csv`, `answer` in `answers.csv`. A field from a file without versions is shown once for each id.
- `fields=`: what is shown, in this order.

The build reads the records from the course's files and writes them as wrapped paragraphs, `{t: 'html'}`, which the reader knows. The names of the fields stand in front in small type. So the text cannot differ from the data. No code in the reader. All text from the files goes through the build's escaping. Rules: the files, ids, versions and fields exist; a field in `fields=` that both files have (`kind`) is an error, so that nobody has to guess which one is shown; at most five records; and the words count for the section.

**Proof:** guards for a wrong name, a wrong id, a version that is not there, a field that neither file has, a field that only the second has and `with=` is missing, two rows for one id in the second file, and a `<` in an answer; the page at 375 px without a sideways scroll bar; the other books byte-identical.

### Job 4. The courses on the home screen

**Done.** With one open course the card says "It is always open." and the greeting "A course, always open: Databases and Data Cleaning (`book data`)."; with more, the words below. The greeting has the titles, for a phone shows no card at first. Only courses that are `final` stand there. At 1280 by 800 px the card with five courses, each with a line of two rows and one with a name of two rows, is 563 px high and has 55 px left above the buttons; with two it is 368. `reader.mjs COURSE` makes the pages with all and with five courses itself, and `SHIPPED` shows that a draft is not there.

**Files:** `src/index.template.html`, `tests/reader.mjs`, `docs/COMMANDS.md`.

1. In the empty question card (T:18003), under the seven start buttons: "Or take a course. They are always open, in any order." Then a real `<ul>`: a link for each course and one short line below, both from `COURSES`. For this course: "Say how good an answer is, with numbers". 40 px high under `@media (pointer: coarse)`.
2. The greeting (T:29417) gets one sentence for all courses: "Courses, always open: Databases and Data Cleaning (`book data`), Testing AI Output (`book evals`)."
3. The help row (T:13515) names the languages of `COURSES[c].langs`, not "in SQL and Python" for all.

**Proof:** `reader.mjs` with the new words (:1736, :1763, :1904, :2261), looped over all courses; the card at 1280 and 375 px, tried with five courses: 486 px high; keyboard and screen reader names.

### Job 5. The world in the course, and its own proof

**Done.** The facts are in `tests/evals_world.py`, each with its broken copy (`BROKEN`), and `check.py` proves the same ones. There were 66, and there are 68 since job 13. None of the first 58 saw 28:15 for 18:15 in `must`, and a review found more: the fact beside a new question, ids that stand twice, the judge of the letters. Then each field of each file was changed once to another value of its column, 4,160 copies, and seven facts came for what nothing saw. Now every id, number, kind and mark is seen, but for five: one fault with the name of another (`half` for `rude`), two words of `must` beside another word of the same fact, which of the five tries of Q12 failed, and one line of `tables.csv` that fills the second castle and would do no harm in both. What no fact sees: the wording of questions, answers, twins and the queries of Scribe, as long as the numbers, the verdict and the subject stay, and in what way a wrong record of Squire is wrong. The cells that use them hold some of it by their output. The gate is also red on a broken copy over which a rule only falls (`stops:`), and on a fact without a copy.

`tests/fixtures/book_replies.evals.json` has 192 right answers in other words, two to four for each of the 61 cells, and 235 wrong ones. The right ones are written there by hand. `--replies` keeps them, writes the wrong ones of the cells beside them, and leaves an old wrong answer in the file, so take that out by hand when its cell has changed. `check.py` is red if a cell has fewer than two right ones, or if a wrong one is missing. The gate says how many of these cells have no chapter yet, and once a book is `final` such a cell is red. One cell changed: the `needs` of `ws1-who-counts` wanted `r['yusra'] != r['edmund']` and so refused three right programs that wrote the condition in another way. It now asks for the lines that read the file. So a program that reads the file and names the five letters itself passes.

All programs of the plan ran in the page, by `check.py --programs FILE` and then `page.mjs FILE`: 1,135 of them, without a difference (section 4).

**Files:** `src/content/books/evals/files/`, `world.sql`, `tests/book_gate.py` (or a module beside it).

`facts()` of `docs/evals/world/check.py` becomes the course's `world_proof`: 58 facts, each worked out from the files. It runs with `book_gate.py --book evals`. As for the first course (`WORLD_BROKEN`), **each fact gets a broken copy of its own** and must go red on it: 58 copies, not one for each kind of file. Take real slips: a `kind` turned round in `answers.csv`, 28:15 for 18:15 in `must`, a letter with 4 people and a record with 3, a number of a good answer that stands nowhere in the sheet, one changed number in the table `live`.

`python docs/evals/world/check.py --replies tests/fixtures/book_replies.evals.json` writes what each wrong answer must be told, in the form that the gate reads. Add to it, for every task and step, two or three right answers that a reader would type in another way.

**Proof:** the gate green, and red on each broken copy.

### Jobs 6 to 12. The seven chapters

**Files, each job its own three and its part of a fourth:** `src/content/books/evals/NN-<stem>.md`, `src/content/glossary/evals/<stem>.md`, `docs/evals/world/cells/N-<stem>.md`, and in `tests/fixtures/book_replies.evals.json` the entries `<stem>.…`, which stand together. Git joins the parts of two chapters without help. `terms.json`, `book.json`, the data and COURSE.md have one owner, who runs job 13; whoever needs a change there asks.

Each job runs in a **checkout of its own**, for `build.py` writes `index.html`, `beginner-bundle.js` and `books/`, and two builds in one folder disturb each other. The built files are not committed with a chapter; job 13 builds once for all.

| Job | Chapter | Sections | Words |
|---|---|---|---|
| 6 | `good` | 7 | 2,200 |
| 7 | `cases` | 7 | 1,910 |
| 8 | `rules` | 9 | 2,580 |
| 9 | `judge` | 7 | 2,020 |
| 10 | `compare` | 8 | 2,200 |
| 11 | `decide` | 9 | 2,580 |
| 12 | `scribe` | 8 | 2,050 |

The numbers are targets for the text of the chapter, raised in job 13 to what was written; ten percent over is the most. The cells are copied from `docs/evals/world/cells/` without the `reply:` lines. If something in a cell must change, also one line of a `coach`, these are the steps:

1. Change it in `cells/N-<stem>.md`, with its `reply:`.
2. `python docs/evals/world/check.py --only <stem> --replies tests/fixtures/book_replies.evals.json`. That writes the wrong answers with their replies into the fourth file and then checks the chapter. Without `--replies` it is red and names this command.
3. If a wrong answer or a whole cell is gone, take it out of the fourth file by hand: `--replies` keeps what it does not know. If a right answer no longer fits, mend it there.
4. Copy the cell into the chapter, without the `reply:` lines, and run the gate.

**Links.** The line `Links:` of a section in COURSE.md names the entries that its text must link once, or the build is red (B11). For 1.1 that is also `index`, whose entry is there already. A word that a later chapter explains gets a link, too. As long as its entry is not written, the reader shows no card; `WRITTEN:evals` prints the word and stays green, and in a `final` book it is red.

**Proof for each:** `python build.py` without a voice error; `book_gate.py --book evals --only <stem>` if the gate has it, else the whole; `WRITTEN:evals` at 375 px; a fresh reader who does every task by the text alone; an expert who checks each claim against FACTS.md, above all 4.3 to 4.6, 5.3 to 5.8, 6.2, 6.4, 6.5 and 6.7.

### Job 13. The frame

**Files:** `00-welcome.md` (150 words: what it is, that all answers are invented and saved, where to start), `book.json`, `terms.json`, links between the chapters, the "Before it" lines, `common_words`.

**Done.** 15,891 words with the welcome (180), so a little over the aim. The trial with `"final": true` built without an error, a warning or a notice for this course, and the gate, `book_set`, `WRITTEN:evals`, `COURSE` and `SHIPPED` were green in it. `SHIPPED` first was red three times: it played a page from before the release, and that page knew the new course. Now it knows only the eight books of its time. Then `final` went back to false. In the same job: the marks of the rule `names` in `raters.csv` (six answers that name a time, a price or a yes had failed); `castle` in 7.2 and 7.4 allows no second file, for `ATTACH` gets past `query_only`; the quote marks in the patterns.

**Proof:** total between 12,500 and 17,000 words, aim 15,900; the build also with `"final": true`, for B2 and B3 are notices in a draft and errors after it; no word explained twice; each word of COURSE.md 8 has its entry; every `<<sec:...>>` leads somewhere; each "What it cannot tell" is there (41 of them).

### Job 14. The project, as a stranger does it

Somebody who has not seen the keys does steps 7.1 to 7.8 in the page (a draft opens as in the proof of job 2), with the hints and with wrong answers. For each step: at least three wrong programs that are in no list. They must fail, and no cause may be wrong. About ninety such programs were tried on the plan; the ones that passed or heard a wrong cause are now in the cells. Look for new ones, above all for a safety step that lets a write through. Then the same with the coach file and an AI assistant that has only that file: it must not write the answer.

**Also here:** the longest step (`scribe-rows`, 81 lines) on a real phone. It builds a castle 120 times and takes 0.13 s in the page on a computer, and a step runs once more for each check with a `run`. If a phone needs more than 2 s, build each castle once and reset it.

**Done already:** the button "Copy the output" below each program, for the verdict of 7.8, and "Copy this text" above the coach file (R178).

### Job 15. Release

**Done.** `final` is on: the course opens from the first screen, the greeting, the palette, `help`, `book evals` and its address. No new version number, and this job changed no byte of another book. `docs/evals/world/` is gone. Before that, a script looked for each of its snippets in the chapters, as text and as the build reads them: all 134 blocks were there, letter by letter, and the chapters have no others. Its programs ran in the page once more, 2,858 of them, without a difference. And `reader.mjs PROJECT`, which knew only the project of the first course, now does the steps of every course in the reader itself: each right answer, all 210 known mistakes with their causes, and the wrong answers that nobody described.

What `check.py` alone had proved, and where it is proved now:

| It proved | Now |
|---|---|
| each wrong answer of a task has its reply | `tests/fixtures/book_replies.evals.json`, run by the gate. The script found two wrong answers that stood twice, with an old reply that no reader could get; the second copies are out |
| the untouched start of each project step hears a cause | the eight starts stand in the same file, each with its reply |
| 68 facts about the data | `tests/evals_world.py`, since job 5 |
| the examples and their outputs, all answers, all known mistakes | `tests/book_gate.py --book evals` |
| words of a section, links to the glossary and to other books | `build.py`, as errors, since the book is `final` |

Not carried over: that COURSE.md names every id, that a task has at least one other right answer and two wrong ones, that no line has more than 34 signs (`build.py` says so as a notice; this course has none), and that the example `few-and-many` shows no test question. Whoever changes a cell looks at these by hand.

To take the course back: `"final": false` in `src/content/books/evals/book.json`, then `python build.py`. A learner's record waits unread.

**Proof:** `tools/suite.sh full`; offline after one visit; a page of the release before, with a record in `ghost.course.v1`, and then this page: the record is as it was.

## 3. How a snippet was judged before job 15

`docs/evals/world/check.py` used the repository's own parts, not a copy of them: it wrote `cells/*.md` into a throw-away book, let `build.py --dump-book` read it, and gave the result to `tests/book_bench.py` and `tests/lib/step_checks.py`. So the grammar was the one of the final book. Rules it added: each wrong answer has the reply that the reader will get; the untouched start of a project step hears a cause; 34 signs a line; at least one other right answer and two wrong ones for each task; the widget words of a section stay under its target, counted with a checkpoint of 95 words (the first course has 94 on average); every id stands once in COURSE.md, and each link of COURSE.md to another book leads to a section; the data here and in the book are the same. `leak.py` did the same for `tests/answer_leak.mjs`.

## 4. In the page, and not checked

Checked in job 5: every example, start, key, right and wrong answer, planted mistake and check of a step ran in the page's own Python and SQLite in Edge, with the files and tables of the course laid out as for a cell. Page: Python 3.14.2 with SQLite 3.39.0, and SQLite 3.54.1 for SQL cells. Here: CPython 3.14.4 and the SQL bench. 1,063 Python and 72 SQL programs gave the same output and the same error in both; 354 of them stand beside an output of the book and gave that. The slowest took 46 ms. The last run, in job 15, had 2,639 Python and 219 SQL programs, and no difference. The script is in the history of the repository (`docs/evals/world/page.mjs`).

Not checked:

- A real phone, Safari, and a screen reader.
- Whether a beginner understands it: job 14, and the owner's own reading.
