# v5.0.0 "Foundations": build spec, entry point

Status: built, released as v5.0.0 on 2026-12-28. What learners read about it: [RELEASE-NOTES.md](RELEASE-NOTES.md). The spec was written against `d6ea028`; the section files say what was wanted, `CHANGELOG.md` what exists.

| File | Owns |
|---|---|
| this file | scope, contracts as adopted, build plan, checkpoints, release and rollback, review log |
| [ENGINEERING.md](ENGINEERING.md) (E..) | code hooks, the item schema (4.1), GuidedEngine, exam draw and states, storage keys, share codes, files, hashes, budgets, tests |
| [LEARNING.md](LEARNING.md) (L.., LD, LQ, K1-K7) | what each beginner tier teaches, final C++ copy, concept map shape and checks (4), audit (5), exam pool (6), voice (7) |
| [READER.md](READER.md) (R.., RP, RQ) | reader, transition, fence and markup syntax, widgets, glossary page, accessibility |
| [BOOK-CPP.md](BOOK-CPP.md) (B.., BP, BQ) | C++ section, concept and glossary ids, both sample sections, book voice, compile gate, leak rules |
| [BOOK-SQL.md](BOOK-SQL.md) (SB.., SN, SQ) | the SQL book: sections, homes, terms, slips, the office and its tables, gate, splits |
| [BOOK-CUDA.md](BOOK-CUDA.md) (CU.., CQ) | what the CUDA book changes: its sections, concepts and glossary ids, its world, half-truths, gate and data files |
| [mock-reader.html](mock-reader.html) | the look of the reader; its text is sample text |

If two files disagree, the owner is right and the other is a bug in the spec. The decisions F1-F13 are in [V5-FOUNDATIONS-PLAN.md](../V5-FOUNDATIONS-PLAN.md).

## 1. Scope of v5.0.0

**In:** Absolute Beginner in all seven tracks (10 graded items and 2-4 read pages each); the test-out exam (36-item pool per track); the concept map with its test; the audit of all 350 core questions; seven rewritten Introductory lessons; the reader with its transition; the C++ book (54 sections, 6 recaps, about 18,000 words) and full C++ glossary (161 entries); about 16 beginner glossary terms for each other track; six achievements; share code GT2.

**Also in, since 22 December 2026:** the other six books with full glossaries (BOOK-CPP.md 9), the SQL `table` diagram and live `run` cells. There is one release and no v5.1. Core question ids, order, tiers, keys and share-code bits do not change (E1, E96, L-33).

## 2. Decisions and where they are met

| F | Decision, short | Requirements |
|---|---|---|
| F1 | New first tier in every track; nobody is pushed back; `start <track> beginner` | E1, E2, E12, E29-E34, E60, E61, E71, L-1, L-21 |
| F2 | Test-out exam opens Introductory | E12, E72, E73, E36 |
| F3 | Guided formats | E62, E65-E70, L-12 to L-16 |
| F4 | CUDA and HIP from zero, on C++ Beginner and Introductory only | L-21, L-22, LEARNING.md 3.5, 3.6, 4.2, B55 |
| F5 | Audit of all 350; moving a question is the last resort | L-33 to L-37, L-47, L-51, E96 |
| F6 | A book per track, one chapter per tier | B1-B6, B14, B15; BOOK-CPP.md 9 |
| F7 | Interactive reader; scan-out and draw-in; Esc returns to the question | R1, R6, R30-R34, R40-R47 |
| F8 | Progress saved, counts toward achievements | R54, R170, E75, E79 |
| F9 | One release: the C++ book is the model, the other six follow it in v5.0.0 | R23, B56, E87, section 4 here |
| F10 | 12 items, own pool, no hints, 10 of 12, free retakes, sections to read | E73, E74, L-40 to L-46, R19 |
| F11 | Four interactive features in the C++ pilot | R81-R84, R90-R93, R95-R98, R100-R107, B46-B49 |
| F12 | Friendly coach | L-38, L-39, L-48, L-50, B10-B13 |
| F13 | Books open at any time | B5, R22, R23 |

## 3. Contracts as finally adopted

| C | Final form |
|---|---|
| C1 | Unchanged. Ids `<py\|sql\|js\|rs\|cpp\|cuda\|hip>_beg_01..10`, pages `_beg_r1..4`, exam items `_bx_01..36`. Item 10 is the one `write` item. |
| C2 | Unchanged, proven by the cost table in ENGINEERING.md 3 (E60). |
| C3 | Unchanged, plus one rule for access, `coreOpen` (E2): sprint, daily and map previews of a track wait for its beginner tier too. |
| C4 | GuidedEngine grades five formats, pure and synchronous. `write` uses the track's engine for the verdict (async for Python, JavaScript, SQL), and `coach` / `miss` for the words (LD3). One item schema for tier, exam and book: ENGINEERING.md 4.1. |
| C5 | Unchanged, and: pool of 36 in 6 groups (L-40), at least 5 of 12 typed, no `write` or `type_along` in an exam. The result lists pages and items, and for a track with a `final` book its sections. |
| C6 | `src/content/concepts.json`, shape and checks in LEARNING.md 4. "Earlier" is the reach table (4.2). A page, item or lesson must teach the concept; **a book alone fails** (L-30). |
| C7 | Unchanged, and: the reader is a separate `book-reader.js` and `.css` (R2). `book.json` lists all 60 sections from chunk 1 (B60). Links from questions to sections come from an index in `beginner-bundle.js` (E84). Pattern-graded languages show recorded output; the page never claims to run them (R4). |
| C8 | Keys `ghost.beg.v1`, `ghost.exam.v1`, `ghost.book.v1`, `ghost.gloss.v1` (ENGINEERING.md 8.1). `STATE_VERSION` stays 4. `export` gains one field, `beginner` (E76). |
| C9 | Unchanged. It now also binds the Introductory lessons (L-47) and the book's cells (R81). |
| C10 | 19 chunks, none over 1.3M. |

## 4. Build plan

Branch `feature/v5.0`. Every chunk ends with all CI jobs green, `git diff` clean after a rebuild and no red-team floor lowered (E95). `BEG_TRACKS` stays `[]` until chunk 11, which opens all seven, so nothing half-built is visible. Estimates are agent tokens from the size of the work, not measurements. At 1.0M with work left: commit what is green and start the next chunk. Regions are named in ENGINEERING.md 12; no two open lanes share one.

| # | Chunk | Lanes | Files | Needs | Accepted when | Est. |
|---|---|---|---|---|---|---|
| 1 | Contracts | build; engine | `build.py`, `sw.js`, `ci.yml`, `books/cpp/book.json`, region G, `tests/guided_qa.mjs`, `tests/fixtures/beginner/cpp/` | v4.5.0 merged | E77 lints pass LEARNING.md's C++ items as fixture and fail one mutation each; E84, E85; E65-E67 cases; greps of ENGINEERING.md 2 re-run on v4.5.0 | 1.1M |
| 2 | State | one | regions B1, S; `tests/lib/beg_seed.mjs`, tests | 1 | E75, E76, E78, E79, E92; old fixtures decode | 1.1M |
| 3 | Tier flow | one | regions B2, H, C | 2 | E12-E18, E36, E45, E68-E72 on the C++ fixture; three keyboard, tap and screen-reader runs | 1.0M |
| 4 | Exam and gates | one | regions B1, B2, H | 3 | E19-E52 rows not yet done; E61, E73, E74; the text test of L-42 (exam near copies) exists, for chunks 5-8 to pass | 0.9M |
| | **Checkpoint A** | | | | | |
| 5 | Content: C++, Python | two | `content/beginner/{cpp,python}`, `glossary/python` | A | E77 with the tracks in `ready`, E94, L-1 to L-11, L-17 to L-19, L-40 to L-46, L-48, E87 | 1.2M |
| 6 | Content: SQL, JavaScript | two | the same, those tracks | A | the same | 1.0M |
| 7 | Content: Rust, CUDA | two | the same, those tracks | A | the same | 1.0M |
| 8 | Content: HIP; red team | two | HIP content; `tests/redteam_guided.json` | 5-7 | the same; E93 floors, 0 false accepts | 0.9M |
| 9 | Concept map | one per 2 tracks | `concepts.json`, `tests/concept_check.py` | 5-8 | L-24 to L-29, L-32; `assumes` for 350 + 70 + 252; K1-K7 run as notices and list the audit's work | 1.0M |
| 10 | Audit 1: Python, SQL, JavaScript, Rust | one per track | region Q and `tier-*.md` of those tracks, `docs/v5/AUDIT.md` | 9 | L-33 to L-37, L-47; K1-K7 hard for these tracks | 1.3M |
| 11 | Audit 2: C++, CUDA, HIP; switch on | one per track | the same, those tracks; `index.json` | 9, 10 | the same, and L-51, LQ1; then `open` = all seven | 1.2M |
| | **Checkpoint B** | | | | | |
| 12 | Book tools | one | parser and `--dump-book` in `build.py`, `tests/book_gate.py`, book part of `answer_leak.mjs` | 1 | R65, R70-R74, B30-B36, B40-B50; both samples of BOOK-CPP.md 5 compiled and green | 0.8M |
| 13 | Reader 1 | one | `book-reader.js`, `.css`, region R, `tests/reader.mjs` | 4, 12 | T1-T8 and T11-T19 of READER.md 9 | 1.1M |
| 14 | Reader 2 | one | the same | 13 | T9, T10; both samples render at 375 and 1280 | 1.2M |
| 15 | Book W1: chapter 1 | one | `books/cpp`, `glossary/cpp` | 14 | B63 report, B51, B52. The PO is offered chapter 1 to read | 0.5M |
| 16 | Book W2: chapters 2, 3 | two | the same | 15 | B63, B51, B52 | 0.9M |
| 17 | Book W3: chapters 4, 5 | two | the same | 16 | the same | 1.0M |
| 18 | Book W4, W5: chapter 6, whole read | one | the same | 17, 11 | the same; `final: true` | 1.1M |
| | **Checkpoint C** | | | | | |
| 19 | Release | one | all | 18 | section 6 | 1.0M |

Total about 19.3M (16.5M before the reviews; the growth is chunks 4, 9 and 12, the glossaries and the rewritten lessons). Order: 1-4 strictly. 12 can run beside 2-4, and 13-18 beside 5-11, except that 18 needs 11. One lane at a time edits the template's region H.

## 5. Checkpoints

| | Must hold |
|---|---|
| A | E61, E73, E74 and E78 green on the fixture tier, with `open` set by the tests only; the E45 table of ways out green; all v4.5.0 `engine_regress` rows green and their diff read line by line; the shipped build shows no beginner text |
| B | `open` = 7 tracks; `concept_check` green with no exceptions for pages, items, lessons and section ids (that a book section's text holds its probe is still a notice, because the book is not `final`); code gate green; 0 red-team false accepts; no S0 row open; a new learner goes from `start` through the tier and the lesson to the first core question in all 7 tracks |
| C | book, glossary and concept lints green with `final: true`; Esc returns to the same question with the typed text; the second visit works offline, also right after a release (E82); budgets of E83 met; R150's screen-reader pass done by a person |

## 6. Release and rollback

**E100, checklist.**

1. Version sites: footer, `CONTENT BUNDLE` comment, mobile and desktop boot banners, README badge, `CHANGELOG.md` entry with md5s (now also `beginner-bundle.js`, `book-reader.js`, `book-reader.css`, `book-work.js`, `books/*`), `CACHE` in `sw.js`.
2. Totals: "350 graded questions" stays true for the core. Add "plus a 10-step Absolute Beginner tier per track" to `og:description`, the README's totals line and `help`. Grep `350`, `five tiers`, `seven` and `GT1`, and justify each hit.
3. `og.png` with `tools/og_shot.mjs` (the rail has a new row), `og:image:alt`, README screenshots.
4. `docs/ARCHITECTURE.md` and `docs/COMMANDS.md` (rules in `CLAUDE.md`): storage table, share codes, new files, lints, commands, and the exception that book files are not in `PRECACHE` (RP6).
5. CHANGELOG downgrade note: "v4.5 ignores Absolute Beginner progress and cannot read GT2 codes". If L-20's hallway test was not done, the release notes say so.
6. Review by an agent that built none of it; findings fixed.
7. Tag after every job is green on `main` and Pages has deployed.
8. Live check on a clean profile: `start sql` shows the beginner tier; an exam can be passed; the lesson follows; a GT2 code round-trips; a v4.4 and a v4.5 code import; the book opens, closes and opens offline; a profile with v4.5 progress goes straight to its core question.

**E101, rollback.** Triggers: a learner with core progress in a track is sent to its beginner tier; any loss of stored progress; a page error on boot; items refusing their own answers in more than one track.

- **Default: v5.0.1 with a new `CACHE` name and `"open": []`** in `src/content/beginner/index.json` (or without the one bad track). `begCleared` is then true for the switched-off tracks, their beginner rows and commands vanish (with one track off, `start cpp beginner` says that it is not open right now; with none open it acts as in v4.5), and books stay. All `ghost.*` keys, GT2 decoding and the achievements remain, so nothing is lost when the tier returns. It is one JSON line and a rebuild; `beginner_guards.py` proves that build on every push.
- **Full revert to v4.5.x code** (new number, new `CACHE`) is also safe, because no key that v4.5 reads was changed. Cost: GT2 codes are refused with a clear message, and learners with only beginner progress see Introductory 0/10.
- Never deploy an old `CACHE` name again.

## 7. Known gaps of this spec

- Both sample sections are compiled and green since chunk 12 (`tests/book_gate.py`).
- Four sources in LEARNING.md 1.3 were read only through abstracts or reviews, as it says there.
- Severities of the 280 later core questions are unknown until chunks 10 and 11; the estimates assume the rate of the first 70.

## 8. Review log

Verdict "fixed" means as the reviewer asked; "fixed, other way" names the difference. ER = engineering review, TR = teaching review, m = its minor list.

| Finding | Verdict | Change |
|---|---|---|
| ER1 lints reject finished content (blocker) | fixed | one schema in ENGINEERING.md 4.1, E77.1, .2, .6; the C++ items are the lints' fixture |
| ER2 two concept-map shapes | fixed | LEARNING.md 4 owns it; E64, B4, BP1, L-30, L-51 |
| ER3 section references before the book | fixed | B60 (all ids in chunk 1), E77.7, K2, L-31, Checkpoint B |
| ER4 `_beg` survives ways out | fixed | E45: one `_leaveBeginner()`, eight callers, a test row each |
| ER5 exam counted twice in two tabs | fixed | ENGINEERING.md 7.2: compares `a.length` too; E73 |
| ER6 `show` after a wrong answer | fixed | ENGINEERING.md 5.3: empty buffer, Up brings the line back |
| ER7 no source for question-to-section links | fixed | E84, B65; R11, R16, R18, R19 |
| ER8 six glossaries without an author | fixed | E87, B23; chunks 5-8 |
| ER9, TR B-1 Introductory lesson suppressed (blocker) | fixed | E36, E72, ENGINEERING.md 6 step 4 |
| ER10 "open this question" underspecified | fixed | R24 with four states, T6 |
| ER11 reader files, offline, chunk 9 overloaded | fixed | E80-E83, R165; chunk 12 split out; total re-added |
| ER12, TR M-10 raw engine text in cells | fixed | `coach` and `miss` in cells: R81, B48, sample 5.1 |
| ER13 streak | fixed | E26 leaves `streak` alone; E79 |
| ER14 inventory gaps | fixed | E51, E52, `currentQ` in E71 |
| ER15 options that are numbers | fixed | ENGINEERING.md 5.2: letters only |
| ER16 `proof` on `spot_mistake` | fixed | ENGINEERING.md 4.1, E94 |
| ER17 warnings fail the build; two widths | fixed | E85; 37 everywhere (L-10, R73) |
| ER18 lints for `write` and `cell` | fixed | E86, R81, B48 |
| ER19 glossary cap | fixed | 65,536 characters, oldest dropped first (E75 table) |
| ER20 history | fixed | R22, R32, R33 |
| ER21 glossary path | fixed | one form: `glossary/<track>/<part>.md` (ENGINEERING.md 4, R125) |
| ER22 `api` mismatch | fixed | R166 |
| ER23 `show` advertised too early | fixed | E17, E19, E67 |
| TR M-1 Enter changes meaning | fixed | L-50, item 10, E15, E36 (key lines) |
| TR M-2 no word on moving or help | fixed | L-49, E71 |
| TR M-3 item 5 has two right answers | fixed | prompt; the compiler text says "close to the spot" |
| TR M-4 false coach texts | fixed | items 1, 4, 10; L-48; table 2.12 re-run through CppEngine |
| TR M-5 exam item 7 | fixed | prompt; L-44 |
| TR M-6 WHERE before it is taught | fixed | SQL item 6 |
| TR M-7 concepts with no page | fixed | HIP and CUDA page 3, Python page 1, CUDA item 9 |
| TR M-8 the dot, `gridDim` | fixed | concepts `component`, `grid-size`, index ids; pages 2-4 of both GPU tracks |
| TR M-9 Introductory lessons stay expert text | fixed | L-47, K7 over lessons; chunks 10, 11 |
| TR M-11 `cpp_intro_06` ambiguous | fixed | LEARNING.md 5.4 and 7.4; `cpp_intro_04` too |
| TR M-12 three source rows | fixed | S2 kept as materials only; S4 and S5 links checked by the editor |
| TR M-13 sample breaks B11 | fixed | sections 1.2 and 1.3 swapped; `type`, `int`, `statement`, `semicolon` moved home; sample 5.1 |
| TR m1 page width | fixed | all four pages re-wrapped to 41, checked by script |
| TR m2 page 1 overloaded | fixed | the compiler moved to page 2 |
| TR m3 "Most people" | fixed | item 2 |
| TR m4 "empty" | fixed | item 10 coach |
| TR m5 CUDA item 7 | fixed | prompt |
| TR m6 HIP item 4 | fixed | a read instead of a write |
| TR m7 gaps that refuse valid code | fixed | `var` gets its own text; JavaScript `;` rule in ENGINEERING.md 5.1; Rust prompt |
| TR m8 made-up `tools` table | fixed | caption |
| TR m9 three concepts in one item | fixed | SQL 1 and 9, JavaScript 8; also exam item 5 |
| TR m10 "Python's word" | fixed | JavaScript item 3 |
| TR m11 uneven severities | fixed | shown but never explained is S0 (5.2); three rows and the totals changed |
| TR m12 two rewrites of `sql_intro_02` | fixed | 7.4 is the one |
| TR m13 `1e-6f` | fixed | concept `scientific-notation`, `intro.declarations`, LEARNING.md 5.7 |
| TR m14, m15 glossary examples | fixed | `kind`, `given` (B25); checked variables (B45) |
| TR m16 race condition alias | fixed | removed |
| TR m17 a cell to play with | fixed | `vary` cell in 5.1; protected from the cut (READER.md 10) |

Declined: none. Found while editing: E15 and ENGINEERING.md 5.3 disagreed about Ctrl+Enter on a `write` item (it now checks); the first run of the value rule in item 10's coach was false for `int tire_count = 8` followed by a second line (rule changed).

## 9. Needs the product owner

None. No finding changes a signed-off decision F1-F13. Every open question (LQ, RQ, BQ and ENGINEERING.md 14) has a default inside them.

**Approved by the PO on 2026-12-28:** the stricter checks of 90 core questions (34 Python, 24 SQL, 32 JavaScript; `src/content/asks/`). They refuse some answers that v4.5.0 accepted, and finished questions stay finished.
