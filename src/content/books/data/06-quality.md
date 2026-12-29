## Compared with what? {#quality.truth}

Winnie Wimpernel hires out musical instruments. Every hire has a slip of its own: who, what, and for how long. Customers fill it in on the web, or ring up, and then Winnie types it. Some slips are wrong.

So a program reads each slip, and puts a flag on it if it looks wrong. Such a program is a <<sec:data:checks.query|check>>. How good is it?

Read these SQL pages first: <<sec:sql:intro.calculating|sums>>, <<sec:sql:ama.aggregates|SUM and AVG>>, <<sec:sql:ama.case|CASE>>, <<sec:sql:int.groups|GROUP BY>> and <<sec:sql:exp.union|UNION ALL>>, and for the last page <<sec:sql:mas.cte|WITH>>. From 6.4 on, also chapters 1 to 3 of the <<sec:python:beg.program|Python book>>, <<sec:python:int.comprehensions|lists in one line>> and <<sec:python:int.formatting|round>>.

### First the truth

Compared with what? Somebody must know which slips really are wrong. So Winnie drew 20 old slips out of a hat, and compared each with the signed paper. What she found is the [[truth]]. The table `audit` has a row for each slip:

- `id`: the number of the slip, `B01` to `B20`
- `flagged`: 1 if the check put a flag on it, else 0
- `wrong`: 1 if the slip differs from the paper, else 0
- `score` and `father`: both come later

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

Four rows, so four kinds of slip. Each has a short name and a long one. The long one starts from what you look for: the [[positive]], here a wrong slip.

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

In SQLite, 1 means yes and 0 means no, so `WHEN flagged` is a whole question. The first yes wins, so ask the narrow one first.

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

That sounds good. But compared with what?

### The lazy check

Meet a check that never flags anything. It reads no slip and costs nothing. Fermata, the goat, could do the work, and she would eat the slips as well. How often is she right? Her answer is always 0, so she is right each time the paper says 0 too.

```widget cell id=lazy-check
lang: sql
title: Ours against the lazy one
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
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(wrong) AS lazy FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(flagged = 0) AS lazy FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(flagged = 0 AND wrong = 0) AS lazy FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, SUM(wrong = 0) AS lazy FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, COUNT(wrong = 0) AS lazy FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, SUM(wrong = 0) / COUNT(*) AS lazy FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(0) AS lazy FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(wrong) = 0 AS lazy FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(father = 0) AS lazy FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(wrong = 0) AS lazy FROM audit WHERE wrong = 0 GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) FROM audit GROUP BY summer; SELECT id > 'B10' AS summer, AVG(wrong = 0) FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(wrong = 0) AS lazy, AVG(flagged = wrong) AS ours FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) * 100 AS ours, AVG(wrong = 0) * 100 AS lazy FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(wrong = 0) AS lazy FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(lazy = wrong) AS lazy FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, 0.75 AS lazy FROM audit GROUP BY summer;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, 0.7 AS lazy FROM audit GROUP BY summer;
reject: SELECT AVG(flagged = wrong) AS ours, AVG(wrong = 0) AS lazy FROM audit;
reject: SELECT id > 'B10' AS summer, AVG(flagged = wrong) AS ours, AVG(wrong = 0) AS lazy FROM audit GROUP BY wrong;
reject: SELECT id > 'B10' AS summer, AVG(flagged AND wrong) AS ours, AVG(wrong = 0) AS lazy FROM audit GROUP BY summer;
reject: SELECT 0, 0.8, 0.7 UNION SELECT 1, 0.9, 0.8;
expect:
  0 | 0.8 | 0.7
  1 | 0.9 | 0.8
coach: \bfather\b => father is what Cuthbert said. The paper stands in the column wrong.
coach: ;\s*[Ss][Ee][Ll][Ee][Cc][Tt]|[Uu][Nn][Ii][Oo][Nn] => One SELECT is enough: put both shares behind it, with a comma between them.
coach: ^(?![\s\S]*[Gg][Rr][Oo][Uu][Pp]) => Without GROUP BY, all 20 slips go into one row. Leave the first and last line alone.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]\s+(wrong|flagged) => The two rows are spring and summer. Leave GROUP BY summer as it was.
coach: \*\s*100|100\s*\* => Leave out the 100. The page shows shares, such as 0.85.
coach: [Ww][Hh][Ee][Rr][Ee] => WHERE throws slips away. Each share is out of all 10 slips of its half.
coach: \blazy\s*=|=\s*lazy\b => No column holds the lazy answers. They are all 0, so write the 0 yourself.
coach: ,\s*0?\.\d+\s*([Aa][Ss]|,|[Ff][Rr][Oo][Mm]) => A typed number is the same for both halves. Let SQL work it out from the column wrong.
coach: [Aa][Vv][Gg]\s*\(\s*0\s*\) => That is the average of what the lazy check says. Compare its 0 with the paper, slip by slip.
coach: [Aa][Vv][Gg]\s*\(\s*wrong\s*\)\s*= => That compares the whole average, once. Put the = into the brackets, so that each slip is asked.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*[(]?\s*(wrong|[Nn][Oo][Tt]|0) => COUNT counts a 0 as well as a 1, so every slip. AVG gives the share.
coach: ^(?![\s\S]*\d\.\d)[\s\S]*[Ss][Uu][Mm][^,]*/ => A whole number divided by a whole number drops the rest. AVG does not.
coach: [Ss][Uu][Mm]\s*\(\s*(wrong\s*=\s*0|[Nn][Oo][Tt]\s+wrong|0\s*=\s*wrong)\s*\)\s*([Aa][Ss]|,|[Ff][Rr][Oo][Mm]) => SUM counts the slips that the lazy check gets right. The task wants the share.
coach: ([Aa][Vv][Gg]\s*\(\s*(wrong|0|[Nn][Oo][Tt])|1\s*-)[\s\S]*,\s*[Aa][Vv][Gg]\s*\(\s*flagged\s*=\s*wrong => Our own check comes first, then the lazy one.
coach: flagged\s+[Aa][Nn][Dd]\s+wrong\s*\)|wrong\s+[Aa][Nn][Dd]\s+flagged\s*\) => AND counts the caught slips only. Our check also gets the good slips right. Leave flagged = wrong.
coach: wrong\s*=\s*0\s+[Aa][Nn][Dd]|[Aa][Nn][Dd]\s+wrong\s*=\s*0|flagged\s*=\s*0\s+[Aa][Nn][Dd] => The lazy check does not know our flags, so leave flagged out of its column.
coach: ,[^,]*[Aa][Vv][Gg]\s*\(\s*(flagged\s*=\s*0|[Nn][Oo][Tt]\s+flagged|0\s*=\s*flagged) => That says how often our check stayed quiet. Compare with the paper, in the column wrong.
coach: ,\s*[Aa][Vv][Gg]\s*\(\s*wrong\s*(\)|=\s*1|<>\s*0|!=\s*0) => That is the share of wrong slips. The lazy check is right about all the others.
coach: ^(?![\s\S]*flagged) => The share of our own check is missing. It goes in front of the lazy one.
coach: ^[^,]*,[^,]*flagged\s*=\s*wrong\s*\)[^,]*[Ff][Rr][Oo][Mm] => The share of the lazy check is missing. It goes behind ours.
miss: In each row: the half, our share, the lazy share. The lazy check always says 0. How often does the paper?
hint: Ours compares flagged with wrong. The lazy check always has 0 for flagged.
```

From spring to summer, our check went from 0.8 to 0.9. But the lazy one rose by the same amount, and it found nothing. In summer, fewer slips were wrong, that is all.

Of all 20 slips, 5 are wrong, so the lazy check gets 0.75. The share of what you look for is the [[base-rate|base rate]], here 0.25. The smaller it is, the better the lazy check looks.

```widget predict id=p-always-fine
lang: sql
title: A thousand parcels
prompt: Of 1000 parcels, 20 are damaged. A checker always says "fine". What is his accuracy?
code:
  SELECT (1000 - 20) / 1000.0
    AS accuracy;
answer: 0.98
wrong: .98 => The same number. SQL shows a 0 in front.
wrong: 0,98 => The same number. SQL writes a point: 0.98.
wrong: 98% => Right, in percent. Now write it as a share, between 0 and 1.
wrong: 98 percent => Right, in percent. Now write it as a share, between 0 and 1.
wrong: 0.02 => That is the share of damaged ones.
wrong: 980 => So many he gets right. For a share, divide by 1000.
wrong: 98 => That is in percent. The query gives a share.
wrong: 0 => He is right about each good parcel.
why: He is right about 980 of 1000. And he never finds a damaged one.
```

So never show an accuracy alone. Put the lazy check beside it. Accuracy is a fair number if about half of the slips are wrong, and both kinds of mistake cost the same. That is rare.

You can now work out accuracy, and say when it flatters.

### In Snowflake

In [[snowflake|Snowflake]], `COUNT_IF(flagged = wrong)` counts the rows for which a test is true. Use it there in place of `SUM(flagged = wrong)`. If no row fits, its documentation promises `NULL`, and not 0. So write `COALESCE(COUNT_IF(...), 0)`, with <<sec:sql:exp.coalesce|COALESCE>>.

```checkpoint
choose: Why does accuracy flatter a check for wrong slips?
  (x) Most slips are right, and saying so is no work | Yes. The big, quiet box lifts the number.
  ( ) It leaves out the slips without a flag | It counts them. That is what lifts it.
choose: A report says: "Our check is 97 percent accurate." What do you ask first?
  ( ) How to get to 100 percent | You do not know yet what the 97 are worth.
  (x) What a check would get that never flags anything | Yes. It may well be 98.
```

## Two questions {#quality.precision-recall}

Winnie has to look into every flag. She asks: "Is a flag worth my time?" Her father Cuthbert pays for the slips that go wrong. He asks: "Did you find them all?" So each question gets a number of its own.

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

People mix the two up all the time. Say aloud what stands below the line: "of the flagged" for precision, and "of the wrong" for recall.

The 14 slips that were left alone lift the accuracy, even of a check that finds nothing. Precision and recall do not count them.

```widget scene id=two-meters
title: The same three, twice
step: Three slips were caught.
  tile caught 3
step: Precision asks about the 4 flags.
  tile caught 3
  meter "of the flagged" 3/4 new
step: Recall asks about the 5 wrong slips.
  tile caught 3
  meter "of the flagged" 3/4
  meter "of the wrong" 3/5 new
```

### Flag everything

What if a nervous check puts a flag on every slip? Every wrong one is caught, and Winnie has to look into all the others for nothing.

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
  why: Yes. It finds all, but 15 of its 20 flags are for nothing.
option: prec | 1 | recall | 0.25
  why: The other way round: it misses nothing.
option: prec | 1 | recall | 1
  why: But look at its false alarms.
option: prec | 0.75 | recall | 1
  why: Only 5 of the 20 are wrong.
```

So recall alone is worth little. Precision alone is no better: a check that puts one single flag, and is right, has a full 1. Always show both.

In the task, `* 1.0` is there because SQLite divides <<sec:sql:intro.calculating|whole numbers into whole numbers>>. Without it, 3 divided by 4 is 0.

```widget cell id=both-measures
lang: sql
title: Precision and recall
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
reject: SELECT SUM(flagged AND wrong) * 1.0 / 4 AS prec, SUM(flagged AND wrong) * 1.0 / SUM(wrong) AS recall FROM audit;
reject: SELECT SUM(flagged AND wrong) * 1.0 / SUM(flagged) AS prec, SUM(flagged AND wrong) * 1.0 / 5 AS recall FROM audit;
reject: SELECT SUM(flagged AND wrong) * 1.0 / SUM(flagged) AS prec, 0.6 AS recall FROM audit;
reject: SELECT AVG(wrong) FILTER (WHERE flagged), AVG(flagged) FILTER (WHERE wrong) FROM audit;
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
coach: /\s*[Cc][Oo][Uu][Nn][Tt][\s\S]*/\s*[Cc][Oo][Uu][Nn][Tt] => Both are out of all 20 slips now. Precision looks at the flagged ones, recall at the wrong ones.
coach: /\s*[Cc][Oo][Uu][Nn][Tt] => One of the two is still out of all 20 slips. Which slips does it look at?
miss: Precision first, then recall. What stands below the line in each?
hint: flagged is 1 or 0, so SUM can count the flags.
```

You can now say how far to trust a flag, and how much a check finds.

```checkpoint
choose: The check starts to raise many more false alarms. Which number falls?
  (x) Precision | Yes. More flags, but no more caught slips.
  ( ) Recall | It looks at the wrong slips only, and they do not change.
choose: The check misses more wrong slips. Which number surely falls?
  ( ) Precision | It may fall, but it need not.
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

`for score, wrong in slips` <<sec:python:ama.tuples|takes each pair apart>>. The list `flagged` keeps the 1 or 0 of each slip that has a flag. So `len` counts the flags, and `sum` the caught ones. And <<sec:python:int.formatting|round>> leaves 2 digits.

Each line shows the limit, precision and recall. The 5 is the number of wrong slips.

Raise the limit, and precision goes up here, while recall goes down. Mostly, you pay for one with the other.

With limit 4, nobody gets a flag. Precision would be 0 divided by 0. That is not defined, so the program says `None`. A 0 would be a lie, and so would a 1.

```widget scene id=limit-moves
title: The limit comes down
step: Count the slips by their score. With limit 3, the marked row has a flag: two caught slips, and no false alarm.
  table slips score wrong right
    3 2 0 read
    2 1 1
    1 1 4
    0 1 10
step: Limit 2 takes in one row more. One more is caught, and one false alarm comes.
  table slips score wrong right
    3 2 0 read
    2 1 1 read
    1 1 4
    0 1 10
step: Limit 1. One more is caught, with four false alarms more.
  table slips score wrong right
    3 2 0 read
    2 1 1 read
    1 1 4 read
    0 1 10
```

### Ask what a mistake costs

Ask what happens next. After a false alarm, Winnie looks up a good slip for nothing. That takes 5 minutes. After a missed one, a cello stands in the wrong town, and that takes 30.

To count with a question, make a list with a 1 for each slip that fits, and ask for its `len`.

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
coach: missed\s*\+=\s*30|=\s*missed\s*\+\s*30|\[\s*30\s+for => The last line takes missed times 30 already. So add 1 for each missed slip, not 30.
coach: ^(?![\s\S]*\n +missed\s*=)[\s\S]*\nmissed\s*=\s*0 => missed starts at 0 only once, so each limit goes on counting where the last one stopped. Set it to 0 inside the loop.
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
coach: alarms\s*\*\s*5\s*, => Those are the two kinds of minutes, side by side. Leave the last line as it was: it adds them with +.
coach: print\([^\n]*\n?[^\n]*[\'"] => The task wants two numbers in each line, the limit and its minutes. Leave out the words.
syntax: \[[^\]]*$ => One [ has no partner. Look at the lines behind missed: the ] comes before the round bracket.
syntax: limit\s*\n?\s*(not\s+)?wrong => Two questions stand side by side. Put and between them.
miss: Missed means: the slip is wrong, and its score is below the limit. Count those, once for each limit.
hint: Copy the lines that count the alarms. Then turn both questions round.
```

Limit 1 is the cheapest here, although its precision is the worst.

Reports often join precision P and recall R into one number, [[f1|F1]]: 2PR / (P + R). For the limits 1, 2 and 3 it is 0.57, 0.67 and 0.57. So F1 likes limit 2, and the minutes like limit 1. F1 does not know what a miss costs.

One more trap. You chose the limit on these 20 slips, so it probably looks better on them than it will on others. Measure it again on fresh slips.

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

There are 1000 slips in the drawer, and Winnie cannot compare them all with the paper. She will look at a few, and judge the whole by them. That works only if the handful is fair.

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

`import random` <<sec:python:exp.counter|fetches>> the tools for chance. `random.sample` draws five different numbers from 1 to 1000. (`range` stops before 1001.) `random.seed` sets the starting point of chance, the [[seed]]. The same seed gives the same draw, so others can repeat yours.

Two things can spoil that. In a list with another order, the same seed draws other slips, so sort first. And another version of Python may draw others too. So write down the ids as well.

### Small piles get lost

Of the 1000 slips, 900 came by web and 100 by phone. Draw 10 from all, and you may get no phone slip at all. So draw from each pile on its own. Such piles are called [[strata]]. Give each pile a seed of its own. With one seed for both, piles of the same size give the same places.

The task has two short piles: `W100` to `W189` came by web, and `P100` to `P109` by phone. Higher numbers are newer.

```widget cell id=draw-fairly
lang: python
title: Let chance choose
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
reject:
  print(['W106', 'W119', 'W141', 'W150', 'W183'])
  print(['P101', 'P103', 'P105', 'P106', 'P107'])
expect:
  ['W106', 'W119', 'W141', 'W150', 'W183']
  ['P101', 'P103', 'P105', 'P106', 'P107']
coach: web\s*\+\s*phone => One draw from both piles: how many of the slips came by phone? Draw from each pile on its own.
coach: random\.seed\s*= => With = you put a number where the tool was. Write random.seed(seed). Then load this page again, because Python has lost the tool.
coach: (?<![.\w])seed\( => Inside draw, seed is only a number. The tool is called random.seed.
coach: seed\([^)]*\)[\s\S]*def\s+draw => One seed at the top is fair too. But then the second draw hangs on the first. Here each pile has its own seed, so set it inside draw.
coach: seed\(\s*\) => An empty seed() starts somewhere else in each run. Hand it the seed that draw gets.
coach: seed\(\s*[\'"] => In quote marks, seed is only a word. Take the marks away, and you get the number that draw was handed.
coach: seed\(\s*\d => That is one fixed seed for both piles. draw gets a seed for each pile, and it is called seed.
coach: (sample|choices|shuffle)\([^)]*\bpile\.sort\(|(=|return)[^\n]*\.sort\( => sort() sorts the list itself, and hands back None. sorted() hands back a sorted list.
coach: random\.choice\( => choice draws one slip only. sample draws as many as you ask for.
coach: sorted\(\s*pile\s*,\s*reverse => That turns the pile round, and then the same seed draws other slips. Sort it the plain way.
coach: (sorted|sample)\(\s*(web|phone) => Both draws take the same pile now. Inside draw, it is called pile.
coach: (?<![.\w])sample\( => sample belongs to random, so say random.sample.
coach: choices\( => choices puts each slip back into the pile, so one slip may come twice. sample does not.
coach: shuffle\( => Shuffling is fair too, but it draws other slips. Take random.sample, so that yours can be compared.
coach: ^(?![\s\S]*(random\.sample|\.sample\())[\s\S]*sorted\(\s*pile\s*\)\s*\[ => Those are the five oldest. The first of a list are no sample, whichever end you take.
coach: ^(?![\s\S]*\.sample\() => Chance has no say here yet. Let random.sample draw.
coach: \[\s*:\s*5\s*\][\s\S]*sample|sample\([^)]*\[\s*:\s*5 => You cut the pile down to five first, and then chance has nothing left to choose. Draw from the whole pile.
coach: ^(?![\s\S]*(seed|Random)\() => Without a seed, each run draws other slips, and nobody can repeat yours.
coach: sample\([\s\S]*seed\( => The seed comes too late, because the slips are drawn already. Set it before the draw.
coach: def\s+draw(?![\s\S]*return) => draw hands nothing back, so you see None. Give the slips back with return.
coach: ^(?![\s\S]*(pile\.sort\(|pile\s*=\s*sorted))[\s\S]*sample\(\s*pile\b => Chance chose, but from a pile that nobody sorted. In another order, the same seed draws other slips.
coach: ^(?![\s\S]*(return\s+sorted|=\s*sorted\(\s*random))[\s\S]*5\s*\)(?![\s\S]*sort) => Winnie wants her five slips in order. Sort what you hand back.
syntax: \(\s*sorted\(\s*pile\s*\)\s*,\s*5\s*\n => A round bracket is still open. Each ( needs its partner.
syntax: \)\s+5 => Put a comma between the pile and the 5.
miss: Four steps for each pile: sort it, set its seed, draw five with random.sample, and sort what came out.
hint: The example has all steps but one: its numbers were in order already.
```

### Give the weight back

Now for the whole drawer. Winnie checks 50 slips of each pile. If you throw the two handfuls together, the phone counts for half, and it is only a tenth. So give each pile its [[weight]] back.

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
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = (web_wrong / 50 + phone_wrong / 50) / 2
      print(round(share, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 100 * web_wrong / 50
      phone = 900 * phone_wrong / 50
      share = (web + phone) / 1000
      print(round(share, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone)
      print(round(share, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = web + phone / 1000
      print(round(share, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong
      phone = 100 * phone_wrong
      share = (web + phone) / 1000
      print(round(share, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone) / 100
      print(round(share, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = web_wrong / 900
      phone = phone_wrong / 100
      share = (web + phone)
      print(round(share, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = (web_wrong + phone_wrong) / 1000
      print(round(share, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = 0.9 * web_wrong + 0.1 * phone_wrong
      print(round(share, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = 0.066
      print(round(share, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = 36 + 30
      print(round(share, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      share = (900 * 2 / 50 + 100 * 15 / 50) / 1000
      print(round(share, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone) / 1000
      print(round(share * 100, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone) / 1000 * 100
      print(round(share, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone) / 10
      print(round(share, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone) / 1000
      print(round(share, 2))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone) / 1000
  print(round(share, 3))
reject:
  for web_wrong, phone_wrong in (
          (2, 15), (15, 2)):
      web = 900 * web_wrong / 50
      phone = 100 * phone_wrong / 50
      share = (web + phone / 1000
      print(round(share, 3))
reject:
  print(0.066)
  print(0.274)
expect:
  0.066
  0.274
coach: (100|0\.1)\s*\*\s*web_wrong|(900|0\.9)\s*\*\s*phone_wrong|(?<![1-9])2\s*\*\s*web_wrong|18\s*\*\s*phone_wrong => The two weights have changed places. The web pile is the big one.
coach: web_wrong\s*/\s*(900|100) => Winnie looked at 50 slips of each pile, not at the whole pile. So web_wrong is out of 50.
coach: \(\s*web_wrong\s*\+\s*phone_wrong\s*\)\s*/\s*1000 => Nobody has looked at 1000 slips. Both counts come from 50 slips, so they stand for more than themselves.
coach: web_wrong\s*/\s*50\s*\+\s*phone_wrong\s*/\s*50 => That gives both piles the same weight. Nine slips in ten came by web.
coach: \(\s*web_wrong\s*\+\s*phone_wrong\s*\) => Half of the checked slips came by phone, but only a tenth of all slips did. So the phone counts too much here.
coach: \b36\s*\+\s*30\b => 36 and 30 are the wrong slips in the two piles, in the first round. Now write them with web_wrong and phone_wrong, and divide by all 1000.
coach: \bshare\s*=\s*0?\.\d+\s*\n|\b(2|15)\s*/\s*50 => Typed numbers cannot fit both rounds. Take the names web_wrong and phone_wrong, which change.
coach: ^(?![\s\S]*(/\s*50|/\s*100\b|18|\.0?[0-9])) => web_wrong is out of 50 slips. First ask what that makes in a pile of 900.
coach: \+\s*\w+\s*/\s*1000 => The division takes only its neighbour, the phone pile. Put brackets around the sum.
coach: (0\.9|0\.1)\s*\*\s*\w+_wrong(?!\s*/) => The weights are there. But each count is out of 50 slips, so divide it by 50 as well.
coach: /\s*1000\s*\*\s*100|share\s*\*\s*100|100\s*\*\s*(share|\()|\)\s*/\s*10\s*\n => That makes percent, or something near it. The page shows shares, such as 0.17. Divide by all 1000, and leave it at that.
coach: \)\s*/\s*100\s*\n => Your two piles are 1000 slips together, not 100. Divide by all of them.
coach: ^(?![\s\S]*/\s*(1000|50\s*\+))[\s\S]*phone_wrong\s*/\s*50 => web and phone hold the wrong slips of each pile. For a share, divide their sum by all 1000.
coach: round\(\s*share\s*(\)|,(?!\s*3\b)) => Leave the last line as it was, with 3 digits.
coach: \nprint\( => That print stands outside the loop, so it runs only once. Push it in again, under share.
syntax: \([^()]*\n\s*(print\(|\w+\s*=) => A round bracket is still open. Each ( needs its partner.
miss: First ask how many wrong slips each pile holds. Then add the two, and divide by all 1000.
hint: Each web slip that Winnie checked stands for 18 slips. How many does a phone slip stand for?
```

About 7 slips in 100, then, or 27 if the web is the bad pile. Without the weights, both came out as 17.

One warning. If you check only slips with a flag, you learn the precision, and nothing about what was missed.

You can now draw a sample that speaks for the whole.

### In Snowflake

`SAMPLE (10)` behind a table takes about 10 percent of the rows. `SAMPLE (10 ROWS)` takes 10 rows. Neither takes a seed, so write down the ids.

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

The recall was 3 of 5, so 0.6. And 300 of 500 is 0.6 as well. Would you trust both alike? Five slips can be lucky, or unlucky. So never give a share without its range.

This function works one out, the [[wilson-interval|Wilson interval]]. It is named after the man who found it. The first line <<sec:python:exp.counter|fetches>> `sqrt`, the square root. You need not follow the sums. Know what goes in, and what comes out.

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
piece: 9 | what you found | Say 9 slips that were wrong. The function calls it k.
piece: , | the comma | Between the two counts.
piece: 10 | how many you looked at | All 10 slips, right or wrong. The function calls it n. A 0 stops the program: nobody looked.
piece: ) | the end | Give it counts, never a share.
```

Say 9 of 10 slips were wrong. Then the true share probably lies between 0.6 and 0.98. That is wide. With 900 of 1000 it is 0.88 to 0.92. Ten times the sample makes the range about a third as wide, if the share stays the same and is not close to 0 or 1.

Look at the last line too. 10 of 10 looks perfect, and still the true share may be 0.72. A clean handful is no proof of a clean drawer.

The `z=1.96` makes it a 95 percent range, and you need not give it. That means: draw many samples, and make such a range from each. About 95 in 100 of the ranges will hold the true share, and yours may be one that does not. If the true share is very close to 0 or 1, it can be only about 83 or 84 in 100, for a large sample too.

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
coach: wilson\(\s*(k\s*=\s*)?3\s*,\s*(n\s*=\s*)?5\s*\) => The call is right. The task wants the range alone, the way wilson hands it back. So put nothing else into the print.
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
choose: You found 9 of 10, and the range is too wide for you. You check 100, and the share stays 0.9. What happens to the range?
  lang: python
  ( ) It gets a tenth as wide | That would be nice. For that, you need about a hundred times the sample.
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

They agree on 13 good slips and on 4 wrong ones. That is 17 of 20, or 0.85. Compared with what?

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
reject:
  print(0.85, 0.6, 0.625)
  print(0.85, 0.5, 0.7)
expect:
  0.85 0.6 0.625
  0.85 0.5 0.7
coach: one_wrong\s*,\s*two_wrong\s*=\s*\d|\b4\s*/\s*n\s*\*\s*5\b => Typed numbers cannot fit both rounds. In place of the numbers of the example, take winnie and cuthbert, which change.
coach: \bn\s*=\s*10\b|/\s*10\b => The 10 belongs to the example. These two judged 20 slips each time, and n holds that number already.
coach: ^(?![\s\S]*one_wrong\s*(,|=))[\s\S]*one_wrong => one_wrong is a name from the example, and nothing here gives it a value. In this program, the two are called winnie and cuthbert.
coach: (both_right|right)\b[\s\S]*luck\s*=\s*0?\.5\b => Now put the sum of your two parts into luck, in place of the 0.5.
coach: luck\s*=\s*0?\.5\b => Luck is a half only if one of the two calls half of the slips wrong. In the first round, nobody does.
coach: luck\s*=\s*[01]?\.?\d+\s*(/\s*\d+\s*)?\n|\b(5|6|15|14)\s*/\s*(n|20)\b|\b(5\s*\*\s*6|15\s*\*\s*14)\b => Typed numbers cannot fit both rounds. Take the names winnie and cuthbert, which change.
coach: (luck|both_\w+|w|c)\s*=[^\n]*\b(same|agree)\b => That comes from how often they did agree. For luck you need how often each of them said wrong: winnie and cuthbert.
coach: \bwinnie\s*(/\s*n\s*)?\*\s*winnie|\bcuthbert\s*(/\s*n\s*)?\*\s*cuthbert|\bw\s*\*\s*w\b|\bc\s*\*\s*c\b => That takes the same reader twice. Take one number from each of the two.
coach: \b(w|winnie)\s*(/\s*n\s*)?\*\s*\(\s*(1|n)\s*- => That is the luck of saying different things. They agree if both say wrong, or if both say right.
coach: winnie\s*(/\s*n\s*)?\+\s*cuthbert|\bw\s*\+\s*c\b => Both must say wrong for the same slip. So take the share of a share, with *, as in the example.
coach: both_right\s*=\s*1\s*-\s*both_wrong => What is left there also holds the slips on which they differ. Take what is left for each reader alone, then a share of a share.
coach: 1\s*-\s*w\s*\*\s*1\s*-\s*c => The * goes first, before the minus. So 1 - w needs brackets of its own, and 1 - c too.
coach: both_wrong\s*\*\s*both_right => A slip cannot be called wrong by both and right by both. Those are two ways to agree, so add them.
coach: /\s*n\s*\*\s*n\b(?!\s*-) => That divides by n and then takes it times n again. For a share of a share, divide twice.
coach: [^(\s]\s*n\s*-\s*\w+\s*/\s*n|[+*]\s*n\s*-\s*\w+\s*/\s*n => The division goes first, before the minus. So n - winnie needs brackets of its own, and n - cuthbert too.
coach: winnie\s*\*\s*cuthbert(?![\s\S]*(n\s*\*\s*n|n\s*\*\*|/\s*n\s*/\s*n|400)) => Luck is a share, so it stays below 1. Divide by n once for each reader, so twice.
coach: luck\s*=\s*both_right\s*\n|luck\s*=\s*\(\s*n\s*-\s*winnie\s*\)\s*/\s*n\s*\*\s*\(\s*n\s*-\s*cuthbert\s*\)\s*/\s*n\s*\n => That is the luck of saying right together. They can also say wrong together.
coach: luck\s*=\s*both_wrong\s*\n|luck\s*=\s*\(\s*winnie\s*/\s*n\s*\)\s*\*\s*\(\s*cuthbert\s*/\s*n\s*\)\s*\n|^(?![\s\S]*(n|1|20)\s*-\s*(w|c|winnie|cuthbert|one_wrong|two_wrong)\b)[\s\S]*(winnie|\bw)\s*(/\s*n\s*)?\*\s*(cuthbert|c)\b => That is the luck of saying wrong together. They can also say right together: take what is left of the 20 slips for each.
coach: print\(\s*both_ => Leave out the print lines of the example. The last line shows all that is wanted.
coach: \nprint\( => That print stands outside the loop, so it runs only once. Push it in again, under kappa.
syntax: \([^()]*(\([^()]*\)[^()]*)?(\([^()]*\)[^()]*)?(\([^()]*\)[^()]*)?(\([^()]*\)[^()]*)?\n\s*(print\(|\w+\s*=) => A round bracket is still open. Each ( needs its partner.
miss: Luck has two parts: both say wrong, or both say right. Work out each share, and add them.
hint: The example does the same. There, one_wrong and two_wrong are 4 and 5 of 10. Here they are winnie and cuthbert, of 20.
```

Kappa is for two people who judge the same things. And one case it cannot judge:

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

In both rounds, they agree on 17 of 20. But kappa is lower in the first, where fewer slips are called wrong. So show both numbers, and the table of the four counts.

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

The Wimpernels have taken over the customers of old Mr Ludlam, and now some people stand in the list twice. A new program looks for them. It takes two customers at a time. `said` is 1 if it calls them the same person. Winnie has rung them up, and `truth` is what she found.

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

Not accuracy: in a long list, nearly all pairs are two different people, and <<sec:data:quality.accuracy|a lazy program>> is right about each of those. So give the two numbers of <<sec:data:quality.precision-recall>>, precision first. Here `said` stands for the flag, and `truth` for the paper.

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
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(truth), 2) FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(SUM(said AND truth), 2) / SUM(said) AS prec, ROUND(SUM(said AND truth), 2) / SUM(truth) AS recall FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth), 2) / SUM(said) AS prec, ROUND(1.0 * SUM(said AND truth) / SUM(truth), 2) AS recall FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(SUM(said AND truth) / SUM(said) * 1.0, 2) AS prec, ROUND(1.0 * SUM(said AND truth) / SUM(truth), 2) AS recall FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(AVG(truth), 2), ROUND(AVG(said), 2) FROM pairs WHERE said;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(AVG(truth), 2), ROUND(AVG(said), 2) FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(said)) AS prec, ROUND(1.0 * SUM(said AND truth) / SUM(truth)) AS recall FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(100.0 * SUM(said AND truth) / SUM(said), 2) AS prec, ROUND(100.0 * SUM(said AND truth) / SUM(truth), 2) AS recall FROM pairs;
reject: WITH pairs(said, truth) AS ( VALUES (1, 1), (1, 1), (1, 1), (1, 1), (1, 0), (1, 0), (0, 1), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)) SELECT ROUND(1.0 * SUM(said AND truth) / SUM(said), 2) FROM pairs UNION ALL SELECT ROUND(1.0 * SUM(said AND truth) / SUM(truth), 2) FROM pairs;
reject: SELECT 0.67, 0.8;
expect:
  0.67 | 0.8
coach: [Uu][Nn][Ii][Oo][Nn]|;\s*[Ss][Ee][Ll][Ee][Cc][Tt] => One row with two columns: put both behind one SELECT, with a comma between them.
coach: ^(?![\s\S]*([Ff][Ii][Ll][Tt][Ee][Rr]|[Ff][Rr][Oo][Mm]\s+pairs[\s\S]*[Ff][Rr][Oo][Mm]\s+pairs))[\s\S]*[Ww][Hh][Ee][Rr][Ee] => WHERE leaves the same pairs for both numbers. Precision and recall need different ones.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+[Rr][Oo][Uu][Nn][Dd]\s*\(\s*[Aa][Vv][Gg]\s*\(\s*said\s*=\s*truth\s*\) => That is the accuracy. It also counts the pairs that were rightly left alone.
coach: said\s*=\s*truth|truth\s*=\s*said => The = also counts the pairs that both left alone. On top belong the pairs that both named.
coach: \)\s*(\*\s*1\.0\s*)?(,\s*\d\s*)?\)\s*/ => ROUND closes too early, and rounds only the top. Put its bracket and the 2 behind the whole fraction.
coach: /\s*[Ss][Uu][Mm]\s*\(\s*\w+\s*\)\s*\*\s*1\.0 => The 1.0 comes too late: the division has dropped the rest already. Put it in front of the / sign.
coach: ^(?![\s\S]*(\d\.\d|[Cc][Aa][Ss][Tt]|[Aa][Vv][Gg]|[Tt][Oo][Tt][Aa][Ll]))[\s\S]*/ => Whole number by whole number gives a whole number. Put 1.0 * in front.
coach: /\s*[Ss][Uu][Mm]\s*\(\s*truth\s*\)[\s\S]*/\s*[Ss][Uu][Mm]\s*\(\s*said\s*\) => Precision first: of the pairs it named, how many were real?
coach: \*\s*100|100(\.0)?\s*\* => Leave out the 100. This book writes shares, such as 0.85.
coach: /\s*[Cc][Oo][Uu][Nn][Tt] => That divides by all 12 pairs. Precision is out of the named ones, and recall out of the real ones.
coach: ^(?![\s\S]*[Rr][Oo][Uu][Nn][Dd]) => The task wants 2 digits. Put ROUND around each share.
coach: \)\s*,\s*[013-9]\s*\) => The task wants 2 digits, so ROUND gets a 2.
coach: [Ss][Ee][Ll][Ee][Cc][Tt](?![\s\S]*,\s*\d\s*\)\s*([Aa][Ss]|,|[Ff][Rr][Oo][Mm])) => ROUND without a 2 gives whole numbers. Tell it how many digits.
coach: [Aa][Vv][Gg]\s*\(\s*(truth|said)\s*\)(?!\s*[Ff][Ii][Ll][Tt][Ee][Rr]) => Each AVG takes all 12 pairs now. Precision is out of the named ones, and recall out of the real ones.
coach: ^(?![\s\S]*/[\s\S]*/)[\s\S]*/\s*[Ss][Uu][Mm]\s*\(\s*said => The recall is missing. Put it behind the precision, in the same row.
coach: ^(?![\s\S]*/[\s\S]*/)[\s\S]*/\s*[Ss][Uu][Mm]\s*\(\s*truth => The precision is missing. Put it in front of the recall, in the same row.
miss: Precision is out of the pairs that the program named, and recall out of the real ones.
hint: A bottom of COUNT(*) is never right here.
```

These numbers hold for the 12 pairs only. In the whole list, real doubles are much rarer. So more of its finds would be false alarms there. To judge the list, draw a fair sample from it.

### When there is nothing to count

Winnie wants the two numbers every month, so they go into a function. In one month the program names nobody. In another, there is nothing to find. Then something is <<sec:data:quality.cost|not defined>>, and the function says `None`. One number may be missing while the other is there.

```widget cell id=ws6-never-flags
lang: python
title: Nothing to divide by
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
coach: ^(?![\s\S]*return\s+None[\s\S]*\n {4}(precision|recall)\s*=)(?=[\s\S]*\bif\b)(?=[\s\S]*\n {4}precision\s*=(?![^\n]*(\n {5,}[^\n]*)?\bif\b)[^\n/]*(\n {5,}[^\n/]*)?/)[\s\S]*\n {4}recall\s*=(?![^\n]*(\n {5,}[^\n]*)?\bif\b)[^\n/]*(\n {5,}[^\n/]*)?/ => Both divisions still run each time, also when there is nothing to divide by. Put each inside an if.
coach: ^(?![\s\S]*return\s+None[\s\S]*\n {4}recall\s*=)(?=[\s\S]*(\bif\b|\btry\b))[\s\S]*\n {4}recall\s*=(?![^\n]*(\n {5,}[^\n]*)?\bif\b)[^\n/]*(\n {5,}[^\n/]*)?/|^(?![\s\S]*return[\s\S]*return)[\s\S]*\n {4}return[^\n/]*(\n {5,}[^\n/]*)?/\s*\(\s*caught\s*\+\s*missed => Recall is still divided each time, also when caught and missed are both 0. Give it an if of its own.
coach: ^(?![\s\S]*return\s+None[\s\S]*\n {4}precision\s*=)(?=[\s\S]*(\bif\b|\btry\b))[\s\S]*\n {4}precision\s*=(?![^\n]*(\n {5,}[^\n]*)?\bif\b)[^\n/]*(\n {5,}[^\n/]*)?/|^(?![\s\S]*return[\s\S]*return)[\s\S]*\n {4}return[^\n/]*(\n {5,}[^\n/]*)?/\s*\(\s*caught\s*\+\s*alarms => Precision is still divided each time, also when caught and alarms are both 0. Give it an if of its own.
coach: caught\s*/\s*caught => The division goes first, and takes only its neighbours. Put brackets around the two numbers that you add.
coach: return\s+None\s*,[^\n]*/|return[^\n]*/[^\n]*,\s*None\s*\n => That return divides for the other number, and nobody has asked about its sum. Give each number an if of its own.
coach: if[^\n]*==\s*0\s*:\s*\n\s+\w+\s*=[^\n]*(\n[^\n]*)?/ => That if is the wrong way round. It divides only when there is nothing to divide by.
coach: return\s+None\s*\n => Hand back two values each time. One of the two may be None while the other is a number.
coach: ==\s*0\s+or\b|return\s+None,\s*None|if[^\n]*alarms[^\n]*\band\b[^\n]*missed => One gap wipes out both numbers here. With no flag at all, there may still be a recall. Ask for each alone.
coach: if[^\n=]*\bor\b[^\n=]*: => With or, a single sum above 0 is enough, and then both divisions run. Give each number an if of its own.
coach: if\s+(not\s+)?caught\s*(:|==|!=|>|and\b|else\b) => 0 of 16 is a true 0, and no gap. Test the whole sum that you divide by.
coach: if\s+(not\s+)?(alarms|missed)\s*(:|==|!=|>|else\b) => With 1 caught and no false alarm, precision is 1.0. Test the whole sum that you divide by.
coach: return\s+recall => Precision comes first, then recall.
coach: return\s+precision\s*\n => Hand back both numbers, with a comma between them.
coach: return\s*\[ => Hand the two back with a comma between them, and without square brackets.
coach: \belif\b => elif asks only after a no. Each number needs an if of its own.
coach: =\s*none\b => None begins with a capital letter.
coach: \)\s*,\s*[013-9]\s*\) => The task wants 2 digits.
coach: ^(?![\s\S]*return)|print\(\s*precision => The function shows its numbers, but it hands nothing back. Use return.
coach: ^(?![\s\S]*(None|precision\s*=\s*(recall|\S\W|\d)))[\s\S]*\bif\b => After a no, one of the names has no value yet. Give both of them None before you ask.
coach: ^(?![\s\S]*(None|\bif\b|\btry\b)) => Python cannot divide by 0. Ask before each division whether there is anything to divide by.
coach: round\(\s*(precision|recall)\b => round needs a number, and it stops at None. So round only where you have divided.
coach: if\s+caught\s*\+\s*alarms:[\s\S]*if\s+caught\s*\+\s*alarms: => Both questions look at the alarms. Recall is divided by caught and missed together.
coach: ^(?![\s\S]*recall\s*=\s*None)[\s\S]*precision\s*=\s*None => If its if says no, recall has no value yet. Give it None at the start as well.
coach: ^(?![\s\S]*precision\s*=\s*(recall\s*=\s*)?None)[\s\S]*recall\s*=\s*None => If its if says no, precision has no value yet. Give it None at the start as well.
coach: \n {4}\w+\s*=(?![^\n]*\bif\b)[^\n/]*/ => A division still runs each time, also when there is nothing to divide by. Put it inside an if.
coach: :\s*\.2f => That makes a text out of the number. The task wants numbers, so take round, with a 2.
coach: ^(?![\s\S]*round\() => Nothing is rounded here yet. Round each share to 2 digits, where you divide.
syntax: \n\s*(el)?if\b[^:\n]*\n => A line with if ends in a colon.
syntax: \bif\b[^\n=<>!]*=\s*\d => One = gives a name a value. To compare two values, write two of them: ==
syntax: \([^()]*(\([^()]*\)[^()]*)?(\([^()]*\)[^()]*)?\n\s*(return|if|else|\w+\s*=)|\([^()\n]*\([^()]*,\s*2\s*\)\s*\n => Count the round brackets of each division. One ( has no partner, or it closes in the wrong place.
miss: Ask once for each number: is there anything to divide by? If not, it is None.
hint: if treats a sum of 0 as a no.
```

### The pile that nobody looks at

Another program looks for bad rows in a table of 5000. It put a flag on 200 and left the rest alone. So there are two samples: 50 rows with a flag, and 100 without. To get the recall, <<sec:data:quality.sample|weigh the piles>>: work out how many bad rows each holds. The quiet pile is large, so its small share matters. Take the ends of <<sec:data:quality.range|its range>> too. (The flagged sample has one as well, left out here.)

```widget cell id=ws6-quiet-pile
lang: python
title: What the check never named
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
  flagged, quiet = 200, 4800
  bad_flagged = flagged * 41 / 50
  shares = (0.02, 0.0055, 0.07)
  for share in shares:
      bad_quiet = 100 * share
      bad = bad_flagged + bad_quiet
      recall = bad_flagged / bad
      print(share, round(bad),
            round(recall, 2))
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
reject:
  print(0.02, 260, 0.63)
  print(0.0055, 190, 0.86)
  print(0.07, 500, 0.33)
expect:
  0.02 260 0.63
  0.0055 190 0.86
  0.07 500 0.33
coach: bad_quiet\s*=\s*2\s*\n => 2 is the count among 100 rows. The quiet pile has 4800.
coach: bad_quiet\s*=\s*(100\s*\*\s*share|share\s*\*\s*100) => That is the sample of 100 again. The quiet pile has 4800 rows.
coach: bad_quiet\s*=\s*(5000\s*\*\s*share|share\s*\*\s*5000) => 200 of the 5000 have a flag, so 4800 are left.
coach: bad_quiet\s*=\s*(flagged\s*\*\s*share|share\s*\*\s*flagged|200\s*\*\s*share) => That is the pile with the flags. This share was found in the other pile.
coach: bad_quiet\s*=\s*[(]?(quiet|4800)\s*(\*\s*2\s*/\s*100|\*\s*0?\.0\d+|/\s*50) => That share is the same in each round. Take the name share, which changes.
coach: bad_quiet\s*=\s*(quiet|4800)\s*/\s*share => A share of a pile is smaller than the pile. So take it times the share.
coach: bad_quiet\s*=\s*(share|quiet|2\s*\*\s*share)\s*\n => You need a number of rows: a share, and the size of the pile it was found in.
syntax: \b(quiet|share|4800)\s+(quiet|share|4800)\b => Python does not take two names side by side. Put the sign for times between them.
miss: How many rows are in the quiet pile, and what share of them is bad?
hint: bad_flagged does the same for the other pile.
```

The recall is about 0.63, but it may well be 0.33 or 0.86. All that hangs on 2 bad rows among 100. A report that says only "0.63" hides this.

### A word that is rarely used

Two pairs of readers have judged 100 rows each, and both pairs agree on 90. But one pair had rows where bad is rare, and two people who nearly always say "fine" nearly always agree. Work out kappa, as in <<sec:data:quality.agree>>. Count first how often each reader said bad. The rows that both named belong to both.

```widget cell id=ws6-one-label
lang: python
title: A rare word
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
reject:
  for both, first, second, fine in [
          (2, 4, 6, 88),
          (45, 5, 5, 45)]:
      n = (both + first
           + second + fine)
      agree = (both + fine) / n
      kappa = 0.23
      print(round(agree, 2), kappa)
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
reject:
  print(0.9, 0.23)
  print(0.9, 0.8)
expect:
  0.9 0.23
  0.9 0.8
coach: \b(luck|kappa)\s*=\s*0?\.\d => A typed number is the same for both pairs of readers. Work it out from their own counts.
coach: \b(6|8|94|92)\s*/\s*(n|100)\b => Those numbers fit the first pair only. Take the names both, first, second and fine, which change.
coach: \ba\s*=\s*first\s*\n|\bb\s*=\s*second\s*\n|\ba,\s*b\s*=\s*first\s*,|first\s*/\s*n\s*\*\s*second|first\s*\*\s*second => In the first pair, the first reader said bad 6 times, not 4. Count both for each reader.
coach: \b[ab]\s*=\s*both\s*\n => both holds only the rows that the two named together. Add those that each named alone.
coach: \bluck\s*=\s*agree\b => That is how often they do agree. Luck is the share they would agree on by chance alone.
coach: (first|second)\s*\)\s*/\s*n\s*\+\s*\(\s*both|\ba\s*/\s*n\s*\+\s*b\s*/ => Both must say bad for the same row. So take the share of a share, with *.
coach: both\s*/\s*n\s*\*\s*fine|both\s*\*\s*fine => Those are the rows they did agree on. For luck, count how often each said bad.
coach: agree\s*-\s*luck\s*/ => The division goes first, and takes only its neighbours. Put brackets around agree - luck, and around 1 - luck.
coach: /\s*1\s*-\s*luck => The division goes first here, and takes only the 1. Put brackets around 1 - luck.
coach: kappa\s*=\s*[(]?\s*agree\s*-\s*luck\s*\)?\s*\n => That is how far they are above luck. Now divide it by the most that is possible, 1 - luck.
coach: \ba\s*\*\s*b\b(?![\s\S]*(n\s*\*\s*n|n\s*\*\*|/\s*n\s*/\s*n|1\s*-\s*a|10000)) => Luck is a share, so it stays below 1. Divide by n once for each reader, so twice.
coach: luck\s*=\s*both_bad\s*\n|^(?![\s\S]*((n|1|100)\s*-\s*[ab(]|fine\s*\+))[\s\S]*luck\s*= => That is the luck of saying bad together. They can also say fine together, so add that part.
coach: luck\s*=\s*both_fine\s*\n|^(?![\s\S]*(both\s*\+[\s\S]*both\s*\+[\s\S]*both\s*\+|both_bad))[\s\S]*luck\s*= => That is the luck of saying fine together. They can also say bad together, so add that part.
coach: print\(\s*round\(\s*kappa[^\n]*,\s*\n?\s*(round\()?\s*agree => Agreement comes first, then kappa.
coach: print\([^\n]*\n\s*print\( => Put both numbers into one print, with a comma between them.
coach: print\(\s*round\(\s*kappa\s*,\s*2\s*\)\s*\)\s*$ => The agreement is missing. Print it in front of kappa.
coach: print\(\s*[\'"] => Print the two numbers only, without words.
coach: print\([^\n]*\n?\s*round\(\s*luck => Nobody asked for luck. Print agreement and kappa.
coach: print\(\s*agree\s*,\s*kappa|round\(\s*(agree|kappa)\s*(\)|,\s*[013-9]) => The task wants both numbers rounded to 2 digits.
coach: \nprint\( => That print stands outside the loop, so it runs only once. Push it in again.
coach: ^(?![\s\S]*kappa) => The agreement is there already. For kappa you need luck, and so how often each reader said bad.
syntax: \([^()]*(\([^()]*\)[^()]*)?(\([^()]*\)[^()]*)?(\([^()]*\)[^()]*)?(\([^()]*\)[^()]*)?\n\s*(print\(|\w+\s*=) => A round bracket is still open. Each ( needs its partner.
miss: First count how often each reader said bad. Then comes luck, then kappa.
hint: The first reader said bad for the rows that both named, and for some more.
```

You can now measure a program, and also the people who judge it.

```checkpoint
choose: The recall lies between 0.33 and 0.86. What helps?
  lang: python
  ( ) Check more rows with a flag | They hide what was missed.
  (x) Check more rows without a flag | Yes. There you know too little.
choose: Agreement is 0.9, and kappa is 0.23. What do you report?
  lang: python
  ( ) Only 0.9 | It hides how much was luck.
  ( ) Only 0.23 | It hides that they mostly agree.
  (x) Both, and the four counts | Yes. Then everybody can judge.
```
