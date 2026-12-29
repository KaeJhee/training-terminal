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
reply: The school is there twice. Which phone is right?
reject: CREATE TABLE bands (name TEXT, phone TEXT); INSERT INTO bands VALUES ('Little Thunder Brass', NULL), ('Damp Squib Quartet', '555-0120'), ('Dapplewick School', '555-0110'); SELECT name, phone FROM bands;
reply: 0110 is the slip of the pen. The school said 0101.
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
reply: A band without a number got in. SQLite wants NOT NULL as well.
reject: CREATE TABLE bands (id INTEGER PRIMARY KEY, name TEXT NOT NULL); INSERT OR IGNORE INTO bands VALUES ('0007', 'Dapplewick School'), ('0007', 'Tin Gate Choir'), (NULL, 'Little Thunder Brass'), ('0012', 'Damp Squib Quartet'); SELECT id, name FROM bands;
reply: As a number, 0007 became 7. And the band without a number was given one.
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
```cell sql id=right-types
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
reply: The column says cents, and the values are still florins.
reject: CREATE TABLE hires (band INTEGER, day TEXT, cents INTEGER); INSERT INTO hires VALUES ('0007', '2026-03-02', 6400), ('0012', '2026-03-03', 3010); SELECT band, day, cents FROM hires;
reply: The fees are right. The band is still a number, and numbers have no zeros in front.
expect:
  0007 | 2026-03-02 | 6400
  0012 | 2026-03-03 | 3010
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
reply: The 0 is out. CHECK lets a NULL pass, and SQLite puts a word above every number.
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0)); INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'); SELECT ref, pieces FROM hires;
reply: One left. Ask for the kind of value with typeof(pieces).
reject: CREATE TABLE hires (ref TEXT NOT NULL PRIMARY KEY, pieces INTEGER NOT NULL CHECK (pieces > 0)) STRICT; INSERT OR IGNORE INTO hires VALUES ('H101', 4), ('H102', 0), ('H103', NULL), ('H104', 'two'); SELECT ref, pieces FROM hires;
reply: STRICT refuses the word, and it stops the whole load. This table has to skip that row and go on: ask with typeof.
expect:
  H101 | 4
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
reply: Now the refs look for a band. The link belongs behind the column band.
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
reply: Now only one hire may have a stand.
reject: CREATE TABLE hire_things (ref TEXT NOT NULL, thing TEXT NOT NULL, pieces INTEGER NOT NULL, PRIMARY KEY (ref, thing, pieces)); INSERT OR IGNORE INTO hire_things VALUES ('H101', 'cello', 2), ('H101', 'stand', 2), ('H103', 'stand', 2), ('H101', 'cello', 5); SELECT ref, thing, pieces FROM hire_things;
reply: With pieces in the key, 2 cellos and 5 cellos are two different facts.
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
reply: The highest number is not how many there are. Here it is even a text.
expect:
  9 | 8
```
```cell sql id=ws1-pianos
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
reply: A piano without an id got in. Most databases refuse that in a key. SQLite does not, unless you add NOT NULL: see 1.3, A number that never changes.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT CHECK (kind IN ('upright', 'grand')), bought TEXT); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: A piano without a kind got in. The CHECK gives no answer for NULL, and that counts as a pass.
reject: CREATE TABLE own_pianos (id TEXT NOT NULL PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('upright', 'grand')), bought TEXT NOT NULL); INSERT OR IGNORE INTO own_pianos VALUES ('P01', 'upright', '1998-05-02'), ('P03', 'grand', NULL), ('P03', 'upright', '2001-10-11'), ('P08', 'banjo', '2003-03-20'), (NULL, 'upright', '2005-07-07'), ('P09', NULL, '2010-01-15'); SELECT id, kind, bought FROM own_pianos;
reply: The day bought may be missing, so NOT NULL is too strict there.
expect:
  P01 | upright | 1998-05-02
  P03 | grand | NULL
```
```cell sql id=ws1-rentals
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
reply: That finds P1. Nobody checks the renter yet.
expect:
  rentals | 8 | own_pianos | 1
  rentals | 9 | renters | 0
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
expect:
  P01 | Signe | 2026-01-10
  P02 | Signe | 2026-01-10
  P01 | Signe | 2026-03-10
  P01 | Orla | 2026-01-10
```
# Snowflake sentences of this chapter: for the expert, not yet confirmed (job F2)

Each stands in the chapter under the heading "In Snowflake". They were read in the documentation (FACTS.md 7, row "Constraints"), and nothing was run there.

- `tables.keys`: `PRIMARY KEY` and `UNIQUE` can be written on a standard table, but they are not enforced, so doubles get in.
- `tables.rules`: `NOT NULL` and `CHECK` are enforced on a standard table. What a `CHECK` does when its answer is NULL is open, and the chapter says nothing about it.
- `tables.links`: `FOREIGN KEY` is not enforced on a standard table. Hybrid tables enforce it.
