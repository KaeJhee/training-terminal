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
made: SELECT 'caught', 3 UNION SELECT 'false alarm', 1 UNION SELECT 'missed', 2 UNION SELECT 'left alone', 14;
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
Snowflake, for the expert (F2): COUNT_IF(test) counts the rows for which a test holds; SUM(a = b) is what SQLite does here. Read in the documentation, not run: functions/count_if. FACTS.md 7.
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
task: Compare our check with a lazy one that never flags anything. Show the accuracy of both in one row, ours first.
code:
  SELECT
    AVG(flagged = wrong) AS ours,
    AVG(wrong) AS lazy
  FROM audit;
key:
  SELECT
    AVG(flagged = wrong) AS ours,
    AVG(wrong = 0) AS lazy
  FROM audit;
accept: SELECT AVG(flagged = wrong) AS ours, AVG(NOT wrong) AS lazy FROM audit;
accept: SELECT AVG(flagged = wrong) AS ours, 1 - AVG(wrong) AS lazy FROM audit;
accept: SELECT AVG(flagged = wrong) AS ours, SUM(wrong = 0) * 1.0 / COUNT(*) AS lazy FROM audit;
accept: SELECT AVG(flagged = wrong) AS ours, AVG(CASE WHEN wrong THEN 0 ELSE 1 END) AS lazy FROM audit;
accept: SELECT AVG(flagged = wrong) AS ours, AVG(0 = wrong) AS lazy FROM audit;
needs: That was worked out by hand. Let SQL read the table audit.
  FROM audit
made: SELECT 0.85, 0.75;
reject: SELECT AVG(flagged = wrong) AS ours, AVG(wrong) AS lazy FROM audit;
reply: That is the share of wrong slips. The lazy check is right about all the others.
reject: SELECT AVG(flagged = wrong) AS ours, AVG(flagged = 0) AS lazy FROM audit;
reply: That says how often our check stayed quiet. Compare with the paper, in the column wrong.
reject: SELECT AVG(flagged = wrong) AS ours, AVG(flagged = 0 AND wrong = 0) AS lazy FROM audit;
reply: The lazy check does not know our flags, so leave flagged out of its column.
reject: SELECT AVG(flagged = wrong) AS ours, SUM(wrong = 0) AS lazy FROM audit;
reply: So many slips does the lazy check get right. The task wants the share.
reject: SELECT AVG(flagged = wrong) AS ours, COUNT(wrong = 0) AS lazy FROM audit;
reply: COUNT counts a 0 as well as a 1, so it finds 20 slips. AVG gives the share of the ones.
reject: SELECT AVG(flagged = wrong) AS ours, SUM(wrong = 0) / COUNT(*) AS lazy FROM audit;
reply: A whole number divided by a whole number drops the rest. AVG does not.
reject: SELECT AVG(flagged = wrong) AS ours, AVG(0) AS lazy FROM audit;
reply: That is the average of what the lazy check says. Compare its 0 with the paper, slip by slip.
reject: SELECT AVG(flagged = wrong) AS ours, AVG(wrong) = 0 AS lazy FROM audit;
reply: That compares the whole average, once. Put the = into the brackets, so that each slip is asked.
reject: SELECT AVG(flagged = wrong) AS ours, AVG(father = 0) AS lazy FROM audit;
reply: father is what Cuthbert said. The paper stands in the column wrong.
reject: SELECT AVG(flagged = wrong) AS ours, AVG(wrong = 0) AS lazy FROM audit WHERE wrong = 0;
reply: WHERE throws slips away. Both shares are out of all 20.
reject: SELECT AVG(flagged = wrong) FROM audit; SELECT AVG(wrong = 0) FROM audit;
reply: One row with two columns: put both behind one SELECT, with a comma between them.
reject: SELECT AVG(wrong = 0) AS lazy, AVG(flagged = wrong) AS ours FROM audit;
reply: Our own check comes first, then the lazy one.
reject: SELECT AVG(flagged = wrong) * 100, AVG(wrong = 0) * 100 FROM audit;
reply: Leave out the 100. The page shows shares, such as 0.85.
reject: SELECT AVG(flagged = wrong) AS ours FROM audit;
reply: Two shares in one row: ours, then the lazy one. The lazy check says 0 each time. How often does the paper say 0 too?
reject: SELECT AVG(flagged = wrong) AS ours, AVG(lazy = wrong) AS lazy FROM audit;
reply: No column holds the answers of the lazy check. It says 0 for each slip, so write the 0 yourself.
expect:
  0.85 | 0.75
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
task: Work out precision and recall of the check, in one row.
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
accept: SELECT (SELECT AVG(wrong) FROM audit WHERE flagged), (SELECT AVG(flagged) FROM audit WHERE wrong);
accept: SELECT AVG(wrong) FILTER (WHERE flagged), AVG(flagged) FILTER (WHERE wrong) FROM audit;
accept: SELECT SUM(flagged AND wrong) * 1.0 / COUNT(*) FILTER (WHERE flagged) AS prec, SUM(flagged AND wrong) * 1.0 / COUNT(*) FILTER (WHERE wrong) AS recall FROM audit;
needs: That was worked out by hand. Let SQL read the table audit.
  FROM audit
made: SELECT 0.75, 0.6;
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
reply: Precision first, then recall. On top stand the caught slips both times. What stands below?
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
made:
  print(1, 55)
  print(2, 65)
  print(3, 90)
  print(4, 150)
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
task: This takes the five newest slips of each pile. Let chance choose instead. For each pile: sort it, set the seed to 7, draw five, and print them sorted.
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

  def draw(pile):
      return pile[:5]

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed(7)
      drawn = random.sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed(7)
      return sorted(random.sample(sorted(pile), 5))

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      pile.sort()
      random.seed(7)
      drawn = random.sample(pile, 5)
      drawn.sort()
      return drawn

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      chance = random.Random(7)
      return sorted(chance.sample(sorted(pile), 5))

  print(draw(web))
  print(draw(phone))
needs: Those ids were typed by hand. Leave the last two lines as they are, and let draw choose the slips.
  print(draw(web))
  print(draw(phone))
made:
  print(['W106', 'W119', 'W141', 'W150', 'W183'])
  print(['P100', 'P102', 'P105', 'P106', 'P109'])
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

  def draw(pile):
      random.seed(7)
      drawn = random.sample(
          pile, 5)
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      return sorted(pile)[:5]

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed(7)
      drawn = random.sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web + phone))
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

  def draw(pile):
      drawn = random.sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
reply: You set the seed once, for both piles. Set it inside draw, so that each pile can be drawn again alone.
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

  def draw(pile):
      drawn = random.sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed(7)
      drawn = random.sample(
          sorted(pile), 5)
      return drawn

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed(7)
      drawn = random.choices(
          sorted(pile), k=5)
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      drawn = random.sample(
          sorted(pile), 5)
      random.seed(7)
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed = 7
      drawn = random.sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
reply: With = you put a number where the tool was. Write seed(7). Then load this page again, because Python has lost the tool.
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

  def draw(pile):
      random.seed(5)
      drawn = random.sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
reply: Another seed draws other slips. The task asks for 7, so that everybody gets the same.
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

  def draw(pile):
      random.seed(7)
      drawn = random.sample(
          pile.sort(), 5)
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed(7)
      drawn = random.sample(
          sorted(pile), 5)
      return drawn.sort()

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed(7)
      drawn = random.sample(
          sorted(web), 5)
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed(7)
      drawn = random.sample(
          sorted(pile, reverse=True), 5)
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed(7)
      drawn = random.choice(
          sorted(pile))
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed(7)
      drawn = sample(
          sorted(pile), 5)
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed(7)
      drawn = random.sample(
          sorted(pile), 5)
      sorted(drawn)

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed(7)
      drawn = random.sample(
          sorted(pile[:5]), 5)
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed(7)
      random.shuffle(pile)
      return sorted(pile[:5])

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed(7)
      drawn = random.sample(
          sorted(pile), 5
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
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

  def draw(pile):
      random.seed(7)
      drawn = random.sample(
          sorted(pile) 5)
      return sorted(drawn)

  print(draw(web))
  print(draw(phone))
reply: Put a comma between the pile and the 5.
expect:
  ['W106', 'W119', 'W141', 'W150', 'W183']
  ['P100', 'P102', 'P105', 'P106', 'P109']
```
```cell python id=weigh-the-piles
task: 900 slips came by web and 100 by phone. Winnie checked 50 of each, and 2 of the web slips and 15 of the phone slips were wrong. Estimate the share of wrong slips among all 1000.
code:
  web_wrong, phone_wrong = 2, 15
  share = (web_wrong
           + phone_wrong) / 100
  print(round(share, 3))
key:
  web_wrong, phone_wrong = 2, 15
  web = 900 * web_wrong / 50
  phone = 100 * phone_wrong / 50
  share = (web + phone) / 1000
  print(round(share, 3))
accept:
  web_wrong, phone_wrong = 2, 15
  share = (18 * web_wrong + 2 * phone_wrong) / 1000
  print(round(share, 3))
accept:
  web_wrong, phone_wrong = 2, 15
  share = 0.9 * web_wrong / 50 + 0.1 * phone_wrong / 50
  print(round(share, 3))
needs: That was worked out by hand. Start from the two counts, and let Python do the sum.
  web_wrong, phone_wrong = 2, 15
made:
  print(0.066)
reject:
  web_wrong, phone_wrong = 2, 15
  share = (web_wrong / 50 + phone_wrong / 50) / 2
  print(round(share, 3))
reply: That gives both piles the same weight. Nine slips in ten came by web.
reject:
  web_wrong, phone_wrong = 2, 15
  web = 100 * web_wrong / 50
  phone = 900 * phone_wrong / 50
  share = (web + phone) / 1000
  print(round(share, 3))
reply: The two weights have changed places. The web pile is the big one.
reject:
  web_wrong, phone_wrong = 2, 15
  web = 900 * web_wrong / 50
  phone = 100 * phone_wrong / 50
  share = (web + phone)
  print(round(share, 3))
reply: web and phone hold the wrong slips of each pile. For a share, divide their sum by all 1000.
reject:
  web_wrong, phone_wrong = 2, 15
  web = 900 * web_wrong / 50
  phone = 100 * phone_wrong / 50
  share = web + phone / 1000
  print(round(share, 3))
reply: The division takes only its neighbour, the phone pile. Put brackets around the sum.
reject:
  web_wrong, phone_wrong = 2, 15
  web = 900 * web_wrong
  phone = 100 * phone_wrong
  share = (web + phone) / 1000
  print(round(share, 3))
reply: The 2 is out of 50 slips. First ask what that makes in a pile of 900.
reject:
  web_wrong, phone_wrong = 2, 15
  web = 900 * web_wrong / 50
  phone = 100 * phone_wrong / 50
  share = (web + phone) / 100
  print(round(share, 3))
reply: web and phone hold the wrong slips of each pile. For a share, divide their sum by all 1000.
reject:
  web_wrong, phone_wrong = 2, 15
  web = web_wrong / 900
  phone = phone_wrong / 100
  share = (web + phone)
  print(round(share, 3))
reply: Winnie looked at 50 slips of each pile, not at the whole pile. So the 2 is out of 50.
reject:
  web_wrong, phone_wrong = 2, 15
  share = (web_wrong + phone_wrong) / 1000
  print(round(share, 3))
reply: Nobody has looked at 1000 slips. The 2 and the 15 come from 50 each, so they stand for more than themselves.
reject:
  web_wrong, phone_wrong = 2, 15
  share = 0.9 * web_wrong + 0.1 * phone_wrong
  print(round(share, 3))
reply: The weights are there. But the 2 and the 15 are counts, and you need shares: out of how many?
reject:
  web_wrong, phone_wrong = 2, 15
  web = 900 * web_wrong / 50
  phone = 100 * phone_wrong / 50
  share = (web + phone / 1000
  print(round(share, 3))
reply: A round bracket is still open. Each ( needs its partner.
expect:
  0.066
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

  print(wilson(k=3, n=5))
needs: That range was typed by hand. Let the function work it out.
  def wilson(k, n, z=1.96):
made:
  print((0.23, 0.88))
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
task: Winnie called 5 of the 20 slips wrong, and Cuthbert 6. They agree on 17. Replace the 0.5: work out luck, the share they would agree on by chance alone. The last line prints the agreement, luck and kappa.
code:
  n = 20
  agree = (4 + 13) / n
  luck = 0.5
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
key:
  n = 20
  agree = (4 + 13) / n
  both_wrong = 5 / n * 6 / n
  both_right = 15 / n * 14 / n
  luck = both_wrong + both_right
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
accept:
  n = 20
  agree = (4 + 13) / n
  luck = (5 * 6 + 15 * 14) / (n * n)
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
accept:
  n = 20
  agree = (4 + 13) / n
  winnie, cuthbert = 5 / n, 6 / n
  luck = (winnie * cuthbert
          + (1 - winnie) * (1 - cuthbert))
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
needs: Leave the lines for agree and kappa as they are. The task is about the 0.5.
  kappa = ((agree - luck) / (1 - luck))
made:
  print(0.85, 0.6, 0.625)
reject:
  n = 20
  agree = (4 + 13) / n
  both_wrong = 5 / n * 6 / n
  both_right = 15 / n * 14 / n
  luck = both_wrong
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reply: That is the luck of saying wrong together. They can also say right together: 15 of 20, and 14 of 20.
reject:
  n = 20
  agree = (4 + 13) / n
  luck = (5 * 6) / (n * n)
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reply: That is the luck of saying wrong together. They can also say right together: 15 of 20, and 14 of 20.
reject:
  n = 20
  agree = (4 + 13) / n
  both_wrong = 5 / n * 6 / n
  both_right = 15 / n * 14 / n
  luck = both_right
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reply: That is the luck of saying right together. They can also say wrong together.
reject:
  n = 20
  agree = (4 + 13) / n
  luck = 5 / n + 6 / n
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reply: Both must say wrong for the same slip. So take the share of a share, with *, as in the example.
reject:
  n = 20
  agree = (4 + 13) / n
  both_wrong = 5 / n * 14 / n
  both_right = 15 / n * 6 / n
  luck = both_wrong + both_right
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reply: That is the luck of saying different things. They agree if both say wrong, or if both say right.
reject:
  n = 20
  agree = (4 + 13) / n
  luck = 4 / n * 13 / n
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reply: 4 and 13 are what they did agree on. For luck you need how often each of them said wrong: 5 and 6.
reject:
  n = 20
  agree = (4 + 13) / n
  luck = 4 / n + 13 / n
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reply: 4 and 13 are what they did agree on. For luck you need how often each of them said wrong: 5 and 6.
reject:
  n = 20
  agree = (4 + 13) / n
  luck = 5 * 6 + 15 * 14
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reply: Luck is a share, so it stays below 1. Divide by n once for each reader, so twice.
reject:
  n = 20
  agree = (4 + 13) / n
  luck = (5 * 6 + 15 * 14) / n
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reply: Luck is a share, so it stays below 1. Divide by n once for each reader, so twice.
reject:
  n = 20
  agree = (4 + 13) / n
  luck = 5 * 6 / n * n + 15 * 14 / n * n
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reply: That divides by n and then takes it times n again. For a share of a share, divide twice.
reject:
  n = 20
  agree = (4 + 13) / n
  both_wrong = 5 / n * 6 / n
  both_right = 15 / n * 14 / n
  luck = both_wrong * both_right
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reply: A slip cannot be called wrong by both and right by both. Those are two ways to agree, so add them.
reject:
  n = 20
  agree = (4 + 13) / n
  both_wrong = 5 / n * 5 / n
  both_right = 15 / n * 15 / n
  luck = both_wrong + both_right
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reply: That is Winnie beside Winnie. Take one number from each reader.
reject:
  n = 20
  agree = (4 + 13) / n
  both_wrong = 4 / n * 5 / n
  both_right = 6 / n * 5 / n
  luck = both_wrong + both_right
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reply: Those are the numbers of the example. Here Winnie has 5 of 20, and Cuthbert 6.
reject:
  n = 20
  agree = (4 + 13) / n
  luck = (5 * 6 + 15 * 14 / (n * n)
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reply: Count the round brackets in the line of luck. One of them has no partner.
expect:
  0.85 0.6 0.625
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
made: SELECT 0.67, 0.8;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(truth), 2) AS prec, ROUND(1.0 * SUM(said AND truth) / SUM(said), 2) AS recall FROM pairs;
reply: Precision first: of the pairs it named, how many were real?
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(SUM(said AND truth) / SUM(said), 2) AS prec, ROUND(SUM(said AND truth) / SUM(truth), 2) AS recall FROM pairs;
reply: Whole number by whole number gives a whole number. Put 1.0 * in front.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT 1.0 * SUM(said AND truth) / SUM(said), 1.0 * SUM(said AND truth) / SUM(truth) FROM pairs;
reply: The task wants 2 digits. Put ROUND around each share.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / COUNT(*), 2) AS prec, ROUND(1.0 * SUM(said AND truth) / COUNT(*), 2) AS recall FROM pairs;
reply: That divides by all 12 pairs. Precision is out of the named ones only.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / COUNT(said), 2) AS prec, ROUND(1.0 * SUM(said AND truth) / COUNT(truth), 2) AS recall FROM pairs;
reply: That divides by all 12 pairs. Precision is out of the named ones only.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said = truth) / SUM(said), 2) AS prec, ROUND(1.0 * SUM(said = truth) / SUM(truth), 2) AS recall FROM pairs;
reply: The = also counts the pairs that both left alone. On top belong the pairs that both named.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(said), 1) AS prec, ROUND(1.0 * SUM(said AND truth) / SUM(truth), 1) AS recall FROM pairs;
reply: The task wants 2 digits, so ROUND gets a 2.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(said), 2) FROM pairs;
reply: Precision is out of the pairs that the program named, and recall out of the real ones.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(AVG(truth), 2), ROUND(AVG(said), 2) FROM pairs WHERE said;
reply: WHERE leaves the same pairs for both numbers. Precision and recall need different ones.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(AVG(truth), 2), ROUND(AVG(said), 2) FROM pairs;
reply: Each AVG takes all 12 pairs now. Precision is out of the named ones, and recall out of the real ones.
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(said), 2) FROM pairs UNION ALL SELECT ROUND(1.0 * SUM(said AND truth) / SUM(truth), 2) FROM pairs;
reply: One row with two columns: put both behind one SELECT, with a comma between them.
expect:
  0.67 | 0.8
```
```cell python id=ws6-never-flags
task: Finish measures. It returns precision and recall, rounded to 2 digits. If one has nothing to divide by, it is None, and not 0.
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
made:
  print((0.67, 0.5))
  print((1.0, 1.0))
  print((None, 0.0))
  print((0.0, None))
  print((None, None))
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
reply: The gaps are right. Now round each share to 2 digits, where you divide.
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
reply: If the second if says no, recall has no value yet. Give it None at the start as well.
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
task: Of 50 flagged rows, 40 were bad. Of 100 rows without a flag, 2 were bad, with a range from 0.0055 to 0.07. For the share and both ends of its range, print all bad rows, and the recall.
code:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 40 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = 2
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
key:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 40 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = quiet * share
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
accept:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 40 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = 4800 * share
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
accept:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 40 / 50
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
made:
  print(0.02, 256, 0.62)
  print(0.0055, 186, 0.86)
  print(0.07, 496, 0.32)
reject:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 40 / 50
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
  bad_flagged = flagged * 40 / 50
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
  bad_flagged = flagged * 40 / 50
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
  bad_flagged = flagged * 40 / 50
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
  bad_flagged = flagged * 40 / 50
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
  bad_flagged = flagged * 40 / 50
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
  bad_flagged = flagged * 40 / 50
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
  bad_flagged = flagged * 40 / 50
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
  bad_flagged = flagged * 40 / 50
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
  bad_flagged = flagged * 40 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = quiet share
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
reply: Python does not take two names side by side. Put the sign for times between them.
expect:
  0.02 256 0.62
  0.0055 186 0.86
  0.07 496 0.32
```
```cell python id=ws6-one-label
task: Both readers say bad for 2 rows, only the first for 4, only the second for 6, and neither for 88. Print agreement and kappa in one line, rounded to 2 digits.
code:
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
  print(round(agree, 2))
key:
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
  a = both + first
  b = both + second
  both_bad = a / n * b / n
  both_fine = ((n - a) / n
               * (n - b) / n)
  luck = both_bad + both_fine
  kappa = (agree - luck) / (1 - luck)
  print(round(agree, 2),
        round(kappa, 2))
accept:
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
  a, b = both + first, both + second
  luck = (a * b + (n - a) * (n - b)) / (n * n)
  kappa = (agree - luck) / (1 - luck)
  print(round(agree, 2), round(kappa, 2))
accept:
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
  luck = 6 / n * 8 / n + 94 / n * 92 / n
  kappa = (agree - luck) / (1 - luck)
  print(round(agree, 2), round(kappa, 2))
needs: Those numbers were typed by hand. Leave the four counts and the line of agree as they are.
  agree = (both + neither) / n
made:
  print(0.9, 0.23)
reject:
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
  a = first
  b = second
  both_bad = a / n * b / n
  both_fine = ((n - a) / n
               * (n - b) / n)
  luck = both_bad + both_fine
  kappa = (agree - luck) / (1 - luck)
  print(round(agree, 2),
        round(kappa, 2))
reply: The first reader said bad 6 times, not 4. Count the 2 that both named, for each of them.
reject:
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
  a = both + first
  b = both + second
  both_bad = a / n * b / n
  both_fine = ((n - a) / n
               * (n - b) / n)
  luck = both_bad
  kappa = (agree - luck) / (1 - luck)
  print(round(agree, 2),
        round(kappa, 2))
reply: That is the luck of saying bad together. They say fine together much more often.
reject:
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
  a = both + first
  b = both + second
  both_bad = a / n * b / n
  both_fine = ((n - a) / n
               * (n - b) / n)
  luck = both_fine
  kappa = (agree - luck) / (1 - luck)
  print(round(agree, 2),
        round(kappa, 2))
reply: That is the luck of saying fine together. They can also say bad together.
reject:
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
  a = both + first
  b = both + second
  both_bad = a / n * b / n
  both_fine = ((n - a) / n
               * (n - b) / n)
  luck = 0.5
  kappa = (agree - luck) / (1 - luck)
  print(round(agree, 2),
        round(kappa, 2))
reply: That luck belongs to other readers. These two rarely say bad, so work it out from their own counts.
reject:
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
  a = both + first
  b = both + second
  both_bad = a / n * b / n
  both_fine = ((n - a) / n
               * (n - b) / n)
  luck = both_bad + both_fine
  kappa = agree - luck / (1 - luck)
  print(round(agree, 2),
        round(kappa, 2))
reply: The division goes first here, and takes only luck with it. Put brackets around agree - luck.
reject:
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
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
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
  a = both + first
  b = both + second
  both_bad = a / n * b / n
  both_fine = ((n - a) / n
               * (n - b) / n)
  luck = both_bad + both_fine
  kappa = (agree - luck) / (1 - luck)
  print(round(kappa, 2),
        round(agree, 2))
reply: Agreement comes first, then kappa.
reject:
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
  a = both + first
  b = both + second
  both_bad = a / n * b / n
  both_fine = ((n - a) / n
               * (n - b) / n)
  luck = both_bad + both_fine
  kappa = (agree - luck) / (1 - luck)
  print(agree, kappa)
reply: The task wants both numbers rounded to 2 digits.
reject:
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
  a = both + first
  b = both + second
  both_bad = a / n * b / n
  both_fine = ((n - a) / n
               * (n - b) / n)
  luck = both / n * neither / n
  kappa = (agree - luck) / (1 - luck)
  print(round(agree, 2),
        round(kappa, 2))
reply: Those are the rows they did agree on. For luck, count how often each said bad.
reject:
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
  a = both + first
  b = both + second
  both_bad = a / n * b / n
  both_fine = ((n - a) / n
               * (n - b) / n)
  luck = both_bad + both_fine
  kappa = (agree - luck) / (1 - luck)
  print(round(agree, 2))
  print(round(kappa, 2))
reply: Put both numbers into one print, with a comma between them.
reject:
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
  a = both + first
  b = both + second
  both_bad = a * b / n
  both_fine = (n - a) * (n - b) / n
  luck = both_bad + both_fine
  kappa = (agree - luck) / (1 - luck)
  print(round(agree, 2),
        round(kappa, 2))
reply: Luck is a share, so it stays below 1. Divide by n once for each reader, so twice.
reject:
  both, neither = 2, 88
  first, second = 4, 6
  n = (both + neither
       + first + second)
  agree = (both + neither) / n
  a = both + first
  b = both + second
  both_bad = a / n * b / n
  both_fine = ((n - a) / n
               * (n - b) / n)
  luck = both_bad + both_fine
  kappa = (agree - luck) / (1 - luck
  print(round(agree, 2),
        round(kappa, 2))
reply: A round bracket is still open. Each ( needs its partner.
expect:
  0.9 0.23
```
