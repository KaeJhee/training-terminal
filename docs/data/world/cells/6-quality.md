# quality.truth
```sql body id=four-kinds
SELECT flagged, wrong,
  COUNT(*) AS n
FROM audit
GROUP BY flagged, wrong;
```
```output
flagged | wrong | n
--------+-------+---
0       | 0     | 14
0       | 1     | 2
1       | 0     | 1
1       | 1     | 3
```
```cell sql id=name-the-boxes
task: Give the four boxes names: caught, false alarm, missed and left alone. Show each name with its number of slips.
code:
  SELECT CASE
      WHEN flagged AND wrong
        THEN 'caught'
      ELSE 'left alone' END AS box,
    COUNT(*) AS n
  FROM audit
  GROUP BY box;
key:
  SELECT CASE
      WHEN flagged AND wrong
        THEN 'caught'
      WHEN flagged THEN 'false alarm'
      WHEN wrong THEN 'missed'
      ELSE 'left alone' END AS box,
    COUNT(*) AS n
  FROM audit
  GROUP BY box;
accept: SELECT CASE WHEN flagged = 1 AND wrong = 1 THEN 'caught' WHEN flagged = 1 AND wrong = 0 THEN 'false alarm' WHEN flagged = 0 AND wrong = 1 THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
accept: SELECT CASE WHEN wrong AND flagged THEN 'caught' WHEN wrong THEN 'missed' WHEN flagged THEN 'false alarm' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
accept: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY flagged, wrong;
needs: Those numbers were typed by hand. Let SQL count the slips of the table audit.
  FROM audit
reject:
  SELECT 'caught', 3 UNION SELECT 'false alarm', 1 UNION SELECT 'missed', 2 UNION SELECT 'left alone', 14;
reply: Those numbers were typed by hand. Let SQL count the slips of the table audit.
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'missed' WHEN wrong THEN 'false alarm' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reply: Two names have changed places. A false alarm is flagged, and the slip was right.
reject: SELECT CASE WHEN flagged THEN 'caught' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reply: One of the flagged slips was right all along. It needs a box of its own.
reject: SELECT CASE WHEN flagged THEN 'false alarm' WHEN flagged AND wrong THEN 'caught' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reply: The first yes counts. Your first question is too wide, and it takes the caught slips as well. Ask the narrow question first.
reject: SELECT CASE WHEN wrong THEN 'missed' WHEN flagged THEN 'false alarm' WHEN flagged AND wrong THEN 'caught' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reply: The first yes counts. Your first question is too wide, and it takes the caught slips as well. Ask the narrow question first.
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'false alarm' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reply: A wrong slip without a flag is still called left alone. Nobody would look for it there.
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reply: A slip with a flag, but without a mistake, is still called left alone. Give it its name.
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'False alarm' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reply: Write the four names as they stand in the task, in small letters.
reject: SELECT CASE WHEN flagged OR wrong THEN 'caught' WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reply: OR is happy with one of the two. A caught slip needs both, the flag and the mistake.
reject: SELECT CASE WHEN flagged AND wrong THEN caught WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reply: A name is a text, so it needs quote marks, as in 'caught'.
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN false alarm WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reply: A name is a text, so it needs quote marks, as in 'caught'.
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missed' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reply: Some slips have neither a flag nor a mistake, so no WHEN says yes. ELSE takes what is left.
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit;
reply: Without GROUP BY, COUNT(*) puts all slips into one row. Group by the name.
reject: SELECT CASE WHEN flagged AND father THEN 'caught' WHEN flagged THEN 'false alarm' WHEN father THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reply: father is what Cuthbert said. The paper stands in the column wrong.
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit WHERE flagged OR wrong GROUP BY box;
reply: WHERE throws slips away before anything is counted. All 20 need a box.
reject: SELECT SUM(flagged AND wrong) AS caught, SUM(flagged AND NOT wrong) AS alarm, SUM(wrong AND NOT flagged) AS missed, SUM(NOT wrong AND NOT flagged) AS alone FROM audit;
reply: The task wants one row for each name, not one column. CASE makes the name, and GROUP BY makes the rows.
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missing' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reply: Write the four names as they stand in the task, in small letters.
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY flagged;
reply: That makes two groups only. Group by the name.
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box FROM audit;
reply: Each slip has a row of its own now. Group by the name, and count the slips.
reject: SELECT flagged, wrong, COUNT(*) AS n FROM audit GROUP BY flagged, wrong;
reply: Those are the four numbers of the example. Give each row its name with CASE.
expect:
  caught | 3
  false alarm | 1
  left alone | 14
  missed | 2
```
# quality.accuracy
Snowflake, for the expert (F2): COUNT_IF(test) counts the rows for which a test holds; SUM(a = b) is what SQLite does here. If no row fits, the page promises NULL and not 0, so the text says COALESCE. Read in the documentation, not run: functions/count_if (F2 should run it once). FACTS.md 7.
```sql body id=mostly-right
SELECT
  SUM(flagged = wrong) AS agree,
  COUNT(*) AS slips,
  AVG(flagged = wrong)
    AS accuracy
FROM audit;
```
```output
agree | slips | accuracy
------+-------+---------
17    | 20    | 0.85
```
```cell sql id=lazy-check
task: Slips B01 to B10 are from spring, the others from summer. For each half, show the accuracy of our check, and beside it that of the lazy one.
code:
  SELECT id > 'B10' AS summer,
    AVG(flagged = wrong) AS ours,
    AVG(wrong) AS lazy
  FROM audit
  GROUP BY summer;
key:
  SELECT id > 'B10' AS summer,
    AVG(flagged = wrong) AS ours,
    AVG(wrong = 0) AS lazy
  FROM audit
  GROUP BY summer;
accept: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(NOT wrong) AS lazy FROM audit GROUP BY summer;
accept: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, 1 - AVG(wrong) AS lazy FROM audit GROUP BY summer;
accept: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, SUM(wrong = 0) * 1.0 / COUNT(*) AS lazy FROM audit GROUP BY summer;
accept: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(CASE WHEN wrong THEN 0 ELSE 1 END) AS lazy FROM audit GROUP BY summer;
accept: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(0 = wrong) AS lazy FROM audit GROUP BY summer;
accept: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(wrong = 0) AS lazy FROM audit GROUP BY id > 'B10';
needs: Those lines were typed by hand. Let SQL read the table audit.
  FROM audit
reject:
  SELECT 0, 0.8, 0.7 UNION SELECT 1, 0.9, 0.8;
reply: Those lines were typed by hand. Let SQL read the table audit.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(wrong) AS lazy FROM audit GROUP BY summer;
reply: That is the share of wrong slips. The lazy check is right about all the others.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(flagged = 0) AS lazy FROM audit GROUP BY summer;
reply: That says how often our check stayed quiet. Compare with the paper, in the column wrong.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(flagged = 0 AND wrong = 0) AS lazy FROM audit GROUP BY summer;
reply: The lazy check does not know our flags, so leave flagged out of its column.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, SUM(wrong = 0) AS lazy FROM audit GROUP BY summer;
reply: SUM counts the slips that the lazy check gets right. The task wants the share.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, COUNT(wrong = 0) AS lazy FROM audit GROUP BY summer;
reply: COUNT counts a 0 as well as a 1, so every slip. AVG gives the share.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, SUM(wrong = 0) / COUNT(*) AS lazy FROM audit GROUP BY summer;
reply: A whole number divided by a whole number drops the rest. AVG does not.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(0) AS lazy FROM audit GROUP BY summer;
reply: That is the average of what the lazy check says. Compare its 0 with the paper, slip by slip.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(wrong) = 0 AS lazy FROM audit GROUP BY summer;
reply: That compares the whole average, once. Put the = into the brackets, so that each slip is asked.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(father = 0) AS lazy FROM audit GROUP BY summer;
reply: father is what Cuthbert said. The paper stands in the column wrong.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(wrong = 0) AS lazy FROM audit WHERE wrong = 0 GROUP BY summer;
reply: WHERE throws slips away. Each share is out of all 10 slips of its half.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) FROM audit GROUP BY summer; SELECT id > 'B10' AS summer, AVG(wrong = 0) FROM audit GROUP BY summer;
reply: One SELECT is enough: put both shares behind it, with a comma between them.
reject: SELECT id > 'B10' AS summer, AVG(wrong = 0) AS lazy, AVG(flagged = wrong) AS ours FROM audit GROUP BY summer;
reply: Our own check comes first, then the lazy one.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) * 100 AS ours, AVG(wrong = 0) * 100 AS lazy FROM audit GROUP BY summer;
reply: Leave out the 100. The page shows shares, such as 0.85.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours FROM audit GROUP BY summer;
reply: The share of the lazy check is missing. It goes behind ours.
reject: SELECT id > 'B10' AS summer, AVG(wrong = 0) AS lazy FROM audit GROUP BY summer;
reply: The share of our own check is missing. It goes in front of the lazy one.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(lazy = wrong) AS lazy FROM audit GROUP BY summer;
reply: No column holds the lazy answers. They are all 0, so write the 0 yourself.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, 0.75 AS lazy FROM audit GROUP BY summer;
reply: A typed number is the same for both halves. Let SQL work it out from the column wrong.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, 0.7 AS lazy FROM audit GROUP BY summer;
reply: A typed number is the same for both halves. Let SQL work it out from the column wrong.
reject: SELECT AVG(flagged = wrong) AS ours, AVG(wrong = 0) AS lazy FROM audit;
reply: Without GROUP BY, all 20 slips go into one row. Leave the first and last line alone.
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(wrong = 0) AS lazy FROM audit GROUP BY wrong;
reply: The two rows are spring and summer. Leave GROUP BY summer as it was.
reject: SELECT id > 'B10' AS summer, AVG(flagged AND wrong) AS ours, AVG(wrong = 0) AS lazy FROM audit GROUP BY summer;
reply: AND counts the caught slips only. Our check also gets the good slips right. Leave flagged = wrong.
expect:
  0 | 0.8 | 0.7
  1 | 0.9 | 0.8
```
```sql body id=p-always-fine
SELECT (1000 - 20) / 1000.0
  AS accuracy;
```
```output
accuracy
--------
0.98
```
# quality.precision-recall
```sql body id=two-questions
SELECT 'of the flagged' AS slips,
  SUM(flagged AND wrong)
    AS caught,
  COUNT(*) AS n
FROM audit WHERE flagged
UNION ALL
SELECT 'of the wrong',
  SUM(flagged AND wrong),
  COUNT(*)
FROM audit WHERE wrong;
```
```output
slips          | caught | n
---------------+--------+--
of the flagged | 3      | 4
of the wrong   | 3      | 5
```
```cell sql id=both-measures
task: Work out precision and recall of the check, in one row. Change only what you divide by, and count it with SUM.
code:
  SELECT
    SUM(flagged AND wrong) * 1.0
      / COUNT(*) AS prec,
    SUM(flagged AND wrong) * 1.0
      / COUNT(*) AS recall
  FROM audit;
key:
  SELECT
    SUM(flagged AND wrong) * 1.0
      / SUM(flagged) AS prec,
    SUM(flagged AND wrong) * 1.0
      / SUM(wrong) AS recall
  FROM audit;
accept: SELECT SUM(flagged AND wrong) * 1.0 / SUM(flagged = 1) AS prec, SUM(flagged AND wrong) * 1.0 / SUM(wrong = 1) AS recall FROM audit;
needs: The numbers are right. Now keep the part before the first / sign, and let SUM work out what comes after.
  SUM(flagged AND wrong) * 1.0 / SUM(flagged
needs: The numbers are right. Now keep the part before the second / sign, and let SUM work out what comes after.
  AS prec, SUM(flagged AND wrong) * 1.0 / SUM(wrong
reject:
  SELECT 0.75, 0.6;
reply: The numbers are right. Now keep the part before the first / sign, and let SUM work out what comes after.
reject:
  SELECT SUM(flagged AND wrong) * 1.0 / 4 AS prec, SUM(flagged AND wrong) * 1.0 / SUM(wrong) AS recall FROM audit;
reply: The numbers are right. Now keep the part before the first / sign, and let SUM work out what comes after.
reject:
  SELECT SUM(flagged AND wrong) * 1.0 / SUM(flagged) AS prec, SUM(flagged AND wrong) * 1.0 / 5 AS recall FROM audit;
reply: The numbers are right. Now keep the part before the second / sign, and let SUM work out what comes after.
reject:
  SELECT SUM(flagged AND wrong) * 1.0 / SUM(flagged) AS prec, 0.6 AS recall FROM audit;
reply: The numbers are right. Now keep the part before the second / sign, and let SUM work out what comes after.
reject:
  SELECT AVG(wrong) FILTER (WHERE flagged), AVG(flagged) FILTER (WHERE wrong) FROM audit;
reply: The numbers are right. Now keep the part before the first / sign, and let SUM work out what comes after.
reject: SELECT SUM(flagged AND wrong) * 1.0 / SUM(wrong) AS prec, SUM(flagged AND wrong) * 1.0 / SUM(flagged) AS recall FROM audit;
reply: The two have changed places. Precision looks at what was flagged.
reject: SELECT SUM(flagged AND wrong) / SUM(flagged) AS prec, SUM(flagged AND wrong) / SUM(wrong) AS recall FROM audit;
reply: Whole number by whole number gives a whole number. Keep the * 1.0.
reject: SELECT SUM(flagged AND wrong) * 1.0 / SUM(flagged) AS prec, SUM(flagged AND wrong) * 1.0 / COUNT(*) AS recall FROM audit;
reply: One of the two is still out of all 20 slips. Which slips does it look at?
reject: SELECT SUM(flagged AND wrong) * 1.0 / COUNT(*) AS prec, SUM(flagged AND wrong) * 1.0 / SUM(wrong) AS recall FROM audit;
reply: One of the two is still out of all 20 slips. Which slips does it look at?
reject: SELECT SUM(flagged AND wrong) * 1.0 / COUNT(flagged) AS prec, SUM(flagged AND wrong) * 1.0 / COUNT(wrong) AS recall FROM audit;
reply: COUNT counts a 0 as well as a 1, so it finds all 20 slips. SUM adds up the ones.
reject: SELECT SUM(flagged = wrong) * 1.0 / SUM(flagged) AS prec, SUM(flagged = wrong) * 1.0 / SUM(wrong) AS recall FROM audit;
reply: The = also counts the slips that were left alone. On top belong the caught ones only.
reject: SELECT SUM(flagged OR wrong) * 1.0 / SUM(flagged) AS prec, SUM(flagged OR wrong) * 1.0 / SUM(wrong) AS recall FROM audit;
reply: OR takes a slip that is only flagged, or only wrong. A caught slip is both.
reject: SELECT SUM(flagged AND wrong) * 1.0 / SUM(flagged) AS prec, SUM(flagged AND wrong) * 1.0 / SUM(wrong) AS recall FROM audit WHERE flagged;
reply: WHERE leaves the same slips for both numbers. Precision and recall need different ones.
reject: SELECT SUM(flagged AND wrong) / SUM(flagged) * 1.0 AS prec, SUM(flagged AND wrong) / SUM(wrong) * 1.0 AS recall FROM audit;
reply: The 1.0 comes too late: the division has dropped the rest already. Put it in front of the / sign.
reject: SELECT SUM(flagged AND wrong) * 100.0 / SUM(flagged) AS prec, SUM(flagged AND wrong) * 100.0 / SUM(wrong) AS recall FROM audit;
reply: Leave out the 100. This book writes shares, such as 0.85.
reject: SELECT SUM(flagged AND father) * 1.0 / SUM(flagged) AS prec, SUM(flagged AND father) * 1.0 / SUM(father) AS recall FROM audit;
reply: father is what Cuthbert said. The paper stands in the column wrong.
reject: SELECT SUM(flagged AND wrong) * 1.0 / SUM(flagged) FROM audit UNION ALL SELECT SUM(flagged AND wrong) * 1.0 / SUM(wrong) FROM audit;
reply: One row with two columns: put both behind one SELECT, with a comma between them.
reject: SELECT SUM(flagged) * 1.0 / SUM(wrong) AS prec, SUM(wrong) * 1.0 / SUM(flagged) AS recall FROM audit;
reply: The two have changed places. Precision looks at what was flagged.
reject: SELECT SUM(flagged AND wrong) * 1.0 / SUM(flagged) AS prec FROM audit;
reply: Precision first, then recall. What stands below the line in each?
reject: SELECT AVG(wrong) FROM audit WHERE flagged;
reply: That is the precision. Now put the recall beside it, in the same row.
expect:
  0.75 | 0.6
```
```sql body id=p-flag-them-all
SELECT 'prec', AVG(wrong),
  'recall',
  SUM(wrong) / SUM(wrong)
FROM audit;
```
```output
'prec' | AVG(wrong) | 'recall' | SUM(wrong) / SUM(wrong)
-------+------------+----------+------------------------
prec   | 0.25       | recall   | 1
```
# quality.cost
```python body id=move-the-limit
slips = (
  [(3, 1), (3, 1), (2, 1),
   (1, 1), (0, 1), (2, 0)]
  + [(1, 0)] * 4
  + [(0, 0)] * 10)
for limit in (1, 2, 3, 4):
    flagged = [
        wrong for score, wrong
        in slips
        if score >= limit]
    caught = sum(flagged)
    prec = None
    if flagged:
        p = caught / len(flagged)
        prec = round(p, 2)
    print(limit, prec,
          caught / 5)
```
```output
1 0.44 0.8
2 0.75 0.6
3 1.0 0.4
4 None 0.0
```
```cell python id=price-of-a-miss
task: A false alarm costs Winnie 5 minutes. A missed slip costs 30. The program counts the false alarms. Count the missed slips too, and print the limits 1 to 4, each with its minutes.
code:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = 0
      print(limit, alarms * 5
            + missed * 30)
key:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = len([
          1 for score, wrong
          in slips
          if score < limit
          and wrong])
      print(limit, alarms * 5
            + missed * 30)
accept:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = sum([
          wrong for score, wrong
          in slips if score < limit])
      print(limit, alarms * 5
            + missed * 30)
accept:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = 0
      for score, wrong in slips:
          if wrong and score < limit:
              missed += 1
      print(limit, alarms * 5
            + missed * 30)
accept:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = 5 - sum([
          wrong for score, wrong
          in slips if score >= limit])
      print(limit, alarms * 5
            + missed * 30)
needs: Those minutes were typed by hand. Let Python count in the list slips.
  in slips
reject:
  print(1, 55)
  print(2, 65)
  print(3, 90)
  print(4, 150)
reply: Those minutes were typed by hand. Let Python count in the list slips.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit])
      missed = len([
          1 for score, wrong
          in slips
          if score < limit
          and wrong])
      print(limit, alarms * 5
            + missed * 30)
reply: You pay for every flag now. A false alarm is a flag on a slip that is right.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = len([
          1 for score, wrong
          in slips
          if score <= limit
          and wrong])
      print(limit, alarms * 5
            + missed * 30)
reply: A slip that reaches the limit is flagged, so it is not missed. Look again at your sign for less.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = len([
          1 for score, wrong
          in slips
          if score < limit])
      print(limit, alarms * 5
            + missed * 30)
reply: A slip below the limit may be right, and then nobody misses it. Count the wrong ones only.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = len([
          1 for score, wrong
          in slips
          if score >= limit
          and wrong])
      print(limit, alarms * 5
            + missed * 30)
reply: Those reached the limit, so the check caught them. Missed slips stay below it.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = len([
          1 for score, wrong
          in slips
          if score < limit
          and not wrong])
      print(limit, alarms * 5
            + missed * 30)
reply: Those slips are right, and they were left alone. That costs nothing. Missed means wrong.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = len([
          1 for score, wrong
          in slips
          if score < limit
          and wrong])
      print(limit, alarms * 30
            + missed * 5)
reply: The two prices have changed places. The missed slip is the dear one.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = len([
          1 for score, wrong
          in slips
          if score < limit
          or wrong])
      print(limit, alarms * 5
            + missed * 30)
reply: A missed slip needs both: a low score, and a mistake. So join the two with and.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = len([
          1 for score, wrong
          in slips
          if wrong])
      print(limit, alarms * 5
            + missed * 30)
reply: Those are all 5 wrong slips. Some of them were caught. Which ones stay below the limit?
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = [
          1 for score, wrong
          in slips
          if score < limit
          and wrong]
      print(limit, alarms * 5
            + missed * 30)
reply: missed is a list there. len counts what is in it.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = 5
      print(limit, alarms * 5
            + missed * 30)
reply: The number of missed slips changes with the limit. Count them each time.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = limit
      print(limit, alarms * 5
            + missed * 30)
reply: The limit is not a number of slips. Count the missed ones in slips.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = 5 - alarms
      print(limit, alarms * 5
            + missed * 30)
reply: The false alarms do not tell you how many were missed. Count in slips.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = len(slips) - alarms
      print(limit, alarms * 5
            + missed * 30)
reply: The false alarms do not tell you how many were missed. Count in slips.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = len([
          1 for score, wrong
          in slips
          if score < limit
          and wrong)
      print(limit, alarms * 5
            + missed * 30)
reply: One [ has no partner. Look at the lines behind missed: the ] comes before the round bracket.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = len([
          1 for score, wrong
          in slips
          if score < limit
          wrong])
      print(limit, alarms * 5
            + missed * 30)
reply: Two questions stand side by side. Put and between them.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = 0
      for score, wrong in slips:
          if wrong and score < limit:
              missed += 30
      print(limit, alarms * 5
            + missed * 30)
reply: The last line takes missed times 30 already. So add 1 for each missed slip, not 30.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  missed = 0
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      for score, wrong in slips:
          if wrong and score < limit:
              missed += 1
      print(limit, alarms * 5
            + missed * 30)
reply: missed starts at 0 only once, so each limit goes on counting where the last one stopped. Set it to 0 inside the loop.
reject:
  slips = (
    [(3, 1), (3, 1), (2, 1),
     (1, 1), (0, 1), (2, 0)]
    + [(1, 0)] * 4
    + [(0, 0)] * 10)
  for limit in (1, 2, 3, 4):
      alarms = len([
          1 for score, wrong
          in slips
          if score >= limit
          and not wrong])
      missed = len([
          1 for score, wrong
          in slips
          if score < limit
          and wrong])
      print(limit, alarms * 5
            + missed * 30, 'minutes')
reply: The task wants two numbers in each line, the limit and its minutes. Leave out the words.
expect:
  1 55
  2 65
  3 90
  4 150
```
# quality.sample
Snowflake, for the expert (F2): SAMPLE (10) is about 10 percent of the rows, SAMPLE (10 ROWS) is 10 rows. Read in the documentation, not run: constructs/sample. FACTS.md 7.
```python body id=five-slips
import random
random.seed(7)
drawn = random.sample(
    range(1, 1001), 5)
print(sorted(drawn))
```
```output
[155, 332, 405, 667, 971]
```
```cell python id=draw-fairly
task: This takes the five newest slips of each pile. Let chance choose instead: sort the pile, set its seed, draw five, and hand them back sorted.
code:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      return pile[:5]

  print(draw(web, 7))
  print(draw(phone, 8))
key:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      drawn = random.sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
accept:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      return sorted(random.sample(sorted(pile), 5))

  print(draw(web, 7))
  print(draw(phone, 8))
accept:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      pile.sort()
      random.seed(seed)
      drawn = random.sample(pile, 5)
      drawn.sort()
      return drawn

  print(draw(web, 7))
  print(draw(phone, 8))
accept:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      chance = random.Random(seed)
      return sorted(chance.sample(sorted(pile), 5))

  print(draw(web, 7))
  print(draw(phone, 8))
accept:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      pile = sorted(pile)
      random.seed(seed)
      drawn = sorted(random.sample(pile, k=5))
      return drawn

  print(draw(web, 7))
  print(draw(phone, 8))
needs: Those ids were typed by hand. Leave the last two lines as they are, and let draw choose the slips.
  print(draw(web, 7))
  print(draw(phone, 8))
reject:
  print(['W106', 'W119', 'W141', 'W150', 'W183'])
  print(['P101', 'P103', 'P105', 'P106', 'P107'])
reply: Those ids were typed by hand. Leave the last two lines as they are, and let draw choose the slips.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      drawn = random.sample(
          pile, 5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: Chance chose, but from a pile that nobody sorted. In another order, the same seed draws other slips.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      return sorted(pile)[:5]

  print(draw(web, 7))
  print(draw(phone, 8))
reply: Those are the five oldest. The first of a list are no sample, whichever end you take.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      drawn = random.sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web + phone, 7))
reply: One draw from both piles: how many of the slips came by phone? Draw from each pile on its own.
reject:
  import random
  random.seed(7)
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      drawn = random.sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: One seed at the top is fair too. But then the second draw hangs on the first. Here each pile has its own seed, so set it inside draw.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      drawn = random.sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: Without a seed, each run draws other slips, and nobody can repeat yours.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(7)
      drawn = random.sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: That is one fixed seed for both piles. draw gets a seed for each pile, and it is called seed.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed('seed')
      drawn = random.sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: In quote marks, seed is only a word. Take the marks away, and you get the number that draw was handed.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed()
      drawn = random.sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: An empty seed() starts somewhere else in each run. Hand it the seed that draw gets.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      drawn = random.sample(
          sorted(pile), 5)
      return drawn

  print(draw(web, 7))
  print(draw(phone, 8))
reply: Winnie wants her five slips in order. Sort what you hand back.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      return random.sample(sorted(pile), 5)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: Winnie wants her five slips in order. Sort what you hand back.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      drawn = random.choices(
          sorted(pile), k=5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: choices puts each slip back into the pile, so one slip may come twice. sample does not.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      drawn = random.sample(
          sorted(pile), 5)
      random.seed(seed)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: The seed comes too late, because the slips are drawn already. Set it before the draw.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed = seed
      drawn = random.sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: With = you put a number where the tool was. Write random.seed(seed). Then load this page again, because Python has lost the tool.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      seed(seed)
      drawn = random.sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: Inside draw, seed is only a number. The tool is called random.seed.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      drawn = random.sample(
          pile.sort(), 5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: sort() sorts the list itself, and hands back None. sorted() hands back a sorted list.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      drawn = random.sample(
          sorted(pile), 5)
      return drawn.sort()

  print(draw(web, 7))
  print(draw(phone, 8))
reply: sort() sorts the list itself, and hands back None. sorted() hands back a sorted list.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      pile.sort()
      random.seed(seed)
      return random.sample(pile, 5).sort()

  print(draw(web, 7))
  print(draw(phone, 8))
reply: sort() sorts the list itself, and hands back None. sorted() hands back a sorted list.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      drawn = random.sample(
          sorted(web), 5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: Both draws take the same pile now. Inside draw, it is called pile.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      drawn = random.sample(
          sorted(pile, reverse=True), 5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: That turns the pile round, and then the same seed draws other slips. Sort it the plain way.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      drawn = random.choice(
          sorted(pile))
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: choice draws one slip only. sample draws as many as you ask for.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      drawn = sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: sample belongs to random, so say random.sample.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      drawn = random.sample(
          sorted(pile), 5)
      sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: draw hands nothing back, so you see None. Give the slips back with return.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      drawn = random.sample(
          sorted(pile[:5]), 5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: You cut the pile down to five first, and then chance has nothing left to choose. Draw from the whole pile.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      random.shuffle(pile)
      return sorted(pile[:5])

  print(draw(web, 7))
  print(draw(phone, 8))
reply: Shuffling is fair too, but it draws other slips. Take random.sample, so that yours can be compared.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      drawn = random.sample(
          sorted(pile), 5
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: A round bracket is still open. Each ( needs its partner.
reject:
  import random
  web = [
      f'W{n}'
      for n in range(100, 190)]
  phone = [
      f'P{n}'
      for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile, seed):
      random.seed(seed)
      drawn = random.sample(
          sorted(pile) 5)
      return sorted(drawn)

  print(draw(web, 7))
  print(draw(phone, 8))
reply: Put a comma between the pile and the 5.
expect:
  ['W106', 'W119', 'W141', 'W150', 'W183']
  ['P101', 'P103', 'P105', 'P106', 'P107']
```
```cell python id=weigh-the-piles
task: Of the 50 web slips that Winnie checked, 2 were wrong, and of the 50 phone slips 15. The second round swaps the two counts. For each round, estimate the share of wrong slips among all 1000.
code:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = (web_wrong
               + phone_wrong) / 100
      print(round(share, 3))
key:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone) / 1000
      print(round(share, 3))
accept:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = (18 * web_wrong + 2 * phone_wrong) / 1000
      print(round(share, 3))
accept:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = 0.9 * web_wrong / 50 + 0.1 * phone_wrong / 50
      print(round(share, 3))
accept:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = (web_wrong / 50 * 900 + phone_wrong / 50 * 100) / 1000
      print(round(share, 3))
needs: Those shares were typed by hand. Leave the line with the four counts as it was, and let Python do the sum.
  (2, 15), (15, 2)
reject:
  print(0.066)
  print(0.274)
reply: Those shares were typed by hand. Leave the line with the four counts as it was, and let Python do the sum.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = (web_wrong / 50 + phone_wrong / 50) / 2
      print(round(share, 3))
reply: That gives both piles the same weight. Nine slips in ten came by web.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 100 * web_wrong / 50
      phone = 900 * phone_wrong / 50
      share = (web + phone) / 1000
      print(round(share, 3))
reply: The two weights have changed places. The web pile is the big one.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone)
      print(round(share, 3))
reply: web and phone hold the wrong slips of each pile. For a share, divide their sum by all 1000.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = web + phone / 1000
      print(round(share, 3))
reply: The division takes only its neighbour, the phone pile. Put brackets around the sum.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong
      phone = 100 * phone_wrong
      share = (web + phone) / 1000
      print(round(share, 3))
reply: web_wrong is out of 50 slips. First ask what that makes in a pile of 900.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone) / 100
      print(round(share, 3))
reply: Your two piles are 1000 slips together, not 100. Divide by all of them.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = web_wrong / 900
      phone = phone_wrong / 100
      share = (web + phone)
      print(round(share, 3))
reply: Winnie looked at 50 slips of each pile, not at the whole pile. So web_wrong is out of 50.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = (web_wrong + phone_wrong) / 1000
      print(round(share, 3))
reply: Nobody has looked at 1000 slips. Both counts come from 50 slips, so they stand for more than themselves.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = 0.9 * web_wrong + 0.1 * phone_wrong
      print(round(share, 3))
reply: The weights are there. But each count is out of 50 slips, so divide it by 50 as well.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = 0.066
      print(round(share, 3))
reply: Typed numbers cannot fit both rounds. Take the names web_wrong and phone_wrong, which change.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = 36 + 30
      print(round(share, 3))
reply: 36 and 30 are the wrong slips in the two piles, in the first round. Now write them with web_wrong and phone_wrong, and divide by all 1000.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = (900 * 2 / 50 + 100 * 15 / 50) / 1000
      print(round(share, 3))
reply: Typed numbers cannot fit both rounds. Take the names web_wrong and phone_wrong, which change.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone) / 1000
      print(round(share * 100, 3))
reply: That makes percent, or something near it. The page shows shares, such as 0.17. Divide by all 1000, and leave it at that.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone) / 1000 * 100
      print(round(share, 3))
reply: That makes percent, or something near it. The page shows shares, such as 0.17. Divide by all 1000, and leave it at that.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone) / 10
      print(round(share, 3))
reply: That makes percent, or something near it. The page shows shares, such as 0.17. Divide by all 1000, and leave it at that.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone) / 1000
      print(round(share, 2))
reply: Leave the last line as it was, with 3 digits.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone) / 1000
  print(round(share, 3))
reply: That print stands outside the loop, so it runs only once. Push it in again, under share.
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone / 1000
      print(round(share, 3))
reply: A round bracket is still open. Each ( needs its partner.
expect:
  0.066
  0.274
```
# quality.range
```python body id=wilson
from math import sqrt

def wilson(k, n, z=1.96):
    p = k / n
    d = 1 + z * z / n
    mid = p + z * z / (2 * n)
    half = z * sqrt(
        p * (1 - p) / n
        + z * z / (4 * n * n))
    low = (mid - half) / d
    high = (mid + half) / d
    return (round(low, 2),
            round(high, 2))

for k, n in [
        (9, 10), (90, 100),
        (900, 1000), (10, 10)]:
    print(k, 'of', n,
          wilson(k, n))
```
```output
9 of 10 (0.6, 0.98)
90 of 100 (0.83, 0.94)
900 of 1000 (0.88, 0.92)
10 of 10 (0.72, 1.0)
```
```cell python id=how-sure
task: The check caught 3 of the 5 wrong slips. Print the range for its recall. Only the last line needs a change.
code:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(wilson(3, 20))
key:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(wilson(3, 5))
accept:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(wilson(3, n=5))
accept:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  found = wilson(3, 5)
  print(found)
needs: The range is right. Now let the function work it out, and put the two numbers straight into its brackets, in the last line.
  wilson(3
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print((0.23, 0.88))
reply: The range is right. Now let the function work it out, and put the two numbers straight into its brackets, in the last line.
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(wilson(3, 4))
reply: 3 of 4 is the precision. Recall looks at the wrong slips, and there are 5.
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(wilson(5, 3))
reply: Nobody can find 5 of 3. The number that was found comes first.
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(wilson(17, 20))
reply: 17 of 20 is the accuracy. Recall looks at the wrong slips only.
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(wilson(5, 20))
reply: 5 of 20 is the share of wrong slips. How many of those 5 did the check catch?
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(wilson(2, 5))
reply: Those are the 2 that were missed. Recall counts the ones that were caught.
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(wilson(3 / 5))
reply: The function divides for you. Give it the two counts, not the share.
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(wilson(0.6, 5))
reply: The function divides for you. Give it the two counts, not the share.
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(wilson(60, 100))
reply: The share is the same, but nobody has seen 100 wrong slips. Give the function the true counts.
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  wilson(3, 5)
reply: The function hands its answer back, and nobody shows it. Put print around the call.
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(wilson(0.6, 20))
reply: The function divides for you. Give it the two counts, not the share.
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(3 / 5)
reply: That gives the share alone. The range comes from wilson.
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(wilson(3 5))
reply: Put a comma between the two numbers.
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(wilson(3, 5)
reply: print has an open bracket. Each ( needs its partner.
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(3, 'of', 5,
        wilson(3, 5))
reply: The call is right. The task wants the range alone, the way wilson hands it back. So put nothing else into the print.
reject:
  from math import sqrt

  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(
          p * (1 - p) / n
          + z * z / (4 * n * n))
      low = (mid - half) / d
      high = (mid + half) / d
      return (round(low, 2),
              round(high, 2))

  print(*wilson(3, 5))
reply: The call is right. The task wants the range alone, the way wilson hands it back. So put nothing else into the print.
expect:
  (0.23, 0.88)
```
# quality.agree
```sql body id=two-readers
SELECT wrong AS winnie,
  father AS cuthbert,
  COUNT(*) AS n
FROM audit
GROUP BY wrong, father;
```
```output
winnie | cuthbert | n
-------+----------+---
0      | 0        | 13
0      | 1        | 2
1      | 0        | 1
1      | 1        | 4
```
```python body id=luck-alone
n = 10
one_wrong, two_wrong = 4, 5
both_wrong = (one_wrong / n
              * two_wrong / n)
one_right = n - one_wrong
two_right = n - two_wrong
both_right = (one_right / n
              * two_right / n)
print(both_wrong, both_right)
print(both_wrong + both_right)
```
```output
0.2 0.3
0.5
```
```cell python id=more-than-luck
task: Winnie called 5 of the 20 slips wrong, and Cuthbert 6. They agree on 17. The second round is about 20 other slips: 10, 11 and 17. Replace the 0.5: work out luck, the share they would agree on by chance alone. Each line then shows the agreement, luck and kappa.
code:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      luck = 0.5
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
key:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      w = winnie / n
      c = cuthbert / n
      both_wrong = w * c
      both_right = (1 - w) * (1 - c)
      luck = both_wrong + both_right
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
accept:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      luck = (winnie * cuthbert + (n - winnie) * (n - cuthbert)) / (n * n)
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
accept:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      n = 20
      one_wrong, two_wrong = winnie, cuthbert
      both_wrong = (one_wrong / n
                    * two_wrong / n)
      one_right = n - one_wrong
      two_right = n - two_wrong
      both_right = (one_right / n
                    * two_right / n)
      luck = both_wrong + both_right
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
accept:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      luck = (winnie / n * cuthbert / n
              + (n - winnie) / n * (n - cuthbert) / n)
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
needs: Those lines were typed by hand. Leave the loop as it was, and mend the line of luck.
  (5, 6, 17), (10, 11, 17)
reject:
  print(0.85, 0.6, 0.625)
  print(0.85, 0.5, 0.7)
reply: Those lines were typed by hand. Leave the loop as it was, and mend the line of luck.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      n = 10
      one_wrong, two_wrong = 4, 5
      both_wrong = (one_wrong / n
                    * two_wrong / n)
      one_right = n - one_wrong
      two_right = n - two_wrong
      both_right = (one_right / n
                    * two_right / n)
      luck = both_wrong + both_right
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: Typed numbers cannot fit both rounds. In place of the numbers of the example, take winnie and cuthbert, which change.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      n = 10
      one_wrong, two_wrong = winnie, cuthbert
      both_wrong = (one_wrong / n
                    * two_wrong / n)
      one_right = n - one_wrong
      two_right = n - two_wrong
      both_right = (one_right / n
                    * two_right / n)
      luck = both_wrong + both_right
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: The 10 belongs to the example. These two judged 20 slips each time, and n holds that number already.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      n = 10
      one_wrong, two_wrong = 5, 6
      both_wrong = (one_wrong / n
                    * two_wrong / n)
      one_right = n - one_wrong
      two_right = n - two_wrong
      both_right = (one_right / n
                    * two_right / n)
      luck = both_wrong + both_right
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: Typed numbers cannot fit both rounds. In place of the numbers of the example, take winnie and cuthbert, which change.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      n = 20
      one_wrong, two_wrong = 5, 6
      both_wrong = (one_wrong / n
                    * two_wrong / n)
      one_right = n - one_wrong
      two_right = n - two_wrong
      both_right = (one_right / n
                    * two_right / n)
      luck = both_wrong + both_right
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: Typed numbers cannot fit both rounds. In place of the numbers of the example, take winnie and cuthbert, which change.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      n = 20
      one_wrong, two_wrong = winnie, cuthbert
      both_wrong = (one_wrong / n
                    * two_wrong / n)
      one_right = n - one_wrong
      two_right = n - two_wrong
      both_right = (one_right / n
                    * two_right / n)
      print(both_wrong + both_right)
      luck = 0.5
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: Now put the sum of your two parts into luck, in place of the 0.5.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      n = 20
      one_wrong, two_wrong = winnie, cuthbert
      both_wrong = (one_wrong / n
                    * two_wrong / n)
      print(both_wrong)
      one_right = n - one_wrong
      two_right = n - two_wrong
      both_right = (one_right / n
                    * two_right / n)
      luck = both_wrong + both_right
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: Leave out the print lines of the example. The last line shows all that is wanted.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      both_wrong = (one_wrong / n
                    * two_wrong / n)
      one_right = n - one_wrong
      two_right = n - two_wrong
      both_right = (one_right / n
                    * two_right / n)
      luck = both_wrong + both_right
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: one_wrong is a name from the example, and nothing here gives it a value. In this program, the two are called winnie and cuthbert.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      luck = 0.6
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: Typed numbers cannot fit both rounds. Take the names winnie and cuthbert, which change.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      luck = 5 / n * 6 / n + 15 / n * 14 / n
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: Typed numbers cannot fit both rounds. Take the names winnie and cuthbert, which change.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      luck = 5 / 10 * 6 / 10 + 5 / 10 * 4 / 10
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: The 10 belongs to the example. These two judged 20 slips each time, and n holds that number already.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      w = winnie / n
      c = cuthbert / n
      both_wrong = w * c
      both_right = (1 - w) * (1 - c)
      luck = both_wrong
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: That is the luck of saying wrong together. They can also say right together: take what is left of the 20 slips for each.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      luck = winnie * cuthbert / (n * n)
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: That is the luck of saying wrong together. They can also say right together: take what is left of the 20 slips for each.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      w = winnie / n
      c = cuthbert / n
      both_wrong = w * c
      both_right = (1 - w) * (1 - c)
      luck = both_right
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: That is the luck of saying right together. They can also say wrong together.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      luck = winnie / n + cuthbert / n
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: Both must say wrong for the same slip. So take the share of a share, with *, as in the example.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      w = winnie / n
      c = cuthbert / n
      both_wrong = w * (1 - c)
      both_right = (1 - w) * c
      luck = both_wrong + both_right
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: That is the luck of saying different things. They agree if both say wrong, or if both say right.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      luck = same / n
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: That comes from how often they did agree. For luck you need how often each of them said wrong: winnie and cuthbert.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      luck = agree * agree
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: That comes from how often they did agree. For luck you need how often each of them said wrong: winnie and cuthbert.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      luck = winnie * cuthbert + (n - winnie) * (n - cuthbert)
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: Luck is a share, so it stays below 1. Divide by n once for each reader, so twice.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      luck = (winnie * cuthbert + (n - winnie) * (n - cuthbert)) / n
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: Luck is a share, so it stays below 1. Divide by n once for each reader, so twice.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      luck = winnie * cuthbert / n * n + (n - winnie) * (n - cuthbert) / n * n
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: That divides by n and then takes it times n again. For a share of a share, divide twice.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      w = winnie / n
      c = cuthbert / n
      both_wrong = w * c
      both_right = (1 - w) * (1 - c)
      luck = both_wrong * both_right
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: A slip cannot be called wrong by both and right by both. Those are two ways to agree, so add them.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      w = winnie / n
      c = cuthbert / n
      both_wrong = w * w
      both_right = (1 - c) * (1 - c)
      luck = both_wrong + both_right
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: That takes the same reader twice. Take one number from each of the two.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      luck = (winnie / n * cuthbert / n + n - winnie / n * n - cuthbert / n)
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: The division goes first, before the minus. So n - winnie needs brackets of its own, and n - cuthbert too.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      w = winnie / n
      c = cuthbert / n
      both_wrong = w * c
      both_right = (1 - w) * (1 - c)
      luck = both_wrong + both_right
      kappa = ((agree - luck)
               / (1 - luck))
  print(agree, round(luck, 3),
            round(kappa, 3))
reply: That print stands outside the loop, so it runs only once. Push it in again, under kappa.
reject:
  n = 20
  for winnie, cuthbert, same in (
          (5, 6, 17),
          (10, 11, 17)):
      agree = same / n
      luck = (winnie * cuthbert + (n - winnie) * (n - cuthbert) / (n * n)
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, round(luck, 3),
            round(kappa, 3))
reply: A round bracket is still open. Each ( needs its partner.
expect:
  0.85 0.6 0.625
  0.85 0.5 0.7
```
```python body id=p-one-word error="ZeroDivisionError"
agree, luck = 1.0, 1.0
print((agree - luck)
      / (1 - luck))
```
# quality.workshop
```sql body id=twelve-pairs
WITH pairs(said, truth) AS (
  VALUES (1, 1), (1, 1), (1, 1),
    (1, 1), (1, 0), (1, 0),
    (0, 1), (0, 0), (0, 0),
    (0, 0), (0, 0), (0, 0))
SELECT said, truth, COUNT(*) AS n
FROM pairs
GROUP BY said, truth;
```
```output
said | truth | n
-----+-------+--
0    | 0     | 5
0    | 1     | 1
1    | 0     | 2
1    | 1     | 4
```
```cell sql id=ws6-doubles
task: Show precision and recall of the program in one row, rounded to 2 digits.
code:
  WITH pairs(said, truth) AS (
    VALUES (1, 1), (1, 1), (1, 1),
      (1, 1), (1, 0), (1, 0),
      (0, 1), (0, 0), (0, 0),
      (0, 0), (0, 0), (0, 0))
  SELECT
    ROUND(AVG(said = truth), 2)
  FROM pairs;
key:
  WITH pairs(said, truth) AS (
    VALUES (1, 1), (1, 1), (1, 1),
      (1, 1), (1, 0), (1, 0),
      (0, 1), (0, 0), (0, 0),
      (0, 0), (0, 0), (0, 0))
  SELECT
    ROUND(1.0 * SUM(said AND truth)
      / SUM(said), 2) AS prec,
    ROUND(1.0 * SUM(said AND truth)
      / SUM(truth), 2) AS recall
  FROM pairs;
accept: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(AVG(truth) FILTER (WHERE said), 2), ROUND(AVG(said) FILTER (WHERE truth), 2) FROM pairs;
accept: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT (SELECT ROUND(AVG(truth), 2) FROM pairs WHERE said), (SELECT ROUND(AVG(said), 2) FROM pairs WHERE truth);
needs: Those shares were typed by hand. Let SQL count in the table pairs.
  FROM pairs
reject:
  SELECT 0.67, 0.8;
reply: Those shares were typed by hand. Let SQL count in the table pairs.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(truth), 2) AS prec, ROUND(1.0 * SUM(said AND truth) / SUM(said), 2) AS recall FROM pairs;
reply: Precision first: of the pairs it named, how many were real?
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(SUM(said AND truth) / SUM(said), 2) AS prec, ROUND(SUM(said AND truth) / SUM(truth), 2) AS recall FROM pairs;
reply: Whole number by whole number gives a whole number. Put 1.0 * in front.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT 1.0 * SUM(said AND truth) / SUM(said), 1.0 * SUM(said AND truth) / SUM(truth) FROM pairs;
reply: The task wants 2 digits. Put ROUND around each share.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / COUNT(*), 2) AS prec, ROUND(1.0 * SUM(said AND truth) / COUNT(*), 2) AS recall FROM pairs;
reply: That divides by all 12 pairs. Precision is out of the named ones, and recall out of the real ones.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / COUNT(said), 2) AS prec, ROUND(1.0 * SUM(said AND truth) / COUNT(truth), 2) AS recall FROM pairs;
reply: That divides by all 12 pairs. Precision is out of the named ones, and recall out of the real ones.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said = truth) / SUM(said), 2) AS prec, ROUND(1.0 * SUM(said = truth) / SUM(truth), 2) AS recall FROM pairs;
reply: The = also counts the pairs that both left alone. On top belong the pairs that both named.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(said), 1) AS prec, ROUND(1.0 * SUM(said AND truth) / SUM(truth), 1) AS recall FROM pairs;
reply: The task wants 2 digits, so ROUND gets a 2.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(said), 2) FROM pairs;
reply: The recall is missing. Put it behind the precision, in the same row.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(truth), 2) FROM pairs;
reply: The precision is missing. Put it in front of the recall, in the same row.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(SUM(said AND truth), 2) / SUM(said) AS prec, ROUND(SUM(said AND truth), 2) / SUM(truth) AS recall FROM pairs;
reply: ROUND closes too early, and rounds only the top. Put its bracket and the 2 behind the whole fraction.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth), 2) / SUM(said) AS prec, ROUND(1.0 * SUM(said AND truth) / SUM(truth), 2) AS recall FROM pairs;
reply: ROUND closes too early, and rounds only the top. Put its bracket and the 2 behind the whole fraction.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(SUM(said AND truth) / SUM(said) * 1.0, 2) AS prec, ROUND(1.0 * SUM(said AND truth) / SUM(truth), 2) AS recall FROM pairs;
reply: The 1.0 comes too late: the division has dropped the rest already. Put it in front of the / sign.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(AVG(truth), 2), ROUND(AVG(said), 2) FROM pairs WHERE said;
reply: WHERE leaves the same pairs for both numbers. Precision and recall need different ones.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(AVG(truth), 2), ROUND(AVG(said), 2) FROM pairs;
reply: Each AVG takes all 12 pairs now. Precision is out of the named ones, and recall out of the real ones.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(said)) AS prec, ROUND(1.0 * SUM(said AND truth) / SUM(truth)) AS recall FROM pairs;
reply: ROUND without a 2 gives whole numbers. Tell it how many digits.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(100.0 * SUM(said AND truth) / SUM(said), 2) AS prec, ROUND(100.0 * SUM(said AND truth) / SUM(truth), 2) AS recall FROM pairs;
reply: Leave out the 100. This book writes shares, such as 0.85.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(said), 2) FROM pairs UNION ALL SELECT ROUND(1.0 * SUM(said AND truth) / SUM(truth), 2) FROM pairs;
reply: One row with two columns: put both behind one SELECT, with a comma between them.
expect:
  0.67 | 0.8
```
```cell python id=ws6-never-flags
task: Finish measures. It returns precision and recall, rounded to 2 digits. If one has nothing to divide by, it is None, not 0.
code:
  def measures(caught, alarms,
               missed):
      precision = caught / (
          caught + alarms)
      recall = caught / (
          caught + missed)
      return (round(precision, 2),
              round(recall, 2))

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
key:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
accept:
  def share(part, whole):
      if whole == 0:
          return None
      return round(part / whole, 2)

  def measures(caught, alarms,
               missed):
      return (share(caught, caught + alarms),
              share(caught, caught + missed))

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
accept:
  def measures(caught, alarms,
               missed):
      try:
          precision = round(caught / (caught + alarms), 2)
      except ZeroDivisionError:
          precision = None
      try:
          recall = round(caught / (caught + missed), 2)
      except ZeroDivisionError:
          recall = None
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
accept:
  def measures(caught, alarms,
               missed):
      precision = None if caught + alarms == 0 else round(caught / (caught + alarms), 2)
      recall = None if caught + missed == 0 else round(caught / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
needs: Those lines were typed by hand. Leave the five calls as they are, and mend the function.
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
reject:
  print((0.67, 0.5))
  print((1.0, 1.0))
  print((None, 0.0))
  print((0.0, None))
  print((None, None))
reply: Those lines were typed by hand. Leave the five calls as they are, and mend the function.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = 0
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: 0 out of something is bad news. Here there was nothing to divide by, so nobody can say.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught:
          precision = round(caught
              / (caught + alarms), 2)
      if caught:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: 0 of 16 is a true 0, and no gap. Test the whole sum that you divide by.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: With 1 caught and no false alarm, precision is 1.0. Test the whole sum that you divide by.
reject:
  def measures(caught, alarms,
               missed):
      try:
          precision = round(caught / (caught + alarms), 2)
          recall = round(caught / (caught + missed), 2)
      except ZeroDivisionError:
          return None, None
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: One gap wipes out both numbers here. With no flag at all, there may still be a recall. Ask for each alone.
reject:
  def measures(caught, alarms,
               missed):
      try:
          precision = round(caught / (caught + alarms), 2)
          recall = round(caught / (caught + missed), 2)
      except ZeroDivisionError:
          return None
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Hand back two values each time. One of the two may be None while the other is a number.
reject:
  def measures(caught, alarms,
               missed):
      if caught + alarms == 0 or caught + missed == 0:
          return None, None
      return (round(caught / (caught + alarms), 2),
              round(caught / (caught + missed), 2))

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: One gap wipes out both numbers here. With no flag at all, there may still be a recall. Ask for each alone.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = 'None'
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: In quote marks, None is a word of four letters. Take the marks away, and it means: no value.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms:
          precision = caught / (caught + alarms)
      if caught + missed:
          recall = caught / (caught + missed)
      return round(precision, 2), round(recall, 2)

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: round needs a number, and it stops at None. So round only where you have divided.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms:
          precision = caught / (caught + alarms)
      if caught + missed:
          recall = caught / (caught + missed)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Nothing is rounded here yet. Round each share to 2 digits, where you divide.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return recall, precision

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Precision comes first, then recall.
reject:
  def measures(caught, alarms,
               missed):
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: After a no, one of the names has no value yet. Give both of them None before you ask.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      print(precision, recall)

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: The function shows its numbers, but it hands nothing back. Use return.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + alarms:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Both questions look at the alarms. Recall is divided by caught and missed together.
reject:
  def measures(caught, alarms,
               missed):
      precision = None
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: If its if says no, recall has no value yet. Give it None at the start as well.
reject:
  def measures(caught, alarms,
               missed):
      precision = caught / (caught + alarms)
      recall = caught / (caught + missed)
      if precision == 0:
          precision = None
      if recall == 0:
          recall = None
      return (precision, recall)

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Both divisions still run each time, also when there is nothing to divide by. Put each inside an if.
reject:
  def measures(caught, alarms,
               missed):
      precision = caught / (caught + alarms)
      recall = caught / (caught + missed)
      if caught + alarms == 0:
          precision = None
      else:
          precision = round(precision, 2)
      if caught + missed == 0:
          recall = None
      else:
          recall = round(recall, 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Both divisions still run each time, also when there is nothing to divide by. Put each inside an if.
reject:
  def measures(caught, alarms,
               missed):
      precision = caught / (caught + alarms)
      recall = caught / (caught + missed)
      if caught + alarms == 0:
          precision = None
      if caught + missed == 0:
          recall = None
      return round(precision, 2), round(recall, 2)

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Both divisions still run each time, also when there is nothing to divide by. Put each inside an if.
reject:
  def measures(caught, alarms,
               missed):
      if caught + alarms == 0:
          precision = None
      if caught + missed == 0:
          recall = None
      precision = caught / (caught + alarms)
      recall = caught / (caught + missed)
      return round(precision, 2), round(recall, 2)

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Both divisions still run each time, also when there is nothing to divide by. Put each inside an if.
reject:
  def measures(caught, alarms,
               missed):
      if caught + alarms:
          precision = round(caught / (caught + alarms), 2)
      else:
          precision = None
      recall = round(caught / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Recall is still divided each time, also when caught and missed are both 0. Give it an if of its own.
reject:
  def measures(caught, alarms,
               missed):
      precision = None
      if caught + alarms:
          precision = round(caught / (caught + alarms), 2)
      recall = caught / (
          caught + missed)
      return precision, round(recall, 2)

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Recall is still divided each time, also when caught and missed are both 0. Give it an if of its own.
reject:
  def measures(caught, alarms,
               missed):
      precision = round(caught / (caught + alarms), 2)
      recall = None
      if caught + missed:
          recall = round(caught / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Precision is still divided each time, also when caught and alarms are both 0. Give it an if of its own.
reject:
  def measures(caught, alarms,
               missed):
      precision = None
      if caught + alarms:
          precision = round(caught / (caught + alarms), 2)
      return (precision,
              round(caught / (caught + missed), 2))

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Recall is still divided each time, also when caught and missed are both 0. Give it an if of its own.
reject:
  def measures(caught, alarms,
               missed):
      recall = None
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: If its if says no, precision has no value yet. Give it None at the start as well.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Hand back both numbers, with a comma between them.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms:
          precision = round(caught
              / caught + alarms, 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: The division goes first, and takes only its neighbours. Put brackets around the two numbers that you add.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms == 0:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: That if is the wrong way round. It divides only when there is nothing to divide by.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms and caught + missed:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: One gap wipes out both numbers here. With no flag at all, there may still be a recall. Ask for each alone.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms or caught + missed:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: With or, a single sum above 0 is enough, and then both divisions run. Give each number an if of its own.
reject:
  def measures(caught, alarms,
               missed):
      if caught + alarms == 0:
          return None, round(caught / (caught + missed), 2)
      if caught + missed == 0:
          return round(caught / (caught + alarms), 2), None
      return (round(caught / (caught + alarms), 2),
              round(caught / (caught + missed), 2))

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: That return divides for the other number, and nobody has asked about its sum. Give each number an if of its own.
reject:
  def measures(caught, alarms,
               missed):
      p = r = None
      if caught + alarms:
          p = round(caught / (caught + alarms), 2)
      r = round(caught / (caught + missed), 2)
      return p, r

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: A division still runs each time, also when there is nothing to divide by. Put it inside an if.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms:
          precision = f'{caught / (caught + alarms):.2f}'
      if caught + missed:
          recall = f'{caught / (caught + missed):.2f}'
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: That makes a text out of the number. The task wants numbers, so take round, with a 2.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return [precision, recall]

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Hand the two back with a comma between them, and without square brackets.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 1)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: The task wants 2 digits.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms = 0:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: One = gives a name a value. To compare two values, write two of them: ==
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed, 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Count the round brackets of each division. One ( has no partner, or it closes in the wrong place.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: A line with if ends in a colon.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = none
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: None begins with a capital letter.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      elif caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: elif asks only after a no. Each number needs an if of its own.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = 1
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Ask once for each number: is there anything to divide by? If not, it is None.
reject:
  def measures(caught, alarms,
               missed):
      precision = recall = None
      if caught + alarms:
          precision = round(caught
              / (caught + alarms), 2)
      if caught + missed > 1:
          recall = round(caught
              / (caught + missed), 2)
      return precision, recall

  print(measures(8, 4, 8))
  print(measures(1, 0, 0))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
  print(measures(0, 0, 0))
reply: Ask once for each number: is there anything to divide by? If not, it is None.
expect:
  (0.67, 0.5)
  (1.0, 1.0)
  (None, 0.0)
  (0.0, None)
  (None, None)
```
```cell python id=ws6-quiet-pile
task: Of 50 flagged rows, 41 were bad. Of 100 without a flag, 2 were bad: a share of 0.02, range 0.0055 to 0.07. For each of the three, print the share, the count of bad rows among all 5000, and the recall.
code:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 41 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = 2
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
key:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 41 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = quiet * share
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
accept:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 41 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = 4800 * share
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
accept:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 41 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = round(quiet * share)
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
needs: Those lines were typed by hand. Leave the loop as it is, and mend the line of bad_quiet.
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
reject:
  print(0.02, 260, 0.63)
  print(0.0055, 190, 0.86)
  print(0.07, 500, 0.33)
reply: Those lines were typed by hand. Leave the loop as it is, and mend the line of bad_quiet.
reject:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 41 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = 100 * share
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
reply: That is the sample of 100 again. The quiet pile has 4800 rows.
reject:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 41 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = 5000 * share
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
reply: 200 of the 5000 have a flag, so 4800 are left.
reject:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 41 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = flagged * share
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
reply: That is the pile with the flags. This share was found in the other pile.
reject:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 41 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = share
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
reply: You need a number of rows: a share, and the size of the pile it was found in.
reject:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 41 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = quiet * 2 / 100
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
reply: That share is the same in each round. Take the name share, which changes.
reject:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 41 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = quiet / share
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
reply: A share of a pile is smaller than the pile. So take it times the share.
reject:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 41 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = quiet
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
reply: You need a number of rows: a share, and the size of the pile it was found in.
reject:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 41 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = 2 * share
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
reply: You need a number of rows: a share, and the size of the pile it was found in.
reject:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 41 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = quiet - share
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
reply: Only bad_quiet needs a change. How many rows are in the quiet pile, and what share of them is bad?
reject:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 41 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = quiet share
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
reply: Python does not take two names side by side. Put the sign for times between them.
expect:
  0.02 260 0.63
  0.0055 190 0.86
  0.07 500 0.33
```
```cell python id=ws6-one-label
task: Each line of the list is one pair of readers: both said bad, only the first, only the second, both said fine. For each pair, print agreement and kappa, rounded to 2 digits.
code:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      print(round(agree, 2))
key:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = ((agree - luck)
               / (1 - luck))
      print(round(agree, 2),
            round(kappa, 2))
accept:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a, b = both + first, both + second
      luck = (a * b + (n - a) * (n - b)) / (n * n)
      kappa = (agree - luck) / (1 - luck)
      print(round(agree, 2), round(kappa, 2))
accept:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      luck = (both + first) / n * (both + second) / n + (fine + second) / n * (fine + first) / n
      kappa = (agree - luck) / (1 - luck)
      print(round(agree, 2), round(kappa, 2))
accept:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = (both + first) / n
      b = (both + second) / n
      luck = a * b + (1 - a) * (1 - b)
      kappa = (agree - luck) / (1 - luck)
      print(round(agree, 2), round(kappa, 2))
needs: Those lines were typed by hand. Leave the loop with its counts as it was.
  (2, 4, 6, 88), (45, 5, 5, 45)
reject:
  print(0.9, 0.23)
  print(0.9, 0.8)
reply: Those lines were typed by hand. Leave the loop with its counts as it was.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = first
      b = second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = ((agree - luck)
               / (1 - luck))
      print(round(agree, 2),
            round(kappa, 2))
reply: In the first pair, the first reader said bad 6 times, not 4. Count both for each reader.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = ((agree - luck)
               / (1 - luck))
      print(round(agree, 2),
            round(kappa, 2))
reply: In the first pair, the first reader said bad 6 times, not 4. Count both for each reader.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = ((agree - luck)
               / (1 - luck))
      print(round(agree, 2),
            round(kappa, 2))
reply: both holds only the rows that the two named together. Add those that each named alone.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n + b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = ((agree - luck)
               / (1 - luck))
      print(round(agree, 2),
            round(kappa, 2))
reply: Both must say bad for the same row. So take the share of a share, with *.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      luck = agree
      kappa = (agree - luck) / (1 - luck)
      print(round(agree, 2), round(kappa, 2))
reply: That is how often they do agree. Luck is the share they would agree on by chance alone.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad
      kappa = ((agree - luck)
               / (1 - luck))
      print(round(agree, 2),
            round(kappa, 2))
reply: That is the luck of saying bad together. They can also say fine together, so add that part.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_fine
      kappa = ((agree - luck)
               / (1 - luck))
      print(round(agree, 2),
            round(kappa, 2))
reply: That is the luck of saying fine together. They can also say bad together, so add that part.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      luck = (both + first) / n * (both + second) / n
      kappa = (agree - luck) / (1 - luck)
      print(round(agree, 2), round(kappa, 2))
reply: That is the luck of saying bad together. They can also say fine together, so add that part.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      luck = (fine + second) / n * (fine + first) / n
      kappa = (agree - luck) / (1 - luck)
      print(round(agree, 2), round(kappa, 2))
reply: That is the luck of saying fine together. They can also say bad together, so add that part.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = 0.5
      kappa = ((agree - luck)
               / (1 - luck))
      print(round(agree, 2),
            round(kappa, 2))
reply: A typed number is the same for both pairs of readers. Work it out from their own counts.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      kappa = 0.23
      print(round(agree, 2), kappa)
reply: A typed number is the same for both pairs of readers. Work it out from their own counts.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      luck = 6 / n * 8 / n + 94 / n * 92 / n
      kappa = (agree - luck) / (1 - luck)
      print(round(agree, 2), round(kappa, 2))
reply: Those numbers fit the first pair only. Take the names both, first, second and fine, which change.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = agree - luck / (1 - luck)
      print(round(agree, 2),
            round(kappa, 2))
reply: The division goes first, and takes only its neighbours. Put brackets around agree - luck, and around 1 - luck.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = agree - luck / 1 - luck
      print(round(agree, 2),
            round(kappa, 2))
reply: The division goes first, and takes only its neighbours. Put brackets around agree - luck, and around 1 - luck.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = (agree - luck) / 1 - luck
      print(round(agree, 2),
            round(kappa, 2))
reply: The division goes first here, and takes only the 1. Put brackets around 1 - luck.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = agree - luck
      print(round(agree, 2),
            round(kappa, 2))
reply: That is how far they are above luck. Now divide it by the most that is possible, 1 - luck.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = ((agree - luck)
               / (1 - luck))
      print(round(kappa, 2),
            round(agree, 2))
reply: Agreement comes first, then kappa.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = ((agree - luck)
               / (1 - luck))
      print(agree, kappa)
reply: The task wants both numbers rounded to 2 digits.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = ((agree - luck)
               / (1 - luck))
      print(round(agree, 2),
            round(kappa, 3))
reply: The task wants both numbers rounded to 2 digits.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = ((agree - luck)
               / (1 - luck))
      print(round(kappa, 2))
reply: The agreement is missing. Print it in front of kappa.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = ((agree - luck)
               / (1 - luck))
      print(round(agree, 2), round(luck, 2), round(kappa, 2))
reply: Nobody asked for luck. Print agreement and kappa.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = ((agree - luck)
               / (1 - luck))
      print('agree', round(agree, 2), 'kappa', round(kappa, 2))
reply: Print the two numbers only, without words.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both / n * fine / n
      kappa = ((agree - luck)
               / (1 - luck))
      print(round(agree, 2),
            round(kappa, 2))
reply: Those are the rows they did agree on. For luck, count how often each said bad.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = ((agree - luck)
               / (1 - luck))
      print(round(agree, 2))
      print(round(kappa, 2))
reply: Put both numbers into one print, with a comma between them.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = ((agree - luck)
               / (1 - luck))
  print(round(agree, 2),
            round(kappa, 2))
reply: That print stands outside the loop, so it runs only once. Push it in again.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a * b / n
      both_fine = (n - a) * (n - b) / n
      luck = both_bad + both_fine
      kappa = ((agree - luck)
               / (1 - luck))
      print(round(agree, 2),
            round(kappa, 2))
reply: Luck is a share, so it stays below 1. Divide by n once for each reader, so twice.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      luck = (a * b + (n - a) * (n - b)) / n
      kappa = (agree - luck) / (1 - luck)
      print(round(agree, 2), round(kappa, 2))
reply: Luck is a share, so it stays below 1. Divide by n once for each reader, so twice.
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      a = both + first
      b = both + second
      both_bad = a / n * b / n
      both_fine = ((n - a) / n
                   * (n - b) / n)
      luck = both_bad + both_fine
      kappa = ((agree - luck)
               / (1 - luck)
      print(round(agree, 2),
            round(kappa, 2))
reply: A round bracket is still open. Each ( needs its partner.
expect:
  0.9 0.23
  0.9 0.8
```
