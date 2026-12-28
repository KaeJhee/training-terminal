# checks.query
```sql body id=bad-pieces
SELECT ref, pieces
FROM monday
WHERE pieces < 1;
```
```output
ref  | pieces
-----+-------
H125 | 0
```
```cell sql id=back-too-early
task: Write a check that finds the hires of monday that came back before they left. Show ref, out and back.
code:
  SELECT ref, out, back
  FROM monday
  WHERE back >= out;
key:
  SELECT ref, out, back
  FROM monday
  WHERE back < out;
reject: SELECT ref, out, back FROM monday WHERE back < out OR back IS NULL;
reply: H125 is still out. No day yet is not a wrong day.
reject: SELECT ref, out, back FROM monday WHERE back >= out;
reply: Those are the good ones. A check looks for the bad ones, and is happy when it finds none.
expect:
  H122 | 2026-04-06 | 2026-04-05
```
# checks.unknown
```sql body id=slips-through
SELECT SUM(pieces < 1) AS naive,
  SUM((pieces >= 1) IS NOT TRUE)
    AS careful
FROM monday;
```
```output
naive | careful
------+--------
1     | 2
```
```cell sql id=both-bad-ones
task: Find every hire of monday whose pieces are not surely 1 or more. Show ref and pieces.
code:
  SELECT ref, pieces
  FROM monday
  WHERE NOT (pieces >= 1);
key:
  SELECT ref, pieces
  FROM monday
  WHERE (pieces >= 1) IS NOT TRUE;
accept: SELECT ref, pieces FROM monday WHERE pieces < 1 OR pieces IS NULL;
reject: SELECT ref, pieces FROM monday WHERE NOT (pieces >= 1);
reply: NOT turns a yes into a no. It cannot turn NULL into anything.
reject: SELECT ref, pieces FROM monday WHERE pieces IS NULL;
reply: That is the missing one. The 0 is bad as well.
expect:
  H123 | NULL
  H125 | 0
```
```sql body id=empty-passes
WITH no_rows AS (
  SELECT * FROM monday WHERE 1 = 2)
SELECT COUNT(*) AS bad_rows,
  (SELECT COUNT(*) = 0 FROM no_rows)
    AS is_empty
FROM no_rows
WHERE pieces < 1;
```
```output
bad_rows | is_empty
---------+---------
0        | 1
```
```sql body id=p-not-of-null
SELECT NOT (NULL >= 1) AS a,
  (NULL >= 1) IS NOT TRUE AS b;
```
```output
a    | b
-----+--
NULL | 1
```
# checks.links
```sql body id=twice-on-monday
SELECT ref, COUNT(*) AS n
FROM monday
GROUP BY ref
HAVING COUNT(*) > 1;
```
```output
ref  | n
-----+--
H123 | 2
```
```cell sql id=unknown-band
task: Which hires of monday belong to a band that has no card? Show ref and band.
code:
  SELECT m.ref, m.band
  FROM monday m
  JOIN cards c ON c.id = m.band;
key:
  SELECT m.ref, m.band
  FROM monday m
  WHERE NOT EXISTS (
    SELECT 1 FROM cards c
    WHERE c.id = m.band);
accept: SELECT m.ref, m.band FROM monday m LEFT JOIN cards c ON c.id = m.band WHERE c.id IS NULL;
reject: SELECT m.ref, m.band FROM monday m JOIN cards c ON c.id <> m.band;
reply: Every band is different from some card. You want those that fit no card at all.
expect:
  H124 | 0999
```
# checks.report
```sql body id=two-checks
SELECT 'back after out' AS rule,
  COUNT(*) AS bad
FROM monday WHERE back < out
UNION ALL
SELECT 'fee is there', COUNT(*)
FROM monday WHERE cents IS NULL;
```
```output
rule           | bad
---------------+----
back after out | 1
fee is there   | 0
```
```cell sql id=third-check
task: Fermata stepped on the button: H123 now stands there four times. Add a third check, named ref once. It says how many different refs come more than once.
code:
  INSERT INTO monday
  SELECT * FROM monday
  WHERE ref = 'H123';
  SELECT 'back after out' AS rule,
    COUNT(*) AS bad
  FROM monday WHERE back < out
  UNION ALL
  SELECT 'fee is there', COUNT(*)
  FROM monday WHERE cents IS NULL;
key:
  INSERT INTO monday
  SELECT * FROM monday
  WHERE ref = 'H123';
  SELECT 'back after out' AS rule,
    COUNT(*) AS bad
  FROM monday WHERE back < out
  UNION ALL
  SELECT 'fee is there', COUNT(*)
  FROM monday WHERE cents IS NULL
  UNION ALL
  SELECT 'ref once', COUNT(*)
  FROM (SELECT ref FROM monday
    GROUP BY ref HAVING COUNT(*) > 1);
reject: INSERT INTO monday SELECT * FROM monday WHERE ref = 'H123'; SELECT 'back after out', COUNT(*) FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM monday GROUP BY ref HAVING COUNT(*) > 1;
reply: That says 4, the size of the pile. How many piles are there? And with no pile at all, the line would vanish.
reject: INSERT INTO monday SELECT * FROM monday WHERE ref = 'H123'; SELECT 'back after out', COUNT(*) FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) - COUNT(DISTINCT ref) FROM monday;
reply: Those are the rows too many. The rule asks how many refs come more than once, and it is only one.
reject: INSERT INTO monday SELECT * FROM monday WHERE ref = 'H123'; SELECT 'back after out', COUNT(*) FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(DISTINCT ref) FROM monday;
reply: That counts all the refs. A check counts the bad ones.
expect:
  back after out | 1
  fee is there | 0
  ref once | 1
```
# checks.stop
```python body id=loud
def stop_if(rule, bad):
    if bad:
        raise ValueError(
            f'{rule}: {len(bad)} bad, such as {bad[0]}')

stop_if('fee is there', [])
print('one check passed')
try:
    stop_if('back after out', ['H122'])
except ValueError as e:
    print('STOP', e)
```
```output
one check passed
STOP back after out: 1 bad, such as H122
```
```cell python id=stop-the-load
task: This program shouts, and then loads the bad rows anyway. Make it stop: after a bad row, nothing is loaded.
code:
  hires = [('H121', 2), ('H123', None),
           ('H125', 0), ('H126', 5)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          print('bad pieces:', bad)

  try:
      check(hires)
      print('loaded', len(hires))
  except ValueError as e:
      print('STOP', e)
key:
  hires = [('H121', 2), ('H123', None),
           ('H125', 0), ('H126', 5)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError(f'bad pieces: {bad}')

  try:
      check(hires)
      print('loaded', len(hires))
  except ValueError as e:
      print('STOP', e)
accept:
  hires = [('H121', 2), ('H123', None), ('H125', 0), ('H126', 5)]
  def check(hires):
      bad = [ref for ref, n in hires if n is None or n < 1]
      if bad:
          raise ValueError('bad pieces: ' + str(bad))
  try:
      check(hires)
      print('loaded', len(hires))
  except ValueError as e:
      print('STOP', e)
reject:
  hires = [('H121', 2), ('H123', None), ('H125', 0), ('H126', 5)]
  def check(hires):
      bad = [ref for ref, n in hires if n is None or n < 1]
      if bad:
          print('STOP bad pieces:', bad)
          return False
  try:
      check(hires)
      print('loaded', len(hires))
  except ValueError as e:
      print('STOP', e)
reply: The function says no, and nobody listens. An exception cannot be overheard.
expect:
  STOP bad pieces: ['H123', 'H125']
```
# checks.aside
```sql body id=nobody-lost
CREATE TABLE judged AS
SELECT ref, CASE
    WHEN back < out
      THEN 'back before out'
  END AS reason
FROM monday;
CREATE TABLE clean AS
SELECT ref FROM judged
WHERE reason IS NULL;
CREATE TABLE put_aside AS
SELECT ref, reason FROM judged
WHERE reason IS NOT NULL;
SELECT
  (SELECT COUNT(*) FROM monday)
    AS came_in,
  (SELECT COUNT(*) FROM clean)
    AS clean,
  (SELECT COUNT(*) FROM put_aside)
    AS put_aside;
```
```output
came_in | clean | put_aside
--------+-------+----------
7       | 6     | 1
```
```cell sql id=two-tables
task: Seven hires come in, five are clean, one is put aside. One is lost on the way. Mend the program so that each hire lands in one of the two tables. Show the three numbers.
code:
  CREATE TABLE clean (
    ref TEXT, pieces INTEGER);
  CREATE TABLE put_aside (
    ref TEXT, pieces INTEGER,
    reason TEXT);
  INSERT INTO clean
  SELECT ref, pieces FROM monday
  WHERE pieces >= 1;
  INSERT INTO put_aside
  SELECT ref, pieces, 'no real pieces'
  FROM monday
  WHERE pieces < 1;
  SELECT
    (SELECT COUNT(*) FROM monday),
    (SELECT COUNT(*) FROM clean),
    (SELECT COUNT(*) FROM put_aside);
key:
  CREATE TABLE clean (
    ref TEXT, pieces INTEGER);
  CREATE TABLE put_aside (
    ref TEXT, pieces INTEGER,
    reason TEXT);
  INSERT INTO clean
  SELECT ref, pieces FROM monday
  WHERE pieces >= 1;
  INSERT INTO put_aside
  SELECT ref, pieces, 'no real pieces'
  FROM monday
  WHERE (pieces >= 1) IS NOT TRUE;
  SELECT
    (SELECT COUNT(*) FROM monday),
    (SELECT COUNT(*) FROM clean),
    (SELECT COUNT(*) FROM put_aside);
accept: CREATE TABLE clean ( ref TEXT, pieces INTEGER); CREATE TABLE put_aside ( ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1 OR pieces IS NULL; SELECT (SELECT COUNT(*) FROM monday), (SELECT COUNT(*) FROM clean), (SELECT COUNT(*) FROM put_aside);
reject: CREATE TABLE clean ( ref TEXT, pieces INTEGER); CREATE TABLE put_aside ( ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE (pieces < 1) IS NOT TRUE; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1; SELECT (SELECT COUNT(*) FROM monday), (SELECT COUNT(*) FROM clean), (SELECT COUNT(*) FROM put_aside);
reply: Now it adds up, and H123 without pieces is among the clean ones. A sum shows that no row is lost, not that each lies in the right place.
reject: CREATE TABLE clean ( ref TEXT, pieces INTEGER); CREATE TABLE put_aside ( ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE NOT (pieces >= 1); SELECT (SELECT COUNT(*) FROM monday), (SELECT COUNT(*) FROM clean), (SELECT COUNT(*) FROM put_aside);
reply: NOT cannot turn NULL into anything, so H123 still falls between the tables. See 5.2, The row that slips through.
expect:
  7 | 5 | 2
```
```cell sql id=one-reason-to-wait
task: Show each hire of monday that has to wait, and why. Two reasons are there. Put two more between them. First no such band: the band has no row in cards. Then no real pieces: missing, or below 1.
code:
  WITH judged AS (
    SELECT ref,
      CASE
        WHEN back < out
          THEN 'back before out'
        WHEN COUNT(*) OVER (
            PARTITION BY ref) > 1
          THEN 'ref twice'
      END AS reason
    FROM monday)
  SELECT ref, reason FROM judged
  WHERE reason IS NOT NULL;
key:
  WITH judged AS (
    SELECT ref,
      CASE
        WHEN back < out
          THEN 'back before out'
        WHEN NOT EXISTS (
          SELECT 1 FROM cards c
          WHERE c.id = band)
          THEN 'no such band'
        WHEN (pieces >= 1) IS NOT TRUE
          THEN 'no real pieces'
        WHEN COUNT(*) OVER (
            PARTITION BY ref) > 1
          THEN 'ref twice'
      END AS reason
    FROM monday)
  SELECT ref, reason FROM judged
  WHERE reason IS NOT NULL;
reject: WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H124 passes as clean, and its band 0999 has no card. Ask for the band too: see 5.3, Once, and known.
reject: WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN pieces < 1 THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: One H123 has no pieces at all, and it is only called a double. A missing number is not below 1.
reject: WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: The first reason that fits wins. Put the new ones above the doubles.
expect:
  H122 | back before out
  H123 | no real pieces
  H123 | ref twice
  H124 | no such band
  H125 | no real pieces
```
# checks.totals
```sql body id=all-is-well
SELECT 'loaded' AS side,
  COUNT(*) AS hires,
  SUM(cents) AS cents
FROM monday
UNION ALL
SELECT 'on paper', SUM(hires),
  SUM(cents)
FROM slip;
```
```output
side     | hires | cents
---------+-------+------
loaded   | 7     | 22000
on paper | 7     | 22000
```
```cell sql id=day-by-day
task: Hires and cents agree in total, and still something is wrong. Compare day by day. Show each day that differs: the day, the hires loaded and on paper, the cents loaded and on paper. A day may stand on one side only.
code:
  WITH days AS (
    SELECT out, COUNT(*) AS hires,
      SUM(cents) AS cents
    FROM monday
    GROUP BY out)
  SELECT d.out, d.hires, s.hires,
    d.cents, s.cents
  FROM days d
  JOIN slip s ON s.day = d.out;
key:
  WITH days AS (
    SELECT out, COUNT(*) AS hires,
      SUM(cents) AS cents
    FROM monday
    GROUP BY out)
  SELECT COALESCE(d.out, s.day), d.hires, s.hires,
    d.cents, s.cents
  FROM days d
  FULL JOIN slip s ON s.day = d.out
  WHERE d.hires IS NOT s.hires
    OR d.cents IS NOT s.cents;
accept: WITH days AS ( SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT s.day, d.hires, s.hires, d.cents, s.cents FROM slip s LEFT JOIN days d ON d.out = s.day WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: WITH days AS ( SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out, d.hires, s.hires, d.cents, s.cents FROM days d JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: Two days differ, and the worst one is missing: 9 April stands on paper and was never loaded. A JOIN drops a day without a partner.
reject: WITH days AS ( SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day), d.hires, s.hires, d.cents, s.cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires <> s.hires OR d.cents <> s.cents;
reply: The join keeps 9 April, and the WHERE drops it again: NULL is not unequal to anything. Compare with IS NOT.
expect:
  2026-04-06 | 2 | 2 | 4500 | 5000
  2026-04-07 | 3 | 2 | 8900 | 6500
  2026-04-09 | NULL | 1 | NULL | 1900
```
# checks.workshop
```sql body id=six-new
SELECT no, piano, months, cents
FROM pianos_new;
```
```output
no | piano | months | cents
---+-------+--------+------
31 | P01   | 3      | 4550
32 | P02   | 0      | 3800
33 | NULL  | 2      | 5200
34 | P04   | 1      | -3800
34 | P05   | 6      | 4100
35 | P09   | 2      | 4550
```
```cell sql id=ws5-four-checks
task: Check the new rentals in pianos_new. Four rules: no once, piano known (it stands in pianos), months at least 1, cents at least 0. Show rule and number of bad rows, in this order. For no once, count the numbers that come more than once.
code:
  SELECT 'no once' AS rule,
    COUNT(*) AS bad
  FROM (SELECT no FROM pianos_new
    GROUP BY no HAVING COUNT(*) > 1)
  UNION ALL
  SELECT 'piano known', COUNT(*)
  FROM pianos_new
  WHERE piano NOT IN (
    SELECT id FROM pianos);
key:
  SELECT 'no once' AS rule,
    COUNT(*) AS bad
  FROM (SELECT no FROM pianos_new
    GROUP BY no HAVING COUNT(*) > 1)
  UNION ALL
  SELECT 'piano known', COUNT(*)
  FROM pianos_new n
  WHERE NOT EXISTS (
    SELECT 1 FROM pianos p
    WHERE p.id = n.piano)
  UNION ALL
  SELECT 'months at least 1', COUNT(*)
  FROM pianos_new
  WHERE (months >= 1) IS NOT TRUE
  UNION ALL
  SELECT 'cents at least 0', COUNT(*)
  FROM pianos_new
  WHERE (cents >= 0) IS NOT TRUE;
reject: SELECT 'no once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new WHERE piano NOT IN (SELECT id FROM pianos) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE months < 1 UNION ALL SELECT 'cents at least 0', COUNT(*) FROM pianos_new WHERE cents < 0;
reply: Rental 33 has no piano at all, and NOT IN looks away. Ask with NOT EXISTS.
expect:
  no once | 1
  piano known | 2
  months at least 1 | 1
  cents at least 0 | 1
```
```cell sql id=ws5-test-the-check
task: A check that never fails may be broken. This one counts starts that are no real day. Mend it, so that it says 0 first, and 2 after the two bad rows went in.
code:
  SELECT COUNT(*) FROM pianos_new
  WHERE date(start) <> start;
  INSERT INTO pianos_new VALUES
    (36, 'P01', '2026-04-31', 1, 100),
    (37, 'P02', NULL, 1, 100);
  SELECT COUNT(*) FROM pianos_new
  WHERE date(start) <> start;
key:
  SELECT COUNT(*) FROM pianos_new
  WHERE (date(start) = start)
    IS NOT TRUE;
  INSERT INTO pianos_new VALUES
    (36, 'P01', '2026-04-31', 1, 100),
    (37, 'P02', NULL, 1, 100);
  SELECT COUNT(*) FROM pianos_new
  WHERE (date(start) = start)
    IS NOT TRUE;
accept: SELECT COUNT(*) FROM pianos_new WHERE start IS NULL OR date(start) IS NOT start; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 100), (37, 'P02', NULL, 1, 100); SELECT COUNT(*) FROM pianos_new WHERE start IS NULL OR date(start) IS NOT start;
reject: SELECT COUNT(*) FROM pianos_new WHERE date(start) IS NOT start; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 100), (37, 'P02', NULL, 1, 100); SELECT COUNT(*) FROM pianos_new WHERE date(start) IS NOT start;
reply: IS NOT treats two NULLs as equal, so the missing day passes. Ask for a yes, and count the rest.
reject: SELECT COUNT(*) FROM pianos_new WHERE date(start) IS NULL; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 100), (37, 'P02', NULL, 1, 100); SELECT COUNT(*) FROM pianos_new WHERE date(start) IS NULL;
reply: date() makes 1 May of 31 April and is content. Compare its answer with the text.
expect:
  0
  2
```
```cell sql id=ws5-aside
task: Give each row of pianos_new one verdict. In this order: no such piano, no real months, bad price (cents below 0 or missing), number twice, fine. Show verdict and number of rows, sorted by verdict. They must add up to 6.
code:
  WITH judged AS (
    SELECT CASE
      WHEN piano NOT IN (
        SELECT id FROM pianos)
        THEN 'no such piano'
      ELSE 'fine' END AS verdict
    FROM pianos_new)
  SELECT verdict, COUNT(*)
  FROM judged
  GROUP BY verdict
  ORDER BY verdict;
key:
  WITH judged AS (
    SELECT CASE
      WHEN (piano IN (
        SELECT id FROM pianos))
        IS NOT TRUE
        THEN 'no such piano'
      WHEN (months >= 1) IS NOT TRUE
        THEN 'no real months'
      WHEN (cents >= 0) IS NOT TRUE
        THEN 'bad price'
      WHEN COUNT(*) OVER (
        PARTITION BY no) > 1
        THEN 'number twice'
      ELSE 'fine' END AS verdict
    FROM pianos_new)
  SELECT verdict, COUNT(*)
  FROM judged
  GROUP BY verdict
  ORDER BY verdict;
reject: WITH judged AS (SELECT CASE WHEN piano NOT IN (SELECT id FROM pianos) THEN 'no such piano' WHEN months < 1 THEN 'no real months' WHEN cents < 0 THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Two are fine? Rental 33 has no piano. It adds up to 6, and it is still wrong: a sum shows that no row is lost, not that each lies in the right place.
expect:
  bad price | 1
  fine | 1
  no real months | 1
  no such piano | 2
  number twice | 1
```
```cell python id=ws5-warn-or-stop
task: Some faults stop the load, others only earn a warning. Finish run: it prints a warning for each rule that has bad rows and only warns, and raises a ValueError for the first one that must stop.
code:
  rules = [
      ('fee is there', ['H108'], 'warn'),
      ('back is there', [], 'warn'),
      ('ref once', ['H123'], 'stop'),
      ('band known', ['H124'], 'stop'),
  ]

  def run(rules):
      for name, bad, what in rules:
          print(what, name, len(bad))

  try:
      run(rules)
      print('loaded')
  except ValueError as e:
      print('STOP', e)
key:
  rules = [
      ('fee is there', ['H108'], 'warn'),
      ('back is there', [], 'warn'),
      ('ref once', ['H123'], 'stop'),
      ('band known', ['H124'], 'stop'),
  ]

  def run(rules):
      for name, bad, what in rules:
          if bad and what == 'stop':
              raise ValueError(
                f'{name} {len(bad)}')
          if bad:
              print(what, name, len(bad))

  try:
      run(rules)
      print('loaded')
  except ValueError as e:
      print('STOP', e)
reject:
  rules = [('fee is there', ['H108'], 'warn'), ('back is there', [], 'warn'), ('ref once', ['H123'], 'stop'), ('band known', ['H124'], 'stop')]
  def run(rules):
      for name, bad, what in rules:
          if what == 'stop':
              raise ValueError(f'{name} {len(bad)}')
          print(what, name, len(bad))
  try:
      run(rules)
      print('loaded')
  except ValueError as e:
      print('STOP', e)
reply: A rule without bad rows has nothing to say. Skip it.
reject:
  rules = [('fee is there', ['H108'], 'warn'), ('back is there', [], 'warn'), ('ref once', ['H123'], 'stop'), ('band known', ['H124'], 'stop')]
  def run(rules):
      for name, bad, what in rules:
          if bad:
              raise ValueError(f'{name} {len(bad)}')
  try:
      run(rules)
      print('loaded')
  except ValueError as e:
      print('STOP', e)
reply: One missing fee stops the whole day now. That rule only warns.
expect:
  warn fee is there 1
  STOP ref once 1
```
