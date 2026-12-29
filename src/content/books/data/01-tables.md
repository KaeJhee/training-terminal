## What is one row? {#tables.grain}

New to SQL? Then read chapters 1 and 2 of the <<sec:sql:beg.tables|SQL book>> first, and its page <<sec:sql:ama.null>>. Making tables comes late in that book, so <<sec:data:tables.once>> explains it here in short.

Winnie Wimpernel hires out musical instruments. She writes every hire on one big sheet. Her father Cuthbert, who runs the storeroom, looks over her shoulder. "Six hires," he says. "Four," says Winnie. Both of them have counted, and both can count.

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

`H101` is the number of a hire. Winnie calls it the ref. Look down that column: H101 stands there twice. The school took cellos and music stands, and each thing got a line. So Cuthbert counted lines, and Winnie counted hires.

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

The sentence is a promise. While it holds, you know what you count and what a sum adds up. When it breaks, every number from the table is in doubt. So write it down first, before you think about any column.

### Test the sentence

`COUNT(*)` counts <<sec:sql:intro.counting|the rows>>. `DISTINCT` shows <<sec:sql:intro.distinct|each value once>>. Put them together, and `COUNT(DISTINCT band)` tells you how many different bands there are. Empty places do not count.

Here that gives 3 bands in 6 rows. So "one row is one band" is wrong as well. Only when both numbers are equal can the sentence be right. And even then it may break tomorrow, unless the table itself takes care. That comes in <<sec:data:tables.keys>>.

```widget predict id=p-rows-of-h103
lang: sql
title: The brass band takes horns and stands
prompt: Little Thunder Brass has hire H103: 6 horns and 2 stands. What does this give?
code:
  SELECT COUNT(*) FROM sheet
  WHERE ref = 'H103';
answer: 2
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

The phone of the school is one fact, and it stands in many rows. That is a [[repeated-fact|repeated fact]]. Each copy is one more place to forget. Winnie is exact, and it happened to her all the same. The more hires the school has, the longer she has to search.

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
    ('Damp Squib Quartet', '555-0120');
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
expect:
  Little Thunder Brass | NULL
  Damp Squib Quartet | 555-0120
  Dapplewick School | 555-0101
coach: ,\s*555- => Without quote marks, 555-0101 is a sum: 555 minus 101.
coach: \)\s*\(\s*' => Between two rows goes a comma.
coach: 555-0110 => 0110 is the slip of the pen. The school said 0101.
coach: [Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt] => The school is there twice. Which phone is right?
miss: One band is missing. Give it a row like the other two.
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

The hire has to say which band it is for. How should it do that? By name? In Dapplewick, two choirs call themselves Tin Gate Choir, and they do not speak to each other.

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

0007 is taken, so the whole `INSERT` is refused. Not even the school gets in. The message calls a rule a constraint. To notice a double quickly, the database keeps all keys in a sorted list, an [[index]].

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

`INSERT OR IGNORE` skips a row that breaks a rule of the table, and takes the rest. It does so without a word. That is fine for a test like the next one. In a real load you want to hear about it: see <<sec:data:load.twice>> and <<sec:data:checks.stop>>. One rule it cannot skip, the link in <<sec:data:tables.links>>.

```widget cell id=turn-away
lang: sql
title: Two must stay outside
task: Two of these four rows must not get in. Give the table a key, so that it skips them by itself.
code:
  CREATE TABLE bands (
    id TEXT,
    name TEXT NOT NULL);
  INSERT OR IGNORE INTO bands VALUES
    ('0007', 'Dapplewick School'),
    ('0007', 'Tin Gate Choir'),
    (NULL, 'Little Thunder Brass'),
    ('0012', 'Damp Squib Quartet');
  SELECT id, name FROM bands;
key:
  CREATE TABLE bands (
    id TEXT NOT NULL PRIMARY KEY,
    name TEXT NOT NULL);
  INSERT OR IGNORE INTO bands VALUES
    ('0007', 'Dapplewick School'),
    ('0007', 'Tin Gate Choir'),
    (NULL, 'Little Thunder Brass'),
    ('0012', 'Damp Squib Quartet');
  SELECT id, name FROM bands;
accept: CREATE TABLE bands (id TEXT NOT NULL UNIQUE, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'); SELECT id, name FROM bands;
reject: CREATE TABLE bands (id TEXT PRIMARY KEY, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'); SELECT id, name FROM bands;
reject: CREATE TABLE bands (id INTEGER PRIMARY KEY, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'); SELECT id, name FROM bands;
expect:
  0007 | Dapplewick School
  0012 | Damp Squib Quartet
coach: \bid\s+[Ii][Nn][Tt] => As a number, 0007 became 7. And the band without a number was given one.
coach: ^(?![\s\S]*([Pp][Rr][Ii][Mm]|[Uu][Nn][Ii][Qq])) => Nothing says yet that a number may not repeat.
coach: \bid\s+[Tt]\w+\s+(?![^,]*[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll]) => A band without a number got in. SQLite wants NOT NULL as well.
miss: The number may not repeat, and it may not be missing.
hint: Two rules go behind id TEXT, one for each bad row.
```

### In Snowflake

Many companies keep their data in a database called Snowflake. You can write `PRIMARY KEY` and `UNIQUE` on a standard table there, but they are not enforced: doubles get in. So look for them yourself, as in <<sec:data:checks.links>>.

You can now choose a key, and you know what it does not promise.

```checkpoint
choose: In SQLite, a text column has `PRIMARY KEY` and nothing else. What can still get in?
  ( ) The same number twice | That is what the key refuses.
  (x) A row without a number | Yes. Add NOT NULL.
choose: The same band gets two cards, 0103 and 0110. Does the primary key notice?
  ( ) Yes, a band is there once | The key only looks at the numbers.
  (x) No, the numbers are different | Yes. UNIQUE on something else can help.
choose: What does `INSERT OR IGNORE` do with a row that breaks a rule of the table?
  (x) It skips the row and says nothing | Yes. Good for a test, risky in a real load.
  ( ) It lets the row in | The rule still holds.
  ( ) It stops at that row | That is a plain INSERT.
```

## IDs, money and days {#tables.types}

Cuthbert has made a tidy new table. "Numbers go into number columns," he says, and he is proud of it.

```sql body id=lost-zeros
CREATE TABLE try (
  band INTEGER, fee REAL);
INSERT INTO try VALUES
  ('0007', 0.1), ('0012', 0.2);
SELECT band FROM try;
SELECT SUM(fee) = 0.3 FROM try;
```

```output
7
12
0
```

Two things went wrong. The school had card 0007, and now it has a 7. The last line adds up the two fees, 0.1 and 0.2, and asks whether that makes 0.3. The answer 0 means no.

### An ID is a text

An ID is the number that names a thing, like the one on a card. You never add two of them. So it is a name that happens to be made of digits. A number column throws the zeros in front away, even if you wrote <<sec:sql:beg.values|quote marks>>. Only `TEXT` keeps them. Phone numbers belong there too.

### Money is a whole number

`REAL` is for numbers with a point. The computer stores most of them only nearly, as you would write 0.33 for a third. 0.1 is one of them. The slips are tiny, but a sum collects them, and `=` sees each one.

So count in the [[smallest-unit|smallest unit]] there is. A florin has 100 cents, and 64.00 florins are 6400 cents. Whole numbers in an `INTEGER` column are exact. Put the unit into the name of the column: `cents`, not `fee`. Then nobody has to guess.

### A day starts with the year

SQLite has no type for days, so a day is a text. Two texts are compared from the left, <<sec:sql:ama.ranges|sign by sign>>. Write `2026-03-02`: year, month, day, each with all its digits. Then the earlier day is also the smaller text, and sorting works by itself. Winnie writes the day first. See what that does:

```widget predict id=p-day-as-text
lang: sql
title: 2 March 2026 or 3 February 2025?
prompt: Both days are written with the day first. Is the left text smaller? 1 means yes, 0 means no.
code:
  SELECT '02/03/2026'
       < '03/02/2025'
    AS comes_first;
answer: 1
wrong: 0 => By the calendar you are right. But these are texts, and 02 is less than 03.
why: The text looks at the 02 and the 03, and never gets to the year.
```

```widget cell id=right-types
lang: sql
title: Repair the tidy table
task: Keep the zeros of the band, and store the fees in cents: 64.00 and 30.10 florins. Show band, day and cents.
code:
  CREATE TABLE hires (
    band INTEGER, day TEXT,
    fee REAL);
  INSERT INTO hires VALUES
    ('0007', '2026-03-02', 64.00),
    ('0012', '2026-03-03', 30.10);
  SELECT band, day, fee FROM hires;
key:
  CREATE TABLE hires (
    band TEXT, day TEXT,
    cents INTEGER);
  INSERT INTO hires VALUES
    ('0007', '2026-03-02', 6400),
    ('0012', '2026-03-03', 3010);
  SELECT band, day, cents FROM hires;
reject: CREATE TABLE hires (band TEXT, day TEXT, cents INTEGER); INSERT INTO hires VALUES ('0007', '2026-03-02', 64.00), ('0012', '2026-03-03', 30.10); SELECT band, day, cents FROM hires;
reject: CREATE TABLE hires (band INTEGER, day TEXT, cents INTEGER); INSERT INTO hires VALUES ('0007', '2026-03-02', 6400), ('0012', '2026-03-03', 3010); SELECT band, day, cents FROM hires;
expect:
  0007 | 2026-03-02 | 6400
  0012 | 2026-03-03 | 3010
coach: \(\s*0\d => An ID needs its quote marks, or it is a number.
coach: ^(?=[\s\S]*\b6400\b)[\s\S]*\bband\s+[Ii][Nn][Tt] => The fees are right. The band is still a number, and numbers have no zeros in front.
coach: \bcents\b[\s\S]*64\.00 => The column says cents, and the values are still florins.
miss: Two columns need work: the band loses its zeros, and the fee is still in florins.
hint: One florin is 100 cents, so 2.50 florins would be 250.
```

You can now store an ID, a price and a day so that nothing gets lost.

```checkpoint
choose: A hire costs 64.00 florins. What goes into the column `cents`?
  ( ) 64 | Those are florins.
  ( ) 64.00 | Still florins, and with a point in it.
  (x) 6400 | Yes. A whole number, and it is exact.
choose: In which form do days sort by time, although they are text?
  ( ) 02/03/2026 | The day comes first, so all the seconds of a month stand together.
  ( ) 2 March 2026 | Then April comes before March, by the alphabet.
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

It does not. [[check-rule|CHECK]] holds a test, and each new row must take it. The test here is `pieces > 0`. H1 passes, as it should. H2 has no number at all. H3 has a word. `typeof` tells you what kind of value really sits there. Why did they get in?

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

So put `NOT NULL` beside the test. And the word? SQLite puts every text above every number, so for SQLite "two" is more than 0. Ask for the kind as well: `typeof` answers `integer` for a whole number. There is a shorter way. The word `STRICT` behind the closing bracket makes SQLite refuse a word in a number column, and most other databases always do.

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

H107 is still out, so its `back` is NULL. No answer, no refusal, and this time that is what we want. H122 would come back a day before it leaves, so it is refused.

A rule knows what is possible. It does not know what happened. If Cuthbert writes 4 and sent 5, no `CHECK` will notice. More about rules is in <<sec:sql:mas.upsert>>.

```widget cell id=four-guards
lang: sql
title: Keep three of them out
task: Only the first row is a real hire. Add the rules that keep out the other three.
code:
  CREATE TABLE hires (
    ref TEXT NOT NULL PRIMARY KEY,
    pieces INTEGER);
  INSERT OR IGNORE INTO hires VALUES
    ('H101', 4),
    ('H102', 0),
    ('H103', NULL),
    ('H104', 'two');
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
    ('H104', 'two');
  SELECT ref, pieces FROM hires;
accept: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces BETWEEN 1 AND 500)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER CHECK (pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'); SELECT ref, pieces FROM hires;
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0)) STRICT; INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'); SELECT ref, pieces FROM hires;
expect:
  H101 | 4
coach: \)\s*[Ss][Tt][Rr][Ii][Cc][Tt] => STRICT refuses the word, and it stops the whole load. This table has to skip that row and go on: ask with typeof.
coach: typeof[^']*'[^']*[A-Z] => The answer of typeof has small letters only, such as 'text'.
coach: [Tt][Yy][Pp][Ee][Oo][Ff] => The kind is checked. Now go through the rows that are still wrong, one by one.
coach: ^(?=[\s\S]*[Cc][Hh][Ee][Cc][Kk])(?![\s\S]*\bpieces\s[^;]*[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll]) => The 0 is out. CHECK lets a NULL pass, and SQLite puts a word above every number.
coach: [Cc][Hh][Ee][Cc][Kk] => One left. Ask for the kind of value with typeof(pieces).
miss: Three rows are wrong in three ways: a 0, an empty place, and a word.
hint: A column may have more than one CHECK, one behind the other, without a comma.
hint: typeof gives a text, so compare it with a text in quote marks.
```

### In Snowflake

`NOT NULL` and `CHECK` are both enforced there, also on a standard table.

You can now write rules that keep out what cannot be true.

```checkpoint
choose: A column has `CHECK (n > 0)` and no other rule. A row comes with NULL. What happens?
  (x) It gets in | Yes. NULL gives no answer, and only a clear no keeps a row out.
  ( ) It is refused | For that you need NOT NULL as well.
  ( ) It becomes 0 | SQL does not fill in a value by itself.
choose: The van took 5 stands, and somebody typed 4. Can a `CHECK` notice?
  ( ) Yes, if the test is good enough | No test inside the table has seen the van.
  (x) No, 4 is allowed | Yes. Allowed is not the same as true.
```

## A signpost to another row {#tables.links}

Hire H110 is for band 0999. Winnie goes through her cards, twice. There is no 0999. A guitar is on its way to nobody.

Let us put the two tables side by side. The band in a hire is a signpost: it points at a row in another table.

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

`REFERENCES bands(id)` says where the signpost points: at the column `id` of `bands`.

### The switch

In SQLite this rule sleeps until you wake it. That is the first line. `PRAGMA` is SQLite's word for a setting, or for a question about the database itself. From then on, every new row is checked.

The rows that are already there are not. If you want to know about them, ask `PRAGMA foreign_key_check;`. It gives one row for each orphan: the table, the number of the row, the table it points at, and the number of the link. Links are counted from 0.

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
task: One hire belongs to nobody. Say in the table that hires.band points at bands.id. Then the last line finds it.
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
expect:
  hires | 3 | bands | 0
coach: [Ff][Oo][Rr][Ee][Ii][Gg][Nn]_[Kk][Ee][Yy][Ss] => With the switch on, the row is refused, and nothing is left to find. Leave the switch out here.
coach: \bref\s[^,]*[Rr][Ee][Ff][Ee][Rr][Ee][Nn] => Now the refs look for a band. The link belongs behind the column band.
coach: [Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee][Ss]\s+hires => That points at the hires. The bands are in the other table.
miss: No link, no orphan. Say behind the column band where it points.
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
  ( ) You get an error at once | It watches new rows only.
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

`INSERT INTO` with a `SELECT` behind it fills a table from a question. No `VALUES` this time.

The line with the key says: a ref may repeat, a thing may repeat, but the pair may not.

Where does the number of pieces live? "Two stands" is no fact about H101 alone, for it has cellos as well. It is none about stands either, since another hire may take six. It belongs to the pair, so it stands in the link table.

### Why not three columns?

You could give each hire the columns `thing1`, `thing2` and `thing3`. Many people do, once. Then every question has to look in three places. And one day somebody hires a fourth thing.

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
task: A hire has many things, and a thing goes on many hires. Only the last row says something twice. Choose the key that skips only that one.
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
    ('H101', 'cello', 5);
  SELECT ref, thing, pieces
  FROM hire_things;
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, pieces INTEGER NOT NULL, PRIMARY KEY (ref, thing, pieces)); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
expect:
  H101 | cello | 2
  H101 | stand | 2
  H103 | stand | 2
coach: [Kk][Ee][Yy]\s*\([^)]*pieces => With pieces in the key, 2 cellos and 5 cellos are two different facts.
coach: \bthing\s[^,]*[Pp][Rr][Ii][Mm][Aa][Rr][Yy] => Now only one hire may have a stand.
coach: \bref\s[^,(]*[Pp][Rr][Ii][Mm][Aa][Rr][Yy] => With ref alone as the key, a hire may have one thing only.
miss: The key is a pair. Which two columns name one row together?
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

The file lies in the table `raw_ludlam` as it came, all of it text. The column `line` says where in the file a row stood. Line 1 held the names of the columns. Look at lines 4 to 7. `BETWEEN` takes both ends and all that lies in the middle:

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

Rental 10 is there twice, and P1 looks shorter than its neighbours. Keep both in mind.

You have four tasks, and nothing in them is new. If one resists, go back to the page it names.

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
expect:
  9 | 8
coach: [Tt]\s*[(]?\s*customer => That counts the customers. Which column names the rental?
coach: [Mm][Aa][Xx] => The highest number is not how many there are. Here it is even a text.
miss: Two numbers: all lines, then each no once.
hint: It works as with the refs.
```

### A home for the pianos

A rental points at a piano, so the pianos come first. Each has a number on its back: P and two digits. That is the key, and <<sec:data:tables.keys>> says what a key needs in SQLite. The other rules are in <<sec:data:tables.rules>>. A list of allowed words goes into a `CHECK` with `IN`, as in `CHECK (size IN ('small', 'big'))`. Nobody knows when some pianos were bought. That is a gap, and no mistake. The line with `--` in front is a note for you, and SQL skips it.

```widget cell id=ws1-pianos
lang: sql
title: A table from nothing
task: Make a table own_pianos with id, kind and bought. The id is a text and the key. The kind is upright or grand and nothing else. The day bought may be missing. Two rows stay.
code:
  -- your table goes here
  INSERT OR IGNORE
  INTO own_pianos VALUES
    ('P01', 'upright', '1998-05-02'),
    ('P03', 'grand', NULL),
    ('P03', 'upright', '2001-10-11'),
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
    ('P01', 'upright', '1998-05-02'),
    ('P03', 'grand', NULL),
    ('P03', 'upright', '2001-10-11'),
    ('P08', 'banjo', '2003-03-20'),
    (NULL, 'upright', '2005-07-07'),
    ('P09', NULL, '2010-01-15');
  SELECT id, kind, bought
  FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT CHECK (kind IN ('upright', 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT NOT NULL); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
expect:
  P01 | upright | 1998-05-02
  P03 | grand | NULL
coach: ^(?![\s\S]*[Cc][Rr][Ee][Aa][Tt][Ee]) => The table is not there yet. CREATE TABLE goes above the INSERT.
coach: \bbought\s+[Tt]\w+\s[^;]*[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll] => The day bought may be missing, so NOT NULL is too strict there.
coach: \bid\s+[Tt]\w+\s+(?![^,]*[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll])[^,]*[Kk][Ee][Yy] => A piano without an id got in. Most databases refuse that in a key. SQLite does not, unless you add NOT NULL: see 1.3, A number that never changes.
coach: ^(?![\s\S]*[Cc][Hh][Ee][Cc][Kk]) => Nothing keeps the banjo out yet.
coach: \bkind\s+[Tt]\w+\s(?![^;]*[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll]) => A piano without a kind got in. The CHECK gives no answer for NULL, and that counts as a pass.
miss: Go column by column. What must each one refuse?
hint: Two columns may not be empty.
```

### Who has which piano?

Each rental points at a piano and at a renter, so its table has two links. They work as in <<sec:data:tables.links>>. One wrong piano has slipped in, and one renter whom nobody knows. Leave the switch off: you want to find both, not to be stopped by the first.

```widget cell id=ws1-rentals
lang: sql
title: Two links
task: Each rental has one piano and one renter. Add both links. Two rentals point at nothing: let the last line find them.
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
  PRAGMA foreign_key_check;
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
  PRAGMA foreign_key_check;
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); PRAGMA foreign_key_check;
expect:
  rentals | 8 | own_pianos | 1
  rentals | 9 | renters | 0
coach: [Ff][Oo][Rr][Ee][Ii][Gg][Nn]_[Kk][Ee][Yy][Ss] => With the switch on, the first orphan stops everything. Leave it out here.
coach: ^(?=[\s\S]*[Rr][Ee][Ff]\w*\s+own_pianos)(?=[\s\S]*[Rr][Ee][Ff]\w*\s+renters) => Both links are there. Write each behind its own column.
coach: [Rr][Ee][Ff]\w*\s+own_pianos => That finds P1. Nobody checks the renter yet.
coach: [Rr][Ee][Ff]\w*\s+renters => That finds renter 5. Nobody checks the piano yet.
miss: Two columns point somewhere, so both need a link.
hint: The key of the renters is called id too.
```

A key of whole numbers is also the number of the row, so 8 and 9 are the rentals. The last number is the link. SQLite counts the links from the last one up, so 0 is the renter.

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
expect:
  P01 | Signe | 2026-01-10
  P02 | Signe | 2026-01-10
  P01 | Signe | 2026-03-10
  P01 | Orla | 2026-01-10
coach: [Kk][Ee][Yy]\s*\(\s*(tuner\s*,\s*day|day\s*,\s*tuner)\s*\) => Then Signe could tune only one piano a day.
coach: [Kk][Ee][Yy]\s*\(\s*(piano\s*,\s*day|day\s*,\s*piano)\s*\) => Then a piano could see only one tuner a day.
coach: [Kk][Ee][Yy]\s*\(\s*(piano\s*,\s*tuner|tuner\s*,\s*piano)\s*\) => Then Signe could never come back to the same piano.
miss: What must all be the same before it is a slip?
hint: The task names the columns.
```

You can now turn somebody's notebook into tables that look after themselves.

```checkpoint
choose: The notebook has 9 lines and 8 different numbers. What do you do about it?
  (x) Look at the double, and ask | Yes. One rental was written twice. Find out why.
  ( ) Delete the second line | It may be the right one.
choose: Signe tunes P01 twice in one day, and the key refuses. Whose fault is that?
  ( ) Signe's, once is enough | She did come twice.
  (x) The key's | Yes. The rule was too narrow for the world.
```
