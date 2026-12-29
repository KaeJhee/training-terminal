## What is one row? {#tables.grain}

New to SQL? Then read chapters 1 and 2 of the <<sec:sql:beg.tables|SQL book>> first, and its page <<sec:sql:ama.null>>. Making tables comes late in that book, so <<sec:data:tables.once>> explains it here in short.

Winnie Wimpernel hires out musical instruments. She writes every hire on one big sheet. Her father Cuthbert, who runs the storeroom, looks over her shoulder. "Six hires," he says. "Four," says Winnie. Both have counted, and both can count.

```sql body id=the-sheet
SELECT ref, thing, pieces,
  band, phone
FROM sheet;
```

```output
ref  | thing  | pieces | band                 | phone
-----+--------+--------+----------------------+---------
H101 | cello  | 2      | Dapplewick School    | 555-0101
H101 | stand  | 2      | Dapplewick School    | 555-0110
H102 | violin | 2      | Damp Squib Quartet   | 555-0120
H103 | horn   | 6      | Little Thunder Brass | NULL
H103 | stand  | 2      | Little Thunder Brass | NULL
H104 | drum   | 3      | Damp Squib Quartet   | 555-0120
```

`H101` is the number of a hire. Winnie calls it the ref. H101 stands there twice. The school took cellos and music stands, and each thing got a line. So Cuthbert counted lines, and Winnie counted hires.

### Say it in one sentence

"One row is one ..." Finish that sentence for every table you meet. The answer is called the [[grain]] of the table.

```widget scene id=two-lines
title: Which sentence is true?
step: First try: one row is one hire.
  tile "one row is one hire"
  table sheet ref thing
    H101 cello
    H101 stand
    H102 violin
step: H101 is one hire, and it has two rows. So no.
  tile "one row is one hire" gone
  table sheet ref thing
    H101 cello read
    H101 stand read
    H102 violin
step: The second try fits every row.
  tile "one row is one thing on one hire" new
  table sheet ref thing
    H101 cello
    H101 stand
    H102 violin
```

The sentence is a promise. While it holds, you know what you count and what a sum adds up. When it breaks, every number from the table is in doubt. So write it down first, before any column.

### Test the sentence

`COUNT(*)` counts <<sec:sql:intro.counting|the rows>>. `DISTINCT` shows <<sec:sql:intro.distinct|each value once>>. Put them together, and `COUNT(DISTINCT band)` tells you how many different bands there are. Empty places do not count.

Here that gives 3 bands in 6 rows, so "one row is one band" is wrong as well. If one column names the row, both numbers must be equal.

Our sentence needs two columns. Then show each pair once: `SELECT DISTINCT ref, thing FROM sheet`. That gives 6 rows, as many as the sheet has, so the sentence holds. It may still break tomorrow, unless the table itself takes care: see <<sec:data:tables.keys>>.

```widget predict id=p-rows-of-h103
lang: sql
title: The brass band takes horns and stands
prompt: Little Thunder Brass has hire H103: 6 horns and 2 stands. What does this give?
code:
  SELECT COUNT(*) FROM sheet
  WHERE ref = 'H103';
answer: 2
also: 2 rows => Yes, two rows. The answer itself is the bare number.
also: two rows => Yes, two rows. The answer itself is the bare number.
wrong: 1 => One hire, yes. But the star counts rows.
wrong: 8 => Those are the pieces. The star counts rows.
why: Two things on one hire, so two rows.
```

```widget cell id=count-hires
lang: sql
title: Settle it for them
task: How many lines does the sheet have, and how many different hires? Show both numbers.
code:
  SELECT COUNT(*)
  FROM sheet;
key:
  SELECT COUNT(*), COUNT(DISTINCT ref)
  FROM sheet;
reject: SELECT COUNT(*), COUNT(ref) FROM sheet;
reject: SELECT COUNT(*), COUNT(DISTINCT band) FROM sheet;
reject: SELECT COUNT(DISTINCT ref), COUNT(*) FROM sheet;
reject: SELECT 6, 4;
needs: Both numbers are right. Now let the query count them in the sheet, so that it is still right tomorrow.
  FROM sheet
expect:
  6 | 4
coach: [Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt]\s*[(]?\s*band => Those are the bands. One band may hire twice.
coach: [Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt]\s*[(]?\s*ref\s*\)\s*,\s*[Cc][Oo][Uu][Nn][Tt]\s*\(\s*\* => The lines first, then the hires.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*ref => That counts every line with a ref. DISTINCT counts each ref once.
miss: Two numbers, with a comma between: all lines, then each ref once.
hint: COUNT(DISTINCT thing) would count the different things. Which column names the hire?
```

You can now say what one row stands for, and test whether that is so.

```checkpoint
choose: The sheet has 6 rows and 4 different refs. What does that tell you?
  (x) One row is not one hire | Yes. Some hires have more rows.
  ( ) Two hires got lost | All four are there.
  ( ) Two rows are wrong | They name another thing.
choose: In a class register, each pupil gets a line every day. What is one row?
  ( ) One pupil | Tomorrow the pupil is there again.
  ( ) One day | A day has many lines.
  (x) One pupil on one day | Yes. You need both.
choose: You plan a new table. What do you write down first?
  ( ) The names of the columns | Which ones? That depends on the row.
  (x) What one row stands for | Yes. The columns follow from that.
```

## Each fact in one place {#tables.once}

The cellos of the school are ready. Winnie wants to ring and say so. Which number is it?

```sql body id=two-phones
SELECT DISTINCT band, phone
FROM sheet;
```

```output
band                 | phone
---------------------+---------
Dapplewick School    | 555-0101
Dapplewick School    | 555-0110
Damp Squib Quartet   | 555-0120
Little Thunder Brass | NULL
```

One school, two phone numbers. One of them is a slip of the pen, but which? The sheet cannot tell you. It shows you both with the same calm face.

```widget scene id=half-mended
title: How a list starts to argue
step: Winnie wrote 0110, and copied it. The lines agree.
  table list thing band phone
    cello School 555-0110
    stand School 555-0110
step: The school rings: it is 0101. Winnie mends one line.
  table list thing band phone
    cello School 555-0101 write
    stand School 555-0110
step: Then the next customer rings, and she forgets the other. Now the list says two things.
  table list thing band phone
    cello School 555-0101
    stand School 555-0110 read
```

The phone of the school is one fact, and it stands in many rows. That is a [[repeated-fact|repeated fact]]. Each copy is one more place to forget. Winnie is exact, and it happened to her all the same.

### Give it a table of its own

A phone belongs to a band, not to a hire. So make a second table, where one row is one band. There the phone stands once. The hire only says which band it is for.

Not everything that looks the same is a repeated fact. Suppose two hires cost 30.00 each. If the price goes up in April, the fee of March must not change. It says what was paid that day. So ask: "If this changes, must it change in every row?" Only a yes calls for another table.

### Making a table, in short

`CREATE TABLE` makes an empty table, and `INSERT INTO` puts rows into it. The SQL book has <<sec:sql:mas.creating|a whole page>> on both. This is all you need today:

```widget anatomy id=make-bands
lang: sql
title: A table with two columns
code:
  CREATE TABLE bands (
    name TEXT,
    phone TEXT);
piece: CREATE TABLE | the order | Make a table, still without rows.
piece: bands | its name | You choose it.
piece: ( | the bracket opens | Now come the columns.
piece: name TEXT, | first column | Its name, then the kind of value. The comma says: more follows.
piece: phone TEXT | second column | The last one has no comma.
piece: ); | the end | Close the list and the statement.
```

In `INSERT INTO bands VALUES (...)`, each pair of round brackets is one row. The values go in the order of the columns. On this page a table lives for one Run. So make it, fill it and ask it in one go.

```widget cell id=one-list
lang: sql
title: The list of bands
task: Winnie rang the school: 555-0101 is right. Finish the list, so that each band stands there once, with its phone.
code:
  CREATE TABLE bands (
    name TEXT, phone TEXT);
  INSERT INTO bands VALUES
    ('Little Thunder Brass', NULL),
    ('Damp Squib Quartet',
      '555-0120');
  SELECT name, phone FROM bands;
key:
  CREATE TABLE bands (
    name TEXT, phone TEXT);
  INSERT INTO bands VALUES
    ('Little Thunder Brass', NULL),
    ('Damp Squib Quartet', '555-0120'),
    ('Dapplewick School', '555-0101');
  SELECT name, phone FROM bands;
accept: SELECT DISTINCT band, phone FROM sheet WHERE phone IS NULL OR phone <> '555-0110';
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands SELECT DISTINCT band, phone FROM sheet; SELECT name, phone FROM bands;
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('Dapplewick School', '555-0110'); SELECT name, phone FROM bands;
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('Dapplewick', '555-0101'); SELECT name, phone FROM bands;
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('School', '555-0101'); SELECT name, phone FROM bands;
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('dapplewick school', '555-0101'); SELECT name, phone FROM bands;
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('Dapplewick School', '5550101'); SELECT name, phone FROM bands;
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('Dapplewick School', '555 0101'); SELECT name, phone FROM bands;
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('555-0101', 'Dapplewick School'); SELECT name, phone FROM bands;
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('Dapplewick School', '555-0101'), SELECT name, phone FROM bands;
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'); ('Dapplewick School', '555-0101'); SELECT name, phone FROM bands;
reject: SELECT DISTINCT band, phone FROM sheet WHERE phone <> '555-0110';
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120') ('Dapplewick School', '555-0101'); SELECT name, phone FROM bands;
expect:
  Little Thunder Brass | NULL
  Damp Squib Quartet | 555-0120
  Dapplewick School | 555-0101
coach: ,\s*555- => Without quote marks, 555-0101 is a sum: 555 minus 101.
coach: (<>|!=|[Nn][Oo][Tt])[^;]*555-0110 => That leaves out Little Thunder Brass too. Its phone is NULL, and NULL gives no clear yes.
coach: 555-0110 => 0110 is the slip of the pen. The school said 0101.
coach: [Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt](?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => The school is there twice. Which phone is right?
coach: '555-0101'\s*,\s*' => The name comes first, then the phone.
coach: ^(?![\s\S]*'Dapplewick School')[\s\S]*\(\s*'[^()]*\)\s*,\s*\(\s*'[^()]*\)\s*,\s*\(\s*' => The name must match the sheet, letter for letter: Dapplewick School.
coach: ^(?=[\s\S]*[Ii][Nn][Ss][Ee][Rr][Tt])(?![\s\S]*[Ss][Cc][Hh][Oo][Oo][Ll]) => One band is missing. Give it a row like the other two.
coach: ^(?=[\s\S]*[Ii][Nn][Ss][Ee][Rr][Tt])(?![\s\S]*'Dapplewick School') => The name must match the sheet, letter for letter: Dapplewick School.
coach: ^(?=[\s\S]*[Ii][Nn][Ss][Ee][Rr][Tt])(?![\s\S]*'555-0101') => Three bands, good. Now copy the phone sign by sign, with its line: 555-0101.
syntax: '\s*\)\s*,?\s*[Ss][Ee][Ll][Ee][Cc][Tt] => Behind the last row goes a semicolon. It ends the list.
syntax: ;\s*\(\s*' => The list ended at the semicolon. Put a comma there, and the semicolon behind your row.
syntax: \)\s*\(\s*' => Between two rows goes a comma.
miss: The list needs three rows: each band once, with its phone.
hint: The semicolon ends the list. Put a comma there, then your row.
```

You can now spot a fact with too many copies, and give it a table of its own.

```checkpoint
choose: The school gets a new phone. How many places must change?
  (x) All its rows in the sheet, but one row in bands | Yes. One fact, one place.
  ( ) One place in both | The sheet has the phone in each of its rows.
choose: A hire in March cost 64.00. Prices go up in April. Must that row change?
  ( ) Yes, prices must agree | Then nobody could say what was paid in March.
  (x) No, that was paid then | Yes. The fee of that day is its own fact.
```

## A number that never changes {#tables.keys}

The hire has to say which band it is for. By name? In Dapplewick, two choirs call themselves Tin Gate Choir, and they do not speak to each other.

```widget scene id=three-names
title: Three ways to name a band
step: Three things could name the band.
  box number TEXT 0012
  box name TEXT "Damp Squib Quartet"
  box phone TEXT 555-0102
step: A fifth player joins. The name changes.
  box number TEXT 0012
  box name TEXT "Damp Squib Quintet" write
  box phone TEXT 555-0102
step: They move into a barn. The phone changes.
  box number TEXT 0012
  box name TEXT "Damp Squib Quintet"
  box phone TEXT 555-0120 write
step: The number on their card stays. It has no other job.
  box number TEXT 0012 read
  box name TEXT "Damp Squib Quintet"
  box phone TEXT 555-0120
```

So Winnie prints a card for each band, with a number of four digits. The column that says which row is meant is the [[primary-key|primary key]], as <<sec:sql:int.keys|in the SQL book>>. Tell the table, and it stands guard:

```sql body id=same-number error="UNIQUE constraint failed: bands.id"
CREATE TABLE bands (
  id TEXT NOT NULL PRIMARY KEY,
  name TEXT NOT NULL);
INSERT INTO bands VALUES
  ('0007', 'Dapplewick School'),
  ('0007', 'Tin Gate Choir');
```

0007 is taken, so the whole `INSERT` is refused. The message calls a rule a constraint. To notice a double quickly, SQLite keeps the keys of this table in a sorted list, an [[index]].

`NOT NULL` means that the place may not stay empty. SQLite, the database behind this page, has a gap here: `PRIMARY KEY` alone lets in a text key that is missing. So write both.

A number that the world gives you, like the serial number on a piano, is a [[natural-key|natural key]]. One that is made up only to name the row is a [[surrogate-key|surrogate key]]. The card number is one of those.

What does no key promise? That a band is there only once. Give one choir two cards, and the table is content. If something else must not repeat, write `UNIQUE` behind that column.

```widget spot id=s-name-as-key
lang: sql
title: Where is the other choir?
prompt: Two bands have the same name, and one of them has vanished. Which line needs a repair?
code:
  CREATE TABLE bands (
    id TEXT NOT NULL,
    name TEXT NOT NULL,
    PRIMARY KEY (name));
  INSERT OR IGNORE INTO bands VALUES
    ('0007', 'Tin Gate Choir'),
    ('0103', 'Tin Gate Choir');
  SELECT COUNT(*) FROM bands;
answer: 4
why: The name is the key, so the second choir counts as a double.
why 5: It skips a double. But who says that the choir is one?
fixed: PRIMARY KEY (id));
because: wrong result
output:
  2
```

### Skip it, and go on

`INSERT OR IGNORE` skips a row that breaks a rule of the table, and takes the rest. It does so without a word. That is fine for a test like the next one. When you fill a table from a real file, you want to hear about it: see <<sec:data:load.twice>> and <<sec:data:checks.stop>>.

Two rules still stop the whole `INSERT`. You meet them in <<sec:data:tables.rules>> and <<sec:data:tables.links>>.

```widget cell id=turn-away
lang: sql
title: Three must stay outside
task: Three of these five rows must not get in. Give the table a key, so that it skips them by itself. Change only the table.
code:
  CREATE TABLE bands (
    id TEXT,
    name TEXT NOT NULL);
  INSERT OR IGNORE INTO bands VALUES
    ('0007', 'Dapplewick School'),
    ('0007', 'Tin Gate Choir'),
    (NULL, 'Little Thunder Brass'),
    ('0012', 'Damp Squib Quartet'),
    ('0012', 'Zoë Arklow Trio');
  SELECT id, name FROM bands;
key:
  CREATE TABLE bands (
    id TEXT NOT NULL PRIMARY KEY,
    name TEXT NOT NULL);
  INSERT OR IGNORE INTO bands VALUES
    ('0007', 'Dapplewick School'),
    ('0007', 'Tin Gate Choir'),
    (NULL, 'Little Thunder Brass'),
    ('0012', 'Damp Squib Quartet'),
    ('0012', 'Zoë Arklow Trio');
  SELECT id, name FROM bands;
accept: CREATE TABLE bands (id TEXT NOT NULL UNIQUE, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
reject: CREATE TABLE bands (id TEXT PRIMARY KEY, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
reject: CREATE TABLE bands (id INTEGER PRIMARY KEY, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY, name TEXT NOT NULL); INSERT INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
reject: CREATE TABLE bands (id INT NOT NULL PRIMARY KEY, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
reject: CREATE TABLE bands (id TEXT NOT NULL, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
reject: SELECT '0007', 'Dapplewick School' UNION ALL SELECT '0012', 'Damp Squib Quartet';
reject: CREATE TABLE bands (id TEXT, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); DELETE FROM bands WHERE id IS NULL OR name IN ('Tin Gate Choir', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
reject: CREATE TABLE bands (id TEXT, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands WHERE id IS NOT NULL AND name NOT IN ('Tin Gate Choir', 'Zoë Arklow Trio');
reject: CREATE TABLE bands (id TEXT NOT NULL, name TEXT NOT NULL CHECK (name <> 'Tin Gate Choir')); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
needs: The rows are right. Now let the table do it alone: leave the INSERT and the SELECT as they were, one behind the other.
  VALUES
    ('0007', 'Dapplewick School'),
    ('0007', 'Tin Gate Choir'),
    (NULL, 'Little Thunder Brass'),
    ('0012', 'Damp Squib Quartet'),
    ('0012', 'Zoë Arklow Trio');
  SELECT
needs: The rows are right. Now let the table do it alone: leave the INSERT and the SELECT as they were, one behind the other.
  FROM bands;
expect:
  0007 | Dapplewick School
  0012 | Damp Squib Quartet
coach: ^(?![\s\S]*[Ii][Gg][Nn][Oo][Rr][Ee]) => Keep OR IGNORE. A plain INSERT stops at the first bad row and takes none.
coach: \w\s+name\s+[Tt][Ee][Xx][Tt] => There is no comma in front of name.
coach: \bid\s+[Ii][Nn][Tt][Ee][Gg][Ee][Rr]\s[^,]*[Pp][Rr][Ii][Mm][Aa][Rr][Yy] => As a number, 0007 became 7. And the band without a number was given one.
coach: \bid\s+[Ii][Nn][Tt] => As a number, 0007 became 7. A card number is a text.
coach: ^(?![\s\S]*([Pp][Rr][Ii][Mm]|[Uu][Nn][Ii][Qq])) => Nothing says yet that a number may not repeat.
coach: \bid\s+[Tt]\w+(?![^,]*[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll]) => A band without a number got in. SQLite wants NOT NULL as well.
syntax: \w\s+name\s+[Tt][Ee][Xx][Tt] => There is no comma in front of name.
miss: The number may not repeat, and it may not be missing.
hint: Two rules go behind id TEXT, one for each kind of bad row.
```

### In Snowflake

Many companies use a database called [[snowflake|Snowflake]]. You can write `PRIMARY KEY` and `UNIQUE` on a standard table there, but they are not enforced: doubles get in. So look for them yourself, as in <<sec:data:checks.links>>.

You can now choose a key, and you know what it does not promise.

```checkpoint
choose: In SQLite, a text column has `PRIMARY KEY` and nothing else. What can still get in?
  ( ) The same number twice | That is what the key refuses.
  (x) A row without a number | Yes. Add NOT NULL.
choose: The same band gets two cards, 0103 and 0110. Does the primary key notice?
  ( ) Yes, a band is there once | The key only looks at the numbers.
  (x) No, the numbers are different | Yes. UNIQUE on something else can help.
choose: What does `INSERT OR IGNORE` do with a row that breaks a rule of the table?
  (x) It skips the row and says nothing | Yes. Good for a test, risky with a real file.
  ( ) It lets the row in | The rule still holds.
  ( ) It stops at that row | That is a plain INSERT.
```

## IDs, money and days {#tables.types}

Cuthbert has made a tidy new table. "Numbers go into number columns," he says.

```sql body id=lost-zeros
CREATE TABLE try (
  band INTEGER);
INSERT INTO try VALUES
  ('0007'), ('0012');
SELECT band FROM try;
SELECT 0.1 + 0.2 = 0.3;
```

```output
7
12
0
```

The school had card 0007, and now it has a 7. The last line asks whether 0.1 and 0.2 make 0.3. The answer 0 means no.

### A card number is a text

An ID is a name, even if it is made of digits. You never add two of them. A number column throws the zeros in front away, even if you wrote <<sec:sql:beg.values|quote marks>>. Only `TEXT` keeps them, for phone numbers too. If the database counts the IDs up by itself, 1, 2, 3, there is no zero to lose, and `INTEGER` is fine.

### Money is a whole number

`REAL` is for numbers with a point. The computer stores most of them, such as 0.1, only nearly, as you would write 0.33 for a third. The errors are tiny, but a sum collects them, and `=` may stumble over them.

So count in the [[smallest-unit|smallest unit]] there is. A florin has 100 cents, and 64.00 florins are 6400 cents. Whole numbers in an `INTEGER` column are exact. Put the unit into the name of the column: `cents`, not `fee`.

### A day starts with the year

SQLite has no type for days, so here we keep a day as a text. Two texts are compared from the left, <<sec:sql:ama.ranges|sign by sign>>. Write `2026-03-02`: year, month, day, each with all its digits. Then the earlier day is also the smaller text, and sorting works by itself. Winnie writes the day first. See what that does:

```widget predict id=p-day-as-text
lang: sql
title: 2 March 2026 or 3 February 2025?
prompt: Both days are written with the day first. Is the left text smaller? 1 means yes, 0 means no.
code:
  SELECT '02/03/2026'
       < '03/02/2025'
    AS comes_first;
answer: 1
also: yes => Yes. SQL writes it as 1.
wrong: no => By the calendar you are right. But these are texts, and 02 is less than 03.
wrong: No => By the calendar you are right. But these are texts, and 02 is less than 03.
wrong: 0 => By the calendar you are right. But these are texts, and 02 is less than 03.
why: The text looks at the 02 and the 03, and never gets to the year.
```

One helper for the task: `typeof(cents)` names the kind of a value, such as `integer` or `real`.

```widget cell id=right-types
lang: sql
title: Repair the tidy table
task: Keep the zeros of the band, and store the fees in a column cents: 64.00 and 30.10 florins. Leave the SELECT as it is.
code:
  CREATE TABLE hires (
    band INTEGER, day TEXT,
    fee REAL);
  INSERT INTO hires VALUES
    ('0007', '2026-03-02', 64.00),
    ('0012', '2026-03-03', 30.10);
  SELECT band, day, cents,
    typeof(cents) FROM hires;
key:
  CREATE TABLE hires (
    band TEXT, day TEXT,
    cents INTEGER);
  INSERT INTO hires VALUES
    ('0007', '2026-03-02', 6400),
    ('0012', '2026-03-03', 3010);
  SELECT band, day, cents,
    typeof(cents) FROM hires;
reject: CREATE TABLE hires (band TEXT, day TEXT, cents INTEGER); INSERT INTO hires VALUES ('0007', '2026-03-02', 64.00), ('0012', '2026-03-03', 30.10); SELECT band, day, cents, typeof(cents) FROM hires;
reject: CREATE TABLE hires (band INTEGER, day TEXT, cents INTEGER); INSERT INTO hires VALUES ('0007', '2026-03-02', 6400), ('0012', '2026-03-03', 3010); SELECT band, day, cents, typeof(cents) FROM hires;
reject: CREATE TABLE hires (band TEXT, day TEXT, fee REAL); INSERT INTO hires VALUES ('0007', '2026-03-02', 64.00), ('0012', '2026-03-03', 30.10); SELECT band, day, cents, typeof(cents) FROM hires;
reject: CREATE TABLE hires (band TEXT, day TEXT, fee REAL); INSERT INTO hires VALUES ('0007', '2026-03-02', 64.00), ('0012', '2026-03-03', 30.10); SELECT band, day, fee FROM hires;
reject: CREATE TABLE hires (band TEXT, day TEXT, fee REAL); INSERT INTO hires VALUES ('0007', '2026-03-02', 64.00), ('0012', '2026-03-03', 30.10); SELECT band, day, fee * 100 AS cents, typeof(fee * 100) FROM hires;
reject: CREATE TABLE hires (band TEXT, day TEXT, fee REAL); INSERT INTO hires VALUES ('0007', '2026-03-02', 6400), ('0012', '2026-03-03', 3010); SELECT band, day, fee, typeof(fee) FROM hires;
reject: CREATE TABLE hires (band TEXT, day TEXT, cents REAL); INSERT INTO hires VALUES ('0007', '2026-03-02', 6400), ('0012', '2026-03-03', 3010); SELECT band, day, cents, typeof(cents) FROM hires;
reject: CREATE TABLE hires (band TEXT, day TEXT, cents TEXT); INSERT INTO hires VALUES ('0007', '2026-03-02', 6400), ('0012', '2026-03-03', 3010); SELECT band, day, cents, typeof(cents) FROM hires;
reject: CREATE TABLE hires (band TEXT, day TEXT, cents INTEGER); INSERT INTO hires VALUES ('0007', '2026-03-02', 6400), ('0012', '2026-03-03', 310); SELECT band, day, cents, typeof(cents) FROM hires;
reject: CREATE TABLE hires (band TEXT, day TEXT, fee REAL, cents INTEGER); INSERT INTO hires VALUES ('0007', '2026-03-02', 64.00), ('0012', '2026-03-03', 30.10); SELECT band, day, cents, typeof(cents) FROM hires;
reject: CREATE TABLE hires (band TEXT, day TEXT, cents INTEGER); INSERT INTO hires VALUES ('0007', '2026-03-02', 64), ('0012', '2026-03-03', 30); SELECT band, day, cents, typeof(cents) FROM hires;
reject: CREATE TABLE hires (band TEXT, day TEXT, cents INTEGER); INSERT INTO hires VALUES ('0007', '2026-03-02', 6400), ('0012', '2026-03-03', 3010); SELECT band, cents FROM hires;
reject: SELECT '0007', '2026-03-02', 6400, 'integer' UNION ALL SELECT '0012', '2026-03-03', 3010, 'integer';
reject: CREATE TABLE hires (band TEXT, day TEXT, fee REAL); INSERT INTO hires VALUES ('0007', '2026-03-02', 64.00), ('0012', '2026-03-03', 30.10); SELECT band, day, CAST(ROUND(fee * 100) AS INTEGER) AS cents, 'integer' FROM hires;
needs: The values are right. Now let them come out of the table: put the SELECT back as it was.
  SELECT band, day, cents, typeof(cents)
needs: The values are right. Now let them come out of the table: put the SELECT back as it was.
  FROM hires
expect:
  0007 | 2026-03-02 | 6400 | integer
  0012 | 2026-03-03 | 3010 | integer
coach: \(\s*0\d => An ID needs its quote marks, or it is a number.
coach: ,\s*2026\s*- => A day is a text here, so it needs quote marks.
coach: ^(?![\s\S]*\bcents\s+[A-Za-z]+\s*[,)])[\s\S]*\bband\s+[Ii][Nn][Tt] => Two columns need work. The band loses its zeros, and the money needs a column cents.
coach: ^(?![\s\S]*\bcents\s+[A-Za-z]+[^,]*[,)]) => The band keeps its zeros now. Next the money: it needs a column cents, for whole numbers.
coach: ^(?=[\s\S]*\b6400\b)(?=[\s\S]*\b3010\b)[\s\S]*\bband\s+[Ii][Nn][Tt][\s\S]*\bcents\s+[Ii][Nn][Tt] => The fees are right. The band is still a number, and numbers have no zeros in front.
coach: \bband\s+([Ii][Nn][Tt]|[Rr][Ee][Aa][Ll]|[Nn][Uu][Mm]) => The band is still a number, and numbers have no zeros in front.
coach: \bcents\s+([Rr][Ee][Aa][Ll]|[Ff][Ll][Oo][Aa][Tt]|[Dd][Oo][Uu][Bb][Ll][Ee]) => REAL is for numbers with a point. Whole cents belong in an INTEGER column.
coach: \bcents\s+([Tt][Ee][Xx][Tt]|[Cc][Hh][Aa][Rr]|[Vv][Aa][Rr][Cc][Hh][Aa][Rr]) => Cents get added up, so they are a number and no text.
coach: ^[^;]*\bfee\b[^;]*\bcents\s => cents takes the place of fee. Each row has three values, so the table has three columns.
coach: ,\s*'?(64|30)(\.\d+)?'?\s*\) => The column says cents, and the values are still florins.
coach: ^(?![\s\S]*\b6400\b[\s\S]*\b3010\b) => Check the amounts. A florin is 100 cents, so 30.10 is 30 times 100, and 10 more.
coach: ^(?![\s\S]*[Ss][Ee][Ll][Ee][Cc][Tt]\s+band\s*,\s*day\s*,\s*cents\s*,\s*[Tt][Yy][Pp][Ee][Oo][Ff]) => The table looks right. Put the SELECT back: band, day, cents and typeof(cents).
miss: Go column by column: the band and the day are texts, the cents are whole numbers.
hint: One florin is 100 cents, so 2.50 florins would be 250.
```

### In Snowflake

There, `NUMBER(10, 2)` keeps 64.10 as it is, with two places behind the point. `DATE` is a type for days, so use it in place of a text.

You can now store an ID, a price and a day so that nothing gets lost.

```checkpoint
choose: A hire costs 64.00 florins. What goes into the column `cents`?
  ( ) 64 | Those are florins.
  ( ) 64.00 | Still florins, and with a point in it.
  (x) 6400 | Yes. A whole number, and it is exact.
choose: In which form do days sort by time, although they are text?
  ( ) 02/03/2026 | The day comes first, so the 2nd of May stands beside the 2nd of March.
  ( ) 2 March 2026 | The day comes first again. 10 April stands before 2 March, because 1 is less than 2.
  (x) 2026-03-02 | Yes. The year first, then the month, then the day.
```

## What the table refuses {#tables.rules}

A note from the storeroom: "H3, pieces: two." Cuthbert wrote the word, not the number. The column is for whole numbers, and it has a rule on top. Surely the table says no?

```sql body id=sneaks-in
CREATE TABLE hires (
  ref TEXT NOT NULL PRIMARY KEY,
  pieces INTEGER
    CHECK (pieces > 0));
INSERT INTO hires VALUES
  ('H1', 4), ('H2', NULL),
  ('H3', 'two');
SELECT ref, pieces,
  typeof(pieces) AS kind
FROM hires;
```

```output
ref | pieces | kind
----+--------+--------
H1  | 4      | integer
H2  | NULL   | null
H3  | two    | text
```

It does not. [[check-rule|CHECK]] holds a test, and each new or changed row must take it. The test here is `pieces > 0`. H1 passes. H2 has no number at all. H3 has a word. `typeof` tells you what kind of value really sits there. Why did they get in?

### No answer is not a no

Is NULL more than 0? <<sec:sql:ama.null|Nobody can say>>. `WHERE` wants a clear yes. `CHECK` is softer: it refuses only a clear no.

```widget scene id=at-the-door
title: Three hires at the door
step: Is 4 more than 0? Yes. H101 goes in.
  fork "pieces > 0?" yes
  table door ref pieces
    H101 4 read
    H102 0
    H103 NULL
step: Is 0 more than 0? No. H102 stays outside.
  fork "pieces > 0?" no
  table door ref pieces
    H101 4
    H102 0 gone
    H103 NULL
step: Is NULL more than 0? No answer. So nobody stops H103, and it walks in.
  fork "pieces > 0?" open
  table door ref pieces
    H101 4
    H103 NULL read
```

So put `NOT NULL` beside the test. And the word? SQLite puts every text above every number, so for SQLite "two" is more than 0. Ask for the kind as well. In a column `name`, this lets in texts only: `CHECK (typeof(name) = 'text')`. The answer of `typeof` is itself a text, so what you compare it with needs quote marks. A column may have two tests: write the second `CHECK` behind the first, without a comma.

`STRICT` behind the closing bracket is a shorter way: SQLite then refuses a word in a number column, as most other databases always do. But it stops the whole `INSERT`, even with `OR IGNORE`. The task below wants the bad rows skipped, so it needs `typeof`.

```widget anatomy id=column-rules
lang: sql
title: One column and its rules
code:
  pieces INTEGER NOT NULL
    CHECK (pieces > 0)
because: fragment
piece: pieces | the column | Its name.
piece: INTEGER | the type | Whole numbers. In SQLite more a wish than a rule.
piece: NOT NULL | first rule | The place may not be empty.
piece: CHECK | second rule | A test follows, in brackets.
piece: (pieces > 0) | the test | A clear no keeps the row out.
```

### Two columns, one rule

A `CHECK` on a line of its own can compare two columns. No hire comes back before it goes out:

```sql body id=not-before error="CHECK constraint failed"
CREATE TABLE hires (
  ref TEXT NOT NULL PRIMARY KEY,
  out TEXT NOT NULL,
  back TEXT,
  CHECK (back >= out));
INSERT INTO hires VALUES
  ('H107', '2026-03-17', NULL);
INSERT INTO hires VALUES
  ('H122', '2026-04-06',
   '2026-04-05');
```

H107 is still out, so its `back` is NULL. No answer, no refusal: here that is what we want. H122 would come back a day before it leaves, so it is refused.

A rule knows what is possible, not what happened. If Cuthbert writes 4 and sent 5, no `CHECK` will notice. The SQL book says more about rules, on its page <<sec:sql:mas.upsert>>.

```widget cell id=four-guards
lang: sql
title: Keep three of them out
task: Only the first and the last row are real hires. Add the rules that keep out the other three. Change only the table.
code:
  CREATE TABLE hires (
    ref TEXT NOT NULL PRIMARY KEY,
    pieces INTEGER);
  INSERT OR IGNORE INTO hires VALUES
    ('H101', 4),
    ('H102', 0),
    ('H103', NULL),
    ('H104', 'two'),
    ('H105', 6);
  SELECT ref, pieces FROM hires;
key:
  CREATE TABLE hires (
    ref TEXT NOT NULL PRIMARY KEY,
    pieces INTEGER NOT NULL
      CHECK (pieces > 0)
      CHECK (typeof(pieces) = 'integer'));
  INSERT OR IGNORE INTO hires VALUES
    ('H101', 4),
    ('H102', 0),
    ('H103', NULL),
    ('H104', 'two'),
    ('H105', 6);
  SELECT ref, pieces FROM hires;
accept: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces BETWEEN 1 AND 500)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER CHECK (pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0)) STRICT; INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (typeof(pieces) = 'integer' OR pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (typeof(pieces) = 'integer', pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (typeof(pieces) = integer AND pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0) CHECK (typeof(pieces) = integer)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0) AND typeof(pieces) = 'integer'); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0) typeof(pieces) = 'integer'); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0 typeof(pieces) = 'integer')); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0) CHECK (typeof(pieces) = 'number')); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0) CHECK (typeof(pieces) = 'text')); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (typeof(pieces) = 'integer')); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER CHECK (pieces > 0) CHECK (typeof(pieces) <> 'text')); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK pieces > 0); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0)) STRICT; INSERT INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: SELECT 'H101', 4 UNION ALL SELECT 'H105', 6;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires WHERE typeof(pieces) = 'integer' AND pieces > 0;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H105', 6), ('H102', 0), ('H103', NULL); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (typeof pieces = 'integer' AND pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY CHECK (ref = 'H101'), pieces INTEGER); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces = 4)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
needs: The rows are right. Now let the table do it alone: leave the INSERT and the SELECT as they were, one behind the other.
  VALUES
    ('H101', 4),
    ('H102', 0),
    ('H103', NULL),
    ('H104', 'two'),
    ('H105', 6);
  SELECT
needs: The rows are right. Now let the table do it alone: leave the INSERT and the SELECT as they were, one behind the other.
  FROM hires;
expect:
  H101 | 4
  H105 | 6
coach: ^(?![\s\S]*[Ii][Gg][Nn][Oo][Rr][Ee]) => Keep OR IGNORE. A plain INSERT stops at the first bad row and takes none.
coach: \)\s*[Ss][Tt][Rr][Ii][Cc][Tt] => STRICT refuses the word, and it stops the whole INSERT. This table has to skip that row and go on: ask with typeof.
coach: [Tt][Yy][Pp][Ee][Oo][Ff]\s*\([^)]*\)\s*(=|==|<>|!=|[Ii][Ss])\s*[A-Za-z] => typeof answers with a text. So the kind behind the = needs quote marks.
coach: [Tt][Yy][Pp][Ee][Oo][Ff][^']*'[^']*[A-Z] => The answer of typeof has small letters only, such as 'text'.
coach: [Tt][Yy][Pp][Ee][Oo][Ff]\s*\([^)]*\)\s*==?\s*'(?!integer') => typeof has its own words. Which one stands beside the 4 of H1, in the answer further up?
coach: [Tt][Yy][Pp][Ee][Oo][Ff][\s\S]*\b[Oo][Rr]\s+(?![Ii][Gg][Nn][Oo][Rr][Ee])|\b[Oo][Rr]\s+[Tt][Yy][Pp][Ee][Oo][Ff] => With OR, one yes is enough. Here both tests must say yes.
coach: >=\s*0 => 0 is at least 0, so it still gets in.
coach: ^(?=[\s\S]*[Tt][Yy][Pp][Ee][Oo][Ff])(?![\s\S]*(>|<|[Bb][Ee][Tt][Ww][Ee][Ee][Nn]|[Ii][Nn]\s*\()) => The kind is checked. But 0 is a whole number too, so it needs a test of its own.
coach: ^(?=[\s\S]*([Tt][Yy][Pp][Ee][Oo][Ff]|[Bb][Ee][Tt][Ww][Ee][Ee][Nn]))(?![\s\S]*\bpieces\s[^;]*[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll]) => The empty place still needs its rule, NOT NULL.
coach: [Tt][Yy][Pp][Ee][Oo][Ff] => The kind is there. Now check the names and the brackets: typeof has a pair, and each CHECK has one.
coach: ^(?=[\s\S]*[Cc][Hh][Ee][Cc][Kk]\s*\(\s*(pieces\s*(>\s*0|>=\s*1|<>\s*0|!=\s*0)|0\s*<))(?![\s\S]*\bpieces\s[^;]*[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll]) => The 0 is out. CHECK lets a NULL pass, and SQLite puts a word above every number.
coach: [Cc][Hh][Ee][Cc][Kk]\s*\(\s*(pieces\s*(>\s*0|>=\s*1|<>\s*0|!=\s*0)|0\s*<) => One left. Ask for the kind of value with typeof(pieces).
syntax: [Cc][Hh][Ee][Cc][Kk]\s+[^(\s] => The test behind CHECK stands in brackets.
syntax: [Cc][Hh][Ee][Cc][Kk]\s*\([^()]*(\([^()]*\)[^()]*)?\)\s*; => One bracket closes the CHECK, and one more closes the table.
syntax: [Cc][Hh][Ee][Cc][Kk]\s*\([^()]*(\([^()]*\)[^()]*)?\)\s*([Aa][Nn][Dd]|&|,?\s*[Tt][Yy][Pp][Ee][Oo][Ff]|,?\s*\(|,?\s*pieces) => The two tests are not joined yet. Give the second one a CHECK of its own, behind the first.
syntax: (\d|')\s*,?\s*([Tt][Yy][Pp][Ee][Oo][Ff]|pieces\s*[<>]) => The two tests are not joined yet. Give the second one a CHECK of its own, behind the first.
syntax: [Tt][Yy][Pp][Ee][Oo][Ff] => The kind is there. Now check the names and the brackets: typeof has a pair, and each CHECK has one.
miss: Three rows are wrong in three ways: a 0, an empty place, and a word.
hint: A column may have more than one CHECK, one behind the other, without a comma.
hint: You want whole numbers only. Look up the kind of the 4 in the answer further up.
```

### In Snowflake

`NOT NULL` and `CHECK` are both enforced there, also on a standard table. As here, a `CHECK` lets a NULL pass.

You can now write rules that keep out what cannot be true.

```checkpoint
choose: A column has `CHECK (n > 0)` and no other rule. A row comes with NULL. What happens?
  (x) It gets in | Yes. NULL gives no answer, and only a clear no keeps a row out.
  ( ) It is refused | For that you need NOT NULL as well.
  ( ) It becomes 0 | A CHECK only tests a value. It never changes one.
choose: The van took 5 stands, and somebody typed 4. Can a `CHECK` notice?
  ( ) Yes, if the test is good enough | No test inside the table has seen the van.
  (x) No, 4 is allowed | Yes. Allowed is not the same as true.
```

## A signpost to another row {#tables.links}

Hire H110 is for band 0999. Winnie goes through her cards, twice. No 0999. A guitar is on its way to nobody.

The band in a hire is a signpost: it points at a row in another table.

```widget scene id=signpost-to-nobody
title: Where does it point?
step: Two hires, two bands. Each hire says which band it is for.
  table hires ref band
    H101 "0007"
    H110 "0999"
  table bands id name
    "0007" "Dapplewick School"
    "0012" "Damp Squib Quartet"
step: H101 points at 0007. There is the school.
  table hires ref band
    H101 "0007" read
    H110 "0999"
  table bands id name
    "0007" "Dapplewick School" read
    "0012" "Damp Squib Quartet"
step: H110 points at 0999. Nobody lives there.
  table hires ref band
    H101 "0007"
    H110 "0999" read
  table bands id name
    "0007" "Dapplewick School"
    "0012" "Damp Squib Quartet"
```

A column that holds the key of another table is a [[foreign-key|foreign key]]. The SQL book calls it <<sec:sql:int.keys|a number to follow>>. A row that points at nobody is an [[orphan]]. With `REFERENCES` the table can refuse orphans:

```sql body id=nobody-there error="FOREIGN KEY constraint failed"
PRAGMA foreign_keys = ON;
CREATE TABLE bands (
  id TEXT NOT NULL PRIMARY KEY);
CREATE TABLE hires (
  ref TEXT NOT NULL PRIMARY KEY,
  band TEXT NOT NULL
    REFERENCES bands(id));
INSERT INTO bands VALUES ('0007');
INSERT INTO hires VALUES
  ('H110', '0999');
```

### The switch

In SQLite this rule sleeps until you wake it. That is the first line. `PRAGMA` is SQLite's word for a setting, or for a question about the database itself. From then on, every new or changed link is checked. And a band that still has hires cannot be deleted.

The switch is not stored in the database. Every program that opens the database must turn it on again, each time.

Old rows are not checked. To ask about them, write `PRAGMA foreign_key_check;`. It gives one row for each broken link: the table, the number of the row, the table it points at, and the number of the link. Links are counted from 0.

### On which side?

One band has many hires, and each hire has one band. So the link stands on the side of the many, in `hires`. The other way round, a band would need a whole list in one place.

A link may be empty, unless you forbid it. If every hire must have a band, write `NOT NULL` too.

```widget anatomy id=link-line
lang: sql
title: The line with the link
code:
  band TEXT NOT NULL
    REFERENCES bands(id)
because: fragment
piece: band TEXT | the column | The number of a band, kept as text.
piece: NOT NULL | a rule | Every hire has a band.
piece: REFERENCES | the link | What stands here must exist over there.
piece: bands(id) | where to | The table, and in brackets its key.
```

```widget cell id=who-is-this
lang: sql
title: Find the orphan
task: One hire belongs to nobody. Say in the table hires that the column band points at the id in bands. Then the last line finds it.
code:
  CREATE TABLE bands (
    id TEXT NOT NULL PRIMARY KEY);
  CREATE TABLE hires (
    ref TEXT NOT NULL PRIMARY KEY,
    band TEXT NOT NULL);
  INSERT INTO bands VALUES
    ('0007'), ('0012');
  INSERT INTO hires VALUES
    ('H101', '0007'),
    ('H102', '0012'),
    ('H110', '0999');
  PRAGMA foreign_key_check;
key:
  CREATE TABLE bands (
    id TEXT NOT NULL PRIMARY KEY);
  CREATE TABLE hires (
    ref TEXT NOT NULL PRIMARY KEY,
    band TEXT NOT NULL
      REFERENCES bands(id));
  INSERT INTO bands VALUES
    ('0007'), ('0012');
  INSERT INTO hires VALUES
    ('H101', '0007'),
    ('H102', '0012'),
    ('H110', '0999');
  PRAGMA foreign_key_check;
accept: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL, FOREIGN KEY (band) REFERENCES bands(id)); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY REFERENCES bands(id), band TEXT NOT NULL); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCE bands(id)); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id)); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES band(id)); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES bands.id); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL, REFERENCES bands(id)); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES bands(id); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES bands(ref)); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reject: SELECT 'hires', 3, 'bands', 0;
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES bands(id)); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); SELECT 'hires', 3, 'bands', 0;
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES (bands)); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
needs: That is the right answer. Now let the database find it: say in hires where the column band points.
  REFERENCES bands
needs: That is the right answer. Now let the last line find it: put PRAGMA foreign_key_check back.
  PRAGMA foreign_key_check
expect:
  hires | 3 | bands | 0
coach: ^(?=[\s\S]*[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss])[\s\S]*[Ff][Oo][Rr][Ee][Ii][Gg][Nn]_[Kk][Ee][Yy][Ss] => With the switch on, the row is refused, and nothing is left to find. Leave the switch out here.
coach: \b[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee]\b => Nearly: the word is REFERENCES, with an s at the end.
coach: \bref\s[^,]*[Rr][Ee][Ff][Ee][Rr][Ee][Nn] => Now the refs look for a band. The link belongs behind the column band.
coach: [Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+hires => That points at the hires. The bands are in the other table.
coach: [Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+[Bb][Aa][Nn][Dd]\b => The link is there, but the table is called bands, with an s.
coach: [Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+(?![Bb][Aa][Nn][Dd][Ss]\b) => Behind REFERENCES goes the table bands, then its key in brackets.
coach: [Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+[Bb][Aa][Nn][Dd][Ss]\s*\(\s*(?![Ii][Dd]\b) => The link is there. In its brackets goes the key of bands.
coach: ^(?![\s\S]*[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]) => No link, no orphan. Say behind the column band where it points.
syntax: [Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+\w+\s*\. => The link is nearly there. Behind the table goes no dot: its column stands in brackets.
syntax: \b[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee]\b => Nearly: the word is REFERENCES, with an s at the end.
syntax: ,\s*[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss] => No comma in front of REFERENCES. It belongs to the column before it.
syntax: [Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+\w+\s*\([^)]*\)\s*; => One bracket closes the column, and one more closes the table.
syntax: [Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+(?![Bb][Aa][Nn][Dd][Ss]\b) => Behind REFERENCES goes the table bands, then its key in brackets.
miss: Compare your line with the picture above: the column, its rules, the link.
hint: The word is REFERENCES. Behind it go a table, and its key in brackets.
```

The answer names row 3 of `hires`, and that is H110.

### In Snowflake

You can write a `FOREIGN KEY` on a standard table there, but it is not enforced: orphans get in. Hybrid tables, a special kind, do enforce it.

You can now link two tables, and find the rows that point at nobody.

```checkpoint
choose: One tuner looks after many pianos, and each piano has one tuner. Where does the link stand?
  (x) With each piano | Yes. The side with the many rows holds the link.
  ( ) With each tuner | Then a tuner would need a list of pianos in one place.
choose: Every hire must have a band. Is `REFERENCES` enough?
  ( ) Yes, it checks each row | It checks a value. An empty place has none.
  (x) No, it needs `NOT NULL` as well | Yes. A link alone may be empty.
choose: A table is full of old orphans. You turn the switch on. What happens to them?
  ( ) They are deleted | The switch deletes nothing.
  ( ) You get an error at once | It does not look back. It checks what is added, changed or deleted from now on.
  (x) Nothing happens to them | Yes. Ask PRAGMA foreign_key_check to find them.
```

## Many to many {#tables.many}

A hire can have many things: cellos, stands, a drum. A music stand goes out on many hires. So who holds <<sec:data:tables.links|the link>>? If the hire holds it, there is room for one thing only. If the stand holds it, it can go on one hire only.

Neither, then. You need a table in the middle, a [[link-table|link table]]. One row in it is one pair: this thing, on this hire.

```widget scene id=pairs-fill-up
title: The table in the middle
step: Two hires, two things.
  table hires ref
    H101
    H103
  table things name
    cello
    stand
step: H101 takes a cello. One pair, one row.
  table hires ref
    H101 read
    H103
  table things name
    cello read
    stand
  table pairs ref thing
    H101 cello new
step: H101 takes stands too. One more row.
  table hires ref
    H101 read
    H103
  table things name
    cello
    stand read
  table pairs ref thing
    H101 cello
    H101 stand new
step: So does H103. Hires and things repeat, but no pair does.
  table hires ref
    H101
    H103 read
  table things name
    cello
    stand read
  table pairs ref thing
    H101 cello
    H101 stand
    H103 stand new
```

### A key of two columns

What names one row here? Not the hire, for H101 is there twice. Not the thing either. Only both together. So <<sec:data:tables.keys|the key>> gets a line of its own, with two columns in the brackets:

```sql body id=which-things
CREATE TABLE hire_things (
  ref TEXT NOT NULL,
  thing TEXT NOT NULL,
  pieces INTEGER NOT NULL,
  PRIMARY KEY (ref, thing));
INSERT INTO hire_things
SELECT ref, thing, pieces
FROM sheet;
SELECT ref, thing FROM hire_things
WHERE thing = 'stand';
```

```output
ref  | thing
-----+------
H101 | stand
H103 | stand
```

`INSERT INTO` with a `SELECT` behind it fills a table from a question.

The line with the key says: a ref may repeat, a thing may repeat, but the pair may not. In a real database both columns also get `REFERENCES`, or orphans come in. We leave that out here, so that you see the key.

Where does the number of pieces live? "Two stands" is no fact about H101 alone, for it has cellos as well. It is none about stands either, since another hire may take six. It belongs to the pair, so it stands in the link table.

### Why not three columns?

You could give each hire the columns `thing1`, `thing2` and `thing3`. Then every question has to look in three places, as `'stand' IN (a, b, c)` does. And one day somebody hires a fourth thing.

```widget spot id=s-three-columns
lang: sql
title: The stand that nobody finds
prompt: Two hires have a stand, and the query finds one. Which line needs a repair?
code:
  CREATE TABLE wide_hires (
    ref TEXT, thing1 TEXT,
    thing2 TEXT, thing3 TEXT);
  INSERT INTO wide_hires VALUES
    ('H1', 'cello', 'stand', NULL),
    ('H2', 'stand', 'horn', NULL);
  SELECT COUNT(*) FROM wide_hires
  WHERE thing2 = 'stand';
answer: 8
why: It looks in one of three columns, and the stand of H2 is in thing1. IN looks at the whole list.
why 6: The stand comes first here. Who does not look there?
fixed: WHERE 'stand' IN (thing1, thing2, thing3);
because: wrong result
output:
  2
```

In a link table the same question has one test: `WHERE thing = 'stand'`.

```widget cell id=pair-key
lang: sql
title: Each pair once
task: A hire has many things, and a thing goes on many hires. Only the last two rows say something twice. Choose the key that skips only those.
code:
  CREATE TABLE hire_things (
    ref TEXT NOT NULL PRIMARY KEY,
    thing TEXT NOT NULL,
    pieces INTEGER NOT NULL);
  INSERT OR IGNORE
  INTO hire_things VALUES
    ('H101', 'cello', 2),
    ('H101', 'stand', 2),
    ('H103', 'stand', 2),
    ('H103', 'stand', 2),
    ('H101', 'cello', 5);
  SELECT ref, thing, pieces
  FROM hire_things;
key:
  CREATE TABLE hire_things (
    ref TEXT NOT NULL,
    thing TEXT NOT NULL,
    pieces INTEGER NOT NULL,
    PRIMARY KEY (ref, thing));
  INSERT OR IGNORE
  INTO hire_things VALUES
    ('H101', 'cello', 2),
    ('H101', 'stand', 2),
    ('H103', 'stand', 2),
    ('H103', 'stand', 2),
    ('H101', 'cello', 5);
  SELECT ref, thing, pieces
  FROM hire_things;
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, pieces INTEGER NOT NULL, PRIMARY KEY (ref, thing, pieces)); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, pieces INTEGER NOT NULL, PRIMARY KEY (ref, thing); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, PRIMARY KEY (ref, thing), pieces INTEGER NOT NULL); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reject: CREATE TABLE hire_things (ref TEXT NOT NULL PRIMARY KEY, thing TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reject: CREATE TABLE hire_things (ref TEXT NOT NULL PRIMARY KEY, thing TEXT NOT NULL, pieces INTEGER NOT NULL, PRIMARY KEY (ref, thing)); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, pieces INTEGER NOT NULL PRIMARY KEY (ref, thing)); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reject: SELECT 'H101', 'cello', 2 UNION ALL SELECT 'H101', 'stand', 2 UNION ALL SELECT 'H103', 'stand', 2;
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, pieces INTEGER NOT NULL); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); DELETE FROM hire_things WHERE rowid > 3; SELECT ref, thing, pieces FROM hire_things;
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, pieces INTEGER NOT NULL); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT DISTINCT ref, thing, pieces FROM hire_things WHERE pieces < 5;
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, pieces INTEGER NOT NULL CHECK (pieces < 5)); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
needs: The rows are right. Now let the key do it alone: leave the INSERT and the SELECT as they were, one behind the other.
  VALUES
    ('H101', 'cello', 2),
    ('H101', 'stand', 2),
    ('H103', 'stand', 2),
    ('H103', 'stand', 2),
    ('H101', 'cello', 5);
  SELECT
needs: The rows are right. Now let the key do it alone: leave the INSERT and the SELECT as they were, one behind the other.
  FROM hire_things;
expect:
  H101 | cello | 2
  H101 | stand | 2
  H103 | stand | 2
coach: [Pp][Rr][Ii][Mm][Aa][Rr][Yy][\s\S]*[Pp][Rr][Ii][Mm][Aa][Rr][Yy] => A table has only one PRIMARY KEY. Here it is one line of its own, for both columns.
coach: [Kk][Ee][Yy]\s*\([^)]*pieces => With pieces in the key, 2 cellos and 5 cellos are two different facts.
coach: \bthing\s[^,]*[Pp][Rr][Ii][Mm][Aa][Rr][Yy] => Now only one hire may have a stand.
coach: \bref\s[^,(]*[Pp][Rr][Ii][Mm][Aa][Rr][Yy] => With ref alone as the key, a hire may have one thing only.
syntax: \bpieces\s+[^,()]*[Pp][Rr][Ii][Mm][Aa][Rr][Yy]\s+[Kk][Ee][Yy]\s*\( => The line with the key needs a comma in front of it.
syntax: [Kk][Ee][Yy]\s*\([^()]*\)\s*; => One bracket closes the key, and one more closes the table.
syntax: [Kk][Ee][Yy]\s*\([^()]*\)\s*, => The line with the key comes last, behind all the columns.
miss: The key is a pair, on the last line of the table. Which two columns name one row together?
hint: A key of two columns stands on a line of its own, behind the last column.
```

You can now link many to many, with one row for each pair.

```checkpoint
choose: H101 takes 2 cellos. Where does the 2 belong?
  ( ) In the table of hires | The same hire has stands as well.
  ( ) In the table of things | Another hire takes 5 cellos.
  (x) In the link table | Yes. It is a fact about the pair.
choose: Three hires have two different things each. How many rows does the link table have?
  ( ) 3 | One for each hire is not enough.
  ( ) 5 | Each pair is a row.
  (x) 6 | Yes. Three times two pairs.
```

## Mr Ludlam's notebook {#tables.workshop}

Old Mr Ludlam has rented out pianos for forty years. Now he retires, and the Wimpernels take over his notebook. His nephew typed it into a file. Fermata, the goat, has already eaten the cover.

The file lies in the table `raw_ludlam` as it came, each column a text. We added `line`, a number: it says where in the file a row stood. Line 1 held the names of the columns. Look at lines 4 to 7. `BETWEEN` takes both ends and all in the middle:

```sql body id=ludlams-lines
SELECT line, no, piano, customer
FROM raw_ludlam
WHERE line BETWEEN 4 AND 7;
```

```output
line | no | piano | customer
-----+----+-------+------------------
4    | 9  | P03   | Bell; Book and Co
5    | 10 | P04   | Edda Voss
6    | 10 | P04   | Edda Voss
7    | 11 | P1    | Dapplewick Baths
```

Rental 10 is there twice, and P1 looks shorter than its neighbours.

You have four tasks, and each names the page to go back to.

### What is one line?

Mr Ludlam swears that each line is one rental. You have seen lines 5 and 6, so test him, as in <<sec:data:tables.grain>>.

```widget cell id=ws1-grain
lang: sql
title: Test his word
task: Mr Ludlam says: one line for each rental. Test it on raw_ludlam. Show the number of lines, and of different numbers in the column no.
code:
  SELECT no, piano, customer
  FROM raw_ludlam;
key:
  SELECT COUNT(*), COUNT(DISTINCT no)
  FROM raw_ludlam;
reject: SELECT COUNT(*), COUNT(DISTINCT customer) FROM raw_ludlam;
reject: SELECT COUNT(*), MAX(no) FROM raw_ludlam;
reject: SELECT MAX(line), COUNT(DISTINCT no) FROM raw_ludlam;
reject: SELECT 9, 8;
needs: Both numbers are right. Now let the query count them in raw_ludlam.
  FROM raw_ludlam
expect:
  9 | 8
coach: [Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt]\s*[(]?\s*customer => That counts the customers. Which column names the rental?
coach: [Mm][Aa][Xx] => The highest number is not how many there are. COUNT counts.
miss: Two numbers: all lines, then each no once.
hint: It works as with the refs.
```

### A home for the pianos

A rental points at a piano, so the pianos come first. Each has a number on its back: P and two digits. That is the key, and <<sec:data:tables.keys>> says what a key needs in SQLite. The other rules are in <<sec:data:tables.rules>>. Nobody knows when some pianos were bought: a gap, and no mistake.

`IN` also checks a list of words, each in quote marks: `CHECK (size IN ('small', 'big'))`. SQL skips a line that starts with `--`: it is a note for you. This book has a table `pianos` already, so yours is called `own_pianos`.

```widget cell id=ws1-pianos
lang: sql
title: A table from nothing
task: Make a table own_pianos with id, kind and bought. The id is a text and the key. The kind is upright or grand and nothing else. The day bought may be missing. Two rows stay. Leave the INSERT as it is.
code:
  -- your table goes here
  INSERT OR IGNORE
  INTO own_pianos VALUES
    ('P01', 'upright',
      '1998-05-02'),
    ('P03', 'grand', NULL),
    ('P03', 'upright',
      '2001-10-11'),
    ('P01', 'grand', '1999-03-01'),
    ('P08', 'banjo', '2003-03-20'),
    (NULL, 'upright', '2005-07-07'),
    ('P09', NULL, '2010-01-15');
  SELECT id, kind, bought
  FROM own_pianos;
key:
  CREATE TABLE own_pianos (
    id TEXT NOT NULL PRIMARY KEY,
    kind TEXT NOT NULL
      CHECK (kind IN ('upright', 'grand')),
    bought TEXT);
  INSERT OR IGNORE
  INTO own_pianos VALUES
    ('P01', 'upright',
      '1998-05-02'),
    ('P03', 'grand', NULL),
    ('P03', 'upright',
      '2001-10-11'),
    ('P01', 'grand', '1999-03-01'),
    ('P08', 'banjo', '2003-03-20'),
    (NULL, 'upright', '2005-07-07'),
    ('P09', NULL, '2010-01-15');
  SELECT id, kind, bought
  FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT CHECK (kind IN ('upright', 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT NOT NULL); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN (upright, grand)), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind = 'upright' OR 'grand'), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('Upright', 'Grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand'), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE new_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT) INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: SELECT 'P01', 'upright', '1998-05-02' UNION ALL SELECT 'P03', 'grand', NULL;
reject: CREATE TABLE own_pianos (id TEXT, kind TEXT, bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos WHERE bought = '1998-05-02' OR bought IS NULL AND kind = 'grand';
reject: own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK kind IN ('upright', 'grand'), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT; INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL IN ('upright', 'grand'), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright' 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT CHECK (bought <> '2001-10-11')); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
needs: The rows are right. Now let your table do it alone: leave the INSERT and the SELECT as they were, one behind the other.
  VALUES
    ('P01', 'upright',
      '1998-05-02'),
    ('P03', 'grand', NULL),
    ('P03', 'upright',
      '2001-10-11'),
    ('P01', 'grand', '1999-03-01'),
    ('P08', 'banjo', '2003-03-20'),
    (NULL, 'upright', '2005-07-07'),
    ('P09', NULL, '2010-01-15');
  SELECT
needs: The rows are right. Now let your table do it alone: leave the INSERT and the SELECT as they were, one behind the other.
  FROM own_pianos;
expect:
  P01 | upright | 1998-05-02
  P03 | grand | NULL
coach: ^(?![\s\S]*[Cc][Rr][Ee][Aa][Tt][Ee]) => The table is not there yet. CREATE TABLE goes above the INSERT.
coach: [Tt][Aa][Bb][Ll][Ee]\s+(?!own_pianos\b|[Ii][Ff]\b) => The INSERT looks for a table called own_pianos.
coach: [\w)]\s+(kind|bought)\s+[Tt][Ee][Xx][Tt] => There is a comma missing between two columns.
coach: [Ii][Nn]\s*\(\s*[A-Za-z] => The words in the list are texts, so each needs quote marks.
coach: [Oo][Rr]\s+' => Each side of OR needs a whole test. IN with a list is shorter.
coach: [Cc][Hh][Ee][Cc][Kk][^;]*'[A-Z] => Small and capital letters count in a text. The rows say upright and grand.
coach: \bid\s+[Ii][Nn][Tt] => P01 is no number, so the id is a text.
coach: \bbought\s+[Tt]\w+\s[^;]*[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll] => The day bought may be missing, so NOT NULL is too strict there.
coach: ^(?![\s\S]*([Pp][Rr][Ii][Mm]|[Uu][Nn][Ii][Qq])) => P01 and P03 are there twice. The id must be the key.
coach: \bid\s+[Tt]\w+(?![^,]*[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll]) => A piano without an id got in. Most databases refuse that in a key. SQLite does not, unless you add NOT NULL: see 1.3, A number that never changes.
coach: ^(?![\s\S]*[Cc][Hh][Ee][Cc][Kk]) => Nothing keeps the banjo out yet.
coach: \bkind\s+[Tt]\w+(?![^;]*[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll]) => A piano without a kind got in. The CHECK gives no answer for NULL, and that counts as a pass.
syntax: ^(?![\s\S]*[Cc][Rr][Ee][Aa][Tt][Ee]) => The table is not there yet. CREATE TABLE goes above the INSERT.
syntax: \)\s*[Ii][Nn][Ss][Ee][Rr][Tt] => The table ends with a semicolon, in front of the INSERT.
syntax: [Cc][Hh][Ee][Cc][Kk]\s+[^(\s] => The test behind CHECK stands in brackets.
syntax: [\w)]\s+(kind|bought)\s+[Tt][Ee][Xx][Tt] => There is a comma missing between two columns.
syntax: [Tt][Ee][Xx][Tt]\s*; => The bracket of the table is not closed yet.
syntax: [Nn][Uu][Ll][Ll]\s+[Ii][Nn]\b => The list goes into a CHECK, as in the example above.
syntax: [Ii][Nn]\s*\([^()]*'\s+' => Between two words of the list goes a comma.
syntax: [Ii][Nn]\s*\([^()]*\)\s*,\s*bought => Two brackets close there: one for the list, one for the CHECK.
miss: Go column by column. What must each one refuse?
hint: Two columns may not be empty.
```

### Who has which piano?

Each rental points at a piano and at a renter, so its table has two links. They work as in <<sec:data:tables.links>>. One wrong piano has slipped in, and one renter whom nobody knows. Leave the switch off, or the first orphan stops you. This time the check is a `SELECT`: it shows the row, and the table it points at.

```widget cell id=ws1-rentals
lang: sql
title: Two links
task: Each rental has one piano and one renter. Add both links. Two rentals point at nothing: let the check at the end find them.
code:
  CREATE TABLE own_pianos (
    id TEXT NOT NULL PRIMARY KEY);
  CREATE TABLE renters (
    id INTEGER PRIMARY KEY,
    name TEXT);
  CREATE TABLE rentals (
    no INTEGER PRIMARY KEY,
    piano TEXT NOT NULL,
    renter INTEGER NOT NULL);
  INSERT INTO own_pianos VALUES
    ('P01'), ('P02');
  INSERT INTO renters VALUES
    (1, 'Rosa Tamm'),
    (2, 'Edda Voss');
  INSERT INTO rentals VALUES
    (7, 'P01', 1), (8, 'P1', 2),
    (9, 'P02', 5);
  SELECT rowid, parent
  FROM pragma_foreign_key_check;
key:
  CREATE TABLE own_pianos (
    id TEXT NOT NULL PRIMARY KEY);
  CREATE TABLE renters (
    id INTEGER PRIMARY KEY,
    name TEXT);
  CREATE TABLE rentals (
    no INTEGER PRIMARY KEY,
    piano TEXT NOT NULL
      REFERENCES own_pianos(id),
    renter INTEGER NOT NULL
      REFERENCES renters(id));
  INSERT INTO own_pianos VALUES
    ('P01'), ('P02');
  INSERT INTO renters VALUES
    (1, 'Rosa Tamm'),
    (2, 'Edda Voss');
  INSERT INTO rentals VALUES
    (7, 'P01', 1), (8, 'P1', 2),
    (9, 'P02', 5);
  SELECT rowid, parent
  FROM pragma_foreign_key_check;
accept: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL, renter INTEGER NOT NULL, FOREIGN KEY (renter) REFERENCES renters(id), FOREIGN KEY (piano) REFERENCES own_pianos(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
accept: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL, renter INTEGER NOT NULL, FOREIGN KEY (piano) REFERENCES own_pianos(id), FOREIGN KEY (renter) REFERENCES renters(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL, renter INTEGER NOT NULL REFERENCES renters(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id) renter INTEGER NOT NULL REFERENCES renters(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES renters(name)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES pianos(id), renter INTEGER NOT NULL REFERENCES renters(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES customers(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES renters(id), renter INTEGER NOT NULL REFERENCES own_pianos(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES renters(id); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES renters.id); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reject: SELECT 8, 'own_pianos' UNION ALL SELECT 9, 'renters';
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES renters(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT 8, 'own_pianos' UNION ALL SELECT 9, 'renters';
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL, REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES renters(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCE renters(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES renters id); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES renters(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 2); SELECT rowid, parent FROM pragma_foreign_key_check;
needs: Those are the right two. Now let the database find them: both columns need their link.
  REFERENCES own_pianos
needs: Those are the right two. Now let the database find them: both columns need their link.
  REFERENCES renters
needs: Those are the right two. Now let the last query find them: put it back as it was.
  FROM pragma_foreign_key_check
expect:
  8 | own_pianos
  9 | renters
coach: ^(?=[\s\S]*[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss])[\s\S]*[Ff][Oo][Rr][Ee][Ii][Gg][Nn]_[Kk][Ee][Yy][Ss] => With the switch on, the first orphan stops everything. Leave it out here.
coach: \b[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee]\b => Nearly: the word is REFERENCES, with an s at the end.
coach: [Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+(?!own_pianos\b|renters\b) => One link names another table. The two you need are own_pianos and renters.
coach: [Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+\w+\s*\(\s*(?!id\b) => In the brackets goes the key of that table. Both keys are called id.
coach: \bpiano\b[^,]*[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+renters|\brenter\b[^,]*[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+own_pianos|\bno\s[^,]*[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss] => A link stands behind the wrong column. The piano points at own_pianos, and the renter at renters.
coach: ^(?=[\s\S]*[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+own_pianos)(?=[\s\S]*[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+renters) => Both links are there. Now leave the rows and the query at the end as they were.
coach: [Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+own_pianos => That finds P1. Nobody checks the renter yet.
coach: [Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+renters => That finds renter 5. Nobody checks the piano yet.
syntax: [Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+\w+\s*\. => The link is nearly there. Behind the table goes no dot: its column stands in brackets.
syntax: \b[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee]\b => Nearly: the word is REFERENCES, with an s at the end.
syntax: ,\s*[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss] => No comma in front of REFERENCES. It belongs to the column before it.
syntax: [Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+\w+\s*(\([^)]*\))?\s*renter\b => A comma is missing in front of renter.
syntax: [Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+\w+\s*\([^)]*\)\s*; => One bracket closes the column, and one more closes the table.
syntax: ^(?=[\s\S]*[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+own_pianos)(?=[\s\S]*[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+renters) => Both links are there. Now compare the commas and brackets with 1.6, A signpost to another row.
miss: Two columns point somewhere, so both need a link.
hint: The key of the renters is called id too.
```

In SQLite, a column that is `INTEGER PRIMARY KEY` is also the number of the row. So 8 and 9 are the rentals.

### The tuner comes again

Signe tunes the pianos, and sometimes Orla helps. That is <<sec:data:tables.many>>, with one thing on top: the same pair may meet again, on another day.

```widget cell id=ws1-tunings
lang: sql
title: What makes a visit?
task: A tuner tunes many pianos, and a piano needs it again and again. The same tuner, piano and day twice is a slip. Choose the key: four rows stay.
code:
  CREATE TABLE tunings (
    piano TEXT NOT NULL,
    tuner TEXT NOT NULL,
    day TEXT NOT NULL,
    PRIMARY KEY (piano, tuner));
  INSERT OR IGNORE
  INTO tunings VALUES
    ('P01', 'Signe', '2026-01-10'),
    ('P02', 'Signe', '2026-01-10'),
    ('P01', 'Signe', '2026-03-10'),
    ('P01', 'Orla', '2026-01-10'),
    ('P01', 'Signe', '2026-01-10');
  SELECT piano, tuner, day
  FROM tunings;
key:
  CREATE TABLE tunings (
    piano TEXT NOT NULL,
    tuner TEXT NOT NULL,
    day TEXT NOT NULL,
    PRIMARY KEY (piano, tuner, day));
  INSERT OR IGNORE
  INTO tunings VALUES
    ('P01', 'Signe', '2026-01-10'),
    ('P02', 'Signe', '2026-01-10'),
    ('P01', 'Signe', '2026-03-10'),
    ('P01', 'Orla', '2026-01-10'),
    ('P01', 'Signe', '2026-01-10');
  SELECT piano, tuner, day
  FROM tunings;
reject: CREATE TABLE tunings (piano TEXT NOT NULL, tuner TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY (tuner, day)); INSERT OR IGNORE INTO tunings VALUES ('P01', 'Signe', '2026-01-10'), ('P02', 'Signe', '2026-01-10'), ('P01', 'Signe', '2026-03-10'), ('P01', 'Orla', '2026-01-10'), ('P01', 'Signe', '2026-01-10'); SELECT piano, tuner, day FROM tunings;
reject: CREATE TABLE tunings (piano TEXT NOT NULL, tuner TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY (piano, day)); INSERT OR IGNORE INTO tunings VALUES ('P01', 'Signe', '2026-01-10'), ('P02', 'Signe', '2026-01-10'), ('P01', 'Signe', '2026-03-10'), ('P01', 'Orla', '2026-01-10'), ('P01', 'Signe', '2026-01-10'); SELECT piano, tuner, day FROM tunings;
reject: CREATE TABLE tunings (piano TEXT NOT NULL, tuner TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY (piano, tuner, day); INSERT OR IGNORE INTO tunings VALUES ('P01', 'Signe', '2026-01-10'), ('P02', 'Signe', '2026-01-10'), ('P01', 'Signe', '2026-03-10'), ('P01', 'Orla', '2026-01-10'), ('P01', 'Signe', '2026-01-10'); SELECT piano, tuner, day FROM tunings;
reject: SELECT 'P01', 'Signe', '2026-01-10' UNION ALL SELECT 'P02', 'Signe', '2026-01-10' UNION ALL SELECT 'P01', 'Signe', '2026-03-10' UNION ALL SELECT 'P01', 'Orla', '2026-01-10';
reject: CREATE TABLE tunings (piano TEXT NOT NULL, tuner TEXT NOT NULL, day TEXT NOT NULL); INSERT OR IGNORE INTO tunings VALUES ('P01', 'Signe', '2026-01-10'), ('P02', 'Signe', '2026-01-10'), ('P01', 'Signe', '2026-03-10'), ('P01', 'Orla', '2026-01-10'), ('P01', 'Signe', '2026-01-10'); SELECT DISTINCT piano, tuner, day FROM tunings;
reject: CREATE TABLE tunings (piano TEXT NOT NULL, tuner TEXT NOT NULL, day TEXT NOT NULL); INSERT OR IGNORE INTO tunings VALUES ('P01', 'Signe', '2026-01-10'), ('P02', 'Signe', '2026-01-10'), ('P01', 'Signe', '2026-03-10'), ('P01', 'Orla', '2026-01-10'), ('P01', 'Signe', '2026-01-10'); DELETE FROM tunings WHERE rowid = 5; SELECT piano, tuner, day FROM tunings;
reject: CREATE TABLE tunings (piano TEXT NOT NULL, tuner TEXT NOT NULL, day TEXT NOT NULL); INSERT OR IGNORE INTO tunings VALUES ('P01', 'Signe', '2026-01-10'), ('P02', 'Signe', '2026-01-10'), ('P01', 'Signe', '2026-03-10'), ('P01', 'Orla', '2026-01-10'), ('P01', 'Signe', '2026-01-10'); SELECT piano, tuner, day FROM tunings WHERE rowid < 5;
needs: The rows are right. Now let the key do it alone: leave the INSERT and the SELECT as they were, one behind the other.
  VALUES
    ('P01', 'Signe', '2026-01-10'),
    ('P02', 'Signe', '2026-01-10'),
    ('P01', 'Signe', '2026-03-10'),
    ('P01', 'Orla', '2026-01-10'),
    ('P01', 'Signe', '2026-01-10');
  SELECT piano
needs: The rows are right. Now let the key do it alone: leave the INSERT and the SELECT as they were, one behind the other.
  FROM tunings;
expect:
  P01 | Signe | 2026-01-10
  P02 | Signe | 2026-01-10
  P01 | Signe | 2026-03-10
  P01 | Orla | 2026-01-10
coach: [Kk][Ee][Yy]\s*\(\s*(tuner\s*,\s*day|day\s*,\s*tuner)\s*\) => Then Signe could tune only one piano a day.
coach: [Kk][Ee][Yy]\s*\(\s*(piano\s*,\s*day|day\s*,\s*piano)\s*\) => Then a piano could see only one tuner a day.
coach: [Kk][Ee][Yy]\s*\(\s*(piano\s*,\s*tuner|tuner\s*,\s*piano)\s*\) => Then Signe could never come back to the same piano.
syntax: [Kk][Ee][Yy]\s*\([^()]*\)\s*; => One bracket closes the key, and one more closes the table.
miss: What must all be the same before it is a slip?
hint: The task names the columns.
```

You can now turn somebody's notebook into tables that look after themselves.

```checkpoint
choose: The notebook has 9 lines and 8 different numbers. What do you do about it?
  (x) Look at the double, and ask | Yes. One rental was written twice.
  ( ) Delete the second line | It may be the right one.
choose: Signe tunes P01 twice in one day, and the key refuses. Whose fault is that?
  ( ) Signe's, once is enough | She did come twice.
  (x) The key's | Yes. The rule was too narrow.
```
