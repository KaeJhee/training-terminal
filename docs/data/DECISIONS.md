# Databases and Data Cleaning: decisions

Why the plan is as it is, so that nobody has to decide it twice. Dates: 2026-12-28. The plan was read by three reviewers, one as a learner, one as an expert for SQL and data, one as the builder of the engine. They reported 56 findings, some of them twice.

## 1. Decided by the owner

- The course stands beside the seven tracks and is no eighth track. `TRACKS`, the 350 core questions, their ids, tiers and gates, the share codes and `STATE_VERSION` do not change. No new version number.
- Always open. It uses the book reader, its widgets and its cells. SQL and Python, with notes where Snowflake differs.
- Progress, if it is stored, goes in its own `ghost.*` key.
- Six subjects, one chapter each.
- All data is invented: no real company, person, bank or routing number.

## 2. Decided in this plan

| # | Decision | Why |
|---|---|---|
| 1 | One book with the id `data` in a list `COURSES` beside `TRACKS` | the smallest change that leaves the seven books byte-identical |
| 2 | Progress in `ghost.course.v1`, although `ghost.book.v1` would carry it without new code | those are the owner's words. The cheaper way is written down in ENGINEERING.md 7 for the owner to choose |
| 3 | The capstone is a seventh chapter, `may` | each step needs a page. The six subjects stay one chapter each |
| 4 | Workshops and capstone steps get an example and a checkpoint | the lint asks for both, and the reader calls a section done when its checkpoint is. A new kind of section would change the lint and the reader for all books |
| 5 | Wrong answers of a `run` cell may have more than one line | 50 of them cannot be written in one line. The other way was to throw them away, and the replies with them |
| 6 | No pandas | 7.6 MB more to load, and it hides what a join and a double are |
| 7 | `world.sql` with load lines, and the CSV files, are the only sources of the data | before, the finished SQL lay beside its source, and the two could drift apart |
| 8 | Outputs of a query have a ruler line under the head | as in the SQL book; the gate reads that form |
| 9 | A question without code is a `choose` in the checkpoint, not a `predict` | a `predict` needs a program to run |
| 10 | "Where to start" is a list, not a table | the reader draws no table in its text |
| 11 | A hire of the last day without a trip gets the reason "look next month", and a task then looks there | with a tolerance of one day the van may leave on the first of the next month. "Leaves next month" would claim what nobody has seen |
| 12 | Money that was put aside stays in the reports | without it the report looks better than the month was |
| 13 | A proposal (12 for the swapped 21) is never counted as a match | a program proposes, a person decides |
| 14 | The three errors of `monday` cancel in the count *and* in the sum | with one of them alone, the total would have shown it, and the lesson would not be true |

## 3. The findings of the review

Each was tested against the snippets, the engine's code or, for Snowflake, the documentation. **None was refuted as a whole.** Two were blockers for the text, two for the build: H311 is still out and was judged bad (May); a checkpoint of 4.1 named the wrong side; workshops had no checkpoint; wrong answers had more than one line. All are mended. In these cases the cure differs from the one that was proposed, or a part of the finding did not hold:

| Finding | What was done, and why not as proposed |
|---|---|
| The report on the movers does not add up: one rental is missing | Proposed: a further rental. That would give the numbers of the file a largest value equal to their count, and a wrong answer of `ws1-grain` would pass. Done: one job fewer, and rental 10 was never moved |
| `INSERT OR IGNORE` hides faults, so do not use it | Holds for a real load. `pressed-twice` now teaches `ON CONFLICT DO NOTHING`, and 1.3 and 2.7 say what `OR IGNORE` hides. It stays where a task *tests the rules of a table* (chapter 1, 7.4): the rows that remain show which rule is missing, and 7.4 lists what was refused |
| Teach `STRICT` for words in number columns | One sentence in 1.5. The course keeps `typeof`, because it shows *why* a word gets in. An answer with `STRICT` in `four-guards` is told that it stops the whole load, where the task wants the bad row skipped |
| The whole program of the capstone should match the two systems too | It would be twice as long and hold the answers of 7.5 and 7.6. It loads, repairs and judges, and its title says so: "Load May in one go" |
| The rule "back is not before out" needs a cell of its own | It has an example (`not-before`), and the reader writes it in `may-tables` |
| Workshops need another kind of section | See decision 4 |
| No new storage key is needed | True for the engine; against the owner's words. See decision 2 |

The same kinds of mistake were looked for in the other snippets. Mended wherever they stood: padding without a test of the length; a bare column beside `COUNT`; rows with NULL that fall between two tables; a column named `jobs`, a word that a core question reserves; Python that the Python book does not teach early enough (`sum` over a generator, number formats, `continue`); an empty text compared with a day.

## 4. Checked, and how

This was the check of the plan. `check.py` and `leak.py` went with `docs/data/world/` in job F3; `tests/book_gate.py --book data` and `tests/answer_leak.mjs --track data` do their work on the finished course.

| What | How | Result |
|---|---|---|
| All SQL snippets, right and wrong answers | `check.py`, in the page's SQLite 3.54.1 | OK |
| All Python snippets, right and wrong answers | `check.py` in Python 3.14, and all of them in the page's own Python worker (Chromium) | the same output |
| The clean tables come out of the raw files | `steps()` in `check.py` | OK |
| `may-judge` and the whole program also judge March correctly | the same | OK |
| No task gives away a core question, a beginner item or an exam | `leak.py` | 0 findings |
| Words and sentence length of tasks, prompts and replies | the voice lint of `build.py` | OK |
| Five Snowflake points: rounding, `LPAD`, `DATEDIFF`, order of NULL, `COUNT_IF` | read in the documentation, through a summarising tool | read, not run |

Not checked: Firefox, Safari, a phone; every sentence about Snowflake by somebody who works with it; the engine changes, which were not built then.

## Settled after the review, 2026-12-28

- Progress of the course: its own key, `ghost.course.v1`, as planned. The record of the seven books stays as it is.
- The final project is chapter 7, id `may`, and it is a guided project: GUIDED-PROJECTS.md. Engine job E5 builds its checker.
- Chapter 2 needs Python; readers who know only SQL get the route past it on the welcome page.
- The Snowflake notes are checked by an expert agent against the current documentation (F2). What cannot be confirmed is removed.
