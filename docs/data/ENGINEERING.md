# Databases and Data Cleaning: engineering study

How the book reader can carry the course with the smallest sound change. Line numbers are those of commit `f3f681e`. T = `src/index.template.html`, B = `build.py`, R = `book-reader.js`. "Measured" means it was run for this study in Chromium on the page of this commit; everything else was read in the code. Built so far: 3.1 and 3.2 (job E1), and section 4 with the wrong answers of more than one line (job E3). Where two ways were open, [DECISIONS.md](DECISIONS.md) says why it is this one.

## 1. Answer

- **Make the course one more book with the id `data`**, in a new list beside `TRACKS`. No new page, engine, worker or command word, and one new storage key, `ghost.course.v1` (section 7). `TRACKS`, the question bank, ids, tiers, gates, share codes and `STATE_VERSION` are not touched.
- **Each block, widget and checkpoint question carries its own language.** A code fence names it already (` ```sql `, ` ```python `); the others get one new line, `lang: python`. The page gets a `lang` field, and only this book has it. The other seven book files must stay byte-identical: that is the first acceptance check.
- **Workers stay as they are.** Python already accepts a `setup` program and SQL already accepts a `world`. Both were run with files and tables of a course (section 4).
- **pandas: no.** `sqlite3` and every standard module asked for work today.

## 2. Where "language = track" is assumed today

| Where | What it assumes |
|---|---|
| B:146, 2228, 4710, 4879; `--dump-book` choices | a book belongs to an entry of `TRACKS`. `books/data` gives "[B60] not a track"; `--dump-book data` gives "invalid choice" (measured) |
| B:4395, 4483, 4642, 4713 | `BEG_PREFIX[track]`: a `KeyError` for a book without questions |
| B:3199, 3201, 4323 | `BOOK_WORDS[track]`: the same |
| B:3901 `fence` | one fence word for each book, `BOOK_FENCE[self.track]` |
| B:3734, 3883, 3905-3916, 3932, 4327 | comments that state results, `error=`, `warn=`, code colours |
| B:3955, 4021, 4043, 4077, 4097 | "What comes back?", the `table` part of a scene, the form of a cell, ordered rows |
| B:4196-4242 `question` | `endless`, `asks`, number words, colours, `beg_target_problem` |
| B:4580 `read_book` | only the book named `sql` has a `world.sql` (also B:3204 in `lint_book`) |
| B:4495 `glossary_page` | colours of a glossary example |
| R:307-314 `codeBlock`, R:336 `draw` | "The answer:" or "The screen shows:", a drawn table, who stops the code |
| R:753, 757, 787 `question` | "comes back" or "prints", and the `lang` for `GuidedEngine` |
| R:933-1038 `KINDS.cell` | one `t` is the language **and** the key into `books[t]` (R:936, 1032). These two must part |
| T:13385 `BookHost.run` | picks the engine by `t`, and passes `world` to SQL only (T:13395) |
| `tests/book_gate.py` `other_book`, `offline`; `tests/book_bench.py` `rules`; `tests/answer_leak.mjs` `checkBook`; `tests/lib/book_leak.mjs:65, 108` | one bench, one lexer and one question bank for each book |

Not a language, and must stay the book id: links and addresses (B:397, 409, R:692), records, `pages`, the glossary.

**Chapters are assumed to be tiers too.** `lint_book` demands exactly the six tiers in order (B:3160) and `SECTION_ID_RE` the ids `beg` to `mas` (B:2219); titles come from `BOOK_TITLES` (B:3224). Two rules of style ask for the stems `beg` and `intro`: 14 words a sentence (B:3238, 4303), and `miss` with a `coach` in each cell (B:4113). The page has no such rule: it splits an id at the dot (T:13098, `sections`; T:12320, `bookChapters`) and uses `tier` only for a colour, with a fallback (R:247, 346).

## 3. One book, two languages

### 3.1 Lists in build.py

```python
COURSES = {"data": {
    "langs": ("sql", "python"),          # the first is the default
    "chapters": {"tables": "Design tables and link them", "load": ..., "clean": ...,
                 "match": ..., "checks": ..., "quality": ..., "may": ...}}}
BOOKS = (*TRACKS, *COURSES)
```

- `BOOKS` replaces `TRACKS` in `VERSIONED_TEXTS`, `SIZE_BUDGETS`, `stale`, the `--dump-book` choices and the folder test in `build_beginner`.
- `chapters_of(book)` gives stem, colour tier and title: for a track, today's three tables; for a course, its own. Used at B:3160-3214, 4310, 4373, 4551, 4566 and by the section id test. Files are then `01-tables.md` to `07-may.md`.
- Own stems are worth it: the id goes into the address and the learner's record, so it cannot change later. Give each chapter a `tier` value for its colour.
- `BOOK_WORDS["data"]` is `(13_500, 17_000)`. The welcome keeps its 150 words. In the course, `tables` and `load` have the 14 words a sentence of `beg`, and every chapter needs `miss` and `coach`.
- `core_ids` is `[]`, so `for` in `book.json` is an empty list everywhere, `of` is `{}`, and glossary entries have `q: []`. The course has no beginner items, exam or row in `concepts.json`.

**As built (E1).** Each chapter in `COURSES` is `stem: (tier for the colour, title)`. In the `book.json` of a course a chapter is `{"id": "tables", "sections": [...]}`: `id` stands where a track has `tier`, and all seven are listed, in order. The page must have the keys `book_data` and `gloss_data` in `ASSET_V` as soon as the course has a text; until then `build.py` does not ask for them. Courses stand behind the tracks in `BOOKS_ON` and in the index of `beginner-bundle.js`. Sample: `tests/fixtures/book/{books,glossary}/data`.

### 3.2 Grammar

A code block needs nothing new (` ```python body id=read-till `). In a widget `lang: python` is a line like `title:`; in a checkpoint it stands, indented, below its question.

- Add `lang` to `WIDGET_KEYS` and `CHECK_KEYS` (from B:3256) and to `GLOSSARY_KEYS`. In a one-language book it is an error; in the course it must be one of `langs`. Without it the first language holds; print a notice for a `cell` without it.
- An `anatomy`, `predict`, `spot` and `cell` take it. A `scene` takes the language of the block it `follows`, else SQL, so `table` parts work (6.1 draws its four boxes with one; `grid` has no words in its cells).
- `uses=` may only name an item block of the same language: new lint in `uses` (B:3941).
- In `BookParser`, pass a `lang` through `fence`, `widget`, `question`, `cell`, `anatomy`, `code_width`, `results`. Do **not** switch `self.track` for a moment: `closed` and `links_out` read it in the same calls (B:3663), and a link would go to the wrong book.
- **Wrong answers of more than one line.** `accept` and `reject` are one line each today (B:4091, 4094 take `.value`). In a `run` cell let them also be an indented block, joined with `\n` as `code` is. 50 answers in `world/cells/` need it; Python cannot say them in one line. `reject` then needs no arrow there: the reply is a `coach:` or the `miss:` line. Good and broken example in `tests/book_guards.py`.
- **No new kind of section.** A workshop and a step of the capstone have a code block, a widget, a "You can now" line and one checkpoint, as B14 asks (B:4296), so neither the lint nor the reader's idea of a finished section changes (R:129, T:12320-12329).
- **A long program to change** (`may-in-one-go`) is a `cell` of the `run` form with `code` only. A body block cannot be edited or run by the reader.
- Output: `"lang"` on the block, widget or checkpoint item, and on each row of `blocks`, `widgets`, `items` and `glossary` in the dump. The course always writes it, the other books never.

**As built (E1).** `keys_in` adds `lang` to the keys of a course only, so in another book it is an unknown key; `take_lang` reads it. A `scene` has no such line, but its output has the field. A cell with `expect` needs `miss` and a `coach` (R81). A checkpoint question without `lang:` counts as SQL, also a `choose` in a chapter about Python: name it there, so that the leak test and the gate read it with the right language.

### 3.3 Reader

- `draw`: `const lang = b.lang || ctx.track`; `codeBlock(b, lang)`; `widget(b, {blocks, lang, ...ctx})`.
- `question`: `const lang = item.lang || ctx.lang`, for R:753, 757, 787.
- `KINDS.cell`: `t = ctx.lang` for engine, words and `straight()`; `books[ctx.track]` for the world and for `home`.
- `NAMES` (R:19) gets `data: 'Data'`: "Data book", "Data glossary". The tag of a cell and its "loads Python once" button follow from `t`.

About 12 changed lines. Room left (measured): `book-reader.js` 11,132 bytes, but only **1,965 gzipped**; `book-reader.css` 1,676 and 1,853.

## 4. The world of a cell

One world for the whole book, made anew for every run, as in the SQL book (B81). Worlds for each section would need more grammar.

Sources, in `src/content/books/data/`: `world.sql` and `files/*.csv`.

### 4.1 SQL

- Generalise B:4580 and B:3204 from "is `sql`" to "SQL is one of its languages". `sql-worker.js` runs `msg.world` after its rebuild (`exec` branch), so no change there.
- **The page's own tables are in the way.** The worker always creates `customers`, `mechanics`, `vehicles`, `work_orders` (T:2169). `CREATE TABLE customers` in a cell fails with "table customers already exists" (measured), and chapter 1 is about creating tables. So `build.py` puts four `DROP TABLE` lines, children first, names read from `SCHEMA_SQL`, before the course's world. Measured: the cell then works, `sqlite_master` shows only the course's tables, and the next run without a world has all ten customers again. The SQL bench needs no change for this: it runs site plus world (`Sql.meet`).
- `lint_world` allows `CREATE` and `INSERT`, 6,000 characters. Check the author's text before the `DROP` lines go in. Give the course 16,000: a world of 15 KB took 4 ms (measured).
- **Foreign keys are off** in the page's SQLite (`PRAGMA foreign_keys` is 0, measured). A cell that shows a refused row needs `PRAGMA foreign_keys = ON;` as its first line. Show it in chapter 1.

### 4.2 Python

- `PythonEngine.preview` passes `question.setup` to the worker (T:14932), and `runOnce` runs it first, apart from the learner's code, so line numbers in messages stay right (measured: "line 3" for line 3).
- `build.py` writes `page.setup`: a short program that removes the files in the current folder, writes each course file as bytes, and deletes its own names. `BookHost.run` passes `{ setup }` for Python where it passes `null` now. The reader hands over `t === 'sql' ? book.world : book.setup`, so `host.run(lang, code, on, world)` keeps its four arguments.
- Measured with a file that has a BOM, CRLF and `ë`: the cell reads exactly those bytes, and no helper name is left over.
- **Files outlive a run**: without the setup, the next run still found `till.csv` and a file the learner had written (measured). That is why the setup clears the folder. The Python track could see a leftover file; that cannot forge a pass, because the page grades.
- The setup must print nothing (its output would count as the cell's) and must not fail: "setup error:" would be shown to a learner.

### 4.3 Showing and loading a messy CSV

- New fence ` ```file name=till.csv rows=1-6 `, in the course only, empty body. `build.py` fills it from `files/till.csv`, so what is shown **is** the file the cell opens. Output: the present `text` block plus `name`; the reader adds one caption line.
- What cannot be seen must be drawn: a space at a line's end, a tab, a CR, a no-break space, a BOM. Option `marks` draws them as dim signs, made as HTML by `build.py` with a legend in the caption. Name the fault in the text below too, for a screen reader.
- Keep rows to 34 columns where possible; 60 is the limit (R73) and a phone shows 34.
- **Git changes these files.** `.gitattributes` has `* text=auto eol=lf`, so a CR in a `.csv` would be lost at check-in. Do not add an exception. Write `\r`, `\t`, `\ufeff`, `\u00a0` as escapes in the source, expanded by the build, with a lint for a raw one.
- SQL cannot open a file. Let `world.sql` hold a line `-- load till.csv as raw_till`, or `-- load till.csv as raw_till delimiter=;`, which the build replaces by a table and one `INSERT`. The first column is `line INTEGER`, the physical line at which the record ends (`csv.reader(...).line_num`); all others are `TEXT`. `docs/data/world/build_world.py` does exactly this and can be taken over. One source, no drift between the two languages. Refuse a file whose rows differ in length: a broken row is a Python lesson, or a hand-written table.
- An empty field becomes `''`, not NULL. Whether a loader makes it NULL is a setting that differs between databases: section 3.6 of the course says so, and an expert must check the Snowflake sentence.

### 4.4 As built (E3)

- **Sources**, in `src/content/books/data/`: `world.sql` and `files/<name>.csv` (a-z, 0-9, `_`). A file is UTF-8. The four escapes are the only backslashes; every other sign that cannot be seen is refused where it stands raw.
- **Load line:** `-- load till.csv as raw_till delimiter=;`, alone on its line, the table always `raw_...`. The header holds names of letters, digits and `_`, none twice and none `line`. Refused: rows of another length (an empty line is one), quote marks that never close, a file that is not there. The 16,000 characters are counted after loading and without the four `DROP` lines.
- **Fence:** ` ```file name=till.csv rows=1-6 marks `, empty. `rows` counts the lines of the file, the header is 1; without it the whole file is shown. `marks` draws ◊ byte-order mark, · space at the end of a line, → tab, ° no-break space, ↵ carriage return; the caption explains those that occur. Without `marks` the first and the last of these are left out, and a notice says that something hides there. A space inside a line, as in `Ida ;`, is not marked.
- **For the reader:** the block is `{"t": "text", "h": ..., "name": ...}`, and `name` is the whole caption: `till.csv, lines 1 to 6 of 13 (↵ carriage return)`. The page of a course has `world` (the `DROP` lines first) and `setup`, also when it has no files.
- **For the gate:** the dump has `files`, name to text, as a cell reads it. The setup goes to `/home/pyodide` first, so outside the page it stops there and removes nothing.
- **Answers:** in every `run` cell `accept` and `reject` take one line or an indented block, both for the gate alone and without an arrow. The key may be repeated.
- **Run in the page** (Chromium and Firefox), on what `build.py` makes of `world/world.sql` and `world/files/`: the 48 Python examples and keys of `world/cells/` give the outputs written there, and so do the right answers and not the wrong ones; the 108 of SQL stop only where they should (their rows were not compared there, `check.py` does that).

## 5. Python in the page

Pyodide 314.0.8, Python 3.14.2. Imported and run in the page: `csv`, `io`, `datetime`, `decimal`, `re`, `statistics`, `random`, `difflib`, `unicodedata`, `json`, `collections`, `hashlib`, `sqlite3`; `zoneinfo` was imported only: it needs the `tzdata` package to know a zone, which the page does not load, so the course uses fixed offsets. Each import took 41 ms or less. `sqlite3` also created a file database, wrote and read it. No download beyond the five boot files (6.2 MB over the network, measured).

| | Version | Consequence |
|---|---|---|
| SQL cells | SQLite 3.54.1 (vendored) | window functions, `FULL JOIN`, `CHECK`, `STRICT`, `ON CONFLICT`, `string_agg`, `json_each` work; `REGEXP` and `QUALIFY` do not (measured) |
| `sqlite3` in a Python cell | SQLite **3.39.0** | older: no `string_agg` (it came with 3.44). Use plain SQL there |
| | | All 98 Python programs of `world/cells/` (examples, keys, right and wrong answers) ran in the page's own worker with the outputs that are written there |
| `sqlite3` in the gate | that of the computer (3.50.4 here) | the gate cannot see the difference. Lint: no `string_agg` inside a Python cell; `error=` names the class, not SQLite's words |

- Whole numbers come back from sql.js without a fraction (3.0 is 3, `tests/page_sqlite.py`). Money is taught as text to `Decimal`, or whole cents; use `printf('%.2f', x)` for show.
- `random` needs `random.seed(n)`: the gate runs a program twice and refuses output that changes. `seed(7)` with `sample` gave the same five numbers in the page and in CPython 3.14.4.

**pandas: against.** It is not installed (`import pandas` fails, measured), and the worker has no code to load packages. Its lock-file set is pandas 3.0.2 4.15 MB, numpy 2.93 MB, pytz 0.30 MB, dateutil 0.23 MB, six 0.01 MB: **7.6 MB**, more than Python itself. It would also need a package step in the worker, an offline rule and pandas in CI. `csv` and `dict` show better what a join and a duplicate are. A closing paragraph can give the pandas names of the same steps.

## 6. Page, commands, cache

| Part | Change |
|---|---|
| Id and label | `COURSE_LABELS = { data: 'Data' }` near `BOOKS_ON` (T:12311). `BookHost.label(t)` falls back to `trackLabel`. **Never** put `data` into `TRACK_META`, `TRACK_ALIASES` or `resolveTrack`: `start data`, `rank data` and imports would then see a track |
| `book data`, `book data 2.3`, `glossary data join key` | `BookHost.parse` (T:13121) and `look` use `resolveTrack`; add a `BookHost.which(w)` that also knows open courses. Today `book data 1.2` gives `null` (measured). The word `book` with two words behind it is already kept away from answers (B:2212, T:12357), so no new command word and no new answer-key check |
| `glossary data race` | the C++ glossary has "data race" and "data member". `look` tries a leading name first, so for a course try the whole phrase in the learner's own glossary before that. Add a test |
| Address | `#book/data/...` fits the pattern (T:13232). It opens once `BOOKS_ON` has `data` |
| BOOK button, card line, "Still stuck?" | no change: they follow the question's track |
| Palette | `BOOKS_ON.forEach` (T:13482) gives the row "Open the Data book". `BOOKS_ON` is in folder order; put courses behind the tracks and leave the rest, so that `BOOKS_ON[0]`, the default book, stays `cpp` |
| Help | one more row in `BookHost.help`. Do not change the present sentence: `SHIPPED` in `tests/reader.mjs` matches it |
| Glossary list | `host.glossaries` (T:13417) and `elsewhere` add the open courses |
| Home screen | the empty question card (T:17956) gets one link under the start row: `<a href="#book/data">`, only when the course is on. `BookHost.init` already handles clicks on `a[href^="#book/"]`. Leave `renderStartRow` alone: it compares its buttons with `TRACKS_DISPLAY` |
| Always open | nothing locks a book. The exam and a sprint refuse all books, this one too |
| `ASSET_V` | `book_data`, `gloss_data` in the template default (T:2110); `check_template_tokens` fails if one side forgets. The `sw.js` registration query follows by itself |
| `sw.js` | two lines in `VERSIONED`. `ON_DEMAND` matches the names. `CACHE` keeps its name: the script's bytes and its query change, so the new worker installs |
| Offline | the reader and book are stored at the first opening; SQL works offline then. Python cells need the network once. Say so on the welcome page |
| Sizes | `book-data.json` under the budget of the others (620 KB, 180 gzipped; the SQL book is 424 KB, 92 KB gzipped). Room left (measured, in bytes): `index.html` 27,533, gzipped 12,478; `beginner-bundle.js` 55,164, gzipped 20,010 |

## 7. Finished sections

The owner's rule: progress of the course, if it is stored, goes in **its own `ghost.*` key by the repository's rules**. So `ghost.course.v1`, with the same content as `ghost.book.v1` (place, pages read, checkpoints done, bookmarks, for each book id), written through `PromoStore` and checked on every read. Then the record of the seven books keeps its size and meaning, and an older page never meets a book it does not know.

| Where | Change |
|---|---|
| T:12309 `BOOK_KEYS` | a third entry. `reset` (T:32287), tab sync (T:32835) and `update` (T:13217) go through this list and follow by themselves |
| R:19, R:112-122 `record`, `save` | the key by book: `const BOOK = (t) => COURSE.has(t) ? 'ghost.course.v1' : 'ghost.book.v1'`; the host says which ids are courses |
| T:13110 `place`, T:12322 `bookChapters`, T:12340 "First page" | read both keys |
| T:13094, T:13107 `last` | unchanged: `last` stays the last of the seven books. The course opens from its own link |
| `docs/ARCHITECTURE.md`, storage table (line 115) | one row: what it holds, 65,536 characters, cleared by `reset`, kept by an import |
| Tests | in `COURSE`: a page read goes to the new key and not to the old one; reload; `reset`; a broken record is ignored |

The words looked up stay in `ghost.gloss.v1`: they are no progress. Whether the course counts for the badges "Chapter done" and "Bookworm" follows from `bookChapters`; the default is yes, as for a book.

The other way, for the owner to choose: put the course into `ghost.book.v1` under the id `data`, which passes its filter (`BEG_TRACK_RE`, T:11998). That needs no new code and no new key, an older page keeps the entry, and only the wording of the rule stands against it.

## 8. Tests

`by_lang(dump, lang)` keeps the rows of one language and the page; `other_book` runs `rules(bench, part)` once for each of `langs`.

| File | Change |
|---|---|
| `tests/book_gate.py` | `--book data`; `other_book` over the languages; `offline` sends its questions with their own `track`; the self-test of both benches, plus two examples with mixed languages |
| `tests/book_bench.py` | `Python.meet` keeps the course files and `once` writes them beside `book.py`. Never run the page's setup here: it empties the folder |
| `tests/answer_leak.mjs`, `tests/lib/book_leak.mjs` | `--track data`: `checkBook` for each language against that track's 50 questions, near copies, reserved names and exam. Prose is searched in both languages |
| `tests/book_guards.py` | each new lint on a broken copy: a `lang` in a one-language book, an unknown `lang`, `uses=` across languages, a raw tab in a file, a missing file, uneven rows, a world that is too long |
| `tests/book_set.py` | "seven books expected" (`len(books) != 7`): seven and the courses |
| `tests/beginner_guards.py` | the E77.7 loop reads `beginner/<book>/items.json` of **every** final book (line 843): keep to `TRACKS`, or it crashes |
| `tests/reader.mjs` | T1c compares tracks that have a book with all of `BOOKS_ON`; R130 counts seven glossaries. New part `COURSE`: a SQL cell and a Python cell on one page, tables and files there, a second run is clean, the caption, `book data`, the home link, the record (section 7), Escape back to the question, in Chromium and Firefox. `WRITTEN` walks the course once the lists below have it |
| `tests/lib/book_site.mjs`, `tests/lib/book_fixture.py` | own copies of the track list; add the course and a small mixed sample in `tests/fixtures/book/{books,glossary}/data` |
| `tests/lib/sw_selfcheck.mjs` | one address of the course |
| `tools/suite.sh`, `.github/workflows/ci.yml` | `data` in `quick5`, in the leak lane and in the loop "Book gate, offline checks". That job has Python 3.14 |
| `tests/concept_check.py`, `audit_check.py`, `engine_regress.mjs` | no change; they must stay green as they are |

The leak test limits authors too: a course cell may not pass, nearly copy, or use a reserved name of any SQL or Python question. Tables of its own make a false hit unlikely, but `DISTINCT`, `GROUP BY ... HAVING` and "remove duplicates" are core subjects. Run it for each chapter.

## 9. Files and functions

1. `build.py`: `COURSES`, `BOOKS`, `chapters_of`, `VERSIONED_TEXTS`, `SIZE_BUDGETS`, `BOOK_WORDS`, `WIDGET_KEYS`, `CHECK_KEYS`, `GLOSSARY_KEYS`, `lint_book`, `BookParser` (`fence`, `uses`, `widget`, `anatomy`, `scene`, `cell`, `question`, `checkpoint`, `results`, `code_width`), `lint_book_sections`, `read_glossary`, `glossary_page`, `read_book`, `lint_world`, new `course_files`, `dump_book`, `build_beginner`, `build`.
2. `book-reader.js`: `NAMES`, `book`, `codeBlock`, `draw`, `question`, `KINDS.cell`. `book-reader.css`: the caption.
3. Template: `ASSET_V`, `COURSE_LABELS`, `BookHost` (`which`, `label`, `parse`, `command`, `look`, `elsewhere`, `run`, `host`, `help`, `palette`), the empty question card.
4. `sw.js`: two lines. **Not** `pyodide-worker.js`, `sql-worker.js`, any engine, `vendor/`.
5. Content: `src/content/books/data/` (`book.json`, `00-welcome.md`, seven chapters, `world.sql`, `files/`), `src/content/glossary/data/` (`terms.json`, one file for each chapter; an entry `index`, which the help line and `SHIPPED` look up).
6. Tests of section 8. Documents: `docs/v5/READER.md` (5.1, R12, R85, R107), `docs/ARCHITECTURE.md`, `docs/COMMANDS.md`, `docs/PRODUCT.md`, `README.md`, `CHANGELOG.md`.

Order: (a) lists and `lang` in `build.py`, with all seven books byte-identical; (b) reader and host, with the mixed fixture; (c) world and files; (d) gates; (e) text with `"final": false`, so nothing shows; (f) `final` as the release step. COURSE.md 12 makes jobs of this, with the files each one owns.

## 10. Risks

| Risk | Guard |
|---|---|
| A change for the course alters a track's book | `git diff --exit-code books/` after step (a), before any course text |
| A cell runs in the wrong language | the tag, the notice of 3.2, the gate |
| `data` leaks into track code | never in `TRACKS` or `TRACK_META`; a test that `start data` is refused and the share code is unchanged |
| Python setup fails or prints | the `COURSE` part runs a Python cell in Chromium and in Firefox |
| SQLite 3.39.0 against 3.54.1 | section 5; `COURSE` runs every Python cell that imports `sqlite3` in the page |
| A phone loads 6 MB for one cell | the button says so; chapter 1 is SQL only, and no checkpoint needs a run |
| Reader over its gzip budget (1,965 bytes left) | `marks` and the setup are made by `build.py`, not by the reader |
| Real-looking data | names, addresses and numbers are invented; e-mail at `example.com`, phones `555-01xx`, no bank or routing number, also not a fake one |

Not checked: Safari, a real phone, Firefox for the setup, and every sentence about Snowflake.
