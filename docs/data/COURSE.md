# Databases and Data Cleaning: the course

The plan that the writers had. The course is built and open since job F3 (2026-12-29); `src/content/books/data/` is what counts now. Facts: [FACTS.md](FACTS.md). Engine: [ENGINEERING.md](ENGINEERING.md). Why it is like this: [DECISIONS.md](DECISIONS.md). Voice, section shape and widgets: as in the other books (`docs/v5/LEARNING.md` 7, `READER.md` 5, `BOOK-CPP.md`).

**Every snippet and every output stands in the chapters**, not here: 82 examples (`body id=`), 77 tasks (cells, each with its start, key, wrong answers, the reply to each, and what it prints), 3 spots and one long program to read and change. This file names them by id.

While the text was written, the snippets stood in `docs/data/world/cells/`, with three scripts beside them. That folder is gone: before it was removed, each of its snippets was found in the chapters. The scripts are in the history of the repository, and these do their work now:

| Command | Does |
|---|---|
| `python tests/book_gate.py --book data` | runs every example, task, right and wrong answer in the page's own SQLite and in Python, and makes the clean tables again from the raw files (`world_proof`) |
| `python build.py` | makes the world from `world.sql` and `files/*.csv`, and puts every text through the voice lint. `python build.py --dump-book data` prints both |
| `node tests/answer_leak.mjs --track data` | 0 findings against the core questions, the beginner items and the exams of SQL and Python |

Where a section below names `world/cells/`, `check.py`, `build_world.py` or `leak.py`, it tells how the course was made.

`p-...` ids are small programs behind a `predict`, `s-...` ids are spots. A question without code is no widget: it goes into the checkpoint as a `choose`, at most three to a checkpoint.

## 1. The reader, and what they can do at the end

Two people read this. One has never written a program; the other writes SQL every day. The text explains for the first and never talks down to the second.

At the end the reader can, without help:

1. say what one row stands for, choose a key, and make a table that refuses bad rows;
2. load a file that somebody else made, keep the original, count what went in and what did not, and load it twice without harm;
3. repair IDs, dates, blanks and doubles by a written rule, and tell a repair from a guess;
4. match two systems, and give every record that does not match one reason, so that the numbers add up;
5. write checks that find bad rows, stop the load, and put rows aside with a reason;
6. say how good a check or a matching is, with precision, recall, a fair sample, a range, and two people who agree.

**Size.** 58 sections in seven chapters: 44 lessons, 6 workshops, and a capstone of 8 steps. 77 tasks, 23 of them in the workshops and 7 in the capstone. The number behind each title in section 4 is its prose target; together with the welcome (150) they are 15,520 words. `BOOK_WORDS` for `data`: 13,500 to 17,000.

- **A lesson**: one idea, at least two widgets, one or two tasks, a checkpoint of two or three questions.
- **A workshop** or a step of the capstone: a short body with one example, one paragraph for each task that says why the task comes up and links to the section that explains it, then the task, and a checkpoint at the end. It brings no new idea. Its text needs more words than its tasks, hints and checkpoint together (rule B3); `check.py --words` gives the tasks alone.

## 2. The world

**Wimpernel & Daughter** hire out musical instruments in the small town of Dapplewick: cellos to the school, horns to the brass band, music stands to everybody.

- **Winnie Wimpernel** takes the bookings. Her system is **the Desk**. She is exact, and she is often on the phone.
- **Cuthbert**, her father, runs the storeroom. His system is **the Store**: a scanner that beeps when a case leaves. "The scanner is never wrong," says Cuthbert. The scanner thinks it is always one hour earlier.
- **Lorcan** drives the van, mostly at night, because concerts end late.
- **Signe** tunes the pianos.
- **Fermata** is a goat. She holds on to things for longer than necessary, mostly paper. She also steps on buttons.

The Desk and the Store have never agreed on a month. At the end of March Winnie wants to know who is right. Chapter 4 answers: mostly both. Of 12 bookings and 12 trips, 6 bookings match, and each of the others has a reason.

**The workshops** have their own data. Old **Mr Ludlam** retires, and the Wimpernels take over his piano rentals: a file that his nephew typed, and a list from the movers. The capstone is **May**: new files, new faults, and summer time.

Money is in florins and cents, 100 cents to a florin. All names, numbers and the town are invented; phones are `555-01xx`. **Running jokes**, one a section at most, never at somebody's cost: what Fermata ate; Cuthbert's faith in the scanner; the trio of Zoë Arklow, whose name no computer can spell. **Kept apart:** nothing from the seven worlds of BOOK-CPP.md 9.3 (no tags on hooks, no parrot, no tuba), no garage, no kitchen, no shop till, no bank.

**Two pictures carry the book.** A table is a promise ("one row is one hire"). A repair is a rule you could read aloud to Winnie; anything else is a guess.

## 3. The practice data

One world for the whole book. Files as the reader's Python finds them; `\ufeff` and `\r` are written out in the source. Line 1 is the header, so the first record is line 2.

**cards.csv**, the card index of bands

```text
id,name,phone,changed
0007,Dapplewick School,555-0101,2026-01-12
0012,Damp Squib Quartet,555-0102,2025-11-03
0012,Damp Squib Quartet,555-0120,2026-02-19
0031,Little Thunder Brass,n/a,2026-01-30
0044,Zoë Arklow Trio,555-0104,2026-02-02
0058,"Pike, Perch and Sons",555-0105,2025-12-08
44,Zoe Arklow Trio,,2025-10-15
0103,Tin Gate Choir ,-,2026-02-25
0103,Tin Gate Choir ,-,2026-02-25
```

**desk.csv**, March from the Desk

```text
ref,band,out,back,pieces,fee
H101,0007,02/03/2026,06/03/2026,4,64.00
H102,0012,03/03/2026,05/03/2026,2,30.00
H103,0031,04/03/2026,09/03/2026,8,"1,240.00"
H104,12,06/03/2026,08/03/2026,3,45.00
H105,0058,10/03/2026,13/03/2026,5,82.50
H105,0058,10/03/2026,13/03/2026,5,82.50
h106 ,0044,12/03/2026,15/03/2026,1,25.00
H107,0103,17/03/2026,,2,48.00
H108,0031,19/03/2026,22/03/2026,6,n/a
H109,0007,31/02/2026,30/03/2026,1,20.00
H110,0999,24/03/2026,27/03/2026,1,20.00
H111,0044,26/03/2026,28/03/2026,2,36.00
H112,0007,31/03/2026,02/04/2026,3,54.00
```

**store.csv**, March from the scanner: byte-order mark in front, Windows line ends, UTC times

```text
\ufeffscan,ref,left_at,pieces
501,H101,2026-03-02T08:15Z,4
502,H102,2026-03-03T09:40Z,2
503,H1O3,2026-03-04T07:55Z,8
504,H104,2026-03-05T23:20Z,3
505,H105,2026-03-10T08:30Z,3
506,H105,2026-03-10T10:05Z,2
507,H106,2026-03-12T09:00Z,2
508,H107,2026-03-19T08:10Z,2
509,,2026-03-19T09:30Z,6
510,H110,2026-03-24T08:00Z,1
511,H150,2026-03-25T08:45Z,1
512,H109,2026-03-28T08:00Z,1
```

**desk_new.csv**, after an update of the Desk

```text
ref,band,pieces,out,back,price
H113,0012,2,01/04/2026,03/04/2026,30.00
H114,0058,1,02/04/2026,05/04/2026
H115,0031,4,03/04/2026,07/04/2026,1,240.00
H116,0007,3,03/04/2026,06/04/2026,54.00
```

**ludlam.csv** and **movers.csv**, for the workshops of chapters 1 to 4

```text
no;piano;customer;start;price
7;P01;Dapplewick School;3/2/2026;45,50
8;P02;Rosa Tamm;3/4/2026;38,00
9;P03;"Bell; Book and Co";3/14/2026;52,00
10;P04;Edda Voss ;3/16/2026;38,00
10;P04;Edda Voss ;3/18/2026;38,00
11;P1;Dapplewick Baths;3/23/2026;45,50
12;P05;Tin Gate Choir;;41,00
13;P06;Dapplewick Baths;3/32/2026;60,00
14;P02;Rosa Tamm;3/30/2026;free
```

```text
job,no,day,piano
J1,7,2026-03-02,P01
J2,8,2026-03-04,P02
J3,8,2026-03-27,P02
J4,9,2026-03-17,P03
J5,11,2026-03-23,P07
J6,,2026-03-30,P02
J7,21,2026-03-26,P05
J8,19,2026-03-28,P09
```

**desk_may.csv** and **store_may.csv** (byte-order mark, Windows line ends), for the capstone

```text
ref,band,out,back,pieces,fee
H301,0007,04/05/2026,07/05/2026,3,54.00
H302,0058,05/05/2026,08/05/2026,2,36.00
H303,44,06/05/2026,09/05/2026,1,25.00
H304,0031,08/05/2026,12/05/2026,6,"1,100.00"
H305,0012,11/05/2026,14/05/2026,4,N/A
H305,0012,11/05/2026,14/05/2026,4,N/A
H306,0103,13/05/2026,12/05/2026,2,48.00
H307 ,0007,18/05/2026,21/05/2026,5,82.50
H308,0031,20/05/2026,22/05/2026,two,30.00
H309,0058,22/05/2026,25/05/2026,1,20.00
H310,0044,31/05/2026,02/06/2026,2,36.00
H311,0103,31/05/2026,,1,18.00
```

```text
\ufeffscan,ref,left_at,pieces
601,H301,2026-05-04T07:30Z,3
602,H302,2026-05-04T22:40Z,2
603,H3O3,2026-05-06T08:00Z,1
604,H304,2026-05-08T06:50Z,4
605,H304,2026-05-08T09:15Z,2
606,H305,2026-05-14T08:00Z,4
607,H306,2026-05-13T07:45Z,2
608,,2026-05-18T08:20Z,5
609,H309,2026-05-22T08:05Z,2
610,H399,2026-05-25T08:00Z,1
611,,2026-05-27T09:00Z,3
612,H311,2026-05-31T08:10Z,1
```

**Tables in every SQL cell** (`world.sql`, 12,865 characters when the files are loaded):

| Table | Holds | Used in |
|---|---|---|
| `raw_cards`, `raw_desk`, `raw_store`, `raw_ludlam`, `raw_desk_may`, `raw_store_may` | the files, all text, plus `line` (a number) | 1 ws, 3, capstone |
| `sheet (ref, band, phone, thing, pieces)` | 6 rows: Winnie's one big list, one row for each hire and thing | 1 |
| `cards (id, name, phone)` | 6 bands, clean | 3.9, 5, capstone |
| `desk_staged (line, ref, band, out, back, pieces, cents)` | the 13 lines of March, repaired and not yet judged | 3.9 |
| `desk (ref, band, out, back, pieces, cents)`, `aside (ref, reason, cents)` | 10 clean hires; H109 and H110 put aside, 20.00 each | 4 |
| `store (scan, ref, day, pieces)`, `found (scan, ref, how)` | 12 trips, our own days; scan 509 belongs to H108 | 4 |
| `both_sides (hires, trips, no_ref)` | a view: 10 hires, 12 trips, 1 of them without a ref. The last line of `no-trip` reads it, so a trip that was deleted or changed is noticed | 4.3 |
| `store_april (scan, ref, day, pieces)` | 3 trips; the first is H112 | 4.6 |
| `explained (ref, hires, trips, cents, reason)` | 13 rows, the answer of `one-reason-each` | 4.6, 4.7 |
| `monday`, `slip` | 7 new hires with faults; Winnie's paper sums for four days | 5 |
| `ludlam`, `ludlam_aside (no, piano, reason)`, `movers`, `found_jobs (job, no, how, sure)` | 6 clean rentals, 2 put aside, 8 jobs, 2 numbers found | ws 4 |
| `pianos`, `pianos_new` | 7 pianos, 6 new rentals with faults | ws 5 |
| `audit (id, score, flagged, wrong, father)` | 20 old slips: what the check said, what Winnie found, what Cuthbert said | 6 |
| `may_staged` | the 12 lines of May, repaired, `pieces` still text | capstone 4 |
| `desk_may`, `aside_may`, `store_may`, `found_may (scan, ref, how)` | 9 clean hires, 2 aside, 12 trips, 1 ref found | capstone 5, 6 |

`monday`: H121 0007 04-06 to 04-08, 2 pieces, 3000 · H122 0012 04-06 to **04-05**, 1, 1500 · H123 0031 04-07 to 04-09, **NULL**, 2400 · **H123** again, 4, 2400 · H124 **0999** 04-07 to 04-10, 3, 4100 · H125 0058 04-08, still out, **0**, 900 · H126 0103 04-08 to 04-11, 5, 7700.
`slip`: 04-06 2 hires 5000 · 04-07 2 hires 6500 · 04-08 2 hires 8600 · 04-09 1 hire 1900. Both sides make 7 hires and 22000 cents: H122 is 500 too low, H123 is there twice (2400 too much), and the hire of 9 April was never loaded (1900 too little).
`pianos_new`: 31 P01 3 months 4550 · 32 P02 **0** 3800 · 33 **NULL** 2 5200 · 34 P04 1 **-3800** · **34** P05 6 4100 · 35 **P09** 2 4550.
`audit`: caught 3, false alarm 1, missed 2, left alone 14.

The names that a reader's own `CREATE TABLE` uses (`bands`, `hires`, `hire_things`, `own_pianos`, `renters`, `rentals`, `tunings`, `judged`, `clean`, `clean_desk`, `waiting`, `put_aside`, `may_hires`) are not in the world.

### 3.1 The planted faults

| # | Where | Fault | Repaired or settled in |
|---|---|---|---|
| 1 | `sheet`, H101 | the school has two phones | 1.2 |
| 2 | cards 3, 4 | same id, two phones: versions | 3.8 |
| 3 | cards 5, 8, 9, 10 | `n/a`, empty, `-` for "no phone" | 3.6 |
| 4 | cards 6 | `ë`: two bytes in UTF-8, one in an old file | 2.3 |
| 5 | cards 7 | a comma inside a name | 2.2 |
| 6 | cards 8 | `44` lost its zeros; also Zoe without `ë`, an older double | 3.2, 3.8 |
| 7 | cards 9, 10 | exact copy | 3.7 |
| 8 | cards 9, 10 | a space behind the name | 3.3 |
| 9 | desk 4 | `"1,240.00"` | 2.2, 3.1 |
| 10 | desk 5 | band `12` | 3.2 |
| 11 | desk 6, 7 | H105 exported twice | 3.7 |
| 12 | desk 8 | `h106 ` | 3.3 |
| 13 | desk 9 | no day back. **No fault**: still out | 3.6, 5.1 |
| 14 | desk 10 | fee `n/a`: not known, not 0 | 3.1, 4.7 |
| 15 | desk 11 | 31 February | 3.4, then put aside (3.9) |
| 16 | desk 12 | band 0999 has no card | 1.6, 3.9 |
| 17 | desk, all days | day first, no word about it | 3.4 |
| 18 | store, start | byte-order mark, Windows line ends | 2.3 |
| 19 | scan 503 | the letter O in `H1O3` | 3.3 |
| 20 | scan 504 | 23:20 UTC is the next day here | 3.5 |
| 21 | scans 505, 506 | one hire, two trips | 4.1, 4.2 |
| 22 | scan 507 | booked 1, sent 2 | 4.6 |
| 23 | scan 508 | left two days late | 4.6 |
| 24 | scan 509 | no ref | 4.3, 4.4 |
| 25 | scan 511 | H150, never booked | 4.3, 4.6 |
| 26 | H111 | booked, never left | 4.3, 4.6 |
| 27 | H112 | due out on the last day: its trip is in April's file. A border, not an error | 4.6 |
| 28 | desk_new 1 | `pieces` moved, `fee` is now `price` | 2.4 |
| 29 | desk_new 3, 4 | one field short; `1,240.00` without quotes | 2.5 |
| 30 | `monday` | back before out, NULL and 0 pieces, ref twice, unknown band | 5.1 to 5.6 |
| 31 | `monday` with `slip` | three errors that cancel, in the count and in the sum | 5.7 |
| 32 | ludlam | `;`, a `;` in quotes, `P1`, spaces, month first, no day, 32 March, `45,50`, `free`, a corrected line | ws 2, ws 3 |
| 33 | movers | 8 moved twice, 9 three days late, 10 never moved, 11 the wrong piano, J6 no number, J7 `21` for 12, J8 unknown | ws 4 |
| 34 | `pianos_new` | see above | ws 5 |
| 35 | May | `44`, copy of H305, fee `N/A`, `H307 `, `two`, H306 back before out, `H3O3`, scan 602 past midnight in **summer time** (+2), scan 608 without a ref (it is H307), scan 611 without a ref (it fits nobody), H304 two trips, H305 three days late, H309 2 for 1, H310 due out on the last day, H399 never booked. **No fault**: H311 is still out | capstone |

Rules the text must state before a repair relies on them: card numbers have four digits, always, because Winnie prints them; a ref is H and three digits; a piano is P and two digits; the Desk writes the day first; the nephew the month first; Ludlam's corrected line stands below the wrong one; `free` is 0 florins, `n/a` is unknown.

## 4. The chapters

Reading an entry: the number in brackets is the prose target in words. **New** is explained here and nowhere before. **Needs** is linked at its first use (`s:` SQL book, `p:` Python book, section id). Then body examples, widgets, the **task**, and the checkpoint with the right answer in brackets. The likely wrong answers and the reply to each stand with the cell.

The first section of each chapter opens with its "Before it" line, as links: this is where a reader who came straight here finds what to read first.

### Chapter 1: Design tables and link them (`tables`, SQL)

Before it: SQL book chapters 1 and 2, and `s:ama.null`. `CREATE TABLE` and `INSERT` come from its last chapter, so 1.2 explains them again in short.

**1.1 `tables.grain` What is one row?** (260) Goal: say in one sentence what a row stands for, and test the sentence.
New: grain, `COUNT(DISTINCT ...)`. Needs: s:intro.counting, s:intro.distinct. Body: `the-sheet`. Scene: the six rows; the two of H101 light up; the sentence "one row is one hire" is crossed out, "one row is one thing on one hire" stays. Predict: `p-rows-of-h103` (2). Task `count-hires`: lines and different hires, 6 and 4. Checkpoint: what "6 and 4" tells you (a row is not a hire); the grain of a class register (one pupil on one day); what to write down before the columns (the grain).

**1.2 `tables.once` Each fact in one place** (270) Goal: see why a repeated fact goes wrong, and move it into a table of its own.
New: repeated fact, `CREATE TABLE` and `INSERT INTO` in short. Needs: s:mas.creating (link). Body: `two-phones`. Scene: a new phone is written into one row and forgotten in the other. Anatomy: a `CREATE TABLE` with two columns. Task `one-list`: finish the list of bands. Checkpoint: how many places change when the school moves, before and after (each of its rows; one); is the fee of *that day* a repetition? (no).

**1.3 `tables.keys` A number that never changes** (280) Goal: choose a primary key and know what it does not promise.
New: natural and surrogate key, `INSERT OR IGNORE`. Needs: s:int.keys. Body: `same-number` (error). Scene: three candidates for a key, name, phone, card number; a band renames itself, a phone moves, the number stays. Task `turn-away`: of five rows, 0007 and 0012 stay. Each number comes twice, so a rule against one name is not enough. Spot: `s-name-as-key` (two bands with one name). Text: `OR IGNORE` skips a row that breaks *any* rule of the table except a link, without a word. It suits a test like this one; 2.7 and 5.5 say what to do in a real load. Checkpoint: what `PRIMARY KEY` alone lets in here (a row without a number: write `NOT NULL` too); can the same band get in twice with two numbers? (yes; add `UNIQUE` on what is unique in the world); what `OR IGNORE` does.

**1.4 `tables.types` IDs, money and days** (260) Goal: store an ID as text, money in cents, a day as `YYYY-MM-DD`.
New: ID is text, smallest unit, `typeof`. Needs: s:beg.values, s:ama.ranges. Body: `lost-zeros` (0007 is 7; 0.1 + 0.2 = 0.3 says 0). Task `right-types`. Predict: `p-day-as-text` (1: 2 March 2026 sorts before 3 February 2025 when the day comes first). Checkpoint: 64.00 florins in cents (6400); which form of a day sorts by time (`YYYY-MM-DD`).

**1.5 `tables.rules` What the table refuses** (300) Goal: write rules that keep out empty, impossible and wordy values.
New: `CHECK`, a rule that answers NULL, a rule over two columns. Needs: s:mas.upsert, s:ama.null, `typeof` from 1.4. Body: `sneaks-in` (NULL and `two` pass `CHECK (pieces > 0)`; `typeof` shows what they are), `not-before` (error: back before out). Scene (`fork`): 4 goes yes, 0 goes no, NULL gives no answer and walks in. Anatomy: the column line with its rules. Task `four-guards`: H101 and H105 stay, so a rule that names one row or one number is not enough. Text, one sentence: `STRICT` behind the closing bracket makes SQLite refuse a word in a number column, and most other databases always do. Checkpoint: `CHECK (n > 0)` and a NULL (lets it in); can it tell that 4 should be 5? (no: allowed is not true).

**1.6 `tables.links` A signpost to another row** (280) Goal: link two tables and find rows that point at nobody.
New: `REFERENCES`, `PRAGMA foreign_keys`, orphan. Needs: s:int.keys. Body: `nobody-there` (error). Scene: H101 to its card; H110 to an empty place. Text: in SQLite the switch is off until you turn it on, and it does not look at old rows; `PRAGMA foreign_key_check` does. Task `who-is-this`: finds row 3, which is H110. Checkpoint: on which side the link stands (the side with many rows); does it need `NOT NULL` as well? (yes, if every hire must have a band); what happens to old orphans when the switch goes on (nothing).

**1.7 `tables.many` Many to many** (260) Goal: build the table between two tables, with a key of two columns.
New: link table, key of two columns, `INSERT ... SELECT`. Needs: 1.3, 1.6. Body: `which-things`. Scene: hires left, things right, a small table between them fills with pairs. Task `pair-key`: three of five rows stay; one double is an exact copy, the other has another number of pieces. Spot: `s-three-columns` (`thing1, thing2` as columns, and a stand that nobody finds). Checkpoint: where `pieces` lives (with the pair); how many rows for 3 hires with 2 things each (6).

**1.8 `tables.workshop` Mr Ludlam's notebook** (300) Body: `ludlams-lines`. Tasks: `ws1-grain` (9 lines, 8 numbers: not one line for each rental; 1.1) · `ws1-pianos` (a table with key, list of kinds, one gap allowed; 1.3, 1.5) · `ws1-rentals` (two links, two orphans; 1.6; the check at the end is a query, `SELECT rowid, parent FROM pragma_foreign_key_check`) · `ws1-tunings` (a key of three columns; 1.7). Checkpoint: 9 lines and 8 numbers, what may have happened? (a rental was written twice: ask or look); a tuner comes twice on one day, and the key refuses it: whose fault? (the key's: the rule was too narrow for the world).

### Chapter 2: Load messy files safely (`load`, Python)

Before it: Python book chapters 1 to 3, then `p:int.comprehensions`, `p:int.records`, `p:exp.exceptions`, `p:exp.enumerate`.

**2.1 `load.raw` Keep what arrived** (260) Goal: read a file and look at it before anything touches it.
New: file, `with open`, `read().splitlines()`, the three layers raw, staging, clean. Needs: p:ama.strings. Body: `as-it-came`: the header, and the first hire in two pieces, since a phone shows 34 signs. Scene (`tile`): the file goes into raw and stays there; each repair makes a new layer. Task `store-lines`: 13 lines. Predict: `p-number-or-text` (7 False). Checkpoint: may you repair a row in raw? (never); a rule was wrong, what now? (change it, and run again from raw); why everything is text at first (a guess at the type can destroy it).

**2.2 `load.records` A record is not a line** (280) Goal: read a CSV with the tool that knows the quote marks.
New: CSV, delimiter, `csv.reader`, `DictReader`, `next`. Needs: p:exp.counter (import), p:intro.dicts. Body: `comma-inside`. Anatomy: the line of Pike, Perch and Sons. Text: a record may also hold a line break, so open with `newline=''`; a spreadsheet that opens and saves a CSV may change it. Task `names-on-cards`. Checkpoint: how many fields `a,"b,c",d` has (3); what `DictReader` takes from the first line (the names); what is lost when a spreadsheet saves 0007 (the zeros).

**2.3 `load.encoding` Zoë, three ways** (260) Goal: tell which encoding a file has, and say why you believe it.
New: byte, encoding, UTF-8, byte-order mark. Needs: 2.2. Body: `zoe-twice` (`ZoÃ«`), `honest-stop` (error). Scene (`row`): `ë` as two bytes; read as one it is one letter, read singly two. Task `hidden-mark`. Checkpoint: UTF-8 stops with an error, is that bad? (no: it is honest); why success with `latin-1` proves nothing (it never fails).

**2.4 `load.header` When the columns move** (240) Goal: compare the header before loading, and refuse a surprise.
New: header drift, `raise`. Needs: p:int.comprehensions, p:exp.exceptions. Body: `by-name`. Scene: loaded by place, the 2 pieces land under `out`. Task `what-moved`: `fee` missing, `price` new. Checkpoint: moved but not renamed, by name (loads right); is `price` the same as `fee`? (ask, do not assume).

**2.5 `load.count` Nothing falls off the van** (250) Goal: count records in, good and bad, and make them add up.
New: rejected record, "read = loaded + rejected". Needs: p:beg.decisions. Body: `quiet-reader` (None, and a price of 1). Predict: `p-same-length` (which records have as many fields as the header). Task `in-is-out`: 2 good, 2 bad. Checkpoint: 100 read, 97 loaded: how many must be in the list of bad ones (3); which is worse, a stop or a silent gap (the gap); why keep the bad records (somebody has to mend them).

**2.6 `load.database` Into a table** (260) Goal: put the records of a file into a database from Python, and ask it a question.
New: `sqlite3`, `connect`, `execute`, `?` for a value, a tuple of one value `(x,)`, `fetchone`, text in three quote marks. Needs: 1.2, 2.2. Body: `into-a-table`. Anatomy: `db.execute('INSERT ... VALUES (?, ?)', (a, b))`. Text: a value never goes into the SQL text itself, or a name with a quote mark breaks it, and a stranger can write SQL into your program. Task `ask-the-table`: a tenth card comes in late, and the table answers 10 and 1 (all cards, and those of Peg O'Dell). Checkpoint: why `?` and not an f-string (above); what `fetchone()` gives (one row, a tuple, also when it has one column); where the database of the page lives (in memory: it is gone after the run).

**2.7 `load.twice` Load it twice** (290) Goal: write a load that leaves the same result however often it runs.
New: idempotent, `line_num`, file and line as key, `ON CONFLICT DO NOTHING`, delete-and-insert in one transaction. Needs: 1.3, 2.6, s:mas.changing, p:exp.enumerate. Scene: Fermata steps on the button; without a key 12 rows become 24, with one nothing happens. Task `pressed-twice`: 12, 12 and 0 new rows, and 24 in the table at the end, which shows that nothing came in twice. Body: `out-and-in`: a *corrected* file replaces the old one, delete and insert together in `with db:`. Text: `INSERT OR IGNORE` would hide other faults as well, for example an empty value; `ON CONFLICT DO NOTHING` skips the double only. A renamed copy needs a fingerprint of the content (one sentence). Checkpoint: idempotent in plain words (twice is the same as once); why `ref` is no key here (one hire, two trips); why delete and insert belong in one transaction (between them the table is empty).

**2.8 `load.workshop` The nephew's file** (270) Body: `nephews-file`. Tasks: `ws2-semicolons` (another delimiter, and one inside quotes; 2.2) · `ws2-gate` (one function: header, count, stop; 2.4, 2.5; the text explains `io.StringIO`, a text that acts like a file) · `ws2-corrected` (a new version replaces the old, with a job that is gone; 2.7). Checkpoint: the new file has no J8, and you load it with "insert or replace": what is wrong? (J8 is still there); the gate found 2 bad records: what is missing if you only print 8? (the 2, and which).

### Chapter 3: Fix IDs, dates, blanks and doubles (`clean`, SQL and Python)

Before it: SQL chapter 3, `s:int.groups`, `s:int.having`, `s:exp.exists`, `s:exp.union`, `s:exp.windows`, `s:exp.ranking`, `s:exp.partitions`, `s:mas.cte`. For 3.3 and part of 3.4 also chapter 2 here.

**3.1 `clean.numbers` Test first, then convert** (290, SQL) Goal: turn text into a number only when it is one.
New: `CAST`, `GLOB`, repair and guess. Needs: s:ama.case, s:ama.functions, s:mas.cte. Body: `cast-traps` (1, 0, 0 and no error), `only-digits`, `comma-out` (what `replace` does; also the example for the letter O in 7.3). Predict: `p-minus-five` (0 1 1: the empty text passes, so test for it too). Anatomy: `NOT GLOB '*[^0-9]*'`. Task `fee-to-cents`: `1,240.00` has a comma for thousands; drop it, then test. Checkpoint: what `CAST('n/a' AS INTEGER)` gives (0, and that is a lie); what a value that fails should become (NULL, with the text kept).

**3.2 `clean.ids` The lost zeros** (280, SQL) Goal: put zeros back when a rule allows it, and only then.
New: fixed length, `substr` from the end. Needs: 1.4. Body: `four-digits` (blind padding cuts 10044 to 0044 and makes 0000 from nothing; the careful one gives NULL), `gone-for-good` (two IDs, one `5.55010E+11`). Task `pad-the-cards`: 44 becomes 0044, and 58 becomes 0058; 10044 and the empty text become NULL. Spot: `s-lockers` (padding numbers of three *or* four digits). Text: test the length first, then pad. Checkpoint: IDs of 3 to 5 digits, may you pad 712? (no: it may be whole); what makes the repair safe here (card numbers always have four digits).

**3.3 `clean.lookalikes` What the eye does not see** (260, Python) Goal: find spaces and foreign letters that look right, and test an ID against its pattern.
New: `ascii()`, Unicode normalisation, `re.fullmatch`, pattern. Needs: p:ama.strings, p:ama.functions. Body: `four-strangers`. Scene (`row`): `H102 ` in five cells. Task `mend-the-ref`: two refs have an O among their digits, H1O3 and H11O. Checkpoint: why O to 0 is allowed after the H (a digit must stand there); `H1031` to `H103`? (a guess, and another hire).

**3.4 `clean.dates` The third of April, or the fourth of March** (290, Python and SQL) Goal: decide the form of a date for a whole file, and catch days that do not exist.
New: `strptime`, date form, evidence, a day that rolls over. Needs: p:exp.exceptions, 1.4. Body: `two-readings` (Python). Predict: `p-over-twelve` (SQL: the first row that proves day first is H107, 17/03/2026). Task `desk-days` (Python): H109, 12 good. Body: `sqlite-rolls` (SQL: 31 February is read as 3 March). Text: one row proves it for the file only if one system wrote the file. Checkpoint: `03/04/2026` alone (nobody can tell); try one form, then the other? (no: it mixes them without a word); SQLite and 31 February (rolls it into March).

**3.5 `clean.moments` The van that left tomorrow** (260, SQL) Goal: turn a UTC moment into the day it was here.
New: UTC, offset, moment and calendar day. Needs: 3.4. Body: `late-van`. Scene (`lane`): one moment, two clocks, midnight between them. Predict: `p-last-day` (0: `BETWEEN` loses the last day once there are times; use `< '2026-04-01'`). Task `may-nights`. Text: `+1 hour` is right in winter only; an offset is no time zone. Checkpoint: 23:20 UTC, one hour ahead: which day (the next); why March and May differ (summer time).

**3.6 `clean.blanks` Nothing has many names** (250, SQL) Goal: turn each name for nothing into NULL, column by column, and keep zero apart.
New: blank list, not known and does not apply, `VALUES` as a small table. Needs: s:ama.null, s:exp.coalesce, s:mas.cte. Body: `what-is-nothing` (15 and 7.5). Task `who-has-a-phone`: 9 cards, 5 phones. Text: H107 has no day back because it is out, H108 no fee because nobody wrote it down. Checkpoint: one list for all columns? (no: a dash may mean something elsewhere); fee `n/a` as 0? (no: that says free).

**3.7 `clean.doubles` The same row twice** (240, SQL) Goal: tell a true copy from two facts that look alike.
New: exact copy. Needs: s:int.groups, s:int.having. Body: `same-twice`. Predict: `p-two-trips` (2 trips, 1 ref: no doubles). Task `true-copies`: three late cards come in first, and two cards stand there twice, 0031 and 0103. The school (0007) and the Pikes (0058) have two cards each that differ in the phone or the day, and they are no copies. Text: the two copies are equal, so either may go; we always keep the first, so that every run does the same. Checkpoint: which columns must agree (all but the line number); is `DISTINCT` a cure for a join that gives too many rows? (no, it hides the mistake).

**3.8 `clean.versions` Which one is right?** (280, SQL) Goal: keep one row for each key, by a rule without ties, and say what became of the others.
New: version, near double, tie. Needs: s:exp.ranking, s:exp.partitions, 3.2. Body: `newest-first`. Scene: three cards of two bands, numbered. Task `one-card-each`: a late card with the id 58 comes in first. Lines 2, 4, 5, 6, 11, 10: band 0058 keeps line 11. Text: cards of one day are a tie, and `line` settles it: the later line wins, for it was written later. Zoe and Zoë have one number after 3.2, so the number decides. Where only the names are alike, a program may propose and a person decides. Checkpoint: why `line` stands last in the order (it settles ties); `MAX()` on every column? (builds a card that never existed).

**3.9 `clean.layers` From raw to clean** (270, SQL) Goal: join the repairs of this chapter into one run: raw, staged, clean, and the rows that wait.
New: `CREATE TABLE ... AS`. Needs: 2.1, 3.1 to 3.8, s:exp.exists. Body: `staged-lines`. Scene (`tile`): 13 lines go in; 10 come out clean, 2 wait with a reason, 1 was a copy. Task `raw-to-clean`: a late line, H118 of band 0090, comes in first. Five lines of output: 10, and then the lines 7, 11, 12 and 15, each with its reason. Line 7 is named as the exact copy. Text: a repair and a verdict are two steps. First every line is repaired as far as a rule goes, and only then judged. Checkpoint: 13 = 10 + 2 + ? (1, the copy: name it too); a new rule arrives next week (run again from raw; nothing was painted over).

**3.10 `clean.workshop` Mr Ludlam, tidied** (380) Body: `nephews-lines`. Tasks: `ws3-tidy` (SQL: a lost zero, spaces, and `P105`, which nobody may guess; 3.2, 3.3) · `ws3-days` (Python: month first, no day, no such day; 3.4) · `ws3-last-word` (SQL: the later line wins, `45,50`, `free`, and `n/a`; 3.1, 3.6, 3.8) · `ws3-journal` (SQL: a decision for each card, so nothing vanishes without a word; 3.7, 3.8). Checkpoint: `3/2/2026` in this file is (2 March: 3/16 proves month first); `free` and `n/a` (0, and NULL).

### Chapter 4: Match two systems and explain the rest (`match`, SQL)

Before it: `s:int.join`, `s:int.left-join`, `s:exp.exists`, `s:exp.coalesce`, `s:exp.union`, `s:exp.windows`, `s:exp.partitions`, `s:mas.cte`. It opens with where the data comes from, for readers who start here: 13 lines came from the Desk, 10 are clean, 2 were put aside, 1 was a copy.

**4.1 `match.keys` Is the key a key?** (240) Goal: test both sides before you join.
New: join key test. Needs: 1.1. Body: `twice-in-store`. Task `is-it-a-key`: a late scan without a ref comes in, so 13 rows, 10 refs, 2 without. Checkpoint: you add up money from the desk: which side must have each ref once? (the store: a second trip would count the fee again); what a NULL key joins with (nothing, not even another NULL).

**4.2 `match.fanout` The sum that grew** (270) Goal: join without multiplying money.
New: fan-out of sums, one row for each key first. Needs: s:int.join. Body: `sum-that-grew` (161700, and 153450 is true: the 82.50 of H105 twice). Predict: `p-two-by-three` (6). Scene: one hire, two trips, two rows, two fees. Task `one-row-first`: H105 5 and 5, H106 1 and 2, and the late hire H120 2 and 2, which left in two trips. Checkpoint: a repair with `SUM(DISTINCT cents)`? (no: two hires may cost the same); the safe way (bring the many side to one row for each key).

**4.3 `match.missing` Only on one side** (250) Goal: list what has no partner, in both directions.
New: anti-join as a routine, both directions. Needs: s:exp.exists. Body: `no-booking` (509 to 512). Task `no-trip`: H108, H111, H112. Its last line reads `both_sides`, so the trip without a ref has to stay in the store. Checkpoint: why `NOT IN` finds nothing (one NULL in its list); one direction enough? (no); 80 % match, done? (no: which 20 %, and why).

**4.4 `match.nokey` A trip without a name** (290) Goal: match on day and pieces, within limits you wrote down.
New: window, tolerance, `julianday`, pass. Needs: 3.5, 4.3. Body: `who-is-509`. Scene: strict pass first; the matched ones leave the table; the second pass sees the rest. Task `second-pass`: late paper comes in, five hires (H117 to H120, and H134) and three trips (513 to 515). 509 is H108 and 514 is H120. H117 and H118 are too far away, and H119 and H134 have trips of their own. Text: store how a match was found (`found.how`). Checkpoint: why the strictest pass goes first (its matches are the surest, and they leave fewer rivals); a wider window finds more: better? (more matches, more wrong ones); who takes part in pass two (only the unmatched on both sides).

**4.5 `match.pairs` Two trips, two hires, four pairs** (270) Goal: see when a match is ambiguous, and leave it to a person.
New: one-to-one, ambiguous. Needs: 4.4, s:exp.windows, s:exp.partitions. Body: `four-pairs`. Task `ask-a-person`: sure means one partner on *both* sides. Of 8 hires and 10 trips only two pairs are sure, scan 1 with H1 and scan 8 with H7. Checkpoint: two hires fit one trip (ask); may the program take the first? (no: nobody will know if it is wrong); no hire fits (also an answer).

**4.6 `match.reasons` One reason each** (330) Goal: give every record exactly one reason, in an order you can defend.
New: `FULL JOIN`, order of reasons, cut-off. Needs: s:ama.case. Body: `one-reason-each` (built up in three steps: trips to one row; booked and put aside in one list; the CASE; `ORDER BY 1` means the first column). Anatomy: the CASE. Tasks: `order-of-reasons` (H112, out after 30 March and without a trip, is "look next month"; late come H117 of 31 March with a trip and H118 of 30 March without one) · `close-april` (April's file has H112: scan 521; the late scan 524 of H107 is not asked for). Text: one day of tolerance has a price at the border: a hire of 31 March may leave on 1 April. The reason names a place to look, not an answer, and somebody must look there. Checkpoint: why "never booked" is asked first (without a booking the other tests see only NULL); H112: error or border? (a border, until April's file has been searched).

**4.7 `match.report` It adds up** (270) Goal: count the records and the money by a second road, and put money beside each reason.
New: control sum of a reconciliation. Needs: 4.6. Body: `both-sides` (12 hires, 12 trips and 1664.50 florins, twice). Text: if the two lines agree, that is a good sign and no proof, for one record lost and one counted twice cancel each other; so ask as well which refs are missing, and which stand there twice. Task `by-reason`: 1461.50 florins match, 203.00 need a look, and one matching hire has a fee nobody knows. Text: the answer to "who is right"; money that waits stays in the report, or the sum looks better than it is. Checkpoint: the reasons add up to 11 of 12 (one record fell out: look for it); totals agree, all well? (no, 5.7 shows why).

**4.8 `match.workshop` The book and the movers** (350) Body: `the-movers`. Tasks: `ws4-keys` (8 stands there twice, and with the late job J17 so does 9; 4.1) · `ws4-propose` (rental 15 and the jobs J9 and J10 come late: five jobs without a partner, J6 to J10, and two proposals, 14 for J6 and 15 for J10; 4.4) · `ws4-aside` (21 for 12: propose, do not repair; 3.2, 4.5) · `ws4-report` (the rentals 16 to 18 and the jobs J11 to J16 come late: 11 rentals and 14 jobs, all explained; 4.6, 4.7). Checkpoint: J7 has "number to check" and not "put aside", why? (the 12 is a proposal, nobody has said yes); every rental and every job has a reason, is the work done? (no: now somebody has to ask).

### Chapter 5: Checks that catch bad data (`checks`, SQL and Python)

Before it: chapters 1 and 4, `s:exp.exists`, `s:exp.windows`, `s:mas.cte`. For 5.5 also `p:exp.exceptions` and 2.4.

**5.1 `checks.query` A check looks for the bad ones** (260, SQL) Goal: write a rule as a query that finds what breaks it.
New: check, the six kinds (all there, once, allowed, in agreement, recent, equal to the source). Needs: s:beg.where. Body: `bad-pieces`. Scene (`tile`): the six questions, each with an example from March. Task `back-too-early`: late papers come in first, two of them about H128 with different days back; H122 and one H128 came back too early, and out and back on one day is fine. Checkpoint: a check gives no rows (good, or the table is empty: 5.2); allowed is the same as true? (no).

**5.2 `checks.unknown` The row that slips through** (260, SQL) Goal: catch NULL and the empty table.
New: `IS NOT TRUE`, the "not empty" check. Needs: 1.5. Body: `slips-through` (1 and 2), `empty-passes`. Predict: `p-not-of-null` (NULL, then 1). Task `both-bad-ones`: with a late hire of -1 there are three, H123, H125 and H127. Text: without any rows `SUM` gives NULL and `COUNT(*)` gives 0. Checkpoint: `WHERE pieces < 1` and a NULL (not found); which check does an empty table fail (only "not empty"); the safe form (`(rule) IS NOT TRUE`).

**5.3 `checks.links` Once, and known** (230, SQL) Goal: check keys and links where the table does not guard them.
New: nothing; two old tools as checks. Needs: 4.1, 4.3, 1.6. Body: `twice-on-monday`. Task `unknown-band`: H124, and the late hire H127, whose band nobody wrote down. Checkpoint: why check when the table has a key? (raw tables have none, and not every database enforces them); an orphan in plain words (a row that points at nobody).

**5.4 `checks.report` All checks on one page** (250, SQL) Goal: put many checks into one small table of rule and number.
New: check report. Needs: s:exp.union, 5.1. Body: `two-checks`. Task `third-check`: a view with three rules. The report runs before and after late rows, and `ref once` says 1, then 2: the number of refs, not of rows. Checkpoint: why show rules with 0? (so you see that they ran); the report has one row for each (check).

**5.5 `checks.stop` Fail loudly** (260, Python) Goal: stop the load when a check fails, with a message that helps.
New: gate, stop and warn, `raise` in a load. Needs: 2.4. Body: `loud`. Scene (`tile`, `fork`): checks between raw and clean; a no closes the gate. Task `stop-the-load`: Monday stops at H123 and H125 and nothing of it is loaded; Tuesday goes in with 2 rows. Text: in SQL alone, a table with `CHECK (bad = 0)` does the same. Checkpoint: a message has (rule, number, example); print or raise? (raise: a print is easy to overlook).

**5.6 `checks.aside` Put aside, not thrown away** (310, SQL) Goal: move bad rows to their own table with a reason, and prove that none is lost.
New: quarantine, limit. Needs: 3.9, 4.6, s:exp.windows. Body: `nobody-lost` (7 = 6 + 1, counted in three real tables; it knows one rule only, and the text says so). Tasks: `two-tables` (`pieces >= 1` and `pieces < 1` lose the NULL; with a late hire 8 come in, 5 are clean and 3 wait) · `one-reason-to-wait` (four late hires come in; eight rows wait, with four reasons, the deepest first). Text: a gate is a table that lets a load pass or stops it, said again here for readers without Python. The table of the bad ones needs an owner and a limit, or it becomes a drawer that nobody opens; Fermata has opened one. Checkpoint: 7 came in, 2 clean, 4 aside (one is lost); the sum is right, is each row in the right place? (not proven); who empties it (a named person).

**5.7 `checks.totals` Three errors, one good total** (300, SQL) Goal: compare with the source by group, count and sum, and ask how fresh it is.
New: control total, cancelling errors, freshness. Needs: 4.2, 4.6. Body: `all-is-well` (7 hires and 22000 cents on both sides). Task `day-by-day`: late papers come in first, and five days differ. 10 April is loaded only and 9 April stands on paper only, so the join must keep both sides. Text: newest day in the data, and the time of the load, are two questions. Checkpoint: totals agree, days do not (errors cancel); compare what (count and sum, for each group); the newest hire is ten days old (fresh load, old data).

**5.8 `checks.workshop` New pianos** (360) Body: `six-new`. Tasks: `ws5-four-checks` (the view after three late rentals says 3, 0, 2, 3, and over an empty table 0, 1, 0, 0; 5.1 to 5.4) · `ws5-test-the-check` (a check that never fails may be broken: three bad days go in, and it must say 0, then 3; 5.2) · `ws5-aside` (eleven rows with five late ones, one verdict each, 2 fine; 5.6) · `ws5-warn-or-stop` (Python: the first load warns, then stops, the second only warns; 5.5). Checkpoint: a check has shown 0 for a year (plant a bad row and see); the fee is missing: stop or warn? (it depends on who needs it; write it down before it happens).

### Chapter 6: Measure quality (`quality`, SQL and Python)

Before it: 5.1, `s:intro.calculating`, `p:ama.functions`, `p:int.comprehensions`. No mathematics beyond a fraction is taken for granted.

**6.1 `quality.truth` Compared with what?** (270, SQL) Goal: sort every verdict into one of four boxes.
New: truth, positive, true and false positive and negative (as caught, false alarm, missed, left alone; both names from here on). Needs: s:int.groups, s:ama.case. Body: `four-kinds`. Scene (`table` of two rows and two columns, with the names in its cells): a slip walks into its box. Task `name-the-boxes`: 3, 1, 2, 14. Text: Winnie compared 20 slips with the paper: that is the truth. Checkpoint: what is "positive" (what you look for, here a wrong slip); flagged and right (false alarm); without the paper? (no truth, no measure).

**6.2 `quality.accuracy` Right most of the time** (250, SQL) Goal: work out accuracy, and see when it says little.
New: accuracy, base rate. Needs: 6.1, s:ama.aggregates. Body: `mostly-right` (0.85). Task `lazy-check`: spring and summer apart, 0.8 against 0.7 and 0.9 against 0.8. Our check gets better, and so does the lazy one. Predict: `p-always-fine` (1000 parcels, 20 damaged, a checker that always says fine: 0.98). Checkpoint: why accuracy flatters here (wrong slips are rare); what to compare with (the lazy check).

**6.3 `quality.precision-recall` Two questions** (280, SQL) Goal: say of the flagged how many were wrong, and of the wrong how many were flagged.
New: precision, recall. Needs: 6.1. Body: `two-questions` (3 caught both times; of 4 flagged, of 5 wrong). Scene (`tile`, `meter`): 3 of 4, 3 of 5. Predict: `p-flag-them-all` (0.25 and 1). Task `both-measures`: 0.75 and 0.6. Checkpoint: many false alarms, which falls (precision); many missed (recall); flag everything (recall 1, precision 0.25).

**6.4 `quality.cost` Which mistake costs more?** (300, Python) Goal: choose a limit by what each mistake costs.
New: limit, trade, F1, undefined, a list times a number. Needs: p:int.comprehensions, 6.3. Body: `move-the-limit`. Task `price-of-a-miss`: 55, 65, 90 and 150 minutes for the limits 1 to 4. Text: F1 joins both in one number, 2PR / (P + R): 0.57, 0.67, 0.57. It likes limit 2; the minutes like limit 1. F1 does not know what a miss costs. A limit that was chosen on these 20 slips looks better on them than it is: measure it on fresh ones. Checkpoint: a miss is dear (lower the limit); nothing flagged, precision? (undefined, neither 0 nor 1); you chose the limit on one set of slips, where do you measure it? (on others).

**6.5 `quality.sample` A fair handful** (310, Python) Goal: draw a sample that can speak for the whole, and weigh its parts.
New: random sample, `random.sample`, seed, strata, weight. Needs: p:ama.functions, p:ama.totals. Body: `five-slips`. Scene: 900 and 100 slips; 50 from each; weighed back. Tasks: `draw-fairly` (sort, set the seed, draw from each pile) · `weigh-the-piles` (0.066, not 0.17; and 0.274 in a second round with the counts swapped). Text: sort first, store the seed **and** the drawn ids; a sample of flagged rows tells you nothing about the missed. Checkpoint: the first 50 of the file, fair? (no: one week, one mood); for recall you must also look at (rows without a flag); unweighted here (far too high).

**6.6 `quality.range` How sure are you?** (270, Python) Goal: give a range with every share.
New: Wilson interval, sample size. Needs: 6.5. Body: `wilson` (9 of 10: 0.60 to 0.98; 90 of 100: 0.83 to 0.94; 900 of 1000: 0.88 to 0.92; 10 of 10: 0.72 to 1). Task `how-sure`: 0.23 to 0.88. Text: use the function; know what goes in; about 95 in 100 of the ranges hold the true share, and only about 83 or 84 when that share is very close to 0 or 1, for a large sample too (worked out: the worst case is 0.836 for n = 10 and 0.839 for n = 100); it repairs no unfair sample and does not fit a weighted share. Checkpoint: 10 of 10 (0.72 to 1: not proof); ten times the sample (about a third of the width); "95 %" (such ranges hold the true value about 95 times in 100).

**6.7 `quality.agree` Winnie and Cuthbert disagree** (330, Python and SQL) Goal: measure how far two people agree beyond luck.
New: agreement, agreement by luck, Cohen's kappa. Needs: 6.1. Body: `luck-alone` (Python: ten slips, two people who answer without looking; 4 and 5 times "wrong"; 0.2 + 0.3 = 0.5), first told in slips, then in fractions. Body: `two-readers` (SQL: 13, 2, 1, 4). Task `more-than-luck`: 0.85, 0.6, 0.625, and for 20 other slips 0.85, 0.5, 0.7. Predict: `p-one-word` (both always say fine: kappa stops with a division by zero, it is undefined). Text: show both numbers and the table; agreement is not truth; low? make the rule clearer and take a new sample. Checkpoint: may Cuthbert see Winnie's answers first? (no); kappa 0 (no better than luck).

**6.8 `quality.workshop` Judge the judge** (330) Body: `twelve-pairs`. Tasks: `ws6-doubles` (SQL: 0.67 and 0.8; 6.3) · `ws6-never-flags` (Python: None, not 0; 6.4) · `ws6-quiet-pile` (Python: recall when only samples were checked: 260 bad rows and 0.63; at the ends of the range 190 and 0.86, 500 and 0.33; 6.5, 6.6) · `ws6-one-label` (Python: 0.9 agreement, kappa 0.23 for the rare label, 0.8 for a common one; 6.7). Checkpoint: 2 bad rows in the quiet pile move recall from 0.33 to 0.86, what helps? (check more rows without a flag); 0.9 and 0.23, which one do you report? (both, and the table).

## 5. The capstone: May (`may`)

Before it: chapters 1 to 6. A chapter of its own behind chapter 6, because each step needs a page. It brings no new idea. Steps 1 to 7 work on the raw files and tables of May, but each starts from the state the step before should have reached, so nobody is stuck. The last step does all of it in one program. A step has a short body with an example, one task and a checkpoint; its hints name the section that explains each part (5.1).

**7.1 `may.load` Open both files** (150, Python) Uses 2.2, 2.3, 2.4. Body: `may-lines`. Task `may-open`: header right, and 12 and 12 records; the hidden mark is back. Checkpoint: the count is right, what do you still not know? (whether the values are).

**7.2 `may.clean` Judge each line** (170, SQL) Uses 3.1, 3.4, 3.6, 3.7, 5.6. Body: `may-raw`. Task `may-judge`: H305 exact copy, H306 back before out, H308 no real pieces. H310 and H311 are **not** bad: one comes back in June, the other is still out. Checkpoint: why the empty day back must become NULL before the test (as a text it stands before every day).

**7.3 `may.trips` Whose day was it?** (170, SQL) Uses 3.1, 3.3, 3.5, 3.6. Body: `may-scans`. Task `may-trips`: ref, day and pieces of three scans; two hours, not one. Text: with the `+1 hour` of March, scan 602 falls on 4 May instead of 5 May. One day is within the tolerance, so no reason would change and nobody would notice. Checkpoint: how would you notice such a mistake? (test a scan whose day you know).

**7.4 `may.tables` A table that guards itself** (170, SQL) Uses 1.3, 1.5, 1.6, 3.4. Bodies: `may-seven`; `may-who-points` (a link, and how SQLite tells where it points). The rules stand there as a list of sentences. Task `may-tables`: nine hires stay, the lines 8, 10 and 99 are refused, and the list of links shows `cards | band`. Text: the last part of the program lists what was refused. Without it, `OR IGNORE` would hide it; it does not skip a broken link, that is an error. Checkpoint: the judge of 7.2 and the table refuse the same lines, why have both? (one names the reason, the other guards against tomorrow).

**7.5 `may.nokey` Two trips without a name** (160, SQL) Uses 4.3, 4.4, 4.5. Bodies: `may-lost-scans`; `may-big-hires` (a limit behind `ON` loses no row). Task `may-no-ref`: 608 is H307, 611 is nobody. Late papers come in first, to test each limit: 614 is H314, and 615 is H316. Checkpoint: is 611 a failure of the program? (no: nobody fits, and a person asks Cuthbert).

**7.6 `may.explain` Every hire, one reason** (180, SQL) Uses 4.2, 4.6, 4.7. Bodies: `may-found`; `may-first-yes` (the first yes of a `CASE` wins). Task `may-explain`: 11 hires and 12 trips; 6 hires match, and each of the others has a reason. Checkpoint: H310 and H311 both leave on 31 May; why only H310 has to wait for June's file (the scan of H311 is here).

**7.7 `may.report` How good is it?** (170, Python) Uses 6.3, 6.6. Body: `may-checked`. Task `may-report`: precision 0.94 (0.8 to 0.98), recall 0.88 (0.73 to 0.95). Checkpoint: why the range is wide (32 and 34 cases are few).

**7.8 `may.whole` Load May in one go** (240, Python) Uses all of chapters 2, 3 and 5. Body: `may-day-of`. Then `may-in-one-go`, a run cell without a task: one program that reads both raw files, checks the headers, repairs, judges, fills three tables, and stops if a booking is lost. It reads both files first, and loads them in one transaction: with `may.db` in place of `:memory:`, a run that stops leaves the May that was saved (`check.py` proves it). The reader runs it, then changes it: spoil the header, send March through it. It loads and judges only; the matching stays in 7.5 and 7.6. The reader writes the report, and compares it with the one in the page, a `text` fence. It has no adjective: the lines of the Desk and the trips of the Store, how many match, what is open and who decides, and precision and recall with their ranges and what each is a share of.

Checkpoint: H306 and H308 (ask the Desk); H399 (ask Cuthbert); the fault `two` comes every month (a rule at the Desk, not a repair here).

### 5.1 The checks, the known mistakes and the hints

Each task of 7.1 to 7.7 is a step of a guided project (ENGINEERING.md 11, GUIDED-PROJECTS.md), so it has `check` in place of `coach`, `miss` and `hint`. The words of each cause and each hint stand in `07-may.md`, and the programs that prove them there and in `cells/7-may.md`. This is what they cover. `expect` adds a last check to each step, "Nothing is missing, and nothing is left over".

The answer for May alone could be typed by hand, or come from a rule that fits May by chance. So six of the seven steps have a check with late papers (`run` and `gives`), and `may-no-ref` puts its late papers in front of the query and has a `needs`. The data of the late papers is chosen so that each likely wrong rule changes a row.

| Step | Checks | Known mistakes |
|---|---|---|
| `may-open` | the file of the Desk · the file of the Store, and no hidden sign in front of its first name or behind its last · a small file: a note over three lines, and names in another order | the header or the empty last piece counted · the hidden mark · the second sign of a line end · lines counted in place of records · names in another order get a True |
| `may-judge` | H305 is a copy · H306 and H308 have their reasons · three lines are refused, and no more · the late lines (17 of them) | days compared with the day first, or only one of them turned round · an empty day back compared as a text · the first equal line called the copy · reasons in another order · 0, 2.5, `3x`, or nothing, taken for pieces · lines that differ called copies · out and back on one day refused · a copy missed: no day back in either line, far below its first line, or the third of three |
| `may-trips` | scan 603 · scan 602 · scan 608 · three late scans | the letter O still there · the day of UTC, also at exactly 22:00 · the clock moved too far · an empty text in place of NULL |
| `may-tables` | nine hires stay · the lines 8 and 10 · 32 May · a band leads to a card · of thirteen more rows three get in | a missing rule for the ref, the band, the day out, the day back or the pieces · a rule that answers NULL · 31 June, which SQLite rolls into July · a rule that refuses what is allowed: no day back, no fee, one day, many pieces, a day in April · `STRICT`, a link to a column that is no key, a link to the wrong table: these stop the program |
| `may-no-ref` | scan 608 · scan 611 with NULL · the scans 614 and 615 · each trip once · `needs`: the query reads `store_may` | a condition that says yes to nobody (`NOT IN` with a NULL) · 611 dropped out · days or pieces not compared · a hire that has its own trip · the limit too wide, too strict, or on one side only |
| `may-explain` | put aside · June · the matches · six late hires, and the reasons of H305, H308 and H309 | a NULL falls through to `ELSE` · reasons in another order · H308 as never left · a hire with a trip sent to June · 30 May sent to June · one day late refused · two days early accepted · fewer pieces called a match · the two refs named in place of a rule |
| `may-report` | precision · recall · other numbers, 7, 9 and 16 | the two swapped · divided by all 40 · not rounded · no range · the range made with all 40 · a number typed into the function |

The hints of a step: `ask` is one question, `idea` one or two sentences, and neither names the function or the clause that is missing. `see` names the section to read again and `example` a worked example that the learner has seen. A check has its own where the question is another one. The fourth hint, the answer, comes from `key`.

| Step or check | `see` | `example` |
|---|---|---|
| `may-open` | `load.count` | `load.header/by-name` |
| its check of the Store | `load.encoding` | - |
| its check of the small file | `load.records` | `load.records/comma-inside` |
| `may-judge` | `checks.aside` | `clean.doubles/same-twice` |
| its check of H306 and H308, and of the late lines | `clean.numbers` | `clean.numbers/only-digits` |
| its check of three lines | `clean.dates` | `clean.ids/four-digits` (nothing stays nothing, and is not padded) |
| `may-trips` | `clean.moments` | `clean.moments/late-van` |
| its check of 603 | `clean.numbers` | `clean.numbers/comma-out` |
| its check of 608 | `clean.blanks` | `clean.numbers/only-digits` |
| `may-tables` | `tables.rules` | `tables.rules/sneaks-in` |
| its check of 32 May | `clean.dates` | `clean.dates/sqlite-rolls` |
| its check of the band | `tables.links` | `may.tables/may-who-points` |
| `may-no-ref` | `match.nokey` | `match.nokey/who-is-509` |
| its check of 611 | `match.missing` | `may.nokey/may-big-hires` |
| `may-explain` | `match.reasons` | `may.explain/may-first-yes` |
| `may-report` | `quality.precision-recall` | `quality.range/wilson` |

No cause gives away a value that the brief keeps back: whoever reads "`3x`" adds it to a list of bad words, and passes. So the cause of H328 says only that its value is no whole number.

The gate wants that each `from` makes one mistake and gets one cause. The starting codes of some steps make two or three, so there take the answer with one thing spoiled.

For each step add at least one `reject` with a mistake that nobody described; it must fail without a cause. A new `known` needs a program that makes it.

7.8 has no checks: it is the whole program, and the reader changes it. GUIDED-PROJECTS.md asks for more than steps, and this is where it goes:

- **Brief**, at the start of 7.1: who needs it (Winnie, by Friday), what comes in (two files), what goes out (the tables and the report of 7.8), and that the reader works alone.
- **Starter files**: `desk_may.csv` and `store_may.csv`, there in every cell. The starting code of each step.
- **Checklist for what no program can judge**, in 7.8: Does the report say what is open, and who has to decide? Could Cuthbert read it without you? Is each number told with what it is a share of? Do the names in the program say what they hold? Is anything called wrong that is only not known yet?
- **Questions to answer aloud**, in 7.8 under "If somebody asks", as if Winnie asked: Why does a hire without a day back pass a rule? How would you notice that May needs two hours? What do you do with scan 611? The precision is 0.94: what do you ask before you trust it? A good answer to each stands below, so that a reader who is alone can compare.
- **Coach file**: a text for the reader's own AI assistant. It holds the names of the checks, the mistakes of the table above, the sections to read again, the kind of SQL, and these rules: ask first, point at the line and the check, name the section, never write the answer. It must not hold a `key`. 7.8 shows it as a `text` fence to copy.

## 6. Snowflake notes

One short paragraph each, headed "In Snowflake", at the end of the section, never inside a cell. The source is FACTS.md section 7. Nothing was run there. Job F2 checked each one against docs.snowflake.com on 2026-12-28: 21 places, of which four were changed, and two sentences were added. The entry `snowflake` of the glossary says what Snowflake and a standard table are; each chapter links to it at its first note.

| Section | Says | State |
|---|---|---|
| 1.3 | `PRIMARY KEY` and `UNIQUE` can be written on a standard table but are not enforced: doubles get in, so check (5.3) | read |
| 1.4 | `NUMBER(10, 2)` keeps 64.10 as it is, with two places behind the point; `DATE` is a type for days | read |
| 1.5 | `NOT NULL` and `CHECK` are enforced, also on a standard table. A `CHECK` lets a NULL pass, as here | read |
| 1.6 | `FOREIGN KEY` is not enforced on standard tables; hybrid tables enforce it | read |
| 2.2 | loading a CSV: quotes count only with `FIELD_OPTIONALLY_ENCLOSED_BY = '"'`; spaces stay unless `TRIM_SPACE` | read |
| 2.5 | `COPY INTO` with `ON_ERROR = CONTINUE` leaves bad rows out: compare the counts | read |
| 2.7 | `COPY INTO` remembers for 64 days which files it has loaded, and skips them; a file that has changed is loaded again, on top of the old rows, so take those out first. `FORCE = TRUE` loads all files again and can double the rows. A key on a standard table stops no doubles, and `INSERT` has no `ON CONFLICT`: use `MERGE`, but it inserts two equal new source rows both, so remove doubles first | read |
| 3.1 | `TRY_CAST` gives NULL where a cast would fail; `TRY_TO_NUMBER(REPLACE(x, ',', ''), 10, 2)`: the comma for thousands goes out first; without the scale it rounds to a whole number, so 98.77 becomes 99 | read |
| 3.2 | `LPAD(id, 4, '0')` also *cuts* a text that is longer than 4: test the length first, as here | read |
| 3.4 | `TRY_TO_DATE(x, 'DD/MM/YYYY')`: always give the form; without it, slashes are read month first | read. What it makes of 31 February has no source, so the text is silent |
| 3.5 | `CONVERT_TIMEZONE('UTC', zone, t)::DATE` knows summer time if the zone is the name of a place, such as `'Europe/Paris'`; `t` is a timestamp without a zone, in UTC. If it carries one, leave out `'UTC'` | read |
| 3.6 | a field with nothing at all between two commas is loaded as NULL by default (`EMPTY_FIELD_AS_NULL`); a quoted `""` stays an empty text; here both are an empty text | read |
| 3.8 | `QUALIFY ROW_NUMBER() OVER (...) = 1` saves the extra step | read |
| 4.1 | the primary key of a standard table is not enforced, so test both sides | read |
| 4.3 | `a IS NOT DISTINCT FROM b` treats two NULLs as equal, as `IS` does here | read |
| 4.4 | days between two dates: `DATEDIFF(day, a, b)`, which is b minus a, in calendar days | read |
| 4.7 | sorted downwards, NULL comes first there, unless somebody has changed `DEFAULT_NULL_ORDERING`, and last here: write `NULLS LAST` | read |
| 5.2 | a yes or no is no number there: count with `COUNT_IF(test)`, not with `SUM(test)`; the `CASE` works in both. `IS NOT TRUE` has no source for Snowflake, so the text names no database. 4.1 says "in SQLite" and no more | read |
| 5.7 | a column that is neither grouped nor inside `SUM` or `COUNT` is an error there; SQLite takes some row | read |
| 6.2 | count what fits a test with `COUNT_IF(test)`, not `SUM(a = b)`; if no row fits it gives NULL | read |
| 6.5 | `SAMPLE (10)` is about 10 percent, `SAMPLE (10 ROWS)` is 10 rows; neither takes a seed, so write down the ids | read |

## 7. Where to start

The welcome page has this as a list with links (the reader draws no table in its text), under the sentence that nothing is locked. The words in brackets are for us: at 180 words a minute they tell how long the way is.

- **You have never written a query.** Read the first two chapters of the SQL book (16 sections, 3,640 words) and `s:ama.null`. Then chapter 1 here. Go back for chapter 3 of the SQL book before chapter 3 here. Chapters 4 and 5 name the few later sections they need.
- **You can write `SELECT ... WHERE`, but no `JOIN`.** Start with chapter 1. The first page of each chapter lists what to read first.
- **You know SQL, but no Python.** Read chapters 1, 3, 4 and 5, then 6.1 to 6.3 and capstone 7.2 to 7.6. Leave out what is Python: 3.3, the first half of 3.4 (read from "SQLite rolls" on), `ws3-days`, 5.5, `ws5-warn-or-stop`, 6.4 to 6.7, and three tasks of 6.8. The answers you need from chapter 2 are in the tables already. For chapter 2, read the first three chapters of the Python book (30 sections, 8,040 words) and four sections more.
- **You work with SQL every day.** Do the workshop of a chapter first. All tasks right at the first try? Skip the chapter. Otherwise the text of the workshop links to the section. The fastest test: `ws1-pianos`, `ws4-propose`, `ws5-aside`. Each hides a NULL.
- **You came to compare two systems.** Start with 4.1. Its data is clean already.
- **You came for precision and recall.** Start with 6.1.

A reply in a cell cannot hold a link. It names the section in words ("see 3.2, The lost zeros"), and the paragraph above the task has the link.

## 8. Glossary

New entries, by the section that explains each; the meaning stands here only where it could be taken wrongly. Schema as in `src/content/glossary/sql/`, with `lang` where the example needs it. Terms of the SQL and Python books (`join`, `null`, `dict`, ...) are not repeated: the text links to their section.

| Section | Entries |
|---|---|
| 1.1 | `grain` |
| 1.2 | `repeated-fact`: one fact in many rows |
| 1.3 | `primary-key`: names one row, never repeats, never empty (say `NOT NULL` in SQLite) · `natural-key` · `surrogate-key` · `index`: the sorted list that comes with a key; the help line looks this word up (ENGINEERING.md 9) · `snowflake`: with what a standard table is |
| 1.4 | `smallest-unit` |
| 1.5 | `check-rule`: `CHECK (...)`, refuses a no, lets NULL pass |
| 1.6 | `foreign-key` · `orphan` |
| 1.7 | `link-table` |
| 2.1 | `raw-layer` · `staging`: names and texts tidied, problems marked |
| 2.2 | `csv` · `delimiter` · `record` |
| 2.3 | `encoding` · `utf-8` · `byte-order-mark` · `mojibake`: `ZoÃ«`, text read in the wrong encoding |
| 2.4 | `header-drift` |
| 2.5 | `rejected-record` |
| 2.6 | `placeholder`: the `?` that keeps a value out of the SQL text |
| 2.7 | `idempotent` |
| 3.1 | `cast` · `glob` · `repair-or-guess` |
| 3.2 | `fixed-length` · `scientific-notation` |
| 3.3 | `look-alike` · `normalisation` · `pattern` (`re.fullmatch`) |
| 3.4 | `date-form` · `impossible-day` |
| 3.5 | `utc` · `offset` · `moment-and-day` |
| 3.6 | `blank-list` |
| 3.7 | `exact-copy` |
| 3.8 | `version` · `near-double` |
| 3.9 | `create-table-as` |
| 4.1 | `reconciliation`: compare two systems until every difference has a reason · `join-key` |
| 4.2 | `fan-out` |
| 4.3 | `anti-join` |
| 4.4 | `match-window` · `tolerance` · `matching-pass` |
| 4.5 | `one-to-one` · `ambiguous-match` |
| 4.6 | `full-join` · `reason-code` · `cut-off`: the record may stand in the next period, so look there |
| 5.1 | `data-check` |
| 5.2 | `is-not-true` · `not-empty-check` |
| 5.4 | `check-report` |
| 5.5 | `gate` |
| 5.6 | `quarantine` |
| 5.7 | `control-total` · `cancelling-errors` · `freshness` |
| 6.1 | `truth` (ground truth) · `positive` · `true-positive` · `false-positive` · `false-negative` · `true-negative` · `confusion-matrix` |
| 6.2 | `accuracy` · `base-rate` |
| 6.3 | `precision` · `recall` |
| 6.4 | `f1` · `limit` (threshold) |
| 6.5 | `random-sample` · `seed` · `strata` · `weight` |
| 6.6 | `wilson-interval` |
| 6.7 | `kappa` · `chance-agreement`: how often two people agree by luck alone |

84 entries. Everyday words (`record`, `limit`, `positive`, `version`, `weight`, `gate`, `pattern`, `seed`) go into `common_words` of `book.json`.

## 9. What this plan asks of the engine

All of it is in ENGINEERING.md; the parts that the snippets rely on:

1. **Seven chapters**: `tables`, `load`, `clean`, `match`, `checks`, `quality`, `may`.
2. **Raw tables.** A line `-- load ludlam.csv as raw_ludlam delimiter=;` in `world.sql` becomes a table with `line` (INTEGER) in front, the physical line at which the record ends, and the columns as `TEXT`. Six files are loaded; `desk_new.csv` (uneven rows) and `movers.csv` (there is a clean table) are for Python only.
3. **Wrong answers of more than one line** in a Python cell (`accept`, `reject`).
4. **`may-in-one-go`** is a `cell` of the `run` form without `expect`: a body block cannot be run or changed.
5. **World** 13,035 characters, before the four `DROP` lines. The limit asked for is 16,000.
6. The `reply:` lines in `world/cells/` are not grammar. The writer turns each into a `coach:` pattern or the `miss:` line, and gives each cell one or two hints that do not hold the key. In chapter 7 they become `known` lines (5.1).

## 10. For the writers

- Leaks: the snippets pass. Highest near copy: 0.87 against `sql_exp_06`, where 0.90 is the bar. Do not write another numbered-rows example that ranks within a group and shows all rows. Do not name anything `jobs`, `rev` or `cnt`, also not a column.
- Do not claim that kappa above some number is "good", or that a program can decide a near double.
- Do not say of a hire at the border that it "leaves next month". Nobody knows before the next file is searched.
- What a reviewer looks for: `CHECK` and NULL; `BETWEEN` with times; `NOT IN` with NULL; precision and recall swapped; an offset called a time zone; "never booked" called an error; a sum that proves too much (`ws5-aside`); padding without a test of the length; a bare column beside `SUM`.

## 11. Open points

| # | Question | Default here |
|---|---|---|
| 1 | Where is the progress of the course kept? (owner) | its own key, `ghost.course.v1` (ENGINEERING.md 7) |
| 2 | Is the capstone a chapter of its own? (owner) | yes, `may` |
| 3 | Chapter 2 needs Python, so somebody who knows only SQL cannot do it (owner) | section 7 leads them past it; the page cannot open a file from SQL |
| 4 | Who checks the Snowflake sentences? (owner) | done by job F2, from the documentation; nothing was run there |
| 5 | `five-slips` and `draw-fairly` print what `random.sample` draws in Python 3.14; Python does not promise the same numbers in other versions | keep; gate and page both run 3.14, and the text says why the ids are stored |
| 6 | All Python snippets gave the same output in the page's own Python worker (Chromium). Not tried: Firefox, Safari, a phone | the `COURSE` part of `tests/reader.mjs` for Firefox; by hand for the others |

## 12. The build plan

Engine first, then one job for the frame, then seven chapters that share no file, then the whole. No job commits before its "done" is true, and no job changes a file of another one: it reports what it needs. Nothing shows in the app before F3, because `book.json` says `"final": false`.

### 12.1 Engine

| Job | After | Owns | Done means |
|---|---|---|---|
| **E1** Lists and languages: `COURSES`, `BOOKS`, `chapters_of`, `lang` in blocks, widgets, questions and glossary (ENGINEERING 3.1, 3.2) | - | `build.py`, `tests/book_guards.py`, the mixed sample in `tests/fixtures/book/*/data`, `tests/lib/book_fixture.py` | the seven books and the bundle are byte-identical after a build; a mixed two-language sample builds; each new lint has one good and one broken example |
| **E2** Reader, host and record (3.3, 6, 7) | E1 | `book-reader.js`, `book-reader.css`, `src/index.template.html`, `sw.js`, `tests/reader.mjs`, `tests/lib/book_site.mjs`, `tests/lib/sw_selfcheck.mjs` | on one page a SQL and a Python cell run; `book data`, `glossary data`, the home link and Escape work; progress goes to `ghost.course.v1`, survives a reload, is cleared by `reset`, and `ghost.book.v1` stays as it was; `start data` is refused; sizes within budget |
| **E3** World and files: load lines, setup program, `file` fence, answers of more than one line (4) | E1 | `build.py` and `tests/book_guards.py` (E1 has handed them over) | a Python cell opens a file with a hidden mark and Windows line ends byte for byte; a SQL cell sees its raw table and none of the page's four; a second run is clean; a raw tab, uneven rows, a missing file and a world over 16,000 are refused |
| **E4** Gates (8) | E2, E3 | `tests/book_gate.py`, `tests/book_bench.py`, `tests/answer_leak.mjs`, `tests/lib/book_leak.mjs`, `tests/book_set.py`, `tests/beginner_guards.py`, `tools/suite.sh`, `.github/workflows/ci.yml` | `--book data` runs both languages; a wrong output in either is found; the seven old books and the whole suite are still green |
| **E5** Checker for guided projects (11) | E2, E3 | `build.py`, `book-reader.js`, `book-reader.css`, `tests/book_guards.py`, `tests/reader.mjs`, `tests/lib/step_checks.py`, chapter `may` of the mixed sample | a sample project of two steps: each planted mistake gets its cause and an unknown one gets none, in the page and outside it; hints by keyboard, by screen reader and at 360 px; each lint has a broken example; sizes within budget |

E2 and E3 can run side by side. A fresh reviewer who built none of it reads E1 to E4 before the text starts.

### 12.2 The frame

**C0** (after E4) owns `src/content/books/data/book.json`, `00-welcome.md`, `world.sql`, `files/`, `src/content/glossary/data/terms.json` and `docs/data/world/*.py`. It moves the world and the files out of `docs/data/world/` and points `build_world.py` at the new place, so there is one source. It fills `book.json` with all 58 ids, titles and word targets of section 4, and `terms.json` with all 84 terms of section 8.
Done means: `python build.py` passes with notices about missing texts only; `check.py` says `OK`; the welcome page has 150 words, the list of section 7, and says that Python cells need the network once.

### 12.3 Seven chapters, side by side

Each job owns exactly three files: `src/content/books/data/<file>`, `src/content/glossary/data/<stem>.md` and `docs/data/world/cells/<cells>`.

| Job | File | Cells file | Sections | Tasks | Words | Also read |
|---|---|---|---|---|---|---|
| **C1** | `01-tables.md` | `1-tables.md` | 8 | 11 | 2,210 | `src/content/books/sql/06-mas.md`, `mas.creating`: do not contradict it |
| **C2** | `02-load.md` | `2-load.md` | 8 | 10 | 2,110 | ENGINEERING.md 4.2 and 5; `src/content/books/python/04-int.md` as the model |
| **C3** | `03-clean.md` | `3-clean.md` | 10 | 13 | 2,800 | chapter 2, entries 2.1 and 2.5 |
| **C4** | `04-match.md` | `4-match.md` | 8 | 12 | 2,270 | chapter 3, entry 3.9; `cells/3-clean.md`, `raw-to-clean` |
| **C5** | `05-checks.md` | `5-checks.md` | 8 | 12 | 2,230 | chapter 4, entries 4.1, 4.3, 4.6 |
| **C6** | `06-quality.md` | `6-quality.md` | 8 | 12 | 2,340 | chapter 5, entry 5.1 |
| **C7** | `07-may.md` | `7-may.md` | 8 | 7 | 1,410 | all of section 4; section 5.1; ENGINEERING.md 11; `tests/fixtures/book/books/data/07-may.md` as the model of a step; all cells files |

**Every writer reads**, in this order: `CLAUDE.md`; sections 1 to 3, 6, 8 and 10 of this file and the own chapter in section 4 or 5; the own cells file, whole; FACTS.md, the section of the same number and section 7; `docs/v5/LEARNING.md` 7 (voice); `docs/v5/READER.md` 5 (grammar) and ENGINEERING.md 3.2 and 4.3 (what is new); one finished chapter as a model, `src/content/books/sql/04-int.md`. The titles and goals of all other chapters in section 4 are enough to avoid telling something twice.

**Done means**, for each chapter:

1. every section has its goal, body, widgets, tasks and checkpoint as planned, with a line that starts "You can now"; a section stays within 20 % of its word target and the chapter within 10 %;
2. every snippet is the one from the cells file, letter for letter. A change goes into the cells file first, and `check.py` says `OK` again;
3. every wrong answer has its reply, and every task has a hint that does not hold the key. In chapter 7 each task is a step instead: its checks, known mistakes and hints are those of 5.1, each step has a `reject` that nobody described, and `node tests/reader.mjs PROJECT` is green;
4. all glossary terms of the chapter have an entry with an example, and each is linked at its first use;
5. `python build.py`, `python tests/book_gate.py --book data` and the leak test pass for the chapter;
6. each Snowflake paragraph matches the table of section 6 and is marked for the expert;
7. a fresh reader who did not write it has done all tasks from the text alone, and a second one has checked every claim against FACTS.md. What they find is fixed in the same job.

If only a few jobs may run at once: C1 and C3 first, since most readers start there and other chapters refer to them, then C4, C2, C5, C6, C7.

### 12.4 The whole

| Job | After | Does | Done means |
|---|---|---|---|
| **F1** One book | C1 to C7 | reads all of it in order; mends links, repeated explanations, the same joke twice; `common_words`; total words | the full suite is green; the `COURSE` walk in Chromium and Firefox does every task; a person who knows no SQL finishes chapter 1 |
| **F2** Snowflake | C1 to C7 | an expert checks each paragraph against the current documentation | each one confirmed, changed or removed; "to check" is gone from section 6 |
| **F3** Release | F1, F2 | `"final": true`; README, CHANGELOG, `docs/ARCHITECTURE.md`, `COMMANDS.md`, `PRODUCT.md`, `READER.md`; moves the proof that the clean tables come out of the raw files (`steps()` of `check.py`) into `tests/book_gate.py` and removes `docs/data/world/`, since the book and its gate then hold the rest | the course opens from the home screen, the palette and `book data`; share codes, core questions and `STATE_VERSION` are unchanged; offline works after one visit |
