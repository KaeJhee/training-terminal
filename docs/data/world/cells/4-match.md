# match.keys
Snowflake, for the expert (F2): a standard table does not enforce `PRIMARY KEY`. Read in the documentation, not run: constraints-overview. FACTS.md 7.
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
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), SUM(ref IS NOT NULL) FROM store;
reply: The last number counts the rows that do have a ref. You want the others.
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), SUM(ref = '') FROM store;
reply: The ref is NULL there, and that is no empty text. Ask with IS NULL.
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*) FROM store; SELECT COUNT(DISTINCT ref) FROM store; SELECT SUM(ref IS NULL) FROM store;
reply: One line, so put all three behind one SELECT, with commas between them.
reject: SELECT 13, 10, 2;
reply: The numbers are right. Now let the query count them in store.
needs: The numbers are right. Now let the query count them in store.
  FROM store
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
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT d.ref, d.pieces, SUM(pieces) FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120') GROUP BY d.ref;
reply: Both tables have a column pieces. Say which one you mean: d.pieces or s.pieces.
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); WITH trips AS ( SELECT ref, SUM(pieces) FROM store GROUP BY ref) SELECT d.ref, d.pieces, t.pieces FROM desk d JOIN trips t ON t.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reply: Give the sum in the step trips a name, such as sent. Then ask for that name: t.sent.
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); WITH trips AS ( SELECT ref, SUM(pieces) AS sent FROM store GROUP BY ref, scan) SELECT d.ref, d.pieces, t.sent FROM desk d JOIN trips t ON t.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reply: Now each scan is a group of its own, so H105 still has two rows. Group by the ref alone.
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); WITH trips AS ( SELECT ref, SUM(pieces) AS sent FROM store GROUP BY ref) SELECT d.ref, d.pieces, t.sent FROM desk d JOIN trips t ON t.ref = d.ref ;
reply: The task asks for three hires only: H105, H106 and H120.
reject: SELECT 'H105', 5, 5 UNION ALL SELECT 'H106', 1, 2 UNION ALL SELECT 'H120', 2, 2;
reply: The rows are right. Now let the query add up the pieces in store.
needs: The rows are right. Now let the query add up the pieces in store.
  pieces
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
task: Now the other way round: which hires of the desk have no trip in the store? Show ref and out. The last line counts the hires, the trips, and the trips without a ref. Leave it there, and leave the tables as they are.
code:
  SELECT ref, out
  FROM desk
  WHERE ref NOT IN (
    SELECT ref FROM store);
  SELECT * FROM both_sides;
key:
  SELECT d.ref, d.out
  FROM desk d
  WHERE NOT EXISTS (
    SELECT 1 FROM store s
    WHERE s.ref = d.ref);
  SELECT * FROM both_sides;
accept: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.scan IS NULL; SELECT * FROM both_sides;
accept: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.ref IS NULL; SELECT * FROM both_sides;
accept: SELECT ref, out FROM desk WHERE ref NOT IN (SELECT ref FROM store WHERE ref IS NOT NULL); SELECT * FROM both_sides;
reject: SELECT ref, out FROM desk WHERE ref NOT IN (SELECT ref FROM store); SELECT * FROM both_sides;
reply: Not one? Scan 509 has no ref, and one NULL in the list silences NOT IN.
reject: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.ref <> d.ref; SELECT * FROM both_sides;
reply: A hire without a trip has NULL there, and NULL is not unequal to anything either.
reject: SELECT d.ref, d.out FROM desk d JOIN store s ON s.ref = d.ref WHERE s.scan IS NULL; SELECT * FROM both_sides;
reply: A plain JOIN has already dropped the hires without a trip.
reject: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.scan = NULL; SELECT * FROM both_sides;
reply: Nothing is ever equal to NULL. Ask with IS.
reject: SELECT s.ref, s.day FROM store s WHERE NOT EXISTS (SELECT 1 FROM desk d WHERE d.ref = s.ref); SELECT * FROM both_sides;
reply: Those are the trips without a hire, as in the example. Start from the desk this time.
reject: SELECT d.ref, d.out FROM desk d WHERE EXISTS ( SELECT 1 FROM store s WHERE s.ref = d.ref); SELECT * FROM both_sides;
reply: Those are the hires that do have a trip. The task wants the others.
reject: SELECT ref, out FROM desk WHERE ref IN (SELECT ref FROM store); SELECT * FROM both_sides;
reply: Those are the hires that do have a trip. The task wants the others.
reject: SELECT ref, out FROM desk WHERE NOT EXISTS (SELECT 1 FROM store WHERE ref = ref); SELECT * FROM both_sides;
reply: Here ref = ref compares each trip with itself. Give the tables short names, d and s.
reject: SELECT d.ref, d.out FROM desk d WHERE NOT EXISTS (SELECT 1 FROM store s); SELECT * FROM both_sides;
reply: That asks whether there is any trip at all. Ask for a trip with the ref of this hire.
reject: SELECT d.ref FROM desk d WHERE NOT EXISTS ( SELECT 1 FROM store s WHERE s.ref = d.ref); SELECT * FROM both_sides;
reply: Each hire looks for a trip with its ref. Show ref and out of the hires that find none.
reject: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref; SELECT * FROM both_sides;
reply: The LEFT JOIN is a good start: a hire without a trip has NULL beside it. Now keep only those rows.
reject: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref AND s.ref IS NULL; SELECT * FROM both_sides;
reply: Behind ON, the test for NULL drops no hire. Put it behind WHERE.
reject: SELECT * FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.ref IS NULL; SELECT * FROM both_sides;
reply: The task asks for two columns only: ref and out.
reject: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IS NULL; SELECT * FROM both_sides;
reply: A hire always has its ref. The NULL is on the other side, in the columns of store.
reject: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.ref IS NOT NULL; SELECT * FROM both_sides;
reply: Those are the hires that do have a trip. The task wants the others.
reject: SELECT d.ref, d.day FROM desk d WHERE NOT EXISTS ( SELECT 1 FROM store s WHERE s.ref = d.ref); SELECT * FROM both_sides;
reply: desk has no day. There, the planned day is called out.
reject: SELECT ref, out FROM desk WHERE ref IN ('H108', 'H111', 'H112'); SELECT * FROM both_sides;
reply: The hires are right. Now let the query find them: each hire has to look for its trip in store.
reject: DELETE FROM store WHERE ref IS NULL; SELECT ref, out FROM desk WHERE ref NOT IN (SELECT ref FROM store); SELECT * FROM both_sides;
reply: A trip without a ref is a trip all the same. Leave the tables as they are, and change the question.
reject: UPDATE store SET ref = '' WHERE ref IS NULL; SELECT ref, out FROM desk WHERE ref NOT IN (SELECT ref FROM store); SELECT * FROM both_sides;
reply: A trip without a ref is a trip all the same. Leave the tables as they are, and change the question.
reject: SELECT d.ref, d.out FROM desk d WHERE NOT EXISTS (SELECT 1 FROM store s WHERE s.ref = d.ref);
reply: The last line belongs to the task, so put it back: SELECT * FROM both_sides.
needs: The hires are right. Now let the query find them: each hire has to look for its trip in store.
  store
expect:
  H108 | 2026-03-19
  H111 | 2026-03-26
  H112 | 2026-03-31
  10 | 12 | 1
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
task: Late paper comes in first: five hires and three trips. Then find the hire behind each trip without a ref. Only hires without a trip may take part. The pieces are the same, and the days are at most one apart. Show scan and ref.
code:
  INSERT INTO desk VALUES
    ('H117', '0103', '2026-03-28',
     NULL, 4, 6000),
    ('H118', '0012', '2026-03-09',
     NULL, 6, 9000),
    ('H119', '0058', '2026-03-20',
     NULL, 6, 9000),
    ('H120', '0007', '2026-03-25',
     NULL, 4, 6000),
    ('H134', '0044', '2026-03-26',
     NULL, 4, 6000);
  INSERT INTO store VALUES
    (513, 'H119', '2026-03-20', 6),
    (514, NULL, '2026-03-26', 4),
    (515, 'H134', '2026-03-26', 4);
  SELECT s.scan, d.ref
  FROM store s
  JOIN desk d
    ON abs(julianday(d.out)
      - julianday(s.day)) <= 14
  WHERE s.ref IS NULL;
key:
  INSERT INTO desk VALUES
    ('H117', '0103', '2026-03-28',
     NULL, 4, 6000),
    ('H118', '0012', '2026-03-09',
     NULL, 6, 9000),
    ('H119', '0058', '2026-03-20',
     NULL, 6, 9000),
    ('H120', '0007', '2026-03-25',
     NULL, 4, 6000),
    ('H134', '0044', '2026-03-26',
     NULL, 4, 6000);
  INSERT INTO store VALUES
    (513, 'H119', '2026-03-20', 6),
    (514, NULL, '2026-03-26', 4),
    (515, 'H134', '2026-03-26', 4);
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
accept: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND d.ref NOT IN (SELECT ref FROM store WHERE ref IS NOT NULL);
accept: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND julianday(d.out) - julianday(s.day) BETWEEN -1 AND 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON abs(julianday(d.out) - julianday(s.day)) <= 14 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: Two weeks is a wide window, so many hires fit. One day is the limit, and the pieces must be the same.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: H111 was due out on the very day of scan 514. But it was booked with 2 pieces, and 4 left. Compare the pieces too.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: H118 has 6 pieces like scan 509, and it was booked ten days before. Compare the days as well.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 14 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: H118 has 6 pieces like scan 509, but it was booked ten days before. The limit is one day.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND julianday(d.out) - julianday(s.day) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: Too far on one side gives a number below zero, and that is less than 1 as well. Use abs to drop the minus.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND julianday(s.day) - julianday(d.out) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: Too far on one side gives a number below zero, and that is less than 1 as well. Use abs to drop the minus.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND d.out = s.day WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: Scan 514 finds nobody. Its hire was booked for the day before, and one day apart is allowed.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL ;
reply: H119 fits scan 509 by day and pieces, but its trip is known: scan 513. Leave out the hires that have a trip.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: Scan 513 has a ref already, H119. Only trips without a ref are still looking.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND d.ref NOT IN (SELECT ref FROM store);
reply: No hire at all? The list behind NOT IN holds a NULL again. See 4.3, Only on one side.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND d.out - s.day <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: The days are texts, and a minus between texts takes only the year in front. julianday makes a number of the whole day.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE d.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: A hire always has its ref. The gap is in the store, so ask for s.ref.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = s.ref);
reply: H119 fits scan 509 by day and pieces, but its trip is known: scan 513. Leave out the hires that have a trip.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: Four limits: no ref on the trip, no trip for the hire, the same pieces, at most one day.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 2 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: H117 has 4 pieces like scan 514, but it was booked for two days later. The limit is one day.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.day) - julianday(s.day)) <= 1 WHERE s.ref IS NULL ;
reply: In desk the day is called out, in store it is called day. So say d.out and s.day.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 AND WHERE s.ref IS NULL ;
reply: A query has one WHERE, and an AND must stand between two tests.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON pieces = pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL ;
reply: Both tables have the columns ref and pieces. Say which one you mean, as in s.ref and d.pieces.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT * FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: The task asks for two columns only: scan and ref.
reject: SELECT 509, 'H108' UNION ALL SELECT 514, 'H120';
reply: Both pairs are right. Now let the query find them in desk and store.
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL;
reply: Both pairs are right. But all the late paper has to come in as it was: it is there to test your limits.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND d.ref <> 'H119';
reply: H134 has its trip as well, scan 515. Do not name the hires: let the query ask the store which ones have a trip.
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND d.ref NOT IN ('H119');
reply: H134 has its trip as well, scan 515. Do not name the hires: let the query ask the store which ones have a trip.
needs: Both pairs are right. Now let the query find them in desk and store.
  pieces
needs: Both pairs are right. But all the late paper has to come in as it was: it is there to test your limits.
  ('H117', '0103', '2026-03-28',
   NULL, 4, 6000),
  ('H118', '0012', '2026-03-09',
   NULL, 6, 9000),
  ('H119', '0058', '2026-03-20',
   NULL, 6, 9000),
  ('H120', '0007', '2026-03-25',
   NULL, 4, 6000),
  ('H134', '0044', '2026-03-26',
   NULL, 4, 6000);
  INSERT INTO store VALUES
  (513, 'H119', '2026-03-20', 6),
  (514, NULL, '2026-03-26', 4),
  (515, 'H134', '2026-03-26', 4)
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
      ('H6', 41, 6), ('H7', 50, 2),
      ('H8', 60, 4)),
  trips(scan, day, n) AS (
    VALUES (1, 1, 5), (2, 9, 3),
      (3, 10, 3), (4, 20, 7),
      (5, 30, 8), (6, 40, 6),
      (7, 41, 6), (8, 50, 2),
      (9, 60, 4), (10, 61, 4)),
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
      ('H6', 41, 6), ('H7', 50, 2),
      ('H8', 60, 4)),
  trips(scan, day, n) AS (
    VALUES (1, 1, 5), (2, 9, 3),
      (3, 10, 3), (4, 20, 7),
      (5, 30, 8), (6, 40, 6),
      (7, 41, 6), (8, 50, 2),
      (9, 60, 4), (10, 61, 4)),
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
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1;
reply: H2 has been given away twice, to the trips 2 and 3. Count the trips for each hire too.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1;
reply: The second count is there, but nobody asks for it. H2 still has two trips.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE trips = 1;
reply: Trip 4 stands beside two hires now. Both sides must be sure.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 OR trips = 1;
reply: One sure side is not enough. Both conditions must hold.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = trips;
reply: Two and two are equal as well, and nobody is sure there. Both numbers must be 1.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY t.scan) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND trips = 1;
reply: Both counts look at the trip now. One of them has to look at the hire.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan, h.ref) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1;
reply: With both columns, every pair is counted alone, so you always get a 1. Make two counts, one for each side.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, ROW_NUMBER() OVER (PARTITION BY t.scan ORDER BY h.ref) AS hires, ROW_NUMBER() OVER (PARTITION BY h.ref ORDER BY t.scan) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND trips = 1;
reply: A number 1 is only the first of several. Count the partners, do not number them.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT ref, scan FROM fits WHERE hires = 1 AND trips = 1;
reply: Two counts, one for the trip and one for the hire. Then show scan and ref where both are 1.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY h.ref) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1;
reply: Now you count only the trips for each hire. But trip 4 has two hires to choose from. Keep the first count, and add this one.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND trips = 1;
reply: There is no count called trips yet. Make it in the step fits, beside the first one.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY h.ref) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND trips = 1;
reply: Both counts look at the hire now. One of them has to look at the trip.
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER () AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND trips = 1;
reply: An empty OVER counts all pairs together. PARTITION BY says what to count for.
reject: SELECT 1, 'H1';
reply: There is more than one sure pair. Let the query find them, among all hires and trips.
reject: SELECT 1, 'H1' UNION ALL SELECT 8, 'H7';
reply: The pairs are right. Now let the query find them among all hires and trips: put both lists back as they were.
reject: WITH hires(ref, day, n) AS (VALUES ('H1', 1, 5), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2)), trips(scan, day, n) AS (VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS (SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1;
reply: The pairs are right. Now let the query find them among all hires and trips: put both lists back as they were.
reject: WITH hires(ref, day, n) AS (VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS (VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS (SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 LIMIT 1;
reply: Do not pick the pairs by hand: one is forgotten, or one is too many. Count for the trip and for the hire, and let both numbers decide.
reject: WITH hires(ref, day, n) AS (VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS (VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS (SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND ref = 'H1';
reply: Do not pick the pairs by hand: one is forgotten, or one is too many. Count for the trip and for the hire, and let both numbers decide.
reject: WITH hires(ref, day, n) AS (VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS (VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS (SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND ref <> 'H2';
reply: Do not pick the pairs by hand: one is forgotten, or one is too many. Count for the trip and for the hire, and let both numbers decide.
needs: The pairs are right. Now let the query find them among all hires and trips: put both lists back as they were.
  ('H1', 1, 5),
    ('H2', 9, 3), ('H3', 20, 7),
    ('H4', 21, 7), ('H5', 40, 6),
    ('H6', 41, 6), ('H7', 50, 2),
    ('H8', 60, 4)),
  trips(scan, day, n) AS (
    VALUES (1, 1, 5), (2, 9, 3),
    (3, 10, 3), (4, 20, 7),
    (5, 30, 8), (6, 40, 6),
    (7, 41, 6), (8, 50, 2),
    (9, 60, 4), (10, 61, 4))
expect:
  1 | H1
  8 | H7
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
reply: There are three answers: look next month, never left, has a trip. Each needs its place in the CASE, written letter for letter.
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out > '2026-03-30' THEN 'Look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reply: The reason must be written letter for letter, all in small letters: look next month.
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL OR d.out > '2026-03-30' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reply: Two things must hold for look next month: no trip, and a day after 30 March.
reject: SELECT 'H107', 'has a trip' UNION ALL SELECT 'H111', 'never left' UNION ALL SELECT 'H112', 'look next month' UNION ALL SELECT 'H117', 'has a trip' UNION ALL SELECT 'H118', 'never left';
reply: The reasons are right. Now let the CASE find them by the day in the column out.
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN d.ref = 'H112' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reply: The reasons are right. Now let the CASE find them by the day in the column out.
needs: The reasons are right. Now let the CASE find them by the day in the column out.
  out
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
reply: April has scans of other hires, too. Take only the hires that March still looks for.
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT e.ref, a.day, a.pieces FROM explained e JOIN store_april a ON a.ref = e.ref ;
reply: H107 has its trip in March, and this one is a second. Take only the hires whose reason is look next month.
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT e.ref, a.day, a.pieces FROM explained e JOIN store_april a ON a.ref = e.ref WHERE e.reason = 'never left';
reply: H111 never left, and April's file does not know it either. So it stays open. Ask for the other reason.
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT e.ref, a.day, a.pieces FROM explained e JOIN store a ON a.ref = e.ref WHERE e.reason = 'look next month';
reply: store holds March, and H112 is not in it. April's file is store_april.
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT e.ref, a.day FROM explained e JOIN store_april a ON a.ref = e.ref WHERE e.reason = 'look next month';
reply: The ref stands in both tables, so join on it. Then show ref, day and pieces.
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT e.ref, a.day, a.pieces FROM explained e JOIN store_april a ON a.ref = e.ref WHERE e.reason = 'Look next month';
reply: Take the reason look next month, and write it letter for letter, all in small letters.
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT ref, day, pieces FROM store_april WHERE ref = 'H112';
reply: The trip is right. Now let the query find its hire by the reason in explained.
reject: SELECT e.ref, a.day, a.pieces FROM explained e JOIN store_april a ON a.ref = e.ref WHERE e.reason <> 'match';
reply: The trip is right. But the late scan has to come in as it was: it is there to test your query.
needs: The trip is right. Now let the query find its hire by the reason in explained.
  reason
needs: The trip is right. But the late scan has to come in as it was: it is there to test your query.
  (524, 'H107',
expect:
  H112 | 2026-04-01 | 3
```
# match.report
Snowflake, for the expert (F2): in `ORDER BY ... DESC`, NULL counts as the largest value and comes first, unless `NULLS LAST` is written or the parameter `DEFAULT_NULL_ORDERING` is set to `FIRST`. Read in the documentation, not run: constructs/order-by. FACTS.md 7.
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
reply: H150 is a trip and no hire, so it has no fee to look for. Ask for hires = 1 in the same test.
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
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(cents IS NULL) AS open FROM explained WHERE hires = 1 GROUP BY reason ORDER BY cents DESC;
reply: WHERE drops the line never booked, and its trip is lost. Put the test hires = 1 inside SUM instead.
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained WHERE hires = 1 GROUP BY reason ORDER BY cents DESC;
reply: WHERE drops the line never booked, and its trip is lost. Put the test hires = 1 inside SUM instead.
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, COUNT(*) AS open FROM explained WHERE cents IS NULL GROUP BY reason ORDER BY cents DESC;
reply: WHERE drops rows before anything is added up. But every row belongs in this report.
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason HAVING SUM(hires) > 0 ORDER BY cents DESC;
reply: HAVING drops whole lines. But every reason belongs in this report, never booked too.
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, COUNT(*) - COUNT(cents) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reply: COUNT(*) also counts H150, a trip without a hire and so without a fee. Start from the number of hires.
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents = 0) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reply: A fee of 0 means free. A fee that nobody knows is NULL, so ask with IS NULL.
reject: SELECT reason, SUM(hire), SUM(trips), SUM(cents) AS cents FROM explained GROUP BY reason ORDER BY cents DESC;
reply: The columns are called reason, hires, trips and cents.
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, FROM explained GROUP BY reason ORDER BY cents DESC;
reply: There is a comma too many in front of FROM.
reject: SELECT 'match', 6, 7, 146150, 1 UNION ALL SELECT 'look next month', 1, 0, 5400, 0 UNION ALL SELECT 'day differs', 1, 1, 4800, 0 UNION ALL SELECT 'put aside', 2, 2, 4000, 0 UNION ALL SELECT 'never left', 1, 0, 3600, 0 UNION ALL SELECT 'pieces differ', 1, 1, 2500, 0 UNION ALL SELECT 'never booked', 0, 1, NULL, 0;
reply: The report is right. Now let the query make it from explained.
needs: The report is right. Now let the query make it from explained.
  explained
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
task: A late job comes in first. Which numbers come more than once in movers? Show each, its number of jobs, first day and last day.
code:
  INSERT INTO movers VALUES
    ('J17', 9, '2026-03-30', 'P03');
  SELECT no, day
  FROM movers;
key:
  INSERT INTO movers VALUES
    ('J17', 9, '2026-03-30', 'P03');
  SELECT no, COUNT(*),
    MIN(day), MAX(day)
  FROM movers
  GROUP BY no
  HAVING COUNT(*) > 1;
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers GROUP BY no ;
reply: Most numbers come once, and those are no trouble. Keep the groups with more than one job.
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers WHERE COUNT(*) > 1 GROUP BY no;
reply: WHERE looks at single rows, before there are any groups. A test for a group stands in HAVING.
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers GROUP BY no, day HAVING COUNT(*) > 1;
reply: Now each day is a group of its own, and none has two jobs. Group by the number alone.
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*) FROM movers GROUP BY no HAVING COUNT(*) > 1;
reply: That is the number and its jobs. Add the first and the last day.
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, day FROM movers WHERE no = 8;
reply: Number 9 comes twice, too. So name no number, and count the jobs of each.
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers GROUP BY no HAVING no > 1;
reply: That tests the number itself. Test how many jobs it has.
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers HAVING COUNT(*) > 1;
reply: Without GROUP BY, all jobs make one line. Make a group for each number.
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers GROUP BY job HAVING COUNT(*) > 1;
reply: Each job stands there once. Group by the number, no.
reject: SELECT 8, 2, '2026-03-04', '2026-03-27' UNION ALL SELECT 9, 2, '2026-03-17', '2026-03-30';
reply: Both lines are right. Now let the query find them in movers.
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers WHERE no = 8;
reply: Number 9 comes twice, too. So name no number, and count the jobs of each.
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers GROUP BY no HAVING COUNT(*) > 1 LIMIT 1;
reply: Number 9 comes twice, too. So name no number, and count the jobs of each.
reject: SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers GROUP BY no HAVING COUNT(*) > 1;
reply: The late job belongs to the task. Put the INSERT back, above your query.
needs: Both lines are right. Now let the query find them in movers.
  FROM movers
expect:
  8 | 2 | 2026-03-04 | 2026-03-27
  9 | 2 | 2026-03-17 | 2026-03-30
```
```cell sql id=ws4-propose
task: Two late jobs and a rental come in first. Show each job without a partner in ludlam, and its number. Beside it, show the rental with the same piano that starts within 3 days, or NULL.
code:
  INSERT INTO ludlam VALUES
    (15, 'P04', 'Edda Voss',
     '2026-03-27', 3800);
  INSERT INTO movers VALUES
    ('J9', 22, '2026-03-10',
     'P03'),
    ('J10', NULL, '2026-03-24',
     'P04');
  SELECT m.job, m.no
  FROM movers m
  WHERE m.no NOT IN (
    SELECT no FROM ludlam);
key:
  INSERT INTO ludlam VALUES
    (15, 'P04', 'Edda Voss',
     '2026-03-27', 3800);
  INSERT INTO movers VALUES
    ('J9', 22, '2026-03-10',
     'P03'),
    ('J10', NULL, '2026-03-24',
     'P04');
  SELECT m.job, m.no, l.no AS maybe
  FROM movers m
  LEFT JOIN ludlam l
    ON l.piano = m.piano
    AND abs(julianday(l.start)
      - julianday(m.day)) <= 3
  WHERE NOT EXISTS (
    SELECT 1 FROM ludlam x
    WHERE x.no = m.no);
accept: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE (m.no IS NULL OR m.no NOT IN (SELECT no FROM ludlam));
accept: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam x ON x.no = m.no LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE x.no IS NULL;
accept: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND julianday(m.day) - julianday(l.start) BETWEEN -3 AND 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE m.no NOT IN (SELECT no FROM ludlam);
reply: J6 and J10 are missing. They have no number, so NOT IN gives no answer for them.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: The jobs without a rental have dropped out. No partner is an answer too, so keep them.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no) AND abs(julianday(l.start) - julianday(m.day)) <= 3;
reply: Behind WHERE, the test for the days throws out the jobs without a rental. It belongs behind ON.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: J9 came four days before rental 9 began, and that is too far apart. The limit is 3 days.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND julianday(l.start) - julianday(m.day) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: Too far on one side gives a number below zero, and that is less than 3 as well. Use abs to drop the minus.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: J7 brought piano P05, and rental 11 is for P01. Compare the pianos too.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 ;
reply: This asks for all ten jobs. Keep only those whose number is not in ludlam.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE l.no IS NULL;
reply: That asks whether a piano fits. But J5 has a good number. Ask whether the number is in ludlam.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no FROM movers m WHERE NOT EXISTS (SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: First come the jobs J6 to J10. Beside them belongs the last column: a rental by piano and day, or NULL.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: Five rows, for J6 to J10. Each shows the job, its number, and a rental or NULL.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 1 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: J10 came 3 days before rental 15 began, and 3 days are still allowed. This window is too narrow.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) < 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: J10 came 3 days before rental 15 began, and 3 days are still allowed. This window is too narrow.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND l.start = m.day WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: J10 came 3 days before rental 15 began, and 3 days are still allowed. This window is too narrow.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 4 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: J9 came four days before rental 9 began, and that is too far apart. The limit is 3 days.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 14 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: J9 came four days before rental 9 began, and that is too far apart. The limit is 3 days.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND julianday(m.day) - julianday(l.start) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: Too far on one side gives a number below zero, and that is less than 3 as well. Use abs to drop the minus.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(l.start - m.day) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: A minus between two texts takes only the year in front. julianday makes a number of the whole day.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.day) - julianday(m.day)) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: In ludlam the day is called start, in movers it is called day. So say l.start and m.day.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: Those are the jobs whose number is in ludlam. The task wants the others.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no FROM movers m WHERE m.no IS NULL;
reply: Those two have no number. But J7 has one, 21, and ludlam does not know it.
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 AND WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: A query has one WHERE, and an AND must stand between two tests.
reject: SELECT 'J6', NULL, 14 UNION ALL SELECT 'J7', 21, NULL UNION ALL SELECT 'J8', 19, NULL UNION ALL SELECT 'J9', 22, NULL UNION ALL SELECT 'J10', NULL, 15;
reply: The jobs are right. Now let the query find them, and a rental by its piano and its start.
needs: The jobs are right. Now let the query find them, and a rental by its piano and its start.
  start
expect:
  J6 | NULL | 14
  J7 | 21 | NULL
  J8 | 19 | NULL
  J9 | 22 | NULL
  J10 | NULL | 15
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
reply: ludlam holds only the clean rentals, and ludlam_aside has no customer. Every line of the file stands in raw_ludlam.
reject: SELECT no, piano, customer FROM raw_ludlam WHERE substr(no, 1, 1) || substr(no, 2, 1) = '21';
reply: That puts the digits together as they were. Take the second one first.
reject: SELECT no, piano, customer FROM raw_ludlam WHERE no = '21';
reply: There is no line with 21. Swap the digits, then compare.
reject: SELECT * FROM raw_ludlam WHERE no = '12';
reply: The task asks for three columns only: no, piano and customer.
reject: SELECT no, piano, customer FROM raw_ludlam WHERE substr(no, 2, 1) || substr(no, 1, 1) = 21;
reply: A text that you put together is never equal to the number 21. Put quote marks around 21.
reject: SELECT no, piano, customer FROM raw_ludlam WHERE substr(no, 2, 1) + substr(no, 1, 1) = '21';
reply: A plus adds the two digits up. To join them, write || between them.
reject: SELECT 12, 'P05', 'Tin Gate Choir';
reply: The line is right. Now let the query find it in raw_ludlam.
needs: The line is right. Now let the query find it in raw_ludlam.
  raw_ludlam
expect:
  12 | P05 | Tin Gate Choir
```
```cell sql id=ws4-report
task: Late papers come in first. Then give every rental and job a reason. Five are still missing, in this order: put aside (no start), never moved (no job), moved twice, other piano, day differs (more than 1 day apart). Show reason, rentals and jobs.
code:
  INSERT INTO ludlam VALUES
    (16, 'P04', 'Edda Voss',
     '2026-03-09', 3800),
    (17, 'P05', 'Rosa Tamm',
     '2026-03-11', 4100),
    (18, 'P06', 'Edda Voss',
     '2026-03-16', 5200);
  INSERT INTO movers VALUES
    ('J11', 11, '2026-03-19',
     'P07'),
    ('J12', 13, '2026-03-20',
     'P07'),
    ('J13', 13, '2026-03-21',
     'P07'),
    ('J14', 16, '2026-03-12',
     'P03'),
    ('J15', 17, '2026-03-12',
     'P05'),
    ('J16', 18, '2026-03-14',
     'P06');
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
  INSERT INTO ludlam VALUES
    (16, 'P04', 'Edda Voss',
     '2026-03-09', 3800),
    (17, 'P05', 'Rosa Tamm',
     '2026-03-11', 4100),
    (18, 'P06', 'Edda Voss',
     '2026-03-16', 5200);
  INSERT INTO movers VALUES
    ('J11', 11, '2026-03-19',
     'P07'),
    ('J12', 13, '2026-03-20',
     'P07'),
    ('J13', 13, '2026-03-21',
     'P07'),
    ('J14', 16, '2026-03-12',
     'P03'),
    ('J15', 17, '2026-03-12',
     'P05'),
    ('J16', 18, '2026-03-14',
     'P06');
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
accept: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.n IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
accept: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' WHEN m.no IS NULL THEN 'never moved' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
accept: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN julianday(m.day) - julianday(b.start) NOT BETWEEN -1 AND 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Five reasons are still missing. Begin with put aside: the rental has no start.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rentals 12 and 13 have no start, so no job can be judged. Put aside comes first of the five.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN m.no IS NULL THEN 'never moved' WHEN b.start IS NULL THEN 'put aside' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rentals 12 and 13 have no start, so no job can be judged. Put aside comes first of the five.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 10 has no job at all. Ask for never moved, or it passes as a match.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 8 has two jobs, 23 days apart, and the first day hides the second one. Ask for moved twice.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 16 is for piano P04, and the movers brought P03. That needs a reason of its own: other piano.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 9 was moved three days late. Ask for day differs, or it passes as a match.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b LEFT JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: The jobs without a rental are missing. LEFT JOIN keeps one side only.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'fine' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Check the words, the order and the limits. The days may be 1 apart, not more.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start = NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Nothing is ever equal to NULL. Ask with IS.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.n > 1 THEN 'moved twice' WHEN m.no IS NULL THEN 'never moved' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' WHEN m.piano <> b.piano THEN 'other piano' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 16 has another piano and another day. The task puts other piano first.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.piano <> b.piano THEN 'other piano' WHEN m.n > 1 THEN 'moved twice' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 11 has two jobs, another piano and another day. The task asks for moved twice before those two.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' WHEN m.piano <> b.piano THEN 'other piano' WHEN m.n > 1 THEN 'moved twice' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 11 has two jobs, another piano and another day. The task asks for moved twice before those two.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 11 has two jobs, another piano and another day. The task asks for moved twice before those two.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN m.n > 1 THEN 'moved twice' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rentals 12 and 13 have no start, so no job can be judged. Put aside comes first of the five.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) >= 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 17 was moved one day late, and one day is allowed. Only more than 1 day is a difference.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN b.start <> m.day THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 17 was moved one day late, and one day is allowed. Only more than 1 day is a difference.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 2 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 18 was moved 2 days early, and that is more than 1 day.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 3 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 18 was moved 2 days early, and that is more than 1 day.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN julianday(m.day) - julianday(b.start) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Too far on one side gives a number below zero, and that is never more than 1. Use abs to drop the minus.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN julianday(b.start) - julianday(m.day) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Too far on one side gives a number below zero, and that is never more than 1. Use abs to drop the minus.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(m.day - b.start) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: A minus between two texts takes only the year in front. julianday makes a number of the whole day.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.n = 0 THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Without a job, m.n is NULL and not 0. Only the column drives makes a 0 of it. Ask with IS NULL.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start = '' THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: The start is NULL there, and that is no empty text. Ask with IS NULL.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN drives > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: The same SELECT makes rentals and drives, so the CASE cannot see them yet. Take m.n, the number of jobs.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n >= 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: One job is as it should be. Moved twice means more than one.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 2 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 8 has two jobs, and two is already more than one.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: A rental has a start, and a job has a day. So say b.start and m.day.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.job IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: The step moves keeps no job. Its columns are no, n, day, piano and sure.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'Put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: The reasons must be written letter for letter, all in small letters.
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano = b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: That gives other piano to the rentals where both pianos are the same. Turn the test round.
reject: SELECT 'day differs', 2, 2 UNION ALL SELECT 'match', 3, 3 UNION ALL SELECT 'moved twice', 2, 4 UNION ALL SELECT 'never booked', 0, 1 UNION ALL SELECT 'never moved', 1, 0 UNION ALL SELECT 'number to check', 0, 1 UNION ALL SELECT 'other piano', 1, 1 UNION ALL SELECT 'put aside', 2, 2;
reply: The report is right. Now let the query make it: put its last lines back as they were.
needs: The report is right. Now let the query make it: put its last lines back as they were.
  FROM judged
expect:
  day differs | 2 | 2
  match | 3 | 3
  moved twice | 2 | 4
  never booked | 0 | 1
  never moved | 1 | 0
  number to check | 0 | 1
  other piano | 1 | 1
  put aside | 2 | 2
```
