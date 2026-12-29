id: grain
term: grain
also: grain of a table
section: tables.grain
def: What one row of a table stands for, said in one sentence: one row is one thing on one hire. Write it down before the columns, and test it by counting.
lang: sql
example:
  SELECT COUNT(*),
    COUNT(DISTINCT day)
  FROM store;
see: primary-key, repeated-fact

id: repeated-fact
term: repeated fact
also: repeated facts
section: tables.once
def: One fact about the world that stands in many rows. Sooner or later somebody changes one copy and forgets another. Give the fact a table of its own. What was true on one day, like a fee, is no repeated fact.
lang: sql
example:
  SELECT ref, phone FROM sheet
  WHERE band = 'Damp Squib Quartet';
see: grain, foreign-key

id: primary-key
term: primary key
also: primary keys
section: tables.keys
def: The column, or the columns together, that name one row. The value never repeats and is never empty. In SQLite a key made of text may be empty after all, so write NOT NULL too.
lang: sql
example:
  CREATE TABLE cases (
    id TEXT NOT NULL PRIMARY KEY,
    thing TEXT NOT NULL);
see: natural-key, surrogate-key, foreign-key

id: natural-key
term: natural key
also: natural keys
section: tables.keys
def: A key that the world gives you, such as the serial number on a drum. It means something outside the database. That is why it can still change, or turn out to be there twice.
lang: sql
example:
  CREATE TABLE drums (
    serial TEXT NOT NULL PRIMARY KEY,
    maker TEXT);
see: primary-key, surrogate-key

id: surrogate-key
term: surrogate key
also: surrogate keys
section: tables.keys
def: A key that is made up only to name the row. It has no other meaning, so it never has to change. Here SQLite counts by itself, because the column is INTEGER PRIMARY KEY.
lang: sql
example:
  CREATE TABLE visits (
    id INTEGER PRIMARY KEY, day TEXT);
  INSERT INTO visits (day)
  VALUES ('2026-03-02');
see: primary-key, natural-key

id: index
term: index
also: indexes, indices
section: tables.keys
def: A sorted list of the values in a column, kept beside the table, so that a value is found quickly. In SQLite a primary key made of text gets one by itself, and so does UNIQUE. For a [[foreign-key|foreign key]] you make one.
lang: sql
example:
  CREATE INDEX store_day
  ON store (day);
see: primary-key

id: snowflake
term: Snowflake
also: standard table
section: tables.keys
def: A database that many companies use over the network. Its SQL is close to the SQL here, and this book says where the two differ. A standard table is its normal kind. It takes a primary key and does not enforce it.
lang: sql
example:
  SELECT ref, COUNT(*) AS n
  FROM store
  GROUP BY ref
  HAVING COUNT(*) > 1;
see: primary-key

id: smallest-unit
term: smallest unit
also: whole cents
section: tables.types
def: The smallest part that you count in, such as cents for money. Then every amount is a whole number, and whole numbers are exact. Divide by 100.0 only to show florins.
lang: sql
example:
  SELECT 6450 / 100.0 AS florins;
see: check-rule

id: check-rule
term: CHECK
also: check rule, CHECK constraint
section: tables.rules
def: A test inside a table that every new or changed row must take. A clear no keeps the row out. A test that gives no answer, because of NULL, lets it in.
lang: sql
example:
  CREATE TABLE tunes (
    title TEXT NOT NULL,
    minutes INTEGER
      CHECK (minutes > 0));
see: primary-key, foreign-key

id: foreign-key
term: foreign key
also: foreign keys, REFERENCES
section: tables.links
def: A column whose value must stand in another table as a key. It is on the side with the many rows, and it may be empty. SQLite checks it only after PRAGMA foreign_keys = ON, said again each time the database is opened.
lang: sql
example:
  CREATE TABLE notes (
    band TEXT NOT NULL
      REFERENCES cards(id),
    note TEXT);
see: primary-key, orphan, link-table

id: orphan
term: orphan
also: orphans
section: tables.links
def: A row whose link points at nobody: a hire for band 0999, when no card has that number. PRAGMA foreign_key_check finds such rows, also the old ones.
lang: sql
example:
  INSERT INTO desk VALUES ('H199',
    '0999', '2026-03-30', NULL, 1, 0);
  PRAGMA foreign_key_check;
see: foreign-key

id: link-table
term: link table
also: link tables, junction table
section: tables.many
def: The table in the middle when many rows here belong to many rows there. One row is one pair, and the pair is its key. Facts about the pair, such as a number of pieces, stand here too.
lang: sql
example:
  CREATE TABLE plays (
    player TEXT NOT NULL REFERENCES players(id),
    song TEXT NOT NULL REFERENCES songs(id),
    PRIMARY KEY (player, song));
see: foreign-key, primary-key, grain
