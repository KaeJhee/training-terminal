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
task: Test the column ref of the store in one line: how many rows, how many different refs, and how many rows without a ref?
code:
  SELECT COUNT(*), COUNT(ref)
  FROM store;
key:
  SELECT COUNT(*),
    COUNT(DISTINCT ref),
    SUM(ref IS NULL)
  FROM store;
accept: SELECT COUNT(*), COUNT(DISTINCT ref), COUNT(*) - COUNT(ref) FROM store;
reject: SELECT COUNT(*), COUNT(ref), COUNT(*) - COUNT(ref) FROM store;
reply: COUNT(ref) counts H105 twice. You want different refs.
reject: SELECT COUNT(*), COUNT(DISTINCT ref), COUNT(*) - COUNT(DISTINCT ref) FROM store;
reply: That mixes two things: a row without a ref, and a ref that comes twice.
expect:
  12 | 10 | 1
```
# match.fanout
```sql body id=sum-that-grew
SELECT SUM(d.cents) AS after_join
FROM desk d
JOIN store s ON s.ref = d.ref;
SELECT SUM(cents) AS truth
FROM desk
WHERE ref IN (SELECT ref FROM store);
```
```output
161700
153450
```
```cell sql id=one-row-first
task: Winnie wants each hire beside the pieces that left. Bring the store down to one row for each ref first, then join. Show ref, booked pieces and sent pieces for H105 and H106.
code:
  SELECT d.ref, d.pieces, s.pieces
  FROM desk d
  JOIN store s ON s.ref = d.ref
  WHERE d.ref IN ('H105', 'H106');
key:
  WITH trips AS (
    SELECT ref, SUM(pieces) AS sent
    FROM store
    GROUP BY ref)
  SELECT d.ref, d.pieces, t.sent
  FROM desk d
  JOIN trips t ON t.ref = d.ref
  WHERE d.ref IN ('H105', 'H106');
accept: SELECT d.ref, d.pieces, SUM(s.pieces) FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106') GROUP BY d.ref, d.pieces;
reject: SELECT d.ref, SUM(d.pieces), SUM(s.pieces) FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106') GROUP BY d.ref;
reply: The 5 booked pieces are counted once for each trip. That is the fan-out again.
reject: WITH trips AS (SELECT ref, MAX(pieces) AS sent FROM store GROUP BY ref) SELECT d.ref, d.pieces, t.sent FROM desk d JOIN trips t ON t.ref = d.ref WHERE d.ref IN ('H105', 'H106');
reply: One row each, good. But the van drove twice, so add the pieces up.
expect:
  H105 | 5 | 5
  H106 | 1 | 2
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
reject: SELECT ref, out FROM desk WHERE ref NOT IN (SELECT ref FROM store);
reply: Not one? Scan 509 has no ref, and one NULL in the list silences NOT IN.
reject: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.ref <> d.ref;
reply: A row without a partner has a NULL there, and NULL is not unequal to anything either.
expect:
  H108 | 2026-03-19
  H111 | 2026-03-26
  H112 | 2026-03-31
```
# match.nokey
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
task: Two late hires come in first. Then find the hire behind scan 509. Only hires without a trip may take part. The pieces are the same, and the days are at most one apart. Show scan and ref.
code:
  INSERT INTO desk VALUES
    ('H118', '0012', '2026-03-09',
     NULL, 6, 9000),
    ('H119', '0058', '2026-03-20',
     NULL, 6, 9000);
  INSERT INTO store VALUES
    (513, 'H119', '2026-03-20', 6);
  SELECT s.scan, d.ref
  FROM store s
  JOIN desk d
    ON abs(julianday(d.out)
      - julianday(s.day)) <= 14
  WHERE s.ref IS NULL;
key:
  INSERT INTO desk VALUES
    ('H118', '0012', '2026-03-09',
     NULL, 6, 9000),
    ('H119', '0058', '2026-03-20',
     NULL, 6, 9000);
  INSERT INTO store VALUES
    (513, 'H119', '2026-03-20', 6);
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
reject: INSERT INTO desk VALUES ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6); SELECT s.scan, d.ref FROM store s JOIN desk d ON abs(julianday(d.out) - julianday(s.day)) <= 14 WHERE s.ref IS NULL AND NOT EXISTS (SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: The hires with a trip are out. But two weeks is a wide window, and several still fit. Compare the pieces too.
reject: INSERT INTO desk VALUES ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces WHERE s.ref IS NULL AND NOT EXISTS (SELECT 1 FROM store x WHERE x.ref = d.ref);
reply: H118 has six pieces too, and it was booked ten days before. Compare the days as well.
reject: INSERT INTO desk VALUES ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL;
reply: H119 fits by day and pieces, but its van is known: scan 513. Leave out the hires that have a trip.
reject: INSERT INTO desk VALUES ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1;
reply: These have a ref already. Only scan 509 is still looking.
expect:
  509 | H108
```
# match.pairs
```sql body id=four-pairs
WITH hires(ref, day, n) AS (VALUES
  ('H1', 1, 5), ('H2', 2, 5)),
trips(scan, day, n) AS (VALUES
  (1, 1, 5), (2, 2, 5))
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
task: The program may take a pair when it is sure on both sides: one hire fits the trip, and one trip fits the hire. All others go to a person. This version looks at one side only. Mend it. Show scan and ref.
code:
  WITH hires(ref, day, n) AS (VALUES
    ('H1', 1, 5), ('H2', 9, 3),
    ('H3', 20, 7), ('H4', 21, 7)),
  trips(scan, day, n) AS (VALUES
    (1, 1, 5), (2, 9, 3), (3, 10, 3),
    (4, 20, 7), (5, 30, 8)),
  fits AS (
    SELECT t.scan, h.ref,
      COUNT(*) OVER (
        PARTITION BY t.scan) AS hires
    FROM trips t
    JOIN hires h ON h.n = t.n
      AND abs(h.day - t.day) <= 1)
  SELECT scan, ref
  FROM fits
  WHERE hires = 1;
key:
  WITH hires(ref, day, n) AS (VALUES
    ('H1', 1, 5), ('H2', 9, 3),
    ('H3', 20, 7), ('H4', 21, 7)),
  trips(scan, day, n) AS (VALUES
    (1, 1, 5), (2, 9, 3), (3, 10, 3),
    (4, 20, 7), (5, 30, 8)),
  fits AS (
    SELECT t.scan, h.ref,
      COUNT(*) OVER (
        PARTITION BY t.scan) AS hires,
      COUNT(*) OVER (
        PARTITION BY h.ref) AS trips
    FROM trips t
    JOIN hires h ON h.n = t.n
      AND abs(h.day - t.day) <= 1)
  SELECT scan, ref
  FROM fits
  WHERE hires = 1 AND trips = 1;
reject: WITH hires(ref, day, n) AS (VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7)), trips(scan, day, n) AS (VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8)), fits AS (SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1;
reply: H2 has been given away twice, to the trips 2 and 3. Count the trips for each hire too.
reject: WITH hires(ref, day, n) AS (VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7)), trips(scan, day, n) AS (VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8)), fits AS (SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE trips = 1;
reply: Trip 4 stands beside two hires now. Both sides must be sure.
reject: WITH hires(ref, day, n) AS (VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7)), trips(scan, day, n) AS (VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8)), fits AS (SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 OR trips = 1;
reply: One sure side is not enough. Both conditions must hold: AND.
expect:
  1 | H1
```
# match.reasons
```sql body id=one-reason-each
WITH trips AS (
  SELECT COALESCE(s.ref, f.ref,
      'scan ' || s.scan) AS ref,
    COUNT(*) AS n, MIN(s.day) AS day,
    SUM(s.pieces) AS pieces
  FROM store s
  LEFT JOIN found f ON f.scan = s.scan
  GROUP BY 1),
booked AS (
  SELECT ref, out, pieces, cents
  FROM desk
  UNION ALL
  SELECT ref, NULL, NULL, cents
  FROM aside)
SELECT COALESCE(b.ref, t.ref) AS ref,
  b.ref IS NOT NULL AS hires,
  COALESCE(t.n, 0) AS trips, b.cents,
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
FULL JOIN trips t ON t.ref = b.ref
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
task: This version says that H112 never left. But a hire of the 31st may leave a day late, and then its trip stands in April's file. Mend the CASE: a hire without a trip that goes out after 30 March is look next month.
code:
  INSERT INTO desk VALUES
    ('H117', '0012', '2026-03-31',
     NULL, 1, 2500);
  INSERT INTO store VALUES
    (514, 'H117', '2026-03-31', 1);
  SELECT d.ref,
    CASE
      WHEN s.ref IS NULL
        THEN 'never left'
      WHEN d.out > '2026-03-30'
        THEN 'look next month'
      ELSE 'has a trip'
    END AS reason
  FROM desk d
  LEFT JOIN store s ON s.ref = d.ref
  WHERE d.ref IN ('H107', 'H111',
    'H112', 'H117');
key:
  INSERT INTO desk VALUES
    ('H117', '0012', '2026-03-31',
     NULL, 1, 2500);
  INSERT INTO store VALUES
    (514, 'H117', '2026-03-31', 1);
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
  LEFT JOIN store s ON s.ref = d.ref
  WHERE d.ref IN ('H107', 'H111',
    'H112', 'H117');
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500); INSERT INTO store VALUES (514, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN d.out > '2026-03-30' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117');
reply: H117 left on the 31st, and its scan is here. Only a hire without a trip has to be looked for.
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500); INSERT INTO store VALUES (514, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL THEN 'look next month' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117');
reply: H111 was due on 26 March. It cannot hide behind the end of the month.
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500); INSERT INTO store VALUES (514, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out > '2026-03-15' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117');
reply: We allow one day. So only a hire of the 31st can stand in April's file, and H111 was due on the 26th.
expect:
  H107 | has a trip
  H111 | never left
  H112 | look next month
  H117 | has a trip
```
```cell sql id=close-april
task: April's scans are here, in store_april. Look up the hires of explained whose reason is look next month. Show ref, the day of the trip and its pieces.
code:
  SELECT ref, reason
  FROM explained
  WHERE reason = 'look next month';
key:
  SELECT e.ref, a.day, a.pieces
  FROM explained e
  JOIN store_april a ON a.ref = e.ref
  WHERE e.reason = 'look next month';
accept: SELECT ref, day, pieces FROM store_april WHERE ref IN (SELECT ref FROM explained WHERE reason = 'look next month');
reject: SELECT ref, day, pieces FROM store_april;
reply: H113 and H114 are hires of April. Take only the ones that March still looks for.
reject: SELECT e.ref, a.day, a.pieces FROM explained e JOIN store_april a ON a.ref = e.ref WHERE e.reason = 'never left';
reply: No row. H111 is not in April's file either, so it stays open. Ask for the other reason.
expect:
  H112 | 2026-04-01 | 3
```
# match.report
```sql body id=both-sides
SELECT SUM(hires) AS hires,
  SUM(trips) AS trips,
  SUM(cents) AS cents
FROM explained
UNION ALL
SELECT (SELECT COUNT(*) FROM desk)
    + (SELECT COUNT(*) FROM aside),
  (SELECT COUNT(*) FROM store),
  (SELECT SUM(cents) FROM desk)
    + (SELECT SUM(cents) FROM aside);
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
    SUM(hires = 1 AND cents IS NULL)
      AS not_known
  FROM explained
  GROUP BY reason
  ORDER BY cents DESC;
accept: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires) - COUNT(cents) FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, COUNT(*), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) FROM explained GROUP BY reason ORDER BY cents DESC;
reply: Under never booked stands a hire that nobody booked. Add up the column hires.
reject: SELECT reason, SUM(hires), SUM(trips), COALESCE(SUM(cents), 0) AS cents, SUM(hires = 1 AND cents IS NULL) FROM explained GROUP BY reason ORDER BY cents DESC;
reply: H150 was never booked, so nobody knows its fee. 0 says that it is free. Leave the NULL.
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(cents IS NULL) FROM explained GROUP BY reason ORDER BY cents DESC;
reply: H150 is a trip and no hire, so it has no fee to look for. Count only the rows with a hire.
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
task: Before you join ludlam and movers on no: which numbers come more than once in movers? Show the number, how many jobs, and the first and last day.
code:
  SELECT no, day
  FROM movers;
key:
  SELECT no, COUNT(*), MIN(day), MAX(day)
  FROM movers
  GROUP BY no
  HAVING COUNT(*) > 1;
reject: SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers GROUP BY no;
reply: Most numbers come once, and those are no trouble.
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
reject: SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE m.no NOT IN (SELECT no FROM ludlam);
reply: J6 is missing. It has no number, so NOT IN gives no answer for it.
reject: SELECT m.job, m.no, l.no AS maybe FROM movers m JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE NOT EXISTS (SELECT 1 FROM ludlam x WHERE x.no = m.no);
reply: Two jobs have dropped out. No partner is an answer too.
expect:
  J6 | NULL | 14
  J7 | 21 | NULL
  J8 | 19 | NULL
```
```cell sql id=ws4-aside
task: Job J7 carries number 21, and there is no rental 21. Look in the raw file: show no, piano and customer of the lines whose number is 21 with its two digits swapped.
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
expect:
  12 | P05 | Tin Gate Choir
```
```cell sql id=ws4-report
task: Explain every rental and every job. found_jobs holds what we found: J6 surely belongs to rental 14, and the 12 for J7 is only a proposal. The first two reasons are there. Add the others, in this order. Put aside: no start. Never moved: no job. Moved twice: more than one job. Other piano. Day differs: more than 1 day. Show reason, rentals and jobs.
code:
  WITH moves AS (
    SELECT CASE WHEN f.sure THEN f.no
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
    SELECT b.no IS NOT NULL AS rentals,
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
    FULL JOIN moves m ON m.no = b.no)
  SELECT reason, SUM(rentals), SUM(drives)
  FROM judged
  GROUP BY reason
  ORDER BY reason;
key:
  WITH moves AS (
    SELECT CASE WHEN f.sure THEN f.no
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
    SELECT b.no IS NOT NULL AS rentals,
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
    FULL JOIN moves m ON m.no = b.no)
  SELECT reason, SUM(rentals), SUM(drives)
  FROM judged
  GROUP BY reason
  ORDER BY reason;
reject: WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 12 was not left standing: its line has no start, so nobody could plan a van. Put aside comes before the questions about jobs.
reject: WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: Rental 8 has two jobs, 23 days apart, and it passes as a match. The first day hides the second one. Two jobs need a reason of their own.
reject: WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b LEFT JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reply: The jobs without a rental are missing. LEFT JOIN keeps one side only.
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
