# may.load
```python body id=may-lines
with open('desk_may.csv',
          encoding='utf-8') as f:
    lines = f.read().splitlines()
for line in lines[:4]:
    print(line)
```
```output
ref,band,out,back,pieces,fee
H301,0007,04/05/2026,07/05/2026,3,54.00
H302,0058,05/05/2026,08/05/2026,2,36.00
H303,44,06/05/2026,09/05/2026,1,25.00
```
```cell python id=may-open
task: Open both files of May. Print for each its name, whether its header is the one we want, and the number of its records.
code:
  import csv
  files = {
      'desk_may.csv': ['ref', 'band', 'out',
                       'back', 'pieces', 'fee'],
      'store_may.csv': ['scan', 'ref',
                        'left_at', 'pieces'],
  }
  for name, wanted in files.items():
      with open(name, encoding='utf-8') as f:
          lines = f.read().splitlines()
      header = lines[0].split(',')
      print(name, header == wanted, len(lines))
key:
  import csv
  files = {
      'desk_may.csv': ['ref', 'band', 'out',
                       'back', 'pieces', 'fee'],
      'store_may.csv': ['scan', 'ref',
                        'left_at', 'pieces'],
  }
  for name, wanted in files.items():
      with open(name, encoding='utf-8-sig',
                newline='') as f:
          rows = csv.reader(f)
          header = next(rows)
          records = list(rows)
      print(name, header == wanted, len(records))
reject:
  import csv
  files = {'desk_may.csv': ['ref', 'band', 'out', 'back', 'pieces', 'fee'], 'store_may.csv': ['scan', 'ref', 'left_at', 'pieces']}
  for name, wanted in files.items():
      with open(name, encoding='utf-8', newline='') as f:
          rows = csv.reader(f)
          header = next(rows)
          records = list(rows)
      print(name, header == wanted, len(records))
reply: The Store's header looks right, and is not. Remember the hidden mark in front.
expect:
  desk_may.csv True 12
  store_may.csv True 12
```
# may.clean
```sql body id=may-raw
SELECT line, ref, out, back, pieces
FROM raw_desk_may
WHERE line IN (6, 7, 8, 10, 13);
```
```output
line | ref  | out        | back       | pieces
-----+------+------------+------------+-------
6    | H305 | 11/05/2026 | 14/05/2026 | 4
7    | H305 | 11/05/2026 | 14/05/2026 | 4
8    | H306 | 13/05/2026 | 12/05/2026 | 2
10   | H308 | 20/05/2026 | 22/05/2026 | two
13   | H311 | 31/05/2026 |            | 1
```
```cell sql id=may-judge
task: Three lines of raw_desk_may must not be loaded. Show ref and reason, in the order of the lines. The reasons, in this order: exact copy (an equal line stands above), no real pieces (no number, or below 1), back before out. A hire that is still out has no day back, and that is no fault.
code:
  WITH fixed AS (
    SELECT line, trim(ref) AS ref, band,
      substr(out, 7) || '-' ||
        substr(out, 4, 2) || '-' ||
        substr(out, 1, 2) AS out,
      back,
      pieces, fee
    FROM raw_desk_may),
  judged AS (
    SELECT *, CASE
        WHEN pieces = 'two'
          THEN 'no real pieces'
      END AS reason
    FROM fixed)
  SELECT ref, reason FROM judged
  WHERE reason IS NOT NULL
  ORDER BY line;
key:
  WITH fixed AS (
    SELECT line, trim(ref) AS ref, band,
      substr(out, 7) || '-' ||
        substr(out, 4, 2) || '-' ||
        substr(out, 1, 2) AS out,
      CASE WHEN back <> '' THEN
        substr(back, 7) || '-' ||
        substr(back, 4, 2) || '-' ||
        substr(back, 1, 2)
        END AS back,
      pieces, fee
    FROM raw_desk_may),
  judged AS (
    SELECT *, CASE
        WHEN ROW_NUMBER() OVER (
          PARTITION BY ref, band, out,
            back, pieces, fee
          ORDER BY line) > 1
          THEN 'exact copy'
        WHEN pieces GLOB '*[^0-9]*'
          OR CAST(pieces AS INTEGER) < 1
          THEN 'no real pieces'
        WHEN back < out
          THEN 'back before out'
      END AS reason
    FROM fixed)
  SELECT ref, reason FROM judged
  WHERE reason IS NOT NULL
  ORDER BY line;
reject: WITH fixed AS ( SELECT line, trim(ref) AS ref, band, out, back, pieces, fee FROM raw_desk_may), judged AS ( SELECT *, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed) SELECT ref, reason FROM judged WHERE reason IS NOT NULL ORDER BY line;
reply: H310 comes back in June, and that is after May. Compared as 02/06 and 31/05, it is not. Turn both days into ISO days first: see 3.4.
reject: WITH fixed AS ( SELECT line, trim(ref) AS ref, band, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) AS back, pieces, fee FROM raw_desk_may), judged AS ( SELECT *, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed) SELECT ref, reason FROM judged WHERE reason IS NOT NULL ORDER BY line;
reply: H311 is still out, so its day back is empty. Your repair made two dashes of nothing, and they stand before every day. Leave an empty day NULL.
expect:
  H305 | exact copy
  H306 | back before out
  H308 | no real pieces
```
# may.trips
```sql body id=may-scans
SELECT scan, ref, left_at, pieces
FROM raw_store_may
LIMIT 3;
```
```output
scan | ref  | left_at           | pieces
-----+------+-------------------+-------
601  | H301 | 2026-05-04T07:30Z | 3
602  | H302 | 2026-05-04T22:40Z | 2
603  | H3O3 | 2026-05-06T08:00Z | 1
```
```cell sql id=may-trips
task: Make clean trips of raw_store_may. An O behind the H is a 0, and an empty ref becomes NULL. The day is the one on our clock, and in May that is two hours ahead of UTC. Show scan, ref, day and pieces of the scans 602, 603 and 608.
code:
  SELECT scan, ref AS ref,
    date(left_at, '+1 hour') AS day,
    CAST(pieces AS INTEGER) AS pieces
  FROM raw_store_may
  WHERE scan IN ('602', '603', '608');
key:
  SELECT scan, CASE WHEN ref <> ''
    THEN substr(ref, 1, 1) || replace(
      substr(ref, 2), 'O', '0') END AS ref,
    date(left_at, '+2 hours') AS day,
    CAST(pieces AS INTEGER) AS pieces
  FROM raw_store_may
  WHERE scan IN ('602', '603', '608');
accept: SELECT scan, NULLIF(replace(ref, 'O', '0'), '') AS ref, date(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may WHERE scan IN ('602', '603', '608');
reject: SELECT scan, CASE WHEN ref <> '' THEN substr(ref, 1, 1) || replace( substr(ref, 2), 'O', '0') END AS ref, date(left_at, '+1 hour') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may WHERE scan IN ('602', '603', '608');
reply: One hour is right in March. In May the clock has gone forward, and the van of scan 602 left after midnight: see 3.5.
reject: SELECT scan, replace(ref, 'O', '0') AS ref, date(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may WHERE scan IN ('602', '603', '608');
reply: The refs and days are right. Scan 608 has an empty text as its ref, and that is no NULL yet.
expect:
  602 | H302 | 2026-05-05 | 2
  603 | H303 | 2026-05-06 | 1
  608 | NULL | 2026-05-18 | 5
```
# may.tables
```sql body id=may-seven
SELECT line, ref, band, back, pieces
FROM may_staged
WHERE line IN (4, 7, 8, 10, 13);
```
```output
line | ref  | band | back       | pieces
-----+------+------+------------+-------
4    | H303 | 0044 | 2026-05-09 | 1
7    | H305 | 0012 | 2026-05-14 | 4
8    | H306 | 0103 | 2026-05-12 | 2
10   | H308 | 0031 | 2026-05-22 | two
13   | H311 | 0103 | NULL       | 1
```
```cell sql id=may-tables
task: Build may_hires, so that it guards itself, and link its band to cards. may_staged holds the 12 lines with all repairs, and the program adds a test row with a day that does not exist. It then shows the number of hires, the lines that were refused, and your link. Nine hires may stay.
code:
  PRAGMA foreign_keys = ON;
  CREATE TABLE may_hires (
    ref TEXT,
    band TEXT,
    out TEXT,
    back TEXT,
    pieces INTEGER,
    cents INTEGER);
  INSERT INTO may_staged VALUES
    (99, 'H398', '0007', '2026-05-32',
     NULL, '1', 1000);
  INSERT OR IGNORE INTO may_hires
  SELECT ref, band, out, back,
    pieces, cents
  FROM may_staged;
  SELECT COUNT(*) FROM may_hires;
  SELECT line, ref FROM may_staged s
  WHERE NOT EXISTS (
    SELECT 1 FROM may_hires h
    WHERE h.ref = s.ref);
  SELECT "table", "from" FROM
    pragma_foreign_key_list('may_hires');
key:
  PRAGMA foreign_keys = ON;
  CREATE TABLE may_hires (
    ref TEXT NOT NULL PRIMARY KEY,
    band TEXT NOT NULL
      REFERENCES cards(id),
    out TEXT NOT NULL
      CHECK (date(out) IS out),
    back TEXT
      CHECK (date(back) IS back),
    pieces INTEGER NOT NULL
      CHECK (typeof(pieces) = 'integer')
      CHECK (pieces > 0),
    cents INTEGER,
    CHECK (back >= out));
  INSERT INTO may_staged VALUES
    (99, 'H398', '0007', '2026-05-32',
     NULL, '1', 1000);
  INSERT OR IGNORE INTO may_hires
  SELECT ref, band, out, back,
    pieces, cents
  FROM may_staged;
  SELECT COUNT(*) FROM may_hires;
  SELECT line, ref FROM may_staged s
  WHERE NOT EXISTS (
    SELECT 1 FROM may_hires h
    WHERE h.ref = s.ref);
  SELECT "table", "from" FROM
    pragma_foreign_key_list('may_hires');
accept: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK (pieces BETWEEN 1 AND 500), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list('may_hires');
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT NOT NULL CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK (typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list('may_hires');
reply: H311 is still out, and that is allowed. Its day back may be missing.
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list('may_hires');
reply: H308 got in with the word two. For SQLite a word stands above every number. Ask for the kind of value: see 1.5.
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL , back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK (typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list('may_hires');
reply: The test row got in, with the 32nd of May. Compare the day with what date() makes of it.
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL, out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK (typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list('may_hires');
reply: The rules hold. The last line shows the link to cards, and there is none yet: see 1.6.
expect:
  9
  8 | H306
  10 | H308
  99 | H398
  cards | band
```
# may.nokey
```sql body id=may-lost-scans
SELECT scan, day, pieces
FROM store_may
WHERE ref IS NULL;
```
```output
scan | day        | pieces
-----+------------+-------
608  | 2026-05-18 | 5
611  | 2026-05-27 | 3
```
```cell sql id=may-no-ref
task: Two scans of May have no ref. Two late hires and a scan come in first. Then find the hire for each: the same pieces, at most one day apart, and only hires without a trip. Show scan and ref, and NULL where no hire fits.
code:
  INSERT INTO desk_may VALUES
    ('H312', '0012', '2026-05-10',
     NULL, 3, 5400),
    ('H313', '0058', '2026-05-27',
     NULL, 3, 5400);
  INSERT INTO store_may VALUES
    (613, 'H313', '2026-05-27', 3);
  SELECT s.scan, d.ref
  FROM store_may s
  JOIN desk_may d
    ON d.pieces = s.pieces
  WHERE s.ref IS NULL;
key:
  INSERT INTO desk_may VALUES
    ('H312', '0012', '2026-05-10',
     NULL, 3, 5400),
    ('H313', '0058', '2026-05-27',
     NULL, 3, 5400);
  INSERT INTO store_may VALUES
    (613, 'H313', '2026-05-27', 3);
  SELECT s.scan, d.ref
  FROM store_may s
  LEFT JOIN desk_may d
    ON d.pieces = s.pieces
    AND abs(julianday(d.out)
      - julianday(s.day)) <= 1
    AND NOT EXISTS (
      SELECT 1 FROM store_may x
      WHERE x.ref = d.ref)
  WHERE s.ref IS NULL;
reject: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3); SELECT s.scan, d.ref FROM store_may s JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
reply: Scan 611 has dropped out. Nobody fits is an answer too, and somebody has to ask Cuthbert.
reject: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
reply: H312 was booked 17 days before scan 611. Compare the days as well.
reject: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL;
reply: H313 fits by day and pieces, but it has its own trip, scan 613. Leave out the hires whose trip is known.
expect:
  608 | H307
  611 | NULL
```
# may.explain
```sql body id=may-found
SELECT scan, ref, how
FROM found_may;
```
```output
scan | ref  | how
-----+------+---------------
608  | H307 | day and pieces
```
```cell sql id=may-explain
task: Explain May. The two joins are there, and so are the first two reasons. Complete the CASE as in 4.6. Put aside: no day out. Look next month: no trip, out after 30 May. Never left: no trip. Pieces differ. Day differs: more than 1 day. Show reason, hires and trips.
code:
  WITH trips AS (
    SELECT COALESCE(s.ref, f.ref,
        'scan ' || s.scan) AS ref,
      COUNT(*) AS n,
      MIN(s.day) AS day,
      SUM(s.pieces) AS pieces
    FROM store_may s
    LEFT JOIN found_may f
      ON f.scan = s.scan
    GROUP BY 1),
  booked AS (
    SELECT ref, out, pieces
    FROM desk_may
    UNION ALL
    SELECT ref, NULL, NULL
    FROM aside_may),
  judged AS (
    SELECT b.ref IS NOT NULL AS hires,
      COALESCE(t.n, 0) AS trips,
      CASE
        WHEN t.ref GLOB 'scan *'
          THEN 'no ref'
        WHEN b.ref IS NULL
          THEN 'never booked'
        ELSE 'match'
      END AS reason
    FROM booked b
    FULL JOIN trips t ON t.ref = b.ref)
  SELECT reason, SUM(hires), SUM(trips)
  FROM judged
  GROUP BY reason;
key:
  WITH trips AS (
    SELECT COALESCE(s.ref, f.ref,
        'scan ' || s.scan) AS ref,
      COUNT(*) AS n,
      MIN(s.day) AS day,
      SUM(s.pieces) AS pieces
    FROM store_may s
    LEFT JOIN found_may f
      ON f.scan = s.scan
    GROUP BY 1),
  booked AS (
    SELECT ref, out, pieces
    FROM desk_may
    UNION ALL
    SELECT ref, NULL, NULL
    FROM aside_may),
  judged AS (
    SELECT b.ref IS NOT NULL AS hires,
      COALESCE(t.n, 0) AS trips,
      CASE
        WHEN t.ref GLOB 'scan *'
          THEN 'no ref'
        WHEN b.ref IS NULL
          THEN 'never booked'
        WHEN b.out IS NULL
          THEN 'put aside'
        WHEN t.ref IS NULL
          AND b.out > '2026-05-30'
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
    FULL JOIN trips t ON t.ref = b.ref)
  SELECT reason, SUM(hires), SUM(trips)
  FROM judged
  GROUP BY reason;
reject: WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may), judged AS ( SELECT b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref) SELECT reason, SUM(hires), SUM(trips) FROM judged GROUP BY reason;
reply: H306 was booked. It only waits in the table aside_may, so say so.
reject: WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may), judged AS ( SELECT b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.out IS NULL THEN 'put aside' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref) SELECT reason, SUM(hires), SUM(trips) FROM judged GROUP BY reason;
reply: H308 never left, because nobody could read its booking. The deeper reason comes first: put aside.
reject: WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may), judged AS ( SELECT b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref) SELECT reason, SUM(hires), SUM(trips) FROM judged GROUP BY reason;
reply: H311 went out on the 31st, and its scan is here. Only a hire without a trip has to be looked for in June.
expect:
  day differs | 1 | 1
  look next month | 1 | 0
  match | 6 | 7
  never booked | 0 | 1
  no ref | 0 | 1
  pieces differ | 1 | 1
  put aside | 2 | 1
```
# may.report
```python body id=may-checked
checked, matched = 40, 32
right, real = 30, 34
print(matched - right, 'matched wrongly')
print(real - right, 'missed')
```
```output
2 matched wrongly
4 missed
```
```cell python id=may-report
task: How good is our matching? Winnie checked 40 hires of the year by hand. The program had matched 32 of them, and 30 of those rightly. 34 really had a trip. Print precision and recall, each with its range, rounded to 2 digits.
code:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(p * (1 - p) / n
                      + z * z / (4 * n * n))
      return (round((mid - half) / d, 2),
              round((mid + half) / d, 2))

  right, matched, real = 30, 32, 34
  print('precision', right / 40)
  print('recall', right / 40)
key:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(p * (1 - p) / n
                      + z * z / (4 * n * n))
      return (round((mid - half) / d, 2),
              round((mid + half) / d, 2))

  right, matched, real = 30, 32, 34
  print('precision', round(right / matched, 2),
        wilson(right, matched))
  print('recall', round(right / real, 2),
        wilson(right, real))
reject:
  from math import sqrt
  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(p * (1 - p) / n + z * z / (4 * n * n))
      return (round((mid - half) / d, 2), round((mid + half) / d, 2))
  right, matched, real = 30, 32, 34
  print('precision', round(right / real, 2), wilson(right, real))
  print('recall', round(right / matched, 2), wilson(right, matched))
reply: Swapped. Precision asks about the 32 that the program matched.
expect:
  precision 0.94 (0.8, 0.98)
  recall 0.88 (0.73, 0.95)
```
# may.whole
```python body id=may-day-of
from datetime import datetime

def day_of(text):
    try:
        day = datetime.strptime(
          text, '%d/%m/%Y')
        return day.date().isoformat()
    except ValueError:
        return None

for text in ['31/05/2026', '32/05/2026',
             '']:
    print(day_of(text))
```
```output
2026-05-31
None
None
```
```python free id=may-in-one-go
import csv, re, sqlite3
from datetime import datetime, timedelta

DESK, STORE = 'desk_may.csv', 'store_may.csv'
HOURS = 2

def read(name, wanted):
    """The lines of a file as (line number, record)."""
    with open(name, encoding='utf-8-sig',
              newline='') as f:
        rows, found = csv.reader(f), []
        header = next(rows)
        if header != wanted:
            raise ValueError(f'{name}: header {header}')
        for r in rows:
            if len(r) != len(header):
                raise ValueError(
                  f'{name}: line {rows.line_num}')
            found.append((rows.line_num,
                          dict(zip(header, r))))
    return found

def ref_of(text):
    ref = text.strip().upper()
    ref = ref[:1] + ref[1:].replace('O', '0')
    if re.fullmatch('H[0-9]{3}', ref):
        return ref

def band_of(text):
    if re.fullmatch('[0-9]{2}', text):
        return '00' + text
    if re.fullmatch('[0-9]{4}', text):
        return text

def day_of(text):
    try:
        day = datetime.strptime(text, '%d/%m/%Y')
        return day.date().isoformat()
    except ValueError:
        return None

def cents_of(text):
    text = text.replace(',', '')
    if re.fullmatch('[0-9]+[.][0-9]{2}', text):
        return int(text.replace('.', ''))

cards = read('cards.csv',
             ['id', 'name', 'phone', 'changed'])
bands = [band_of(r['id']) for _, r in cards]
refs = []

def why_not(r):
    """The reason why this hire has to wait, or None."""
    out, back = day_of(r['out']), day_of(r['back'])
    if ref_of(r['ref']) is None:
        return 'no real ref'
    if ref_of(r['ref']) in refs:
        return 'ref twice'
    if band_of(r['band']) not in bands:
        return 'no such band'
    if out is None or r['back'] and back is None:
        return 'no such day'
    if not re.fullmatch('[1-9][0-9]*', r['pieces']):
        return 'no real pieces'
    if back and back < out:
        return 'back before out'

db = sqlite3.connect(':memory:')
db.executescript('''
CREATE TABLE hires (
  ref TEXT NOT NULL PRIMARY KEY,
  band TEXT NOT NULL,
  out TEXT NOT NULL, back TEXT,
  pieces INTEGER NOT NULL CHECK (pieces > 0),
  cents INTEGER, CHECK (back >= out));
CREATE TABLE put_aside (
  line INTEGER, ref TEXT, reason TEXT, text TEXT);
CREATE TABLE trips (
  scan INTEGER PRIMARY KEY, ref TEXT,
  day TEXT NOT NULL, pieces INTEGER NOT NULL);
''')

desk = read(DESK, ['ref', 'band', 'out', 'back',
                   'pieces', 'fee'])
seen = []
for line, r in desk:
    if r in seen:
        continue
    seen.append(r)
    ref, reason = ref_of(r['ref']), why_not(r)
    if reason:
        db.execute(
          'INSERT INTO put_aside VALUES (?, ?, ?, ?)',
          (line, ref, reason, ';'.join(r.values())))
    else:
        refs.append(ref)
        db.execute(
          'INSERT INTO hires VALUES (?, ?, ?, ?, ?, ?)',
          (ref, band_of(r['band']), day_of(r['out']),
           day_of(r['back']), int(r['pieces']),
           cents_of(r['fee'])))

store = read(STORE, ['scan', 'ref', 'left_at',
                     'pieces'])
for line, r in store:
    left = datetime.strptime(r['left_at'],
                             '%Y-%m-%dT%H:%MZ')
    left += timedelta(hours=HOURS)
    db.execute('INSERT INTO trips VALUES (?, ?, ?, ?)',
               (int(r['scan']), ref_of(r['ref']),
                left.date().isoformat(),
                int(r['pieces'])))

def one(sql):
    return db.execute(sql).fetchone()[0]

clean = one('SELECT COUNT(*) FROM hires')
aside = one('SELECT COUNT(*) FROM put_aside')
copies = len(desk) - len(seen)
if clean + aside + copies != len(desk):
    raise ValueError('a booking is lost')
print(len(desk), 'lines:', clean, 'clean,',
      aside, 'put aside,', copies, 'copy')
for row in db.execute('SELECT * FROM put_aside'):
    print(row)
for row in db.execute(
    'SELECT ref FROM hires WHERE cents IS NULL'):
    print('fee not known:', row[0])
print(len(store), 'trips')
for row in db.execute(
    'SELECT scan FROM trips WHERE ref IS NULL'):
    print('no ref: scan', row[0])
```
```output
12 lines: 9 clean, 2 put aside, 1 copy
(8, 'H306', 'back before out', 'H306;0103;13/05/2026;12/05/2026;2;48.00')
(10, 'H308', 'no real pieces', 'H308;0031;20/05/2026;22/05/2026;two;30.00')
fee not known: H305
12 trips
no ref: scan 608
no ref: scan 611
```
