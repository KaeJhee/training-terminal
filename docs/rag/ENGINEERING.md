# RAG: what to build

The course is one more book with the id `rag`. The engine of the two finished courses carries it: two languages in one book, files, a world, records from a file, the judge of a guided project, the ladder of hints, the list on the home screen. All that is described in `docs/data/ENGINEERING.md` and `docs/evals/ENGINEERING.md` and not repeated. **The reader needed no change.** One rule of the build needed one (job 1). The rest was wiring, writing and proof. All jobs but the last point of job 13 are done, and the course is open since job 13 (2026-12-30). `docs/rag/world/`, which many of them name, was the place of the snippets until then.

T = `src/index.template.html`, B = `build.py`. Line numbers are those of commit `0d74a62`.

**Not touched by any job:** `TRACKS`, question ids, tiers, core questions, share codes, `STATE_VERSION`, the workers, `vendor/`, `src/book-reader.js`, the version number.

**The test after every job:** `git diff --exit-code books` for the nine books that are there now, `python build.py --check`, `python tests/secret_scan.py`, and the proof of the job.

## 1. What is short

| | Limit | Today |
|---|---|---|
| `book-rag.json` | 740 KB raw, 180 KB gzipped | `book-evals.json` has 650 and 158. The files of this course take 63 KB raw and 22 gzipped, most of it vectors. Written, this course has 677 and 171: about 9 KB are left, so no new file |
| `index.html`, gzipped | 432,595 bytes + 48 KB | 472,270, so 9,477 left; a course costs about 150 |
| `beginner-bundle.js`, gzipped | 110 KB | 92 KB; the index of a course costs about 1.1 |
| `book-reader.js`, gzipped | 34 KB | 32.1; no job touches it |
| SQL world | 16,000 characters | `world.sql` has 9,847 |
| a line of code or output | 34 signs | proved for all cells by `check.py` |

## 2. What the page cannot do, and what the course does instead

| Missing in the page | Instead |
|---|---|
| a model that writes | 88 answers and 21 for the project, written by hand and saved; the text says so in 1.1 and on the welcome page |
| a model for meaning | saved vectors for each piece, question and sentence (`vectors.csv`), made by `tools/rag/embed.py`; for a question of one's own the vector of letters in 4.6 |
| NumPy | plain Python. The slowest program of the plan needs 96 thousandths of a second in the page |
| FTS5 in the SQL cells | BM25 is written out in 3.3; FTS5 is named in one sentence |
| a cross-encoder | a plain rule, called a plain rule (5.4) |
| the prices and the speed of a real model | invented prices, said to be invented (6.8) |

## 3. The jobs

1 to 3 in this order. 4 to 10 are the chapters, side by side. 11 to 13 are the whole.

### Job 1. Files that are no table

**Done.** Also refused: `with=` and `list=` on a `.txt` or a `.html`, and a load line with a `.txt` that looks like a table. The part `COURSE` of `reader.mjs` looks at a page in a `file` fence.

**Files:** `build.py` (`course_files`, B:5144, and its message, B:5152), `tests/book_guards.py` (:1267), `docs/v5/READER.md` 5 (one line).

A course file may be `name.csv` today. Allow `name.txt` and `name.html` as well, with the same rules for signs that nobody sees. A line `-- load` in `world.sql` still takes a `.csv` only. A `file` fence with `rows=` works on all three; one with `ids=` on a `.csv` only. The message "a file of the course is `name.csv`" names all three. The guard at `book_guards.py` :1267 wants `caps.txt` refused today: put `caps.js` in its place. The files are never opened as a page: they are text inside `book-rag.json`, and all output goes through the build's escaping.

`heating.txt` holds two joined signs that are easily lost, `ffi` (U+FB03) and `ff` (U+FB00). Both can be printed, so no escape is needed. Do not "clean" them. Every line of the three texts and the page has at most 60 signs, but a phone of 360 px shows about 34: a `file` fence with a longer line scrolls sideways, and `WRITTEN:rag` fails. So a fence shows short rows only (`rows=`).

**Proof:** guards: `.txt` and `.html` pass; `.js`, `.HTML` and `a.b.txt` are refused; `-- load rules.txt as raw_rules` is refused; `ids=` on a `.txt` is refused; `<script>` in `visit.html` comes out as text in a `file` fence and in the page. `check.py` is green before and after.

### Job 2. One place for the course

**Done.** `suite.sh` and `ci.yml` now take the courses from `COURSES` in `build.py`, and stop if it names none. `check.py` compares the files, the tables, the plan of the sections, the common words and the list of the glossary with the book (`twice`); a change goes into both. `books/book-rag.json` comes with the first text, `books/glossary-rag.json` is there. The part `PROJECT` of `reader.mjs` looks at a course as soon as its last chapter is there.

**Files:** `build.py`, T, `sw.js`, `tests/book_guards.py`, `tests/reader.mjs`, `tools/suite.sh`, `.github/workflows/ci.yml`; `src/content/books/rag/` and `src/content/glossary/rag/` as a stub.

1. `COURSES` (B:114) gets one entry:

```python
"rag": {"langs": ("python", "sql"), "words": (12_500, 17_000), "world": 16_000, "plain": ("why", "cut"), "chapters": {
    "why": ("beginner", "Why an AI needs your papers"), "cut": ("introductory", "Get the text out, and cut it"),
    "words": ("amateur", "Search by words"), "near": ("intermediate", "Meaning as numbers"),
    "mix": ("experienced", "Mix, filter, rank again"), "answer": ("master", "The answer and its sources"),
    "seeds": ("master", "The project: ask the seed library")}}
```

   **Ids of the course, its chapters and its sections are permanent.** Read them once more before this job is committed.
2. T:12326, on one line: `rag: { label: 'RAG', title: 'RAG: Answers from Your Own Documents', langs: ['python', 'sql'], about: 'Let an AI answer from your papers, and prove it' },`. `ASSET_V` gets `book_rag` and `gloss_rag`; `VERSIONED` in `sw.js` (:46, :55) gets the two files under the same keys.
3. Tests that name the courses: `book_guards.py` :489 (languages turned round) and its neighbours, `reader.mjs` :1906 (the home screen with five courses, two real and three invented: with a third real one, drop `x1`, for a card has room for five at 1280 x 800), :1964 (every step of every project: skip a course whose last chapter is not written yet), :1903 needs nothing, for it reads a fixture; :2812 and :2818 (the page of an older release: it does not know `rag` either, so the filter must take out both), `suite.sh` :84 and :91, `ci.yml` :269. Better than a third name in a list: read the ids from `COURSES` where the test can.
4. The stub: `book.json` with the 44 sections of COURSE.md 4 and 5, `"final": false`; `terms.json` with **all 80 ids** and their sections (from `docs/rag/world/terms.json`); one entry, `index`, in the glossary. `common_words` as in COURSE.md 8.
5. The data: copy `docs/rag/world/files/` and `world.sql`. `check.py` gets a comparison of the two copies, so that nobody changes one alone.

**Proof:** `python build.py`; `python tests/book_gate.py --book rag`; `node tests/answer_leak.mjs --track rag`; `python tests/book_set.py`; `reader.mjs COURSE` and `WRITTEN:rag`; `sw_selfcheck`. As a draft no way in names it, and no file of it is asked for. With `node tests/lib/book_site.mjs --serve 8000 --content src/content` it opens under `#book/rag`, and a page that was read goes to `ghost.course.v1` and not to `ghost.book.v1` (the record holds the place, the pages read, the checkpoints and the bookmarks; a passed task is not kept in it, as `docs/ARCHITECTURE.md` says). An export from the live version, imported here and back, loses nothing.

### Job 3. The facts as a proof of the gate

**Done.** The facts are in `tests/rag_world.py`, each with its broken copy (`BROKEN`), and `check.py` proves the same ones on the plan's own files. `facts.py` is gone; `python tests/rag_world.py` writes `hits.csv` anew, after `tools/rag/embed.py` or a change of `ranks.csv`. There were 49 facts, and there are 73. Each field of each file was changed once to another value of its column, 2,157 copies without the vectors, and 312 of them were seen by no fact: titles, who asks, the kinds, the paper of a piece, most answers, the headings of `rules.txt`, most lines of `heating.txt` and `visit.html`, ids that stand twice. 18 facts came for that, and four old ones became stricter. Four runs, each with other values, now leave these free, and no lesson stands on them:

- the first day of the ten papers that have no year in their title, as long as it is not after 12 April 2026;
- the wording of an answer, as long as its source, its numbers and the words that the lessons quote stay (two or fewer of 88 in a run, each time another answer about the same piece or with the same words);
- `proof`, where another part of the same piece is taken for it;
- the order of the words in `small_words.csv`;
- one number of a vector, as long as no order of the found pieces changes (about one such change in three; a cosine that a cell prints is compared there). `embed.py` gives both files again byte for byte.

A second look then took each row away, wrote it twice, moved it, emptied each field, put a wrong word into each column of marks and changed the form of each file, 8,800 copies with checksums, `hits.csv` and `world.sql` made anew. 2,651 of them were seen by no fact, among them any one of the 15 right answers of the project taken away, and an empty `fits`. Six facts came for that: the columns and what may be empty, the words of the marks, the same ids in files that belong together, the end of a paper, the headings, the lines of the texts; and the fact on the 15 of 21 counts them now. What stays unseen is the order of the small words.

`check.py` wants two or more right answers in other words for each task and step, and all wrong ones of `cells/`, in `tests/fixtures/book_replies.rag.json`: 110 right ones and 226 wrong ones stood there after this job, 177 and 1,541 after the chapters. No task refused a right answer. One hint in 4.7 spoke of a wrong cause when a loop left out the other kinds with `!=`; it now looks at a list only. The programs ran in the page, too (`page.mjs`, Edge): 1,055 in Python and 26 in SQL, 0 differences.

**Files:** `tests/rag_world.py`, `tests/book_gate.py` (`world_of`), `tests/fixtures/book_replies.rag.json`.

1. `docs/rag/world/facts.py` becomes `tests/rag_world.py` with `rules` and `BROKEN`, as `evals_world.py`: 49 facts, a broken copy for each. `full.csv` is no file of the course, so `rag_world.py` reads it from the folder where it lies (`docs/rag/world/`, after job 13 `tools/rag/`), and compares `world.sql` with what `make_sql.py` writes. Add a line to `world_of`.
2. Then the harder question, which cost the last course a second round: **change each field of each file once** to another value of its column, and see which changes no fact notices. Those that a lesson or a task stands on get a fact. The rest is written down as free. The vectors are checked by their checksum of the text and by `hits.csv`, `ranks.csv` and the found pieces, which are worked out again from them.
3. `check.py --replies tests/fixtures/book_replies.rag.json` writes the wrong answers with their replies. Add by hand two or three right answers in other words for each of the 37 tasks and 7 steps: a comprehension for a loop, `sorted` for `sort`, another name, `Counter` or a dict.

**Proof:** the gate is green, and red on each broken copy; a right answer that is refused is a fault of the task.

### Jobs 4 to 10. The seven chapters

**Done.** The words in the table are those of the finished text.

One job for each chapter, one writer each, side by side in separate checkouts. **Files:** `src/content/books/rag/0N-<stem>.md`, `src/content/glossary/rag/<stem>.md`, `docs/rag/world/cells/N-<stem>.md`, and the entries of this chapter in `tests/fixtures/book_replies.rag.json`. Nothing else. A cell that must change is changed in `cells/` first; then `check.py --only <stem> --replies tests/fixtures/book_replies.rag.json`, then it is copied. A writer who must change shared data stops and says so.

The writer reads COURSE.md 1 to 3, their chapter, 8 and 9; FACTS.md 17 and the sections for the chapter; and one finished chapter of `src/content/books/evals/` for the tone. Cells are copied from `world/cells/`; as soon as a chapter is there, `check.py` compares each block with them, letter by letter. The number of words is the running text alone, without the widgets (COURSE.md 9).

| Job | Chapter | Sections, words | Look at |
|---|---|---|---|
| 4 | `why` | 4, 1,460 | what is invented and what is real, said once and clearly; `load` in three sentences; a page read and a checkpoint done land in `ghost.course.v1` |
| 5 | `cut` | 6, 2,100 | the class of 2.1; the joined `ffi` and `ff` must be seen in the text, not only in the cell |
| 6 | `words` | 6, 2,210 | the trial of sizes in 3.5, with its two ways to count; logarithm; the formula of BM25 in words before the code |
| 7 | `near` | 7, 2,520 | the scene with the map; where the numbers come from |
| 8 | `mix` | 6, 2,080 | "the mix does not pay here" must not sound like a law |
| 9 | `answer` | 8, 3,010 | the longest; the causes in 6.5 are a list |
| 10 | `seeds` | 7, 2,450 | hints 1 to 3; the whole program at the end; also `node tests/reader.mjs PROJECT` |

**Proof of each:** `build.py` without a lint line; `check.py --only <stem>`; gate, leak test and `reader.mjs WRITTEN:rag` for this chapter; the chapter in the page at 1280 and 375 px, dark and light; then a **fresh expert** who has not seen the plan checks each statement against the cells, the files and FACTS.md, and types each task wrongly in three ways. The second look checks only what was changed; there is no fourth round.

### Job 11. The frame

**Done**, but for the read in one sitting by somebody who did not write it. What was decided is in DECISIONS.md, "Decided in job 11". `book.json` has no field for what comes before a chapter; the line "Before it" in the text says it.

**Files:** `book.json` (targets), `00-welcome.md`, glossary links across chapters.

The welcome page with the ways in of COURSE.md 7, and what is saved and what is real. The words at the seams: does chapter 5 use a word that 4 has explained? Is each of the 80 entries linked where `terms.json` says? Count the words: 12,500 to 17,000. If it is over, cut text in chapters 4 and 6, not a check.

**Proof:** the build with all rules for a whole book, on a copy with `"final": true`; size of `book-rag.json`; a read from 1.1 to 7.7 in one sitting by somebody who did not write it, with a list of each place where they stopped.

### Job 12. A stranger does the project

**Done.** Three fresh readers: one read the whole course, one did the project as a beginner, one tried to pass it with programs that fit only the visible rows. They found 14, 16 and 17 things. What was weighed is in DECISIONS.md, "Decided in jobs 12 and 13". The checks of all seven steps got new cases, 41 known mistakes came to the 202, and 20 wrong answers of the tasks got a reply that fits them.

Two fresh readers without the plan do chapter 7 in the page, from the text alone. One of them does it as a beginner who makes the known mistakes and reads only what the page says. The other writes other right programs, as different as possible, and tries to pass with programs that fit only the visible rows. Also: the coach file (`docs/data/GUIDED-PROJECTS.md`) of one step given to an assistant: does it ask, or does it answer?

**Proof:** each step passed without a look at the key; each wrong program got a cause that helps; no false praise. What fails is mended in the checks first and in the text second.

### Job 13. Release

**Done**, points 1 to 3. What `check.py` alone had proved, and where it is proved now:

| It proved | Now |
|---|---|
| the untouched start of each project step hears a cause | the seven starts stand in `tests/fixtures/book_replies.rag.json`, each with its reply |
| 73 facts about the data | `tests/rag_world.py`, since job 3 |
| the examples and their outputs, all answers, all known mistakes | `tests/book_gate.py --book rag` |
| words of a section, links to the glossary and to other books | `build.py`, as errors, since the book is `final` |

Not carried over: that COURSE.md names every id, that a task has at least two other right answers, and that no line has more than 34 signs (`build.py` says so as a notice; this course has none). Whoever changes a cell looks at these by hand.

To take the course back: `"final": false` in `src/content/books/rag/book.json`, then `python build.py`. A learner's record waits unread.

1. `"final": true`. The course opens from the first screen, the greeting, the palette, help and `book rag`.
2. README, `CHANGELOG.md`, `docs/PRODUCT.md`, `docs/ARCHITECTURE.md`, `docs/COMMANDS.md`, `docs/v5/RELEASE-NOTES.md`: three courses. No new version number.
3. `check.py` finds each block of `world/cells/` letter by letter in the chapters (it compares since the first chapter was written). Then `docs/rag/world/` goes, except what makes the vectors: `embed.py`, `compare.py`, `make_sql.py` and `full.csv` move to `tools/rag/`, for without them nobody could change a piece. In the same step their paths change to `src/content/books/rag/` (`files/`, `world.sql`), and one run of each proves it: the files come out byte for byte. The lines in the three documents that name `world/` are changed. `rag_world.py` finds `tools/rag/` by itself.
4. The whole suite (`tools/suite.sh`), Chromium and Firefox, and an old open page beside the new files.

**The last look before the release** found replies that were not true for a program that is half right: a counting line inside a second `if`, or a name such as `ended`. Four tasks (2.2, 5.3, 5.5, 6.3) were tried with 42,000 wrong programs put together by a script, which knew for each what it really does. 12 of them still get an untrue reply, all in 2.2, with three or more steps that undo each other. 45 programs stand in `tests/fixtures/book_replies.rag.json`. Whoever writes a reply such as "this counts all ..." binds its pattern to the depth of the line (`\n {8}if`), for a pattern that sees only the line does not see the `if` around it.

**Proof:** all green; the nine other books byte-identical to the commit before job 1; the check for names and paths over the whole difference. The push is not part of a job: the owner says so.

## 4. What was tried for this plan

The first two lines are the last run of job 13, just before the folder was removed. The others are from before the chapters.

| | Result |
|---|---|
| `check.py` | 44 sections, 46 examples, 37 tasks, 7 steps with 243 known mistakes, 1,062 wrong answers with their replies; 4,375 rules, those of the typed answers among them; 73 facts, and the gate shows each red on its broken copy. It reads the book twice, the second time as a finished one with the glossary, for a draft hides a long sentence in a task (B10) and a word before its page (B11) |
| `page.mjs`, Edge | 3,314 Python and 99 SQL programs in the page's own engines: the same output and the same errors as here, but for the words of one error message (a wrong answer of 3.1: Python 3.14.4 adds "Did you mean 'or'?"). Its reply is the same. Python 3.14.2, SQLite 3.54.1 in the SQL cells |
| `leak.py` | 180 pieces against the graded questions of both tracks: nothing found; the most alike is at 0.80 |
| `embed.py`, run again, also from `tools/rag/` | the three files with numbers come out byte for byte |
| `compare.py` | `embed.py` against the network that the makers exported (`model.onnx`): 150 texts, lowest cosine 1.000000, largest difference of one number 1.4e-07 |
| the 94 blocks of the cells, before the folder was removed | all in the chapters, letter by letter, and the chapters have no others; the 19 files, `world.sql` and the 80 words were the same in both places, and all 1,054 wrong answers with a reply of their own stood in the fixture |
| a chapter file made from the cells, and one with a changed letter | the first is silent, the second is named |
| not tried | the coach's text with an assistant, screen readers, a phone |

## 5. Risks

- **The text calls saved answers the work of a model.** The largest risk to trust. Said in 1.1, on the welcome page, in 7.6 and on the page of findings; the expert of each chapter looks for it.
- **A number is right here and is read as a law.** "Words 20, meaning 20, mixed 22" holds for 36 invented questions. Each such number has "here" beside it.
- **Somebody changes a piece and forgets the vector.** The checksum makes the build red; the way back is `embed.py`, which needs the model on that computer.
- **Seven chapters, one voice.** Job 11 has the time for it; the writers read the same finished chapter first.
- **Size.** The book holds all files from job 2 on. If it is over 110 KB gzipped when four chapters are in, shorten `seed_*.csv` or the replies before the rest is written.
