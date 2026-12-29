# tables.grain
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
```cell sql id=count-hires
task: How many lines does the sheet have, and how many different hires? Show both numbers.
code:
  SELECT COUNT(*)
  FROM sheet;
key:
  SELECT COUNT(*), COUNT(DISTINCT ref)
  FROM sheet;
reject: SELECT COUNT(*), COUNT(ref) FROM sheet;
reply: That counts every line with a ref. DISTINCT counts each ref once.
reject: SELECT COUNT(*), COUNT(DISTINCT band) FROM sheet;
reply: Those are the bands. One band may hire twice.
reject: SELECT COUNT(DISTINCT ref), COUNT(*) FROM sheet;
reply: The lines first, then the hires.
reject: SELECT 6, 4;
reply: Both numbers are right. Now let the query count them in the sheet, so that it is still right tomorrow.
needs: Both numbers are right. Now let the query count them in the sheet, so that it is still right tomorrow.
  FROM sheet
expect:
  6 | 4
```
```sql body id=p-rows-of-h103
SELECT COUNT(*) FROM sheet
WHERE ref = 'H103';
```
```output
COUNT(*)
--------
2
```
# tables.once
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
```cell sql id=one-list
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
reply: The school is there twice. Which phone is right?
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('Dapplewick School', '555-0110'); SELECT name, phone FROM bands;
reply: 0110 is the slip of the pen. The school said 0101.
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('Dapplewick', '555-0101'); SELECT name, phone FROM bands;
reply: The name must match the sheet, letter for letter: Dapplewick School.
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('School', '555-0101'); SELECT name, phone FROM bands;
reply: The name must match the sheet, letter for letter: Dapplewick School.
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('dapplewick school', '555-0101'); SELECT name, phone FROM bands;
reply: The name must match the sheet, letter for letter: Dapplewick School.
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('Dapplewick School', '5550101'); SELECT name, phone FROM bands;
reply: Three bands, good. Now copy the phone sign by sign, with its line: 555-0101.
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('Dapplewick School', '555 0101'); SELECT name, phone FROM bands;
reply: Three bands, good. Now copy the phone sign by sign, with its line: 555-0101.
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('555-0101', 'Dapplewick School'); SELECT name, phone FROM bands;
reply: The name comes first, then the phone.
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('Dapplewick School', '555-0101'), SELECT name, phone FROM bands;
reply: Behind the last row goes a semicolon. It ends the list.
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'); ('Dapplewick School', '555-0101'); SELECT name, phone FROM bands;
reply: The list ended at the semicolon. Put a comma there, and the semicolon behind your row.
reject: SELECT DISTINCT band, phone FROM sheet WHERE phone <> '555-0110';
reply: That leaves out Little Thunder Brass too. Its phone is NULL, and NULL gives no clear yes.
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120') ('Dapplewick School', '555-0101'); SELECT name, phone FROM bands;
reply: Between two rows goes a comma.
expect:
  Little Thunder Brass | NULL
  Damp Squib Quartet | 555-0120
  Dapplewick School | 555-0101
```
# tables.keys
```sql body id=same-number error="UNIQUE constraint failed: bands.id"
CREATE TABLE bands (
  id TEXT NOT NULL PRIMARY KEY,
  name TEXT NOT NULL);
INSERT INTO bands VALUES
  ('0007', 'Dapplewick School'),
  ('0007', 'Tin Gate Choir');
```
```cell sql id=turn-away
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
reply: A band without a number got in. SQLite wants NOT NULL as well.
reject: CREATE TABLE bands (id INTEGER PRIMARY KEY, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
reply: As a number, 0007 became 7. And the band without a number was given one.
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY, name TEXT NOT NULL); INSERT INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
reply: Keep OR IGNORE. A plain INSERT stops at the first bad row and takes none.
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
reply: There is no comma in front of name.
reject: CREATE TABLE bands (id INT NOT NULL PRIMARY KEY, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
reply: As a number, 0007 became 7. A card number is a text.
reject: CREATE TABLE bands (id TEXT NOT NULL, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
reply: Nothing says yet that a number may not repeat.
reject: SELECT '0007', 'Dapplewick School' UNION ALL SELECT '0012', 'Damp Squib Quartet';
reply: The rows are right. Now let the table do it alone: leave the INSERT and the SELECT as they were, one behind the other.
reject: CREATE TABLE bands (id TEXT, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); DELETE FROM bands WHERE id IS NULL OR name IN ('Tin Gate Choir', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
reply: The rows are right. Now let the table do it alone: leave the INSERT and the SELECT as they were, one behind the other.
reject: CREATE TABLE bands (id TEXT, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands WHERE id IS NOT NULL AND name NOT IN ('Tin Gate Choir', 'Zoë Arklow Trio');
reply: The rows are right. Now let the table do it alone: leave the INSERT and the SELECT as they were, one behind the other.
reject: CREATE TABLE bands (id TEXT NOT NULL, name TEXT NOT NULL CHECK (name <> 'Tin Gate Choir')); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'), ('0012', 'Zoë Arklow Trio'); SELECT id, name FROM bands;
reply: Nothing says yet that a number may not repeat.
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
```
```spot sql id=s-name-as-key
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
fixed: PRIMARY KEY (id));
because: wrong result
output:
  2
```
# tables.types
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
```cell sql id=right-types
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
reply: The column says cents, and the values are still florins.
reject: CREATE TABLE hires (band INTEGER, day TEXT, cents INTEGER); INSERT INTO hires VALUES ('0007', '2026-03-02', 6400), ('0012', '2026-03-03', 3010); SELECT band, day, cents, typeof(cents) FROM hires;
reply: The fees are right. The band is still a number, and numbers have no zeros in front.
reject: CREATE TABLE hires (band TEXT, day TEXT, fee REAL); INSERT INTO hires VALUES ('0007', '2026-03-02', 64.00), ('0012', '2026-03-03', 30.10); SELECT band, day, cents, typeof(cents) FROM hires;
reply: The band keeps its zeros now. Next the money: it needs a column cents, for whole numbers.
reject: CREATE TABLE hires (band TEXT, day TEXT, fee REAL); INSERT INTO hires VALUES ('0007', '2026-03-02', 64.00), ('0012', '2026-03-03', 30.10); SELECT band, day, fee FROM hires;
reply: The band keeps its zeros now. Next the money: it needs a column cents, for whole numbers.
reject: CREATE TABLE hires (band TEXT, day TEXT, fee REAL); INSERT INTO hires VALUES ('0007', '2026-03-02', 64.00), ('0012', '2026-03-03', 30.10); SELECT band, day, fee * 100 AS cents, typeof(fee * 100) FROM hires;
reply: The band keeps its zeros now. Next the money: it needs a column cents, for whole numbers.
reject: CREATE TABLE hires (band TEXT, day TEXT, fee REAL); INSERT INTO hires VALUES ('0007', '2026-03-02', 6400), ('0012', '2026-03-03', 3010); SELECT band, day, fee, typeof(fee) FROM hires;
reply: The band keeps its zeros now. Next the money: it needs a column cents, for whole numbers.
reject: CREATE TABLE hires (band TEXT, day TEXT, cents REAL); INSERT INTO hires VALUES ('0007', '2026-03-02', 6400), ('0012', '2026-03-03', 3010); SELECT band, day, cents, typeof(cents) FROM hires;
reply: REAL is for numbers with a point. Whole cents belong in an INTEGER column.
reject: CREATE TABLE hires (band TEXT, day TEXT, cents TEXT); INSERT INTO hires VALUES ('0007', '2026-03-02', 6400), ('0012', '2026-03-03', 3010); SELECT band, day, cents, typeof(cents) FROM hires;
reply: Cents get added up, so they are a number and no text.
reject: CREATE TABLE hires (band TEXT, day TEXT, cents INTEGER); INSERT INTO hires VALUES ('0007', '2026-03-02', 6400), ('0012', '2026-03-03', 310); SELECT band, day, cents, typeof(cents) FROM hires;
reply: Check the amounts. A florin is 100 cents, so 30.10 is 30 times 100, and 10 more.
reject: CREATE TABLE hires (band TEXT, day TEXT, fee REAL, cents INTEGER); INSERT INTO hires VALUES ('0007', '2026-03-02', 64.00), ('0012', '2026-03-03', 30.10); SELECT band, day, cents, typeof(cents) FROM hires;
reply: cents takes the place of fee. Each row has three values, so the table has three columns.
reject: CREATE TABLE hires (band TEXT, day TEXT, cents INTEGER); INSERT INTO hires VALUES ('0007', '2026-03-02', 64), ('0012', '2026-03-03', 30); SELECT band, day, cents, typeof(cents) FROM hires;
reply: The column says cents, and the values are still florins.
reject: CREATE TABLE hires (band TEXT, day TEXT, cents INTEGER); INSERT INTO hires VALUES ('0007', '2026-03-02', 6400), ('0012', '2026-03-03', 3010); SELECT band, cents FROM hires;
reply: The table looks right. Put the SELECT back: band, day, cents and typeof(cents).
reject: SELECT '0007', '2026-03-02', 6400, 'integer' UNION ALL SELECT '0012', '2026-03-03', 3010, 'integer';
reply: The values are right. Now let them come out of the table: put the SELECT back as it was.
reject: CREATE TABLE hires (band TEXT, day TEXT, fee REAL); INSERT INTO hires VALUES ('0007', '2026-03-02', 64.00), ('0012', '2026-03-03', 30.10); SELECT band, day, CAST(ROUND(fee * 100) AS INTEGER) AS cents, 'integer' FROM hires;
reply: The values are right. Now let them come out of the table: put the SELECT back as it was.
needs: The values are right. Now let them come out of the table: put the SELECT back as it was.
  SELECT band, day, cents, typeof(cents)
needs: The values are right. Now let them come out of the table: put the SELECT back as it was.
  FROM hires
expect:
  0007 | 2026-03-02 | 6400 | integer
  0012 | 2026-03-03 | 3010 | integer
```
```sql body id=p-day-as-text
SELECT '02/03/2026'
     < '03/02/2025'
  AS comes_first;
```
```output
comes_first
-----------
1
```
# tables.rules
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
```cell sql id=four-guards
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
reply: The 0 is out. CHECK lets a NULL pass, and SQLite puts a word above every number.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: One left. Ask for the kind of value with typeof(pieces).
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0)) STRICT; INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: STRICT refuses the word, and it stops the whole INSERT. This table has to skip that row and go on: ask with typeof.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (typeof(pieces) = 'integer' OR pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: With OR, one yes is enough. Here both tests must say yes.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (typeof(pieces) = 'integer', pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: The two tests are not joined yet. Give the second one a CHECK of its own, behind the first.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (typeof(pieces) = integer AND pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: typeof answers with a text. So the kind behind the = needs quote marks.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0) CHECK (typeof(pieces) = integer)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: typeof answers with a text. So the kind behind the = needs quote marks.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0) AND typeof(pieces) = 'integer'); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: The two tests are not joined yet. Give the second one a CHECK of its own, behind the first.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0) typeof(pieces) = 'integer'); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: The two tests are not joined yet. Give the second one a CHECK of its own, behind the first.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0 typeof(pieces) = 'integer')); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: The two tests are not joined yet. Give the second one a CHECK of its own, behind the first.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0) CHECK (typeof(pieces) = 'number')); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: typeof has its own words. Which one stands beside the 4 of H1, in the answer further up?
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0) CHECK (typeof(pieces) = 'text')); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: typeof has its own words. Which one stands beside the 4 of H1, in the answer further up?
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (typeof(pieces) = 'integer')); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: The kind is checked. But 0 is a whole number too, so it needs a test of its own.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER CHECK (pieces > 0) CHECK (typeof(pieces) <> 'text')); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: The empty place still needs its rule, NOT NULL.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: One bracket closes the CHECK, and one more closes the table.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK pieces > 0); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: The test behind CHECK stands in brackets.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0)) STRICT; INSERT INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: Keep OR IGNORE. A plain INSERT stops at the first bad row and takes none.
reject: SELECT 'H101', 4 UNION ALL SELECT 'H105', 6;
reply: The rows are right. Now let the table do it alone: leave the INSERT and the SELECT as they were, one behind the other.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires WHERE typeof(pieces) = 'integer' AND pieces > 0;
reply: The rows are right. Now let the table do it alone: leave the INSERT and the SELECT as they were, one behind the other.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H105', 6), ('H102', 0), ('H103', NULL); SELECT ref, pieces FROM hires;
reply: The rows are right. Now let the table do it alone: leave the INSERT and the SELECT as they were, one behind the other.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (typeof pieces = 'integer' AND pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: The kind is there. Now check the names and the brackets: typeof has a pair, and each CHECK has one.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY CHECK (ref = 'H101'), pieces INTEGER); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: Three rows are wrong in three ways: a 0, an empty place, and a word.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces = 4)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'), ('H105', 6); SELECT ref, pieces FROM hires;
reply: Three rows are wrong in three ways: a 0, an empty place, and a word.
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
```
# tables.links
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
```cell sql id=who-is-this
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
reply: Now the refs look for a band. The link belongs behind the column band.
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCE bands(id)); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reply: Nearly: the word is REFERENCES, with an s at the end.
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id)); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reply: Behind REFERENCES goes the table bands, then its key in brackets.
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES band(id)); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reply: The link is there, but the table is called bands, with an s.
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES bands.id); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reply: The link is nearly there. Behind the table goes no dot: its column stands in brackets.
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL, REFERENCES bands(id)); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reply: No comma in front of REFERENCES. It belongs to the column before it.
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES bands(id); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reply: One bracket closes the column, and one more closes the table.
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES bands(ref)); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reply: The link is there. In its brackets goes the key of bands.
reject: SELECT 'hires', 3, 'bands', 0;
reply: That is the right answer. Now let the database find it: say in hires where the column band points.
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES bands(id)); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); SELECT 'hires', 3, 'bands', 0;
reply: That is the right answer. Now let the last line find it: put PRAGMA foreign_key_check back.
reject: CREATE TABLE bands (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES (bands)); INSERT INTO bands VALUES ('0007'), ('0012'); INSERT INTO hires VALUES ('H101', '0007'), ('H102', '0012'), ('H110', '0999'); PRAGMA foreign_key_check;
reply: Behind REFERENCES goes the table bands, then its key in brackets.
needs: That is the right answer. Now let the database find it: say in hires where the column band points.
  REFERENCES bands
needs: That is the right answer. Now let the last line find it: put PRAGMA foreign_key_check back.
  PRAGMA foreign_key_check
expect:
  hires | 3 | bands | 0
```
# tables.many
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
```cell sql id=pair-key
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
reply: Now only one hire may have a stand.
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, pieces INTEGER NOT NULL, PRIMARY KEY (ref, thing, pieces)); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reply: With pieces in the key, 2 cellos and 5 cellos are two different facts.
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, pieces INTEGER NOT NULL, PRIMARY KEY (ref, thing); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reply: One bracket closes the key, and one more closes the table.
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, PRIMARY KEY (ref, thing), pieces INTEGER NOT NULL); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reply: The line with the key comes last, behind all the columns.
reject: CREATE TABLE hire_things (ref TEXT NOT NULL PRIMARY KEY, thing TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reply: A table has only one PRIMARY KEY. Here it is one line of its own, for both columns.
reject: CREATE TABLE hire_things (ref TEXT NOT NULL PRIMARY KEY, thing TEXT NOT NULL, pieces INTEGER NOT NULL, PRIMARY KEY (ref, thing)); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reply: A table has only one PRIMARY KEY. Here it is one line of its own, for both columns.
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, pieces INTEGER NOT NULL PRIMARY KEY (ref, thing)); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reply: The line with the key needs a comma in front of it.
reject: SELECT 'H101', 'cello', 2 UNION ALL SELECT 'H101', 'stand', 2 UNION ALL SELECT 'H103', 'stand', 2;
reply: The rows are right. Now let the key do it alone: leave the INSERT and the SELECT as they were, one behind the other.
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, pieces INTEGER NOT NULL); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); DELETE FROM hire_things WHERE rowid > 3; SELECT ref, thing, pieces FROM hire_things;
reply: The rows are right. Now let the key do it alone: leave the INSERT and the SELECT as they were, one behind the other.
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, pieces INTEGER NOT NULL); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT DISTINCT ref, thing, pieces FROM hire_things WHERE pieces < 5;
reply: The rows are right. Now let the key do it alone: leave the INSERT and the SELECT as they were, one behind the other.
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, pieces INTEGER NOT NULL CHECK (pieces < 5)); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reply: The key is a pair, on the last line of the table. Which two columns name one row together?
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
```
```spot sql id=s-three-columns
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
fixed: WHERE 'stand' IN (thing1, thing2, thing3);
because: wrong result
output:
  2
```
# tables.workshop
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
```cell sql id=ws1-grain
task: Mr Ludlam says: one line for each rental. Test it on raw_ludlam. Show the number of lines, and of different numbers in the column no.
code:
  SELECT no, piano, customer
  FROM raw_ludlam;
key:
  SELECT COUNT(*), COUNT(DISTINCT no)
  FROM raw_ludlam;
reject: SELECT COUNT(*), COUNT(DISTINCT customer) FROM raw_ludlam;
reply: That counts the customers. Which column names the rental?
reject: SELECT COUNT(*), MAX(no) FROM raw_ludlam;
reply: The highest number is not how many there are. COUNT counts.
reject: SELECT MAX(line), COUNT(DISTINCT no) FROM raw_ludlam;
reply: The highest number is not how many there are. COUNT counts.
reject: SELECT 9, 8;
reply: Both numbers are right. Now let the query count them in raw_ludlam.
needs: Both numbers are right. Now let the query count them in raw_ludlam.
  FROM raw_ludlam
expect:
  9 | 8
```
```cell sql id=ws1-pianos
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
reply: A piano without an id got in. Most databases refuse that in a key. SQLite does not, unless you add NOT NULL: see 1.3, A number that never changes.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT CHECK (kind IN ('upright', 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: A piano without a kind got in. The CHECK gives no answer for NULL, and that counts as a pass.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT NOT NULL); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: The day bought may be missing, so NOT NULL is too strict there.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN (upright, grand)), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: The words in the list are texts, so each needs quote marks.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind = 'upright' OR 'grand'), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: Each side of OR needs a whole test. IN with a list is shorter.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('Upright', 'Grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: Small and capital letters count in a text. The rows say upright and grand.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand'), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: Two brackets close there: one for the list, one for the CHECK.
reject: CREATE TABLE new_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: The INSERT looks for a table called own_pianos.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT) INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: The table ends with a semicolon, in front of the INSERT.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: P01 and P03 are there twice. The id must be the key.
reject: SELECT 'P01', 'upright', '1998-05-02' UNION ALL SELECT 'P03', 'grand', NULL;
reply: The rows are right. Now let your table do it alone: leave the INSERT and the SELECT as they were, one behind the other.
reject: CREATE TABLE own_pianos (id TEXT, kind TEXT, bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos WHERE bought = '1998-05-02' OR bought IS NULL AND kind = 'grand';
reply: The rows are right. Now let your table do it alone: leave the INSERT and the SELECT as they were, one behind the other.
reject: own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: The table is not there yet. CREATE TABLE goes above the INSERT.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK kind IN ('upright', 'grand'), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: The test behind CHECK stands in brackets.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: There is a comma missing between two columns.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT; INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: The bracket of the table is not closed yet.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL IN ('upright', 'grand'), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: The list goes into a CHECK, as in the example above.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright' 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: Between two words of the list goes a comma.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT CHECK (bought <> '2001-10-11')); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P01', 'grand', '1999-03-01'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: P01 and P03 are there twice. The id must be the key.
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
```
```cell sql id=ws1-rentals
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
reply: That finds P1. Nobody checks the renter yet.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL, renter INTEGER NOT NULL REFERENCES renters(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reply: That finds renter 5. Nobody checks the piano yet.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id) renter INTEGER NOT NULL REFERENCES renters(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reply: A comma is missing in front of renter.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES renters(name)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reply: In the brackets goes the key of that table. Both keys are called id.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES pianos(id), renter INTEGER NOT NULL REFERENCES renters(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reply: One link names another table. The two you need are own_pianos and renters.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES customers(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reply: One link names another table. The two you need are own_pianos and renters.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES renters(id), renter INTEGER NOT NULL REFERENCES own_pianos(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reply: A link stands behind the wrong column. The piano points at own_pianos, and the renter at renters.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES renters(id); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reply: One bracket closes the column, and one more closes the table.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES renters.id); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reply: The link is nearly there. Behind the table goes no dot: its column stands in brackets.
reject: SELECT 8, 'own_pianos' UNION ALL SELECT 9, 'renters';
reply: Those are the right two. Now let the database find them: both columns need their link.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES renters(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT 8, 'own_pianos' UNION ALL SELECT 9, 'renters';
reply: Those are the right two. Now let the last query find them: put it back as it was.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL, REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES renters(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reply: No comma in front of REFERENCES. It belongs to the column before it.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCE renters(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reply: Nearly: the word is REFERENCES, with an s at the end.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES renters id); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 5); SELECT rowid, parent FROM pragma_foreign_key_check;
reply: Both links are there. Now compare the commas and brackets with 1.6, A signpost to another row.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY); CREATE TABLE renters (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE rentals (no INTEGER PRIMARY KEY, piano TEXT NOT NULL REFERENCES own_pianos(id), renter INTEGER NOT NULL REFERENCES renters(id)); INSERT INTO own_pianos VALUES ('P01'), ('P02'); INSERT INTO renters VALUES (1, 'Rosa Tamm'), (2, 'Edda Voss'); INSERT INTO rentals VALUES (7, 'P01', 1), (8, 'P1', 2), (9, 'P02', 2); SELECT rowid, parent FROM pragma_foreign_key_check;
reply: Both links are there. Now leave the rows and the query at the end as they were.
needs: Those are the right two. Now let the database find them: both columns need their link.
  REFERENCES own_pianos
needs: Those are the right two. Now let the database find them: both columns need their link.
  REFERENCES renters
needs: Those are the right two. Now let the last query find them: put it back as it was.
  FROM pragma_foreign_key_check
expect:
  8 | own_pianos
  9 | renters
```
```cell sql id=ws1-tunings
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
reply: Then Signe could tune only one piano a day.
reject: CREATE TABLE tunings (piano TEXT NOT NULL, tuner TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY (piano, day)); INSERT OR IGNORE INTO tunings VALUES ('P01', 'Signe', '2026-01-10'), ('P02', 'Signe', '2026-01-10'), ('P01', 'Signe', '2026-03-10'), ('P01', 'Orla', '2026-01-10'), ('P01', 'Signe', '2026-01-10'); SELECT piano, tuner, day FROM tunings;
reply: Then a piano could see only one tuner a day.
reject: CREATE TABLE tunings (piano TEXT NOT NULL, tuner TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY (piano, tuner, day); INSERT OR IGNORE INTO tunings VALUES ('P01', 'Signe', '2026-01-10'), ('P02', 'Signe', '2026-01-10'), ('P01', 'Signe', '2026-03-10'), ('P01', 'Orla', '2026-01-10'), ('P01', 'Signe', '2026-01-10'); SELECT piano, tuner, day FROM tunings;
reply: One bracket closes the key, and one more closes the table.
reject: SELECT 'P01', 'Signe', '2026-01-10' UNION ALL SELECT 'P02', 'Signe', '2026-01-10' UNION ALL SELECT 'P01', 'Signe', '2026-03-10' UNION ALL SELECT 'P01', 'Orla', '2026-01-10';
reply: The rows are right. Now let the key do it alone: leave the INSERT and the SELECT as they were, one behind the other.
reject: CREATE TABLE tunings (piano TEXT NOT NULL, tuner TEXT NOT NULL, day TEXT NOT NULL); INSERT OR IGNORE INTO tunings VALUES ('P01', 'Signe', '2026-01-10'), ('P02', 'Signe', '2026-01-10'), ('P01', 'Signe', '2026-03-10'), ('P01', 'Orla', '2026-01-10'), ('P01', 'Signe', '2026-01-10'); SELECT DISTINCT piano, tuner, day FROM tunings;
reply: The rows are right. Now let the key do it alone: leave the INSERT and the SELECT as they were, one behind the other.
reject: CREATE TABLE tunings (piano TEXT NOT NULL, tuner TEXT NOT NULL, day TEXT NOT NULL); INSERT OR IGNORE INTO tunings VALUES ('P01', 'Signe', '2026-01-10'), ('P02', 'Signe', '2026-01-10'), ('P01', 'Signe', '2026-03-10'), ('P01', 'Orla', '2026-01-10'), ('P01', 'Signe', '2026-01-10'); DELETE FROM tunings WHERE rowid = 5; SELECT piano, tuner, day FROM tunings;
reply: The rows are right. Now let the key do it alone: leave the INSERT and the SELECT as they were, one behind the other.
reject: CREATE TABLE tunings (piano TEXT NOT NULL, tuner TEXT NOT NULL, day TEXT NOT NULL); INSERT OR IGNORE INTO tunings VALUES ('P01', 'Signe', '2026-01-10'), ('P02', 'Signe', '2026-01-10'), ('P01', 'Signe', '2026-03-10'), ('P01', 'Orla', '2026-01-10'), ('P01', 'Signe', '2026-01-10'); SELECT piano, tuner, day FROM tunings WHERE rowid < 5;
reply: The rows are right. Now let the key do it alone: leave the INSERT and the SELECT as they were, one behind the other.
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
```
# Snowflake sentences of this chapter: for the expert, not yet confirmed (job F2)

Each stands in the chapter under the heading "In Snowflake". They were read in the documentation (FACTS.md 7, row "Constraints"; for `tables.types` the pages "Numeric data types" and "Date & time data types", read on 2026-12-28), and nothing was run there.

- `tables.keys`: `PRIMARY KEY` and `UNIQUE` can be written on a standard table, but they are not enforced, so doubles get in.
- `tables.types`: `NUMBER(10, 2)` is a fixed-point number with two places behind the point, so 64.10 stays as it is. `DATE` is a type of its own, for days without a time.
- `tables.rules`: `NOT NULL` and `CHECK` are enforced on a standard table. What a `CHECK` does when its answer is NULL is open, and the chapter says nothing about it.
- `tables.links`: `FOREIGN KEY` is not enforced on a standard table. Hybrid tables enforce it.
