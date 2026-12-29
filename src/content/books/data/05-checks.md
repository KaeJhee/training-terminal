## A check looks for the bad ones {#checks.query}

Winnie Wimpernel hires out musical instruments to bands. Her father Cuthbert runs the storeroom, and their goat Fermata steps on buttons. On Monday, Winnie loads the new hires of April. They go into the table `monday`, which has no rules and takes everything:

- one row is one hire, or should be. There are 7 rows.
- `ref` is the number of the hire, `band` the number of the band that hired.
- `out` and `back` are days. While a hire is still out, `back` is NULL.
- `pieces` says how many things went out.
- `cents` is the fee. 100 cents make a florin.

From the SQL book you need <<sec:sql:ama.null|NULL>>, <<sec:sql:ama.case|CASE>>, <<sec:sql:int.groups|GROUP BY>>, <<sec:sql:int.having|HAVING>>, <<sec:sql:int.left-join|LEFT JOIN>>, <<sec:sql:exp.derived-tables|queries behind FROM>>, <<sec:sql:exp.exists|EXISTS>>, <<sec:sql:exp.coalesce|COALESCE>>, <<sec:sql:exp.union|UNION ALL>>, <<sec:sql:exp.partitions|PARTITION BY>> and <<sec:sql:mas.cte|WITH>>. From this book, read chapter 1 and pages <<sec:data:clean.dates|3.4>>, <<sec:data:clean.layers|3.9>>, <<sec:data:match.missing|4.3>> and <<sec:data:match.reasons|4.6>>.

A [[data-check|check]] is a query that looks for bad rows. You write down a rule, and ask who breaks it. The rule here: a hire has at least 1 piece.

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

One row comes back, so somebody has hired nothing. If all is well, a check shows no rows at all.

### Six questions

```widget scene id=six-questions
title: What can you ask of a load?
step: All there? The file for March has 13 lines below its header. Did 13 arrive?
  tile "all there" new
step: Once? In March, hire H105 came twice.
  tile "all there"
  tile "once" new
step: Allowed? There is no 31 February.
  tile "all there"
  tile "once"
  tile "allowed" new
step: In agreement? One hire was for band 0999, and no card has that number.
  tile "all there"
  tile "once"
  tile "allowed"
  tile "in agreement" new
step: Recent? The file of last week loads as well as the new one.
  tile "all there"
  tile "once"
  tile "allowed"
  tile "in agreement"
  tile "recent" new
step: Equal to the source? Compare the sums with the list that the data came from.
  tile "all there"
  tile "once"
  tile "allowed"
  tile "in agreement"
  tile "recent"
  tile "equal to the source" new
```

Most checks belong to one of these six. Allowed is not the same as true, though. If Winnie types 3 and the van drives off with 4, the 3 is still allowed.

The rule may also compare two columns. The days are texts like `2026-04-06`, so the earlier day is the smaller text.

```widget cell id=back-too-early
lang: sql
title: Back before it left
task: Late papers come in first. Two of them are about H128, with different days back. Find the rows of monday that came back before they left. Out and back on the same day is fine. Show ref, out and back.
code:
  INSERT INTO monday VALUES
    ('H127', '0044', '2026-04-08',
     '2026-04-08', 1, 1200),
    ('H128', '0007', '2026-04-09',
     '2026-04-07', 2, 2200),
    ('H128', '0007', '2026-04-09',
     '2026-04-11', 2, 2200);
  SELECT ref, out, back
  FROM monday
  WHERE back >= out;
key:
  INSERT INTO monday VALUES
    ('H127', '0044', '2026-04-08',
     '2026-04-08', 1, 1200),
    ('H128', '0007', '2026-04-09',
     '2026-04-07', 2, 2200),
    ('H128', '0007', '2026-04-09',
     '2026-04-11', 2, 2200);
  SELECT ref, out, back
  FROM monday
  WHERE back < out;
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE out > back;
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE NOT (back >= out);
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE julianday(back) - julianday(out) < 0;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back < out OR back IS NULL;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back <= out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE (back >= out) IS NOT TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE out < back;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE out >= back;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back <> out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday m WHERE m.out = m.back;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE ref = 'H122';
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE ref IN ('H122');
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE ref IN ('H122', 'H128');
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM desk WHERE back < out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE bakc < out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back WHERE back < out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back < out; SELECT COUNT(*) FROM monday;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200) SELECT ref, out, back FROM monday WHERE back < out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back => out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back - out < 0;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back < 'out';
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT * FROM monday WHERE back < out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, back, out FROM monday WHERE back < out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref FROM monday WHERE back < out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday;
reject: SELECT ref, out, back FROM monday WHERE back < out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back = out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back IS NULL;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back < out AND;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT COUNT(*) FROM monday WHERE back < out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT 'H122', '2026-04-06', '2026-04-05' UNION ALL SELECT 'H128', '2026-04-09', '2026-04-07';
expect:
  H122 | 2026-04-06 | 2026-04-05
  H128 | 2026-04-09 | 2026-04-07
needs: The rows are right. But next week there are others, so let the query find them in monday.
  FROM monday
syntax: [Aa][Nn][Dd]\s*;?\s*$|[Oo][Rr]\s*;?\s*$ => The last line stops in the middle. Behind AND or OR stands another test.
syntax: [Ii][Nn][Tt][Oo]\s+\w+[^;]*\)\s*([Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Ii][Tt][Hh]|[Cc][Rr][Ee][Aa][Tt][Ee]|[Ii][Nn][Ss][Ee][Rr][Tt]) => A semicolon ends the INSERT. It is gone here.
syntax: =\s*[<>] => The two signs stand the other way round: <= and >=.
coach: ^(?=[\s\S]*?([(.,=<>]\s*|\b([Ww][Hh][Ee][Rr][Ee]|[Aa][Nn][Dd]|[Oo][Rr]|[Bb][Yy]|[Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Hh][Ee][Nn]|[Ff][Rr][Oo][Mm]|[Jj][Oo][Ii][Nn]|[Nn][Oo][Tt]|[Oo][Nn]|[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt])\s+)(?!(select|from|where|and|or|not|in|is|null|true|false|as|on|join|left|right|full|outer|inner|cross|natural|using|group|by|having|order|asc|desc|limit|with|insert|into|values|delete|update|set|create|table|view|case|when|then|else|end|exists|between|like|glob|distinct|union|all|except|intersect|over|partition|rows|count|sum|total|min|max|avg|abs|round|coalesce|ifnull|nullif|iif|date|julianday|strftime|typeof|length|substr|trim|upper|lower|replace|cast|integer|text|real|row_number|instr|rowid|monday|desk|ref|out|back|band|pieces|cents)\b)([a-z_]\w+)\b)(?![\s\S]*(\b[Aa][Ss]|\)|[Ff][Rr][Oo][Mm]\s+\w+|[Jj][Oo][Ii][Nn]\s+\w+)\s+\4\b)(?![\s\S]*\b\4\s+[Aa][Ss]\s*\() => One of these names is not known here. monday has the columns ref, band, out, back, pieces and cents.
coach: ^(?![\s\S]*[Ii][Nn][Ss][Ee][Rr][Tt]) => The late papers are gone from your program. Leave the INSERT where it was.
coach: ;\s*[Ss][Ee][Ll][Ee][Cc][Tt](?![\s\S]*[Ff][Rr][Oo][Mm]) => FROM is missing. Say in which table to look.
coach: [Ff][Rr][Oo][Mm]\s+(desk|store|slip)\b => That is another table. The hires of April stand in monday.
coach: \bback\s*-\s*(\w+\.)?out\b|\bout\s*-\s*(\w+\.)?back\b => A minus between two texts takes only the year in front. Compare the two texts as they are.
coach: [<>=]\s*'(out|back)' => With quote marks, that is a word and no column. Leave them out.
coach: \bref\s*(=|[Ii][Nn]\s*\()\s*' => That names hires by hand. H128 stands there twice, and one of the two is fine. Compare the days.
coach: [Ii][Ss]\s+[Nn][Oo][Tt]\s+[Tt][Rr][Uu][Ee]|[Oo][Rr]\s+(\w+\.)?back\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]|[Ww][Hh][Ee][Rr][Ee]\s+(\w+\.)?back\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll] => H125 is still out. No day yet is not a wrong day.
coach: \bback\s*(<>|!=)\s*(\w+\.)?out|\bout\s*(<>|!=)\s*(\w+\.)?back => Different is not enough. Most hires come back on a later day, and that is as it should be.
coach: \bback\s*(<=|=)\s*(\w+\.)?out|\bout\s*(>=|=)\s*(\w+\.)?back => H127 went out and came back on the same day. The task says that this is fine.
coach: \bback\s*>=?\s*(\w+\.)?out|\bout\s*<=?\s*(\w+\.)?back => Those are the good ones. A check looks for the bad ones, and is happy when it finds none.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => Those are all hires. Keep only those that break the rule.
coach: ;\s*[Ss][Ee][Ll][Ee][Cc][Tt][\s\S]*;\s*[Ss][Ee][Ll][Ee][Cc][Tt] => Two queries show two lists, and the task wants one. Keep the one that finds the bad rows.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+[Cc][Oo][Uu][Nn][Tt] => That only counts them. Show which ones they are: ref, out and back.
coach: (^|;)\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?!(\w+\.)?ref\s*,\s*(\w+\.)?out\s*,\s*(\w+\.)?back\b) => Show three columns, in this order: ref, out and back.
miss: Two rows came back too early, one from the old list and one of the late ones.
hint: Say the rule for a good hire first: back is not before out. Then turn it round.
```

You can now write a rule as a query that finds the rows that break it.

```checkpoint
choose: A check gives no rows. What do you know?
  ( ) All the data is right | It looked for one fault only.
  (x) It found nothing that breaks this one rule | Yes. And perhaps the table was empty. That comes next.
choose: `pieces` is 3, and the check is content. Did 3 pieces leave?
  ( ) Yes, the check has proved it | The check has never seen the van.
  (x) Not surely, 3 is only allowed | Yes. To find out, you need something to compare with.
```

## The row that slips through {#checks.unknown}

Two hires in `monday` have no real number of pieces. H125 has a 0, and one H123 has nothing at all. The check on the last page found only one of them. Here it stands beside a better one:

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

In SQLite a test gives 1 for yes and 0 for no, so `SUM` counts the yeses. But is NULL less than 1? <<sec:data:tables.rules|Nobody can say>>. The test gives NULL, and `SUM` steps over the bad row. Without any rows, `SUM` gives NULL, and `COUNT(*)` gives 0.

### Ask for a clear yes

"At least 1" holds a second rule: there must be a number at all. So do not ask whether a row is bad. Ask whether it is surely good, and take all the others. Put the rule for a good row in brackets, and write [[is-not-true|IS NOT TRUE]] behind it. That catches the no and the missing answer alike.

Not every database knows `IS NOT TRUE`. This says the same everywhere: `CASE WHEN pieces >= 1 THEN 0 ELSE 1 END = 1`.

In [[snowflake|Snowflake]], a yes is no number. Count with `COUNT_IF(test)` there, not with `SUM(test)`: see <<sec:data:quality.accuracy>>. The `CASE` above works too.

```widget predict id=p-not-of-null
lang: sql
title: Two ways to say no
prompt: 1 means yes. What do the two queries show?
code:
  SELECT NOT (NULL >= 1);
  SELECT (NULL >= 1) IS NOT TRUE;
option: NULL ⏎ 1 (x)
  why: Yes. NOT has nothing to turn round. IS NOT TRUE only asks whether there was a clear yes.
option: 1 ⏎ 1
  why: The second, yes. But NOT turns NULL round, and NULL stays NULL.
option: 0 ⏎ 1
  why: The second, yes. But the first is not a no either.
option: NULL ⏎ NULL
  why: The first, yes. But IS NOT TRUE always gives an answer.
```

Not every rule wants this. A hire that is still out has no day back, and that is fine. So decide for each rule whether the value may be missing. And in SQLite, a word in place of a number passes both tests. For that you need `typeof`, as on page <<sec:data:tables.rules|1.5>>.

```widget cell id=both-bad-ones
lang: sql
title: Not surely one or more
task: A late hire comes in first. Find every hire of monday whose pieces are not surely 1 or more. Show ref and pieces.
code:
  INSERT INTO monday VALUES
    ('H127', '0044', '2026-04-09',
     NULL, -1, 1200);
  SELECT ref, pieces
  FROM monday
  WHERE NOT (pieces >= 1);
key:
  INSERT INTO monday VALUES
    ('H127', '0044', '2026-04-09',
     NULL, -1, 1200);
  SELECT ref, pieces
  FROM monday
  WHERE (pieces >= 1) IS NOT TRUE;
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces < 1 OR pieces IS NULL;
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE COALESCE(pieces, 0) < 1;
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces >= 1) IS NOT 1;
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces < 1) IS NOT FALSE;
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE NOT (pieces >= 1) IS TRUE;
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces >= 1 IS NOT TRUE;
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE CASE WHEN pieces >= 1 THEN 0 ELSE 1 END = 1;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces IS NULL;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces < 1;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces >= 1) IS TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces >= 1;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces < 1 OR pieces = NULL;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces = 0 OR pieces IS NULL;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces IS NOT TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces <= 1 OR pieces IS NULL;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces > 1) IS NOT TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces < 1) IS NOT TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces >= 1) IS FALSE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE COALESCE(pieces, 1) < 1;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT * FROM monday WHERE (pieces >= 1) IS NOT TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces >= 1) <> TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces < 1 AND pieces IS NULL;
reject: SELECT ref, pieces FROM monday WHERE (pieces >= 1) IS NOT TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces >= 0) IS NOT TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces < 1 OR pieces IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE ref IN ('H123', 'H125', 'H127');
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces < 1 OR pieces = '';
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref FROM monday WHERE (pieces >= 1) IS NOT TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces IS NOT 1;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE NOT (pieces >= 1) IS NOT TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE NOT pieces >= 1 IS NOT TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT COUNT(*) FROM monday WHERE (pieces >= 1) IS NOT TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (piece >= 1) IS NOT TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200) SELECT ref, pieces FROM monday WHERE (pieces >= 1) IS NOT TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces >= 1) NOT IS TRUE;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT 'H123', NULL UNION ALL SELECT 'H125', 0 UNION ALL SELECT 'H127', -1;
expect:
  H123 | NULL
  H125 | 0
  H127 | -1
needs: The rows are right. But next week there are others, so let the query find them in monday.
  FROM monday
syntax: [Ii][Nn][Tt][Oo]\s+\w+[^;]*\)\s*([Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Ii][Tt][Hh]|[Cc][Rr][Ee][Aa][Tt][Ee]|[Ii][Nn][Ss][Ee][Rr][Tt]) => A semicolon ends the INSERT. It is gone here.
syntax: [Nn][Oo][Tt]\s+[Ii][Ss] => The words stand in this order: IS NOT TRUE.
coach: ^(?=[\s\S]*?([(.,=<>]\s*|\b([Ww][Hh][Ee][Rr][Ee]|[Aa][Nn][Dd]|[Oo][Rr]|[Bb][Yy]|[Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Hh][Ee][Nn]|[Ff][Rr][Oo][Mm]|[Jj][Oo][Ii][Nn]|[Nn][Oo][Tt]|[Oo][Nn]|[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt])\s+)(?!(select|from|where|and|or|not|in|is|null|true|false|as|on|join|left|right|full|outer|inner|cross|natural|using|group|by|having|order|asc|desc|limit|with|insert|into|values|delete|update|set|create|table|view|case|when|then|else|end|exists|between|like|glob|distinct|union|all|except|intersect|over|partition|rows|count|sum|total|min|max|avg|abs|round|coalesce|ifnull|nullif|iif|date|julianday|strftime|typeof|length|substr|trim|upper|lower|replace|cast|integer|text|real|row_number|instr|rowid|monday|ref|out|back|band|pieces|cents)\b)([a-z_]\w+)\b)(?![\s\S]*(\b[Aa][Ss]|\)|[Ff][Rr][Oo][Mm]\s+\w+|[Jj][Oo][Ii][Nn]\s+\w+)\s+\4\b)(?![\s\S]*\b\4\s+[Aa][Ss]\s*\() => One of these names is not known here. monday has the columns ref, band, out, back, pieces and cents.
coach: ^(?![\s\S]*[Ii][Nn][Ss][Ee][Rr][Tt]) => The late papers are gone from your program. Leave the INSERT where it was.
coach: (=|<>|!=)\s*[Nn][Uu][Ll][Ll] => Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
coach: [Nn][Oo][Tt]\s*[(]?\s*(\w+\.)?pieces\s*>=\s*1\s*[)]?\s*[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Tt][Rr][Uu][Ee] => Now the test is turned round twice, so it finds the good hires. IS NOT TRUE does it alone. Take away the NOT in front.
coach: \bref\s*(=|[Ii][Nn]\s*\()\s*' => That names hires by hand, and H123 stands there twice. Test the pieces.
coach: =\s*'' => The pieces of H123 are NULL there, and that is no empty text. Ask with IS NULL.
coach: <\s*1\s+[Aa][Nn][Dd]\s => Nothing can be a small number and missing at the same time. One of the two is enough.
coach: \bpieces\s+[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll] => That lets in every hire that has a number, also the good ones. The missing number is the one to look for.
coach: \bpieces\s+[Ii][Ss]\s+[Nn][Oo][Tt]\s+1\b => That is every hire that has not exactly 1 piece. More than 1 is fine as well.
coach: \bpieces\s+[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Tt][Rr][Uu][Ee]|\bpieces\s*=\s*0\b|[Nn][Oo][Tt]\s+pieces\b => H127 has -1 pieces, and that is not 0. Everything below 1 is bad.
coach: \bpieces\s*<=\s*1\b|\bpieces\s*>\s*1\b => H122 has 1 piece, and that is enough. The rule says 1 or more.
coach: \bpieces\s*>=\s*0\b|\bpieces\s*<\s*0\b => H125 has 0 pieces. That is a hire of nothing, so it is bad too.
coach: \(\s*(\w+\.)?pieces\s*<\s*1\s*\)\s*[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Tt][Rr][Uu][Ee] => IS NOT TRUE turns round what stands in the brackets. So put the rule for a good hire in there.
coach: [Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee]\s*\(\s*pieces\s*,\s*[1-9] => That gives a missing number the value of a good one, so nobody will find it.
coach: \)\s*[Ii][Ss]\s+[Ff][Aa][Ll][Ss][Ee]|\)\s*(<>|!=)\s*([Tt][Rr][Uu][Ee]|1)\b => H123 has no number, so the test gives neither yes nor no. Take everything that is not a yes.
coach: [Nn][Oo][Tt]\s*\(\s*(\w+\.)?pieces\s*>=\s*1 => NOT turns a yes into a no. It cannot turn NULL into anything, so H123 is missing.
coach: [Ww][Hh][Ee][Rr][Ee]\s+(\w+\.)?pieces\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]\s*;?\s*$ => That is the missing one. The 0 and the -1 are bad as well.
coach: [Ww][Hh][Ee][Rr][Ee]\s+[(]?\s*(\w+\.)?pieces\s*>=\s*1\s*\)?\s*([Ii][Ss]\s+[Tt][Rr][Uu][Ee])?\s*;?\s*$ => Those are the good ones. The check wants all others.
coach: [Ww][Hh][Ee][Rr][Ee]\s+[(]?\s*(\w+\.)?pieces\s*<\s*1\s*\)?\s*;?\s*$ => Is NULL less than 1? Nobody can say, so H123 slips through.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+([Cc][Oo][Uu][Nn][Tt]|[Ss][Uu][Mm]) => That only counts them. Show which ones they are: ref and pieces.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => Those are all hires. Keep only those that are not surely good.
coach: (^|;)\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?!(\w+\.)?ref\s*,\s*(\w+\.)?pieces\s) => Show two columns only: ref and pieces.
miss: Three hires have no real pieces: one says 0, one says -1, and one says nothing.
hint: Write the rule for a good hire in brackets. Which three words stand behind it?
```

### The empty table

One morning Fermata eats the file, and nothing is loaded. What does the check say? `1 = 2` is never true, so `no_rows` has no rows:

```sql body id=empty-passes
WITH no_rows AS (
  SELECT * FROM monday
  WHERE 1 = 2)
SELECT COUNT(*) AS bad_rows,
  (SELECT COUNT(*) = 0
    FROM no_rows) AS is_empty
FROM no_rows
WHERE pieces < 1;
```

```output
bad_rows | is_empty
---------+---------
0        | 1
```

No bad rows! So the first check of every load asks whether [[not-empty-check|anything came at all]]. Even better, compare the number of rows with the one you expect.

You can now catch the rows that give no answer, and the load that never came.

```checkpoint
choose: `WHERE pieces < 1` meets a row whose `pieces` are NULL. What happens?
  (x) The row is not found | Yes. No answer is not a yes.
  ( ) The row is found | NULL is not less than 1. It is not anything.
  ( ) The query stops with an error | It says nothing, and that is the danger.
choose: A table is empty. Which of these checks notices?
  ( ) No ref stands there twice | There is no ref at all.
  ( ) Every hire has a fee | There is no hire without one.
  (x) There is at least one row | Yes. That one looks at the table, not at its rows.
choose: How do you find all rows that are not surely good?
  ( ) `NOT (rule)` | A row without an answer slips through.
  (x) `(rule) IS NOT TRUE` | Yes. It takes the no and the NULL.
```

## Once, and known {#checks.links}

A table with a <<sec:data:tables.keys|primary key>> refuses a second H123. But `monday` has no key. A raw table takes what comes, so you have to look for yourself. This query comes from <<sec:data:match.keys>>:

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

H123 is there twice, once without its pieces. Which row is right? The query cannot say, but Winnie can. A key must also be there. One row without a `ref` is no double, so this query does not show it. Ask for `ref IS NULL` as well. And a double can hide behind a new number: the same hire once more, as H131. To find that one, group by all the other columns, as on page <<sec:data:clean.doubles|3.7>>.

### Does it point at somebody?

The bands have their cards in the table `cards`. One row is one band, and its number is the column `id`. A hire whose band has no card is an <<sec:data:tables.links|orphan>>: it points at nobody. The tool for that is <<sec:data:match.missing|NOT EXISTS>>.

```widget scene id=looking-for-a-card
title: Is there a card?
step: H121 is for band 0007. It finds a card.
  table hires ref band
    H121 "0007" read
    H124 "0999"
    H127 NULL
  table cards id
    "0007" read
    "0012"
step: H124 is for band 0999. No card has that number.
  table hires ref band
    H121 "0007"
    H124 "0999" read
    H127 NULL
  table cards id
    "0007"
    "0012"
step: H127 names no band at all. So it finds no card either.
  table hires ref band
    H121 "0007"
    H124 "0999"
    H127 NULL read
  table cards id
    "0007"
    "0012"
```

A hire without a band is no orphan in the strict sense, for it points nowhere. But Winnie cannot send a bill to nobody, so for her it is bad too. In your own work, decide it for each link and write it down. Then choose a test that does what you wrote.

```widget cell id=unknown-band
lang: sql
title: Whose hire is this?
task: A late hire comes in first, and nobody wrote down its band. Which hires of monday have no card for their band? Show ref and band.
code:
  INSERT INTO monday VALUES
    ('H127', NULL, '2026-04-09',
     '2026-04-10', 2, 2100);
  SELECT m.ref, m.band
  FROM monday m
  JOIN cards c ON c.id = m.band;
key:
  INSERT INTO monday VALUES
    ('H127', NULL, '2026-04-09',
     '2026-04-10', 2, 2100);
  SELECT m.ref, m.band
  FROM monday m
  WHERE NOT EXISTS (
    SELECT 1 FROM cards c
    WHERE c.id = m.band);
accept: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m LEFT JOIN cards c ON c.id = m.band WHERE c.id IS NULL;
accept: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE (m.band IS NULL OR m.band NOT IN (SELECT id FROM cards));
accept: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE (m.band IN (SELECT id FROM cards)) IS NOT TRUE;
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m JOIN cards c ON c.id <> m.band;
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE m.band NOT IN (SELECT id FROM cards);
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE EXISTS (SELECT 1 FROM cards c WHERE c.id = m.band);
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m LEFT JOIN cards c ON c.id = m.band;
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m LEFT JOIN cards c ON c.id = m.band WHERE m.band IS NULL;
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE c.band = m.band);
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE band = band);
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards);
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE m.band = '0999';
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE m.band IS NULL;
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m LEFT JOIN cards c ON c.id = m.band WHERE c.phone IS NULL;
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = m.ref);
reject: SELECT m.ref, m.band FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = m.band);
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT * FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = m.band);
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE m.band IN (SELECT id FROM cards);
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m LEFT JOIN cards c ON c.id <> m.band WHERE c.id IS NULL;
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m LEFT JOIN cards c ON c.id = m.band WHERE c.id <> m.band;
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m LEFT JOIN cards c ON c.id = m.band WHERE c.id = NULL;
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE m.band NOT IN (SELECT band FROM cards);
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = m.band);
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, c.id FROM monday m LEFT JOIN cards c ON c.id = m.band WHERE c.id IS NULL;
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m RIGHT JOIN cards c ON c.id = m.band WHERE c.id IS NULL;
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m RIGHT JOIN cards c ON c.id = m.band WHERE m.ref IS NULL;
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT c.id FROM cards c WHERE NOT EXISTS (SELECT 1 FROM monday m WHERE m.band = c.id);
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = m.bnad);
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100) SELECT m.ref, m.band FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = m.band);
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE ref IN ('H124', 'H127');
expect:
  H124 | 0999
  H127 | NULL
needs: The hires are right. But do not name them by hand: the table cards knows which bands there are.
  cards
syntax: [Ii][Nn][Tt][Oo]\s+\w+[^;]*\)\s*([Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Ii][Tt][Hh]|[Cc][Rr][Ee][Aa][Tt][Ee]|[Ii][Nn][Ss][Ee][Rr][Tt]) => A semicolon ends the INSERT. It is gone here.
coach: ^(?=[\s\S]*?([(.,=<>]\s*|\b([Ww][Hh][Ee][Rr][Ee]|[Aa][Nn][Dd]|[Oo][Rr]|[Bb][Yy]|[Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Hh][Ee][Nn]|[Ff][Rr][Oo][Mm]|[Jj][Oo][Ii][Nn]|[Nn][Oo][Tt]|[Oo][Nn]|[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt])\s+)(?!(select|from|where|and|or|not|in|is|null|true|false|as|on|join|left|right|full|outer|inner|cross|natural|using|group|by|having|order|asc|desc|limit|with|insert|into|values|delete|update|set|create|table|view|case|when|then|else|end|exists|between|like|glob|distinct|union|all|except|intersect|over|partition|rows|count|sum|total|min|max|avg|abs|round|coalesce|ifnull|nullif|iif|date|julianday|strftime|typeof|length|substr|trim|upper|lower|replace|cast|integer|text|real|row_number|instr|rowid|monday|cards|ref|out|back|band|pieces|cents|id|name|phone)\b)([a-z_]\w+)\b)(?![\s\S]*(\b[Aa][Ss]|\)|[Ff][Rr][Oo][Mm]\s+\w+|[Jj][Oo][Ii][Nn]\s+\w+)\s+\4\b)(?![\s\S]*\b\4\s+[Aa][Ss]\s*\() => One of these names is not known here. monday has ref and band, and cards has id, name and phone.
coach: ^(?![\s\S]*[Ii][Nn][Ss][Ee][Rr][Tt]) => The late papers are gone from your program. Leave the INSERT where it was.
coach: (=|<>|!=)\s*[Nn][Uu][Ll][Ll] => Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
coach: [Rr][Ii][Gg][Hh][Tt] => RIGHT JOIN keeps every card. You want to keep every hire, so take LEFT JOIN.
coach: ;\s*[Ss][Ee][Ll][Ee][Cc][Tt][^;(]*[Ff][Rr][Oo][Mm]\s+cards => That starts from the cards. The task asks for hires, so start from monday.
coach: \bband\s*(=|[Ii][Nn]\s*\()\s*' => That names one band by hand. The table cards knows which bands there are.
coach: \bc(ards)?\.band\b|\bband\s*=\s*band\b|[Ss][Ee][Ll][Ee][Cc][Tt]\s+band\s+[Ff][Rr][Oo][Mm]\s+cards => cards has no column band. The number of a band stands there in the column id.
coach: \bphone\b => A band without a phone still has a card. Ask whether the card is there at all.
coach: c\.id\s*=\s*m\.ref|m\.ref\s*=\s*c\.id => A ref is the number of a hire. Compare the band with the card.
coach: [Jj][Oo][Ii][Nn]\s+cards[\s\S]*c\.id\s*(<>|!=)\s*m\.band => Every band is different from some card. You want those that fit no card at all.
coach: [Nn][Oo][Tt]\s+[Ii][Nn] => H127 is missing. Its band is NULL, so NOT IN gives no clear yes, and the row slips through.
coach: [Ee][Xx][Ii][Ss][Tt][Ss]\s*\((?![\s\S]*=) => That asks whether there is any card at all. Ask for the card of this band.
coach: ^(?![\s\S]*[Nn][Oo][Tt])[\s\S]*([Ee][Xx][Ii][Ss][Tt][Ss]|\bband\s+[Ii][Nn]) => Those are the hires whose band has a card. The task wants the others.
coach: [Ww][Hh][Ee][Rr][Ee]\s+(m\.)?band\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll] => That is the hire without a band. H124 has one, 0999, and it has no card either.
coach: [Ll][Ee][Ff][Tt]\s+[Jj][Oo][Ii][Nn](?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => LEFT JOIN is a good start: a hire without a card has NULL beside it. Now keep only those rows.
coach: ^(?![\s\S]*([Ll][Ee][Ff][Tt]|[Nn][Oo][Tt]))[\s\S]*[Jj][Oo][Ii][Nn] => Those are the hires whose band has a card. The task wants the others.
coach: (^|;)\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?!(m\.)?ref\s*,\s*(m\.)?band\s) => Show two columns only: ref and band, both from monday.
miss: Each hire looks for its card, by band and id. Show ref and band of those that find none.
hint: On an earlier page, each hire looked for its trip. Here it looks for a card.
```

You can now check keys and links, also where the table does not guard them.

### In Snowflake

On a standard table, you can write `PRIMARY KEY`, `UNIQUE` and `FOREIGN KEY`, but they are not enforced. Doubles and orphans get in without a word. So these two checks matter even more there.

```checkpoint
choose: The clean table has a primary key. Why check the raw one for doubles?
  (x) The raw table has no key, and not every database enforces one | Yes. And you want to know which rows are double.
  ( ) A key only works for numbers | A text such as H123 can be a key too.
choose: What is an orphan?
  ( ) A row that nobody points at | A band without a hire is fine. It may call tomorrow.
  (x) A row that points at something that is not there | Yes. A hire for band 0999, and no such card.
```

## All checks on one page {#checks.report}

Five checks, five queries, five answers. Nobody reads that before breakfast. So put them into one small table, with one line for each rule. That is a [[check-report|check report]]:

```sql body id=two-checks
SELECT 'back >= out' AS rule,
  COUNT(*) AS bad
FROM monday WHERE back < out
UNION ALL
SELECT 'fee is there', COUNT(*)
FROM monday WHERE cents IS NULL;
```

```output
rule         | bad
-------------+----
back >= out  | 1
fee is there | 0
```

Each `SELECT` makes one line: the name of the rule, and how many rows break it. `UNION ALL` puts the lines below each other. The name says how it should be, and the number says how often it is not.

Why show a rule with a 0? Because the 0 shows that somebody looked. If a line is missing, was the rule kept, or did nobody ask? `COUNT(*)` over the whole table always gives a line, also when it finds nothing.

### Keep the question, not the answer

Tomorrow you want the same report again. Write `CREATE VIEW report AS` in front of the query. A view is a query with a name. It stores the question and not the answer, so each `SELECT * FROM report` looks at the table as it is now. The names of the columns come from the first `SELECT`. Below it you need no `AS`.

```widget scene id=ask-again
title: One question, asked twice
step: Two hires, and both have a fee. Nobody breaks the rule.
  table hires ref cents
    H121 3000
    H125 900
  table report rule bad
    "fee is there" 0 read
step: A hire arrives without a fee. Nobody has touched the view.
  table hires ref cents
    H121 3000
    H125 900
    H130 NULL new
step: Ask the view again. It looks at the table afresh, and finds 1.
  table hires ref cents
    H121 3000
    H125 900
    H130 NULL
  table report rule bad
    "fee is there" 1 write
```

One thing must be clear for each rule: what do you count? H123 may stand there twice or ten times. Those are ten rows, and still only one ref that needs Winnie.

```widget cell id=third-check
lang: sql
title: Fermata steps on the button
task: Add a third check to the view, named `ref once`. It says how many different refs stand there more than once. The report runs before and after Fermata steps on the button.
code:
  INSERT INTO monday VALUES
    ('H127', '0007', '2026-04-09',
     '2026-04-10', 3, 2100);
  CREATE VIEW report AS
  SELECT 'back >= out' AS rule,
    COUNT(*) AS bad
  FROM monday WHERE back < out
  UNION ALL
  SELECT 'fee is there', COUNT(*)
  FROM monday WHERE cents IS NULL;
  SELECT * FROM report;
  INSERT INTO monday
  SELECT * FROM monday
  WHERE ref IN ('H123', 'H126');
  SELECT * FROM report;
key:
  INSERT INTO monday VALUES
    ('H127', '0007', '2026-04-09',
     '2026-04-10', 3, 2100);
  CREATE VIEW report AS
  SELECT 'back >= out' AS rule,
    COUNT(*) AS bad
  FROM monday WHERE back < out
  UNION ALL
  SELECT 'fee is there', COUNT(*)
  FROM monday WHERE cents IS NULL
  UNION ALL
  SELECT 'ref once', COUNT(*)
  FROM (SELECT ref FROM monday
    GROUP BY ref
    HAVING COUNT(*) > 1);
  SELECT * FROM report;
  INSERT INTO monday
  SELECT * FROM monday
  WHERE ref IN ('H123', 'H126');
  SELECT * FROM report;
accept: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(DISTINCT ref) FROM monday WHERE ref IN (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
accept: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(DISTINCT CASE WHEN n > 1 THEN ref END) FROM (SELECT ref, COUNT(*) OVER (PARTITION BY ref) AS n FROM monday); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM monday GROUP BY ref HAVING COUNT(*) > 1; SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) - COUNT(DISTINCT ref) FROM monday; SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(DISTINCT ref) FROM monday; SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM monday; SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 2); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) >= 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) = 2); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM monday WHERE ref IN (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'Ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref twice', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT ref once, COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1);SELECT * FROM report; SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL; SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report; SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1);
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL; UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday WHERE COUNT(*) > 1 GROUP BY ref); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', 1; SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT band FROM monday GROUP BY band HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref, pieces HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', SUM(n) FROM (SELECT COUNT(*) AS n FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 3, 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT DISTINCT ref FROM monday); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1; SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL; UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(DISTINCT ref) FROM monday GROUP BY ref HAVING COUNT(*) > 1; SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY rf HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126') SELECT * FROM report;
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', ref, COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reject: SELECT 'back >= out', 1 UNION ALL SELECT 'fee is there', 0 UNION ALL SELECT 'ref once', 1; SELECT 'back >= out', 1 UNION ALL SELECT 'fee is there', 0 UNION ALL SELECT 'ref once', 2;
expect:
  back >= out | 1
  fee is there | 0
  ref once | 1
  back >= out | 1
  fee is there | 0
  ref once | 2
needs: The report must come out of the view, before and after the button. Leave the lines below it as they were.
  SELECT * FROM report;
  INSERT INTO monday
  SELECT * FROM monday
  WHERE ref IN ('H123', 'H126');
  SELECT * FROM report;
syntax: [Ff][Rr][Oo][Mm]\s+[Ss][Ee][Ll][Ee][Cc][Tt] => A query behind FROM needs brackets around it.
syntax: ;\s*[Uu][Nn][Ii][Oo][Nn] => The view ends at its semicolon. The third check stands in front of it.
syntax: [Nn][Uu][Ll][Ll]\s*[Ss][Ee][Ll][Ee][Cc][Tt] => Between two checks stands UNION ALL.
syntax: [Ii][Nn][Tt][Oo]\s+\w+[^;]*\)\s*([Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Ii][Tt][Hh]|[Cc][Rr][Ee][Aa][Tt][Ee]|[Ii][Nn][Ss][Ee][Rr][Tt]) => A semicolon ends the INSERT. It is gone here.
coach: ^(?=[\s\S]*?([(.,=<>]\s*|\b([Ww][Hh][Ee][Rr][Ee]|[Aa][Nn][Dd]|[Oo][Rr]|[Bb][Yy]|[Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Hh][Ee][Nn]|[Ff][Rr][Oo][Mm]|[Jj][Oo][Ii][Nn]|[Nn][Oo][Tt]|[Oo][Nn]|[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt])\s+)(?!(select|from|where|and|or|not|in|is|null|true|false|as|on|join|left|right|full|outer|inner|cross|natural|using|group|by|having|order|asc|desc|limit|with|insert|into|values|delete|update|set|create|table|view|case|when|then|else|end|exists|between|like|glob|distinct|union|all|except|intersect|over|partition|rows|count|sum|total|min|max|avg|abs|round|coalesce|ifnull|nullif|iif|date|julianday|strftime|typeof|length|substr|trim|upper|lower|replace|cast|integer|text|real|row_number|instr|rowid|monday|report|rule|bad|ref|out|back|band|pieces|cents)\b)([a-z_]\w+)\b)(?![\s\S]*(\b[Aa][Ss]|\)|[Ff][Rr][Oo][Mm]\s+\w+|[Jj][Oo][Ii][Nn]\s+\w+)\s+\4\b)(?![\s\S]*\b\4\s+[Aa][Ss]\s*\() => One of these names is not known here. monday has the columns ref, band, out, back, pieces and cents.
coach: ^(?![\s\S]*report;[\s\S]*[Ii][Nn][Ss][Ee][Rr][Tt][\s\S]*report) => The report must run twice, before and after the button. Leave the lines below the view as they were.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+ref\s+once\b => The name of the rule is a text, so it needs quote marks: 'ref once'.
coach: ^(?![\s\S]*ref (once|twice|Once|ONCE))(?![\s\S]*Ref)(?![\s\S]*[Hh][Aa][Vv][Ii][Nn][Gg]) => The report has two lines. The third check goes into the view, behind another UNION ALL.
coach: ^(?![^;]*;[^;]*[Uu][Nn][Ii][Oo][Nn][^;]*[Uu][Nn][Ii][Oo][Nn]) => The third check belongs inside the view: behind a second UNION ALL, and before the semicolon.
coach: ^(?![\s\S]*'ref once') => The name must be written letter for letter: ref once.
coach: 'ref once'\s*,\s*\d => That number is typed by hand, so it is the same before and after the button. Let the view count.
coach: [Ww][Hh][Ee][Rr][Ee]\s+[Cc][Oo][Uu][Nn][Tt] => WHERE looks at single rows, before there are any groups. A test for a group stands in HAVING.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+\d\s*,|'ref once'\s*,\s*ref\b => All checks need the same two columns: the name of the rule, and a number.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*\*\s*\)\s*- => Those are the rows too many. The rule asks how many refs come more than once.
coach: 'ref once'\s*,\s*[Cc][Oo][Uu][Nn][Tt]\s*\(\s*[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt]\s+ref\s*\)\s*[Ff][Rr][Oo][Mm]\s+monday\s*; => That counts all the refs. A check counts the bad ones.
coach: 'ref once'\s*,\s*[Cc][Oo][Uu][Nn][Tt]\s*\(\s*\*?\w*\s*\)\s*[Ff][Rr][Oo][Mm]\s+monday\s*; => That counts all the rows. A check counts the bad ones.
coach: 'ref once'\s*,\s*[Cc][Oo][Uu][Nn][Tt]\s*\(\s*\*?\w*\s*\)\s*[Ff][Rr][Oo][Mm]\s+monday\s+[Gg][Rr][Oo][Uu][Pp] => That gives the size of each pile. How many piles are there? And with no pile at all, the line would be gone.
coach: 'ref once'\s*,\s*[Cc][Oo][Uu][Nn][Tt]\s*\(\s*\*?\w*\s*\)\s*[Ff][Rr][Oo][Mm]\s+monday\s+[Ww][Hh][Ee][Rr][Ee] => Those are all rows with such a ref. The rule asks how many refs there are, so count each ref once.
coach: 'ref once'\s*,\s*[Cc][Oo][Uu][Nn][Tt]\s*\(\s*[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt]\s+ref\s*\)\s*[Ff][Rr][Oo][Mm]\s+monday\s+[Gg][Rr][Oo][Uu][Pp] => That gives a line of its own for each such ref. The report needs one line, so count the refs one step later.
coach: 'ref once'\s*,\s*[Ss][Uu][Mm] => Those are all rows with such a ref. The rule asks how many refs there are, so count each ref once.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]\s+(?!ref\s*([Hh][Aa][Vv][Ii][Nn][Gg]|\)))\w => One pile is for one ref, and for nothing else. Group by ref alone.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*\*\s*\)\s*(>\s*[2-9]|>=\s*[3-9]|=\s*\d) => After the button, one ref stands there twice and another one four times. Both are more than once.
coach: ^(?![\s\S]*[Hh][Aa][Vv][Ii][Nn][Gg])|[Cc][Oo][Uu][Nn][Tt]\s*\(\s*\*\s*\)\s*(>=\s*1|>\s*0) => A ref that stands there once is as it should be. Count only those with more than one row.
coach: ^(?![\s\S]*[Gg][Rr][Oo][Uu][Pp]) => Without GROUP BY, all rows make one pile. Make a pile for each ref.
miss: For ref once, the first report says 1 and the second says 2.
hint: The first example of 5.3 lists such refs. How long is that list?
hint: You may put a query in brackets behind FROM, and count its rows.
```

You can now put many checks into one small table, and ask it again whenever you like.

```checkpoint
choose: A rule has 0 bad rows. Does it belong in the report?
  ( ) No, it only takes up space | Then nobody can tell whether it was checked.
  (x) Yes, the 0 shows that somebody looked | Yes. A missing line says nothing.
choose: What does one row of the report stand for?
  (x) One check | Yes, with its name and its number.
  ( ) One bad hire | Those are only counted here.
```

## Fail loudly {#checks.stop}

This page is Python. No Python yet? Then go on with <<sec:data:checks.aside>>, where a table does the stopping. Only the last task of the chapter needs this page. It takes <<sec:python:ama.functions|functions>>, <<sec:python:ama.tuples|tuples>>, <<sec:python:ama.fstrings|f-strings>>, <<sec:python:int.comprehensions|lists in one line>> and <<sec:python:exp.exceptions|errors that you raise yourself>>.

A report helps if somebody reads it. On Friday evening nobody does. The bad rows go in, and on Monday they stand in three other reports. So let the program stop by itself.

```python body id=loud
def stop_if(rule, bad):
    if bad:
        n = len(bad)
        raise ValueError(
          f'{rule}: {n} bad, '
          f'see {bad[0]}')

stop_if('fee is there', [])
print('one check passed')
bad = ['H122']
try:
    stop_if('back >= out', bad)
except ValueError as e:
    print('STOP', e)
```

```output
one check passed
STOP back >= out: 1 bad, see H122
```

`stop_if` takes the name of a rule and the list of bad refs. An empty list counts as a no, so nothing happens. Otherwise `raise` ends `stop_if` on the spot, and the whole program with it, unless somebody catches the error. Here `except` does, to show you the message. Two texts in quote marks, one right behind the other, become one, so the message is one line. It holds the rule, the number of bad rows, and an example. Then whoever reads it knows where to begin.

Such a place, where a load either passes or stops, is called a [[gate]].

```widget scene id=closed-gate
title: The gate between raw and clean
step: The file goes into raw, as it came. Raw takes everything.
  tile raw "7 rows" new
step: Then the checks run. Does each key stand there once?
  tile raw "7 rows"
  fork "each ref once?" open
step: No. The program raises an error, and nothing goes on to clean.
  tile raw "7 rows"
  fork "each ref once?" no
  tile clean "not today" wait
step: Winnie mends the list, and the load runs again. Now the gate opens.
  tile raw "6 rows"
  fork "each ref once?" yes
  tile clean "6 rows" new
```

### Stop, or only warn?

Not every fault is worth a stop. With a double key, a later join on that key can count rows twice, and every sum behind it is wrong: stop. A fee that nobody knows yet can wait: print a warning, and go on. Decide it for each rule before it happens, and write it down.

```widget cell id=stop-the-load
lang: python
title: Shouting is not stopping
task: This program shouts, and then it loads the bad rows anyway. Let check raise a ValueError with the same words. Then nothing of Monday is loaded. Tuesday has no bad rows, so it must still go in.
code:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          print('bad pieces:', bad)

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
key:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError(
              f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
accept:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError('bad pieces: ' + str(bad))

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
accept:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if len(bad) > 0:
          raise ValueError('bad pieces: ' + str(bad))

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          print('STOP bad pieces:', bad)
          return False

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          return f'bad pieces: {bad}'

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          ValueError(f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError('bad pieces:', bad)

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError('bad pieces: ' + bad)

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError('bad pieces')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError('bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise 'bad pieces'

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise Exception(f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      assert not bad, f'bad pieces: {bad}'

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise RuntimeError(f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      raise ValueError(f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad is not None:
          raise ValueError(
              f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if not bad:
          raise ValueError(
              f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          print('bad pieces:', bad)
          raise ValueError(f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError(f'STOP bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError(f'bad pieces: {len(bad)}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise SystemExit(f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          throw ValueError(f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad
          raise ValueError(
              f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
      raise ValueError(
              f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueErorr(f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError(
              f'bad pieces: {bad}')

  for day in [monday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise print('bad pieces:', bad)

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError(f'Bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]

  for day in [monday, tuesday]:
      try:
          check(day)
          raise ValueError('bad pieces')
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError(
              f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      check(day)
      print('loaded', len(day))
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          exit(f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  import sys
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          print('bad pieces:', bad)
          sys.exit()

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          print('bad pieces:', bad)

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
          exit()
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError('bad pieces: ' + ', '.join(bad))

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError(f"bad pieces: {', '.join(bad)}")

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError(f'bad pieces: {bad[0]}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad > 0:
          raise ValueError(
              f'bad pieces: {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError(f'bad pieces {bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError(f'bad pieces: {bads}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          raise ValueError(f'bad pieces:{bad}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          n = len(bad)
          raise ValueError(f'bad pieces: {n} bad, see {bad[0]}')

  for day in [monday, tuesday]:
      try:
          check(day)
          print('loaded', len(day))
      except ValueError as e:
          print('STOP', e)
reject:
  monday = [
      ('H121', 2), ('H123', None),
      ('H125', 0), ('H126', 5)]
  tuesday = [
      ('H131', 1), ('H132', 4)]

  def check(hires):
      bad = [ref for ref, n in hires
             if n is None or n < 1]
      if bad:
          print('STOP bad pieces:', bad)
      return not bad

  for day in [monday, tuesday]:
      if check(day):
          print('loaded', len(day))
expect:
  STOP bad pieces: ['H123', 'H125']
  loaded 2
needs: The lines are right, but no error was raised. Whoever calls the function may overlook what it gives back. Use raise ValueError.
  raise ValueError
syntax: \bif\s+bad\s*\n => Python cannot read the line with if. It ends with a colon.
syntax: \bthrow\b => Python does not know the word throw. Here it is called raise.
syntax: if\s+bad\s*:\s*\n {0,4}\S => The line below if bad must stand four spaces further in.
coach: \bValueE(?!rror\b)\w* => Python does not know that word. The two that you need are raise and ValueError.
coach: \b(sys\.)?_?exit\b|\bquit\b|\bSystemExit\b => exit would end the whole program, so Tuesday never gets its turn. A ValueError ends only this one load.
coach: ^(?![\s\S]*\bexcept\s+ValueError)|^(?![\s\S]*monday\s*,\s*tuesday) => Leave the loop at the end as it was. It loads Monday and Tuesday, and it catches the ValueError.
coach: \bassert\b => assert gives another error, an AssertionError, and Python can be told to skip it. raise is never skipped.
coach: \braise\s+f?['"] => A text alone cannot be raised. Put it into the brackets of a ValueError.
coach: \braise\s+(?!ValueError)\w+ => The program below catches a ValueError and nothing else. So raise exactly that kind.
coach: \breturn\b => The function says it, and nobody listens. The line below goes on and prints loaded. An error stops the program, unless somebody catches it. So raise one.
coach: ^(?![\s\S]*\braise\b)[\s\S]*\bValueError\s*\( => That makes an error and puts it down again. The word raise sets it off.
coach: ^(?![\s\S]*\braise\b) => print only talks. The next line runs as if nothing had happened, and all four hires go in. Something must stop it here.
coach: try\s*:[^e]*check\(day\)\s*\n\s*raise => That stops every load, good or bad. The raise belongs into the function, below if bad.
coach: \bnot\s+bad\b|\bbad\s*==\s*\[\s*\] => That stops the good day and lets the bad one in. An empty list counts as a no, so ask: if bad.
coach: \bbad\s+is\b|^(?![\s\S]*\bif\s+(bad\b|len)) => Tuesday has no bad rows, and it was stopped as well. Raise only if there is something in the list.
coach: print\([^)]*bad[^)]*\)\s*\n\s*raise\s+ValueError\s*(\(\s*\))?\s*\n => print shows the words, and the error itself says nothing. Put them into the brackets of the error, and leave out the print.
coach: print\([^)]*bad[^)]*\)\s*\n\s*raise => The words come twice now, once from print and once from the error. The raise is enough.
coach: \bjoin\s*\( => The hires are all there, only in another dress. Show the list as Python writes it, with its brackets: {bad}.
coach: ValueError\s*\([^()]*['"]\s*\+\s*bad\b => A plus cannot join a text and a list. Put {bad} into an f-text.
coach: ValueError\s*\(\s*f?['"][^'"]*['"]\s*, => With a comma, the error gets two things and shows them in brackets. Make one text of it, with {bad} inside.
coach: STOP bad => STOP comes from the last line already. The error needs only the words behind it.
coach: ValueError\s*\(\s*['"][^'"]*\{ => Without the f in front, the curly brackets stay as they are. Python puts the list in only if the f is there.
coach: \braise\s+ValueError\s*(\(\s*\))?\s*\n => It stops, and does not say why. Put the words into the brackets of the error.
coach: ^(?=[\s\S]*f['"][^'"]*\{\s*(?!bad\b|len\b|str\b|repr\b|list\b)(\w+))(?![\s\S]*\b\1\s*=[^=]) => The name in the curly brackets is not known here. The list is called bad.
coach: \bbad\s*[<>]=?\s*\d => bad is a list, and a list is not bigger than a number. Ask: if bad.
coach: \bbad\s*\[\s*0 => That shows one bad hire, and Monday has two. Show the whole list.
coach: pieces:\{ => A space is missing behind the colon.
coach: \{\s*len\( => The number alone is not enough here. Show the list, so that Winnie knows where to look.
coach: ValueError\s*\([^{]*\) => It stops, but the message does not say which rows. Put the list behind the words.
miss: Monday stops with the words bad pieces, a colon and the list. Tuesday is loaded.
hint: In the first program of this page, a function raises an error. What stands between raise and the text?
```

You can now stop a load that is not good enough, and say why.

```checkpoint
choose: A load stops at night. Which message helps in the morning?
  lang: python
  ( ) `error in the data` | In which data, and which error?
  ( ) `back >= out` | That is the rule. How bad is it, and where?
  (x) `back >= out: 1 bad, see H122` | Yes. Rule, number, example.
choose: A key stands there twice. Print it, or raise an error?
  lang: python
  ( ) Print it, somebody will see it | On Friday evening?
  (x) Raise an error | Yes. Nobody has to notice a line on the screen.
```

## Put aside, not thrown away {#checks.aside}

Sometimes one bad hire should not hold up the six good ones. Then let the good rows through, and put the bad ones into a table of their own, with a reason. That is a [[quarantine]].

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
  (SELECT COUNT(*)
    FROM put_aside) AS put_aside;
```

```output
came_in | clean | put_aside
--------+-------+----------
7       | 6     | 1
```

`judged` gives each hire a reason, or NULL if there is none, as in <<sec:data:clean.layers>>. Then count in the three tables: 7 came in, and 6 and 1 make 7.

This program knows one rule only. H125 with its 0 pieces is among the clean ones, and so is H124 with its unknown band. So a count does not show whether each row lies in the right place.

If the numbers do not add up, something is wrong. If they do, one row may still lie in both tables, and another in none.

### Two halves of one question

Here two queries share the rows between them, without `judged`. The first one takes the good rows. So the second one must take exactly the rest. Read the two `WHERE` lines side by side, and ask where a NULL goes.

```widget cell id=two-tables
lang: sql
title: One hire falls between two tables
task: Eight hires come in, five are clean, and two are put aside. Mend the program, so that each hire lands in the right table. Leave the queries at the end as they are.
code:
  INSERT INTO monday VALUES
    ('H127', '0044', '2026-04-09',
     NULL, -1, 1200);
  CREATE TABLE clean (
    ref TEXT, pieces INTEGER);
  CREATE TABLE put_aside (
    ref TEXT, pieces INTEGER,
    reason TEXT);
  INSERT INTO clean
  SELECT ref, pieces FROM monday
  WHERE pieces >= 1;
  INSERT INTO put_aside
  SELECT ref, pieces,
    'no real pieces'
  FROM monday
  WHERE pieces < 1;
  SELECT COUNT(*) FROM monday;
  SELECT COUNT(*) FROM clean;
  SELECT COUNT(*) FROM put_aside;
  SELECT ref, pieces FROM put_aside;
key:
  INSERT INTO monday VALUES
    ('H127', '0044', '2026-04-09',
     NULL, -1, 1200);
  CREATE TABLE clean (
    ref TEXT, pieces INTEGER);
  CREATE TABLE put_aside (
    ref TEXT, pieces INTEGER,
    reason TEXT);
  INSERT INTO clean
  SELECT ref, pieces FROM monday
  WHERE pieces >= 1;
  INSERT INTO put_aside
  SELECT ref, pieces,
    'no real pieces'
  FROM monday
  WHERE (pieces >= 1) IS NOT TRUE;
  SELECT COUNT(*) FROM monday;
  SELECT COUNT(*) FROM clean;
  SELECT COUNT(*) FROM put_aside;
  SELECT ref, pieces FROM put_aside;
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1 OR pieces IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE COALESCE(pieces, 0) < 1; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE (pieces < 1) IS NOT TRUE; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1 OR pieces IS NULL; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE NOT (pieces >= 1); SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1 OR pieces = NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1 OR pieces IS NULL; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1 OR pieces IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces <= 1 OR pieces IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1 AND pieces IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE (pieces >= 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces = 0; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 0; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE ref NOT IN (SELECT ref FROM clean); SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE COALESCE(pieces, 1) >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE (pieces < 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces FROM monday WHERE (pieces >= 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1 OR pieces = ''; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE ref IN ('H123', 'H125'); SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE (pieces >= 1) IS FALSE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1 WHERE pieces IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1 OR ref IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1; INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE NOT (pieces >= 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces = 0 OR pieces IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, COALESCE(pieces, 0), 'no real pieces' FROM monday WHERE pieces < 1; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, COALESCE(pieces, 0), 'no real pieces' FROM monday WHERE (pieces >= 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE (piece >= 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1 INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE (pieces >= 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE (pieces >= 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE (pieces >= 1) NOT IS TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reject: SELECT 8; SELECT 5; SELECT 3; SELECT 'H123', NULL UNION ALL SELECT 'H125', 0 UNION ALL SELECT 'H127', -1;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside VALUES ('H123', NULL, 'no real pieces'), ('H125', 0, 'no real pieces'), ('H127', -1, 'no real pieces'); SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
expect:
  8
  5
  3
  H123 | NULL
  H125 | 0
  H127 | -1
needs: The numbers must come from the tables. Leave the queries at the end as they were.
  SELECT COUNT(*) FROM monday;
  SELECT COUNT(*) FROM clean;
  SELECT COUNT(*) FROM put_aside;
  SELECT ref, pieces FROM put_aside;
needs: The numbers are right. But let the query find the rows. Leave the second INSERT as it was, down to FROM monday, and change only its WHERE.
  INSERT INTO put_aside
  SELECT ref, pieces, 'no real pieces'
  FROM monday
syntax: 1\s+[Ii][Nn][Ss][Ee][Rr][Tt] => A semicolon ends the first INSERT. Then the second one begins.
syntax: [Ww][Hh][Ee][Rr][Ee][^;]*[Ww][Hh][Ee][Rr][Ee] => A query has one WHERE. Join the two tests with OR.
syntax: [Nn][Oo][Tt]\s+[Ii][Ss] => The words stand in this order: IS NOT TRUE.
coach: ^(?=[\s\S]*?([(.,=<>]\s*|\b([Ww][Hh][Ee][Rr][Ee]|[Aa][Nn][Dd]|[Oo][Rr]|[Bb][Yy]|[Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Hh][Ee][Nn]|[Ff][Rr][Oo][Mm]|[Jj][Oo][Ii][Nn]|[Nn][Oo][Tt]|[Oo][Nn]|[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt])\s+)(?!(select|from|where|and|or|not|in|is|null|true|false|as|on|join|left|right|full|outer|inner|cross|natural|using|group|by|having|order|asc|desc|limit|with|insert|into|values|delete|update|set|create|table|view|case|when|then|else|end|exists|between|like|glob|distinct|union|all|except|intersect|over|partition|rows|count|sum|total|min|max|avg|abs|round|coalesce|ifnull|nullif|iif|date|julianday|strftime|typeof|length|substr|trim|upper|lower|replace|cast|integer|text|real|row_number|instr|rowid|monday|clean|put_aside|ref|pieces|reason|band|out|back|cents)\b)([a-z_]\w+)\b)(?![\s\S]*(\b[Aa][Ss]|\)|[Ff][Rr][Oo][Mm]\s+\w+|[Jj][Oo][Ii][Nn]\s+\w+)\s+\4\b)(?![\s\S]*\b\4\s+[Aa][Ss]\s*\() => One of these names is not known here. monday has the columns ref, band, out, back, pieces and cents.
coach: ^(?![\s\S]*[Ii][Nn][Tt][Oo]\s+monday) => The late hire is gone from your program. Leave the INSERT where it was.
coach: (=|<>|!=)\s*[Nn][Uu][Ll][Ll] => Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
coach: [Nn][Oo][Tt]\s*[(]?\s*pieces\s*>=\s*1\s*[)]?\s*[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Tt][Rr][Uu][Ee] => Now the test is turned round twice, so it finds the good hires. IS NOT TRUE does it alone. Take away the NOT in front.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+ref\s*,\s*[Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee] => Behind SELECT, COALESCE only changes what you see. The task is about WHERE. Show the pieces as they came.
coach: =\s*'' => The pieces of H123 are NULL there, and that is no empty text. Ask with IS NULL.
coach: ^(?![\s\S]*no real pieces) => put_aside has three columns. Give each row its reason, no real pieces, as it was.
coach: \bref\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll] => Every hire has a ref. It is the pieces of H123 that are missing.
coach: \bref\s+[Ii][Nn]\s*\(\s*' => H123 stands there twice, and one of the two is a good hire. Test the pieces, not the ref.
coach: \bref\s+[Nn][Oo][Tt]\s+[Ii][Nn] => The other H123 is clean, so this one counts as found. A ref that stands there twice cannot tell them apart. Test the pieces.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+ref\s*,\s*pieces\s+[Ff][Rr][Oo][Mm]\s+monday\s+[Ww][Hh][Ee][Rr][Ee]\s+[^;]*([Ii][Ss]\s+[Nn][Uu][Ll][Ll]|<\s*1\s*\)\s*[Ii][Ss]\s+[Nn][Oo][Tt]|[Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee]\s*\(\s*pieces\s*,\s*[1-9]) => Now H123 without pieces lies among the clean ones. A count does not show whether each row lies in the right place.
coach: [Ii][Nn][Tt][Oo]\s+clean\s+[Ss][Ee][Ll][Ee][Cc][Tt]\s+ref\s*,\s*pieces\s+[Ff][Rr][Oo][Mm]\s+monday\s*;|[Ii][Nn][Tt][Oo]\s+clean[^;]*>=\s*0 => Now a hire without real pieces is clean. The first table takes only 1 piece or more, as before.
coach: 'no real pieces'\s+[Ff][Rr][Oo][Mm]\s+monday\s*; => Now the good hires are put aside as well. Keep only those that are not surely good.
coach: <\s*1\s+[Aa][Nn][Dd]\s => Nothing can be a small number and missing at the same time. One of the two is enough.
coach: \bpieces\s*<=\s*1\b => H122 has 1 piece and is clean already. Now it lies in both tables.
coach: \(\s*pieces\s*<\s*1\s*\)\s*[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Tt][Rr][Uu][Ee] => IS NOT TRUE turns round what stands in the brackets. So put the rule for a good hire in there.
coach: [Nn][Oo][Tt]\s*\(\s*pieces|\)\s*[Ii][Ss]\s+[Ff][Aa][Ll][Ss][Ee] => For H123 the test gives NULL, neither yes nor no. So it still falls between the tables. See 5.2, The row that slips through.
coach: [Ww][Hh][Ee][Rr][Ee]\s+pieces\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll] => H123 is found, and now H125 is lost. It has 0 pieces. Take both.
coach: \bpieces\s*=\s*0\b => H127 has -1 pieces, and that is not 0. Everything below 1 is bad.
coach: \bpieces\s*<\s*1\s*; => The pieces of one H123 are NULL. That is not 1 or more, and not less than 1 either. So neither table takes it.
miss: The numbers are 8, 5 and 3. H123 without pieces, H125 and H127 have to wait.
hint: The second WHERE must take all that the first one leaves, the no and the missing answer alike.
```

### An owner and a limit

A quarantine needs an owner: a person with a name, who looks at the rows and empties it. It also needs a limit, such as "more than 2 rows in 100, and the load stops". Without the two, it becomes a drawer that nobody opens. Fermata has opened one. She says it was delicious.

A table can do the stopping, too: as a [[gate]], where a load passes or stops. Make one with `CREATE TABLE gate (bad INTEGER NOT NULL CHECK (bad = 0))`, and put the number of bad rows in. Anything but 0 is an error, and so is a NULL. Whatever runs your SQL must then stop at the first error, so test that too.

The owner also needs a reason for each row. "Bad" is no reason. `no such band` is one, for then the owner knows whom to ask. Some rows have two faults. The first yes of a <<sec:data:match.reasons|CASE>> wins, so put the reasons in the order in which somebody should deal with them.

```widget cell id=one-reason-to-wait
lang: sql
title: Why does it have to wait?
task: Four late hires come in first. Two reasons to wait are there. Put two more between them: `no such band` (missing, or not in cards), then `no real pieces` (missing or below 1).
code:
  INSERT INTO monday VALUES
    ('H127', '0999', '2026-04-09',
     '2026-04-08', 2, 1200),
    ('H128', NULL, '2026-04-09',
     '2026-04-10', 0, 1500),
    ('H129', '0044', '2026-04-09',
     '2026-04-09', 1, 900),
    ('H130', '0058', '2026-04-09',
     '2026-04-11', -1, 800);
  WITH judged AS (
    SELECT ref, CASE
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
  INSERT INTO monday VALUES
    ('H127', '0999', '2026-04-09',
     '2026-04-08', 2, 1200),
    ('H128', NULL, '2026-04-09',
     '2026-04-10', 0, 1500),
    ('H129', '0044', '2026-04-09',
     '2026-04-09', 1, 900),
    ('H130', '0058', '2026-04-09',
     '2026-04-11', -1, 800);
  WITH judged AS (
    SELECT ref, CASE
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
accept: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN band IS NULL OR band NOT IN (SELECT id FROM cards) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
accept: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN pieces IS NULL OR pieces < 1 THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN back < out THEN 'back before out' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN back < out THEN 'back before out' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN back < out THEN 'back before out' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN back < out THEN 'back before out' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN back < out THEN 'back before out' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN back < out THEN 'back before out' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN back < out THEN 'back before out' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN back < out THEN 'back before out' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN back < out THEN 'back before out' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN back < out THEN 'back before out' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN back < out THEN 'back before out' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN back < out THEN 'back before out' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN pieces < 1 THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN pieces IS NULL THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN pieces <= 1 OR pieces IS NULL THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN pieces < 1 OR pieces = NULL THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN NOT (pieces >= 1) THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.band = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE band = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN band = '0999' THEN 'no such band' WHEN pieces < 1 THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'No such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back <= out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = m.band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band', WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = ref) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN no such band WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) OR (pieces >= 1) IS NOT TRUE THEN 'no such band' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN pieces >= 1 THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN band NOT IN (SELECT id FROM cards) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN pieces = 0 OR pieces IS NULL THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN NOT (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pices >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' ELSE NULL WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800) WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN band IS NULL THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN band IN ('0999') THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN band = '0999' OR band IS NULL THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
expect:
  H122 | back before out
  H123 | no real pieces
  H123 | ref twice
  H124 | no such band
  H125 | no real pieces
  H127 | back before out
  H128 | no such band
  H130 | no real pieces
needs: The reasons are right. But do not name the bands by hand: the table cards knows which ones there are.
  cards
syntax: [Tt][Hh][Ee][Nn]\s+(no|back|ref)\b => A reason is a text, so it needs quote marks.
syntax: [Tt][Hh][Ee][Nn]\s+'[^']*'\s*, => There is no comma between the lines of a CASE.
syntax: [Ee][Ll][Ss][Ee][\s\S]*[Ww][Hh][Ee][Nn] => ELSE comes last, behind all the questions.
syntax: [Ee][Xx][Ii][Ss][Tt][Ss]\s*\([^()]*\)\s*[Ww][Hh][Ee][Nn]|[Tt][Rr][Uu][Ee]\s*[Ww][Hh][Ee][Nn] => A WHEN has no THEN. Each question needs its answer.
syntax: [Ii][Nn][Tt][Oo]\s+\w+[^;]*\)\s*([Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Ii][Tt][Hh]|[Cc][Rr][Ee][Aa][Tt][Ee]|[Ii][Nn][Ss][Ee][Rr][Tt]) => A semicolon ends the INSERT. It is gone here.
coach: ^(?=[\s\S]*?([(.,=<>]\s*|\b([Ww][Hh][Ee][Rr][Ee]|[Aa][Nn][Dd]|[Oo][Rr]|[Bb][Yy]|[Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Hh][Ee][Nn]|[Ff][Rr][Oo][Mm]|[Jj][Oo][Ii][Nn]|[Nn][Oo][Tt]|[Oo][Nn]|[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt])\s+)(?!(select|from|where|and|or|not|in|is|null|true|false|as|on|join|left|right|full|outer|inner|cross|natural|using|group|by|having|order|asc|desc|limit|with|insert|into|values|delete|update|set|create|table|view|case|when|then|else|end|exists|between|like|glob|distinct|union|all|except|intersect|over|partition|rows|count|sum|total|min|max|avg|abs|round|coalesce|ifnull|nullif|iif|date|julianday|strftime|typeof|length|substr|trim|upper|lower|replace|cast|integer|text|real|row_number|instr|rowid|monday|cards|judged|reason|ref|band|out|back|pieces|cents|id|name|phone)\b)([a-z_]\w+)\b)(?![\s\S]*(\b[Aa][Ss]|\)|[Ff][Rr][Oo][Mm]\s+\w+|[Jj][Oo][Ii][Nn]\s+\w+)\s+\4\b)(?![\s\S]*\b\4\s+[Aa][Ss]\s*\() => One of these names is not known here. monday has ref, band, out, back, pieces and cents. cards has id, name and phone.
coach: ^(?![\s\S]*[Ii][Nn][Ss][Ee][Rr][Tt]) => The late papers are gone from your program. Leave the INSERT where it was.
coach: (=|<>|!=)\s*[Nn][Uu][Ll][Ll] => Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
coach: [Nn][Oo][Tt]\s*[(]?\s*(\w+\.)?pieces\s*>=\s*1\s*[)]?\s*[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Tt][Rr][Uu][Ee] => Now the test is turned round twice, so it finds the good pieces. IS NOT TRUE does it alone. Take away the NOT in front.
coach: \bm\.band\b(?![\s\S]*monday\s+m\b) => Nothing is called m here. Write monday.band, or only band.
coach: \bc(ards)?\.band\b|\bband\s*=\s*band\b => cards has no column band. The number of a band stands there in the column id.
coach: c\.id\s*=\s*(\w+\.)?ref\b => A ref is the number of a hire. Compare the band with the card.
coach: ^(?![\s\S]*(no such band|no real pieces)) => The CASE still knows two reasons only. Put the two new questions between them, each with WHEN and THEN.
coach: ^(?![\s\S]*'no such band')[\s\S]*'[Nn]o such|^(?![\s\S]*'no real pieces')[\s\S]*'[Nn]o (real )?pieces|'No  => The reasons must be written letter for letter, all in small letters.
coach: [Tt][Hh][Ee][Nn]\s+'(?!(back before out|no such band|no real pieces|ref twice)')[^']*' => Write the reasons letter for letter, as they stand in the task: `no such band`, `no real pieces`.
coach: ^(?![\s\S]*'no such band') => H124 has only one hire and good days, and still its band 0999 has no card. Ask for the band too: see 5.3, Once, and known.
coach: ^(?![\s\S]*'no real pieces') => The reason no real pieces never comes. Give the pieces a question of their own, behind the one for the band.
coach: \bband\s*(=|[Ii][Nn]\s*\()\s*' => That names one band by hand. The table cards knows which bands there are.
coach: ^(?![\s\S]*((\w+\.)?band\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]|[Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee]\s*\(\s*(\w+\.)?band))[\s\S]*(\w+\.)?band\s+[Nn][Oo][Tt]\s+[Ii][Nn]\s*\(\s*[Ss][Ee][Ll][Ee][Cc][Tt] => H128 names no band at all, and NOT IN has no answer for a NULL. Ask with NOT EXISTS.
coach: [Ww][Hh][Ee][Nn]\s+(\w+\.)?band\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]\s+[Tt][Hh][Ee][Nn] => H124 names a band, 0999, and that one has no card. Ask the table cards.
coach: [Ww][Hh][Ee][Nn]\s+[Ee][Xx][Ii][Ss][Tt][Ss]|[Ww][Hh][Ee][Nn]\s+(\w+\.)?band\s+[Ii][Nn] => That finds the bands that do have a card. Turn the question round.
coach: \bback\s*<=\s*(\w+\.)?out => H129 went out and came back on the same day, and that is fine. Leave the first question as it was.
coach: ^(?![\s\S]*reason\s+[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll]) => Only those with a reason have to wait. Leave the last line as it was.
coach: no such band'[\s\S]*back before out' => H127 came back too early, and it has no card either. The task keeps back before out as the first question.
coach: no real pieces'[\s\S]*no such band' => H128 has no band and no pieces. The task asks for the band before the pieces.
coach: ref twice'[\s\S]*no real pieces' => One H123 has no pieces, and it is only called a double now. The first yes wins, so the new questions go above ref twice.
coach: \bpieces\s*<=\s*1\b|\bpieces\s*>\s*1\b => H129 has 1 piece, and that is enough.
coach: [Ww][Hh][Ee][Nn]\s+[(]?(\w+\.)?pieces\s*>=\s*1\s*\)?\s*[Tt][Hh][Ee][Nn] => That gives the reason to the hires with good pieces. Turn the question round.
coach: [Ww][Hh][Ee][Nn]\s+(\w+\.)?pieces\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]\s+[Tt][Hh][Ee][Nn] => H125 has 0 pieces, and that is no hire either. Missing or below 1, says the task.
coach: \bpieces\s*=\s*0\b => H130 has -1 pieces, and that is not 0. Everything below 1 is bad.
coach: [Ww][Hh][Ee][Nn]\s+([Nn][Oo][Tt]\s*)?[(]?\s*(\w+\.)?pieces\s*(<|>=)\s*1\s*\)?\s+[Tt][Hh][Ee][Nn] => One H123 has no pieces at all, and it is only called a double. For a missing number, the test gives no yes.
miss: Eight of the eleven hires have to wait. H129 is not among them.
hint: The band is a question for NOT EXISTS, the pieces are one for IS NOT TRUE.
```

You can now put bad rows aside with a reason, and count whether all are still there.

```checkpoint
choose: 7 hires came in. 2 are clean, and 4 were put aside. What do you do?
  ( ) Nothing, 4 is not many | Add them up first.
  (x) Look for the one that is missing | Yes. 2 and 4 make 6.
choose: The numbers add up now. Is each row in the right table?
  ( ) Yes, that is what the sum shows | Two rows may have changed places.
  (x) That is not proved | Yes. A row may lie in the wrong table. One may even lie in both, and another in none.
choose: Who empties the quarantine?
  (x) A person whose name is written down | Yes. Otherwise nobody does.
  ( ) Whoever has time | Then it fills up.
```

## Three errors, one good total {#checks.totals}

For each day, Winnie writes on a slip of paper how many hires went out, and their fees together. The slips stand in the table `slip` (`day`, `hires`, `cents`). So you can compare the load with its source:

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

A sum that you keep beside the data, only to compare it, is a [[control-total|control total]]. 7 and 7, 22000 and 22000. Winnie puts the kettle on.

Then she looks again. The fee of H122 is 500 too low. H123 was loaded twice, and that is 2400 too much. And a hire of 9 April for 1900 was never loaded.

```widget scene id=three-wrongs
title: Three wrongs make a right
step: The fee of H122 was typed wrong. The count is right, and 500 cents are missing.
  table faults what hires cents
    "wrong fee" 0 -500 new
step: H123 came twice. One hire and 2400 cents too many.
  table faults what hires cents
    "wrong fee" 0 -500
    "came twice" 1 2400 new
step: One hire was never loaded. One hire and 1900 cents too few.
  table faults what hires cents
    "wrong fee" 0 -500
    "came twice" 1 2400
    "never loaded" -1 -1900 new
step: Now add them up, column by column.
  table faults what hires cents
    "wrong fee" 0 -500
    "came twice" 1 2400
    "never loaded" -1 -1900
  table total hires cents
    0 0 new
```

These are [[cancelling-errors|cancelling errors]]: one hides the other. They hide best in a big sum. So compare smaller groups, such as each day, and always both count and sum. Even then, two errors on the same day can cancel.

The step `days` makes one row for each day. With `SUM` or `COUNT`, a column that is not in `GROUP BY` comes from some row, and nobody knows which. Most databases, Snowflake too, refuse that. SQLite says nothing.

`FULL JOIN` keeps the rows of both sides, as in <<sec:data:match.reasons>>. In SQLite, `a IS NOT b` is a yes when the two differ, also when only one of them is NULL. Most other databases, Snowflake too, write it `a IS DISTINCT FROM b`. SQLite knows that form as well.

The answer has five columns. On a phone, swipe it to the left.

```widget cell id=day-by-day
lang: sql
title: Look at each day
task: Late papers come in first. Show each day that differs in hires or in cents: the day, the hires loaded and on paper, the cents loaded and on paper. A day may stand on one side only.
code:
  INSERT INTO monday VALUES
    ('H127', '0044', '2026-04-10',
     '2026-04-11', 1, 2000),
    ('H128', '0012', '2026-04-13',
     '2026-04-14', 1, 1000),
    ('H129', '0007', '2026-04-13',
     '2026-04-15', 2, 1500);
  INSERT INTO slip VALUES
    ('2026-04-13', 1, 2500);
  WITH days AS (
    SELECT out, COUNT(*) AS hires,
      SUM(cents) AS cents
    FROM monday
    GROUP BY out)
  SELECT d.out AS day,
    d.hires, s.hires AS slip_hires,
    d.cents, s.cents AS slip_cents
  FROM days d
  JOIN slip s ON s.day = d.out;
key:
  INSERT INTO monday VALUES
    ('H127', '0044', '2026-04-10',
     '2026-04-11', 1, 2000),
    ('H128', '0012', '2026-04-13',
     '2026-04-14', 1, 1000),
    ('H129', '0007', '2026-04-13',
     '2026-04-15', 2, 1500);
  INSERT INTO slip VALUES
    ('2026-04-13', 1, 2500);
  WITH days AS (
    SELECT out, COUNT(*) AS hires,
      SUM(cents) AS cents
    FROM monday
    GROUP BY out)
  SELECT
    COALESCE(d.out, s.day) AS day,
    d.hires, s.hires AS slip_hires,
    d.cents, s.cents AS slip_cents
  FROM days d
  FULL JOIN slip s ON s.day = d.out
  WHERE d.hires IS NOT s.hires
    OR d.cents IS NOT s.cents;
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS DISTINCT FROM s.hires OR d.cents IS DISTINCT FROM s.cents;
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE COALESCE(d.hires, 0) <> COALESCE(s.hires, 0) OR COALESCE(d.cents, 0) <> COALESCE(s.cents, 0);
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE (d.hires = s.hires AND d.cents = s.cents) IS NOT TRUE;
accept: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE (d.hires, d.cents) IS NOT (s.hires, s.cents);
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d JOIN slip s ON s.day = d.out WHERE d.hires <> s.hires OR d.cents <> s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires <> s.hires OR d.cents <> s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d LEFT JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM slip s LEFT JOIN days d ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d RIGHT JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires AND d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT s.day AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS s.hires OR d.cents IS s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.out IS NULL OR s.day IS NULL;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires <> s.hires OR d.cents <> s.cents OR s.day = NULL;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, d.cents, s.hires, s.cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.day WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE hires IS NOT hires OR cents IS NOT cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires, d.cents IS NOT s.hires, s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out HAVING d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY band) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(s.day, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, COALESCE(d.hires, 0), s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.out IS NOT NULL AND (d.hires IS NOT s.hires OR d.cents IS NOT s.cents);
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d JOIN slip s;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, COALESCE(d.hires, 0), COALESCE(s.hires, 0) AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE COALESCE(d.hires, 0) <> COALESCE(s.hires, 0) OR COALESCE(d.cents, 0) <> COALESCE(s.cents, 0);
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE NOT (d.hires = s.hires AND d.cents = s.cents);
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE NOT d.hires = s.hires OR NOT d.cents = s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out GROUP BY d.out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d JOIN slip s ON s.day = d.out GROUP BY d.out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE COALESCE(d.hires, 0) <> COALESCE(s.hires, 0);
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE COALESCE(d.cents, 0) <> COALESCE(s.cents, 0);
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, hires, s.hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hire, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500) INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR WHERE d.cents IS NOT s.cents;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.out IS NOT NULL;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires <> s.hires;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d LEFT JOIN slip s ON s.day = d.out;
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); SELECT '2026-04-06', 2, 2, 4500, 5000 UNION ALL SELECT '2026-04-07', 3, 2, 8900, 6500 UNION ALL SELECT '2026-04-09', NULL, 1, NULL, 1900 UNION ALL SELECT '2026-04-10', 1, NULL, 2000, NULL UNION ALL SELECT '2026-04-13', 2, 1, 2500, 2500;
expect:
  2026-04-06 | 2 | 2 | 4500 | 5000
  2026-04-07 | 3 | 2 | 8900 | 6500
  2026-04-10 | 1 | NULL | 2000 | NULL
  2026-04-13 | 2 | 1 | 2500 | 2500
  2026-04-09 | NULL | 1 | NULL | 1900
needs: The rows are right. But let the query find the days: count in monday, as the step days did.
  FROM monday
syntax: [Ww][Hh][Ee][Rr][Ee]\s+d\.\w+\s*, => Compare the numbers one by one, with OR between the two tests.
syntax: [Ff][Rr][Oo][Mm]\s+(days|slip)[^;]*[Ww][Hh][Ee][Rr][Ee][^;]*[Ww][Hh][Ee][Rr][Ee] => A query has one WHERE. Join the two tests with OR.
syntax: [Ii][Nn][Tt][Oo]\s+\w+[^;]*\)\s*([Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Ii][Tt][Hh]|[Cc][Rr][Ee][Aa][Tt][Ee]|[Ii][Nn][Ss][Ee][Rr][Tt]) => A semicolon ends the INSERT. It is gone here.
coach: ^(?=[\s\S]*?([(.,=<>]\s*|\b([Ww][Hh][Ee][Rr][Ee]|[Aa][Nn][Dd]|[Oo][Rr]|[Bb][Yy]|[Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Hh][Ee][Nn]|[Ff][Rr][Oo][Mm]|[Jj][Oo][Ii][Nn]|[Nn][Oo][Tt]|[Oo][Nn]|[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt])\s+)(?!(select|from|where|and|or|not|in|is|null|true|false|as|on|join|left|right|full|outer|inner|cross|natural|using|group|by|having|order|asc|desc|limit|with|insert|into|values|delete|update|set|create|table|view|case|when|then|else|end|exists|between|like|glob|distinct|union|all|except|intersect|over|partition|rows|count|sum|total|min|max|avg|abs|round|coalesce|ifnull|nullif|iif|date|julianday|strftime|typeof|length|substr|trim|upper|lower|replace|cast|integer|text|real|row_number|instr|rowid|monday|slip|days|day|out|hires|cents|ref|band|back|pieces)\b)([a-z_]\w+)\b)(?![\s\S]*(\b[Aa][Ss]|\)|[Ff][Rr][Oo][Mm]\s+\w+|[Jj][Oo][Ii][Nn]\s+\w+)\s+\4\b)(?![\s\S]*\b\4\s+[Aa][Ss]\s*\() => One of these names is not known here. days has out, hires and cents. slip has day, hires and cents.
coach: ^(?![\s\S]*[Ii][Nn][Ss][Ee][Rr][Tt]) => The late papers are gone from your program. Leave the INSERT where it was.
coach: (=|<>|!=)\s*[Nn][Uu][Ll][Ll] => Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
coach: ^(?![\s\S]*[Uu][Nn][Ii][Oo][Nn])[\s\S]*\)\s*[Ss][Ee][Ll][Ee][Cc][Tt][^;]*(?<![.])(?<!AS )(?<!as )\b(hires|cents)\b => Both sides have the columns hires and cents. Say which one you mean, as in d.hires and s.hires.
coach: [Jj][Oo][Ii][Nn]\s+slip(\s+[Aa][Ss])?(\s+s)?\s*(;|[Ww][Hh][Ee][Rr][Ee]|[Gg][Rr][Oo][Uu][Pp]) => ON is missing. Now each loaded day stands beside each slip. Say when the two belong together.
coach: \bd\.day\b|\bs\.out\b => In days the day is called out, on paper it is called day. So say d.out and s.day.
coach: \)\s*[Ss][Ee][Ll][Ee][Cc][Tt][\s\S]*[Hh][Aa][Vv][Ii][Nn][Gg] => Here the groups are made already, in the step days. Test their rows with WHERE.
coach: [Ff][Rr][Oo][Mm]\s+(days|slip)[^;]*[Gg][Rr][Oo][Uu][Pp] => The step days has made the groups already. Here you only compare. Keep the days where a number differs, with WHERE.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]\s+(?!(\w+\.)?out\b|\d|[Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee])\w => One row of paper is one day. So make one group for each day out, as it was.
coach: \bcents\s+[Ii][Ss]\s+[Nn][Oo][Tt]\s+(\w+\.)?cents\s+[Aa][Nn][Dd]|\bhires\s+[Ii][Ss]\s+[Nn][Oo][Tt]\s+(\w+\.)?hires\s+[Aa][Nn][Dd] => With AND, both numbers must differ. One of them is enough.
coach: [Ww][Hh][Ee][Rr][Ee]\s+d\.(hires|cents)\s+[Ii][Ss]\s+(\w+\.)?(hires|cents) => Those are the days that agree. You want the others.
coach: [Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee]\s*\(\s*(\w+\.)?(hires|cents)\s*,\s*0\s*\)[^;]*[Ff][Rr][Oo][Mm]\s+(days|slip) => A 0 says that somebody counted, and there was nothing. Here nobody wrote a line, so show the NULL.
coach: ^(?![\s\S]*[Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee]\s*\(\s*(\w+\.)?(hires|cents)\b)[\s\S]*[Ff][Uu][Ll][Ll][\s\S]*(<>|!=) => The join keeps 9 and 10 April, and the WHERE drops them again: NULL is not unequal to anything. Compare with IS NOT.
coach: ^(?![\s\S]*([Ff][Uu][Ll][Ll]|[Ll][Ee][Ff][Tt]|[Rr][Ii][Gg][Hh][Tt]|[Uu][Nn][Ii][Oo][Nn]))[\s\S]*[Ww][Hh][Ee][Rr][Ee] => Three days differ on both sides. But 9 April stands on paper only, and 10 April was loaded only. A JOIN drops a day without a partner.
coach: ^(?![\s\S]*([Ff][Uu][Ll][Ll]|[Ll][Ee][Ff][Tt]|[Rr][Ii][Gg][Hh][Tt]|[Uu][Nn][Ii][Oo][Nn])) => 8 April agrees and need not be here. And two days are missing, because each stands on one side only.
coach: ^(?![\s\S]*([Ff][Uu][Ll][Ll]|[Uu][Nn][Ii][Oo][Nn]))[\s\S]*([Ff][Rr][Oo][Mm]\s+slip[^;]*[Ll][Ee][Ff][Tt]|[Ff][Rr][Oo][Mm]\s+days[^;]*[Rr][Ii][Gg][Hh][Tt]) => Now each day on paper stays. But 10 April was loaded and is not on paper. Keep both sides.
coach: ^(?![\s\S]*([Ff][Uu][Ll][Ll]|[Uu][Nn][Ii][Oo][Nn]))[\s\S]*([Ll][Ee][Ff][Tt]|[Rr][Ii][Gg][Hh][Tt]) => Now each loaded day stays. But 9 April stands on paper only, and that is the worst case. Keep both sides.
coach: [Ww][Hh][Ee][Rr][Ee]\s+(\w+\.)?\w+\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]\s+[Oo][Rr]\s+(\w+\.)?\w+\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]\s*; => Those days are missing on one side. 6, 7 and 13 April stand on both sides, and their numbers differ.
coach: [Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll] => That throws out the days that stand on one side only. Those are the ones to look for.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => 8 April agrees and need not be here. Keep only the days where a number differs.
coach: [Nn][Oo][Tt]\s*[(]?\s*[ds]\.\w+\s*= => For 9 and 10 April, the = gives NULL, and NOT leaves it NULL. So the WHERE drops both days. Compare with IS NOT.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee][^;]*cents) => 6 April has 2 hires on both sides, and its cents differ. Compare the cents too.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee][^;]*hires) => 13 April has 2500 cents on both sides, but 2 hires here and 1 there. Compare the hires too.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+(d\.out|s\.day|[Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee]\s*\(\s*(d\.out\s*,\s*d\.out|s\.day\s*,\s*s\.day)\s*\)) => One line has no day. The day stands on the other side there. COALESCE takes the first that is not NULL.
miss: Five days differ. Show five columns: the day, both numbers of hires, then both numbers of cents.
hint: Which join keeps the rows of both sides, also those without a partner?
hint: A number may be missing on one side. IS NOT sees that as a difference, and <> does not.
```

### How fresh is it?

"Loaded this morning" says when somebody pressed the button. It does not say how old the data is. That is its [[freshness]]: what is the newest day in it? The table `store` has a row for each trip of the van, and `SELECT MAX(day) FROM store` says 28 March. If today is 7 April, you have loaded old data.

Take a day on which something happened, like a trip. A planned day may lie in the future, and until it has passed the data looks fresh. A typing error such as 2062 does the same, so check for days in the future first.

You can now compare a load with its source, and find errors that hide behind a good total.

```checkpoint
choose: The totals agree, and two days do not. How can that be?
  (x) The errors cancel each other | Yes. One day has too much, and the other too little.
  ( ) The totals were added up wrongly | They may be right to the cent.
choose: What do you compare with the source?
  ( ) The number of rows, that is enough | A wrong fee does not change the number of rows.
  (x) The count and the sum, for each group | Yes. The smaller the group, the less can hide in it.
choose: The van drives every day. The load ran an hour ago, and its newest trip is ten days old. What do you know?
  ( ) The data is fresh | Only the load is.
  (x) The load is fresh, and the data is old | Yes. Those are two questions.
```

## New pianos {#checks.workshop}

The Wimpernels rent out pianos now, too. For April there are six new rentals. Winnie typed them between two phone calls:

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

`no` is the number of the rental, `piano` the number of the piano, and `months` says how long. `cents` is the price. `start` is the first day. All pianos that exist stand in the table `pianos`, with their number in the column `id`.

You can see some faults already. In a list of six hundred you would not, so let the checks look.

### Four rules, one report

The first rule looks for doubles, the second one for pianos that do not exist, as in <<sec:data:checks.links>>. Watch rental 33, which has no piano at all. Two rules are still missing, both as in <<sec:data:checks.unknown>>. One says how many months are allowed: 1 is fine, a missing number is not. The other asks whether anything came at all. The report is a view, as in <<sec:data:checks.report>>, so it can run again when Fermata has eaten the list.

```widget cell id=ws5-four-checks
lang: sql
title: Check the new rentals
task: In the view, `piano known` overlooks a row. Mend it. Add `months at least 1`, then `not empty`: 1 if the table has no row, else 0. The report runs after three late rentals, and again without any rows.
code:
  CREATE VIEW report AS
  SELECT 'number once' AS rule,
    COUNT(*) AS bad
  FROM (SELECT no FROM pianos_new
    GROUP BY no
    HAVING COUNT(*) > 1)
  UNION ALL
  SELECT 'piano known', COUNT(*)
  FROM pianos_new
  WHERE piano NOT IN (
    SELECT id FROM pianos);
  INSERT INTO pianos_new VALUES
    (36, 'P01', '2026-04-14', 1, 0),
    (36, 'P03', '2026-04-15',
     NULL, NULL),
    (36, 'P12', '2026-04-16',
     -1, 100);
  SELECT * FROM report
  ORDER BY rule;
  DELETE FROM pianos_new;
  SELECT * FROM report
  ORDER BY rule;
key:
  CREATE VIEW report AS
  SELECT 'number once' AS rule,
    COUNT(*) AS bad
  FROM (SELECT no FROM pianos_new
    GROUP BY no
    HAVING COUNT(*) > 1)
  UNION ALL
  SELECT 'piano known', COUNT(*)
  FROM pianos_new n
  WHERE NOT EXISTS (
    SELECT 1 FROM pianos p
    WHERE p.id = n.piano)
  UNION ALL
  SELECT 'months at least 1',
    COUNT(*)
  FROM pianos_new
  WHERE (months >= 1) IS NOT TRUE
  UNION ALL
  SELECT 'not empty', COUNT(*) = 0
  FROM pianos_new;
  INSERT INTO pianos_new VALUES
    (36, 'P01', '2026-04-14', 1, 0),
    (36, 'P03', '2026-04-15',
     NULL, NULL),
    (36, 'P12', '2026-04-16',
     -1, 100);
  SELECT * FROM report
  ORDER BY rule;
  DELETE FROM pianos_new;
  SELECT * FROM report
  ORDER BY rule;
accept: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new WHERE piano IS NULL OR piano NOT IN (SELECT id FROM pianos) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
accept: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE months < 1 OR months IS NULL UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
accept: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n LEFT JOIN pianos p ON p.id = n.piano WHERE p.id IS NULL UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
accept: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', NOT EXISTS (SELECT 1 FROM pianos_new); INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
accept: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', CASE WHEN COUNT(*) = 0 THEN 1 ELSE 0 END FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new WHERE piano NOT IN (SELECT id FROM pianos) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE months < 1 UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new WHERE piano NOT IN (SELECT id FROM pianos) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE months < 1 UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months > 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE months <= 1 OR months IS NULL UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months < 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE NOT (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE months >= 1 UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano); INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months ok', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'Not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', 2 UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.id) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.piano = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE piano = piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new WHERE piano IS NULL UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE months < 1 OR months = NULL UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano); INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule; SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE; SELECT 'not empty', COUNT(*) = 0 FROM pianos_new;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE months = 0 OR months IS NULL UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE NOT (months >= 1) UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; SELECT * FROM report;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n LEFT JOIN pianos p ON p.id = n.piano UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n JOIN pianos p ON p.id <> n.piano UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) > 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) FROM pianos_new HAVING COUNT(*) = 0; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', 1 FROM pianos_new HAVING COUNT(*) = 0; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) FROM pianos_new WHERE COUNT(*) = 0; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) IS NULL FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) FROM pianos_new WHERE no IS NULL; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', 0; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', EXISTS (SELECT 1 FROM pianos_new); INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', no = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (month >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*), 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano); UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100) SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty' COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', SUM(no) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; SELECT * FROM report ORDER BY rule;
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE n.piano IN ('P09', 'P12') OR n.piano IS NULL UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reject: SELECT 'months at least 1', 3 UNION ALL SELECT 'not empty', 0 UNION ALL SELECT 'number once', 2 UNION ALL SELECT 'piano known', 3; SELECT 'months at least 1', 0 UNION ALL SELECT 'not empty', 1 UNION ALL SELECT 'number once', 0 UNION ALL SELECT 'piano known', 0;
expect:
  months at least 1 | 3
  not empty | 0
  number once | 2
  piano known | 3
  months at least 1 | 0
  not empty | 1
  number once | 0
  piano known | 0
needs: The report must come out of the view, both times. Leave the lines below it as they were.
  INSERT INTO pianos_new VALUES
    (36, 'P01', '2026-04-14', 1, 0),
    (36, 'P03', '2026-04-15',
     NULL, NULL),
    (36, 'P12', '2026-04-16',
     -1, 100);
  SELECT * FROM report
  ORDER BY rule;
  DELETE FROM pianos_new;
  SELECT * FROM report
  ORDER BY rule;
needs: The report is right. But do not name the pianos by hand: the table pianos knows which ones there are.
  pianos
syntax: ;\s*[Uu][Nn][Ii][Oo][Nn] => The view ends at its semicolon. All four rules stand in front of it.
syntax: 'not empty'\s*[^,\s] => Between the name and the number stands a comma.
syntax: [Ss][Ee][Ll][Ee][Cc][Tt][^;]*[Tt][Rr][Uu][Ee]\s*[Ss][Ee][Ll][Ee][Cc][Tt] => Between two rules stands UNION ALL.
syntax: [Ii][Nn][Tt][Oo]\s+\w+[^;]*\)\s*([Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Ii][Tt][Hh]|[Cc][Rr][Ee][Aa][Tt][Ee]|[Ii][Nn][Ss][Ee][Rr][Tt]) => A semicolon ends the INSERT. It is gone here.
coach: ^(?=[\s\S]*?([(.,=<>]\s*|\b([Ww][Hh][Ee][Rr][Ee]|[Aa][Nn][Dd]|[Oo][Rr]|[Bb][Yy]|[Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Hh][Ee][Nn]|[Ff][Rr][Oo][Mm]|[Jj][Oo][Ii][Nn]|[Nn][Oo][Tt]|[Oo][Nn]|[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt])\s+)(?!(select|from|where|and|or|not|in|is|null|true|false|as|on|join|left|right|full|outer|inner|cross|natural|using|group|by|having|order|asc|desc|limit|with|insert|into|values|delete|update|set|create|table|view|case|when|then|else|end|exists|between|like|glob|distinct|union|all|except|intersect|over|partition|rows|count|sum|total|min|max|avg|abs|round|coalesce|ifnull|nullif|iif|date|julianday|strftime|typeof|length|substr|trim|upper|lower|replace|cast|integer|text|real|row_number|instr|rowid|pianos|pianos_new|report|rule|bad|no|piano|start|months|cents|id|empty)\b)([a-z_]\w+)\b)(?![\s\S]*(\b[Aa][Ss]|\)|[Ff][Rr][Oo][Mm]\s+\w+|[Jj][Oo][Ii][Nn]\s+\w+)\s+\4\b)(?![\s\S]*\b\4\s+[Aa][Ss]\s*\() => One of these names is not known here. pianos_new has no, piano, start, months and cents. pianos has id.
coach: ^(?![\s\S]*[Ii][Nn][Ss][Ee][Rr][Tt][\s\S]*[Ff][Rr][Oo][Mm]\s+report[\s\S]*[Dd][Ee][Ll][Ee][Tt][Ee][\s\S]*[Ff][Rr][Oo][Mm]\s+report) => The report must run twice, after the late rentals and without rows. Leave the lines below the view as they were.
coach: (=|<>|!=)\s*[Nn][Uu][Ll][Ll] => Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
coach: ^(?![^;]*'[^']*month[^']*')(?![\s\S]*;[\s\S]*'[^']*month) => The view still knows no rule for the months. Add `months at least 1`, and then `not empty`.
coach: ^(?![^;]*([Uu][Nn][Ii][Oo][Nn][^;]*){3}) => All four rules belong inside the view, before its semicolon, with UNION ALL between them.
coach: ^(?![\s\S]*'months at least 1')|^(?![\s\S]*'not empty') => The names must be written letter for letter, in quote marks: `months at least 1`, `not empty`.
coach: 'not empty'\s*,\s*[^;]*,\s*\d+\s*[Ff][Rr][Oo][Mm] => All rules need the same two columns: the name, and a number.
coach: \bp(ianos)?\.piano\b|\bn\.id\b|\bpiano\s*=\s*piano\b => In pianos the number is called id, in pianos_new it is called piano. Compare those two.
coach: [Jj][Oo][Ii][Nn][^;]*(<>|!=) => Each piano is different from some other piano. You want those that are not in the list at all.
coach: [Jj][Oo][Ii][Nn](?![^;]*\bid\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]) => The join keeps all rentals. Count only those where no piano was found.
coach: [Ww][Hh][Ee][Rr][Ee]\s+(\w+\.)?piano\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]\s*([Uu][Nn][Ii][Oo][Nn]|;) => That is the rental without a piano. Rental 35 has one, P09, and it is not in the list of pianos.
coach: ^(?![\s\S]*([Nn][Oo][Tt]\s+[Ee][Xx][Ii][Ss][Tt][Ss]|[Nn][Oo][Tt]\s+[Ii][Nn]))[\s\S]*[Ww][Hh][Ee][Rr][Ee]\s+[Ee][Xx][Ii][Ss][Tt][Ss] => That counts the rentals whose piano is known. Turn the question round.
coach: ^(?![\s\S]*piano\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll])[\s\S]*[Nn][Oo][Tt]\s+[Ii][Nn] => Rental 33 has no piano at all, and NOT IN looks away. Ask with NOT EXISTS.
coach: \bmonths\s*(>\s*1|<=\s*1|>=\s*2|<\s*2)\b => One month is enough. At least 1 means that 1 is fine.
coach: [Nn][Oo][Tt]\s*[(]?\s*months\s*>=\s*1\s*[)]?\s*[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Tt][Rr][Uu][Ee] => Now the test is turned round twice, so it counts the good rentals. Take away the NOT in front.
coach: \(\s*months\s*<\s*1\s*\)\s*[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Tt][Rr][Uu][Ee] => IS NOT TRUE turns round what stands in the brackets. So put the rule for a good rental in there.
coach: [Ww][Hh][Ee][Rr][Ee]\s+[(]?\s*months\s*>=\s*1\s*\)?\s*([Ii][Ss]\s+[Tt][Rr][Uu][Ee]\s*)?([Uu][Nn][Ii][Oo][Nn]|;) => That counts the good rentals. A check counts the bad ones.
coach: \bmonths\s*=\s*0\b => One late rental runs for -1 months. Everything below 1 is bad.
coach: [Ww][Hh][Ee][Rr][Ee]\s+([Nn][Oo][Tt]\s*)?[(]?\s*months\s*(<|>=)\s*1\s*\)?\s*([Uu][Nn][Ii][Oo][Nn]|;) => One late rental has no months at all. For a missing number, your test gives no yes, so it is not counted.
coach: 'not empty'\s*,[^;']*[Ww][Hh][Ee][Rr][Ee]\s+[Cc][Oo][Uu][Nn][Tt] => WHERE looks at single rows and cannot count them. Put the question about COUNT behind the comma, where the number stands.
coach: 'not empty'\s*,[^;']*[Hh][Aa][Vv][Ii][Nn][Gg] => With HAVING, the line is gone as soon as all is well. Put the question behind the comma.
coach: 'not empty'\s*,\s*([Cc][Oo][Uu][Nn][Tt]\s*\([^()]*\)\s*(>|<>|!=)|[Ee][Xx][Ii][Ss][Tt][Ss]) => Turned round: that says 1 when there are rows. But 1 means bad here, and bad is a table without rows.
coach: 'not empty'\s*,\s*([Cc][Oo][Uu][Nn][Tt]\s*\([^()]*\)\s*[Ii][Ss]|[Ss][Uu][Mm]) => COUNT gives 0 for an empty table, and never NULL. So compare the count with 0.
coach: 'not empty'\s*,\s*[Cc][Oo][Uu][Nn][Tt]\s*\([^()]*\)\s*[Ff][Rr][Oo][Mm][^;']*[Ww][Hh][Ee][Rr][Ee] => In an empty table no row can break a rule. So ask how many rows there are at all, without WHERE.
coach: 'not empty'\s*,\s*[Cc][Oo][Uu][Nn][Tt]\s*\([^()]*\)\s*[Ff][Rr][Oo][Mm] => That is the number of rows. The rule asks about it: is it 0? In SQLite, a yes is a 1.
coach: 'not empty'\s*,\s*[01]\b => That number is typed by hand, so it cannot change. Let the view count.
coach: 'not empty'\s*,\s*(?![Cc][Oo][Uu][Nn][Tt])no\b => That asks one row for its number. Ask the whole table how many rows it has, with COUNT.
miss: First comes 3, 0, 2, 3, and then 0, 1, 0, 0.
hint: Which test finds rental 33 too?
hint: A comparison can be the number: a yes is a 1.
```

### Does the check work at all?

A check that always says 0 may have nothing to find. It may also be broken. You only know if you have seen it find something. So plant a bad row, and look whether the number goes up. Do that on a copy, never on the real table. Here you may: this page works on a copy, and each Run starts afresh.

`date(start)` gives back a real day unchanged. It rolls 31 April on to 1 May, and makes NULL of anything that it cannot read, as in <<sec:data:clean.dates>>.

```widget cell id=ws5-test-the-check
lang: sql
title: Plant a bad row
task: Three bad days go in, and the check finds one. Mend the view, so that it says 0 and then 3.
code:
  CREATE VIEW bad_days AS
  SELECT COUNT(*) AS bad
  FROM pianos_new
  WHERE date(start) <> start;
  SELECT * FROM bad_days;
  INSERT INTO pianos_new VALUES
    (36, 'P01', '2026-04-31', 1, 0),
    (37, 'P02', NULL, 1, 100),
    (38, 'P03', 'soon', 1, 100);
  SELECT * FROM bad_days;
key:
  CREATE VIEW bad_days AS
  SELECT COUNT(*) AS bad
  FROM pianos_new
  WHERE (date(start) = start)
    IS NOT TRUE;
  SELECT * FROM bad_days;
  INSERT INTO pianos_new VALUES
    (36, 'P01', '2026-04-31', 1, 0),
    (37, 'P02', NULL, 1, 100),
    (38, 'P03', 'soon', 1, 100);
  SELECT * FROM bad_days;
accept: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE start IS NULL OR date(start) IS NOT start; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
accept: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date(start) IS NULL OR date(start) <> start; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date(start) IS NOT start; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date(start) IS NULL; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE start IS NULL OR date(start) <> start; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date(start) IS NULL OR start IS NULL; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE start IS NULL; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date(start) <> start OR start = NULL; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE NOT (date(start) = start); SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date(start) = start; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date(start) IS start; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE (date(start) <> start) IS NOT TRUE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE (date(start) = start) IS FALSE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE start NOT GLOB '????-??-??'; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE start IS NULL OR start = 'soon'; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT 3 AS bad; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date('start') <> start; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE typeof(start) <> 'text'; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE (date(start) = start) IS NOT TRUE; SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE (date(day) = day) IS NOT TRUE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE COALESCE(date(start), start) <> start; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date(start) IS NOT TRUE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE (dat(start) = start) IS NOT TRUE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE (date(strat) = strat) IS NOT TRUE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE NOT (date(start) = start) IS NOT TRUE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE start NOT LIKE '2026-__-__'; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE (date(start) = start) IS NOT TRUE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100) SELECT * FROM bad_days;
reject: SELECT 0; SELECT 3;
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE start IS NULL OR start IN ('soon', '2026-04-31'); SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
expect:
  0
  3
needs: The two numbers must come out of the check. Leave the lines below the view as they were.
  SELECT * FROM bad_days;
  INSERT INTO pianos_new VALUES
    (36, 'P01', '2026-04-31', 1, 0),
    (37, 'P02', NULL, 1, 100),
    (38, 'P03', 'soon', 1, 100);
  SELECT * FROM bad_days;
needs: The numbers are right. But next time it is another day. Do not name the days: let date find them.
  date(start)
syntax: [Ii][Nn][Tt][Oo]\s+\w+[^;]*\)\s*([Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Ii][Tt][Hh]|[Cc][Rr][Ee][Aa][Tt][Ee]|[Ii][Nn][Ss][Ee][Rr][Tt]) => A semicolon ends the INSERT. It is gone here.
coach: [Ww][Hh][Ee][Rr][Ee][^;]*\b(?!([Dd][Aa][Tt][Ee]|[Dd][Aa][Tt][Ee][Tt][Ii][Mm][Ee]|[Jj][Uu][Ll][Ii][Aa][Nn][Dd][Aa][Yy]|[Ss][Tt][Rr][Ff][Tt][Ii][Mm][Ee]|[Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee]|[Ii][Ff][Nn][Uu][Ll][Ll]|[Ll][Ee][Nn][Gg][Tt][Hh]|[Tt][Yy][Pp][Ee][Oo][Ff]|[Ss][Uu][Bb][Ss][Tt][Rr]|[Tt][Rr][Ii][Mm]|[Ww][Hh][Ee][Rr][Ee]|[Nn][Oo][Tt]|[Aa][Nn][Dd]|[Oo][Rr]|[Ii][Nn])\b)[A-Za-z]\w*\s*\(\s*start => SQLite has no function with that name. The one that you need is called date.
coach: ^(?=[\s\S]*?([(.,=<>]\s*|\b([Ww][Hh][Ee][Rr][Ee]|[Aa][Nn][Dd]|[Oo][Rr]|[Bb][Yy]|[Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Hh][Ee][Nn]|[Ff][Rr][Oo][Mm]|[Jj][Oo][Ii][Nn]|[Nn][Oo][Tt]|[Oo][Nn]|[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt])\s+)(?!(select|from|where|and|or|not|in|is|null|true|false|as|on|join|left|right|full|outer|inner|cross|natural|using|group|by|having|order|asc|desc|limit|with|insert|into|values|delete|update|set|create|table|view|case|when|then|else|end|exists|between|like|glob|distinct|union|all|except|intersect|over|partition|rows|count|sum|total|min|max|avg|abs|round|coalesce|ifnull|nullif|iif|date|julianday|strftime|typeof|length|substr|trim|upper|lower|replace|cast|integer|text|real|row_number|instr|rowid|pianos_new|bad_days|no|piano|start|months|cents|bad)\b)([a-z_]\w+)\b)(?![\s\S]*(\b[Aa][Ss]|\)|[Ff][Rr][Oo][Mm]\s+\w+|[Jj][Oo][Ii][Nn]\s+\w+)\s+\4\b)(?![\s\S]*\b\4\s+[Aa][Ss]\s*\() => One of these names is not known here. pianos_new has the columns no, piano, start, months and cents.
coach: ^(?![\s\S]*bad_days;[\s\S]*[Ii][Nn][Ss][Ee][Rr][Tt][\s\S]*bad_days) => The check must run twice, before and after the bad rows. Leave the lines below the view as they were.
coach: (=|<>|!=)\s*[Nn][Uu][Ll][Ll] => Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
coach: [Dd][Aa][Tt][Ee]\s*\(\s*' => With quote marks, that is the word start and no column. Leave them out.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+\d => That number is typed by hand, so it is the same before and after. Let the view count.
coach: [Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee] => COALESCE puts something in the place of the missing answer, and so it hides the fault. Ask for a clear yes.
coach: [Dd][Aa][Tt][Ee]\s*\(\s*start\s*\)\s*[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Tt][Rr][Uu][Ee] => For SQLite any day is a yes, also the 1 May that it makes of 31 April. First compare it with start.
coach: [Nn][Oo][Tt]\s*[(]?\s*[Dd][Aa][Tt][Ee]\s*\(\s*start\s*\)\s*=\s*start\s*\)?\s*[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Tt][Rr][Uu][Ee] => Now the test is turned round twice, so it counts the real days. Take away the NOT in front.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => That counts all rentals, first 6 and then 9. A check counts the bad ones only.
coach: \(\s*[Dd][Aa][Tt][Ee]\s*\(\s*start\s*\)\s*(<>|!=)\s*start\s*\)\s*[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Tt][Rr][Uu][Ee] => IS NOT TRUE turns round what stands in the brackets. So put the test for a real day in there.
coach: [Dd][Aa][Tt][Ee]\s*\(\s*start\s*\)\s*[Ii][Ss]\s+[Nn][Oo][Tt]\s+start => IS NOT treats two NULLs as equal, so the missing day passes. Ask for a yes, and count the rest.
coach: [Ww][Hh][Ee][Rr][Ee]\s+[Dd][Aa][Tt][Ee]\s*\(\s*start\s*\)\s*(=|[Ii][Ss])\s*start => That counts the real days. A check counts the bad ones.
coach: [Dd][Aa][Tt][Ee]\s*\(\s*start\s*\)\s*[Ii][Ss]\s+[Nn][Uu][Ll][Ll] => date makes 1 May of 31 April and is content. Compare its answer with the text.
coach: [Nn][Oo][Tt]\s*\(\s*[Dd][Aa][Tt][Ee]|\)\s*[Ii][Ss]\s+[Ff][Aa][Ll][Ss][Ee] => For the missing start and for soon, the test gives NULL. NOT cannot turn that into a yes.
coach: ^(?![\s\S]*[Dd][Aa][Tt][Ee]\s*\() => That finds some of the three, but not the 31 April. Only date can tell whether a day exists.
coach: [Ii][Ss]\s+[Nn][Uu][Ll][Ll]\s+[Oo][Rr]\s+[Dd][Aa][Tt][Ee]|[Oo][Rr]\s+start\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll] => The empty start is found now. But of soon, date makes NULL, and NULL <> soon gives no yes.
coach: [Dd][Aa][Tt][Ee]\s*\(\s*start\s*\)\s*(<>|!=)\s*start => For the missing start and for soon, date gives NULL. NULL <> something is no yes, so both rows slip through.
miss: It must say 0, and then 3.
hint: date(start) = start says yes for a real day. How do you count all the rest?
```

### One verdict for each

The report does not say which rentals are bad, and Winnie wants to call somebody. So each rental gets its verdict, as in <<sec:data:checks.aside>>. Some have two faults, so the order decides. Without a piano there is nothing to deliver, so that comes first. The good ones get a verdict too: `fine`. Then all rows are in the list, and you can add them up.

```widget cell id=ws5-aside
lang: sql
title: Fine, or what?
task: Five late rentals come in. Give each rental the first verdict that fits: `no such piano`, `no real months` (missing or below 1), `bad price` (missing or below 0), `number twice` (with OVER), `fine`. Count each, sorted by verdict.
code:
  INSERT INTO pianos_new VALUES
    (36, 'P12', '2026-04-14',
     0, 100),
    (37, 'P03', '2026-04-15',
     -1, NULL),
    (38, 'P06', '2026-04-16', 1, 0),
    (39, 'P02', '2026-04-17',
     NULL, 3800),
    (40, 'P07', '2026-04-18',
     2, NULL);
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
  INSERT INTO pianos_new VALUES
    (36, 'P12', '2026-04-14',
     0, 100),
    (37, 'P03', '2026-04-15',
     -1, NULL),
    (38, 'P06', '2026-04-16', 1, 0),
    (39, 'P02', '2026-04-17',
     NULL, 3800),
    (40, 'P07', '2026-04-18',
     2, NULL);
  WITH judged AS (
    SELECT CASE
      WHEN NOT EXISTS (
        SELECT 1 FROM pianos p
        WHERE p.id = piano)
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
accept: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (piano IN (SELECT id FROM pianos)) IS NOT TRUE THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
accept: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN piano IS NULL OR piano NOT IN (SELECT id FROM pianos) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
accept: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN months IS NULL OR months < 1 THEN 'no real months' WHEN cents IS NULL OR cents < 0 THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN piano NOT IN (SELECT id FROM pianos) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN piano NOT IN (SELECT id FROM pianos) THEN 'no such piano' WHEN months < 1 THEN 'no real months' WHEN cents < 0 THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN months < 1 THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN cents < 0 THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents > 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months > 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'Fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'wrong price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN cents < 0 OR cents = NULL THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict DESC;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY COUNT(*);
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.piano = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months', WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN piano IS NULL THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER () > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY piano) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, verdict FROM judged ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN months >= 1 THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN months = 0 OR months IS NULL THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN NOT (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN NOT (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months < 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN bad price WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (month >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL) WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS FALSE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN piano IS NULL OR piano IN ('P09', 'P12') THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN no = 34 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
expect:
  bad price | 2
  fine | 2
  no real months | 3
  no such piano | 3
  number twice | 1
needs: The verdicts are right. But do not name the pianos by hand: the table pianos knows which ones there are.
  FROM pianos
needs: The verdicts are right. But the task wants OVER, which finds the double number itself, whatever it is.
  OVER (PARTITION BY no
syntax: [Tt][Hh][Ee][Nn]\s+(no|bad|number|fine)\b => A verdict is a text, so it needs quote marks.
syntax: [Tt][Hh][Ee][Nn]\s+'[^']*'\s*, => There is no comma between the lines of a CASE.
syntax: [Ee][Ll][Ss][Ee][\s\S]*[Ww][Hh][Ee][Nn] => ELSE comes last, behind all the questions.
syntax: [Tt][Rr][Uu][Ee]\s*[Ww][Hh][Ee][Nn] => A WHEN has no THEN. Each question needs its answer.
syntax: [Ii][Nn][Tt][Oo]\s+\w+[^;]*\)\s*([Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Ii][Tt][Hh]|[Cc][Rr][Ee][Aa][Tt][Ee]|[Ii][Nn][Ss][Ee][Rr][Tt]) => A semicolon ends the INSERT. It is gone here.
coach: ^(?=[\s\S]*?([(.,=<>]\s*|\b([Ww][Hh][Ee][Rr][Ee]|[Aa][Nn][Dd]|[Oo][Rr]|[Bb][Yy]|[Ss][Ee][Ll][Ee][Cc][Tt]|[Ww][Hh][Ee][Nn]|[Ff][Rr][Oo][Mm]|[Jj][Oo][Ii][Nn]|[Nn][Oo][Tt]|[Oo][Nn]|[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt])\s+)(?!(select|from|where|and|or|not|in|is|null|true|false|as|on|join|left|right|full|outer|inner|cross|natural|using|group|by|having|order|asc|desc|limit|with|insert|into|values|delete|update|set|create|table|view|case|when|then|else|end|exists|between|like|glob|distinct|union|all|except|intersect|over|partition|rows|count|sum|total|min|max|avg|abs|round|coalesce|ifnull|nullif|iif|date|julianday|strftime|typeof|length|substr|trim|upper|lower|replace|cast|integer|text|real|row_number|instr|rowid|pianos|pianos_new|judged|verdict|no|piano|start|months|cents|id)\b)([a-z_]\w+)\b)(?![\s\S]*(\b[Aa][Ss]|\)|[Ff][Rr][Oo][Mm]\s+\w+|[Jj][Oo][Ii][Nn]\s+\w+)\s+\4\b)(?![\s\S]*\b\4\s+[Aa][Ss]\s*\() => One of these names is not known here. pianos_new has no, piano, start, months and cents. pianos has id.
coach: ^(?![\s\S]*[Ii][Nn][Ss][Ee][Rr][Tt]) => The late papers are gone from your program. Leave the INSERT where it was.
coach: (=|<>|!=)\s*[Nn][Uu][Ll][Ll] => Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
coach: [Nn][Oo][Tt]\s*[(]?\s*(months\s*>=\s*1|cents\s*>=\s*0)\s*[)]?\s*[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Tt][Rr][Uu][Ee] => Now the test is turned round twice, so it finds the good ones. Take away the NOT in front.
coach: \(\s*(months\s*<\s*1|cents\s*<\s*0)\s*\)\s*[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Tt][Rr][Uu][Ee] => IS NOT TRUE turns round what stands in the brackets. So put the rule for a good rental in there.
coach: \bp(ianos)?\.piano\b => In pianos the number is called id. In pianos_new it is called piano.
coach: [Ww][Hh][Ee][Nn]\s+[Cc][Oo][Uu][Nn][Tt]\s*\(\s*\*\s*\)\s*[>=] => COUNT alone would press all rows into one. Write OVER with PARTITION BY behind it, and it only looks.
coach: [Oo][Vv][Ee][Rr]\s*\(\s*\) => An empty OVER counts all rows together. PARTITION BY says what to count for.
coach: [Pp][Aa][Rr][Tt][Ii][Tt][Ii][Oo][Nn]\s+[Bb][Yy]\s+(?!no\b)\w+ => The verdict is number twice, so count the rows for each no.
coach: ^(?![\s\S]*(no real months|bad price|number twice)) => Three verdicts are still missing. Go on with no real months, and mind the order.
coach: 'Fine'|'No |'Bad |'Number  => The verdicts must be written letter for letter, all in small letters.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy](?![\s\S]*[Oo][Rr][Dd][Ee][Rr]\s+[Bb][Yy]\s+(verdict|1)\s*([Aa][Ss][Cc]\s*)?;) => The numbers are fine or not, but the lines stand in another order. Sort by verdict, from A to Z.
coach: ^(?![\s\S]*[Gg][Rr][Oo][Uu][Pp]) => That shows each row alone. Make a group for each verdict, and count it.
coach: ^(?![\s\S]*[Ee][Ll][Ss][Ee]) => A good rental gets no verdict at all now. ELSE says fine for all that are left.
coach: ^(?![\s\S]*'no real months') => Rental 32 runs for 0 months, and nobody asks. The verdict is no real months, letter for letter.
coach: ^(?![\s\S]*'bad price') => One rental costs -3800, and nobody asks. The verdict is bad price, letter for letter.
coach: ^(?![\s\S]*'number twice') => The number 34 stands there twice. The last question is missing: number twice, letter for letter.
coach: ^(?![\s\S]*[Nn][Oo][Tt]\s+([Ee][Xx][Ii][Ss][Tt][Ss]|[Ii][Nn]))[\s\S]*[Ww][Hh][Ee][Nn]\s+[Ee][Xx][Ii][Ss][Tt][Ss] => That finds the rentals whose piano is known. Turn the question round.
coach: [Ww][Hh][Ee][Nn]\s+(\w+\.)?piano\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]\s+[Tt][Hh][Ee][Nn] => Rental 35 has a piano, P09, but it is not in the list of pianos. Ask the list.
coach: ^(?![\s\S]*piano\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]|[\s\S]*\)\s*[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Tt][Rr][Uu][Ee]\s*[Tt][Hh][Ee][Nn]\s+'no such piano)[\s\S]*piano\s+[Nn][Oo][Tt]\s+[Ii][Nn] => Rental 33 has no piano, and NOT IN has no answer for a NULL. The sum is 11 all the same.
coach: (no real months|bad price|number twice)'[\s\S]*no such piano' => Rental 36 has no known piano and 0 months. The task asks for the piano first.
coach: bad price'[\s\S]*no real months' => Rental 37 has -1 months and no price. The task asks for the months before the price.
coach: number twice'[\s\S]*(no real months|bad price)' => One of the two rentals 34 costs -3800. The task asks for the price before the number.
coach: \bcents\s*(>\s*0|<=\s*0|>=\s*1)\b => Rental 38 costs 0. The price is bad only below 0.
coach: \bmonths\s*(>\s*1|<=\s*1|>=\s*2)\b => One month is enough. Only below 1 is bad.
coach: [Ww][Hh][Ee][Nn]\s+[(]?(months\s*>=\s*1|cents\s*>=\s*0)\s*\)?\s*[Tt][Hh][Ee][Nn] => That gives the verdict to the good ones. Turn the question round.
coach: \bmonths\s*=\s*0\b => Rental 37 has -1 months, and that is not 0. Everything below 1 is bad.
coach: \)\s*[Ii][Ss]\s+[Ff][Aa][Ll][Ss][Ee] => For a missing number the test gives neither yes nor no, and so not FALSE. Take everything that is no yes.
coach: [Ww][Hh][Ee][Nn]\s+[(]?months\s*<\s*1\s*\)?\s*[Tt][Hh][Ee][Nn] => Rental 39 has no months, so less than 1 gives no yes. Ask for a clear yes, and take the rest.
coach: [Ww][Hh][Ee][Nn]\s+[(]?cents\s*<\s*0\s*\)?\s*[Tt][Hh][Ee][Nn] => Rental 40 has no price, so less than 0 gives no yes. Ask for a clear yes, and take the rest.
miss: The numbers add up to 11, and 2 are fine.
hint: For number twice, OVER can look at other rows inside a CASE.
```

### Stop or warn

The last task is Python. No Python? Then you are done here. Otherwise build a gate as in <<sec:data:checks.stop>>, one that can also warn. Each rule in the list has a name, its bad rows, and the word `stop` or `warn`. The first load has a missing price, which can wait, and a double number, which cannot. At the first rule that must stop, the load is over, and nobody looks at the rules behind it.

```widget cell id=ws5-warn-or-stop
lang: python
title: Not every fault is a stop
task: Finish run. A rule without bad rows says nothing. For warn, print the word, the name and the number of bad rows. For stop, raise a ValueError with a text like `number once 2`.
code:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
key:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          n = len(bad)
          if n and do == 'stop':
              raise ValueError(
                  f'{name} {n}')
          if n:
              print(do, name, n)

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
accept:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'{name} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
accept:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if not bad:
              continue
          if do == 'stop':
              raise ValueError(f'{name} {len(bad)}')
          print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
accept:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad:
              if do == 'stop':
                  raise ValueError(f'{name} {len(bad)}')
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if do == 'stop':
              raise ValueError(f'{name} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad:
              raise ValueError(f'{name} {len(bad)}')

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(f'{name} {len(bad)}')
          print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad:
              print(do, name, len(bad))
              if do == 'stop':
                  raise ValueError(f'{name} {len(bad)}')

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              return
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              print('STOP', name, len(bad))
              break
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(name, len(bad))
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(name + len(bad))
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                '{name} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'{name}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'{name} {bad}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'STOP {name} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do = 'stop':
              raise ValueError(
                f'{name} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'Stop':
              raise ValueError(
                f'{name} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == stop:
              raise ValueError(
                f'{name} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad:
              print(do, name, len(bad))
      raise ValueError(name)

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise Exception(
                f'{name} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad is not None and do == 'stop':
              raise ValueError(
                f'{name} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop'
              raise ValueError(
                f'{name} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'{name} {len(bad)}')
          if bad:
              print(name, do, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise 'stop'
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'{name} {sum(bad)}')
          if bad:
              print(do, name, sum(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'{name} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'warn':
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'stop {name} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'{do} {name} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad or do == 'stop':
              raise ValueError(
                f'{name} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'{name}: {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad:
              if do == 'stop':
                  raise ValueError(f'{name}: {len(bad)}')
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if not bad:
              continue
          if do == 'stop':
              raise ValueError(f'{name}: {len(bad)}')
          print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'{name}, {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'{name} {len(bad)} bad')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'{rule} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              exit(f'{name} {len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if not bad:
              return
          if do == 'stop':
              raise ValueError(
                f'{name} {len(bad)}')
          print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if len(bad) == 0:
              break
          if do == 'stop':
              raise ValueError(
                f'{name} {len(bad)}')
          print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if not bad:
              continue
          raise ValueError(
                f'{name} {len(bad)}')

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if not bad:
              continue
          print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'{name}{len(bad)}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'{name} {len(bad)}')

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          n = len(bad)
          if n and do == 'stop':
              raise ValueError(
                  f'{name}: {n}')
          if n:
              print(do, name, n)

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          n = len(bad)
          if do == 'stop':
              raise ValueError(
                  f'{name} {n}')
          if n:
              print(do, name, n)

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          n = len(bad)
          if n and do == 'stop':
              raise ValueError(
                  f'{name} {n}')
          print(do, name, n)

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              raise ValueError(
                f'{name}: {len(bad)} bad, see {bad[0]}')
          if bad:
              print(do, name, len(bad))

  for rules in [first, second]:
      try:
          run(rules)
          print('loaded')
      except ValueError as e:
          print('STOP', e)
reject:
  first = [
      ('day is real', [], 'stop'),
      ('price known', [33], 'warn'),
      ('number once', [34, 36],
       'stop'),
      ('piano known', [35], 'stop')]
  second = [
      ('day is real', [], 'stop'),
      ('price known', [], 'warn'),
      ('phone known', [37], 'warn')]

  def run(rules):
      for name, bad, do in rules:
          if bad and do == 'stop':
              print('STOP', name, len(bad))
              return False
          if bad:
              print(do, name, len(bad))
      return True

  for rules in [first, second]:
      if run(rules):
          print('loaded')
expect:
  warn price known 1
  STOP number once 2
  warn phone known 1
  loaded
needs: The lines are right, but no error was raised. Whoever calls run may overlook what it gives back. Raise a ValueError.
  raise ValueError
syntax: if[^\n:=]*[^=!]=[^=][^\n]*: => One = ties a name to a value. To compare, write two: ==.
syntax: \b(if|elif|else)\b[^\n:]*\n => Python cannot read the line with if. It ends with a colon.
coach: \b(sys\.)?_?exit\b|\bquit\b|\bSystemExit\b => exit would end the whole program, so the second load never gets its turn. A ValueError ends only this one load.
coach: \brule\b => In this function, the name of the rule is called name.
coach: \bif\s+(not\s+bad|len\(bad\)\s*==\s*0|bad\s*==\s*\[\s*\])\s*:\s*(return|break)\b => That ends the whole loop at the first quiet rule. continue goes on with the next one.
coach: ^(?![\s\S]*\bexcept\s+ValueError)|^(?![\s\S]*first\s*,\s*second) => Leave the loop at the end as it was. It loads both days, and it catches the ValueError.
coach: ==\s*(stop|warn)\b => stop and warn are texts, so they need quote marks.
coach: ==\s*'(Stop|STOP|Warn|WARN)' => Capital letters count. In the list the words are stop and warn.
coach: \braise\s+f?['"] => A text alone cannot be raised. Put it into the brackets of a ValueError.
coach: \braise\s+(?!ValueError)\w+ => The program below catches a ValueError and nothing else. So raise exactly that kind.
coach: ValueError\s*\([^{}]*\+\s*len => A plus cannot join a text and a number. Write one f-text with both in curly brackets.
coach: ValueError\s*\(\s*name\s*, => With a comma, the error gets two things and shows them in brackets. Make one f-text of it.
coach: ValueError\s*\(\s*['"][^'"]*\{ => Without the f in front, the curly brackets stay as they are.
coach: ['"]STOP\b[^)]*\)[\s\S]*STOP => STOP comes from the last line of the program already. Raise the error, and that line prints it.
coach: \breturn\b|\bbreak\b => That ends the function without a word, and then the program prints loaded. An error is not so quiet: raise one.
coach: ^(?![\s\S]*\braise\b)[\s\S]*if\s+(not\s+)?(bad|len|n\b) => Rules without bad rows are quiet now. But number once has two bad rows, and the first load still goes in.
coach: ^(?![\s\S]*\braise\b) => Every rule talks now, also those without bad rows. And nothing stops the first load.
coach: \n {0,4}raise => That raise stands outside the loop, so it stops every load. Put it below the test for the one rule.
coach: \bbad\s+or\b|\bor\s+bad\b => With or, one of the two is enough: a warning would stop the load as well. Both must hold.
coach: ^(?![\s\S]*(if|and)\s+(not\s+)?(bad\b(?!\s+is)|len|n\b))|\bbad\s+is\b|^(?![\s\S]*\bcontinue\b)(?=[\s\S]*if\s+do\s*==\s*'stop'\s*:\s*\n\s*raise)(?![\s\S]*if\s+(bad|n|len[^:\n]*)\s*:[\s\S]*if\s+do) => day is real has no bad rows, and still it stops the load. An empty list has nothing to say. Skip it.
coach: ^(?![\s\S]*(stop|warn)'\s*(:|and)|[\s\S]*do\s*!=) => One missing price stops the whole load now. That rule only warns.
coach: print\(do, name, len\(bad\)\)\s*\n\s*if\s+do => The rule that stops is named twice, once by print and once by the error. Only warnings are printed.
coach: ^(?![\s\S]*if\s+(bad|n|len[^:\n]*)\s*:|[\s\S]*elif\s+(bad|n)|[\s\S]*warn\'\s*(:|and)|[\s\S]*continue)[\s\S]*\n        print\(do => The stop is right. But now rules without bad rows are printed too. An empty list has nothing to say.
coach: \{\s*bad\s*\[ => The task wants the name and the number only, as in `number once 2`.
coach: \{\s*bad\s*\}|\bsum\s*\( => Show how many bad rows there are, not the rows themselves. len counts them.
coach: \{do\}|f['"]stop  => The message needs the name and the number only. STOP comes from the last line of the program.
coach: ValueError\s*\(\s*(name|f?['"]\{name\}['"])\s*\) => The message names the rule, but not how many bad rows it found. Add the number.
coach: \{name\}[^\s{\'"] => Take away the sign behind the name. Only a space stands there, as in `number once 2`.
coach: \{name\}\{ => Name and number stick together. Put a space between them, as in `number once 2`.
coach: \{len\(bad\)\}\s*\w => The number is the last thing in the text, as in `number once 2`. Take away what stands behind it.
coach: print\(\s*name => The warning begins with the word warn. Then comes the name, then the number.
coach: ^(?![\s\S]*\n\s+print\(do) => Now a warning says nothing at all. If the rule only warns, print the word, the name and the number.
miss: The first load warns, then stops. The second only warns.
hint: Raise only if the word is stop and bad is not empty.
```

You can now guard a load: with checks that you have tested, a place for the bad rows, and a gate.

```checkpoint
choose: A check has said 0 for a year. What do you do?
  ( ) Take it out | Perhaps it finds nothing.
  (x) Plant a bad row on a copy, and see | Yes. Then you know what the 0 is worth.
choose: A price is missing. Stop the load, or warn?
  ( ) Always stop | One gap holds up all the good rows.
  ( ) Always warn | And if the bills go out tonight?
  (x) It depends on who needs it, so decide beforehand | Yes. At midnight nobody decides well.
```
