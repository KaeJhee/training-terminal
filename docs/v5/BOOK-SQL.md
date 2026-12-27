# The SQL book

This file holds only what differs from [BOOK-CPP.md](BOOK-CPP.md). Voice, section shape, leak rules, glossary schema, reviews and hand-back (B10-B17, B20-B36, B51-B52, B60-B64) are the same rules here. Read `cpp` as `sql` in file names and commands. One release holds all seven books, so nothing below is for later.

## 1. What is different

| id | Difference | Instead of |
|---|---|---|
| SB1 | Prose target 13,000 words, a chapter 10% and a section 20% either way (B2, B10). | 14,000 to 20,000 |
| SB2 | **A cell runs.** The button says RUN and the answer is real. The welcome page says so in one sentence. A cell compares rows (section 7). No sentence may say "recorded from a compiler". | cells that are read, with recorded output |
| SB3 | Every cell starts from fresh tables. A reader who deletes all finds gets them back at the next RUN. `mas.changing` says so, and it is why the reader may break things. | nothing to break |
| SB4 | The diagram is the table: rows fade, find a partner, walk to a pile. Boxes and arrows only where a table cannot show it. | boxes, arrows, stacks |
| SB5 | The engine is SQLite. Where PostgreSQL does it differently, one sentence says so, at the place in section 5. Never "in every database" unless it is standard SQL. | common compilers |
| SB6 | Chapters 1 and 2 use one table at a time. `NULL` is on the screen from `beg.star` on (the suitcase has no colour, the parrot no worth). Until `ama.null` a section names it only as `[[null]]`, in one sentence, or picks rows without it. | |
| SB7 | Dates are text from the first page (`'2026-03-04'`). Why they sort is told in `ama.functions`. | |
| SB8 | Code is at most 60 characters wide, better 37 (a phone). Keywords in capitals, names in small letters, one clause a line, a semicolon at the end. | |

## 2. Table of contents

How to read the tables: BOOK-CPP.md section 3. *Concepts* have their one home there. *Questions* come after everything they need, checked in section order and not only by tier. In the checkpoint, the right answer stands in brackets.

57 sections (51 and 6 recaps), 114 concepts (76 there today and 38 new), 85 glossary entries, 12,850 words in sections and recaps + 150 on the welcome page = **13,000**. Planned widgets: 44 scenes, 6 anatomies, 48 predicts, 29 spots and at least 49 cells to run, and a checkpoint in every section but the recaps.

The welcome page (150 words): what a database is for, the office of section 6, the promise that nothing can break, and the RUN button.

### Chapter 1: Absolute Beginner (`beg`, 2,050 words)

From a grid on paper to a query with one test, and a calm look at the first error.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 1.1 | `beg.tables`<br>What a table is | Say what a row, a column and a table are, and find one fact in a grid. | table, row, column | 250 | scene `one-find` (4 steps, `table` with four finds): the whole grid, one row lit, one column lit, the place where they meet; cell: press RUN on `SELECT * FROM stations;` and read the grid; predict: how many platforms Pell Bridge has (2), read from the grid | none | choose: what one row of `finds` tells you (all about one thing that was found); choose: which column says what colour it is (`colour`); choose: does the line of names at the top count as a row? (no) |
| 1.2 | `beg.asking`<br>Asking a question | Read a query aloud as a wish, and write one that asks for a single column. | query, select, from, semicolon, keywords, declarative | 270 | anatomy: `SELECT thing FROM finds;` in four pieces; cell: the names of all stations; spot: the query that lost its `FROM` | none | choose: what a query tells the computer (what you want to see, not how to fetch it); fill: the word between the column and the table (`FROM`); choose: does `select thing from finds;` work too? (yes, capitals are for the reader) |
| 1.3 | `beg.star`<br>Everything, please | Ask for every column, and find out which tables and columns there are. | star, schema | 210 | scene `three-grids` (4 steps): the tables of the office with their column names, `stations` first, `finds` last; predict: how many columns `SELECT * FROM finds;` shows (6); cell: everything in `claims`. The word NULL is on the screen here for the first time: one sentence and a link to `ama.null` | none | choose: what the star stands for (every column); predict: the number of rows of `SELECT * FROM stations;` (5); spot: the star without `FROM` |
| 1.4 | `beg.where`<br>Keeping some rows | Keep the rows that pass a test on a number. | where, equals | 280 | scene `sieve` (3 steps, `table` with `where station_id = 3` and the live number): rows that fail fade and leave, "3 of 12 rows stay"; predict: what `WHERE station_id = 4` keeps (false teeth); cell: the things found at station 2 | none | predict: `SELECT thing FROM finds WHERE id = 5;` (parrot); choose: what happens to the rows that fail (they stay in the table and are not in the answer); fill: the word in front of the test (`WHERE`) |
| 1.5 | `beg.values`<br>Words and numbers | Know which values need quotes, and that text must match letter for letter. | string-literal, number, column-type | 250 | predict: how many rows `WHERE thing = 'umbrella'` keeps (3, not 4: Wilf wrote one with a capital); spot: `colour = red` without quotes, with the real message; cell: what came in on `'2026-03-04'` | none | choose: which value needs quotes, `40` or `Mirrow`; predict: how many rows `colour = 'Red'` keeps (none); spot: the closing quote that is missing |
| 1.6 | `beg.clause-order`<br>Everything in its place | Put the parts in the order SQL wants, over several lines, with a note for people. | clause-order, sql-comment | 210 | anatomy: a four-line query with a comment, line by line; spot: `WHERE` in front of `FROM`; predict: `WHERE colour = 'blue' -- or red` (left glove: the rest of the line is a note) | none | choose: the order of the three parts; spot: the part in the wrong place; choose: what SQL does with a line that starts with `--` (it skips it) |
| 1.7 | `beg.errors`<br>When SQL says no | Read a message from SQLite, look in the right place, and tell an error from an empty answer. | error-message, empty-answer | 260 | three spots with the real messages: `no such table: stashuns`, `near "finds": syntax error` after a misspelt `FROM`, `unrecognized token` for a quote that never closes; cell: repair a query with a misspelt column | none | choose: what `no such column: nme` asks you to check (the spelling of the name); choose: where to look when a message says `near "finds"` (at that word, and just before it); choose: what no rows and no message means (nothing passed the test) |
| 1.8 | `beg.tasks`<br>Reading a task | Turn a task in plain words into a query, one phrase at a time. | task-words | 230 | scene `task-to-query` (4 steps, `expr`): the table, the columns, the test, the finished query light up in the sentence; predict: which of three queries fits a task; cell: the stations with one platform, all columns; cell: the things of one colour, one column | `sql_intro_01`, `sql_intro_02`, `sql_intro_05`, `sql_intro_06`, `sql_intro_09` | choose: what "show all columns" becomes (the star); choose: which phrase of a task becomes the test; fill: the value of the test, from a task about Mirrow |
| 1.9 | `beg.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `sql_beg_*` items and the exam | none |

### Chapter 2: Introductory (`intro`, 1,580 words)

Choose, sort, compare, count, and work out a column that is in no table.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 2.1 | `intro.columns`<br>Choosing your columns | Name the columns you want, in the order you want. | column-list | 230 | predict: which column stands first in `SELECT platforms, name FROM stations;`; spot: a comma right before `FROM`; spot (`because: wrong result`): no comma in `SELECT thing colour`, which gives one column with the wrong name; cell: who claimed something from clerk 1, and when | `sql_intro_03` | predict: the first row of `SELECT colour, thing FROM finds WHERE id = 9;` (red, garden gnome); spot: the comma too many; choose: what decides the order of the columns (the list after `SELECT`) |
| 2.2 | `intro.sorting`<br>Putting rows in order | Put the answer in order, both ways, and settle ties with a second column. | order-by, ascending, descending, row-order, sort-tie | 290 | scene `queue` (4 steps, `table`): the finds of station 2 as stored, then by worth going down, then two equal days settled by a second column; predict: the first station by name (Crab End); spot: `ORDER BY` in front of `WHERE`; cell: the stations, most platforms first, ties by name | `sql_intro_08` | choose: in which order rows come without `ORDER BY` (none is promised); predict: the last of `SELECT name FROM stations ORDER BY name;` (Tolling Halt); choose: which way `DESC` goes (down, from the highest) |
| 2.3 | `intro.comparing`<br>More, less, and not the same | Ask for more, less, at least, at most and not the same. | comparison, not-equal | 230 | scene `edge` (3 steps, `table` with `where worth >= 9` and the live number): 9 stays with `>=`; predict: does 9 pass `worth > 9`? (no); cell: every station but Mirrow | none | choose: the sign for "at least 15" (`>=`); predict: `SELECT name FROM stations WHERE platforms < 2;` (Crab End, Tolling Halt); choose: what `<>` asks (are they different?) |
| 2.4 | `intro.distinct`<br>Each value once | List each different value once, and know that the whole row counts. | distinct | 200 | scene `stamp-once` (4 steps, `table`): a repeated row leaves; predict: how many names `SELECT DISTINCT claimant FROM claims;` shows (5 of 8); spot: `DISTINCT` written twice; cell: the different numbers of platforms | `sql_intro_07` | choose: what `DISTINCT` looks at when there are two columns (both together); predict: the number of rows for the things of station 1 with their colour (4 of 5); spot: the second `DISTINCT` |
| 2.5 | `intro.counting`<br>How many? | Count rows, and say why the test comes before the count. | count-star, evaluation-order | 260 | scene `clicker` (4 steps, `table` and `box`): the test drops rows, then the rest are counted; predict: the count when no row passes (one row that says 0); cell: how many claims clerk 2 took | `sql_intro_04`, `sql_intro_10` | predict: `SELECT COUNT(*) FROM stations WHERE platforms = 2;` (2); choose: which happens first, the test or the count (the test); choose: how many rows the answer has (one) |
| 2.6 | `intro.calculating`<br>A column that is not there | Work out a new column, name it, and avoid the lost half. | arithmetic-operator, integer-division, column-alias | 280 | scene `machine` (3 steps, `expr`): 15 / 2 for the gnome gives 7, 15 / 2.0 gives 7.5; cell (vary): the worth plus a storage fee; spot (`because: wrong result`): the half that disappears | none | predict: `worth / 2` for a worth of 7 (3); choose: what `AS half` changes (the name in the answer, nothing in the table); choose: how to keep the part after the point (divide by `2.0`) |
| 2.7 | `intro.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `sql_intro_*` questions | none |

### Chapter 3: Amateur (`ama`, 2,130 words)

Several tests at once, text patterns, the empty place, and one number from many rows.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 3.1 | `ama.and-or`<br>Two tests at once | Join tests with AND, OR and NOT, and put brackets where you mean them. | and-condition, or-condition, logic-order | 280 | scene `two-gates` (5 steps, `table`): the same rows with and without brackets; predict: what is left without them (4 rows, with 2 black umbrellas nobody asked for); spot (`because: wrong result`): `colour = 'red' OR 'blue'`; cell: the black umbrellas | none | choose: which is worked out first, `AND` or `OR` (`AND`); predict: the rows for `colour = 'red' AND station_id = 3` (right glove, Umbrella); spot: the second half of an `OR` that is not a test |
| 3.2 | `ama.ranges`<br>From here to there, and lists | Test for a range with both ends, and for a list. | between, in-list | 220 | scene `fence` (3 steps, `table`): 6 and 15 stay with `BETWEEN 6 AND 15`; predict: `BETWEEN 9 AND 2` (no rows, no error); cell: the things that are blue or white, with `IN` | `sql_am_01`, `sql_am_02` | choose: do the two ends belong to the range? (yes, both); predict: the things found from the 4th to the 5th of March (parrot, right glove, false teeth); fill: the word before the list (`IN`) |
| 3.3 | `ama.patterns`<br>Searching inside text | Find text that starts, ends or goes on in a certain way. | like-pattern, not-like, case-folding | 260 | anatomy: the pattern `'M_ %'` against Mr Finch, `%` and `_` in turn; predict: `claimant LIKE 'M%'` (Mr Finch three times and Mrs Quince); predict: does `LIKE 'umbrella'` find Wilf's capital? (yes, 4 rows); cell: the claimants with M who are not a Mr | `sql_am_03`, `sql_am_06`, `sql_am_08` | choose: what `%` stands for (any text, also none); choose: which finds the capital in SQLite, `=` or `LIKE` (`LIKE`); predict: the colours of `thing LIKE '%glove'` (red, red, blue) |
| 3.4 | `ama.null`<br>Nobody knows | Say what NULL means, find it, and see which rows it hides. | null, is-null, unknown-value | 300 | scene `three-answers` (4 steps, `fork` and `table`): a test on the parrot comes out neither yes nor no, and the row leaves; predict: how many of 12 rows `colour <> 'red'` keeps (7: the suitcase is missing); spot (`because: wrong result`): `worth = NULL`; cell: the claims without a fee | `sql_am_07` | choose: what NULL says (nobody knows, or nobody wrote it down); choose: how to ask for it (`IS NULL`); predict: the number of rows for `worth = NULL` (none) |
| 3.5 | `ama.functions`<br>Small tools for one value | Change one value at a time: capitals, length, joined text, dates that sort. | scalar-function, concatenation, iso-date | 250 | scene `row-by-row` (3 steps): each station name goes through `UPPER` alone; predict: `colour \|\| ' ' \|\| thing` for the suitcase (NULL); cell: a label such as `red garden gnome`; cell: what came in after 6 March | none | choose: how many rows come out when five go into `LENGTH(name)` (five); choose: which way of writing a date sorts by time (`2026-03-08`); fill: the sign that joins two texts (`\|\|`) |
| 3.6 | `ama.aggregates`<br>One number from many rows | Turn a whole column into its sum, average, lowest or highest. | aggregate | 250 | scene `press` (4 steps, `table` and `box`): eight fees become one number, and the three empty ones are stepped over; predict: the average fee (5.2: 26 shared by 5, not by 8); predict: the sum when no row passes (NULL, not 0); cell: what clerk 1 took in fees | `sql_am_05`, `sql_am_09`, `sql_int_02` | predict: `SELECT MAX(worth) FROM finds;` (240); choose: what `AVG` does with an empty place (leaves it out of the sum and of the number it divides by); choose: how many rows an aggregate gives without groups (one) |
| 3.7 | `ama.limit`<br>The top few | Show the first few rows of a sorted answer. | limit | 210 | predict: `ORDER BY worth LIMIT 1` (the parrot: NULL comes first in SQLite); spot: `LIMIT` in front of `ORDER BY`; cell: the two finds after the first two, with `OFFSET`; scene `scissors` (3 steps, `table`): sort first, cut after | `sql_am_04` | choose: which comes first, sorting or cutting (sorting); choose: what `LIMIT` without `ORDER BY` gives (some rows, which ones is not promised); predict: the last thing in a sorted answer cut after 2 |
| 3.8 | `ama.case`<br>A label that depends | Give each row a label that depends on its values. | case-when, truth-value | 270 | scene `three-doors` (4 steps, `fork`): the first door that says yes wins; predict: a low test in front of a high one, so nothing reaches the second; spot: the missing `END`; cell: `busy` or `quiet` for a station, by platforms | `sql_am_10` | choose: which `WHEN` counts when two fit (the first); choose: what you get with no `ELSE` and no match (NULL); predict: `worth > 30` as a column, for the tuba (1) |
| 3.9 | `ama.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `sql_am_*` questions | none |

### Chapter 4: Intermediate (`int`, 2,000 words)

Facts that live in different tables, put side by side and then into piles.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 4.1 | `int.keys`<br>Tables that point at each other | Follow a number in one table to the row it names in another. | primary-key, foreign-key, qualified-name | 280 | scene `arrow` (4 steps, two `table` parts): the 2 on the gnome's row leads to Pell Bridge; cell: the name of station 4; predict: which clerk took the claim of Ada Lund (Odile Plum), by hand from two grids | none | choose: why the office does not write the station's name on every row (it would have to be corrected in many places); choose: what a primary key promises (no two rows share it); predict: the station of the parrot, from two small grids (Mirrow) |
| 4.2 | `int.join`<br>Two tables side by side | Put two tables side by side, on the column that connects them. | join, row-fan-out | 310 | scene `pairing` (6 steps, two `table` parts with `match`): a line from each claim to its find, the parrot gets two, the gnome gets none; predict: how many rows the parrot has in the answer (2); spot (`because: wrong result`): `ON claims.id = finds.id`; cell: things found at stations with one platform | `sql_int_01` | choose: what `ON` says (which rows belong together); predict: the rows for a find with two claims (2); choose: what happens to a find without a claim in a plain `JOIN` (it is not in the answer) |
| 4.3 | `int.three-tables`<br>Three tables, short names | Go from table to table in one query, with short names. | join-chain, table-alias | 240 | scene `chain` (5 steps, three `table` parts): claim to find, claim to clerk; anatomy: `FROM claims c` and `c.find_id`; cell: which things from Mirrow have been claimed; spot: the full name used after an alias was given | `sql_int_09` | choose: how many `JOIN`s connect three tables (two); fill: the short name in front of a column; choose: where the alias is made (after the table's name) |
| 4.4 | `int.groups`<br>Rows in piles | Get one row for each pile instead of one for the whole table. | group-by, bare-column | 310 | scene `piles` (5 steps, `table` with `group by station_id`): rows walk to their pile, each pile gives one row; predict: how many piles `GROUP BY colour` makes (7: the suitcase without a colour is one); spot (`because: wrong result`): `thing` beside a count; cell: how often each person came | `sql_int_03`, `sql_int_04` | choose: how many rows the answer has (one for each pile); predict: the count for `red` (4); choose: which column may stand beside `COUNT(*)` (the one you group by) |
| 4.5 | `int.having`<br>Tests for whole piles | Test the piles, after the rows have been tested. | having | 240 | scene `two-sieves` (5 steps, `table`): `WHERE` drops rows, then piles, then `HAVING` drops piles; spot: `WHERE COUNT(*) > 1` with the real message; predict: which stations have more than 50 crowns of finds (Pell Bridge); cell: clerks with fewer than two claims | `sql_int_10`, `sql_exp_02` | choose: what `HAVING` tests (a pile); choose: where `worth > 5` for single rows belongs (`WHERE`); predict: who came more than twice (Mr Finch) |
| 4.6 | `int.left-join`<br>Rows without a partner | Keep the rows without a partner, count them right, and find them. | left-join, count-column, unmatched-rows | 310 | scene `empty-chair` (5 steps, two `table` parts with `match`): Tolling Halt stays with an empty right side; predict: `COUNT(*)` and `COUNT(f.id)` for Tolling Halt (1 and 0); spot (`because: wrong result`): the test on the right table in `WHERE`; cell: stations where nothing was ever found | `sql_int_05`, `sql_int_06` | choose: what stands in the right half of a row without a partner (NULL); choose: which count gives 0 there (`COUNT(f.id)`); spot: the `WHERE` that turns the join back into a plain one |
| 4.7 | `int.rounding`<br>Tidy numbers, sorted piles | Round a result, sort piles by their sum, and see all parts of a query in the order they work. | round, order-by-aggregate | 220 | scene `assembly-line` (6 steps, `tile`): FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, each with what it hands on; predict: the first pile when sorted by sum (Pell Bridge, 295); cell: the average fee of each clerk, one decimal | `sql_int_07`, `sql_int_08`, `sql_mas_10` | predict: 5.25 rounded to one decimal (5.3); choose: what the 1 in `ROUND(x, 1)` means (one digit after the point); choose: which works first, `HAVING` or `ORDER BY` (`HAVING`) |
| 4.8 | `int.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `sql_int_*` questions | none |

### Chapter 5: Experienced (`exp`, 2,330 words)

A query inside a query, and a column that can see the other rows.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 5.1 | `exp.subqueries`<br>A query inside a query | Use the answer of one query as a value in another. | subquery, scalar-subquery | 250 | scene `inner-first` (4 steps, `expr`): the brackets become 33.36, then the rows are tested; predict: the finds from the latest day (Umbrella); spot (`because: wrong result`): `=` with an inner query of several rows, where SQLite quietly takes one; cell: finds worth less than the average | none | choose: which query is answered first here (the inner one); predict: the things worth as much as the dearest one (tuba); choose: how many values the brackets may give after `=` (one) |
| 5.2 | `exp.derived-tables`<br>Asking the answer | Ask a question about the answer of another query. | derived-table | 210 | scene `answer-as-table` (4 steps, `table`): the counts per station become a small table, then one number; cell: the average number of claims a clerk takes (2); spot: `MAX(COUNT(*))` in one go | `sql_exp_03` | choose: where the inner query stands (after `FROM`); predict: the highest of the counts 5, 3, 3, 1 (5); choose: why a plain `MAX(COUNT(*))` is refused (one step cannot do both) |
| 5.3 | `exp.exists`<br>Is there any? | Ask for each row whether a partner exists, and avoid the trap in NOT IN. | exists, correlated-subquery, not-in-null | 280 | scene `knock` (5 steps, two `table` parts): each find knocks on claims, a yes ends the search; predict: how many rows `NOT IN` gives with a NULL in its list (none; `NOT EXISTS` gives 6); cell: the clerks who once took a fee above 5 | `sql_exp_10` | choose: what `EXISTS` looks at (whether there is a row, not what is in it); choose: what ties the inner query to the outer row (the test on the outer row's id); choose: why `NOT IN` found nothing (its list held a NULL) |
| 5.4 | `exp.coalesce`<br>A spare for nothing | Show something else where nothing is known. | coalesce | 170 | predict: the average fee with and without the spare 0 (3.25 and 5.2); cell: the worth of each find of station 1, with 0 for the parrot; spot (`because: wrong result`): `COALESCE` around the whole sum instead of each value | `sql_exp_07` | choose: what `COALESCE(a, b)` gives when `a` is 7 (7); predict: `COALESCE(NULL, NULL, 'shelf')` beside a column (shelf); choose: does it change the table? (no) |
| 5.5 | `exp.conditional-counting`<br>Counting with CASE | Count several kinds in one pass over the piles. | sum-case, filter-clause | 200 | scene `ones-and-zeros` (4 steps, `table`): each row becomes 1 or 0, then the column is added up; predict: red finds at Fennel Road (2); cell: the same count with `FILTER` | `sql_exp_09` | choose: what the `ELSE 0` is for (a row that does not count adds nothing); predict: the sum of 1, 0, 1, 1 (3); choose: why not `WHERE` (it would drop the rows for the other counts too) |
| 5.6 | `exp.union`<br>Two answers, one list | Put two answers under each other, or compare them. | union, union-all, except-intersect | 230 | scene `stack-of-answers` (4 steps, `table`): two lists, joined, repeats leave; predict: the number of rows of `UNION ALL` and `UNION` for the colours of two stations (8 and 4); spot: two halves with a different number of columns; cell: finds that are in no claim, with `EXCEPT` | `sql_exp_08` | choose: which keeps repeats (`UNION ALL`); choose: what both halves must share (the number of columns); choose: does `UNION` sort? (it promises no order) |
| 5.7 | `exp.windows`<br>A column that looks around | Add a column that looks at other rows and keep every row. | window-function, window-order, lag-lead | 270 | scene `glance-up` (5 steps, `table`): each row looks at the one before it; predict: the first value of `LAG` (NULL); spot: a window function in `WHERE`, with the real message; cell: the next find instead of the last, with `LEAD` | none | choose: how many rows remain (all of them); choose: what the `ORDER BY` inside `OVER` is for (what counts as before); choose: where a window function may stand (after `SELECT` or in `ORDER BY`) |
| 5.8 | `exp.ranking`<br>First, second, second, fourth | Number rows, with and without shared places. | rank, dense-rank, row-number | 220 | scene `podium` (5 steps, `table`): two finds of the same worth, and the three ways to number them; predict: `RANK` after two firsts (3); predict: `DENSE_RANK` after two firsts (2); cell: a rank by worth, dearest first | `sql_exp_04` | choose: which one leaves a gap (`RANK`); choose: which one gives equal rows different numbers (`ROW_NUMBER`); predict: the ranks for 9, 9, 6 going down (1, 1, 3) |
| 5.9 | `exp.partitions`<br>A fresh start for each group | Start the count again for each group, and keep the top of each. | partition-by, top-per-group | 230 | scene `lanes` (5 steps, `table`): one numbering for each station; spot: a test on the number in the same query's `WHERE`; predict: `COUNT(*) OVER (PARTITION BY station_id)` for Fennel Road (3 on each of 3 rows); cell: the latest find of each station | `sql_exp_06` | choose: how `PARTITION BY` differs from `GROUP BY` (every row stays); predict: the numbers for two groups of two rows (1, 2, 1, 2); choose: how to keep only the first of each (test the number in an outer query) |
| 5.10 | `exp.ranking-groups`<br>Ranking the piles | Rank piles by what they add up to. | window-over-groups | 180 | scene `piles-then-places` (4 steps, `table`): group first, number after; predict: the steps for counts 5, 3, 3, 1 with `DENSE_RANK` (1, 2, 2, 3); cell: people by their first visit | `sql_exp_01`, `sql_exp_05` | choose: which works first, `GROUP BY` or the window (`GROUP BY`); choose: what one row is by then (a pile); predict: the ranks for sums 9, 4, 4 (1, 2, 2) |
| 5.11 | `exp.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `sql_exp_*` questions | none |

### Chapter 6: Master (`mas`, 2,760 words)

Queries built from named steps, rows that lead to rows, and at last the ways to change what is stored.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 6.1 | `mas.cte`<br>Steps with a name | Give a step a name and read a long query from top to bottom. | cte, chained-ctes | 250 | scene `named-steps` (4 steps, `table`): the step `busy` filled, then used; anatomy: `WITH name AS ( ... )`; cell: the same with a second step that reads the first; spot: the second `WITH` | `sql_mas_01` | choose: how long a named step lives (for this one statement); fill: the word that starts it (`WITH`); choose: is it always faster than a subquery? (no, it is for the reader) |
| 6.2 | `mas.cross-join`<br>Everybody meets everybody | Pair every row with every row, on purpose. | cross-join | 190 | scene `handshakes` (4 steps, two `table` parts): 2 stations and 4 clerks make 8 rows; predict: the rows for 5 stations and 4 clerks (20); spot (`because: wrong result`): the join that lost its `ON` | `sql_mas_02` | predict: the rows for 3 and 4 (12); choose: when it is useful with one single row on one side (that row then stands beside every other); choose: what a `JOIN` without `ON` does in SQLite (pairs everything) |
| 6.3 | `mas.self-join`<br>One table, twice | Use one table in two roles. | self-join, unique-pairs | 240 | scene `two-copies` (5 steps, two `table` parts): left gloves here, right gloves there, one red pair; predict: the pairs when only `l.thing = r.thing` is asked for the two left gloves (4: each also meets itself); cell: the clerks whose boss is Odile Plum | `sql_mas_03` | choose: why both copies need a short name (or no one knows which is meant); choose: what `l.id < r.id` prevents (a row with itself, and each pair twice); predict: the boss of Wilf Oakes, from the grid (Bram Tully) |
| 6.4 | `mas.row-subqueries`<br>A small question for each row | Fetch one value for each row with a small query after SELECT. | subquery-column | 190 | scene `errand` (4 steps, two `table` parts): for each station a trip to finds; predict: the value for Tolling Halt (NULL); cell: what each clerk took in fees | `sql_mas_06` | choose: how often the inner query is asked (once for each outer row, as far as the meaning goes); choose: what it gives when it finds no row (NULL); choose: why no station is lost (nothing was joined) |
| 6.5 | `mas.running`<br>Adding up as you go | Add up as you go, and decide what happens on equal days. | running-total, window-frame | 230 | scene `cash-box` (6 steps, `table`): the box grows row by row, the empty fees change nothing; predict: the first of two rows of the same day without `ROWS` (it already holds both: 2, then 2); cell: a running count of finds | `sql_mas_04` | predict: the running sum of 1, 3, 1 (1, 4, 5); choose: what `ROWS` changes (equal rows no longer count together); choose: what the last row holds (the whole sum) |
| 6.6 | `mas.whole-window`<br>Each row and the whole | Compare each row with all of them, and cut rows into equal parts. | empty-window, ntile | 210 | scene `one-big-window` (4 steps, `table`): `OVER ()` puts the same number on every row; predict: the group sizes of `NTILE(3)` for 7 rows (3, 2, 2); cell: each find of station 3 beside the total (20) | `sql_mas_05`, `sql_mas_09` | choose: what empty brackets after `OVER` mean (all rows of the answer); predict: `NTILE(2)` for three rows (1, 1, 2); choose: which groups get the extra rows (the first ones) |
| 6.7 | `mas.pivot`<br>Rows into columns | Turn values that stand under each other into columns side by side. | pivot | 190 | scene `turn-the-table` (5 steps, `table`): gloves and umbrellas move from rows to columns; predict: the row of Mirrow (2 and 2); cell: red and green finds in one row (4 and 2) | `sql_mas_08` | choose: what decides the number of columns (you, by writing each one); choose: what happens to a kind you did not write (it is not shown); predict: a count of 1 and 0 values |
| 6.8 | `mas.recursive`<br>A query that feeds itself | Let a query use its own last rows, and make sure it stops. | recursive-cte, stop-condition, hierarchy | 270 | scene `countdown` (6 steps, `table`): 10, 7, 4, 1; anatomy: the start, `UNION ALL`, the step, the stop; predict: `n * 2` while `n < 20`, from 2 (2, 4, 8, 16, 32); scene `whose-boss` (4 steps): level by level from Odile Plum | `sql_mas_07` | choose: which row starts it (the query before `UNION ALL`); choose: what happens without the stop (it does not end by itself; this page stops it after 4 seconds); predict: the depth of Wilf Oakes (2) |
| 6.9 | `mas.changing`<br>Changing what is stored | Make a table, fill it, change it, empty it, and keep a way back. | create-table, insert, update, delete, transaction | 260 | scene `four-changes` (5 steps, `table`): a row comes, changes, goes; spot (`because: danger`): `UPDATE` without `WHERE`; predict: the highest worth after `BEGIN`, a bad `UPDATE` and `ROLLBACK` (240); cell: remove the finds worth less than 3 and count the rest (10) | none | choose: what `DELETE FROM finds;` removes (every row; the table stays); choose: the habit before a `DELETE` (run a `SELECT` with the same `WHERE`); choose: what `ROLLBACK` does (takes back all since `BEGIN`) |
| 6.10 | `mas.upsert`<br>Rules at the door | Let the table refuse bad rows, and add or change in one go. | constraint, upsert, returning | 210 | spot: a row without its platforms, with the real message; predict: the tally of gloves after the second insert (2); cell: Mirrow gets 9 platforms, whether it exists or not | none | choose: who checks a `NOT NULL` rule (the table, on every insert and update); choose: what `excluded.n` is (the value of the row that was refused); choose: what `RETURNING` shows (the rows that were touched) |
| 6.11 | `mas.json`<br>Labels inside one box | Store a small list in one place, build one and read one. | json-value | 200 | scene `box-in-a-box` (3 steps, `row`): three numbers of claims become one list; predict: `->>` and `->` on the same label (tuba, and "tuba" with its quotes); cell: a label for the tuba with `JSON_OBJECT` | none | choose: how SQLite keeps it (as text); choose: what `->>` gives for a label that is not there (NULL); choose: when a table is better (when you want to search or join on the parts) |
| 6.12 | `mas.indexes`<br>How the answer is found | Read whether SQLite walks through a table or looks things up. | index, query-plan | 200 | scene `card-index` (5 steps, `row`): walking past 12 rows, then a sorted list that leads to one; predict: the word in the plan before and after the index (SCAN, SEARCH); spot (`because: warning`): the function around the column, which makes it scan again | none | choose: what an index costs (room, and work on every change); choose: does it change the answer? (no, only the way there); choose: which word means the whole table is read (`SCAN`) |
| 6.13 | `mas.recap`<br>Recap | Recall the chapter on one screen, and say goodbye to the office. | none new | 120 | none | the ten `sql_mas_*` questions | none |

## 3. Every question has a home

Checked by script against `assumes` of `concepts.json`: 50 questions, each once, 0 concepts missing, 0 taught later than the section a question is tried after. `sql_int_02` and `sql_mas_10` are ready before their tier ends or starts; `sql_exp_02` too. They may stand there as "where this leads" (BOOK-CPP.md 3) and come back in their own recap. The script compares lists; K5 of LEARNING.md reads the keys for concepts nobody listed.

| Question | Tried after | Concepts and their homes |
|---|---|---|
| `sql_intro_01` | `beg.tasks` | task-words (`beg.tasks`); star (`beg.star`); select, from (`beg.asking`); table, column (`beg.tables`) |
| `sql_intro_02` | `beg.tasks` | task-words (`beg.tasks`); clause-order (`beg.clause-order`); string-literal (`beg.values`); where, equals (`beg.where`); star, schema (`beg.star`); from (`beg.asking`) |
| `sql_intro_05` | `beg.tasks` | task-words (`beg.tasks`); clause-order (`beg.clause-order`); string-literal (`beg.values`); where, equals (`beg.where`); star (`beg.star`); from (`beg.asking`) |
| `sql_intro_06` | `beg.tasks` | task-words (`beg.tasks`); clause-order (`beg.clause-order`); string-literal (`beg.values`); where, equals (`beg.where`); star (`beg.star`); from (`beg.asking`) |
| `sql_intro_09` | `beg.tasks` | task-words (`beg.tasks`); clause-order (`beg.clause-order`); number (`beg.values`); where, equals (`beg.where`); star (`beg.star`); from (`beg.asking`) |
| `sql_intro_03` | `intro.columns` | column-list (`intro.columns`); task-words (`beg.tasks`); select, from (`beg.asking`); column (`beg.tables`) |
| `sql_intro_08` | `intro.sorting` | order-by, ascending (`intro.sorting`); task-words (`beg.tasks`); clause-order (`beg.clause-order`); star (`beg.star`); from (`beg.asking`) |
| `sql_intro_07` | `intro.distinct` | distinct (`intro.distinct`); task-words (`beg.tasks`); schema (`beg.star`); select, from (`beg.asking`); column (`beg.tables`) |
| `sql_intro_04` | `intro.counting` | count-star (`intro.counting`); task-words (`beg.tasks`); schema (`beg.star`); select, from (`beg.asking`) |
| `sql_intro_10` | `intro.counting` | count-star, evaluation-order (`intro.counting`); task-words (`beg.tasks`); string-literal (`beg.values`); where, equals (`beg.where`); select, from (`beg.asking`) |
| `sql_am_01` | `ama.ranges` | between (`ama.ranges`); and-condition (`ama.and-or`); task-words (`beg.tasks`); string-literal (`beg.values`); where, equals (`beg.where`); star, schema (`beg.star`) |
| `sql_am_02` | `ama.ranges` | in-list (`ama.ranges`); task-words (`beg.tasks`); string-literal (`beg.values`); where (`beg.where`); star (`beg.star`) |
| `sql_am_03` | `ama.patterns` | like-pattern (`ama.patterns`); task-words (`beg.tasks`); string-literal (`beg.values`); where (`beg.where`); star (`beg.star`) |
| `sql_am_06` | `ama.patterns` | like-pattern, not-like (`ama.patterns`); task-words (`beg.tasks`); string-literal (`beg.values`); where (`beg.where`); star (`beg.star`) |
| `sql_am_08` | `ama.patterns` | like-pattern, case-folding (`ama.patterns`); task-words (`beg.tasks`); string-literal (`beg.values`); where (`beg.where`); star (`beg.star`) |
| `sql_am_07` | `ama.null` | null, is-null (`ama.null`); task-words (`beg.tasks`); where (`beg.where`); star, schema (`beg.star`) |
| `sql_am_05` | `ama.aggregates` | aggregate (`ama.aggregates`); task-words (`beg.tasks`); select, from (`beg.asking`) |
| `sql_am_09` | `ama.aggregates` | aggregate (`ama.aggregates`); column-list (`intro.columns`); task-words (`beg.tasks`); select, from (`beg.asking`) |
| `sql_int_02` | `ama.aggregates` | aggregate (`ama.aggregates`); evaluation-order (`intro.counting`); string-literal (`beg.values`); where, equals (`beg.where`); schema (`beg.star`) |
| `sql_am_04` | `ama.limit` | limit (`ama.limit`); order-by, descending (`intro.sorting`); task-words (`beg.tasks`); star (`beg.star`) |
| `sql_am_10` | `ama.case` | case-when (`ama.case`); column-alias (`intro.calculating`); comparison (`intro.comparing`); column-list (`intro.columns`); task-words (`beg.tasks`); string-literal (`beg.values`); from (`beg.asking`) |
| `sql_int_01` | `int.join` | join (`int.join`); foreign-key, qualified-name (`int.keys`); column-list (`intro.columns`); task-words (`beg.tasks`); schema (`beg.star`) |
| `sql_int_09` | `int.three-tables` | join-chain (`int.three-tables`); join (`int.join`); foreign-key, qualified-name (`int.keys`); column-list (`intro.columns`) |
| `sql_int_03` | `int.groups` | group-by (`int.groups`); count-star (`intro.counting`); column-list (`intro.columns`) |
| `sql_int_04` | `int.groups` | group-by (`int.groups`); join (`int.join`); foreign-key, qualified-name (`int.keys`); count-star (`intro.counting`); column-list (`intro.columns`) |
| `sql_int_10` | `int.having` | group-by (`int.groups`); aggregate (`ama.aggregates`); evaluation-order (`intro.counting`); column-list (`intro.columns`); string-literal (`beg.values`); where, equals (`beg.where`) |
| `sql_exp_02` | `int.having` | having (`int.having`); group-by (`int.groups`); aggregate (`ama.aggregates`); column-alias (`intro.calculating`); comparison (`intro.comparing`); column-list (`intro.columns`) |
| `sql_int_05` | `int.left-join` | left-join, count-column (`int.left-join`); group-by (`int.groups`); join (`int.join`); foreign-key, qualified-name (`int.keys`); null (`ama.null`); column-list (`intro.columns`) |
| `sql_int_06` | `int.left-join` | count-column (`int.left-join`); having (`int.having`); group-by (`int.groups`); join (`int.join`); foreign-key, qualified-name (`int.keys`); aggregate (`ama.aggregates`); comparison (`intro.comparing`); column-list (`intro.columns`) |
| `sql_int_07` | `int.rounding` | order-by-aggregate (`int.rounding`); group-by (`int.groups`); aggregate (`ama.aggregates`); order-by, descending (`intro.sorting`); column-list (`intro.columns`) |
| `sql_int_08` | `int.rounding` | round (`int.rounding`); aggregate (`ama.aggregates`); select, from (`beg.asking`) |
| `sql_mas_10` | `int.rounding` | order-by-aggregate (`int.rounding`); group-by (`int.groups`); join-chain (`int.three-tables`); foreign-key, qualified-name (`int.keys`); limit (`ama.limit`); aggregate (`ama.aggregates`); order-by, descending (`intro.sorting`); column-list (`intro.columns`) |
| `sql_exp_03` | `exp.derived-tables` | derived-table (`exp.derived-tables`); subquery, scalar-subquery (`exp.subqueries`); having (`int.having`); group-by (`int.groups`); aggregate (`ama.aggregates`); column-alias (`intro.calculating`); column-list (`intro.columns`); equals (`beg.where`) |
| `sql_exp_10` | `exp.exists` | correlated-subquery, exists (`exp.exists`); subquery (`exp.subqueries`); table-alias (`int.three-tables`); foreign-key, qualified-name (`int.keys`); case-when, truth-value (`ama.case`); and-condition (`ama.and-or`); comparison (`intro.comparing`) |
| `sql_exp_07` | `exp.coalesce` | coalesce (`exp.coalesce`); null (`ama.null`); column-alias (`intro.calculating`); column-list (`intro.columns`); string-literal (`beg.values`) |
| `sql_exp_09` | `exp.conditional-counting` | sum-case (`exp.conditional-counting`); group-by (`int.groups`); case-when (`ama.case`); aggregate (`ama.aggregates`); column-alias (`intro.calculating`); comparison (`intro.comparing`); column-list (`intro.columns`) |
| `sql_exp_08` | `exp.union` | union (`exp.union`); column-alias (`intro.calculating`); select, from (`beg.asking`) |
| `sql_exp_04` | `exp.ranking` | row-number (`exp.ranking`); window-function, window-order (`exp.windows`); column-alias (`intro.calculating`); order-by, descending (`intro.sorting`); column-list (`intro.columns`) |
| `sql_exp_06` | `exp.partitions` | partition-by (`exp.partitions`); rank (`exp.ranking`); window-function, window-order (`exp.windows`); column-alias (`intro.calculating`); order-by, descending (`intro.sorting`); column-list (`intro.columns`) |
| `sql_exp_01` | `exp.ranking-groups` | window-over-groups (`exp.ranking-groups`); rank (`exp.ranking`); window-function, window-order (`exp.windows`); group-by (`int.groups`); aggregate (`ama.aggregates`); column-alias (`intro.calculating`); order-by, descending (`intro.sorting`); column-list (`intro.columns`) |
| `sql_exp_05` | `exp.ranking-groups` | window-over-groups (`exp.ranking-groups`); dense-rank (`exp.ranking`); window-function, window-order (`exp.windows`); group-by (`int.groups`); column-alias (`intro.calculating`); count-star (`intro.counting`); order-by, descending (`intro.sorting`); column-list (`intro.columns`) |
| `sql_mas_01` | `mas.cte` | cte (`mas.cte`); subquery (`exp.subqueries`); group-by (`int.groups`); join (`int.join`); foreign-key, qualified-name (`int.keys`); column-alias (`intro.calculating`); count-star (`intro.counting`); comparison (`intro.comparing`); column-list (`intro.columns`) |
| `sql_mas_02` | `mas.cross-join` | cross-join (`mas.cross-join`); cte, chained-ctes (`mas.cte`); subquery (`exp.subqueries`); group-by (`int.groups`); qualified-name (`int.keys`); aggregate (`ama.aggregates`); column-alias (`intro.calculating`); column-list (`intro.columns`) |
| `sql_mas_03` | `mas.self-join` | self-join, unique-pairs (`mas.self-join`); table-alias (`int.three-tables`); join (`int.join`); qualified-name (`int.keys`); and-condition (`ama.and-or`); column-alias (`intro.calculating`); comparison (`intro.comparing`); column-list (`intro.columns`); equals (`beg.where`) |
| `sql_mas_06` | `mas.row-subqueries` | correlated-subquery (`exp.exists`); subquery, scalar-subquery (`exp.subqueries`); foreign-key, qualified-name (`int.keys`); column-alias (`intro.calculating`); count-star (`intro.counting`); column-list (`intro.columns`); where, equals (`beg.where`) |
| `sql_mas_04` | `mas.running` | running-total (`mas.running`); window-function, window-order (`exp.windows`); aggregate (`ama.aggregates`); column-alias (`intro.calculating`); order-by (`intro.sorting`); column-list (`intro.columns`) |
| `sql_mas_05` | `mas.whole-window` | ntile (`mas.whole-window`); window-function, window-order (`exp.windows`); column-alias (`intro.calculating`); order-by (`intro.sorting`); column-list (`intro.columns`) |
| `sql_mas_09` | `mas.whole-window` | empty-window (`mas.whole-window`); window-function (`exp.windows`); aggregate (`ama.aggregates`); arithmetic-operator, column-alias (`intro.calculating`); column-list (`intro.columns`) |
| `sql_mas_08` | `mas.pivot` | pivot (`mas.pivot`); sum-case (`exp.conditional-counting`); case-when (`ama.case`); aggregate (`ama.aggregates`); column-alias (`intro.calculating`); column-list (`intro.columns`); string-literal (`beg.values`); equals (`beg.where`) |
| `sql_mas_07` | `mas.recursive` | recursive-cte, stop-condition (`mas.recursive`); cte (`mas.cte`); union, union-all (`exp.union`); subquery (`exp.subqueries`); arithmetic-operator, column-alias (`intro.calculating`); comparison (`intro.comparing`); where (`beg.where`) |

## 4. Glossary terms

Rules B20-B28. The 16 entries of `src/content/glossary/sql/beg.md` stay, with their aliases, and move to the book sections below (section 11 does it). 69 are new. The entry's text for chapters 1-6 is written by the writer of the section, in the part file of the chapter. Examples in entries use the garage or the office; run by the gate either way.

| Section | Terms: id (also covers) |
|---|---|
| `beg.tables` | 3: table, row, column |
| `beg.asking` | 5: query (also declarative), select, from, semicolon, keywords |
| `beg.star` | 2: star, schema |
| `beg.where` | 2: where, equals |
| `beg.values` | 3: string-literal, number, column-type |
| `beg.clause-order` | 2: clause-order (also evaluation-order @ intro.counting), sql-comment |
| `beg.errors` | 2: error-message, empty-answer |
| `beg.tasks` | 1: task-words |
| `intro.columns` | 1: column-list |
| `intro.sorting` | 2: order-by (also ascending, descending, sort-tie, order-by-aggregate @ int.rounding), row-order |
| `intro.comparing` | 1: comparison (also not-equal) |
| `intro.distinct` | 1: distinct |
| `intro.counting` | 1: count-star (also count-column @ int.left-join) |
| `intro.calculating` | 3: arithmetic-operator, integer-division, column-alias |
| `ama.and-or` | 1: and-condition (also or-condition, logic-order) |
| `ama.ranges` | 2: between, in-list |
| `ama.patterns` | 2: like-pattern (also not-like), case-folding |
| `ama.null` | 2: null (also is-null), unknown-value |
| `ama.functions` | 3: scalar-function, concatenation, iso-date |
| `ama.aggregates` | 1: aggregate |
| `ama.limit` | 1: limit |
| `ama.case` | 2: case-when, truth-value |
| `int.keys` | 3: primary-key, foreign-key, qualified-name |
| `int.join` | 1: join (also row-fan-out) |
| `int.three-tables` | 2: join-chain, table-alias |
| `int.groups` | 1: group-by (also bare-column) |
| `int.having` | 1: having |
| `int.left-join` | 1: left-join (also unmatched-rows) |
| `int.rounding` | 1: round |
| `exp.subqueries` | 1: subquery (also scalar-subquery, subquery-column @ mas.row-subqueries) |
| `exp.derived-tables` | 1: derived-table |
| `exp.exists` | 2: exists (also not-in-null), correlated-subquery |
| `exp.coalesce` | 1: coalesce |
| `exp.conditional-counting` | 2: sum-case, filter-clause |
| `exp.union` | 2: union (also union-all), except-intersect |
| `exp.windows` | 2: window-function (also window-order, window-over-groups @ exp.ranking-groups, empty-window @ mas.whole-window), lag-lead |
| `exp.ranking` | 1: rank (also dense-rank, row-number) |
| `exp.partitions` | 1: partition-by (also top-per-group) |
| `mas.cte` | 1: cte (also chained-ctes) |
| `mas.cross-join` | 1: cross-join |
| `mas.self-join` | 1: self-join (also unique-pairs) |
| `mas.running` | 2: running-total, window-frame |
| `mas.whole-window` | 1: ntile |
| `mas.pivot` | 1: pivot |
| `mas.recursive` | 2: recursive-cte (also stop-condition), hierarchy |
| `mas.changing` | 5: create-table, insert, update, delete, transaction |
| `mas.upsert` | 3: constraint, upsert, returning |
| `mas.json` | 1: json-value |
| `mas.indexes` | 1: index (also query-plan) |

## 5. Slips the technical reviewer looks for (B51, point 8)

Half-true things from SQL books and tutorials. "Checked" names the page of sqlite.org or postgresql.org/docs/current that was read for this table (December 2026); "proved" means that it was run in the vendored SQLite 3.54.1 on the tables of section 6.

| # | Often written | Say instead | Checked |
|---|---|---|---|
| 1 | SQL reads your query from top to bottom, `SELECT` first | it works in the order `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`, `LIMIT`; that is the meaning, and the database may do the work in another order as long as the answer is the same | SQLite lang_select, optoverview |
| 2 | rows come back in the order they were put in | without `ORDER BY` no order is promised, however often it looks sorted | SQLite lang_select 4; PostgreSQL queries-order |
| 3 | `ORDER BY` a column that has equal values gives one fixed order | the order among equal rows is not promised; add a second column | PostgreSQL queries-limit |
| 4 | `LIMIT 3` gives the first three rows | it gives three rows; which ones is only settled by `ORDER BY` | PostgreSQL queries-limit ("unpredictable") |
| 5 | NULL is zero, or an empty text | NULL says that no value is there; `''` and `0` are values | SQLite datatype3; PostgreSQL functions-comparison |
| 6 | `= NULL` finds the empty places | the test comes out as NULL, so no row passes; `IS NULL` asks | PostgreSQL functions-comparison |
| 7 | NULL is false | it is a third result; `WHERE` keeps only rows whose test is true, and `NOT` of it is NULL again | PostgreSQL functions-logical |
| 8 | `<> 'red'` gives all the others | not the rows whose colour is NULL | proved: 7 of 12 |
| 9 | `NOT IN (query)` and `NOT EXISTS` are the same | one NULL in the list and `NOT IN` finds no row | SQLite lang_expr (table of `IN`); proved: 0 and 6 rows |
| 10 | NULLs always sort last | in SQLite they count as the smallest, in PostgreSQL as the largest; `NULLS FIRST` and `NULLS LAST` say it aloud in both | SQLite lang_select, nulls; PostgreSQL queries-order |
| 11 | `COUNT(*)` and `COUNT(column)` are the same | `COUNT(column)` leaves out NULL | SQLite lang_aggfunc |
| 12 | `COUNT(*)` after `LEFT JOIN` is 0 for a row without a partner | it is 1, because the row itself is there; count a column of the right table | proved: Tolling Halt 1 and 0 |
| 13 | `AVG` divides by the number of rows | by the number of values that are not NULL | SQLite lang_aggfunc; proved: 5.2, not 3.25 |
| 14 | the sum of nothing is 0 | `SUM` over no rows is NULL (`COUNT` is 0; `TOTAL` is SQLite's own and gives 0.0) | SQLite lang_aggfunc; PostgreSQL functions-aggregate |
| 15 | `AND` and `OR` are worked out from left to right | `AND` binds tighter; use brackets when both are there | SQLite lang_expr (operators) |
| 16 | `colour = 'red' OR 'blue'` tests for both | the second half is no test; in SQLite the text counts as 0, which is no | proved: only the red ones |
| 17 | `BETWEEN` leaves out the ends | both ends belong to it, and the lower one stands first | SQLite lang_expr |
| 18 | double quotes are for text | text takes single quotes; double quotes are for names. SQLite forgives it in places, and calls that a misfeature | SQLite quirks, lang_keywords |
| 19 | SQL is not case-sensitive | keywords are not; in SQLite `=` on text is, and `LIKE` is not for the letters a to z; other databases choose differently | SQLite datatype3, lang_expr; PostgreSQL functions-matching |
| 20 | SQL has a yes/no type | the standard and PostgreSQL do; in SQLite a test gives 1, 0 or NULL | SQLite datatype3 |
| 21 | the type of a column decides what fits in it | in SQLite it is a preference, unless the table is `STRICT`; most other databases refuse | SQLite datatype3, stricttables |
| 22 | SQLite has a date type | dates are text (or numbers); written `2026-03-05` they sort by time | SQLite datatype3 |
| 23 | whole numbers divide as on a calculator | in SQLite and PostgreSQL `15 / 2` is 7; do not say "in every database" | SQLite lang_expr; PostgreSQL functions-math |
| 24 | `ROUND(x, 2)` always shows two digits | it rounds the number, and 2.5 stays 2.5; it is floating point, so some halves go down | SQLite lang_corefunc; proved: 2.675 gives 2.67 |
| 25 | `DISTINCT` belongs to the column after it | it looks at the whole row of the answer | SQLite lang_select |
| 26 | a name from `AS` works everywhere in the query | everywhere after `SELECT` has done its work, so in `ORDER BY`; SQLite also takes it in `WHERE`, PostgreSQL does not | PostgreSQL sql-select; proved in SQLite |
| 27 | a column beside an aggregate shows the row the aggregate came from | it comes from any row of the pile, and PostgreSQL refuses it; SQLite makes one exception, a single `MIN` or `MAX` | SQLite lang_select (bare columns) |
| 28 | `HAVING` is `WHERE` for aggregates, so either will do | `WHERE` tests rows before the piles are made, `HAVING` tests piles; test rows in `WHERE` | SQLite lang_select |
| 29 | a `JOIN` looks up one partner | it gives one row for each pair; two claims make two rows, and sums over the first table grow | proved: 7 rows from 6 finds |
| 30 | in a `LEFT JOIN` a test may stand after `ON` or `WHERE`, it is the same | it is for a plain join; after `LEFT JOIN` a test on the right table in `WHERE` throws out the rows without a partner | SQLite lang_select |
| 31 | a foreign key stops wrong numbers | in SQLite only after `PRAGMA foreign_keys = ON`, and it is off here; a NULL needs no partner | SQLite foreignkeys; proved: a claim on find 77 is accepted |
| 32 | a primary key is never NULL | true in the standard; SQLite allows it for old times' sake, except for `INTEGER PRIMARY KEY`, `STRICT` and `WITHOUT ROWID` tables | SQLite lang_createtable; proved with a `TEXT` key |
| 33 | `UNIQUE` allows one NULL | in SQLite and PostgreSQL (unless told otherwise) any number of them | SQLite lang_createtable |
| 34 | `UNION` joins two lists | it also takes out repeats and promises no order; `UNION ALL` keeps every row | PostgreSQL queries-union |
| 35 | `EXISTS (SELECT 1 ...)` is faster than `SELECT *` | what the inner query selects makes no difference to the answer; do not claim a speed | SQLite lang_expr; PostgreSQL functions-subquery |
| 36 | a subquery after `=` must give one row, or there is an error | in SQLite the first row is taken, silently; most others stop with an error | SQLite lang_expr; proved |
| 37 | a CTE is faster, or is a temporary table | it lives for one statement and is there for the reader; it may be worked out once, or folded into the query | SQLite lang_with; PostgreSQL queries-with |
| 38 | `WITH RECURSIVE` works by calling itself | it repeats a step on the rows found last until no new row comes; PostgreSQL calls it iteration | SQLite lang_with; PostgreSQL queries-with |
| 39 | a window function groups the rows | every row stays; it only looks at the others | PostgreSQL tutorial-window |
| 40 | a running total goes row by row | with only `ORDER BY`, equal rows count together; `ROWS` counts one by one | SQLite windowfunctions; proved |
| 41 | `RANK` and `LIMIT` both give the top three | `LIMIT` cuts through a tie; `RANK() <= 3` can keep more than three rows | SQLite windowfunctions |
| 42 | `NTILE(4)` makes groups of equal value | groups of equal size as far as possible, the larger ones first; equal values may land in two groups | SQLite windowfunctions |
| 43 | upsert is standard SQL | `ON CONFLICT` comes from PostgreSQL and SQLite took it over | SQLite lang_upsert |
| 44 | `DELETE FROM t` deletes the table | every row; the table stays. `DROP TABLE` removes it | SQLite lang_delete |
| 45 | an index makes queries faster | some reads; it costs room and work on every change, and a function around the column can make it useless | SQLite queryplanner |

## 6. The world of the book: a lost property office

The **lost property office of the Mirrow line**, a small railway. The comparison that carries the book: SQL is a slip you pass across the counter. The slip says what you want to see. How the clerk finds it, along which shelf and in which order, is the clerk's business. It stops being true where speed matters (`mas.indexes`): there you look behind the counter.

**People.** Odile Plum runs the office and writes everything down. Bram Tully and Ines Varga work for her. Wilf Oakes is new, works for Bram, and once wrote "Umbrella" with a capital. That one letter is good for three sections. Mr Finch comes for his umbrella again and again. Mr Finch and Captain Moss both say that the parrot is theirs; the parrot has not said. Ada Lund forgot a tuba and noticed the next day. Reverend Dole wants his teeth back. Mrs Quince came to report that she has lost her patience; no find belongs to that claim.

**Running jokes**, at most one a section, never at somebody's cost: Tolling Halt, where nobody ever loses anything; the price of the parrot, which nobody dares to guess; Odile, who will not accept "it is somewhere". Money is counted in crowns, whole ones.

**Kept apart.** No bakery (the C++ book). No garage people, cars or bills in the prose, except one bridge at the end of chapter 1: "the questions use other tables, a garage with customers, vehicles, mechanics and work orders". None of the small tables of the beginner items (tools, oils), and nothing from the exam pool: the writer does not read it, the leak test compares.

### 6.1 The tables

Proposed file: `src/content/books/sql/world.sql`. The page puts it in front of the code of every cell, block and widget: `preview(world + "\n" + code)`. The worker builds the garage first, so both sets of tables are there and no engine changes. The four names are not names of the garage.

```sql
CREATE TABLE stations (id INTEGER PRIMARY KEY, name TEXT NOT NULL, platforms INTEGER NOT NULL);
CREATE TABLE clerks (id INTEGER PRIMARY KEY, name TEXT NOT NULL, boss_id INTEGER REFERENCES clerks(id));
CREATE TABLE finds (id INTEGER PRIMARY KEY, thing TEXT NOT NULL, colour TEXT,
                    station_id INTEGER NOT NULL REFERENCES stations(id),
                    found_on TEXT NOT NULL, worth INTEGER);
CREATE TABLE claims (id INTEGER PRIMARY KEY, find_id INTEGER REFERENCES finds(id),
                     claimant TEXT NOT NULL, claimed_on TEXT NOT NULL,
                     clerk_id INTEGER NOT NULL REFERENCES clerks(id), fee INTEGER);
INSERT INTO stations VALUES
  (1,'Mirrow',4),(2,'Pell Bridge',2),(3,'Fennel Road',2),(4,'Crab End',1),(5,'Tolling Halt',1);
INSERT INTO clerks VALUES
  (1,'Odile Plum',NULL),(2,'Bram Tully',1),(3,'Ines Varga',1),(4,'Wilf Oakes',2);
INSERT INTO finds VALUES
  (1,'umbrella','black',1,'2026-03-02',6),(2,'tuba','gold',2,'2026-03-02',240),
  (3,'left glove','red',1,'2026-03-03',2),(4,'umbrella','green',3,'2026-03-03',9),
  (5,'parrot','green',1,'2026-03-04',NULL),(6,'right glove','red',3,'2026-03-04',2),
  (7,'false teeth','white',4,'2026-03-05',35),(8,'umbrella','black',1,'2026-03-06',6),
  (9,'garden gnome','red',2,'2026-03-06',15),(10,'left glove','blue',1,'2026-03-07',3),
  (11,'suitcase',NULL,2,'2026-03-07',40),(12,'Umbrella','red',3,'2026-03-08',9);
INSERT INTO claims VALUES
  (1,1,'Mr Finch','2026-03-04',2,1),(2,2,'Ada Lund','2026-03-03',1,20),
  (3,5,'Mr Finch','2026-03-05',2,NULL),(4,5,'Captain Moss','2026-03-05',1,NULL),
  (5,8,'Mr Finch','2026-03-07',3,1),(6,7,'Reverend Dole','2026-03-06',2,3),
  (7,NULL,'Mrs Quince','2026-03-08',4,NULL),(8,4,'Captain Moss','2026-03-08',1,1);
```

What the rows are made for: a capital that `=` misses (12), two finds that agree in all but the day (1 and 8), one red pair of gloves (3 and 6), NULL in a text and in a number (11, 5), a find with two claims (5), a claim without a find (7), a station without finds (5), a clerk with a boss who has a boss (4), ties in worth, and two claims on one day.

### 6.2 A model query for each section

One proved query for each section but the recaps. A writer may show another one, but it has to do the same job. All of them ran in Python's sqlite3 (3.50.4) and in the page's sql.js (3.54.1) with the same rows. None gives the rows of any of the 50 questions, on the garage alone or with the office beside it. The highest near-copy score of any run of their lines against the 28 keys of 14 tokens or more is 0.88 (bar 0.90, names masked). `=>` is the answer, rows separated by `;`. Without `ORDER BY` the order is what SQLite gave, not a promise.

**The plain join is the danger.** `SELECT a.x, b.y FROM a JOIN b ON a.k = b.id` scores 1.00 against a key whatever the names are, and so do the plain forms of a left join with a count, a running sum by id, and a rank inside a partition. The model queries go round it: one column, a joined label, a third part in the window. Do the same.

```sql
-- beg.tables
SELECT * FROM stations;
-- => 1 | Mirrow | 4; 2 | Pell Bridge | 2; 3 | Fennel Road | 2; 4 | Crab End | 1; 5 | Tolling Halt | 1
-- beg.asking
SELECT thing FROM finds;
-- => umbrella; tuba; left glove; ... (12 rows)
-- beg.star
SELECT * FROM finds;
-- => 1 | umbrella | black | 1 | 2026-03-02 | 6; 2 | tuba | gold | 2 | 2026-03-02 | 240; 3 | left glove | red | 1 | 2026-03-03 | 2; ... (12 rows)
-- beg.where
SELECT thing FROM finds
WHERE station_id = 3;
-- => umbrella; right glove; Umbrella
-- beg.values
SELECT thing FROM finds
WHERE colour = 'red';
-- => left glove; right glove; garden gnome; Umbrella
-- beg.clause-order
-- what did Crab End find?
SELECT thing
FROM finds
WHERE station_id = 4;
-- => false teeth
-- beg.errors
SELECT thing FROM finds
WHERE colour = 'pink';
-- => no rows
-- beg.tasks
SELECT * FROM stations
WHERE platforms = 1;
-- => 4 | Crab End | 1; 5 | Tolling Halt | 1
-- intro.columns
SELECT thing, colour FROM finds
WHERE station_id = 3;
-- => umbrella | green; right glove | red; Umbrella | red
-- intro.sorting
SELECT thing, worth FROM finds
WHERE station_id = 2
ORDER BY worth DESC;
-- => tuba | 240; suitcase | 40; garden gnome | 15
-- intro.comparing
SELECT thing, worth FROM finds
WHERE worth >= 35;
-- => tuba | 240; false teeth | 35; suitcase | 40
-- intro.distinct
SELECT DISTINCT thing, colour
FROM finds
WHERE station_id = 1;
-- => umbrella | black; left glove | red; parrot | green; left glove | blue
-- intro.counting
SELECT COUNT(*) FROM finds
WHERE station_id = 1;
-- => 5
-- intro.calculating
SELECT thing, worth / 2 AS half
FROM finds
WHERE station_id = 2;
-- => tuba | 120; garden gnome | 7; suitcase | 20
-- ama.and-or
SELECT thing, colour, worth
FROM finds
WHERE (colour = 'black'
       OR colour = 'red')
  AND worth > 8;
-- => garden gnome | red | 15; Umbrella | red | 9
-- ama.ranges
SELECT thing, worth FROM finds
WHERE worth BETWEEN 6 AND 15;
-- => umbrella | 6; umbrella | 9; umbrella | 6; garden gnome | 15; Umbrella | 9
-- ama.patterns
SELECT thing, colour FROM finds
WHERE thing LIKE '%glove';
-- => left glove | red; right glove | red; left glove | blue
-- ama.null
SELECT thing FROM finds
WHERE worth IS NULL;
-- => parrot
-- ama.functions
SELECT UPPER(name) AS sign,
       LENGTH(name) AS letters
FROM stations;
-- => MIRROW | 6; PELL BRIDGE | 11; FENNEL ROAD | 11; CRAB END | 8; TOLLING HALT | 12
-- ama.aggregates
SELECT MAX(found_on), SUM(worth)
FROM finds;
-- => 2026-03-08 | 367
-- ama.limit
SELECT thing, found_on FROM finds
ORDER BY found_on DESC, id DESC
LIMIT 3;
-- => Umbrella | 2026-03-08; suitcase | 2026-03-07; left glove | 2026-03-07
-- ama.case
SELECT thing,
  CASE WHEN worth IS NULL
         THEN 'ask Odile'
       WHEN worth > 30 THEN 'safe'
       ELSE 'shelf' END AS place
FROM finds
WHERE station_id < 3;
-- => umbrella | shelf; tuba | safe; left glove | shelf; ... (8 rows)
-- int.keys
SELECT finds.thing, finds.station_id
FROM finds
WHERE finds.id = 9;
-- => garden gnome | 2
-- int.join
SELECT claims.claimant || ': '
       || finds.thing AS label
FROM finds
JOIN claims
  ON claims.find_id = finds.id
WHERE claims.clerk_id = 2;
-- => Mr Finch: umbrella; Mr Finch: parrot; Reverend Dole: false teeth
-- int.three-tables
SELECT f.thing
FROM claims c
JOIN finds f ON f.id = c.find_id
JOIN clerks k ON k.id = c.clerk_id
WHERE k.name = 'Odile Plum';
-- => tuba; parrot; umbrella
-- int.groups
SELECT station_id, MAX(worth)
FROM finds
GROUP BY station_id;
-- => 1 | 6; 2 | 240; 3 | 9; 4 | 35
-- int.having
SELECT claimant, COUNT(*) AS visits
FROM claims
GROUP BY claimant
HAVING COUNT(*) > 1;
-- => Captain Moss | 2; Mr Finch | 3
-- int.left-join
SELECT st.name, f.thing
FROM stations st
LEFT JOIN finds f
  ON f.station_id = st.id
 AND f.colour = 'red';
-- => Mirrow | left glove; Pell Bridge | garden gnome; Fennel Road | Umbrella; Fennel Road | right glove; Crab End | NULL; Tolling Halt | NULL
-- int.rounding
SELECT clerk_id,
       ROUND(AVG(fee), 1) AS mean_fee
FROM claims
GROUP BY clerk_id
ORDER BY COUNT(*) DESC, clerk_id;
-- => 1 | 10.5; 2 | 2.0; 3 | 1.0; 4 | NULL
-- exp.subqueries
SELECT thing, worth FROM finds
WHERE worth > (SELECT AVG(worth)
               FROM finds);
-- => tuba | 240; false teeth | 35; suitcase | 40
-- exp.derived-tables
SELECT MAX(n) AS busiest
FROM (SELECT COUNT(*) AS n
      FROM finds
      GROUP BY station_id) AS piles;
-- => 5
-- exp.exists
SELECT f.thing FROM finds f
WHERE NOT EXISTS (
  SELECT 1 FROM claims c
  WHERE c.find_id = f.id);
-- => left glove; right glove; garden gnome; left glove; suitcase; Umbrella
-- exp.coalesce
SELECT claimant,
       COALESCE(fee, 0) AS paid
FROM claims
WHERE clerk_id = 2;
-- => Mr Finch | 1; Mr Finch | 0; Reverend Dole | 3
-- exp.conditional-counting
SELECT station_id, COUNT(*) AS n,
  SUM(CASE WHEN colour = 'red'
      THEN 1 ELSE 0 END) AS red
FROM finds
GROUP BY station_id;
-- => 1 | 5 | 1; 2 | 3 | 1; 3 | 3 | 2; 4 | 1 | 0
-- exp.union
SELECT id FROM finds
EXCEPT
SELECT find_id FROM claims;
-- => 3; 6; 9; 10; 11; 12
-- exp.windows
SELECT thing, found_on,
  LAG(found_on) OVER
    (ORDER BY found_on, id) AS previous
FROM finds
WHERE station_id = 2;
-- => tuba | 2026-03-02 | NULL; garden gnome | 2026-03-06 | 2026-03-02; suitcase | 2026-03-07 | 2026-03-06
-- exp.ranking
SELECT thing, worth,
  RANK() OVER (ORDER BY worth) AS place,
  DENSE_RANK() OVER
    (ORDER BY worth) AS step
FROM finds
WHERE station_id IN (1, 3)
  AND worth IS NOT NULL;
-- => left glove | 2 | 1 | 1; right glove | 2 | 1 | 1; left glove | 3 | 3 | 2; ... (7 rows)
-- exp.partitions
SELECT station_id, thing, nr
FROM (
  SELECT station_id, thing,
    ROW_NUMBER() OVER (
      PARTITION BY station_id
      ORDER BY found_on DESC) AS nr
  FROM finds) AS latest
WHERE nr = 1;
-- => 1 | left glove | 1; 2 | suitcase | 1; 3 | Umbrella | 1; 4 | false teeth | 1
-- exp.ranking-groups
SELECT claimant,
  RANK() OVER
    (ORDER BY MIN(claimed_on)) AS seat
FROM claims
GROUP BY claimant
ORDER BY seat;
-- => Ada Lund | 1; Mr Finch | 2; Captain Moss | 3; Reverend Dole | 4; Mrs Quince | 5
-- mas.cte
WITH busy AS (
  SELECT station_id, COUNT(*) AS n
  FROM finds
  GROUP BY station_id
  HAVING COUNT(*) >= 3)
SELECT st.name
FROM busy
JOIN stations st
  ON st.id = busy.station_id;
-- => Mirrow; Pell Bridge; Fennel Road
-- mas.cross-join
SELECT st.name, k.name
FROM stations st
CROSS JOIN clerks k
WHERE st.platforms = 1;
-- => Crab End | Odile Plum; Crab End | Bram Tully; Crab End | Ines Varga; ... (8 rows)
-- mas.self-join
SELECT l.id, r.id, l.colour
FROM finds l
JOIN finds r
  ON l.colour = r.colour
WHERE l.thing = 'left glove'
  AND r.thing = 'right glove';
-- => 3 | 6 | red
-- mas.row-subqueries
SELECT st.name,
  (SELECT MAX(f.found_on)
   FROM finds f
   WHERE f.station_id = st.id) AS latest
FROM stations st;
-- => Mirrow | 2026-03-07; Pell Bridge | 2026-03-07; Fennel Road | 2026-03-08; Crab End | 2026-03-05; Tolling Halt | NULL
-- mas.running
SELECT claimed_on, fee,
  SUM(fee) OVER (
    ORDER BY claimed_on, id
    ROWS UNBOUNDED PRECEDING) AS box
FROM claims;
-- => 2026-03-03 | 20 | 20; 2026-03-04 | 1 | 21; 2026-03-05 | NULL | 21; ... (8 rows)
-- mas.whole-window
SELECT thing, worth,
  worth - MAX(worth) OVER () AS behind
FROM finds
WHERE station_id = 2;
-- => tuba | 240 | 0; garden gnome | 15 | -225; suitcase | 40 | -200
-- mas.pivot
SELECT station_id,
  SUM(thing LIKE '%glove') AS gloves,
  SUM(thing LIKE 'umbrella')
    AS umbrellas
FROM finds
GROUP BY station_id;
-- => 1 | 2 | 2; 2 | 0 | 0; 3 | 1 | 2; 4 | 0 | 0
-- mas.recursive
WITH RECURSIVE tree(id, name, depth) AS (
  SELECT id, name, 0 FROM clerks
  WHERE boss_id IS NULL
  UNION ALL
  SELECT k.id, k.name, tree.depth + 1
  FROM clerks k
  JOIN tree ON k.boss_id = tree.id)
SELECT name, depth FROM tree;
-- => Odile Plum | 0; Bram Tully | 1; Ines Varga | 1; Wilf Oakes | 2
-- mas.changing
CREATE TABLE shelf (
  thing TEXT NOT NULL,
  days INTEGER);
INSERT INTO shelf VALUES
  ('tuba', 6), ('sock', 40);
UPDATE shelf SET days = days + 1;
DELETE FROM shelf WHERE days > 30;
SELECT * FROM shelf;
-- => tuba | 7
-- mas.upsert
CREATE TABLE tally (
  thing TEXT PRIMARY KEY,
  n INTEGER NOT NULL);
INSERT INTO tally VALUES ('glove', 1);
INSERT INTO tally VALUES ('glove', 1)
ON CONFLICT (thing)
DO UPDATE SET n = n + excluded.n
RETURNING thing, n;
-- => glove | 2
-- mas.json
SELECT claimant,
  JSON_GROUP_ARRAY(find_id) AS list
FROM claims
WHERE claimant = 'Mr Finch'
GROUP BY claimant;
-- => Mr Finch | [1,5,8]
-- mas.indexes
CREATE INDEX by_station
  ON finds (station_id);
EXPLAIN QUERY PLAN
SELECT thing FROM finds
WHERE station_id = 4;
-- => SEARCH finds USING INDEX by_station (station_id=?)
```

## 7. The code gate

`tests/book_gate.py --book sql`, in the CI job that has Python. It replaces B40-B50 for this track.

| id | What it proves |
|---|---|
| SB10 | It builds one database per piece of code: garage schema and seed from the page file, then `world.sql`, then the code. In memory, nothing carried over. |
| SB11 | **Block** ` ```sql body id=x `: runs without an error. The ` ```output ` after it is the last answer: rows joined by ` \| `, NULL as `NULL`, no header; if the first line is a row of column names, it is compared too. Without `ORDER BY` the rows are compared as a set, and the gate prints a notice when the prose says "first" or "last". |
| SB12 | **Block that fails** ` ```sql fails id=x `: the message in ` ```output ` is the engine's own, word for word. |
| SB13 | **predict**: the marked option or the `answer` is the real answer, as in B46. "error" and "no rows" are answers. |
| SB14 | **spot**: the code fails, or `because:` says `wrong result` (both versions run, rows differ), `danger` (a change without `WHERE`) or `warning` (the plan says `SCAN`). The `fixed:` version runs. |
| SB15 | **cell**: `expect` equals the rows of a model answer that stands in the source as `key:` and is not shown before the reader gives up. A `task` that asks for an order is compared in that order, else as a set. `hint` never holds the whole key. |
| SB16 | **anatomy** and **scene**: the pieces joined are the code and run; every row of a `table` part is a row of the database, and the rows that stay, meet or pile up are what the query gives. |
| SB17 | Both engines: Python's sqlite3 in CI, and the vendored sql.js in Node for the same list, answers compared. If the local sqlite3 is older than a feature, the gate says so and fails; it does not skip. All code here needs 3.38 at most (`->>`). |
| SB18 | **Leaks** (B30-B36): each piece is graded by the page's own comparison on the garage alone and with the office. Reserved names are the names after `AS` and `WITH` in the keys. For the near-copy score, table names, column names and aliases are masked. |
| SB19 | **No answer without a table.** The grader compares rows and not column names. So `SELECT 4` passes a question. It happened here: counting the rows of 10, 7, 4, 1 gave 4 and passed `sql_intro_10`. A query without a table of the office may not give a single number, or 1 to 5, that a question asks for; SB18 finds it. |

## 8. Splits for three writers

Each part is one writer, one technical and one beginner reviewer, one fixer. Files: B60, one writer per file.

| Part | Files | Words | New entries | May rely on |
|---|---|---|---|---|
| A | `00-welcome.md`, `01-beg.md`, `02-intro.md`, `glossary/sql/beg.md`, `intro.md` | 3,780 | 4 + 9 (16 are there) | nothing but this file. Introduces the office and its people |
| B | `03-ama.md`, `04-int.md`, `glossary/sql/ama.md`, `int.md` | 4,130 | 14 + 10 | all concepts of chapters 1 and 2, the welcome page as in section 2, and the people as in section 6 |
| C | `05-exp.md`, `06-mas.md`, `glossary/sql/exp.md`, `mas.md` | 5,090 | 13 + 19 | all concepts of chapters 1 to 4. `join`, `left join`, `group by` and aliases need no explaining, only a link |

- A concept is explained in its home only. Another part links to it as `[[id]]` or `<<sec:id>>`, also before it is written.
- Hand-overs that two parts touch: `beg.star` promises `ama.null`; `intro.counting` starts the order of work that `int.rounding` completes; `ama.case` prepares `exp.conditional-counting`; `int.left-join` and `exp.exists` both find rows without a partner, and `exp.exists` compares them; `exp.exists` owns the trap of `NOT IN`, `ama.null` does not tell it.
- Jokes are shared out: the capital U belongs to `beg.values`, `ama.patterns` and nobody else; the two claims on the parrot to `int.join`; Tolling Halt to `int.left-join` and `mas.row-subqueries`; Mrs Quince to `exp.exists`.
- The last reader (BOOK-CPP.md W5) reads all six chapters in one go for order, repeats and tone.

## 9. What the tools must learn

Tried on a copy of this branch: with SN1 and SN2 changed, `build.py --check` ends with exit 0 and `concept_check.py --track sql` with 0 failures and 114 places waiting for their text. Without them the build stops, so the data stands in section 11 and not in `src/`.

| id | Need | Evidence |
|---|---|---|
| SN1 | `lint_book` must read `sql_am_01` as chapter `ama`. | `ValueError: list.index(x)`, build.py line 3135. `glossary_page` has the map already |
| SN2 | More room for the question index. | 8,202 bytes with this book alone, the budget is 8 KB; it must hold all seven |
| SN3 | `BOOK_SECTIONS["sql"] = 57`; words per track (11,500 to 14,500 here); size budgets for `book-sql.json` and a glossary of 85 entries (C++ has 161 in 142 KB; SQL now 30 KB). | read in build.py |
| SN4 | `world.sql` allowed in `src/content/books/sql/` (B60 refuses unknown files), carried to the page in the book file, and put in front by the reader. | 6.1 |
| SN5 | The gate of section 7: `--book sql`, the fence `sql fails`, `key:` in a cell. | `--book` takes only `cpp` |
| SN6 | The `table` part of a scene (R106, R107): chosen columns and rows, `where` with the live number, sort by a column, `match` between two tables with rows left alone, `group by` with a count or sum on the pile. Marks `new`, `read`, `gone` on a row. If only `where` is ready in time, writers use `row` and `box` for joins and groups. | `scene_part` refuses it; 34 of the 44 planned scenes use it |
| SN7 | Colours for SQL words, text, numbers and `--` comments. | `colour_code` knows C++ words |
| SN8 | Wording by track: no "print" in default titles, and for a query that takes too long not "a loop that never ends" but "a query that never ends". | book-reader.js |
| SN9 | The lint of results stated in comments (B45) must read `--`. | it reads `//` |
| SN10 | The other book tests by track: `book_guards.py`, `book_leak.mjs` (SB18, SB19), `book_site.mjs`. | written for `cpp` |

LEFTOVERS.md item 4 (after a failed load of the engine the book stays failed) belongs to the other run. When it is fixed, the book side needs one test: first load fails, RUN again, rows appear.

## 10. Open questions, with the default I chose

| # | Question | Default |
|---|---|---|
| SQ1 | The office or the garage as the book's tables? The garage is on every question. | The office. Code for other tables cannot be typed into a question, and the reader meets each idea twice, in two places. The bridge at the end of chapter 1 names the garage. |
| SQ2 | `CREATE`, `INSERT`, `UPDATE`, `DELETE` only in chapter 6? No question asks for them. | Yes. The first five chapters read; changing comes when the reader can check what a `WHERE` hits. |
| SQ3 | Right and full joins? | One sentence in `int.left-join`: turn the tables round. No concept of their own. |
| SQ4 | Names of other databases in the text? | PostgreSQL where section 5 names it, no others: only its pages were checked. |

## 11. The data

Section 9 says why it is not in `src/` yet. The script at the end puts it there.

```json file=src/content/books/sql/book.json
{
  "title": "The SQL book",
  "final": false,
  "common_words": ["from", "where", "select", "find", "return", "show", "only", "question", "answer", "result", "test", "filter", "condition", "number", "text", "between", "limit", "join", "round", "having", "union", "exists", "rank", "index", "insert", "update", "delete", "returning"],
  "chapters": [
    {
      "tier": "beginner",
      "sections": [
        {"id": "beg.tables", "title": "What a table is", "words": 250, "for": []},
        {"id": "beg.asking", "title": "Asking a question", "words": 270, "for": []},
        {"id": "beg.star", "title": "Everything, please", "words": 210, "for": []},
        {"id": "beg.where", "title": "Keeping some rows", "words": 280, "for": []},
        {"id": "beg.values", "title": "Words and numbers", "words": 250, "for": []},
        {"id": "beg.clause-order", "title": "Everything in its place", "words": 210, "for": []},
        {"id": "beg.errors", "title": "When SQL says no", "words": 260, "for": []},
        {"id": "beg.tasks", "title": "Reading a task", "words": 230, "for": ["sql_intro_01", "sql_intro_02", "sql_intro_05", "sql_intro_06", "sql_intro_09"]},
        {"id": "beg.recap", "title": "Recap", "words": 90, "for": []}
      ]
    },
    {
      "tier": "introductory",
      "sections": [
        {"id": "intro.columns", "title": "Choosing your columns", "words": 230, "for": ["sql_intro_03"]},
        {"id": "intro.sorting", "title": "Putting rows in order", "words": 290, "for": ["sql_intro_08"]},
        {"id": "intro.comparing", "title": "More, less, and not the same", "words": 230, "for": []},
        {"id": "intro.distinct", "title": "Each value once", "words": 200, "for": ["sql_intro_07"]},
        {"id": "intro.counting", "title": "How many?", "words": 260, "for": ["sql_intro_04", "sql_intro_10"]},
        {"id": "intro.calculating", "title": "A column that is not there", "words": 280, "for": []},
        {"id": "intro.recap", "title": "Recap", "words": 90, "for": []}
      ]
    },
    {
      "tier": "amateur",
      "sections": [
        {"id": "ama.and-or", "title": "Two tests at once", "words": 280, "for": []},
        {"id": "ama.ranges", "title": "From here to there, and lists", "words": 220, "for": ["sql_am_01", "sql_am_02"]},
        {"id": "ama.patterns", "title": "Searching inside text", "words": 260, "for": ["sql_am_03", "sql_am_06", "sql_am_08"]},
        {"id": "ama.null", "title": "Nobody knows", "words": 300, "for": ["sql_am_07"]},
        {"id": "ama.functions", "title": "Small tools for one value", "words": 250, "for": []},
        {"id": "ama.aggregates", "title": "One number from many rows", "words": 250, "for": ["sql_am_05", "sql_am_09", "sql_int_02"]},
        {"id": "ama.limit", "title": "The top few", "words": 210, "for": ["sql_am_04"]},
        {"id": "ama.case", "title": "A label that depends", "words": 270, "for": ["sql_am_10"]},
        {"id": "ama.recap", "title": "Recap", "words": 90, "for": []}
      ]
    },
    {
      "tier": "intermediate",
      "sections": [
        {"id": "int.keys", "title": "Tables that point at each other", "words": 280, "for": []},
        {"id": "int.join", "title": "Two tables side by side", "words": 310, "for": ["sql_int_01"]},
        {"id": "int.three-tables", "title": "Three tables, short names", "words": 240, "for": ["sql_int_09"]},
        {"id": "int.groups", "title": "Rows in piles", "words": 310, "for": ["sql_int_03", "sql_int_04"]},
        {"id": "int.having", "title": "Tests for whole piles", "words": 240, "for": ["sql_int_10", "sql_exp_02"]},
        {"id": "int.left-join", "title": "Rows without a partner", "words": 310, "for": ["sql_int_05", "sql_int_06"]},
        {"id": "int.rounding", "title": "Tidy numbers, sorted piles", "words": 220, "for": ["sql_int_07", "sql_int_08", "sql_mas_10"]},
        {"id": "int.recap", "title": "Recap", "words": 90, "for": []}
      ]
    },
    {
      "tier": "experienced",
      "sections": [
        {"id": "exp.subqueries", "title": "A query inside a query", "words": 250, "for": []},
        {"id": "exp.derived-tables", "title": "Asking the answer", "words": 210, "for": ["sql_exp_03"]},
        {"id": "exp.exists", "title": "Is there any?", "words": 280, "for": ["sql_exp_10"]},
        {"id": "exp.coalesce", "title": "A spare for nothing", "words": 170, "for": ["sql_exp_07"]},
        {"id": "exp.conditional-counting", "title": "Counting with CASE", "words": 200, "for": ["sql_exp_09"]},
        {"id": "exp.union", "title": "Two answers, one list", "words": 230, "for": ["sql_exp_08"]},
        {"id": "exp.windows", "title": "A column that looks around", "words": 270, "for": []},
        {"id": "exp.ranking", "title": "First, second, second, fourth", "words": 220, "for": ["sql_exp_04"]},
        {"id": "exp.partitions", "title": "A fresh start for each group", "words": 230, "for": ["sql_exp_06"]},
        {"id": "exp.ranking-groups", "title": "Ranking the piles", "words": 180, "for": ["sql_exp_01", "sql_exp_05"]},
        {"id": "exp.recap", "title": "Recap", "words": 90, "for": []}
      ]
    },
    {
      "tier": "master",
      "sections": [
        {"id": "mas.cte", "title": "Steps with a name", "words": 250, "for": ["sql_mas_01"]},
        {"id": "mas.cross-join", "title": "Everybody meets everybody", "words": 190, "for": ["sql_mas_02"]},
        {"id": "mas.self-join", "title": "One table, twice", "words": 240, "for": ["sql_mas_03"]},
        {"id": "mas.row-subqueries", "title": "A small question for each row", "words": 190, "for": ["sql_mas_06"]},
        {"id": "mas.running", "title": "Adding up as you go", "words": 230, "for": ["sql_mas_04"]},
        {"id": "mas.whole-window", "title": "Each row and the whole", "words": 210, "for": ["sql_mas_05", "sql_mas_09"]},
        {"id": "mas.pivot", "title": "Rows into columns", "words": 190, "for": ["sql_mas_08"]},
        {"id": "mas.recursive", "title": "A query that feeds itself", "words": 270, "for": ["sql_mas_07"]},
        {"id": "mas.changing", "title": "Changing what is stored", "words": 260, "for": []},
        {"id": "mas.upsert", "title": "Rules at the door", "words": 210, "for": []},
        {"id": "mas.json", "title": "Labels inside one box", "words": 200, "for": []},
        {"id": "mas.indexes", "title": "How the answer is found", "words": 200, "for": []},
        {"id": "mas.recap", "title": "Recap", "words": 120, "for": []}
      ]
    }
  ]
}
```

```json file=src/content/glossary/sql/terms.json
{
 "beg.tables": {
  "table": [],
  "row": [],
  "column": []
 },
 "beg.asking": {
  "query": ["declarative"],
  "select": [],
  "from": [],
  "semicolon": [],
  "keywords": []
 },
 "beg.star": {
  "star": [],
  "schema": []
 },
 "beg.where": {
  "where": [],
  "equals": []
 },
 "beg.values": {
  "string-literal": [],
  "number": [],
  "column-type": []
 },
 "beg.clause-order": {
  "clause-order": ["evaluation-order @ intro.counting"],
  "sql-comment": []
 },
 "beg.errors": {
  "error-message": [],
  "empty-answer": []
 },
 "beg.tasks": {
  "task-words": []
 },
 "intro.columns": {
  "column-list": []
 },
 "intro.sorting": {
  "order-by": ["ascending", "descending", "sort-tie", "order-by-aggregate @ int.rounding"],
  "row-order": []
 },
 "intro.comparing": {
  "comparison": ["not-equal"]
 },
 "intro.distinct": {
  "distinct": []
 },
 "intro.counting": {
  "count-star": ["count-column @ int.left-join"]
 },
 "intro.calculating": {
  "arithmetic-operator": [],
  "integer-division": [],
  "column-alias": []
 },
 "ama.and-or": {
  "and-condition": ["or-condition", "logic-order"]
 },
 "ama.ranges": {
  "between": [],
  "in-list": []
 },
 "ama.patterns": {
  "like-pattern": ["not-like"],
  "case-folding": []
 },
 "ama.null": {
  "null": ["is-null"],
  "unknown-value": []
 },
 "ama.functions": {
  "scalar-function": [],
  "concatenation": [],
  "iso-date": []
 },
 "ama.aggregates": {
  "aggregate": []
 },
 "ama.limit": {
  "limit": []
 },
 "ama.case": {
  "case-when": [],
  "truth-value": []
 },
 "int.keys": {
  "primary-key": [],
  "foreign-key": [],
  "qualified-name": []
 },
 "int.join": {
  "join": ["row-fan-out"]
 },
 "int.three-tables": {
  "join-chain": [],
  "table-alias": []
 },
 "int.groups": {
  "group-by": ["bare-column"]
 },
 "int.having": {
  "having": []
 },
 "int.left-join": {
  "left-join": ["unmatched-rows"]
 },
 "int.rounding": {
  "round": []
 },
 "exp.subqueries": {
  "subquery": ["scalar-subquery", "subquery-column @ mas.row-subqueries"]
 },
 "exp.derived-tables": {
  "derived-table": []
 },
 "exp.exists": {
  "exists": ["not-in-null"],
  "correlated-subquery": []
 },
 "exp.coalesce": {
  "coalesce": []
 },
 "exp.conditional-counting": {
  "sum-case": [],
  "filter-clause": []
 },
 "exp.union": {
  "union": ["union-all"],
  "except-intersect": []
 },
 "exp.windows": {
  "window-function": ["window-order", "window-over-groups @ exp.ranking-groups", "empty-window @ mas.whole-window"],
  "lag-lead": []
 },
 "exp.ranking": {
  "rank": ["dense-rank", "row-number"]
 },
 "exp.partitions": {
  "partition-by": ["top-per-group"]
 },
 "mas.cte": {
  "cte": ["chained-ctes"]
 },
 "mas.cross-join": {
  "cross-join": []
 },
 "mas.self-join": {
  "self-join": ["unique-pairs"]
 },
 "mas.running": {
  "running-total": [],
  "window-frame": []
 },
 "mas.whole-window": {
  "ntile": []
 },
 "mas.pivot": {
  "pivot": []
 },
 "mas.recursive": {
  "recursive-cte": ["stop-condition"],
  "hierarchy": []
 },
 "mas.changing": {
  "create-table": [],
  "insert": [],
  "update": [],
  "delete": [],
  "transaction": []
 },
 "mas.upsert": {
  "constraint": [],
  "upsert": [],
  "returning": []
 },
 "mas.json": {
  "json-value": []
 },
 "mas.indexes": {
  "index": ["query-plan"]
 }
}
```

The 38 new rows of `concepts.json`, at the end of `tracks.sql`:

```json file=concepts-new
{
  "declarative": {"label": "you say what you want to see, not how to fetch it", "tier": "beginner", "taught": [{"kind": "book", "ref": "beg.asking", "probe": ""}]},
  "column-type": {"label": "a column has a type; in SQLite it is a preference, unless the table is STRICT", "tier": "beginner", "taught": [{"kind": "book", "ref": "beg.values", "probe": ""}]},
  "sql-comment": {"label": "two dashes start a note that SQL skips", "tier": "beginner", "taught": [{"kind": "book", "ref": "beg.clause-order", "probe": ""}]},
  "error-message": {"label": "an error message names the place where SQL gave up, or the name it does not know", "tier": "beginner", "taught": [{"kind": "book", "ref": "beg.errors", "probe": ""}]},
  "empty-answer": {"label": "an answer without rows is no error: no row passed the test", "tier": "beginner", "taught": [{"kind": "book", "ref": "beg.errors", "probe": ""}]},
  "row-order": {"label": "without ORDER BY no order is promised", "tier": "introductory", "taught": [{"kind": "book", "ref": "intro.sorting", "probe": ""}]},
  "sort-tie": {"label": "a second column after ORDER BY decides between equal rows", "tier": "introductory", "taught": [{"kind": "book", "ref": "intro.sorting", "probe": ""}]},
  "not-equal": {"label": "<> asks whether two values are different", "tier": "introductory", "taught": [{"kind": "book", "ref": "intro.comparing", "probe": ""}]},
  "integer-division": {"label": "/ between two whole numbers drops what comes after the point", "tier": "introductory", "taught": [{"kind": "book", "ref": "intro.calculating", "probe": ""}]},
  "or-condition": {"label": "OR: at least one of the tests must be true", "tier": "amateur", "taught": [{"kind": "book", "ref": "ama.and-or", "probe": ""}]},
  "logic-order": {"label": "AND is worked out before OR, unless brackets say otherwise", "tier": "amateur", "taught": [{"kind": "book", "ref": "ama.and-or", "probe": ""}]},
  "unknown-value": {"label": "a test with NULL is neither true nor false but unknown, and WHERE drops the row", "tier": "amateur", "taught": [{"kind": "book", "ref": "ama.null", "probe": ""}]},
  "scalar-function": {"label": "a function such as UPPER or LENGTH turns one value into another, row by row", "tier": "amateur", "taught": [{"kind": "book", "ref": "ama.functions", "probe": ""}]},
  "concatenation": {"label": "|| joins two texts", "tier": "amateur", "taught": [{"kind": "book", "ref": "ama.functions", "probe": ""}]},
  "iso-date": {"label": "a date written as 2026-03-05 is text that sorts and compares by time", "tier": "amateur", "taught": [{"kind": "book", "ref": "ama.functions", "probe": ""}]},
  "primary-key": {"label": "a column such as id that is different in every row and names the row", "tier": "intermediate", "taught": [{"kind": "book", "ref": "int.keys", "probe": ""}]},
  "row-fan-out": {"label": "a row with two partners stands twice in a join, so sums over it grow", "tier": "intermediate", "taught": [{"kind": "book", "ref": "int.join", "probe": ""}]},
  "bare-column": {"label": "a column that is neither grouped nor in an aggregate has no single answer for a pile", "tier": "intermediate", "taught": [{"kind": "book", "ref": "int.groups", "probe": ""}]},
  "unmatched-rows": {"label": "LEFT JOIN and a test with IS NULL find the rows without a partner", "tier": "intermediate", "taught": [{"kind": "book", "ref": "int.left-join", "probe": ""}]},
  "not-in-null": {"label": "NOT IN finds nothing when its list holds a NULL; NOT EXISTS has no such trap", "tier": "experienced", "taught": [{"kind": "book", "ref": "exp.exists", "probe": ""}]},
  "filter-clause": {"label": "FILTER (WHERE test) drops rows for one aggregate only", "tier": "experienced", "taught": [{"kind": "book", "ref": "exp.conditional-counting", "probe": ""}]},
  "except-intersect": {"label": "EXCEPT keeps rows that only the first answer has, INTERSECT the rows of both", "tier": "experienced", "taught": [{"kind": "book", "ref": "exp.union", "probe": ""}]},
  "lag-lead": {"label": "LAG and LEAD give a value from the row before or after", "tier": "experienced", "taught": [{"kind": "book", "ref": "exp.windows", "probe": ""}]},
  "top-per-group": {"label": "a ranking in an inner query, a test on it outside: the first few of each group", "tier": "experienced", "taught": [{"kind": "book", "ref": "exp.partitions", "probe": ""}]},
  "subquery-column": {"label": "a subquery after SELECT works out one value for each row", "tier": "master", "taught": [{"kind": "book", "ref": "mas.row-subqueries", "probe": ""}]},
  "window-frame": {"label": "how much of the window counts: up to this row and its equals, or with ROWS up to this row", "tier": "master", "taught": [{"kind": "book", "ref": "mas.running", "probe": ""}]},
  "hierarchy": {"label": "rows that point at rows of their own table, followed level by level with recursion", "tier": "master", "taught": [{"kind": "book", "ref": "mas.recursive", "probe": ""}]},
  "create-table": {"label": "CREATE TABLE makes a table with a name, columns and their types", "tier": "master", "taught": [{"kind": "book", "ref": "mas.changing", "probe": ""}]},
  "insert": {"label": "INSERT INTO adds rows to a table", "tier": "master", "taught": [{"kind": "book", "ref": "mas.changing", "probe": ""}]},
  "update": {"label": "UPDATE changes values in the rows that pass its WHERE, or in all rows without one", "tier": "master", "taught": [{"kind": "book", "ref": "mas.changing", "probe": ""}]},
  "delete": {"label": "DELETE FROM removes the rows that pass its WHERE, or all rows without one", "tier": "master", "taught": [{"kind": "book", "ref": "mas.changing", "probe": ""}]},
  "transaction": {"label": "BEGIN and COMMIT make several changes count together or not at all", "tier": "master", "taught": [{"kind": "book", "ref": "mas.changing", "probe": ""}]},
  "constraint": {"label": "a rule of the table, such as NOT NULL or UNIQUE, that refuses a bad row", "tier": "master", "taught": [{"kind": "book", "ref": "mas.upsert", "probe": ""}]},
  "upsert": {"label": "INSERT with ON CONFLICT DO UPDATE adds a row, or changes the one that is there", "tier": "master", "taught": [{"kind": "book", "ref": "mas.upsert", "probe": ""}]},
  "returning": {"label": "RETURNING shows the rows that a change has touched", "tier": "master", "taught": [{"kind": "book", "ref": "mas.upsert", "probe": ""}]},
  "json-value": {"label": "JSON keeps lists and labelled values as text, which SQL functions build and read", "tier": "master", "taught": [{"kind": "book", "ref": "mas.json", "probe": ""}]},
  "index": {"label": "an index is a sorted list of values that leads to rows without reading the whole table", "tier": "master", "taught": [{"kind": "book", "ref": "mas.indexes", "probe": ""}]},
  "query-plan": {"label": "EXPLAIN QUERY PLAN says whether SQLite scans a table or searches an index", "tier": "master", "taught": [{"kind": "book", "ref": "mas.indexes", "probe": ""}]}
}
```

The 76 rows that are there each get one more place, `{"kind": "book", "ref": <section>, "probe": ""}`:

```json file=concepts-places
{
  "beg.tables": ["table", "row", "column"],
  "beg.asking": ["query", "select", "from", "semicolon", "keywords"],
  "beg.star": ["star", "schema"],
  "beg.where": ["where", "equals"],
  "beg.values": ["string-literal", "number"],
  "beg.clause-order": ["clause-order"],
  "beg.tasks": ["task-words"],
  "intro.columns": ["column-list"],
  "intro.sorting": ["order-by", "ascending", "descending"],
  "intro.comparing": ["comparison"],
  "intro.distinct": ["distinct"],
  "intro.counting": ["count-star", "evaluation-order"],
  "intro.calculating": ["arithmetic-operator", "column-alias"],
  "ama.and-or": ["and-condition"],
  "ama.ranges": ["between", "in-list"],
  "ama.patterns": ["like-pattern", "not-like", "case-folding"],
  "ama.null": ["null", "is-null"],
  "ama.aggregates": ["aggregate"],
  "ama.limit": ["limit"],
  "ama.case": ["case-when", "truth-value"],
  "int.keys": ["foreign-key", "qualified-name"],
  "int.join": ["join"],
  "int.three-tables": ["join-chain", "table-alias"],
  "int.groups": ["group-by"],
  "int.having": ["having"],
  "int.left-join": ["left-join", "count-column"],
  "int.rounding": ["round", "order-by-aggregate"],
  "exp.subqueries": ["subquery", "scalar-subquery"],
  "exp.derived-tables": ["derived-table"],
  "exp.exists": ["exists", "correlated-subquery"],
  "exp.coalesce": ["coalesce"],
  "exp.conditional-counting": ["sum-case"],
  "exp.union": ["union", "union-all"],
  "exp.windows": ["window-function", "window-order"],
  "exp.ranking": ["rank", "dense-rank", "row-number"],
  "exp.partitions": ["partition-by"],
  "exp.ranking-groups": ["window-over-groups"],
  "mas.cte": ["cte", "chained-ctes"],
  "mas.cross-join": ["cross-join"],
  "mas.self-join": ["self-join", "unique-pairs"],
  "mas.running": ["running-total"],
  "mas.whole-window": ["empty-window", "ntile"],
  "mas.pivot": ["pivot"],
  "mas.recursive": ["recursive-cte", "stop-condition"]
}
```

Run this in the root of the repo when SN1 is done. It writes the two files, the rows and places in `concepts.json`, and the new sections and three wordings in `glossary/sql/beg.md` (without them the build warns: B11, a word before its home).

```python
import json, re
from pathlib import Path
spec = Path('docs/v5/BOOK-SQL.md').read_text(encoding='utf-8')
data = dict(re.findall(r'(?ms)^```json file=(\S+)\n(.*?)^```$', spec))
put = lambda f, t: (Path(f).parent.mkdir(parents=True, exist_ok=True), Path(f).write_text(t, encoding='utf-8', newline='\n'))
for f in data:
    if '/' in f: put(f, data[f])
home = {c: s for s, cs in json.loads(data['concepts-places']).items() for c in cs}
f = 'src/content/concepts.json'
lines = Path(f).read_text(encoding='utf-8').split('\n')
a = lines.index('"sql": {'); z = lines.index('},', a); out = []
for line in lines[a + 1:z]:
    (k, e), = json.loads('{' + line.strip().rstrip(',') + '}').items()
    e['taught'] += [{'kind': 'book', 'ref': home[k], 'probe': ''}]
    out.append((k, e))
out += json.loads(data['concepts-new']).items()
lines[a + 1:z] = ',\n'.join('  ' + json.dumps(k) + ': ' + json.dumps(e, ensure_ascii=False) for k, e in out).split('\n')
put(f, '\n'.join(lines))
f = 'src/content/glossary/sql/beg.md'
t = re.sub(r'(?m)^(id: (\S+)\n(?:.+\n)*?section: ).+$', lambda m: m[1] + home[m[2]], Path(f).read_text(encoding='utf-8'))
for old, new in (('Every row is one thing and every column is', 'Each row is one thing and each column is'),
                 ('The line with the column names does', 'The line of names at the top does'),
                 ('or a star for all of them.', 'or a [[star]] for all of them.')):
    assert t.count(old) == 1, old
    t = t.replace(old, new)
put(f, t)
```
