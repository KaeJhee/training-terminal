## Compared with what? {#quality.truth}

Winnie Wimpernel hires out musical instruments. Every hire has a slip: who, what, and for how long. Customers fill it in on the web, or ring up, and then Winnie types it. Some slips are wrong.

So a program reads each slip, and puts a flag on it if it looks wrong. Such a program is a <<sec:data:checks.query|check>>. How good is it?

Read these SQL pages first: <<sec:sql:intro.calculating|sums>>, <<sec:sql:ama.aggregates|SUM and AVG>>, <<sec:sql:ama.case|CASE>>, <<sec:sql:int.groups|GROUP BY>> and <<sec:sql:exp.union|UNION ALL>>, and for the last page <<sec:sql:mas.cte|WITH>>. From 6.4 on, also chapters 1 to 3 of the <<sec:python:beg.program|Python book>>, and <<sec:python:int.comprehensions|lists in one line>>.

### First the truth

Compared with what? Somebody must know which slips really are wrong. So Winnie drew 20 old slips out of a hat, and compared each with the signed paper. What she found is the [[truth]]. The table `audit` has a row for each slip:

- `flagged`: 1 if the check put a flag on it, else 0
- `wrong`: 1 if the slip differs from the paper, else 0
- `score`, and `father` for what her father Cuthbert said: both come later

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

Four rows, so four kinds of slip. Each has a short name and a long one. The long one starts from what you look for: the [[positive]], here a wrong slip. No praise is meant.

- caught, or [[true-positive|true positive]]: flagged, and wrong
- false alarm, or [[false-positive|false positive]]: flagged, but right
- missed, or [[false-negative|false negative]]: no flag, but wrong
- left alone, or [[true-negative|true negative]]: no flag, and right

Read a long name from its end. Positive or negative is what the check said: flag or no flag. True or false tells you whether that was so. All four counts together are a [[confusion-matrix|confusion matrix]].

```widget scene id=into-the-box
title: Each slip has its box
step: The rows are what the check said. The columns are what the paper says.
  table boxes said wrong right
    flagged caught "false alarm"
    "no flag" missed "left alone"
step: Slip B02 has a flag, and the paper says wrong. Caught.
  tile B02 "a flag, and wrong"
  table boxes said wrong right
    flagged 1 0 new
    "no flag" 0 0
step: B07 has no flag, and the paper says wrong. Missed.
  tile B07 "no flag, but wrong"
  table boxes said wrong right
    flagged 1 0
    "no flag" 1 0 new
step: All 20 slips are in their boxes.
  table boxes said wrong right
    flagged 3 1
    "no flag" 2 14
```

In SQLite, 1 counts as yes and 0 as no, so `WHEN flagged` is a whole question. The first yes wins, so ask the narrow one first.

```widget cell id=name-the-boxes
lang: sql
title: Four names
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
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'missed' WHEN wrong THEN 'false alarm' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reject: SELECT CASE WHEN flagged THEN 'caught' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reject: SELECT CASE WHEN flagged THEN 'false alarm' WHEN flagged AND wrong THEN 'caught' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reject: SELECT CASE WHEN wrong THEN 'missed' WHEN flagged THEN 'false alarm' WHEN flagged AND wrong THEN 'caught' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'false alarm' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'False alarm' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reject: SELECT CASE WHEN flagged OR wrong THEN 'caught' WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reject: SELECT CASE WHEN flagged AND wrong THEN caught WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN false alarm WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missed' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit;
reject: SELECT CASE WHEN flagged AND father THEN 'caught' WHEN flagged THEN 'false alarm' WHEN father THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit WHERE flagged OR wrong GROUP BY box;
reject: SELECT SUM(flagged AND wrong) AS caught, SUM(flagged AND NOT wrong) AS alarm, SUM(wrong AND NOT flagged) AS missed, SUM(NOT wrong AND NOT flagged) AS alone FROM audit;
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missing' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY box;
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box, COUNT(*) AS n FROM audit GROUP BY flagged;
reject: SELECT CASE WHEN flagged AND wrong THEN 'caught' WHEN flagged THEN 'false alarm' WHEN wrong THEN 'missed' ELSE 'left alone' END AS box FROM audit;
reject: SELECT flagged, wrong, COUNT(*) AS n FROM audit GROUP BY flagged, wrong;
reject: SELECT 'caught', 3 UNION SELECT 'false alarm', 1 UNION SELECT 'missed', 2 UNION SELECT 'left alone', 14;
expect:
  caught | 3
  false alarm | 1
  left alone | 14
  missed | 2
coach: \bfather\b => father is what Cuthbert said. The paper stands in the column wrong.
coach: [Tt][Hh][Ee][Nn]\s+(caught|missed|false|left)\b => A name is a text, so it needs quote marks, as in 'caught'.
coach: ^(?![\s\S]*[Cc][Aa][Ss][Ee])[\s\S]*[Gg][Rr][Oo][Uu][Pp] => Those are the four numbers of the example. Give each row its name with CASE.
coach: ^(?![\s\S]*[Gg][Rr][Oo][Uu][Pp])[\s\S]*[Ss][Uu][Mm] => The task wants one row for each name, not one column. CASE makes the name, and GROUP BY makes the rows.
coach: ^(?![\s\S]*([Gg][Rr][Oo][Uu][Pp]|[Cc][Oo][Uu][Nn][Tt])) => Each slip has a row of its own now. Group by the name, and count the slips.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]\s+(flagged|wrong)\s*;?\s*$ => That makes two groups only. Group by the name.
coach: ^(?![\s\S]*[Gg][Rr][Oo][Uu][Pp]) => Without GROUP BY, COUNT(*) puts all slips into one row. Group by the name.
coach: [Ww][Hh][Ee][Rr][Ee] => WHERE throws slips away before anything is counted. All 20 need a box.
coach: (flagged|wrong)\s+[Oo][Rr]\s+(flagged|wrong) => OR is happy with one of the two. A caught slip needs both, the flag and the mistake.
coach: ^(?![\s\S]*[Ee][Ll][Ss][Ee]) => Some slips have neither a flag nor a mistake, so no WHEN says yes. ELSE takes what is left.
coach: ([Tt][Hh][Ee][Nn]|[Ee][Ll][Ss][Ee])\s+'(?!(caught|false alarm|missed|left alone)') => Write the four names as they stand in the task, in small letters.
coach: [Ww][Hh][Ee][Nn]\s+flagged\s+(=\s*1\s+)?[Tt][Hh][Ee][Nn]\s+'missed'|[Ww][Hh][Ee][Nn]\s+wrong\s+(=\s*1\s+)?[Tt][Hh][Ee][Nn]\s+'false => Two names have changed places. A false alarm is flagged, and the slip was right.
coach: [Cc][Aa][Ss][Ee]\s+[Ww][Hh][Ee][Nn]\s+flagged\s+(=\s*1\s+)?[Tt][Hh][Ee][Nn]\s+'caught' => One of the flagged slips was right all along. It needs a box of its own.
coach: [Cc][Aa][Ss][Ee]\s+[Ww][Hh][Ee][Nn]\s+(flagged|wrong)\s+(=\s*1\s+)?[Tt][Hh][Ee][Nn] => The first yes counts. Your first question is too wide, and it takes the caught slips as well. Ask the narrow question first.
coach: ^(?![\s\S]*'(false|missed)) => Two names of four. What is a flag without a mistake, and a mistake without a flag?
coach: ^(?![\s\S]*'false) => A slip with a flag, but without a mistake, is still called left alone. Give it its name.
coach: ^(?![\s\S]*'missed) => A wrong slip without a flag is still called left alone. Nobody would look for it there.
miss: Four rows: first the name, then its number of slips. The flag and the paper decide the name.
hint: After the caught ones, ask only about the flag. Then ask only about the mistake.
```

You can now put each answer of a check into its box.

```checkpoint
choose: The check looks for wrong slips. What does "positive" mean here?
  ( ) The slip is in order | That is the everyday word. Here it means the thing you look for.
  (x) The slip counts as wrong | Yes. That is what you look for, so that is the positive.
choose: A slip has a flag, and the paper says that the slip is right. What is that?
  ( ) A true positive | The flag says wrong, and the paper says right. So it was not true.
  (x) A false positive | Yes, a false alarm.
  ( ) A false negative | Negative means: no flag.
choose: The signed papers are lost. Can you still say how good the check is?
  ( ) Yes, count its flags | Then you know how often it spoke, and not how often it was right.
  (x) No, there is nothing to compare it with | Yes. Without a truth there is no measure.
```

## Right most of the time {#quality.accuracy}

How often is the check right? In two boxes of the four: when it caught a slip, and when it left a good one alone. Both times, `flagged` and `wrong` hold the same number.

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

`flagged = wrong` is 1 if the two agree, and 0 if not. `SUM` adds up the ones, and `AVG` makes a share of them. The share of right answers is called [[accuracy]]. Here it is 17 of 20, or 0.85.

That sounds good. But compared with what? You have learned to ask that.

### The lazy check

Meet a check that never flags anything. It reads no slip and costs nothing. Fermata, the goat, could do the work, and she would eat the slips as well. How often is she right? Her answer is always 0, so she is right each time the paper says 0 too.

```widget cell id=lazy-check
lang: sql
title: Ours against the lazy one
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
reject: SELECT AVG(flagged = wrong) AS ours, AVG(wrong) AS lazy FROM audit;
reject: SELECT AVG(flagged = wrong) AS ours, AVG(flagged = 0) AS lazy FROM audit;
reject: SELECT AVG(flagged = wrong) AS ours, AVG(flagged = 0 AND wrong = 0) AS lazy FROM audit;
reject: SELECT AVG(flagged = wrong) AS ours, SUM(wrong = 0) AS lazy FROM audit;
reject: SELECT AVG(flagged = wrong) AS ours, COUNT(wrong = 0) AS lazy FROM audit;
reject: SELECT AVG(flagged = wrong) AS ours, SUM(wrong = 0) / COUNT(*) AS lazy FROM audit;
reject: SELECT AVG(flagged = wrong) AS ours, AVG(0) AS lazy FROM audit;
reject: SELECT AVG(flagged = wrong) AS ours, AVG(wrong) = 0 AS lazy FROM audit;
reject: SELECT AVG(flagged = wrong) AS ours, AVG(father = 0) AS lazy FROM audit;
reject: SELECT AVG(flagged = wrong) AS ours, AVG(wrong = 0) AS lazy FROM audit WHERE wrong = 0;
reject: SELECT AVG(flagged = wrong) FROM audit; SELECT AVG(wrong = 0) FROM audit;
reject: SELECT AVG(wrong = 0) AS lazy, AVG(flagged = wrong) AS ours FROM audit;
reject: SELECT AVG(flagged = wrong) * 100, AVG(wrong = 0) * 100 FROM audit;
reject: SELECT AVG(flagged = wrong) AS ours FROM audit;
reject: SELECT AVG(flagged = wrong) AS ours, AVG(lazy = wrong) AS lazy FROM audit;
reject: SELECT 0.85, 0.75;
expect:
  0.85 | 0.75
coach: \bfather\b => father is what Cuthbert said. The paper stands in the column wrong.
coach: ;\s*[Ss][Ee][Ll][Ee][Cc][Tt]|[Uu][Nn][Ii][Oo][Nn] => One row with two columns: put both behind one SELECT, with a comma between them.
coach: \*\s*100|100\s*\* => Leave out the 100. The page shows shares, such as 0.85.
coach: [Ww][Hh][Ee][Rr][Ee] => WHERE throws slips away. Both shares are out of all 20.
coach: \blazy\s*=|=\s*lazy\b => No column holds the answers of the lazy check. It says 0 for each slip, so write the 0 yourself.
coach: [Aa][Vv][Gg]\s*\(\s*0\s*\) => That is the average of what the lazy check says. Compare its 0 with the paper, slip by slip.
coach: [Aa][Vv][Gg]\s*\(\s*wrong\s*\)\s*= => That compares the whole average, once. Put the = into the brackets, so that each slip is asked.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*[(]?\s*(wrong|[Nn][Oo][Tt]|0) => COUNT counts a 0 as well as a 1, so it finds 20 slips. AVG gives the share of the ones.
coach: ^(?![\s\S]*\d\.\d)[\s\S]*[Ss][Uu][Mm][^,]*/ => A whole number divided by a whole number drops the rest. AVG does not.
coach: [Ss][Uu][Mm]\s*\(\s*(wrong\s*=\s*0|[Nn][Oo][Tt]\s+wrong|0\s*=\s*wrong)\s*\)\s*([Aa][Ss]|,|[Ff][Rr][Oo][Mm]) => So many slips does the lazy check get right. The task wants the share.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+([Aa][Vv][Gg]\s*\(\s*(wrong|0|[Nn][Oo][Tt])|1\s*-) => Our own check comes first, then the lazy one.
coach: wrong\s*=\s*0\s+[Aa][Nn][Dd]|[Aa][Nn][Dd]\s+wrong\s*=\s*0|flagged\s*=\s*0\s+[Aa][Nn][Dd] => The lazy check does not know our flags, so leave flagged out of its column.
coach: ,[^,]*[Aa][Vv][Gg]\s*\(\s*(flagged\s*=\s*0|[Nn][Oo][Tt]\s+flagged|0\s*=\s*flagged) => That says how often our check stayed quiet. Compare with the paper, in the column wrong.
coach: ,\s*[Aa][Vv][Gg]\s*\(\s*wrong\s*\) => That is the share of wrong slips. The lazy check is right about all the others.
miss: Two shares in one row: ours, then the lazy one. The lazy check says 0 each time. How often does the paper say 0 too?
hint: Ours compares flagged with wrong. The lazy check has 0 where ours has flagged.
```

The lazy check gets 0.75, and it has not found one wrong slip. Our check is better, but not by as much as 0.85 made you think.

The reason is that most slips are right. Only 5 of the 20 are wrong. This share of what you look for is the [[base-rate|base rate]], here 0.25. The smaller it is, the better the lazy check looks.

```widget predict id=p-always-fine
lang: sql
title: A thousand parcels
prompt: Of 1000 parcels, 20 are damaged. A checker always says "fine". What is his accuracy?
code:
  SELECT (1000 - 20) / 1000.0
    AS accuracy;
answer: 0.98
wrong: 0.02 => That is the share of damaged ones. He is right about all the others.
wrong: 980 => So many parcels does he get right. Accuracy is a share, so divide by 1000.
wrong: 98 => That is in percent. The query gives a share.
wrong: 0 => He finds no damaged parcel. But he is right about each good one.
why: He is right about 980 of 1000. And he never finds a damaged one.
```

So never show an accuracy alone. Put the lazy check beside it. Accuracy is a fair number if about half of the slips are wrong, and both kinds of mistake cost the same. Wrong rows are rarely half of a table.

You can now work out accuracy, and say when it flatters.

### In Snowflake

`COUNT_IF(flagged = wrong)` counts the rows for which a test is true. Use it there in place of `SUM(flagged = wrong)`.

```checkpoint
choose: Why does accuracy flatter a check for wrong slips?
  (x) Most slips are right, and saying so is no work | Yes. The big, quiet box lifts the number.
  ( ) It leaves out the slips without a flag | It counts them. That is what lifts it.
choose: A report says: "Our check is 97 percent accurate." What do you ask first?
  ( ) How to get to 100 percent | You do not know yet what the 97 are worth.
  (x) What a check would get that never flags anything | Yes. It may well be 98.
```

## Two questions {#quality.precision-recall}

Winnie has to look into every flag. She asks: "Is a flag worth my time?" Her father Cuthbert pays for the slips that go wrong. He asks: "Did you find them all?" One number cannot answer both, so each question gets its own.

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

On top of the fraction stand the same 3 caught slips both times. What changes is the number below them.

- [[precision|Precision]] answers Winnie. Of the 4 flagged slips, 3 are wrong. The fourth is a false alarm. So divide the caught slips by all flagged ones.
- [[recall|Recall]] answers Cuthbert. Of the 5 wrong slips, 3 have a flag. The other two were missed. So divide the caught slips by all the wrong ones.

People mix the two up all the time. It helps to say aloud what stands below the line: "of the flagged" for precision, and "of the wrong" for recall.

The 14 slips that were left alone are in neither number. They lift the accuracy, however quiet the check is. They cannot lift these two.

```widget scene id=two-meters
title: The same three, twice
step: Three slips were caught.
  tile caught 3
step: Precision asks about the flags. There are 4 of them.
  tile caught 3
  meter "of the flagged" 3/4 new
step: Recall asks about the wrong slips. There are 5 of them.
  tile caught 3
  meter "of the flagged" 3/4
  meter "of the wrong" 3/5 new
```

### Flag everything

What if a nervous check puts a flag on every slip? Then all 20 slips are flagged. Every wrong one is caught, and Winnie has to look into all the others for nothing.

```widget predict id=p-flag-them-all
lang: sql
title: The nervous check
prompt: Every slip has a flag. What are precision and recall?
code:
  SELECT 'prec', AVG(wrong),
    'recall',
    SUM(wrong) / SUM(wrong)
  FROM audit;
option: prec | 0.25 | recall | 1 (x)
  why: Yes. It finds all, and 15 of its 20 flags are for nothing.
option: prec | 1 | recall | 0.25
  why: The other way round. It misses nothing, so recall is full.
option: prec | 1 | recall | 1
  why: But look at its false alarms.
option: prec | 0.75 | recall | 1
  why: Recall is right. But only 5 of the 20 flagged slips are wrong.
```

So recall alone is worth little, however full it is. Precision alone is no better: a check that puts one single flag, and is right, has a full 1. Always show both.

In the task, `* 1.0` is there because SQLite divides <<sec:sql:intro.calculating|whole numbers into whole numbers>>. Without it, 3 divided by 4 is 0.

```widget cell id=both-measures
lang: sql
title: Precision and recall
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
reject: SELECT SUM(flagged AND wrong) * 1.0 / SUM(wrong) AS prec, SUM(flagged AND wrong) * 1.0 / SUM(flagged) AS recall FROM audit;
reject: SELECT SUM(flagged AND wrong) / SUM(flagged) AS prec, SUM(flagged AND wrong) / SUM(wrong) AS recall FROM audit;
reject: SELECT SUM(flagged AND wrong) * 1.0 / SUM(flagged) AS prec, SUM(flagged AND wrong) * 1.0 / COUNT(*) AS recall FROM audit;
reject: SELECT SUM(flagged AND wrong) * 1.0 / COUNT(*) AS prec, SUM(flagged AND wrong) * 1.0 / SUM(wrong) AS recall FROM audit;
reject: SELECT SUM(flagged AND wrong) * 1.0 / COUNT(flagged) AS prec, SUM(flagged AND wrong) * 1.0 / COUNT(wrong) AS recall FROM audit;
reject: SELECT SUM(flagged = wrong) * 1.0 / SUM(flagged) AS prec, SUM(flagged = wrong) * 1.0 / SUM(wrong) AS recall FROM audit;
reject: SELECT SUM(flagged OR wrong) * 1.0 / SUM(flagged) AS prec, SUM(flagged OR wrong) * 1.0 / SUM(wrong) AS recall FROM audit;
reject: SELECT SUM(flagged AND wrong) * 1.0 / SUM(flagged) AS prec, SUM(flagged AND wrong) * 1.0 / SUM(wrong) AS recall FROM audit WHERE flagged;
reject: SELECT SUM(flagged AND wrong) / SUM(flagged) * 1.0 AS prec, SUM(flagged AND wrong) / SUM(wrong) * 1.0 AS recall FROM audit;
reject: SELECT SUM(flagged AND wrong) * 100.0 / SUM(flagged) AS prec, SUM(flagged AND wrong) * 100.0 / SUM(wrong) AS recall FROM audit;
reject: SELECT SUM(flagged AND father) * 1.0 / SUM(flagged) AS prec, SUM(flagged AND father) * 1.0 / SUM(father) AS recall FROM audit;
reject: SELECT SUM(flagged AND wrong) * 1.0 / SUM(flagged) FROM audit UNION ALL SELECT SUM(flagged AND wrong) * 1.0 / SUM(wrong) FROM audit;
reject: SELECT SUM(flagged) * 1.0 / SUM(wrong) AS prec, SUM(wrong) * 1.0 / SUM(flagged) AS recall FROM audit;
reject: SELECT SUM(flagged AND wrong) * 1.0 / SUM(flagged) AS prec FROM audit;
reject: SELECT AVG(wrong) FROM audit WHERE flagged;
reject: SELECT 0.75, 0.6;
expect:
  0.75 | 0.6
coach: \bfather\b => father is what Cuthbert said. The paper stands in the column wrong.
coach: ;\s*[Ss][Ee][Ll][Ee][Cc][Tt]|[Uu][Nn][Ii][Oo][Nn] => One row with two columns: put both behind one SELECT, with a comma between them.
coach: \*\s*100|100(\.0)?\s*\* => Leave out the 100. This book writes shares, such as 0.85.
coach: ^[Ss][Ee][Ll][Ee][Cc][Tt]\s+[Aa][Vv][Gg]\s*\(\s*wrong\s*\)[^,]*[Ww][Hh][Ee][Rr][Ee]\s+flagged\s*;?\s*$ => That is the precision. Now put the recall beside it, in the same row.
coach: [Oo][Rr] => OR takes a slip that is only flagged, or only wrong. A caught slip is both.
coach: flagged\s*=\s*wrong|wrong\s*=\s*flagged => The = also counts the slips that were left alone. On top belong the caught ones only.
coach: ^(?![\s\S]*([Ff][Ii][Ll][Tt][Ee][Rr]|[Ss][Ee][Ll][Ee][Cc][Tt][\s\S]*[Ss][Ee][Ll][Ee][Cc][Tt]))[\s\S]*[Ww][Hh][Ee][Rr][Ee] => WHERE leaves the same slips for both numbers. Precision and recall need different ones.
coach: /\s*[Ss][Uu][Mm]\s*\(\s*\w+\s*\)\s*\*\s*1\.0 => The 1.0 comes too late: the division has dropped the rest already. Put it in front of the / sign.
coach: ^(?![\s\S]*(\d\.\d|[Cc][Aa][Ss][Tt]|[Aa][Vv][Gg]|[Tt][Oo][Tt][Aa][Ll]))[\s\S]*/ => Whole number by whole number gives a whole number. Keep the * 1.0.
coach: /\s*[Ss][Uu][Mm]\s*\(\s*wrong\s*\)[\s\S]*/\s*[Ss][Uu][Mm]\s*\(\s*flagged\s*\) => The two have changed places. Precision looks at what was flagged.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*(flagged|wrong) => COUNT counts a 0 as well as a 1, so it finds all 20 slips. SUM adds up the ones.
coach: /\s*[Cc][Oo][Uu][Nn][Tt][\s\S]*/\s*[Cc][Oo][Uu][Nn][Tt] => Both are out of all 20 slips now. Precision looks at the flagged ones only, and recall at the wrong ones.
coach: /\s*[Cc][Oo][Uu][Nn][Tt] => One of the two is still out of all 20 slips. Which slips does it look at?
miss: Precision first, then recall. On top stand the caught slips both times. What stands below?
hint: flagged is 1 or 0, so SUM can count the flags.
```

You can now say how far to trust a flag, and how much a check finds.

```checkpoint
choose: The check starts to raise many more false alarms. Which number falls?
  (x) Precision | Yes. More flags, and no more caught slips.
  ( ) Recall | It looks at the wrong slips only, and they do not change.
choose: The check misses more wrong slips. Which number surely falls?
  ( ) Precision | It looks at the flags only. It does not see what is missing.
  (x) Recall | Yes. Fewer of the wrong slips are caught.
choose: A check flags every slip. What do you know?
  ( ) Its precision is 1 | Every good slip is a false alarm now.
  (x) Its recall is 1 | Yes. And its precision is the base rate, no more.
```

## Which mistake costs more? {#quality.cost}

The check gives each slip a score from 0 to 3: how many things on it look odd. A slip gets its flag when the score reaches the [[limit]]. Until now the limit was 2. Is that a good one? From here on, we work in Python.

Here are the same 20 slips again. Each pair holds the score, and a 1 if the slip is wrong. `[(1, 0)] * 4` writes the pair four times.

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

`for score, wrong in slips` <<sec:python:ama.tuples|takes each pair apart>>. Each line of the answer shows the limit, precision and recall. The 5 is the number of wrong slips.

Raise the limit, and precision goes up here, while recall goes down. Most of the time you get one only by giving away some of the other.

With limit 4, nobody gets a flag. Precision would be 0 divided by 0, and nobody can say what that is. It is not defined, so the program says `None`. A 0 would be a lie, and so would a 1.

```widget scene id=limit-moves
title: The limit comes down
step: Limit 3. Each mark is a flag. Both sit on wrong slips, and three are missed.
  row "wrong slips" 3!read 3!read 2 1 0
  row "right slips" 2 1 1 1 1
step: Limit 2. One more is caught, and one false alarm comes.
  row "wrong slips" 3!read 3!read 2!read 1 0
  row "right slips" 2!read 1 1 1 1
step: Limit 1. One more is caught, with four false alarms more.
  row "wrong slips" 3!read 3!read 2!read 1!read 0
  row "right slips" 2!read 1!read 1!read 1!read 1!read
```

(Ten more right slips have the score 0. They are not in the picture.)

### Ask what a mistake costs

Numbers alone cannot choose the limit. Ask what happens next. After a false alarm, Winnie looks up a good slip for nothing. That takes 5 minutes. After a missed one, a cello stands in the wrong town, and that takes 30.

```widget cell id=price-of-a-miss
lang: python
title: Count the minutes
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
reject:
  print(1, 55)
  print(2, 65)
  print(3, 90)
  print(4, 150)
expect:
  1 55
  2 65
  3 90
  4 150
coach: alarms\s*\*\s*30|missed\s*\*\s*5\b => The two prices have changed places. The missed slip is the dear one.
coach: missed\s*=\s*\[ => missed is a list there. len counts what is in it.
coach: missed\s*=\s*0\s*\n\s*print => This counts the false alarms only. Somebody has to pay for the missed slips too.
coach: missed\s*=\s*limit\b => The limit is not a number of slips. Count the missed ones in slips.
coach: missed\s*=\s*\d+\s*\n\s*print => The number of missed slips changes with the limit. Count them each time.
coach: missed\s*=\s*(5|20|len\(\s*slips\s*\))\s*-\s*alarms => The false alarms do not tell you how many were missed. Count in slips.
coach: score\s*<=\s*limit => A slip that reaches the limit is flagged, so it is not missed. Look again at your sign for less.
coach: \bor\s+wrong|wrong\s+or\b => A missed slip needs both: a low score, and a mistake. So join the two with and.
coach: ^(?![\s\S]*(not\s+wrong|wrong\s*==\s*0)) => You pay for every flag now. A false alarm is a flag on a slip that is right.
coach: missed\s*=[^=]*not\s+wrong => Those slips are right, and they were left alone. That costs nothing. Missed means wrong.
coach: missed\s*=\s*(len|sum)\([^)]*score\s*>=\s*limit => Those reached the limit, so the check caught them. Missed slips stay below it.
coach: missed\s*=\s*len\(\s*\[\s*\w+\s+for\s+score,\s*wrong\s+in\s+slips\s+if\s+wrong\s*\] => Those are all 5 wrong slips. Some of them were caught. Which ones stay below the limit?
coach: missed\s*=\s*len\((?![\s\S]*(and\s+wrong|if\s+wrong)) => A slip below the limit may be right, and then nobody misses it. Count the wrong ones only.
syntax: \[[^\]]*$ => One [ has no partner. Look at the lines behind missed: the ] comes before the round bracket.
syntax: limit\s*\n?\s*(not\s+)?wrong => Two questions stand side by side. Put and between them.
miss: Missed means: the slip is wrong, and its score is below the limit. Count those, once for each limit.
hint: Copy the lines that count the alarms. Then turn both questions round.
```

Limit 1 is the cheapest here, although its precision is the worst. If a miss cost only 5 minutes too, limit 1 would be the dearest of all.

Reports often join precision P and recall R into one number, [[f1|F1]]: 2PR / (P + R). For the limits 1, 2 and 3 it is 0.57, 0.67 and 0.57. So F1 likes limit 2, and the minutes like limit 1. F1 does not know what a miss costs.

One more trap. You chose the limit on these 20 slips, so it looks better on them than it will on others. Measure it again on fresh slips.

You can now choose a limit by what the mistakes cost.

```checkpoint
choose: A missed slip is very dear, and a false alarm costs little. What do you do with the limit?
  lang: python
  (x) Lower it | Yes. You catch more, and pay with some false alarms.
  ( ) Raise it | Then you miss more.
choose: A check has flagged nothing. What is its precision?
  lang: python
  ( ) 0 | That would mean that its flags were wrong. It had none.
  ( ) 1 | That would mean that its flags were right. It had none.
  (x) Not defined | Yes. There is nothing to divide by.
choose: You chose the limit with 20 slips. On which slips do you measure how good it is?
  lang: python
  ( ) On the same 20 | The limit was made to fit them.
  (x) On others | Yes. They had no say in the choice.
```

## A fair handful {#quality.sample}

There are 1000 slips in the drawer, and Winnie cannot compare them all with the paper. She will look at a few, and judge the whole by them. That works only if the handful is fair, however big it is.

The first 50 in the drawer are no fair handful. They come from one week, and perhaps from one bad mood. In a [[random-sample|random sample]], chance does the choosing, and each slip has the same chance:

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

`import random` <<sec:python:exp.counter|fetches>> the tools for chance. `random.sample` draws five different numbers from 1 to 1000. (`range` stops before 1001.) `random.seed` sets the starting point of chance, the [[seed]]. The same seed gives the same draw, so somebody else can repeat yours.

Two things can spoil that. If the list stands in another order, the same seed draws other slips, so sort first. And another version of Python may draw others too. So write down the ids that you drew, not only the seed.

### Small piles get lost

Of the 1000 slips, 900 came by web and 100 by phone. Draw 10 from all, and you may get no phone slip at all. So draw from each pile on its own. Such piles are called [[strata]]. The task has two short ones: `W100` to `W189` came by web, and `P100` to `P109` by phone. Higher numbers are newer.

```widget cell id=draw-fairly
lang: python
title: Let chance choose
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
reject:
  print(['W106', 'W119', 'W141', 'W150', 'W183'])
  print(['P100', 'P102', 'P105', 'P106', 'P109'])
expect:
  ['W106', 'W119', 'W141', 'W150', 'W183']
  ['P100', 'P102', 'P105', 'P106', 'P109']
coach: web\s*\+\s*phone => One draw from both piles: how many of the slips came by phone? Draw from each pile on its own.
coach: random\.seed\s*= => With = you put a number where the tool was. Write seed(7). Then load this page again, because Python has lost the tool.
coach: seed\(\s*(?!7\s*\)) => Another seed draws other slips. The task asks for 7, so that everybody gets the same.
coach: (sample|choices|shuffle)\([^)]*\bpile\.sort\(|(=|return)\s*\w+\.sort\( => sort() sorts the list itself, and hands back None. sorted() hands back a sorted list.
coach: random\.choice\( => choice draws one slip only. sample draws as many as you ask for.
coach: sorted\(\s*pile\s*,\s*reverse => That turns the pile round, and then the same seed draws other slips. Sort it the plain way.
coach: (sorted|sample)\(\s*(web|phone) => Both draws take the same pile now. Inside draw, it is called pile.
coach: (?<![.\w])sample\( => sample belongs to random, so say random.sample.
coach: choices\( => choices puts each slip back into the pile, so one slip may come twice. sample does not.
coach: shuffle\( => Shuffling is fair too, but it draws other slips. Take random.sample, so that yours can be compared.
coach: ^(?![\s\S]*(random\.sample|\.sample\())[\s\S]*sorted\(\s*pile\s*\)\s*\[ => Those are the five oldest. The first of a list are no sample, whichever end you take.
coach: ^(?![\s\S]*\.sample\() => Chance has no say here yet. Let random.sample draw.
coach: \[\s*:\s*5\s*\][\s\S]*sample|sample\([^)]*\[\s*:\s*5 => You cut the pile down to five first, and then chance has nothing left to choose. Draw from the whole pile.
coach: ^(?![\s\S]*seed\() => Without a seed, each run draws other slips, and nobody can repeat yours.
coach: seed\([^)]*\)[\s\S]*def\s+draw => You set the seed once, for both piles. Set it inside draw, so that each pile can be drawn again alone.
coach: sample\([\s\S]*seed\( => The seed comes too late, because the slips are drawn already. Set it before the draw.
coach: def\s+draw(?![\s\S]*return) => draw hands nothing back, so you see None. Give the slips back with return.
coach: ^(?![\s\S]*pile\.sort\()[\s\S]*sample\(\s*pile\b => Chance chose, but from a pile that nobody sorted. In another order, the same seed draws other slips.
coach: ^(?![\s\S]*(drawn|sample)\.sort)[\s\S]*return\s+(drawn|random\.sample) => Winnie wants her five slips in order. Sort what you hand back.
syntax: \(\s*sorted\(\s*pile\s*\)\s*,\s*5\s*\n => A round bracket is still open. Each ( needs its partner.
syntax: \)\s+5 => Put a comma between the pile and the 5.
miss: Four steps for each pile: sort it, set the seed to 7, draw five with random.sample, and sort what came out.
hint: The example has all steps but one: its numbers were in order already.
```

### Give the weight back

Now for the whole drawer. Winnie checks 50 slips of each pile. So a phone slip had a better chance to be drawn than a web slip. If you throw the two handfuls together, the phone counts for half, and it is only a tenth. So give each pile its [[weight]] back.

```widget scene id=weigh-back
title: One slip stands for many
step: Two piles. One is nine times the other.
  tile web "900 slips"
  tile phone "100 slips"
step: Winnie checks 50 of each.
  meter "web checked" 50/900 new
  meter "phone checked" 50/100 new
step: So each checked web slip stands for 18, and each phone slip for 2.
  tile web "one for 18"
  tile phone "one for 2"
```

```widget cell id=weigh-the-piles
lang: python
title: Give the piles their weight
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
reject:
  web_wrong, phone_wrong = 2, 15
  share = (web_wrong / 50 + phone_wrong / 50) / 2
  print(round(share, 3))
reject:
  web_wrong, phone_wrong = 2, 15
  web = 100 * web_wrong / 50
  phone = 900 * phone_wrong / 50
  share = (web + phone) / 1000
  print(round(share, 3))
reject:
  web_wrong, phone_wrong = 2, 15
  web = 900 * web_wrong / 50
  phone = 100 * phone_wrong / 50
  share = (web + phone)
  print(round(share, 3))
reject:
  web_wrong, phone_wrong = 2, 15
  web = 900 * web_wrong / 50
  phone = 100 * phone_wrong / 50
  share = web + phone / 1000
  print(round(share, 3))
reject:
  web_wrong, phone_wrong = 2, 15
  web = 900 * web_wrong
  phone = 100 * phone_wrong
  share = (web + phone) / 1000
  print(round(share, 3))
reject:
  web_wrong, phone_wrong = 2, 15
  web = 900 * web_wrong / 50
  phone = 100 * phone_wrong / 50
  share = (web + phone) / 100
  print(round(share, 3))
reject:
  web_wrong, phone_wrong = 2, 15
  web = web_wrong / 900
  phone = phone_wrong / 100
  share = (web + phone)
  print(round(share, 3))
reject:
  web_wrong, phone_wrong = 2, 15
  share = (web_wrong + phone_wrong) / 1000
  print(round(share, 3))
reject:
  web_wrong, phone_wrong = 2, 15
  share = 0.9 * web_wrong + 0.1 * phone_wrong
  print(round(share, 3))
reject:
  web_wrong, phone_wrong = 2, 15
  web = 900 * web_wrong / 50
  phone = 100 * phone_wrong / 50
  share = (web + phone / 1000
  print(round(share, 3))
reject:
  print(0.066)
expect:
  0.066
coach: (100|0\.1)\s*\*\s*web_wrong|(900|0\.9)\s*\*\s*phone_wrong|(?<![1-9])2\s*\*\s*web_wrong|18\s*\*\s*phone_wrong => The two weights have changed places. The web pile is the big one.
coach: web_wrong\s*/\s*(900|100) => Winnie looked at 50 slips of each pile, not at the whole pile. So the 2 is out of 50.
coach: \(\s*web_wrong\s*\+\s*phone_wrong\s*\)\s*/\s*1000 => Nobody has looked at 1000 slips. The 2 and the 15 come from 50 each, so they stand for more than themselves.
coach: web_wrong\s*/\s*50\s*\+\s*phone_wrong\s*/\s*50 => That gives both piles the same weight. Nine slips in ten came by web.
coach: \(\s*web_wrong\s*\+\s*phone_wrong\s*\) => Half of the checked slips came by phone, but only a tenth of all slips did. So the phone counts too much here.
coach: ^(?![\s\S]*(/\s*50|/\s*100\b|18|\.0?[0-9])) => The 2 is out of 50 slips. First ask what that makes in a pile of 900.
coach: \+\s*\w+\s*/\s*1000 => The division takes only its neighbour, the phone pile. Put brackets around the sum.
coach: ^(?![\s\S]*/\s*(1000|50\s*\+))[\s\S]*phone_wrong\s*/\s*50 => web and phone hold the wrong slips of each pile. For a share, divide their sum by all 1000.
coach: (0\.9|0\.1)\s*\*\s*\w+_wrong(?!\s*/) => The weights are there. But the 2 and the 15 are counts, and you need shares: out of how many?
syntax: \([^()]*\n => A round bracket is still open. Each ( needs its partner.
miss: First ask how many wrong slips each pile holds. Then add the two, and divide by all 1000.
hint: Each web slip that Winnie checked stands for 18 slips. How many does a phone slip stand for?
```

About 7 slips in 100, then. Without the weights it was 17 in 100.

One warning. It is tempting to check only the slips that have a flag. They will tell you the precision, and nothing about what was missed. For recall, you must also look at slips without a flag.

You can now draw a sample that speaks for the whole.

### In Snowflake

`SAMPLE (10)` behind a table takes about 10 percent of the rows. `SAMPLE (10 ROWS)` takes 10 rows.

```checkpoint
choose: You check the first 50 slips of the file. Is that a fair sample?
  lang: python
  ( ) Yes, 50 is enough | The choice is what counts.
  (x) No, all may be from one week | Yes. Let chance choose.
choose: You want the recall of a check. Which slips must you look at?
  lang: python
  ( ) Only the ones with a flag | Among them you never meet a missed slip.
  (x) Also slips without a flag | Yes. That is where the missed ones are.
choose: Half of the sample came by phone, and a tenth of all slips did. Phone slips are often wrong. Without weights, your estimate is
  lang: python
  (x) far too high | Yes. The bad pile speaks too loudly.
  ( ) far too low | The bad pile has too many voices, not too few.
```

## How sure are you? {#quality.range}

The recall was 3 of 5, so 0.6. And 300 of 500 is 0.6 as well. Would you trust both alike? Five slips can be lucky, or unlucky. So never give a share alone. Give a range with it.

This function works one out. It is called the [[wilson-interval|Wilson interval]], after the man who found it. You need not follow the sums inside. Know what goes in, and what comes out.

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

```widget anatomy id=what-goes-in
lang: python
title: What goes in
code: wilson(9, 10)
because: fragment
piece: wilson( | the function | It hands back two numbers: the low end and the high end.
piece: 9 | k | How many fit. Here, 9 were found.
piece: , | the comma | Between the two counts.
piece: 10 | n | How many you looked at. A 0 stops the program: nobody looked.
piece: ) | the end | Give it counts, never a share.
```

Read the first line like this: 9 of 10 fit, and the true share probably lies between 0.6 and 0.98. That is wide. With 900 of 1000 it is 0.88 to 0.92. Ten times the sample makes the range about a third as wide.

Look at the last line too. 10 of 10 looks perfect, and still the true share may be 0.72. A clean handful is no proof of a clean drawer.

The `z=1.96` makes it a 95 percent range. It stands in the first line of the function, so you need not give it. That means: draw many samples, and make such a range from each. About 95 in 100 of the ranges will hold the true share. Yours may be one of the other five.

```widget cell id=how-sure
lang: python
title: How sure is the recall?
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
reject:
  print((0.23, 0.88))
expect:
  (0.23, 0.88)
coach: \nwilson\( => The function hands its answer back, and nobody shows it. Put print around the call.
coach: wilson\(\s*3\s*,\s*20\s*\) => 20 is all the slips. Recall looks at the wrong ones only. How many were there?
coach: wilson\(\s*3\s*,\s*4\s*\) => 3 of 4 is the precision. Recall looks at the wrong slips, and there are 5.
coach: wilson\(\s*5\s*,\s*3\s*\) => Nobody can find 5 of 3. The number that was found comes first.
coach: wilson\(\s*17\s*, => 17 of 20 is the accuracy. Recall looks at the wrong slips only.
coach: wilson\(\s*5\s*,\s*20\s*\) => 5 of 20 is the share of wrong slips. How many of those 5 did the check catch?
coach: wilson\(\s*2\s*,\s*5\s*\) => Those are the 2 that were missed. Recall counts the ones that were caught.
coach: wilson\(\s*(0?\.6|3\s*/\s*5) => The function divides for you. Give it the two counts, not the share.
coach: wilson\(\s*60\s*,\s*100\s*\) => The share is the same, but nobody has seen 100 wrong slips. Give the function the true counts.
coach: print\(\s*(3\s*/\s*5|0?\.6) => That gives the share alone. The range comes from wilson.
syntax: wilson\(\s*\d+\s+\d+ => Put a comma between the two numbers.
syntax: wilson\([^)]*\)\s*$ => print has an open bracket. Each ( needs its partner.
miss: First how many were caught, then how many there were to catch.
hint: Recall asks: of the wrong slips, how many were caught? Those are your two numbers.
```

So the recall of our check may be poor, or rather good. Five wrong slips cannot tell you more.

### What it cannot do

The range knows about luck, and about nothing else. If the sample was not fair, the range is wrong too, and it looks as neat as ever. It also does not fit a share that you have weighted, such as the one from <<sec:data:quality.sample|the two piles>>. For that, ask somebody who knows statistics.

You can now say how sure a share is, and how little ten good answers prove.

```checkpoint
choose: You checked 10 rows, and all 10 were right. What do you report?
  lang: python
  ( ) The data is clean | Of ten rows you know it. Of the others, not yet.
  (x) 10 of 10, range 0.72 to 1 | Yes. Then everybody sees how little it is.
choose: The range is too wide for you. You take a sample ten times as big. What happens to it?
  lang: python
  ( ) It gets a tenth as wide | That would be nice. It takes a hundred times the sample.
  (x) It gets about a third as wide | Yes. Being sure is dear.
choose: What does "95 percent" say about such ranges?
  lang: python
  (x) About 95 in 100 of them hold the true share | Yes, if the samples were fair.
  ( ) 95 percent of the slips are right | It speaks of the ranges, not of the slips.
```

## Winnie and Cuthbert disagree {#quality.agree}

The truth came from Winnie. What if she is wrong? Her father has judged the same 20 slips, without seeing her answers. That matters: whoever sees an answer first tends to agree with it. His answers are in the column `father`, 1 for wrong and 0 for right.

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

They agree on 13 good slips and on 4 wrong ones. That is 17 of 20, or 0.85. The number looks familiar, and so does the question. Compared with what?

### Agreement by luck

Two people can agree without reading a word. Say there are 10 slips. One person calls 4 of them wrong, by throwing dice. Another calls 5 wrong, in the same way.

- Of the 4 slips that the first calls wrong, the second calls about half wrong too: 2 slips.
- Of the 6 that the first calls right, the second calls about half right: 3 slips.

So they agree on about 5 of 10, and nobody has read anything. That is [[chance-agreement|agreement by luck]]. In shares, it goes like this:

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

### What is left without luck

[[kappa|Cohen's kappa]] takes the luck away: `(agree - luck) / (1 - luck)`. On top stands how far the two got beyond luck, and below, how far they could have got. A 1 means that they agree on everything. A 0 means no better than luck, and below 0 it is worse than luck.

```widget cell id=more-than-luck
lang: python
title: More than luck?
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
reject:
  n = 20
  agree = (4 + 13) / n
  luck = (5 * 6) / (n * n)
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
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
reject:
  n = 20
  agree = (4 + 13) / n
  luck = 5 / n + 6 / n
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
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
reject:
  n = 20
  agree = (4 + 13) / n
  luck = 4 / n * 13 / n
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reject:
  n = 20
  agree = (4 + 13) / n
  luck = 4 / n + 13 / n
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reject:
  n = 20
  agree = (4 + 13) / n
  luck = 5 * 6 + 15 * 14
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reject:
  n = 20
  agree = (4 + 13) / n
  luck = (5 * 6 + 15 * 14) / n
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reject:
  n = 20
  agree = (4 + 13) / n
  luck = 5 * 6 / n * n + 15 * 14 / n * n
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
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
reject:
  n = 20
  agree = (4 + 13) / n
  luck = (5 * 6 + 15 * 14 / (n * n)
  kappa = ((agree - luck)
           / (1 - luck))
  print(agree, round(luck, 3),
        round(kappa, 3))
reject:
  print(0.85, 0.6, 0.625)
expect:
  0.85 0.6 0.625
coach: luck\s*=\s*0?\.5\b => Half would be right if each said wrong for half of the slips. Winnie did so for 5 of 20, and Cuthbert for 6.
coach: \b4\s*/\s*n\s*\*\s*5\b|\b6\s*/\s*n\s*\*\s*5\b => Those are the numbers of the example. Here Winnie has 5 of 20, and Cuthbert 6.
coach: luck\s*=\s*[(]?\s*4\b|\b4\s*\+\s*13[\s\S]*4\s*\+\s*13|\b4\s*/\s*n\s*[*+]\s*13|both_wrong\s*=\s*4\s*/\s*n\s*\n => 4 and 13 are what they did agree on. For luck you need how often each of them said wrong: 5 and 6.
coach: \b5\s*/\s*n\s*\*\s*5\s*/|\b15\s*/\s*n\s*\*\s*15|\b5\s*\*\s*5\b => That is Winnie beside Winnie. Take one number from each reader.
coach: \b5\s*/\s*n\s*\*\s*14|\b15\s*/\s*n\s*\*\s*6|\b5\s*\*\s*14\b|\b15\s*\*\s*6\b => That is the luck of saying different things. They agree if both say wrong, or if both say right.
coach: \b5\s*/\s*n\s*\+\s*6 => Both must say wrong for the same slip. So take the share of a share, with *, as in the example.
coach: both_wrong\s*\*\s*both_right => A slip cannot be called wrong by both and right by both. Those are two ways to agree, so add them.
coach: /\s*n\s*\*\s*n => That divides by n and then takes it times n again. For a share of a share, divide twice.
coach: 5\s*\*\s*6(?![\s\S]*(n\s*\*\s*n|n\s*\*\*|400)) => Luck is a share, so it stays below 1. Divide by n once for each reader, so twice.
coach: luck\s*=\s*both_wrong\s*\n|^(?![\s\S]*(14|1\s*-\s*\w+\s*\)\s*\*|n\s*-\s*6))[\s\S]*\b5\s*(/\s*n\s*)?\*\s*6 => That is the luck of saying wrong together. They can also say right together: 15 of 20, and 14 of 20.
coach: luck\s*=\s*both_right\s*\n => That is the luck of saying right together. They can also say wrong together.
syntax: luck\s*=\s*\([^\n]*\n => Count the round brackets in the line of luck. One of them has no partner.
miss: Luck has two parts: both say wrong, or both say right. Work out each share, and add them.
hint: The example does the same for 4 and 5 of 10. Take 5 and 6 of 20.
```

Kappa is for two people who judge the same things. And there is one case that it cannot judge:

```widget predict id=p-one-word
lang: python
title: Two people, one word
prompt: Both readers call every slip right. So they agree on all, and luck is 1 as well. What does this give?
code:
  agree, luck = 1.0, 1.0
  print((agree - luck)
        / (1 - luck))
option: 1.0
  why: They agree on everything, true. But look at what stands below the line.
option: 0.0
  why: On top stands 0. But look at what stands below the line.
option: It stops with an error (x)
  why: Yes. 1 - luck is 0, and nobody can divide by 0. Kappa is not defined here.
```

If wrong slips are rare, kappa can be low although the two nearly always agree. So show both numbers, and the table of the four counts.

And agreement is not truth. Two people can share a mistake. If they agree too little, do not count votes. Sit down together, and write the rule more clearly: when is a slip wrong? Then take new slips, and let both judge again.

You can now measure whether two people see the same thing.

```checkpoint
choose: May Cuthbert see Winnie's answers before he gives his own?
  lang: python
  (x) No | Yes, no. He would lean towards hers, and you would measure that.
  ( ) Yes, it saves time | It saves time, and the number is worth nothing.
choose: Kappa is 0. What does that tell you?
  lang: python
  ( ) They never agree | They may agree on many slips.
  (x) They agree no more than luck would | Yes. You could throw dice.
choose: Two people agree on every slip. Are their answers true?
  lang: python
  ( ) Yes, two cannot be wrong | They can, if both misread the same rule.
  (x) Not surely | Yes. Agreement is one thing, and truth another.
```

## Judge the judge {#quality.workshop}

Old Mr Ludlam, who rented out pianos, has retired. The Wimpernels have taken over his customers, and now some people stand in the list twice. A new program looks for them. It takes two customers at a time. `said` is 1 if it calls them the same person. Winnie has rung them up, and `truth` is what she found.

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

`WITH` <<sec:sql:mas.cte|makes a small table>>, here with 12 pairs. The positive is now a pair that is one and the same customer.

### How good is the program?

Your first idea may be accuracy. But in a long list, nearly all pairs are two different people. A lazy program would be right about each of those. You know <<sec:data:quality.accuracy|what that is worth>>. So give the two numbers of <<sec:data:quality.precision-recall>> in its place, precision first. Here `said` stands for the flag, and `truth` for the paper.

```widget cell id=ws6-doubles
lang: sql
title: The same customer?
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
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(truth), 2) AS prec, ROUND(1.0 * SUM(said AND truth) / SUM(said), 2) AS recall FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(SUM(said AND truth) / SUM(said), 2) AS prec, ROUND(SUM(said AND truth) / SUM(truth), 2) AS recall FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT 1.0 * SUM(said AND truth) / SUM(said), 1.0 * SUM(said AND truth) / SUM(truth) FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / COUNT(*), 2) AS prec, ROUND(1.0 * SUM(said AND truth) / COUNT(*), 2) AS recall FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / COUNT(said), 2) AS prec, ROUND(1.0 * SUM(said AND truth) / COUNT(truth), 2) AS recall FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said = truth) / SUM(said), 2) AS prec, ROUND(1.0 * SUM(said = truth) / SUM(truth), 2) AS recall FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(said), 1) AS prec, ROUND(1.0 * SUM(said AND truth) / SUM(truth), 1) AS recall FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(said), 2) FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(AVG(truth), 2), ROUND(AVG(said), 2) FROM pairs WHERE said;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(AVG(truth), 2), ROUND(AVG(said), 2) FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(said), 2) FROM pairs UNION ALL SELECT ROUND(1.0 * SUM(said AND truth) / SUM(truth), 2) FROM pairs;
reject: SELECT 0.67, 0.8;
expect:
  0.67 | 0.8
coach: [Uu][Nn][Ii][Oo][Nn]|;\s*[Ss][Ee][Ll][Ee][Cc][Tt] => One row with two columns: put both behind one SELECT, with a comma between them.
coach: ^(?![\s\S]*([Ff][Ii][Ll][Tt][Ee][Rr]|[Ff][Rr][Oo][Mm]\s+pairs[\s\S]*[Ff][Rr][Oo][Mm]\s+pairs))[\s\S]*[Ww][Hh][Ee][Rr][Ee] => WHERE leaves the same pairs for both numbers. Precision and recall need different ones.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+[Rr][Oo][Uu][Nn][Dd]\s*\(\s*[Aa][Vv][Gg]\s*\(\s*said\s*=\s*truth\s*\) => That is the accuracy. It also counts the pairs that were rightly left alone.
coach: said\s*=\s*truth|truth\s*=\s*said => The = also counts the pairs that both left alone. On top belong the pairs that both named.
coach: ^(?![\s\S]*(\d\.\d|[Cc][Aa][Ss][Tt]|[Aa][Vv][Gg]|[Tt][Oo][Tt][Aa][Ll]))[\s\S]*/ => Whole number by whole number gives a whole number. Put 1.0 * in front.
coach: /\s*[Ss][Uu][Mm]\s*\(\s*truth\s*\)[\s\S]*/\s*[Ss][Uu][Mm]\s*\(\s*said\s*\) => Precision first: of the pairs it named, how many were real?
coach: /\s*[Cc][Oo][Uu][Nn][Tt] => That divides by all 12 pairs. Precision is out of the named ones only.
coach: ^(?![\s\S]*[Rr][Oo][Uu][Nn][Dd]) => The task wants 2 digits. Put ROUND around each share.
coach: \)\s*,\s*[013-9]\s*\) => The task wants 2 digits, so ROUND gets a 2.
coach: ^(?![\s\S]*,\s*\d\s*\)\s*([Aa][Ss]|,|[Ff][Rr][Oo][Mm])) => ROUND without a 2 gives whole numbers. Tell it how many digits.
coach: [Aa][Vv][Gg]\s*\(\s*(truth|said)\s*\)(?!\s*[Ff][Ii][Ll][Tt][Ee][Rr]) => Each AVG takes all 12 pairs now. Precision is out of the named ones, and recall out of the real ones.
miss: Precision is out of the pairs that the program named, and recall out of the real ones.
hint: A bottom of COUNT(*) is never right here.
```

### When there is nothing to count

Winnie wants the two numbers every month, so they go into a function. In a quiet month the program names nobody. In a good one, there is nothing to find. Both times something is <<sec:data:quality.cost|not defined>>, and the function must say so with `None`. Keep the two apart. One number may be missing while the other is there.

```widget cell id=ws6-never-flags
lang: python
title: Nothing to divide by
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
reject:
  print((0.67, 0.5))
  print((1.0, 1.0))
  print((None, 0.0))
  print((0.0, None))
  print((None, None))
expect:
  (0.67, 0.5)
  (1.0, 1.0)
  (None, 0.0)
  (0.0, None)
  (None, None)
coach: ['\"]None['\"] => In quote marks, None is a word of four letters. Take the marks away, and it means: no value.
coach: (precision|recall)\s*=\s*0\b|else\s+0\b|return\s+0\b => 0 out of something is bad news. Here there was nothing to divide by, so nobody can say.
coach: return\s+None\s*\n => Hand back two values each time. One of the two may be None while the other is a number.
coach: ==\s*0\s+or\b|return\s+None,\s*None => One gap wipes out both numbers here. With no flag at all, there may still be a recall. Ask for each alone.
coach: if\s+(not\s+)?caught\s*(:|==|>|and\b) => 0 of 16 is a true 0, and no gap. Test the whole sum that you divide by.
coach: if\s+(not\s+)?(alarms|missed)\s*(:|==|>) => With 1 caught and no false alarm, precision is 1.0. Test the whole sum that you divide by.
coach: return\s+recall => Precision comes first, then recall.
coach: return\s+precision\s*\n => Hand back both numbers, with a comma between them.
coach: return\s*\[ => Hand the two back with a comma between them, and without square brackets.
coach: \belif\b => elif asks only after a no. Each number needs an if of its own.
coach: =\s*none\b => None begins with a capital letter.
coach: \)\s*,\s*[013-9]\s*\) => The task wants 2 digits.
coach: ^(?![\s\S]*return)|print\(\s*precision => The function shows its numbers, but it hands nothing back. Use return.
coach: ^(?![\s\S]*(None|precision\s*=\s*(recall|\S\W|\d)))[\s\S]*\bif\b => After a no, one of the names has no value yet. Give both of them None before you ask.
coach: ^(?![\s\S]*(None|\bif\b|\btry\b)) => Python cannot divide by 0. Ask before each division whether there is anything to divide by.
coach: round\(\s*precision => round needs a number, and it stops at None. So round only where you have divided.
coach: if\s+caught\s*\+\s*alarms:[\s\S]*if\s+caught\s*\+\s*alarms: => Both questions look at the alarms. Recall is divided by caught and missed together.
coach: ^(?![\s\S]*recall\s*=\s*None)[\s\S]*precision\s*=\s*None => If the second if says no, recall has no value yet. Give it None at the start as well.
coach: ^(?![\s\S]*round\() => The gaps are right. Now round each share to 2 digits, where you divide.
syntax: \bif\b[^:\n]*\n => A line with if ends in a colon.
miss: Ask once for each number: is there anything to divide by? If not, it is None.
hint: if treats a sum of 0 as a no.
```

### The pile that nobody looks at

Another program looks for bad rows in a table of 5000. It put a flag on 200 of them and left the rest alone. Nobody can read them all. So there are two samples, one from each pile: 50 rows with a flag, and 100 without. To get the recall, <<sec:data:quality.sample|weigh the piles>>: work out the bad rows in each. The quiet pile is large, so its small share matters. Take the ends of <<sec:data:quality.range|its range>> too. (The other sample has a range as well. We leave it out here.)

```widget cell id=ws6-quiet-pile
lang: python
title: What the check never named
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
reject:
  print(0.02, 256, 0.62)
  print(0.0055, 186, 0.86)
  print(0.07, 496, 0.32)
expect:
  0.02 256 0.62
  0.0055 186 0.86
  0.07 496 0.32
coach: bad_quiet\s*=\s*2\s*\n => 2 is the count among 100 rows. The quiet pile has 4800.
coach: bad_quiet\s*=\s*(100\s*\*\s*share|share\s*\*\s*100) => That is the sample of 100 again. The quiet pile has 4800 rows.
coach: bad_quiet\s*=\s*(5000\s*\*\s*share|share\s*\*\s*5000) => 200 of the 5000 have a flag, so 4800 are left.
coach: bad_quiet\s*=\s*(flagged\s*\*\s*share|share\s*\*\s*flagged|200\s*\*\s*share) => That is the pile with the flags. This share was found in the other pile.
coach: bad_quiet\s*=\s*[(]?(quiet|4800)\s*(\*\s*2\s*/\s*100|\*\s*0?\.0\d+|/\s*50) => That share is the same in each round. Take the name share, which changes.
coach: bad_quiet\s*=\s*(quiet|4800)\s*/\s*share => A share of a pile is smaller than the pile. So take it times the share.
coach: bad_quiet\s*=\s*(share|quiet|2\s*\*\s*share)\s*\n => You need a number of rows: a share, and the size of the pile it was found in.
syntax: \b(quiet|share|4800)\s+(quiet|share|4800)\b => Python does not take two names side by side. Put the sign for times between them.
miss: Only bad_quiet needs a change. How many rows are in the quiet pile, and what share of them is bad?
hint: bad_flagged does the same for the other pile.
```

The recall is about 0.62, but it may well be 0.32 or 0.86. All that hangs on 2 bad rows among 100. A report that says only "0.62" hides this.

### A word that is rarely used

Two readers have judged 100 rows, and they agree on 90. That sounds fine. But bad rows are rare, so two people who say "fine" nearly every time agree nearly every time. Work out kappa, as in <<sec:data:quality.agree>>. Count first how often each reader said bad. The rows that both named belong to both.

```widget cell id=ws6-one-label
lang: python
title: A rare word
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
reject:
  print(0.9, 0.23)
expect:
  0.9 0.23
coach: \bluck\s*=\s*0?\.\d => That luck belongs to other readers. These two rarely say bad, so work it out from their own counts.
coach: \ba\s*=\s*first\s*\n|\ba,\s*b\s*=\s*first\s*,|first\s*/\s*n\s*\*\s*second|first\s*\*\s*second => The first reader said bad 6 times, not 4. Count the 2 that both named, for each of them.
coach: both\s*/\s*n\s*\*\s*neither|both\s*\*\s*neither => Those are the rows they did agree on. For luck, count how often each said bad.
coach: agree\s*-\s*luck\s*/\s*\( => The division goes first here, and takes only luck with it. Put brackets around agree - luck.
coach: kappa\s*=\s*[(]?\s*agree\s*-\s*luck\s*\)?\s*\n => That is how far they are above luck. Now divide it by the most that is possible, 1 - luck.
coach: \ba\s*\*\s*b\s*/\s*n\s*\n => Luck is a share, so it stays below 1. Divide by n once for each reader, so twice.
coach: luck\s*=\s*both_bad\s*\n => That is the luck of saying bad together. They say fine together much more often.
coach: luck\s*=\s*both_fine\s*\n => That is the luck of saying fine together. They can also say bad together.
coach: print\([^\n]*kappa[^\n]*,\s*(round\()?\s*agree|print\(\s*round\(\s*kappa[^\n]*\n\s*round\(\s*agree => Agreement comes first, then kappa.
coach: print\([^\n]*\n\s*print\( => Put both numbers into one print, with a comma between them.
coach: print\(\s*round\(\s*kappa\s*,\s*2\s*\)\s*\)\s*$ => Kappa is there. Print the agreement in front of it.
coach: print\(\s*[\'"] => Print the two numbers only, without words.
coach: print\([^\n]*\n?\s*round\(\s*luck => Nobody asked for luck. Print agreement and kappa.
coach: print\(\s*agree\s*,\s*kappa => The task wants both numbers rounded to 2 digits.
coach: ^(?![\s\S]*kappa) => Agreement is there. For kappa you need luck, and so how often each reader said bad.
syntax: \(\s*1\s*-\s*luck\s*\n => A round bracket is still open. Each ( needs its partner.
miss: First count how often each reader said bad. Then comes luck, then kappa.
hint: The first reader said bad for the 2, and for 4 more.
```

You can now measure a program, and also the people who judge it.

```checkpoint
choose: The recall lies between 0.32 and 0.86. What helps?
  lang: python
  ( ) Check more rows with a flag | They hide what was missed.
  (x) Check more rows without a flag | Yes. There you know too little.
choose: Agreement is 0.9, and kappa is 0.23. What do you report?
  lang: python
  ( ) Only 0.9 | It hides how much was luck.
  ( ) Only 0.23 | It hides that they agree on 90 rows of 100.
  (x) Both, and the four counts | Yes. Then everybody can judge.
```
