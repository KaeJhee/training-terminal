# match.keys
```sql body id=twice-in-store
SELECT ref, COUNT(*) AS trips
FROM store
GROUP BY ref
HAVING COUNT(*) > 1;
```
```output
ref  | trips
-----+------
H105 | 2
```
```cell sql id=is-it-a-key
task: A late scan comes in first. Then test the column ref of the store in one line: how many rows, how many different refs, and how many rows without a ref?
code:
  INSERT INTO store VALUES
    (513, NULL, '2026-03-30', 1);
  SELECT COUNT(*), COUNT(ref)
  FROM store;
key:
  INSERT INTO store VALUES
    (513, NULL, '2026-03-30', 1);
  SELECT COUNT(*),
    COUNT(DISTINCT ref),
    SUM(ref IS NULL)
  FROM store;
accept: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), COUNT(*) - COUNT(ref) FROM store;
accept: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), COUNT(*) FILTER (WHERE ref IS NULL) FROM store;
accept: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), SUM(CASE WHEN ref IS NULL THEN 1 ELSE 0 END) FROM store;
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(ref), COUNT(*) - COUNT(ref) FROM store;
reply: COUNT(ref) counts H105 twice. You want each ref once.
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), COUNT(*) - COUNT(DISTINCT ref) FROM store;
reply: The last number mixes two things: a row without a ref, and a ref that comes twice.
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), SUM(ref = NULL) FROM store;
reply: Nothing is ever equal to NULL, so there is nothing to add up. Ask with IS.
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref) FROM store;
reply: Two of three. The rows without a ref are still missing.
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), COUNT(ref IS NULL) FROM store;
reply: That test gives a 1 or a 0, and COUNT counts both. SUM adds up the ones.
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), SUM(ref IS NULL) FROM store WHERE ref IS NULL;
reply: WHERE drops all other rows before anything is counted. Put the test behind SELECT.
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(DISTINCT ref), COUNT(*), SUM(ref IS NULL) FROM store;
reply: Three numbers, in this order: all rows, each ref once, the rows without a ref.
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), COUNT(ref) - COUNT(DISTINCT ref) FROM store;
reply: The last number shows how often a ref is repeated. You want the rows that have none.
expect:
  13 | 10 | 2
```
# match.fanout
```sql body id=sum-that-grew
SELECT SUM(d.cents) AS after_join
FROM desk d
JOIN store s ON s.ref = d.ref;
SELECT SUM(cents) AS truth
FROM desk
WHERE ref IN (
  SELECT ref FROM store);
```
```output
161700
153450
```
```cell sql id=one-row-first
task: A late hire comes in first, and it left in two trips. For H105, H106 and H120, show the ref, the booked pieces and the pieces that left. One row for each hire.
code:
  INSERT INTO desk VALUES
    ('H120', '0007', '2026-03-30',
     NULL, 2, 1000);
  INSERT INTO store VALUES
    (513, 'H120', '2026-03-30', 1),
    (514, 'H120', '2026-03-30', 1);
  SELECT d.ref, d.pieces, s.pieces
  FROM desk d
  JOIN store s ON s.ref = d.ref
  WHERE d.ref IN
    ('H105', 'H106', 'H120');
key:
  INSERT INTO desk VALUES
    ('H120', '0007', '2026-03-30',
     NULL, 2, 1000);
  INSERT INTO store VALUES
    (513, 'H120', '2026-03-30', 1),
    (514, 'H120', '2026-03-30', 1);
  WITH trips AS (
    SELECT ref,
      SUM(pieces) AS sent
    FROM store
    GROUP BY ref)
  SELECT d.ref, d.pieces, t.sent
  FROM desk d
  JOIN trips t ON t.ref = d.ref
  WHERE d.ref IN
    ('H105', 'H106', 'H120');
accept: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT d.ref, d.pieces, SUM(s.pieces) FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120') GROUP BY d.ref, d.pieces;
accept: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT d.ref, d.pieces, (SELECT SUM(s.pieces) FROM store s WHERE s.ref = d.ref) FROM desk d WHERE d.ref IN ('H105', 'H106', 'H120');
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT d.ref, SUM(d.pieces), SUM(s.pieces) FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120') GROUP BY d.ref;
reply: The booked pieces count once for each trip now. That is the fan-out again, so do not add them up.
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); WITH trips AS ( SELECT ref, MAX(pieces) AS sent FROM store GROUP BY ref) SELECT d.ref, d.pieces, t.sent FROM desk d JOIN trips t ON t.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reply: One row each, good. But H105 left in two trips, so add its pieces up.
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); WITH trips AS ( SELECT ref, SUM(DISTINCT pieces) AS sent FROM store GROUP BY ref) SELECT d.ref, d.pieces, t.sent FROM desk d JOIN trips t ON t.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reply: H120 sent one piece on each trip. DISTINCT takes the second 1 for a double, and a piece is gone.
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); WITH trips AS ( SELECT ref, COUNT(*) AS sent FROM store GROUP BY ref) SELECT d.ref, d.pieces, t.sent FROM desk d JOIN trips t ON t.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reply: That counts the trips. Winnie asks for the pieces.
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT d.ref, d.pieces, s.pieces FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120') GROUP BY d.ref;
reply: One row each, but SQLite took the pieces of one trip and dropped the other. Add them up.
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT DISTINCT d.ref, d.pieces, s.pieces FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reply: DISTINCT only joins rows that are equal, and the two trips of H105 are not. Add the pieces up for each ref.
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT d.ref, d.pieces, s.pieces FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reply: H105 and H120 still have a row for each trip. Make one row for each ref first.
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT d.ref, d.pieces, SUM(s.pieces) FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reply: Without GROUP BY, SUM makes one row of everything.
expect:
  H105 | 5 | 5
  H106 | 1 | 2
  H120 | 2 | 2
```
```sql body id=p-two-by-three
WITH a(k) AS (VALUES (1), (1)),
b(k) AS (VALUES (1), (1), (1))
SELECT COUNT(*)
FROM a JOIN b ON b.k = a.k;
```
```output
COUNT(*)
--------
6
```
# match.missing
Snowflake, for the expert (F2): `a IS NOT DISTINCT FROM b` treats two NULLs as equal, as `IS` does in SQLite. Read in the documentation, not run: functions/is-distinct-from. FACTS.md 7.
```sql body id=no-booking
SELECT s.scan, s.ref, s.day
FROM store s
WHERE NOT EXISTS (
  SELECT 1 FROM desk d
  WHERE d.ref = s.ref);
```
```output
scan | ref  | day
-----+------+-----------
509  | NULL | 2026-03-19
510  | H110 | 2026-03-24
511  | H150 | 2026-03-25
512  | H109 | 2026-03-28
```
```cell sql id=no-trip
task: Now the other way round: which hires of the desk have no trip in the store? Show ref and out.
code:
  SELECT ref, out
  FROM desk
  WHERE ref NOT IN (
    SELECT ref FROM store);
key:
  SELECT d.ref, d.out
  FROM desk d
  WHERE NOT EXISTS (
    SELECT 1 FROM store s
    WHERE s.ref = d.ref);
accept: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.scan IS NULL;
accept: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.ref IS NULL;
accept: SELECT ref, out FROM desk WHERE ref NOT IN (SELECT ref FROM store WHERE ref IS NOT NULL);
reject: SELECT ref, out FROM desk WHERE ref NOT IN (SELECT ref FROM store);
reply: Not one? Scan 509 has no ref, and one NULL in the list silences NOT IN.
reject: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.ref <> d.ref;
reply: A hire without a trip has NULL there, and NULL is not unequal to anything either.
reject: SELECT d.ref, d.out FROM desk d JOIN store s ON s.ref = d.ref WHERE s.scan IS NULL;
reply: A plain JOIN has already dropped the hires without a trip.
reject: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.scan = NULL;
reply: Nothing is ever equal to NULL. Ask with IS.
reject: SELECT s.ref, s.day FROM store s WHERE NOT EXISTS (SELECT 1 FROM desk d WHERE d.ref = s.ref);
reply: Those are the trips without a hire, as in the example. Start from the desk this time.
reject: SELECT d.ref, d.out FROM desk d WHERE EXISTS ( SELECT 1 FROM store s WHERE s.ref = d.ref);
reply: Those are the hires that do have a trip. The task wants the others.
reject: SELECT ref, out FROM desk WHERE ref IN (SELECT ref FROM store);
reply: Those are the hires that do have a trip. The task wants the others.
reject: SELECT ref, out FROM desk WHERE NOT EXISTS (SELECT 1 FROM store WHERE ref = ref);
reply: Here ref = ref compares each trip with itself. Give the tables short names, d and s.
reject: SELECT d.ref, d.out FROM desk d WHERE NOT EXISTS (SELECT 1 FROM store s);
reply: That asks whether there is any trip at all. Ask for a trip with the ref of this hire.
reject: SELECT d.ref FROM desk d WHERE NOT EXISTS ( SELECT 1 FROM store s WHERE s.ref = d.ref);
reply: Each hire asks for a trip with its ref. Show ref and out of those that hear a no.
expect:
  H108 | 2026-03-19
  H111 | 2026-03-26
  H112 | 2026-03-31
```
# match.nokey
Snowflake, for the expert (F2): `DATEDIFF(day, a, b)` is b minus a, counted in calendar days. Read in the documentation, not run: functions/datediff. FACTS.md 7.
```sql body id=who-is-509
SELECT ref, out, pieces
FROM desk
WHERE out BETWEEN '2026-03-18'
  AND '2026-03-20';
```
```output
ref  | out        | pieces
-----+------------+-------
H108 | 2026-03-19 | 6
```
```cell sql id=second-pass
task: Late paper comes in first: four hires and two trips. Then find the hire behind each trip without a ref. Only hires without a trip may take part. The pieces are the same, and the days are at most one apart. Show scan and ref.
code:
  INSERT INTO desk VALUES
    ('H117', '0103', '2026-03-29',
     NULL, 4, 6000),
    ('H118', '0012', '2026-03-09',
     NULL, 6, 9000),
    ('H119', '0058', '2026-03-20',
     NULL, 6, 9000),
    ('H120', '0007', '2026-03-25',
     NULL, 4, 6000);
  INSERT INTO store VALUES
    (513, 'H119', '2026-03-20', 6),
    (514, NULL, '2026-03-26', 4);
  SELECT s.scan, d.ref
  FROM store s
  JOIN desk d
    ON abs(julianday(d.out)
      - julianday(s.day)) <= 14
  WHERE s.ref IS NULL;
key:
  INSERT INTO desk VALUES
    ('H117', '0103', '2026-03-29',
     NULL, 4, 6000),
    ('H118', '0012', '2026-03-09',
     NULL, 6, 9000),
    ('H119', '0058', '2026-03-20',
     NULL, 6, 9000),
    ('H120', '0007', '2026-03-25',
     NULL, 4, 6000);
  INSERT INTO store VALUES
    (513, 'H119', '2026-03-20', 6),
    (514, NULL, '2026-03-26', 4);
  SELECT s.scan, d.ref
  FROM store s
  JOIN desk d
    ON d.pieces = s.pieces
    AND abs(julianday(d.out)
      - julianday(s.day)) <= 1
  WHERE s.ref IS NULL
    AND NOT EXISTS (
      SELECT 1 FROM store x
      WHERE x.ref = d.ref);
accept: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND d.ref NOT IN (SELECT ref FROM store WHERE ref IS NOT NULL);
accept: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND julianday(d.out) - julianday(s.day) BETWEEN -1 AND 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON abs(julianday(d.out) - julianday(s.day)) <= 14 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: Two weeks is a wide window, so many hires fit. One day is the limit, and the pieces must be the same.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: H111 is only a day away from scan 514. But it was booked with 2 pieces, and 4 left. Compare the pieces too.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: H118 has 6 pieces like scan 509, and it was booked ten days before. Compare the days as well.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 14 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: H118 has 6 pieces like scan 509, but it was booked ten days before. The limit is one day.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND julianday(d.out) - julianday(s.day) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: Ten days too far on one side gives minus 10, and that is less than 1. Use abs to drop the minus.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND julianday(s.day) - julianday(d.out) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: Ten days too far on one side gives minus 10, and that is less than 1. Use abs to drop the minus.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND d.out = s.day WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: Scan 514 finds nobody. Its hire was booked for the day before, and one day apart is allowed.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL ;
reply: H119 fits scan 509 by day and pieces, but its trip is known: scan 513. Leave out the hires that have a trip.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: Scan 513 has a ref already, H119. Only trips without a ref are still looking.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND d.ref NOT IN (SELECT ref FROM store);
reply: No hire at all? The list behind NOT IN holds a NULL again. See 4.3, Only on one side.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND d.out - s.day <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: The days are texts, and a minus between texts takes only the year in front. julianday makes a number of the whole day.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE d.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: A hire always has its ref. The gap is in the store, so ask for s.ref.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = s.ref);
reply: H119 fits scan 509 by day and pieces, but its trip is known: scan 513. Leave out the hires that have a trip.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-29', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4); SELECT s.scan FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: Four limits: no ref on the trip, no trip for the hire, the same pieces, at most one day.
expect:
  509 | H108
  514 | H120
```
# match.pairs
```sql body id=four-pairs
WITH hires(ref, day, n) AS (
  VALUES ('H1', 1, 5),
    ('H2', 2, 5)),
trips(scan, day, n) AS (
  VALUES (1, 1, 5), (2, 2, 5))
SELECT h.ref, t.scan
FROM hires h
JOIN trips t ON t.n = h.n
  AND abs(t.day - h.day) <= 1;
```
```output
ref | scan
----+-----
H1  | 1
H1  | 2
H2  | 1
H2  | 2
```
```cell sql id=ask-a-person
task: The program may take a pair that is sure on both sides: one hire fits the trip, and one trip fits the hire. This version looks at one side only. Mend it. Show scan and ref.
code:
  WITH hires(ref, day, n) AS (
    VALUES ('H1', 1, 5),
      ('H2', 9, 3), ('H3', 20, 7),
      ('H4', 21, 7), ('H5', 40, 6),
      ('H6', 41, 6)),
  trips(scan, day, n) AS (
    VALUES (1, 1, 5), (2, 9, 3),
      (3, 10, 3), (4, 20, 7),
      (5, 30, 8), (6, 40, 6),
      (7, 41, 6)),
  fits AS (
    SELECT t.scan, h.ref,
      COUNT(*) OVER (PARTITION BY
        t.scan) AS hires
    FROM trips t
    JOIN hires h ON h.n = t.n
      AND abs(h.day - t.day) <= 1)
  SELECT scan, ref
  FROM fits
  WHERE hires = 1;
key:
  WITH hires(ref, day, n) AS (
    VALUES ('H1', 1, 5),
      ('H2', 9, 3), ('H3', 20, 7),
      ('H4', 21, 7), ('H5', 40, 6),
      ('H6', 41, 6)),
  trips(scan, day, n) AS (
    VALUES (1, 1, 5), (2, 9, 3),
      (3, 10, 3), (4, 20, 7),
      (5, 30, 8), (6, 40, 6),
      (7, 41, 6)),
  fits AS (
    SELECT t.scan, h.ref,
      COUNT(*) OVER (PARTITION BY
        t.scan) AS hires,
      COUNT(*) OVER (PARTITION BY
        h.ref) AS trips
    FROM trips t
    JOIN hires h ON h.n = t.n
      AND abs(h.day - t.day) <= 1)
  SELECT scan, ref
  FROM fits
  WHERE hires = 1 AND trips = 1;
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1;
reply: H2 has been given away twice, to the trips 2 and 3. Count the trips for each hire too.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1;
reply: The second count is there, but nobody asks for it. H2 still has two trips.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE trips = 1;
reply: Trip 4 stands beside two hires now. Both sides must be sure.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 OR trips = 1;
reply: One sure side is not enough. Both conditions must hold.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = trips;
reply: Two and two are equal as well, and nobody is sure there. Both numbers must be 1.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY t.scan) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND trips = 1;
reply: Both counts look at the trip now. One of them has to look at the hire.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan, h.ref) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1;
reply: With both columns, every pair is counted alone, so you always get a 1. Make two counts, one for each side.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6)), fits AS ( SELECT t.scan, h.ref, ROW_NUMBER() OVER (PARTITION BY t.scan ORDER BY h.ref) AS hires, ROW_NUMBER() OVER (PARTITION BY h.ref ORDER BY t.scan) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND trips = 1;
reply: A number 1 is only the first of several. Count the partners, do not number them.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT ref, scan FROM fits WHERE hires = 1 AND trips = 1;
reply: Two counts, one for the trip and one for the hire. Then show scan and ref where both are 1.
expect:
  1 | H1
```
# match.reasons
```sql body id=one-reason-each
WITH trips AS (
  SELECT COALESCE(s.ref, f.ref,
      'scan ' || s.scan) AS ref,
    COUNT(*) AS n,
    MIN(s.day) AS day,
    SUM(s.pieces) AS pieces
  FROM store s
  LEFT JOIN found f
    ON f.scan = s.scan
  GROUP BY 1),
booked AS (
  SELECT ref, out, pieces, cents
  FROM desk
  UNION ALL
  SELECT ref, NULL, NULL, cents
  FROM aside)
SELECT
  COALESCE(b.ref, t.ref) AS ref,
  b.ref IS NOT NULL AS hires,
  COALESCE(t.n, 0) AS trips,
  b.cents,
  CASE
    WHEN t.ref GLOB 'scan *'
      THEN 'no ref'
    WHEN b.ref IS NULL
      THEN 'never booked'
    WHEN b.out IS NULL
      THEN 'put aside'
    WHEN t.ref IS NULL
      AND b.out > '2026-03-30'
      THEN 'look next month'
    WHEN t.ref IS NULL
      THEN 'never left'
    WHEN b.pieces <> t.pieces
      THEN 'pieces differ'
    WHEN abs(julianday(b.out)
      - julianday(t.day)) > 1
      THEN 'day differs'
    ELSE 'match'
  END AS reason
FROM booked b
FULL JOIN trips t
  ON t.ref = b.ref
ORDER BY 1;
```
```output
ref  | hires | trips | cents  | reason
-----+-------+-------+--------+----------------
H101 | 1     | 1     | 6400   | match
H102 | 1     | 1     | 3000   | match
H103 | 1     | 1     | 124000 | match
H104 | 1     | 1     | 4500   | match
H105 | 1     | 2     | 8250   | match
H106 | 1     | 1     | 2500   | pieces differ
H107 | 1     | 1     | 4800   | day differs
H108 | 1     | 1     | NULL   | match
H109 | 1     | 1     | 2000   | put aside
H110 | 1     | 1     | 2000   | put aside
H111 | 1     | 0     | 3600   | never left
H112 | 1     | 0     | 5400   | look next month
H150 | 0     | 1     | NULL   | never booked
```
```cell sql id=order-of-reasons
task: Two late hires come in first, one of them with a trip. This version says that H112 never left. Mend the CASE: a hire without a trip that goes out after 30 March is look next month.
code:
  INSERT INTO desk VALUES
    ('H117', '0012', '2026-03-31',
     NULL, 1, 2500),
    ('H118', '0058', '2026-03-30',
     NULL, 2, 3000);
  INSERT INTO store VALUES
    (513, 'H117', '2026-03-31', 1);
  SELECT d.ref,
    CASE
      WHEN s.ref IS NULL
        THEN 'never left'
      WHEN d.out > '2026-03-30'
        THEN 'look next month'
      ELSE 'has a trip'
    END AS reason
  FROM desk d
  LEFT JOIN store s
    ON s.ref = d.ref
  WHERE d.ref IN ('H107', 'H111',
    'H112', 'H117', 'H118');
key:
  INSERT INTO desk VALUES
    ('H117', '0012', '2026-03-31',
     NULL, 1, 2500),
    ('H118', '0058', '2026-03-30',
     NULL, 2, 3000);
  INSERT INTO store VALUES
    (513, 'H117', '2026-03-31', 1);
  SELECT d.ref,
    CASE
      WHEN s.ref IS NULL
        AND d.out > '2026-03-30'
        THEN 'look next month'
      WHEN s.ref IS NULL
        THEN 'never left'
      ELSE 'has a trip'
    END AS reason
  FROM desk d
  LEFT JOIN store s
    ON s.ref = d.ref
  WHERE d.ref IN ('H107', 'H111',
    'H112', 'H117', 'H118');
accept: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out = '2026-03-31' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
accept: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NOT NULL THEN 'has a trip' WHEN d.out > '2026-03-30' THEN 'look next month' ELSE 'never left' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL THEN 'never left' WHEN d.out > '2026-03-30' THEN 'look next month' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reply: CASE stops at the first test that fits, and for H112 that is never left. The test with two conditions has to come first.
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL THEN 'never left' WHEN s.ref IS NULL AND d.out > '2026-03-30' THEN 'look next month' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reply: CASE stops at the first test that fits, and for H112 that is never left. The test with two conditions has to come first.
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN d.out > '2026-03-30' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reply: H117 left on the 31st, and its scan is here. Only a hire without a trip has to be looked for.
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL THEN 'look next month' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reply: H111 was due on 26 March. It cannot hide behind the end of the month.
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out > '2026-03-15' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reply: H111 was due on 26 March. It cannot hide behind the end of the month.
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out >= '2026-03-30' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reply: H118 was due on the 30th. A day late is the 31st, and that is still in March's file.
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out > '2026-03-31' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reply: H112 was due on the 31st, and that is not after the 31st. The task says: after the 30th.
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref = NULL AND d.out > '2026-03-30' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reply: Nothing is ever equal to NULL. Ask with IS.
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out > 2026-03-30 THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reply: A day needs its quote marks. Without them, it is a number: 2026 minus 3 minus 30.
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out > '2026-03-30' THEN 'look next month' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reply: There are three answers: look next month, never left, has a trip. Keep a place in the CASE for each.
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out > '2026-03-30' THEN 'next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reply: Two things must hold for look next month: no trip, and a day after 30 March.
expect:
  H107 | has a trip
  H111 | never left
  H112 | look next month
  H117 | has a trip
  H118 | never left
```
```cell sql id=close-april
task: April's scans are in store_april, and a late one comes in first. Find the trips of all hires with the reason look next month. Show ref, day and pieces.
code:
  INSERT INTO store_april VALUES
    (524, 'H107', '2026-04-02', 1);
  SELECT ref, reason
  FROM explained
  WHERE reason =
    'look next month';
key:
  INSERT INTO store_april VALUES
    (524, 'H107', '2026-04-02', 1);
  SELECT e.ref, a.day, a.pieces
  FROM explained e
  JOIN store_april a
    ON a.ref = e.ref
  WHERE e.reason =
    'look next month';
accept: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT ref, day, pieces FROM store_april WHERE ref IN (SELECT ref FROM explained WHERE reason = 'look next month');
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT ref, day, pieces FROM store_april;
reply: Those are all scans of April. Take only the hires that March still looks for.
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT e.ref, a.day, a.pieces FROM explained e JOIN store_april a ON a.ref = e.ref ;
reply: H107 has its trip in March, and this one is a second. Take only the hires whose reason is look next month.
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT e.ref, a.day, a.pieces FROM explained e JOIN store_april a ON a.ref = e.ref WHERE e.reason = 'never left';
reply: No row. H111 is not in April's file either, so it stays open. Ask for the other reason.
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT e.ref, a.day, a.pieces FROM explained e JOIN store a ON a.ref = e.ref WHERE e.reason = 'look next month';
reply: store holds March, and H112 is not in it. April's file is store_april.
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT e.ref, a.day FROM explained e JOIN store_april a ON a.ref = e.ref WHERE e.reason = 'look next month';
reply: The ref stands in both tables, so join on it. Then show ref, day and pieces.
expect:
  H112 | 2026-04-01 | 3
```
# match.report
Snowflake, for the expert (F2): in `ORDER BY ... DESC`, NULL counts as the largest value and comes first, unless `NULLS LAST` is written. Read in the documentation, not run: constructs/order-by. FACTS.md 7.
```sql body id=both-sides
SELECT SUM(hires) AS hires,
  SUM(trips) AS trips,
  SUM(cents) AS cents
FROM explained
UNION ALL
SELECT
  (SELECT COUNT(*) FROM desk) +
  (SELECT COUNT(*) FROM aside),
  (SELECT COUNT(*) FROM store),
  (SELECT SUM(cents) FROM desk) +
  (SELECT SUM(cents) FROM aside);
```
```output
hires | trips | cents
------+-------+-------
12    | 12    | 166450
12    | 12    | 166450
```
```cell sql id=by-reason
task: Make the report from the table explained. Show one line for each reason, with its hires, its trips and its cents, and then the number of its hires whose fee is not known. The most cents come first.
code:
  SELECT reason, COUNT(*)
  FROM explained
  GROUP BY reason;
key:
  SELECT reason, SUM(hires),
    SUM(trips),
    SUM(cents) AS cents,
    SUM(hires = 1
      AND cents IS NULL) AS open
  FROM explained
  GROUP BY reason
  ORDER BY cents DESC;
accept: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires) - COUNT(cents) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
accept: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(CASE WHEN hires = 1 AND cents IS NULL THEN 1 ELSE 0 END) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, COUNT(*), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reply: Under never booked stands a trip and no hire, and COUNT(*) counts it all the same. Add up the column hires.
reject: SELECT reason, COUNT(hires), COUNT(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reply: COUNT counts every row, also one with a 0 in it. Add the numbers up.
reject: SELECT reason, SUM(hires), SUM(trips), COALESCE(SUM(cents), 0) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reply: H150 was never booked, so nobody knows its fee. 0 says that it is free. Leave the NULL.
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reply: H150 is a trip and no hire, so it has no fee to look for. Count only the rows with a hire.
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents = NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reply: Nothing is ever equal to NULL. Ask with IS.
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents FROM explained GROUP BY reason ORDER BY cents DESC;
reply: Not all columns are there yet. The last one is the number of hires whose fee nobody knows.
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, COUNT(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reply: That test gives a 1 or a 0, and COUNT counts both. SUM adds up the ones.
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents), SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reply: Here ORDER BY cents looks at the fee of one single row. Give the sum a name: AS cents.
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained ORDER BY cents DESC;
reply: Without GROUP BY, everything lands in one line. You want a line for each reason.
reject: SELECT reason, hires, trips, cents FROM explained GROUP BY reason;
reply: Under match there are 6 hires, and you see one of them. Add the numbers up with SUM.
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ;
reply: Sort by the cents, and turn the order round, so that the most come first.
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents;
reply: Sort by the cents, and turn the order round, so that the most come first.
reject: SELECT reason, SUM(trips), SUM(hires), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reply: Five columns, in this order: reason, hires, trips, cents, and the hires without a known fee.
expect:
  match | 6 | 7 | 146150 | 1
  look next month | 1 | 0 | 5400 | 0
  day differs | 1 | 1 | 4800 | 0
  put aside | 2 | 2 | 4000 | 0
  never left | 1 | 0 | 3600 | 0
  pieces differ | 1 | 1 | 2500 | 0
  never booked | 0 | 1 | NULL | 0
```
# match.workshop
```sql body id=the-movers
SELECT job, no, day, piano
FROM movers;
```
```output
job | no   | day        | piano
----+------+------------+------
J1  | 7    | 2026-03-02 | P01
J2  | 8    | 2026-03-04 | P02
J3  | 8    | 2026-03-27 | P02
J4  | 9    | 2026-03-17 | P03
J5  | 11   | 2026-03-23 | P07
J6  | NULL | 2026-03-30 | P02
J7  | 21   | 2026-03-26 | P05
J8  | 19   | 2026-03-28 | P09
```
```cell sql id=ws4-keys
task: Which numbers come more than once in movers? Show the number, how many jobs, and the first and last day.
code:
  SELECT no, day
  FROM movers;
key:
  SELECT no, COUNT(*),
    MIN(day), MAX(day)
  FROM movers
  GROUP BY no
  HAVING COUNT(*) > 1;
reject: SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers GROUP BY no ;
reply: Most numbers come once, and those are no trouble. Keep the groups with more than one job.
reject: SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers WHERE COUNT(*) > 1 GROUP BY no;
reply: WHERE looks at single rows, before there are any groups. A test for a group stands in HAVING.
reject: SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers GROUP BY no, day HAVING COUNT(*) > 1;
reply: Now each day is a group of its own, and none has two jobs. Group by the number alone.
reject: SELECT no, COUNT(*) FROM movers GROUP BY no HAVING COUNT(*) > 1;
reply: That is the number and its jobs. Add the first and the last day.
reject: SELECT no, day FROM movers WHERE no = 8;
reply: One group for each number, then a count, and the smallest and largest day.
expect:
  8 | 2 | 2026-03-04 | 2026-03-27
```
```cell sql id=ws4-propose
task: Three jobs have no partner in ludlam. For each, show the job, its number, and the rental with the same piano that starts within 3 days, or NULL when there is none.
code:
  SELECT m.job, m.no
  FROM movers m
  WHERE m.no NOT IN (
    SELECT no FROM ludlam);
key:
  SELECT m.job, m.no, l.no AS maybe
  FROM movers m
  LEFT JOIN ludlam l
    ON l.piano = m.piano
    AND abs(julianday(l.start)
      - julianday(m.day)) <= 3
  WHERE NOT EXISTS (
    SELECT 1 FROM ludlam x
    WHERE x.no = m.no);
accept: SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE (m.no IS NULL OR m.no NOT IN (SELECT no FROM ludlam));
accept: SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam x ON x.no = m.no LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE x.no IS NULL;
reject: SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE m.no NOT IN (SELECT no FROM ludlam);
reply: J6 is missing. It has no number, so NOT IN gives no answer for it.
reject: SELECT m.job, m.no, l.no AS maybe FROM movers m JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: Two jobs have dropped out. No partner is an answer too, so keep them.
reject: SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no) AND abs(julianday(l.start) - julianday(m.day)) <= 3;
reply: Two jobs have dropped out. Behind WHERE, the test for the days gets no yes from them. It belongs behind ON.
reject: SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: J6 gets rental 8 as well, and that one began weeks before. The limit is 3 days.
reject: SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND julianday(l.start) - julianday(m.day) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: Rental 8 began 26 days before job J6. That gives minus 26, and it is less than 3. Use abs.
reject: SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: J7 brought piano P05, and rental 11 is for P01. Compare the pianos too.
reject: SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 ;
reply: These are all eight jobs. Keep only those whose number is not in ludlam.
reject: SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE l.no IS NULL;
reply: That asks whether a piano fits. But J5 has a good number, and J6 found a rental. Ask whether the number is in ludlam.
reject: SELECT m.job, m.no FROM movers m WHERE NOT EXISTS (SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: Three jobs, good. Now the last column: a rental by piano and day, or NULL.
reject: SELECT m.job, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: Three rows, for J6, J7 and J8. Each shows the job, its number, and a rental or NULL.
expect:
  J6 | NULL | 14
  J7 | 21 | NULL
  J8 | 19 | NULL
```
```cell sql id=ws4-aside
task: Show no, piano and customer of the lines in raw_ludlam whose number is 21 with its two digits swapped.
code:
  SELECT no, piano, customer
  FROM raw_ludlam
  WHERE no = '21';
key:
  SELECT no, piano, customer
  FROM raw_ludlam
  WHERE substr(no, 2, 1)
    || substr(no, 1, 1) = '21';
accept: SELECT no, piano, customer FROM raw_ludlam WHERE no = '12';
reject: SELECT no, piano, customer FROM raw_ludlam WHERE no LIKE '%2%' OR no LIKE '%1%';
reply: That is every number with a 1 or a 2 in it. You know both digits, and their places.
reject: SELECT no, piano, customer FROM ludlam WHERE no = 12;
reply: ludlam holds only the clean rentals. Every line of the file stands in raw_ludlam.
reject: SELECT no, piano, customer FROM raw_ludlam WHERE substr(no, 1, 1) || substr(no, 2, 1) = '21';
reply: That puts the digits together as they were. Take the second one first.
reject: SELECT no, piano, customer FROM raw_ludlam WHERE no = '21';
reply: There is no line with 21, and that is the trouble. Swap the digits, then compare.
expect:
  12 | P05 | Tin Gate Choir
```
```cell sql id=ws4-report
task: Explain every rental and every job. The first two reasons are there. Add five more, in this order: put aside (no start), never moved (no job), moved twice (more than one job), other piano, day differs (more than 1 day apart). Show reason, rentals and jobs.
code:
  WITH moves AS (
    SELECT
      CASE WHEN f.sure
        THEN f.no
        ELSE m.no END AS no,
      COUNT(*) AS n,
      MIN(m.day) AS day,
      MIN(m.piano) AS piano,
      MIN(f.sure) AS sure
    FROM movers m
    LEFT JOIN found_jobs f
      ON f.job = m.job
    GROUP BY 1),
  booked AS (
    SELECT no, piano, start
    FROM ludlam
    UNION ALL
    SELECT no, piano, NULL
    FROM ludlam_aside),
  judged AS (
    SELECT
      b.no IS NOT NULL AS rentals,
      COALESCE(m.n, 0) AS drives,
      CASE
        WHEN b.no IS NULL
          AND m.sure = 0
          THEN 'number to check'
        WHEN b.no IS NULL
          THEN 'never booked'
        ELSE 'match'
      END AS reason
    FROM booked b
    FULL JOIN moves m
      ON m.no = b.no)
  SELECT reason,
    SUM(rentals), SUM(drives)
  FROM judged
  GROUP BY reason
  ORDER BY reason;
key:
  WITH moves AS (
    SELECT
      CASE WHEN f.sure
        THEN f.no
        ELSE m.no END AS no,
      COUNT(*) AS n,
      MIN(m.day) AS day,
      MIN(m.piano) AS piano,
      MIN(f.sure) AS sure
    FROM movers m
    LEFT JOIN found_jobs f
      ON f.job = m.job
    GROUP BY 1),
  booked AS (
    SELECT no, piano, start
    FROM ludlam
    UNION ALL
    SELECT no, piano, NULL
    FROM ludlam_aside),
  judged AS (
    SELECT
      b.no IS NOT NULL AS rentals,
      COALESCE(m.n, 0) AS drives,
      CASE
        WHEN b.no IS NULL
          AND m.sure = 0
          THEN 'number to check'
        WHEN b.no IS NULL
          THEN 'never booked'
        WHEN b.start IS NULL
          THEN 'put aside'
        WHEN m.no IS NULL
          THEN 'never moved'
        WHEN m.n > 1
          THEN 'moved twice'
        WHEN m.piano <> b.piano
          THEN 'other piano'
        WHEN abs(julianday(m.day)
          - julianday(b.start)) > 1
          THEN 'day differs'
        ELSE 'match'
      END AS reason
    FROM booked b
    FULL JOIN moves m
      ON m.no = b.no)
  SELECT reason,
    SUM(rentals), SUM(drives)
  FROM judged
  GROUP BY reason
  ORDER BY reason;
reject: WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Five reasons are still missing. Begin with put aside: the rental has no start.
reject: WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: The line of rental 12 has no start, so nobody could plan a van. Put aside comes before the questions about jobs.
reject: WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN m.no IS NULL THEN 'never moved' WHEN b.start IS NULL THEN 'put aside' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: The line of rental 12 has no start, so nobody could plan a van. Put aside comes before the questions about jobs.
reject: WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 10 has no job at all, and it passes as a match. Ask for never moved.
reject: WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 8 has two jobs, 23 days apart, and it passes as a match. The first day hides the second one.
reject: WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 11 is for piano P01, and the movers brought P07. That needs a reason of its own.
reject: WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 9 was moved three days late, and it passes as a match. Compare the days.
reject: WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b LEFT JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: The jobs without a rental are missing. LEFT JOIN keeps one side only.
reject: WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 3 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Check the words, the order and the limits. The days may be 1 apart, not more.
reject: WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start = NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Nothing is ever equal to NULL. Ask with IS.
expect:
  day differs | 1 | 1
  match | 2 | 2
  moved twice | 1 | 2
  never booked | 0 | 1
  never moved | 1 | 0
  number to check | 0 | 1
  other piano | 1 | 1
  put aside | 2 | 0
```
