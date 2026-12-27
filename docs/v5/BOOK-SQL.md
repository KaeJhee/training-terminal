# The SQL book

This file holds only what differs from [BOOK-CPP.md](BOOK-CPP.md). Voice, section shape, leak rules, glossary schema, reviews and hand-back (B10-B17, B20-B36, B51-B52, B60-B64) are the same rules here. Read `cpp` as `sql` in file names and commands. One release holds all seven books, so nothing below is for later.

## 1. What is different

| id | Difference | Instead of |
|---|---|---|
| SB1 | Prose target 13,300 words, a chapter 10% and a section 20% either way (B2, B10). | 14,000 to 20,000 |
| SB2 | **A cell runs.** The button says RUN and the answer is real. The welcome page says so in one sentence. A cell compares rows (section 7). No sentence may say "recorded from a compiler". | cells that are read, with recorded output |
| SB3 | Every cell starts from fresh tables. A reader who deletes all finds gets them back at the next RUN. `mas.changing` says so, and it is why the reader may break things. | nothing to break |
| SB4 | The diagram is the table: rows fade, find a partner, walk to a pile. Boxes and arrows only where a table cannot show it. | boxes, arrows, stacks |
| SB5 | The engine is SQLite. Where PostgreSQL does it differently, one sentence says so, at the place in section 5. Never "in every database" unless it is standard SQL. | common compilers |
| SB6 | Chapters 1 and 2 use one table at a time. `NULL` is on the screen from `beg.star` on (the suitcase has no colour, the parrot no worth). Until `ama.null` a section names it only as `[[null]]`, in one sentence, or picks rows without it. | |
| SB7 | Dates are text from the first page (`'2026-03-04'`). Why they compare and sort is told in `ama.ranges`, where the first `BETWEEN` needs it. | |
| SB8 | Code is at most **34** characters wide (B80, a phone), in widgets too. The tables below write a short query on one line; on the page it stands on several. Keywords in capitals, names in small letters, one clause a line, a semicolon at the end. `intro.counting` says once "round brackets, also called parentheses". | |
| SB9 | Too many widgets for the prose of a section (B3)? The second predict goes first, then the second spot. Never the cell, never the first scene. | |

## 2. Table of contents

How to read the tables: BOOK-CPP.md section 3. *Concepts* have their one home there. *Questions* come after everything they need, checked in section order and not only by tier. In the checkpoint, the right answer stands in brackets.

58 sections (52 and 6 recaps), 114 concepts (76 there today and 38 new), 85 glossary entries, 13,150 words in sections and recaps + 150 on the welcome page = **13,300**. Planned widgets: 45 scenes, 7 anatomies, 49 predicts, 27 spots and at least 50 cells to run, and a checkpoint in every section but the recaps.

The welcome page (150 words): what a database is for, the office of section 6, the promise that nothing can break, and the RUN button.

### Chapter 1: Absolute Beginner (`beg`, 2,060 words)

From a grid on paper to a query with one test, and a calm look at the first error.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 1.1 | `beg.tables`<br>What a table is | Say what a row, a column and a table are, and find one fact in a grid. | table, row, column | 250 | scene `one-find` (4 steps, `table` with four finds): the whole grid, one row lit, the column `colour` alone (a mark lights a whole row, never a column), the place where they meet; cell: press RUN on `SELECT * FROM stations;` and read the grid | none | choose: what one row of `finds` tells you (all about one thing that was found); choose: which column says what colour it is (`colour`); choose: does the line of names at the top count as a row? (no) |
| 1.2 | `beg.asking`<br>Asking a question | Read a query aloud as a wish, and write one that asks for a single column. | query, select, from, semicolon, keywords, declarative | 270 | anatomy: `SELECT thing FROM finds;` in four pieces; cell: the names of all stations; spot: the query that lost its `FROM`: `SELECT thing` and below it `finds`, with `because: stops elsewhere` and `fixed: FROM finds` | none | choose: what a query tells the computer (what you want to see, not how to fetch it); fill: the word between the column and the table (`FROM`); choose: does `select thing from finds;` work too? (yes, capitals are for the reader) |
| 1.3 | `beg.star`<br>Everything, please | Ask for every column, and find out which tables and columns there are. | star, schema | 210 | scene `four-tables` (4 steps, `tile`): the four tables of the office with their column names; predict (`asks: columns`): which columns `SELECT * FROM finds;` shows (all six; the options are lists of names); cell to play with, without a task: everything in `claims`, then another table. The word NULL is on the screen here for the first time: one sentence and a link to `ama.null` | none | choose: what the star stands for (every column); predict (`asks: rows`): how many rows `SELECT * FROM stations;` gives (5); fill: the sign for every column (`*`) |
| 1.4 | `beg.where`<br>Keeping some rows | Keep the rows that pass a test on a number. | where, equals | 280 | scene `sieve` (3 steps, `table` with `where station_id = 3` and the live number): four of the finds (a phone shows no more beside the live number), rows that fail fade and leave, "2 of 4 rows stay"; predict: what `WHERE station_id = 4` keeps (false teeth); cell: the things found at station 2 | none | predict: `SELECT thing FROM finds` with `WHERE id = 5;` (parrot); choose: what happens to the rows that fail (they stay in the table and are not in the answer); fill: the word in front of the test (`WHERE`) |
| 1.5 | `beg.values`<br>Words and numbers | Know which values need quotes, and that text must match letter for letter. | string-literal, number, column-type | 250 | predict (`asks: rows`): how many rows `WHERE thing = 'umbrella'` keeps (3, not 4: Wilf wrote one with a capital); spot: `colour = red` without quotes, with the real message; cell: what came in on `'2026-03-04'` | none | choose: which value needs quotes, `40` or `Mirrow`; predict (`asks: rows`): how many rows `colour = 'Red'` keeps (0); spot: the closing quote that is missing |
| 1.6 | `beg.clause-order`<br>Everything in its place | Put the parts in the order SQL wants, over several lines, with a note for people. | clause-order, sql-comment | 220 | anatomy: a four-line query with a comment, line by line; predict: `WHERE` in front of `FROM` (an error); predict: `WHERE colour = 'blue' -- or red` (left glove: the rest of the line is a note); cell `cut-up`: three lines in the wrong order, to be put right | none | choose: the order of the three parts; choose: what SQL does with a line that starts with `--` (it skips it) |
| 1.7 | `beg.errors`<br>When SQL says no | Read a message from SQLite, look in the right place, and tell an error from an empty answer. | error-message, empty-answer | 260 | a block with the real message `no such table: stashuns`; two spots: `near "finds": syntax error` after a misspelt `FROM`, `unrecognized token` for a quote that never closes; cell: repair a query with a misspelt column | none | choose: what `no such column: nme` asks you to check (the spelling of the name); choose: where to look when a message says `near "finds"` (at that word, and just before it); choose: what no rows and no message means (nothing passed the test) |
| 1.8 | `beg.tasks`<br>Reading a task | Turn a task in plain words into a query, one phrase at a time. | task-words | 230 | scene `task-to-query` (4 steps, `tile`): the table, the columns, the test, the finished query; cell: the stations with two platforms, all columns; cell: the things of one colour, one column | `sql_intro_01`, `sql_intro_02`, `sql_intro_05`, `sql_intro_06`, `sql_intro_09` | choose: what "show all columns" becomes (the star); choose: which phrase of a task becomes the test; fill: the value of the test, from a task about Mirrow |
| 1.9 | `beg.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `sql_beg_*` items and the exam | none |

### Chapter 2: Introductory (`intro`, 1,580 words)

Choose, sort, compare, count, and work out a column that is in no table.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 2.1 | `intro.columns`<br>Choosing your columns | Name the columns you want, in the order you want. | column-list | 230 | predict (`asks: columns`): `SELECT platforms, name FROM stations;`; spot (`because: wrong result`): no comma behind `SELECT thing`, with `colour` on the next line, which gives one column with the wrong name; cell: who claimed something from clerk 1, and when | `sql_intro_03` | predict: the first row of `SELECT colour, thing FROM finds WHERE id = 9;` (red, garden gnome); spot: the comma too many; choose: what decides the order of the columns (the list after `SELECT`) |
| 2.2 | `intro.sorting`<br>Putting rows in order | Put the answer in order, both ways, and settle ties with a second column. | order-by, ascending, descending, row-order, sort-tie | 290 | scene `queue` (4 steps, `table`): finds 8 to 11 as stored, by worth going down, by day with two ties, the ties settled by a second column; predict: the worth of the finds of station 3, going up (2 9 9); cell: the stations, most platforms first, ties by name | `sql_intro_08` | choose: in which order rows come without `ORDER BY` (none is promised); choose: which way `DESC` goes (down, from the highest); spot: `ORDER BY` in front of `WHERE` |
| 2.3 | `intro.comparing`<br>More, less, and not the same | Ask for more, less, at least, at most and not the same. | comparison, not-equal | 230 | scene `edge` (3 steps, `table` with `where worth >= 9` and the live number): 9 goes with `>` and stays with `>=`; predict (`asks: rows`): the stations with more than 2 platforms (1); cell: every station but Mirrow | none | choose: the sign for "at least 15" (`>=`); predict (`asks: rows`): the stations with `platforms <= 2` (4); choose: what `<>` asks (are they different?) |
| 2.4 | `intro.distinct`<br>Each value once | List each different value once, and know that the whole row counts. | distinct | 200 | scene `stamp-once` (4 steps, `table`): a repeated row leaves; block: `SELECT DISTINCT claimant FROM claims;` (5 of 8); predict (`asks: rows`): the different colours of station 1 (4 of 5); cell: the different numbers of platforms | `sql_intro_07` | choose: what `DISTINCT` looks at when there are two columns (both together); predict (`asks: rows`): Mr Finch and his clerks, each pair once (2 of 3); spot: the second `DISTINCT` |
| 2.5 | `intro.counting`<br>How many? | Count rows, and say why the test comes before the count. | count-star, evaluation-order | 260 | scene `clicker` (4 steps, `table`, and a `box` in step 3: both at once are too tall for a phone): the test drops rows, then the rest are counted; predict: the count when no row passes (one row that says 0); cell `captain-moss`: how many claims Captain Moss made (2; a count of his fees gives 1) | `sql_intro_04`, `sql_intro_10` | predict: `SELECT COUNT(*) FROM stations WHERE platforms = 2;` (2); choose: which happens first, the test or the count (the test); choose: how many rows the answer has (one) |
| 2.6 | `intro.calculating`<br>A column that is not there | Work out a new column, name it, and avoid the lost half. | arithmetic-operator, integer-division, column-alias | 280 | scene `machine` (3 steps, `expr`): 15 / 2 for the gnome gives 7, 15 / 2.0 gives 7.5; cell to play with, without a task: the worth plus 2 crowns, where the reader changes the sum; spot (`because: wrong result`): the half that disappears | none | predict: `worth / 2` for a worth of 35 (17); choose: what `AS half` changes (the name in the answer, nothing in the table); choose: how to keep the part after the point (divide by `2.0`) |
| 2.7 | `intro.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `sql_intro_*` questions | none |

### Chapter 3: Amateur (`ama`, 2,170 words)

Several tests at once, text patterns, the empty place, and one number from many rows.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 3.1 | `ama.and-or`<br>Two tests at once | Join tests with AND, OR and NOT, and put brackets where you mean them. | and-condition, or-condition, logic-order | 280 | scene `two-gates` (5 steps, `table`): the same rows with and without brackets; predict: what is left without them (4 rows, with 2 black umbrellas nobody asked for); spot (`because: wrong result`): `colour = 'red' OR 'blue'`; cell: the green umbrella, by a second test | none | choose: which is worked out first, `AND` or `OR` (`AND`); predict: the rows for `colour = 'red' AND station_id = 3` (right glove, Umbrella); spot: `station_id = 4 OR 5`, which lets every row in |
| 3.2 | `ama.ranges`<br>From here to there, and lists | Test for a range with both ends, and for a list. | between, in-list, iso-date | 250 | scene `fence` (3 steps, `table`): 6 and 15 stay with `BETWEEN 6 AND 15`; predict (`asks: rows`): `BETWEEN 9 AND 2` (0, and no error); cell: the things that are blue or white, with `IN`; cell: what came in after 6 March. The text says why this works: a date is a text, it is compared from the left, and the year stands first | `sql_am_01`, `sql_am_02` | choose: do the two ends belong to the range? (yes, both); predict: the things found from the 4th to the 5th of March (parrot, right glove, false teeth); choose: which way of writing a date sorts by time (`2026-03-08`) |
| 3.3 | `ama.patterns`<br>Searching inside text | Find text that starts, ends or goes on in a certain way. | like-pattern, not-like, case-folding | 260 | anatomy: the pattern `'M_s%'` against Mrs Quince, `%` and `_` in turn; predict: `claimant LIKE 'M%'` (Mr Finch three times and Mrs Quince); block: `LIKE 'umbrella'` finds Wilf's capital (4 rows); cell: the claimants with M who are not a Mr | `sql_am_03`, `sql_am_06`, `sql_am_08` | choose: what `%` stands for (any text, also none); choose: which finds the capital in SQLite, `=` or `LIKE` (`LIKE`); predict (`asks: rows`): the stations with `LIKE '%ll%'` (2) |
| 3.4 | `ama.null`<br>The empty place | Say what NULL means, find it, and see which rows it hides. | null, is-null, unknown-value | 300 | scene `three-answers` (4 steps, `fork` and `table`): a test on the parrot comes out neither yes nor no, and the row leaves; predict (`asks: rows`): how many of 12 rows `colour <> 'red'` keeps (7: the suitcase is missing); spot (`because: wrong result`): `worth = NULL`; cell: the claims without a fee. The text names two reasons for an empty place: nobody knows (the parrot's worth), and there is none (Odile has no boss) | `sql_am_07` | choose: what NULL says (no value is there: unknown, not written down, or there is none); choose: how to ask for it (`IS NULL`); predict (`asks: rows`): `worth = NULL` (0) |
| 3.5 | `ama.functions`<br>Small tools for one value | Change one value at a time: capitals, length, joined text, a rounded number. | scalar-function, concatenation, round | 250 | scene `row-by-row` (3 steps): each station name goes through `UPPER` alone; predict: `colour \|\| ' ' \|\| thing` for the suitcase (NULL); cell: a label such as `red garden gnome` | none | choose: how many rows come out when five go into `LENGTH(name)` (five); predict: `ROUND(worth / 2.0, 2)` for the gnome (7.5: SQLite adds no zeros); fill: the sign that joins two texts (`\|\|`) |
| 3.6 | `ama.aggregates`<br>One number from many rows | Turn a whole column into its sum, average, lowest or highest. | aggregate | 250 | scene `press` (3 steps, `table` and `box`): the three claims of clerk 1 become one number, and the empty fee is stepped over; predict: the average fee (5.2: 26 shared by 5, not by 8); predict: the sum when no row passes (NULL, not 0); cell: what the finds of station 1 are worth together. One block rounds an average beside the highest worth, `ROUND(AVG(worth), 1)` and `MAX(worth)` (33.4 and 240): a tool of `ama.functions` around an aggregate | `sql_am_05`, `sql_am_09`, `sql_int_02`, `sql_int_08` | predict: `SELECT MAX(worth) FROM finds;` (240); choose: what `AVG` does with an empty place (leaves it out of the sum and of the number it divides by); choose: how many rows an aggregate gives without groups (one) |
| 3.7 | `ama.limit`<br>The top few | Show the first few rows of a sorted answer. | limit | 210 | predict: `ORDER BY worth LIMIT 1` (the parrot: NULL comes first in SQLite); cell: the two finds after the first two, with `OFFSET`; scene `scissors` (3 steps, `table`): sort first, cut after | `sql_am_04` | choose: which comes first, sorting or cutting (sorting); choose: what `LIMIT` without `ORDER BY` gives (some rows, which ones is not promised); spot: `LIMIT` in front of `ORDER BY` (the marked line is the one with `ORDER BY`, where SQLite stops) |
| 3.8 | `ama.case`<br>A label that depends | Give each row a label that depends on its values. | case-when, truth-value | 270 | scene `three-doors` (4 steps, `fork`): the first door that says yes wins; predict: a low test in front of a high one, so nothing reaches the second; cell: `busy` or `quiet` for a station, by platforms | `sql_am_10` | choose: which `WHEN` counts when two fit (the first); choose: what you get with no `ELSE` and no match (NULL); spot (`because: stops elsewhere`): the missing `END`. A block shows `worth > 30` as a column |
| 3.9 | `ama.recap`<br>Recap | Recall the chapter on one screen. | none new | 100 | none | the ten `sql_am_*` questions | none |

### Chapter 4: Intermediate (`int`, 1,990 words)

Facts that live in different tables, put side by side and then into piles.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 4.1 | `int.keys`<br>Tables that point at each other | Follow a number in one table to the row it names in another. | primary-key, foreign-key, qualified-name | 280 | scene `signpost` (4 steps, two `table` parts): the 2 on the gnome's row leads to Pell Bridge; cell: the name of station 4 | none | choose: why the office does not write the station's name on every row (it would have to be corrected in many places); choose: what a primary key promises (no two rows share it); predict: the station of the parrot, from two small grids (Mirrow) |
| 4.2 | `int.join`<br>Two tables side by side | Put two tables side by side, on the column that connects them. | join, row-fan-out | 320 | scene `pairing` (5 steps, two `table` parts, the pair marked as read): the parrot gets two, the gnome gets none; predict (`asks: rows`): all claims beside their finds (7: one claim has no find); spot (`because: wrong result`): `ON claims.id = finds.id`; cell: things found at stations with one platform | `sql_int_01` | choose: what `ON` says (which rows belong together); predict: the rows for a find with two claims (2); choose: what happens to a find without a claim in a plain `JOIN` (it is not in the answer) |
| 4.3 | `int.three-tables`<br>Three tables, short names | Go from table to table in one query, with short names. | join-chain, table-alias | 240 | scene `chain` (4 steps, three `table` parts): claim to find, claim to clerk; anatomy: `JOIN finds f ON f.id = c.find_id`; cell: which things from Mirrow have been claimed; spot: the full name used after an alias was given | `sql_int_09` | choose: how many `JOIN`s connect three tables (two); fill: the short name in front of a column; choose: where the alias is made (after the table's name) |
| 4.4 | `int.groups`<br>Rows in piles | Get one row for each pile instead of one for the whole table. | group-by, bare-column | 310 | scene `piles` (4 steps, `table`): the rows of each pile are marked in turn, then each pile gives one row; predict (`asks: rows`): how many piles `GROUP BY colour` makes (7: the suitcase without a colour is one); spot (`because: wrong result`): `thing` beside a count; block: the dearest find of each station by name, from a join in piles; cell: how often each person came | `sql_int_03`, `sql_int_04` | choose: how many rows the answer has (one for each pile); predict: the count for `red` (4); choose: which column may stand beside `COUNT(*)` (the one you group by) |
| 4.5 | `int.having`<br>Tests for whole piles | Test the piles, after the rows have been tested. | having | 240 | scene `two-sieves` (4 steps, `table`): `WHERE` drops rows, then piles, then `HAVING` drops piles; spot: `WHERE COUNT(*) > 1` as the last line of the query, with the real message; predict: which stations have more than 50 crowns of finds (Pell Bridge); cell: days with fewer than two finds (no clerk has exactly two claims, so the clerks could not tell `<` from `<=`) | `sql_int_10`, `sql_exp_02` | choose: what `HAVING` tests (a pile); choose: where `worth > 5` for single rows belongs (`WHERE`); predict: who came more than twice (Mr Finch) |
| 4.6 | `int.left-join`<br>Rows without a partner | Keep the rows without a partner, count them right, and find them. | left-join, count-column, unmatched-rows | 310 | scene `empty-chair` (4 steps, two `table` parts): Tolling Halt stays with an empty right side; predict: `COUNT(*)` and `COUNT(f.id)` for Tolling Halt (1 and 0); spot (`because: wrong result`): the test on the right table in `WHERE`; two blocks: a plain `LEFT JOIN` first, then the test for red behind `ON`; cell: stations where nothing was ever found | `sql_int_05`, `sql_int_06` | choose: what stands in the right half of a row without a partner (NULL); choose: Crab End has one find, false teeth. What do `COUNT(*)` and `COUNT(f.id)` give, and why? (1 and 1: this row has a partner); spot: the `WHERE` that turns the join back into a plain one |
| 4.7 | `int.order-of-work`<br>Sorted piles, and who works when | Sort piles by their sum, and see all parts of a query in the order they work. | order-by-aggregate | 200 | scene `assembly-line` (6 steps, `tile`): FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, each with what it hands on; predict: the first pile when sorted by sum, the highest first (Pell Bridge, 295); cell: the average worth for each station, one digit, highest station first (the average fees are too round to show `ROUND`) | `sql_int_07`, `sql_mas_10` | choose: where `ORDER BY SUM(worth)` stands (at the end, behind `GROUP BY`); predict: the first pile when the lowest sum comes first (station 1, 17); choose: which works first, `HAVING` or `ORDER BY` (`HAVING`) |
| 4.8 | `int.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `sql_int_*` questions | none |

### Chapter 5: Experienced (`exp`, 2,330 words)

A query inside a query, and a column that can see the other rows.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 5.1 | `exp.subqueries`<br>A query inside a query | Use the answer of one query as a value in another. | subquery, scalar-subquery | 250 | scene `inner-first` (3 steps, `expr`, then a live `where`): the brackets become 33.36, then the rows are tested; spot (`because: wrong result`): `=` with an inner query of several rows, where SQLite quietly takes one; cell: finds worth less than the average | none | choose: which query is answered first here (the inner one); predict: the things worth as much as the dearest one (tuba); choose: how many values the brackets may give after `=` (one) |
| 5.2 | `exp.derived-tables`<br>Asking the answer | Ask a question about the answer of another query. | derived-table | 210 | scene `answer-as-table` (4 steps, `table`): the counts per station become a small table, then one number; cell: how many claims a clerk takes on average and at most (2 and 3; the average alone is also the average of `clerk_id`); a block with `error=`: `MAX(COUNT(*))` in one go, and what SQLite says | `sql_exp_03` | choose: where the inner query stands (after `FROM`); predict: the highest of the counts 5, 3, 3, 1 (5); choose: why a plain `MAX(COUNT(*))` is refused (one step cannot do both) |
| 5.3 | `exp.exists`<br>Is there any? | Ask for each row whether a partner exists, and avoid the trap in NOT IN. | exists, correlated-subquery, not-in-null | 280 | scene `knock` (5 steps, two `table` parts): each find knocks on claims, a yes ends the search; predict (`asks: rows`): how many rows `NOT IN` gives with a NULL in its list (0; `NOT EXISTS` gives 6); cell: the clerks who once took a fee above 5 | `sql_exp_10` | choose: what `EXISTS` looks at (whether there is a row, not what is in it); choose: what ties the inner query to the outer row (the test on the outer row's id); choose: why `NOT IN` found nothing (its list held a NULL) |
| 5.4 | `exp.coalesce`<br>A spare for nothing | Show something else where nothing is known. | coalesce | 170 | predict: the lowest fee with the spare 0 (0) and without (1); cell: the worth of each find of station 1, with 0 for the parrot; the text sets `COALESCE(AVG(fee), 0)` (5.2) beside `AVG(COALESCE(fee, 0))` (3.25), and says which question each one answers; neither is wrong in itself, and with `SUM` both would give 26 | `sql_exp_07` | choose: what `COALESCE(a, b)` gives when `a` is 7 (7); predict: `COALESCE(NULL, NULL, 'shelf')` beside a column (shelf); choose: does it change the table? (no) |
| 5.5 | `exp.conditional-counting`<br>Counting with CASE | Count several kinds in one pass over the piles. | sum-case, filter-clause | 200 | scene `ones-and-zeros` (4 steps, `table`): each row becomes 1 or 0, then the column is added up; the text gives `FILTER`; cell: the claims without a fee for each clerk, where `WHERE` would lose clerk 3 | `sql_exp_09` | choose: what the `ELSE 0` is for (a row that does not count adds nothing); predict: the sum of 1, 0, 1, 1 (3); choose: why not `WHERE` (it would drop the rows for the other counts too) |
| 5.6 | `exp.union`<br>Two answers, one list | Put two answers under each other, or compare them. | union, union-all, except-intersect | 230 | scene `stack-of-answers` (4 steps, `table`): two lists, joined, repeats leave; predict (`asks: rows`): `UNION ALL` for the colours of stations 1 and 3 (8), and the text gives `UNION` beside it (4); spot: two halves with a different number of columns (`because: stops elsewhere`); cell: finds that are in no claim, with `EXCEPT` | `sql_exp_08` | choose: which keeps repeats (`UNION ALL`); choose: what both halves must share (the number of columns); choose: does `UNION` sort? (it promises no order) |
| 5.7 | `exp.windows`<br>A column that looks around | Add a column that looks at other rows and keep every row. | window-function, empty-window, window-order | 270 | first the easy one, `OVER ()`: the same number beside every row; then `ORDER BY` inside the brackets; scene `glance-up` (4 steps, `table`): `MIN(worth)` with an order inside sees only the rows up to its own, the cheapest so far; predict (`asks: rows`): how many rows come back with `COUNT(*) OVER ()` for station 2 (3, not 1); spot: a window function in `WHERE`, as the last line of the query, with the real message; cell: each find of station 2 beside the lowest worth there (15, not the lowest of all) | none | choose: what empty brackets after `OVER` mean (all rows of the answer); choose: what the `ORDER BY` inside `OVER` is for (what counts as before); choose: where a window function may stand (after `SELECT` or in `ORDER BY`) |
| 5.8 | `exp.ranking`<br>First, second, second, fourth | Number rows, with and without shared places. | rank, dense-rank, row-number | 220 | scene `podium` (4 steps, `table`): two finds of the same worth, and the three ways to number them; cell: a rank by worth, dearest first | `sql_exp_04` | choose: which one leaves a gap (`RANK`); choose: which one gives equal rows different numbers (`ROW_NUMBER`); predict: the ranks for 9, 6, 6, 2 going down (1, 2, 2, 4) |
| 5.9 | `exp.partitions`<br>A fresh start for each group | Start the count again for each group, and keep the top of each. | partition-by, top-per-group | 230 | scene `pages` (3 steps, `table`): one numbering for each station; spot: a test on the number in the same query's `WHERE`; predict: `COUNT(*) OVER` and `(PARTITION BY station_id)`, on two lines, for Fennel Road (3 on each of 3 rows); block: the latest find of each station; cell `second-each`: the second find of each | `sql_exp_06` | choose: how `PARTITION BY` differs from `GROUP BY` (every row stays); predict: the numbers for two groups of two rows (1, 2, 1, 2); choose: how to keep only the first of each (test the number in an outer query) |
| 5.10 | `exp.ranking-groups`<br>Ranking the piles | Rank piles by what they add up to. | window-over-groups | 180 | scene `piles-then-places` (3 steps, `table`): group first, number after; block: people by their first visit; cell: clerks by their latest claim | `sql_exp_01`, `sql_exp_05` | choose: which works first, `GROUP BY` or the window (`GROUP BY`); choose: what one row is by then (a pile); predict: the ranks for sums 9, 4, 4 (1, 2, 2) |
| 5.11 | `exp.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `sql_exp_*` questions | none |

### Chapter 6: Master (`mas`, 3,020 words)

Queries built from named steps, rows that lead to rows, and at last the ways to change what is stored.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 6.1 | `mas.cte`<br>Steps with a name | Give a step a name and read a long query from top to bottom. | cte, chained-ctes | 250 | scene `named-steps` (3 steps, `table`): the step `busy` filled, then used; anatomy: `WITH name AS ( ... )`; cell: the stations with more finds than the average of those that sent any; spot: the second `WITH` | `sql_mas_01` | choose: how long a named step lives (for this one statement); fill: the word that starts it (`WITH`); choose: is it always faster than a subquery? (no, it is for the reader) |
| 6.2 | `mas.cross-join`<br>Everybody meets everybody | Pair every row with every row, on purpose. | cross-join | 190 | scene `handshakes` (3 steps, two `table` parts): 2 stations and 3 clerks make 6 rows, so that it fits a phone; the block has 4 clerks and 8 rows; predict (`asks: rows`): 5 stations and 4 clerks (20); spot (`because: wrong result`): the join that lost its `ON` | `sql_mas_02` | predict (`asks: rows`): 3 stations and 4 clerks (12); choose: when it is useful with one single row on one side (that row then stands beside every other); choose: what a `JOIN` without `ON` does in SQLite (pairs everything) |
| 6.3 | `mas.self-join`<br>One table, twice | Use one table in two roles. | self-join, unique-pairs | 240 | scene `two-copies` (5 steps, two `table` parts): left gloves here, right gloves there, one red pair; predict (`asks: rows`): the pairs when only `l.thing = r.thing` is asked for the two left gloves (4: each also meets itself); cell: the clerks whose boss is Odile Plum | `sql_mas_03` | choose: why both copies need a short name (or no one knows which is meant); choose: what `l.id < r.id` prevents (a row with itself, and each pair twice); predict: the boss of Wilf Oakes, from the grid (Bram Tully) |
| 6.4 | `mas.row-subqueries`<br>A small question for each row | Fetch one value for each row with a small query after SELECT. | subquery-column | 190 | scene `errand` (4 steps, two `table` parts): for each station a trip to finds; predict: the value for Tolling Halt (NULL); cell: what each clerk took in fees | `sql_mas_06` | choose: how often the inner query is asked (once for each outer row, as far as the meaning goes); choose: what it gives when it finds no row (NULL); choose: why no station is lost (nothing was joined) |
| 6.5 | `mas.running`<br>Adding up as you go | Add up as you go, and decide what happens on equal days. | running-total, window-frame | 230 | scene `cash-box` (4 steps, `table`): the box starts with 5 crowns (the plain running sum is a near copy of `sql_mas_04`) and grows row by row, the empty fee changes nothing; predict: a count by day without `ROWS` (2, 2, 4, 4); block: the same count with `ROWS UNBOUNDED PRECEDING` (1, 2, 3, 4); cell: a running count of claims | `sql_mas_04` | predict: the running sum of 1, 3, 1 (1, 4, 5); choose: what `ROWS` changes (equal rows no longer count together); choose: what the last row holds (the whole sum) |
| 6.6 | `mas.whole-window`<br>Each row, its neighbours and the whole | Look at the row before or after, set a row against all the others, and cut rows into equal parts. | lag-lead, ntile | 230 | scene `look-back` (3 steps, `table`): each find of station 2 looks at the day of the one before it, and the first finds nobody; the text gives `LEAD` one sentence; predict: the group sizes of `NTILE(3)` for 7 rows (3, 2, 2); cell: beside each find of station 3, what the other finds there are worth together (11, 18, 11), with `OVER ()` from `exp.windows` | `sql_mas_05`, `sql_mas_09` | choose: what `LAG` gives on the first row (NULL); predict: `NTILE(2)` for three rows (1, 1, 2); choose: which groups get the extra rows (the first ones) |
| 6.7 | `mas.pivot`<br>Rows into columns | Turn values that stand under each other into columns side by side. | pivot | 190 | scene `turn-the-table` (3 steps, `table`): gloves and umbrellas move from rows to columns; cell: red and green finds in one row (4 and 2) | `sql_mas_08` | choose: what decides the number of columns (you, by writing each one); choose: what happens to a kind you did not write (it is not shown); predict: a count of 1 and 0 values |
| 6.8 | `mas.recursive`<br>A query that feeds itself | Let a query use its own last rows, and make sure it stops. | recursive-cte, stop-condition, hierarchy | 270 | scene `countdown` (5 steps, `table`): 10, 7, 4, 1; anatomy: the start, `UNION ALL`, the step, the stop; a free cell to take the brake out; block: the clerks level by level from Odile Plum | `sql_mas_07` | choose: which row starts it (the query before `UNION ALL`); choose: what happens without the stop (it does not end by itself; this page stops it after 4 seconds); predict: `n * 2` while `n < 20`, from 2 (2, 4, 8, 16, 32) |
| 6.9 | `mas.creating`<br>A shelf of your own | Make a table and put rows in it. | create-table, insert | 170 | scene `empty-shelf` (3 steps, `table`): the names of the columns and no row, then two rows arrive; spot: an `INSERT` with one value for two columns, with the real message; cell: put a third thing on the shelf and show the three names, from A to Z | none | choose: what a new table holds (no rows); choose: what decides which value goes where (the order of the columns); choose: is your table there at the next RUN? (no, each RUN starts from fresh tables) |
| 6.10 | `mas.changing`<br>Changing what is stored | Change rows, remove rows, and keep a way back. | update, delete, transaction | 230 | scene `three-changes` (3 steps, `table`): a bad `UPDATE`, and `ROLLBACK` takes it back; spot (`because: danger`): `UPDATE` without `WHERE`; predict: the highest worth after `BEGIN`, a bad `UPDATE` and `ROLLBACK` (240); cell: remove the two red gloves, count the rest and add up its worth (10, 363) | none | choose: what `DELETE FROM finds;` removes (every row; the table stays); choose: the habit before a `DELETE` (run a `SELECT` with the same `WHERE`); choose: what `ROLLBACK` does (takes back all since `BEGIN`) |
| 6.11 | `mas.upsert`<br>Rules at the door | Let the table refuse bad rows, and add or change in one go. | constraint, upsert, returning | 210 | a block with `error=`: a row without its platforms, and what SQLite says (`NOT NULL constraint failed: stations.platforms`); block: the tally of gloves after the second insert (2), with `tally.n + excluded.n`, because PostgreSQL finds a bare `n` ambiguous; anatomy `upsert-pieces`: Wilf gets a new boss; cell: station 1, Mirrow, gets 9 platforms, whether it exists or not (`ON CONFLICT (id)`: the names of `stations` have no `UNIQUE` rule, so `(name)` is refused, and the text says so) | none | choose: who checks a `NOT NULL` rule (the table, on every insert and update); choose: what `excluded.n` is (the value of the row that was refused); choose: what `RETURNING` shows (the rows that were touched) |
| 6.12 | `mas.json`<br>Labels inside one box | Store a small list in one place, build one and read one. | json-value | 200 | scene `box-in-a-box` (3 steps, `table`, `tile`): the numbers of Mr Finch's three claims become one list, `[1,3,5]`; predict: `->>` and `->` on the same label (tuba, and "tuba" with its quotes); cell: a label for the gnome with `JSON_OBJECT` | none | choose: how SQLite keeps it (as text); choose: what `->>` gives for a label that is not there (NULL); choose: when a table is better (when you want to search or join on the parts) |
| 6.13 | `mas.indexes`<br>How the answer is found | Read whether SQLite walks through a table or looks things up. | index, query-plan | 200 | scene `card-index` (4 steps, `table`): walking past the rows, then a sorted list that leads to one; the plan with the index is a free cell (as a block it is wider than a phone); the plan has four columns, such as `3`, `0`, `61` and the sentence; the text says that only the last one matters here; spot (`because: wrong result`, `output:` is the plan of the repaired query): the function around the column, which makes it scan again | none | choose: the word in the plan before and after the index (`SCAN`, `SEARCH`); choose: does it change the answer? (no, only the way there); choose: what an index costs (room, and work on every change) |
| 6.14 | `mas.recap`<br>Recap | Recall the chapter on one screen (all 13 sections, two links in a line), say where SQLite is to be had at home and how to start it (Windows, Mac, Linux), and say goodbye to the office. | none new | 220 | none | the ten `sql_mas_*` questions | none |

## 3. Every question has a home

Checked by script against `assumes` of `concepts.json`: 50 questions, each once, 0 concepts missing, 0 taught later than the section a question is tried after. `sql_int_02`, `sql_int_08` and `sql_mas_10` are ready before their tier ends or starts; `sql_exp_02` too. They may stand there as "where this leads" (BOOK-CPP.md 3) and come back in their own recap. The script compares lists; K5 of LEARNING.md reads the keys for concepts nobody listed.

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
| `sql_int_08` | `ama.aggregates` | aggregate (`ama.aggregates`); round (`ama.functions`); select, from (`beg.asking`) |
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
| `sql_int_07` | `int.order-of-work` | order-by-aggregate (`int.order-of-work`); group-by (`int.groups`); aggregate (`ama.aggregates`); order-by, descending (`intro.sorting`); column-list (`intro.columns`) |
| `sql_mas_10` | `int.order-of-work` | order-by-aggregate (`int.order-of-work`); group-by (`int.groups`); join-chain (`int.three-tables`); foreign-key, qualified-name (`int.keys`); limit (`ama.limit`); aggregate (`ama.aggregates`); order-by, descending (`intro.sorting`); column-list (`intro.columns`) |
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
| `sql_mas_09` | `mas.whole-window` | empty-window, window-function (`exp.windows`); aggregate (`ama.aggregates`); arithmetic-operator, column-alias (`intro.calculating`); column-list (`intro.columns`) |
| `sql_mas_08` | `mas.pivot` | pivot (`mas.pivot`); sum-case (`exp.conditional-counting`); case-when (`ama.case`); aggregate (`ama.aggregates`); column-alias (`intro.calculating`); column-list (`intro.columns`); string-literal (`beg.values`); equals (`beg.where`) |
| `sql_mas_07` | `mas.recursive` | recursive-cte, stop-condition (`mas.recursive`); cte (`mas.cte`); union, union-all (`exp.union`); subquery (`exp.subqueries`); arithmetic-operator, column-alias (`intro.calculating`); comparison (`intro.comparing`); where (`beg.where`) |

## 4. Glossary terms

Rules B20-B28. The 16 entries of `src/content/glossary/sql/beg.md` stay, with their aliases, and move to the book sections below. 69 are new. The entry's text for chapters 1-6 is written by the writer of the section, in the part file of the chapter. Examples in entries use the garage or the office; run by the gate either way.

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
| `intro.sorting` | 2: order-by (also ascending, descending, sort-tie, order-by-aggregate @ int.order-of-work), row-order |
| `intro.comparing` | 1: comparison (also not-equal) |
| `intro.distinct` | 1: distinct |
| `intro.counting` | 1: count-star (also count-column @ int.left-join) |
| `intro.calculating` | 3: arithmetic-operator, integer-division, column-alias |
| `ama.and-or` | 1: and-condition (also or-condition, logic-order) |
| `ama.ranges` | 3: between, in-list, iso-date |
| `ama.patterns` | 2: like-pattern (also not-like), case-folding |
| `ama.null` | 2: null (also is-null), unknown-value |
| `ama.functions` | 3: scalar-function, concatenation, round |
| `ama.aggregates` | 1: aggregate |
| `ama.limit` | 1: limit |
| `ama.case` | 2: case-when, truth-value |
| `int.keys` | 3: primary-key, foreign-key, qualified-name |
| `int.join` | 1: join (also row-fan-out) |
| `int.three-tables` | 2: join-chain, table-alias |
| `int.groups` | 1: group-by (also bare-column) |
| `int.having` | 1: having |
| `int.left-join` | 1: left-join (also unmatched-rows) |
| `exp.subqueries` | 1: subquery (also scalar-subquery, subquery-column @ mas.row-subqueries) |
| `exp.derived-tables` | 1: derived-table |
| `exp.exists` | 2: exists (also not-in-null), correlated-subquery |
| `exp.coalesce` | 1: coalesce |
| `exp.conditional-counting` | 2: sum-case, filter-clause |
| `exp.union` | 2: union (also union-all), except-intersect |
| `exp.windows` | 1: window-function (also empty-window, window-order, window-over-groups @ exp.ranking-groups) |
| `exp.ranking` | 1: rank (also dense-rank, row-number) |
| `exp.partitions` | 1: partition-by (also top-per-group) |
| `mas.cte` | 1: cte (also chained-ctes) |
| `mas.cross-join` | 1: cross-join |
| `mas.self-join` | 1: self-join (also unique-pairs) |
| `mas.running` | 2: running-total, window-frame |
| `mas.whole-window` | 2: lag-lead, ntile |
| `mas.pivot` | 1: pivot |
| `mas.recursive` | 2: recursive-cte (also stop-condition), hierarchy |
| `mas.creating` | 2: create-table, insert |
| `mas.changing` | 3: update, delete, transaction |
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
| 43 | upsert is standard SQL | `ON CONFLICT` comes from PostgreSQL and SQLite took it over; the statement of the standard is `MERGE` | SQLite lang_upsert |
| 44 | `DELETE FROM t` deletes the table | every row; the table stays. `DROP TABLE` removes it | SQLite lang_delete |
| 45 | an index makes queries faster | some reads; it costs room and work on every change, and a function around the column can make it useless | SQLite queryplanner |
| 46 | `COALESCE(AVG(x), 0)` and `AVG(COALESCE(x, 0))` are the same | the first says what to show when there is no value at all, the second counts every empty place as 0 | proved: 5.2 and 3.25 (`exp.coalesce`) |
| 47 | `UNION` puts columns of the same name together | it goes by position; swapped columns give no error and a mixed list | proved: `umbrella, black` above `gold, tuba` (`exp.union`) |
| 48 | `GROUP BY` sorts the piles | it often looks so; only `ORDER BY` promises it | SQLite lang_select (`int.groups`) |
| 49 | `LAST_VALUE` gives the last value of all | with only `ORDER BY` the window ends at the current row, so it gives that row's value | proved: 2, 9, 11 (`exp.windows`; the book does not use it) |
| 50 | dividing by zero is an error | in PostgreSQL; in SQLite `5 / 0` is NULL | proved (`intro.calculating`) |
| 51 | `worth * 2 AS worth` changes `worth` for the rest of the query | `WHERE worth > 200` still tests the stored column, `ORDER BY worth` sorts by the new one; give the new column a name of its own | proved (`intro.calculating`) |
| 52 | numbers in quotes compare like numbers | as texts, letter by letter: `'10' < '9'` is true | proved (`ama.ranges`) |
| 53 | `ON CONFLICT` catches any refusal | only that of a `UNIQUE` or `PRIMARY KEY` rule on the named column; a `NOT NULL` refusal still stops | SQLite lang_upsert; proved (`mas.upsert`) |
| 54 | `UPPER` turns every letter into a capital | in SQLite only a to z: `UPPER('é')` stays `é` | SQLite lang_corefunc; proved (`ama.functions`) |

## 6. The world of the book: a lost property office

The **lost property office of the Mirrow line**, a small railway. The comparison that carries the book: SQL is a slip you pass across the counter. The slip says what you want to see. How the clerk finds it, along which shelf and in which order, is the clerk's business. It stops being true where speed matters (`mas.indexes`): there you look behind the counter.

**People.** Odile Plum runs the office and writes everything down. Bram Tully and Ines Varga work for her. Wilf Oakes is new, works for Bram, and once wrote "Umbrella" with a capital. That one letter is good for three sections. Mr Finch comes for his umbrella again and again. Mr Finch and Captain Moss both say that the parrot is theirs; the parrot has not said. Ada Lund forgot a tuba and noticed the next day. Reverend Dole wants his teeth back. Mrs Quince came to report that she has lost her patience; no find belongs to that claim.

**Running jokes**, at most one a section, never at somebody's cost: Tolling Halt, where nobody ever loses anything; the price of the parrot, which nobody dares to guess; Odile, who will not accept "it is somewhere". Money is counted in crowns, whole ones.

**Kept apart.** No bakery (the C++ book). No garage people, cars or bills in the prose, except one bridge at the end of chapter 1: "the questions use other tables, a garage with customers, vehicles, mechanics and work orders". None of the small tables of the beginner items (tools, oils), and nothing from the exam pool: the writer does not read it, the leak test compares. The cloakroom of a theatre is the Python book's. All names: BOOK-CPP.md 9.3.

### 6.1 The tables

They stand in `src/content/books/sql/world.sql`. The page and the gate make them behind the garage's own tables, before each block, cell and widget (B81), so both sets of tables are there. The four names are not names of the garage.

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
       WHEN worth >= 35 THEN 'safe'
       ELSE 'shelf' END AS place
FROM finds
WHERE station_id < 3;
-- => umbrella | shelf; tuba | safe; left glove | shelf; ... (8 rows)
-- int.keys
SELECT thing, station_id
FROM finds
WHERE id = 9;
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
SELECT claimant,
       COUNT(*) AS visits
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
-- int.order-of-work
SELECT clerk_id,
       ROUND(AVG(fee), 1) AS mean
FROM claims
GROUP BY clerk_id
ORDER BY COUNT(*) DESC, clerk_id;
-- => 1 | 10.5; 2 | 2; 3 | 1; 4 | NULL
-- exp.subqueries
SELECT thing, worth FROM finds
WHERE worth > (SELECT AVG(worth)
               FROM finds);
-- => tuba | 240; false teeth | 35; suitcase | 40
-- exp.derived-tables
SELECT MAX(n) AS busiest
FROM (
  SELECT COUNT(*) AS n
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
SELECT thing, worth,
  COUNT(*) OVER () AS all_here,
  MIN(worth) OVER
    (ORDER BY found_on, id)
    AS cheapest
FROM finds
WHERE station_id = 2;
-- => tuba | 240 | 3 | 240; garden gnome | 15 | 3 | 15; suitcase | 40 | 3 | 15
-- exp.ranking
SELECT thing, worth,
  RANK() OVER
    (ORDER BY worth) AS place,
  DENSE_RANK() OVER
    (ORDER BY worth) AS step
FROM finds
WHERE station_id IN (1, 3)
  AND worth IS NOT NULL;
-- => left glove | 2 | 1 | 1; right glove | 2 | 1 | 1; left glove | 3 | 3 | 2; ... (7 rows)
-- exp.partitions
SELECT station_id, thing, num
FROM (
  SELECT station_id, thing,
    ROW_NUMBER() OVER (
      PARTITION BY station_id
      ORDER BY found_on DESC
    ) AS num
  FROM finds) AS latest
WHERE num = 1;
-- => 1 | left glove | 1; 2 | suitcase | 1; 3 | Umbrella | 1; 4 | false teeth | 1
-- exp.ranking-groups
SELECT claimant,
  RANK() OVER
    (ORDER BY MIN(claimed_on))
    AS seat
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
   WHERE f.station_id = st.id
  ) AS latest
FROM stations st;
-- => Mirrow | 2026-03-07; Pell Bridge | 2026-03-07; Fennel Road | 2026-03-08; Crab End | 2026-03-05; Tolling Halt | NULL
-- mas.running
SELECT claimed_on, fee,
  SUM(fee) OVER (
    ORDER BY claimed_on, id
    ROWS UNBOUNDED PRECEDING
  ) AS box
FROM claims;
-- => 2026-03-03 | 20 | 20; 2026-03-04 | 1 | 21; 2026-03-05 | NULL | 21; ... (8 rows)
-- mas.whole-window
SELECT thing, found_on,
  LAG(found_on) OVER
    (ORDER BY found_on, id)
    AS previous,
  NTILE(2) OVER (ORDER BY id)
    AS half
FROM finds
WHERE station_id = 2;
-- => tuba | 2026-03-02 | NULL | 1; garden gnome | 2026-03-06 | 2026-03-02 | 1; suitcase | 2026-03-07 | 2026-03-06 | 2
-- mas.pivot
SELECT station_id,
  SUM(thing LIKE '%glove')
    AS gloves,
  SUM(thing LIKE 'umbrella')
    AS umbrellas
FROM finds
GROUP BY station_id;
-- => 1 | 2 | 2; 2 | 0 | 0; 3 | 1 | 2; 4 | 0 | 0
-- mas.recursive
WITH RECURSIVE
tree(id, name, depth) AS (
  SELECT id, name, 0 FROM clerks
  WHERE boss_id IS NULL
  UNION ALL
  SELECT k.id, k.name, depth + 1
  FROM clerks k
  JOIN tree
    ON k.boss_id = tree.id)
SELECT name, depth FROM tree;
-- => Odile Plum | 0; Bram Tully | 1; Ines Varga | 1; Wilf Oakes | 2
-- mas.creating
CREATE TABLE shelf (
  thing TEXT NOT NULL,
  days INTEGER);
INSERT INTO shelf VALUES
  ('gnome', 20), ('sock', 40);
SELECT thing FROM shelf
WHERE days > 30;
-- => sock
-- mas.changing
UPDATE finds SET colour = 'brown'
WHERE thing = 'suitcase';
DELETE FROM finds
WHERE colour = 'red';
SELECT thing, colour FROM finds
WHERE station_id = 2;
-- => tuba | gold; suitcase | brown
-- mas.upsert
CREATE TABLE tally (
  thing TEXT PRIMARY KEY,
  n INTEGER NOT NULL);
INSERT INTO tally
VALUES ('glove', 1);
INSERT INTO tally
VALUES ('glove', 1)
ON CONFLICT (thing)
DO UPDATE SET n = n + excluded.n
RETURNING thing, n;
-- => glove | 2
-- mas.json
SELECT claimant,
  JSON_GROUP_ARRAY(id) AS list
FROM claims
WHERE claimant = 'Mr Finch'
GROUP BY claimant;
-- => Mr Finch | [1,3,5]
-- mas.indexes
CREATE INDEX by_station
  ON finds (station_id);
EXPLAIN QUERY PLAN
SELECT thing FROM finds
WHERE station_id = 4;
-- => 3 | 0 | 61 | SEARCH finds USING INDEX by_station (station_id=?)
```

## 7. The code gate

`tests/book_gate.py --book sql` (class `Sql` in `tests/book_bench.py`). The shared rules are B70 to B83 in BOOK-CPP.md 9.1; this table says what they mean for SQL.

| id | What it proves |
|---|---|
| SB10 | One new database for each piece of code: the garage from the page file, then `world.sql`, then the code. In memory, nothing carried over. |
| SB11 | **Block** ` ```sql body id=x `: runs without an error. The ` ```output ` below it holds the rows of all its answers: values joined by ` \| `, NULL as `NULL`, numbers as the page shows them (`2`, not `2.0`). A line of names with a line of `-` and `+` below it is compared too. Rows are compared **in order**, so a block whose text says "first" or "last" has an `ORDER BY`. |
| SB12 | **Block that fails** ` ```sql body id=x error="no such table" `: the phrase, 8 characters or more, is in SQLite's own message. What was shown before it stands in an `output`. |
| SB13 | **predict**: the marked option or the `answer` is the real answer. "How many rows?" says `asks: rows` and is answered by a number, 0 for none. "Which columns?" says `asks: columns` and is answered by their names, not by a number. "It is an error" is an answer. |
| SB14 | **spot**: SQLite names a word and no line. The gate takes the line with that word, or the last line of the query if there is none (`WHERE COUNT(*) > 1`). If the mistake stands on another line, `because: stops elsewhere`. Other reasons: `wrong result` (with `output:`, the answer of the repaired query), `danger`, `endless`. There is no `warning`: a plan that says `SCAN` is a `wrong result`. The `fixed:` version runs. |
| SB15 | **cell**: with `expect` it has `task` and `key`. `expect` is written `a \| b`, without a head and without padding. Rows count in any order when the key has no `ORDER BY`, so a task that asks for an order needs a key that has one. `hint` never holds the whole key. A cell without `task` is for playing. |
| SB16 | **anatomy** and **scene**: the pieces joined are the code and run; every row of a `table` part is a row of the database, and the rows that stay, meet or pile up are what the query gives. |
| SB17 | The gate runs the page's own SQLite, the vendored sql.js, through `tests/page_sqlite.py`. Python's sqlite3 is another version on every computer: with 3.45 the gate was red on GitHub and green here. |
| SB18 | **Leaks** (B30-B36): each piece is graded by the page's own comparison on the garage alone and with the office. Reserved names are the names after `AS` and `WITH` in the keys. For the near-copy score, table names, column names and aliases are masked. |
| SB19 | **No answer without a table.** The grader compares rows and not column names. So `SELECT 4` passes a question. It happened here: counting the rows of 10, 7, 4, 1 gave 4 and passed `sql_intro_10`. A query without a table of the office may not give a single number, or 1 to 5, that a question asks for; SB18 finds it. |

## 8. Splits for three writers

Each part is one writer, one technical and one beginner reviewer, one fixer. Files: B60, one writer per file.

| Part | Files | Words | New entries | May rely on |
|---|---|---|---|---|
| A | `00-welcome.md`, `01-beg.md`, `02-intro.md`, `glossary/sql/beg.md`, `intro.md` | 3,780 | 4 + 9 (16 are there) | nothing but this file. Introduces the office and its people |
| B | `03-ama.md`, `04-int.md`, `glossary/sql/ama.md`, `int.md` | 4,130 | 15 + 9 | all concepts of chapters 1 and 2, the welcome page as in section 2, and the people as in section 6 |
| C | `05-exp.md`, `06-mas.md`, `glossary/sql/exp.md`, `mas.md` | 5,250 | 12 + 20 | all concepts of chapters 1 to 4. `join`, `left join`, `group by` and aliases need no explaining, only a link |

- A concept is explained in its home only. Another part links to it as `[[id]]` or `<<sec:id>>`, also before it is written.
- Hand-overs that two parts touch: `beg.star` promises `ama.null`; `intro.counting` starts the order of work that `int.order-of-work` completes; `ama.ranges` owns why a date in a text compares (SB7), and part A only writes dates that way; `exp.windows` owns `OVER ()`, `mas.whole-window` uses it; `ama.case` prepares `exp.conditional-counting`; `int.left-join` and `exp.exists` both find rows without a partner, and `exp.exists` compares them; `exp.exists` owns the trap of `NOT IN`, `ama.null` does not tell it.
- Jokes are shared out: the capital U belongs to `beg.values`, `ama.patterns` and nobody else; the two claims on the parrot to `int.join`; Tolling Halt to `int.left-join` and `mas.row-subqueries`; Mrs Quince to `exp.exists`.
- The last reader (BOOK-CPP.md W5) reads all six chapters in one go for order, repeats and tone.

## 9. What the tools have

SN1 to SN10 are there. `src/content/books/sql/world.sql` goes to the page inside the book file, and the worker and the gate make its tables before each block, cell and widget (B81). The rules, the keys and the fences are in [BOOK-CPP.md](BOOK-CPP.md) 9.1 and 9.2; where this file differs, that one is right. The page can load the engine again after a failed load; `tests/reader.mjs` T10 tests the book side.

## 10. Open questions, with the default I chose

| # | Question | Default |
|---|---|---|
| SQ1 | The office or the garage as the book's tables? The garage is on every question. | The office. Code for other tables cannot be typed into a question, and the reader meets each idea twice, in two places. The bridge at the end of chapter 1 names the garage. |
| SQ2 | `CREATE`, `INSERT`, `UPDATE`, `DELETE` only in chapter 6? No question asks for them. | Yes. The first five chapters read; changing comes when the reader can check what a `WHERE` hits. |
| SQ3 | Right and full joins? | One sentence in `int.left-join`: turn the tables round. No concept of their own. |
| SQ5 | Windows: which one first? | `OVER ()`, the total beside every row, because it is the easiest. `LAG` waits until chapter 6. |
| SQ4 | Names of other databases in the text? | PostgreSQL where section 5 names it, no others: only its pages were checked. |

## 11. The data

In place: `src/content/books/sql/book.json` and `world.sql`, `src/content/glossary/sql/terms.json`, and the rows and book places in `src/content/concepts.json`.
