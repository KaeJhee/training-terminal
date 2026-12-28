# quality.truth
```sql body id=four-kinds
SELECT flagged, wrong, COUNT(*) AS n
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
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'missed' WHEN wrong THEN 'false alarm' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reply: Two names have changed places. A false alarm is flagged, and the slip was right.
reject: SELECT CASE WHEN flagged THEN 'caught' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reply: One of the flagged slips was right all along. It needs a box of its own.
expect:
  caught | 3
  false alarm | 1
  left alone | 14
  missed | 2
```
# quality.accuracy
```sql body id=mostly-right
SELECT SUM(flagged = wrong) AS agree,
  COUNT(*) AS slips,
  AVG(flagged = wrong) AS accuracy
FROM audit;
```
```output
agree | slips | accuracy
------+-------+---------
17    | 20    | 0.85
```
```cell sql id=lazy-check
task: Compare the check with a lazy one that never flags anything. Show the accuracy of both, in two columns.
code:
  SELECT AVG(flagged = wrong) AS ours,
    AVG(wrong) AS lazy
  FROM audit;
key:
  SELECT AVG(flagged = wrong) AS ours,
    AVG(wrong = 0) AS lazy
  FROM audit;
reject: SELECT AVG(flagged = wrong) AS ours, AVG(wrong) AS lazy FROM audit;
reply: That is the share of wrong slips. The lazy check is right about all the others.
reject: SELECT AVG(flagged = wrong) AS ours, AVG(flagged = 0) AS lazy FROM audit;
reply: That says how often our check stayed quiet. Compare with the truth, in the column wrong.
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
  SUM(flagged AND wrong) AS caught,
  COUNT(*) AS n
FROM audit WHERE flagged
UNION ALL
SELECT 'of the wrong',
  SUM(flagged AND wrong), COUNT(*)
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
reject: SELECT SUM(flagged AND wrong) * 1.0 / SUM(wrong) AS prec, SUM(flagged AND wrong) * 1.0 / SUM(flagged) AS recall FROM audit;
reply: The two have changed places. Precision looks at what was flagged.
reject: SELECT SUM(flagged AND wrong) / SUM(flagged) AS prec, SUM(flagged AND wrong) / SUM(wrong) AS recall FROM audit;
reply: Whole number by whole number gives a whole number. Keep the * 1.0.
expect:
  0.75 | 0.6
```
```sql body id=p-flag-them-all
SELECT AVG(wrong) AS prec,
  SUM(wrong) / SUM(wrong) AS recall
FROM audit;
```
```output
prec | recall
-----+-------
0.25 | 1
```
# quality.cost
```python body id=move-the-limit
slips = ([(3, 1), (3, 1), (2, 1), (1, 1), (0, 1), (2, 0)]
         + [(1, 0)] * 4 + [(0, 0)] * 10)
for limit in (1, 2, 3, 4):
    flagged = [wrong for score, wrong in slips
               if score >= limit]
    caught = sum(flagged)
    precision = None
    if flagged:
        precision = round(caught / len(flagged), 2)
    print(limit, precision, caught / 5)
```
```output
1 0.44 0.8
2 0.75 0.6
3 1.0 0.4
4 None 0.0
```
```cell python id=price-of-a-miss
task: A false alarm costs Winnie 5 minutes. A missed slip costs 30. Print the limits 1, 2 and 3, each with its minutes.
code:
  slips = ([(3, 1), (3, 1), (2, 1), (1, 1),
            (0, 1), (2, 0)]
           + [(1, 0)] * 4 + [(0, 0)] * 10)
  for limit in (1, 2, 3):
      alarms = len([1 for score, wrong
        in slips if score >= limit
        and not wrong])
      missed = 0
      print(limit, alarms * 5 + missed * 30)
key:
  slips = ([(3, 1), (3, 1), (2, 1), (1, 1),
            (0, 1), (2, 0)]
           + [(1, 0)] * 4 + [(0, 0)] * 10)
  for limit in (1, 2, 3):
      alarms = len([1 for score, wrong
        in slips if score >= limit
        and not wrong])
      missed = len([1 for score, wrong
        in slips if score < limit
        and wrong])
      print(limit, alarms * 5 + missed * 30)
reject:
  slips = ([(3, 1), (3, 1), (2, 1), (1, 1), (0, 1), (2, 0)] + [(1, 0)] * 4 + [(0, 0)] * 10)
  for limit in (1, 2, 3):
      alarms = len([1 for score, wrong in slips if score >= limit])
      missed = len([1 for score, wrong in slips if score < limit and wrong])
      print(limit, alarms * 5 + missed * 30)
reply: You pay for every flag now. A false alarm is a flag on a slip that is right.
reject:
  slips = ([(3, 1), (3, 1), (2, 1), (1, 1), (0, 1), (2, 0)] + [(1, 0)] * 4 + [(0, 0)] * 10)
  for limit in (1, 2, 3):
      alarms = len([1 for score, wrong in slips if score >= limit and not wrong])
      missed = len([1 for score, wrong in slips if score <= limit and wrong])
      print(limit, alarms * 5 + missed * 30)
reply: A slip that reaches the limit is flagged, so it is not missed. Use <.
expect:
  1 55
  2 65
  3 90
```
# quality.sample
```python body id=five-slips
import random
random.seed(7)
print(sorted(random.sample(range(1, 1001), 5)))
```
```output
[155, 332, 405, 667, 971]
```
```cell python id=draw-fairly
task: This takes the five newest slips of each pile, and they are all from last week. Let chance choose instead. For each pile: sort it, set the seed to 7, draw five, and print them sorted.
code:
  import random
  web = [f'W{n}'
         for n in range(100, 190)]
  phone = [f'P{n}'
           for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile):
      return pile[:5]

  print(draw(web))
  print(draw(phone))
key:
  import random
  web = [f'W{n}'
         for n in range(100, 190)]
  phone = [f'P{n}'
           for n in range(100, 110)]
  web.sort(reverse=True)
  phone.sort(reverse=True)

  def draw(pile):
      random.seed(7)
      return sorted(
        random.sample(sorted(pile), 5))

  print(draw(web))
  print(draw(phone))
reject:
  import random
  web = sorted([f'W{n}' for n in range(100, 190)], reverse=True)
  phone = sorted([f'P{n}' for n in range(100, 110)], reverse=True)
  def draw(pile):
      random.seed(7)
      return sorted(random.sample(pile, 5))
  print(draw(web))
  print(draw(phone))
reply: Chance chose, but from a pile that nobody sorted. Turn the pile round, and the same seed draws other slips. Sort it first.
reject:
  import random
  web = sorted([f'W{n}' for n in range(100, 190)], reverse=True)
  phone = sorted([f'P{n}' for n in range(100, 110)], reverse=True)
  def draw(pile):
      return sorted(pile)[:5]
  print(draw(web))
  print(draw(phone))
reply: Now they are the five oldest. The first of a list are no sample, whichever end you take.
reject:
  import random
  web = sorted([f'W{n}' for n in range(100, 190)], reverse=True)
  phone = sorted([f'P{n}' for n in range(100, 110)], reverse=True)
  random.seed(7)
  print(sorted(random.sample(sorted(web + phone), 10)))
reply: One draw from both piles: of ten slips, how many came by phone? Draw from each pile on its own.
expect:
  ['W106', 'W119', 'W141', 'W150', 'W183']
  ['P100', 'P102', 'P105', 'P106', 'P109']
```
```cell python id=weigh-the-piles
task: 900 slips came by web and 100 by phone. Winnie checked 50 of each: 2 and 15 were wrong. Estimate the share of wrong slips among all 1000, rounded to 3 digits.
code:
  web_wrong, phone_wrong = 2, 15
  share = (web_wrong + phone_wrong) / 100
  print(round(share, 3))
key:
  web_wrong, phone_wrong = 2, 15
  share = (900 * web_wrong / 50
           + 100 * phone_wrong / 50) / 1000
  print(round(share, 3))
reject:
  web_wrong, phone_wrong = 2, 15
  share = (web_wrong / 50 + phone_wrong / 50) / 2
  print(round(share, 3))
reply: That gives both piles the same weight. Nine slips in ten came by web.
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
    half = z * sqrt(p * (1 - p) / n
                    + z * z / (4 * n * n))
    return (round((mid - half) / d, 2),
            round((mid + half) / d, 2))

for k, n in [(9, 10), (90, 100), (900, 1000), (10, 10)]:
    print(k, 'of', n, wilson(k, n))
```
```output
9 of 10 (0.6, 0.98)
90 of 100 (0.83, 0.94)
900 of 1000 (0.88, 0.92)
10 of 10 (0.72, 1.0)
```
```cell python id=how-sure
task: The check caught 3 of the 5 wrong slips. Print the range for its recall.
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

  print(wilson(3, 20))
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

  print(wilson(3, 5))
reject:
  from math import sqrt
  def wilson(k, n, z=1.96):
      p = k / n
      d = 1 + z * z / n
      mid = p + z * z / (2 * n)
      half = z * sqrt(p * (1 - p) / n + z * z / (4 * n * n))
      return (round((mid - half) / d, 2), round((mid + half) / d, 2))
  print(wilson(3, 4))
reply: 3 of 4 is the precision. Recall looks at the wrong slips, and there are 5.
expect:
  (0.23, 0.88)
```
# quality.agree
```python body id=luck-alone
n = 10
first_wrong, second_wrong = 4, 5
both_wrong = (first_wrong / n
              * second_wrong / n)
first_right = n - first_wrong
second_right = n - second_wrong
both_right = (first_right / n
              * second_right / n)
print(both_wrong, both_right)
print(both_wrong + both_right)
```
```output
0.2 0.3
0.5
```
```sql body id=two-readers
SELECT wrong AS winnie,
  father AS cuthbert, COUNT(*) AS n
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
```cell python id=more-than-luck
task: Winnie called 5 of 20 slips wrong, and Cuthbert 6. They agree on 17. Replace the 0.5: work out luck, the share they would agree on by chance alone. The program then prints the agreement, luck and kappa.
code:
  n = 20
  agree = (4 + 13) / n
  luck = 0.5
  kappa = (agree - luck) / (1 - luck)
  print(agree, round(luck, 3), round(kappa, 3))
key:
  n = 20
  agree = (4 + 13) / n
  both_wrong = 5 / n * 6 / n
  both_right = 15 / n * 14 / n
  luck = both_wrong + both_right
  kappa = (agree - luck) / (1 - luck)
  print(agree, round(luck, 3), round(kappa, 3))
accept:
  n = 20
  agree = (4 + 13) / n
  luck = (5 * 6 + 15 * 14) / (n * n)
  kappa = (agree - luck) / (1 - luck)
  print(agree, round(luck, 3), round(kappa, 3))
reject:
  n = 20
  agree = (4 + 13) / n
  luck = (5 * 6) / (n * n)
  kappa = (agree - luck) / (1 - luck)
  print(agree, round(luck, 3), round(kappa, 3))
reply: That is the luck of saying wrong together. They can also say right together: 15 of 20, and 14 of 20.
expect:
  0.85 0.6 0.625
```
```python body id=p-one-word error="ZeroDivisionError"
agree, luck = 1.0, 1.0
print((agree - luck) / (1 - luck))
```
# quality.workshop
```sql body id=twelve-pairs
WITH pairs(said, truth) AS (VALUES
  (1,1),(1,1),(1,1),(1,1),(1,0),(1,0),
  (0,1),(0,0),(0,0),(0,0),(0,0),(0,0))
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
task: A program looks for customers who stand in the list twice. For 12 pairs we know what it said, and what a person found. Show precision and recall, rounded to 2 digits.
code:
  WITH pairs(said, truth) AS (VALUES
    (1,1),(1,1),(1,1),(1,1),(1,0),(1,0),
    (0,1),(0,0),(0,0),(0,0),(0,0),(0,0))
  SELECT ROUND(AVG(said = truth), 2)
  FROM pairs;
key:
  WITH pairs(said, truth) AS (VALUES
    (1,1),(1,1),(1,1),(1,1),(1,0),(1,0),
    (0,1),(0,0),(0,0),(0,0),(0,0),(0,0))
  SELECT
    ROUND(1.0 * SUM(said AND truth)
      / SUM(said), 2),
    ROUND(1.0 * SUM(said AND truth)
      / SUM(truth), 2)
  FROM pairs;
reject: WITH pairs(said, truth) AS (VALUES (1,1),(1,1),(1,1),(1,1),(1,0),(1,0),(0,1),(0,0),(0,0),(0,0),(0,0),(0,0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(truth), 2), ROUND(1.0 * SUM(said AND truth) / SUM(said), 2) FROM pairs;
reply: Precision first: of the pairs it named, how many were real?
expect:
  0.67 | 0.8
```
```cell python id=ws6-never-flags
task: Finish measures. It returns precision and recall, rounded to 2 digits. If one of them has nothing to divide by, it is None, and not 0.
code:
  def measures(caught, alarms, missed):
      precision = caught / (caught + alarms)
      recall = caught / (caught + missed)
      return round(precision, 2), round(recall, 2)

  print(measures(8, 2, 8))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
key:
  def measures(caught, alarms, missed):
      precision = recall = None
      if caught + alarms:
          precision = round(caught / (caught + alarms), 2)
      if caught + missed:
          recall = round(caught / (caught + missed), 2)
      return precision, recall

  print(measures(8, 2, 8))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
reject:
  def measures(caught, alarms, missed):
      precision = caught / (caught + alarms) if caught + alarms else 0
      recall = caught / (caught + missed) if caught + missed else 0
      return round(precision, 2), round(recall, 2)
  print(measures(8, 2, 8))
  print(measures(0, 0, 16))
  print(measures(0, 3, 0))
reply: 0 says that every flag was wrong. There was no flag, so nobody can say.
expect:
  (0.8, 0.5)
  (None, 0.0)
  (0.0, None)
```
```cell python id=ws6-quiet-pile
task: The program flagged 200 of 5000 rows. Of 50 flagged rows that we checked, 40 were really bad. Of 100 rows without a flag, 2 were bad, and the range for that share goes from 0.0055 to 0.07. For the share and for both ends of its range, print the bad rows in all and the recall.
code:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 40 / 50
  for share in (0.02, 0.0055, 0.07):
      bad_quiet = 2
      bad = bad_flagged + bad_quiet
      print(share, round(bad),
            round(bad_flagged / bad, 2))
key:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 40 / 50
  for share in (0.02, 0.0055, 0.07):
      bad_quiet = quiet * share
      bad = bad_flagged + bad_quiet
      print(share, round(bad),
            round(bad_flagged / bad, 2))
reject:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 40 / 50
  for share in (0.02, 0.0055, 0.07):
      bad_quiet = 100 * share
      bad = bad_flagged + bad_quiet
      print(share, round(bad),
            round(bad_flagged / bad, 2))
reply: That is the sample of 100 again. The quiet pile has 4800 rows.
reject:
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 40 / 50
  for share in (0.02, 0.0055, 0.07):
      bad_quiet = 5000 * share
      bad = bad_flagged + bad_quiet
      print(share, round(bad),
            round(bad_flagged / bad, 2))
reply: 200 of the 5000 have a flag, and they are counted already. The quiet pile has 4800 rows.
expect:
  0.02 256 0.62
  0.0055 186 0.86
  0.07 496 0.32
```
```cell python id=ws6-one-label
task: Two readers judge 100 rows. Both say bad for 2, only the first for 4, only the second for 6, and neither for 88. Print the agreement and kappa, rounded to 2 digits.
code:
  both, first, second, neither = 2, 4, 6, 88
  n = both + first + second + neither
  agree = (both + neither) / n
  print(round(agree, 2))
key:
  both, first, second, neither = 2, 4, 6, 88
  n = both + first + second + neither
  agree = (both + neither) / n
  a, b = both + first, both + second
  luck = (a * b + (n - a) * (n - b)) / (n * n)
  kappa = (agree - luck) / (1 - luck)
  print(round(agree, 2), round(kappa, 2))
reject:
  both, first, second, neither = 2, 4, 6, 88
  n = both + first + second + neither
  agree = (both + neither) / n
  a, b = first, second
  luck = (a * b + (n - a) * (n - b)) / (n * n)
  kappa = (agree - luck) / (1 - luck)
  print(round(agree, 2), round(kappa, 2))
reply: The first reader said bad 6 times, not 4: count the 2 that both named as well.
expect:
  0.9 0.23
```
