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
reply: H125 is still out. No day yet is not a wrong day.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back <= out;
reply: H127 went out and came back on the same day. The task says that this is fine.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE (back >= out) IS NOT TRUE;
reply: H125 is still out. No day yet is not a wrong day.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE out < back;
reply: Those are the good ones. A check looks for the bad ones, and is happy when it finds none.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE out >= back;
reply: H127 went out and came back on the same day. The task says that this is fine.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back <> out;
reply: Different is not enough. Most hires come back on a later day, and that is as it should be.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday m WHERE m.out = m.back;
reply: H127 went out and came back on the same day. The task says that this is fine.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE ref = 'H122';
reply: That names hires by hand. H128 stands there twice, and one of the two is fine. Compare the days.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE ref IN ('H122');
reply: That names hires by hand. H128 stands there twice, and one of the two is fine. Compare the days.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE ref IN ('H122', 'H128');
reply: That names hires by hand. H128 stands there twice, and one of the two is fine. Compare the days.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM desk WHERE back < out;
reply: That is another table. The hires of April stand in monday.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE bakc < out;
reply: One of these names is not known here. monday has the columns ref, band, out, back, pieces and cents.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back WHERE back < out;
reply: FROM is missing. Say in which table to look.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back < out; SELECT COUNT(*) FROM monday;
reply: Two queries show two lists, and the task wants one. Keep the one that finds the bad rows.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200) SELECT ref, out, back FROM monday WHERE back < out;
reply: A semicolon ends the INSERT. It is gone here.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back => out;
reply: The two signs stand the other way round: <= and >=.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back - out < 0;
reply: A minus between two texts takes only the year in front. Compare the two texts as they are.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back < 'out';
reply: With quote marks, that is a word and no column. Leave them out.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT * FROM monday WHERE back < out;
reply: Show three columns, in this order: ref, out and back.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, back, out FROM monday WHERE back < out;
reply: Show three columns, in this order: ref, out and back.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref FROM monday WHERE back < out;
reply: Show three columns, in this order: ref, out and back.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday;
reply: Those are all hires. Keep only those that break the rule.
reject: SELECT ref, out, back FROM monday WHERE back < out;
reply: The late papers are gone from your program. Leave the INSERT where it was.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back = out;
reply: H127 went out and came back on the same day. The task says that this is fine.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back IS NULL;
reply: H125 is still out. No day yet is not a wrong day.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT ref, out, back FROM monday WHERE back < out AND;
reply: The last line stops in the middle. Behind AND or OR stands another test.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT COUNT(*) FROM monday WHERE back < out;
reply: That only counts them. Show which ones they are: ref, out and back.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-08', '2026-04-08', 1, 1200), ('H128', '0007', '2026-04-09', '2026-04-07', 2, 2200), ('H128', '0007', '2026-04-09', '2026-04-11', 2, 2200); SELECT 'H122', '2026-04-06', '2026-04-05' UNION ALL SELECT 'H128', '2026-04-09', '2026-04-07';
reply: The rows are right. But next week there are others, so let the query find them in monday.
needs: The rows are right. But next week there are others, so let the query find them in monday.
  FROM monday
expect:
  H122 | 2026-04-06 | 2026-04-05
  H128 | 2026-04-09 | 2026-04-07
```
# checks.unknown
No word about Snowflake here: that `IS NOT TRUE` is known to every database is not said, and the CASE beside it is standard SQL.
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
```sql body id=p-not-of-null
SELECT NOT (NULL >= 1);
SELECT (NULL >= 1) IS NOT TRUE;
```
```output
NULL
1
```
```cell sql id=both-bad-ones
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
reply: That is the missing one. The 0 and the -1 are bad as well.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces < 1;
reply: Is NULL less than 1? Nobody can say, so H123 slips through.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces >= 1) IS TRUE;
reply: Those are the good ones. The check wants all others.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces >= 1;
reply: Those are the good ones. The check wants all others.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces < 1 OR pieces = NULL;
reply: Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces = 0 OR pieces IS NULL;
reply: H127 has -1 pieces, and that is not 0. Everything below 1 is bad.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces IS NOT TRUE;
reply: H127 has -1 pieces, and that is not 0. Everything below 1 is bad.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces <= 1 OR pieces IS NULL;
reply: H122 has 1 piece, and that is enough. The rule says 1 or more.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces > 1) IS NOT TRUE;
reply: H122 has 1 piece, and that is enough. The rule says 1 or more.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces < 1) IS NOT TRUE;
reply: IS NOT TRUE turns round what stands in the brackets. So put the rule for a good hire in there.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces >= 1) IS FALSE;
reply: H123 has no number, so the test gives neither yes nor no. Take everything that is not a yes.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE COALESCE(pieces, 1) < 1;
reply: That gives a missing number the value of a good one, so nobody will find it.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT * FROM monday WHERE (pieces >= 1) IS NOT TRUE;
reply: Show two columns only: ref and pieces.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces >= 1) <> TRUE;
reply: H123 has no number, so the test gives neither yes nor no. Take everything that is not a yes.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces < 1 AND pieces IS NULL;
reply: Nothing can be a small number and missing at the same time. One of the two is enough.
reject: SELECT ref, pieces FROM monday WHERE (pieces >= 1) IS NOT TRUE;
reply: The late papers are gone from your program. Leave the INSERT where it was.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces >= 0) IS NOT TRUE;
reply: H125 has 0 pieces. That is a hire of nothing, so it is bad too.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces < 1 OR pieces IS NOT NULL;
reply: That lets in every hire that has a number, also the good ones. The missing number is the one to look for.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE ref IN ('H123', 'H125', 'H127');
reply: That names hires by hand, and H123 stands there twice. Test the pieces.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces < 1 OR pieces = '';
reply: The pieces of H123 are NULL there, and that is no empty text. Ask with IS NULL.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref FROM monday WHERE (pieces >= 1) IS NOT TRUE;
reply: Show two columns only: ref and pieces.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE pieces IS NOT 1;
reply: That is every hire that has not exactly 1 piece. More than 1 is fine as well.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE NOT (pieces >= 1) IS NOT TRUE;
reply: Now the test is turned round twice, so it finds the good hires. IS NOT TRUE does it alone. Take away the NOT in front.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE NOT pieces >= 1 IS NOT TRUE;
reply: Now the test is turned round twice, so it finds the good hires. IS NOT TRUE does it alone. Take away the NOT in front.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday;
reply: Those are all hires. Keep only those that are not surely good.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT COUNT(*) FROM monday WHERE (pieces >= 1) IS NOT TRUE;
reply: That only counts them. Show which ones they are: ref and pieces.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (piece >= 1) IS NOT TRUE;
reply: One of these names is not known here. monday has the columns ref, band, out, back, pieces and cents.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200) SELECT ref, pieces FROM monday WHERE (pieces >= 1) IS NOT TRUE;
reply: A semicolon ends the INSERT. It is gone here.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT ref, pieces FROM monday WHERE (pieces >= 1) NOT IS TRUE;
reply: The words stand in this order: IS NOT TRUE.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); SELECT 'H123', NULL UNION ALL SELECT 'H125', 0 UNION ALL SELECT 'H127', -1;
reply: The rows are right. But next week there are others, so let the query find them in monday.
needs: The rows are right. But next week there are others, so let the query find them in monday.
  FROM monday
expect:
  H123 | NULL
  H125 | 0
  H127 | -1
```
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
# checks.links
Snowflake, for the expert (F2): on a standard table, PRIMARY KEY, UNIQUE and FOREIGN KEY can be written but are not enforced. Read in the documentation, not run: constraints-overview. COURSE.md 6, rows 1.3 and 1.6; FACTS.md 7.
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
reply: Every band is different from some card. You want those that fit no card at all.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE m.band NOT IN (SELECT id FROM cards);
reply: H127 is missing. Its band is NULL, so NOT IN gives no clear yes, and the row slips through.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE EXISTS (SELECT 1 FROM cards c WHERE c.id = m.band);
reply: Those are the hires whose band has a card. The task wants the others.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m LEFT JOIN cards c ON c.id = m.band;
reply: LEFT JOIN is a good start: a hire without a card has NULL beside it. Now keep only those rows.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m LEFT JOIN cards c ON c.id = m.band WHERE m.band IS NULL;
reply: That is the hire without a band. H124 has one, 0999, and it has no card either.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE c.band = m.band);
reply: cards has no column band. The number of a band stands there in the column id.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE band = band);
reply: cards has no column band. The number of a band stands there in the column id.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards);
reply: That asks whether there is any card at all. Ask for the card of this band.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE m.band = '0999';
reply: That names one band by hand. The table cards knows which bands there are.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE m.band IS NULL;
reply: That is the hire without a band. H124 has one, 0999, and it has no card either.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m LEFT JOIN cards c ON c.id = m.band WHERE c.phone IS NULL;
reply: A band without a phone still has a card. Ask whether the card is there at all.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = m.ref);
reply: A ref is the number of a hire. Compare the band with the card.
reject: SELECT m.ref, m.band FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = m.band);
reply: The late papers are gone from your program. Leave the INSERT where it was.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT * FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = m.band);
reply: Show two columns only: ref and band, both from monday.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE m.band IN (SELECT id FROM cards);
reply: Those are the hires whose band has a card. The task wants the others.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m LEFT JOIN cards c ON c.id <> m.band WHERE c.id IS NULL;
reply: Every band is different from some card. You want those that fit no card at all.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m LEFT JOIN cards c ON c.id = m.band WHERE c.id <> m.band;
reply: Every band is different from some card. You want those that fit no card at all.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m LEFT JOIN cards c ON c.id = m.band WHERE c.id = NULL;
reply: Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE m.band NOT IN (SELECT band FROM cards);
reply: cards has no column band. The number of a band stands there in the column id.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = m.band);
reply: Show two columns only: ref and band, both from monday.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, c.id FROM monday m LEFT JOIN cards c ON c.id = m.band WHERE c.id IS NULL;
reply: Show two columns only: ref and band, both from monday.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m RIGHT JOIN cards c ON c.id = m.band WHERE c.id IS NULL;
reply: RIGHT JOIN keeps every card. You want to keep every hire, so take LEFT JOIN.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m RIGHT JOIN cards c ON c.id = m.band WHERE m.ref IS NULL;
reply: RIGHT JOIN keeps every card. You want to keep every hire, so take LEFT JOIN.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT c.id FROM cards c WHERE NOT EXISTS (SELECT 1 FROM monday m WHERE m.band = c.id);
reply: That starts from the cards. The task asks for hires, so start from monday.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = m.bnad);
reply: One of these names is not known here. monday has ref and band, and cards has id, name and phone.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100) SELECT m.ref, m.band FROM monday m WHERE NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = m.band);
reply: A semicolon ends the INSERT. It is gone here.
reject: INSERT INTO monday VALUES ('H127', NULL, '2026-04-09', '2026-04-10', 2, 2100); SELECT m.ref, m.band FROM monday m WHERE ref IN ('H124', 'H127');
reply: The hires are right. But do not name them by hand: the table cards knows which bands there are.
needs: The hires are right. But do not name them by hand: the table cards knows which bands there are.
  cards
expect:
  H124 | 0999
  H127 | NULL
```
# checks.report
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
```cell sql id=third-check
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
reply: That gives the size of each pile. How many piles are there? And with no pile at all, the line would be gone.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) - COUNT(DISTINCT ref) FROM monday; SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: Those are the rows too many. The rule asks how many refs come more than once.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(DISTINCT ref) FROM monday; SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: That counts all the refs. A check counts the bad ones.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM monday; SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: That counts all the rows. A check counts the bad ones.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 2); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: After the button, one ref stands there twice and another one four times. Both are more than once.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) >= 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: A ref that stands there once is as it should be. Count only those with more than one row.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) = 2); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: After the button, one ref stands there twice and another one four times. Both are more than once.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM monday WHERE ref IN (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: Those are all rows with such a ref. The rule asks how many refs there are, so count each ref once.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'Ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: The name must be written letter for letter: ref once.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref twice', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: The name must be written letter for letter: ref once.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT ref once, COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: The name of the rule is a text, so it needs quote marks: 'ref once'.
reject: CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1);SELECT * FROM report; SELECT * FROM report;
reply: The report must run twice, before and after the button. Leave the lines below the view as they were.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL; SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report; SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1);
reply: The third check belongs inside the view: behind a second UNION ALL, and before the semicolon.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: Between two checks stands UNION ALL.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL; UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: The view ends at its semicolon. The third check stands in front of it.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday WHERE COUNT(*) > 1 GROUP BY ref); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: WHERE looks at single rows, before there are any groups. A test for a group stands in HAVING.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', 1; SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: That number is typed by hand, so it is the same before and after the button. Let the view count.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT band FROM monday GROUP BY band HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: One pile is for one ref, and for nothing else. Group by ref alone.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref, pieces HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: One pile is for one ref, and for nothing else. Group by ref alone.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: A ref that stands there once is as it should be. Count only those with more than one row.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: Without GROUP BY, all rows make one pile. Make a pile for each ref.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', SUM(n) FROM (SELECT COUNT(*) AS n FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: Those are all rows with such a ref. The rule asks how many refs there are, so count each ref once.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 3, 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: All checks need the same two columns: the name of the rule, and a number.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT DISTINCT ref FROM monday); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: A ref that stands there once is as it should be. Count only those with more than one row.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report;
reply: The report must run twice, before and after the button. Leave the lines below the view as they were.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1; SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: A query behind FROM needs brackets around it.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL; UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: The view ends at its semicolon. The third check stands in front of it.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(DISTINCT ref) FROM monday GROUP BY ref HAVING COUNT(*) > 1; SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: That gives a line of its own for each such ref. The report needs one line, so count the refs one step later.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY rf HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: One of these names is not known here. monday has the columns ref, band, out, back, pieces and cents.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126') SELECT * FROM report;
reply: A semicolon ends the INSERT. It is gone here.
reject: INSERT INTO monday VALUES ('H127', '0007', '2026-04-09', '2026-04-10', 3, 2100); CREATE VIEW report AS SELECT 'back >= out' AS rule, COUNT(*) AS bad FROM monday WHERE back < out UNION ALL SELECT 'fee is there', COUNT(*) FROM monday WHERE cents IS NULL UNION ALL SELECT 'ref once', ref, COUNT(*) FROM (SELECT ref FROM monday GROUP BY ref HAVING COUNT(*) > 1); SELECT * FROM report; INSERT INTO monday SELECT * FROM monday WHERE ref IN ('H123', 'H126'); SELECT * FROM report;
reply: All checks need the same two columns: the name of the rule, and a number.
reject: SELECT 'back >= out', 1 UNION ALL SELECT 'fee is there', 0 UNION ALL SELECT 'ref once', 1; SELECT 'back >= out', 1 UNION ALL SELECT 'fee is there', 0 UNION ALL SELECT 'ref once', 2;
reply: The report must come out of the view, before and after the button. Leave the lines below it as they were.
needs: The report must come out of the view, before and after the button. Leave the lines below it as they were.
  SELECT * FROM report;
  INSERT INTO monday
  SELECT * FROM monday
  WHERE ref IN ('H123', 'H126');
  SELECT * FROM report;
expect:
  back >= out | 1
  fee is there | 0
  ref once | 1
  back >= out | 1
  fee is there | 0
  ref once | 2
```
# checks.stop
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
```cell python id=stop-the-load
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
reply: The function says it, and nobody listens. The line below goes on and prints loaded. An error stops the program, unless somebody catches it. So raise one.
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
reply: The function says it, and nobody listens. The line below goes on and prints loaded. An error stops the program, unless somebody catches it. So raise one.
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
reply: That makes an error and puts it down again. The word raise sets it off.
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
reply: With a comma, the error gets two things and shows them in brackets. Make one text of it, with {bad} inside.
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
reply: A plus cannot join a text and a list. Put {bad} into an f-text.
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
reply: It stops, and does not say why. Put the words into the brackets of the error.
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
reply: It stops, but the message does not say which rows. Put the list behind the words.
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
reply: Without the f in front, the curly brackets stay as they are. Python puts the list in only if the f is there.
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
reply: A text alone cannot be raised. Put it into the brackets of a ValueError.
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
reply: The program below catches a ValueError and nothing else. So raise exactly that kind.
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
reply: assert gives another error, an AssertionError, and Python can be told to skip it. raise is never skipped.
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
reply: The program below catches a ValueError and nothing else. So raise exactly that kind.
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
reply: Tuesday has no bad rows, and it was stopped as well. Raise only if there is something in the list.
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
reply: Tuesday has no bad rows, and it was stopped as well. Raise only if there is something in the list.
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
reply: That stops the good day and lets the bad one in. An empty list counts as a no, so ask: if bad.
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
reply: The words come twice now, once from print and once from the error. The raise is enough.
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
reply: STOP comes from the last line already. The error needs only the words behind it.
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
reply: The number alone is not enough here. Show the list, so that Winnie knows where to look.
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
reply: exit would end the whole program, so Tuesday never gets its turn. A ValueError ends only this one load.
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
reply: Python does not know the word throw. Here it is called raise.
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
reply: Python cannot read the line with if. It ends with a colon.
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
reply: The line below if bad must stand four spaces further in.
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
reply: Python does not know that word. The two that you need are raise and ValueError.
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
reply: Leave the loop at the end as it was. It loads Monday and Tuesday, and it catches the ValueError.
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
reply: The program below catches a ValueError and nothing else. So raise exactly that kind.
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
reply: Monday stops with the words bad pieces, a colon and the list. Tuesday is loaded.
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
reply: That stops every load, good or bad. The raise belongs into the function, below if bad.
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
reply: Leave the loop at the end as it was. It loads Monday and Tuesday, and it catches the ValueError.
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
reply: exit would end the whole program, so Tuesday never gets its turn. A ValueError ends only this one load.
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
reply: exit would end the whole program, so Tuesday never gets its turn. A ValueError ends only this one load.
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
reply: exit would end the whole program, so Tuesday never gets its turn. A ValueError ends only this one load.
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
reply: The hires are all there, only in another dress. Show the list as Python writes it, with its brackets: {bad}.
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
reply: The hires are all there, only in another dress. Show the list as Python writes it, with its brackets: {bad}.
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
reply: That shows one bad hire, and Monday has two. Show the whole list.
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
reply: bad is a list, and a list is not bigger than a number. Ask: if bad.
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
reply: Monday stops with the words bad pieces, a colon and the list. Tuesday is loaded.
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
reply: The name in the curly brackets is not known here. The list is called bad.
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
reply: A space is missing behind the colon.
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
reply: That shows one bad hire, and Monday has two. Show the whole list.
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
reply: The lines are right, but no error was raised. Whoever calls the function may overlook what it gives back. Use raise ValueError.
needs: The lines are right, but no error was raised. Whoever calls the function may overlook what it gives back. Use raise ValueError.
  raise ValueError
expect:
  STOP bad pieces: ['H123', 'H125']
  loaded 2
```
# checks.aside
The gate in the text is inline code. Tried in SQLite: with `CREATE TABLE gate (bad INTEGER NOT NULL CHECK (bad = 0))`, a 0 goes in, a 1 gives "CHECK constraint failed", a NULL gives "NOT NULL constraint failed".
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
```cell sql id=two-tables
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
reply: Now H123 without pieces lies among the clean ones. A count does not show whether each row lies in the right place.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1 OR pieces IS NULL; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: Now H123 without pieces lies among the clean ones. A count does not show whether each row lies in the right place.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE NOT (pieces >= 1); SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: For H123 the test gives NULL, neither yes nor no. So it still falls between the tables. See 5.2, The row that slips through.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: H123 is found, and now H125 is lost. It has 0 pieces. Take both.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1 OR pieces = NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1 OR pieces IS NULL; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1 OR pieces IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: Now H123 without pieces lies among the clean ones. A count does not show whether each row lies in the right place.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces <= 1 OR pieces IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: H122 has 1 piece and is clean already. Now it lies in both tables.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1 AND pieces IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: Nothing can be a small number and missing at the same time. One of the two is enough.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: Now the good hires are put aside as well. Keep only those that are not surely good.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE (pieces >= 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: Now a hire without real pieces is clean. The first table takes only 1 piece or more, as before.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces = 0; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: H127 has -1 pieces, and that is not 0. Everything below 1 is bad.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 0; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: Now a hire without real pieces is clean. The first table takes only 1 piece or more, as before.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE ref NOT IN (SELECT ref FROM clean); SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: The other H123 is clean, so this one counts as found. A ref that stands there twice cannot tell them apart. Test the pieces.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE COALESCE(pieces, 1) >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: Now H123 without pieces lies among the clean ones. A count does not show whether each row lies in the right place.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE (pieces < 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: IS NOT TRUE turns round what stands in the brackets. So put the rule for a good hire in there.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces FROM monday WHERE (pieces >= 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: put_aside has three columns. Give each row its reason, no real pieces, as it was.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1 OR pieces = ''; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: The pieces of H123 are NULL there, and that is no empty text. Ask with IS NULL.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE ref IN ('H123', 'H125'); SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: H123 stands there twice, and one of the two is a good hire. Test the pieces, not the ref.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE (pieces >= 1) IS FALSE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: For H123 the test gives NULL, neither yes nor no. So it still falls between the tables. See 5.2, The row that slips through.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1 WHERE pieces IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: A query has one WHERE. Join the two tests with OR.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1 OR ref IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: Every hire has a ref. It is the pieces of H123 that are missing.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces < 1; INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: Now H123 without pieces lies among the clean ones. A count does not show whether each row lies in the right place.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE NOT (pieces >= 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: Now the test is turned round twice, so it finds the good hires. IS NOT TRUE does it alone. Take away the NOT in front.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE pieces = 0 OR pieces IS NULL; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: H127 has -1 pieces, and that is not 0. Everything below 1 is bad.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, COALESCE(pieces, 0), 'no real pieces' FROM monday WHERE pieces < 1; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: Behind SELECT, COALESCE only changes what you see. The task is about WHERE. Show the pieces as they came.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, COALESCE(pieces, 0), 'no real pieces' FROM monday WHERE (pieces >= 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: Behind SELECT, COALESCE only changes what you see. The task is about WHERE. Show the pieces as they came.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE (piece >= 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: One of these names is not known here. monday has the columns ref, band, out, back, pieces and cents.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1 INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE (pieces >= 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: A semicolon ends the first INSERT. Then the second one begins.
reject: CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE (pieces >= 1) IS NOT TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: The late hire is gone from your program. Leave the INSERT where it was.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside SELECT ref, pieces, 'no real pieces' FROM monday WHERE (pieces >= 1) NOT IS TRUE; SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: The words stand in this order: IS NOT TRUE.
reject: SELECT 8; SELECT 5; SELECT 3; SELECT 'H123', NULL UNION ALL SELECT 'H125', 0 UNION ALL SELECT 'H127', -1;
reply: The numbers must come from the tables. Leave the queries at the end as they were.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-09', NULL, -1, 1200); CREATE TABLE clean (ref TEXT, pieces INTEGER); CREATE TABLE put_aside (ref TEXT, pieces INTEGER, reason TEXT); INSERT INTO clean SELECT ref, pieces FROM monday WHERE pieces >= 1; INSERT INTO put_aside VALUES ('H123', NULL, 'no real pieces'), ('H125', 0, 'no real pieces'), ('H127', -1, 'no real pieces'); SELECT COUNT(*) FROM monday; SELECT COUNT(*) FROM clean; SELECT COUNT(*) FROM put_aside; SELECT ref, pieces FROM put_aside;
reply: The numbers are right. But let the query find the rows. Leave the second INSERT as it was, down to FROM monday, and change only its WHERE.
needs: The numbers must come from the tables. Leave the queries at the end as they were.
  SELECT COUNT(*) FROM monday;
  SELECT COUNT(*) FROM clean;
  SELECT COUNT(*) FROM put_aside;
  SELECT ref, pieces FROM put_aside;
needs: The numbers are right. But let the query find the rows. Leave the second INSERT as it was, down to FROM monday, and change only its WHERE.
  INSERT INTO put_aside
  SELECT ref, pieces, 'no real pieces'
  FROM monday
expect:
  8
  5
  3
  H123 | NULL
  H125 | 0
  H127 | -1
```
```cell sql id=one-reason-to-wait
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
reply: One H123 has no pieces, and it is only called a double now. The first yes wins, so the new questions go above ref twice.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H128 has no band and no pieces. The task asks for the band before the pieces.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H128 has no band and no pieces. The task asks for the band before the pieces.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: One H123 has no pieces, and it is only called a double now. The first yes wins, so the new questions go above ref twice.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H128 has no band and no pieces. The task asks for the band before the pieces.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN back < out THEN 'back before out' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H127 came back too early, and it has no card either. The task keeps back before out as the first question.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN back < out THEN 'back before out' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H127 came back too early, and it has no card either. The task keeps back before out as the first question.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN back < out THEN 'back before out' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H127 came back too early, and it has no card either. The task keeps back before out as the first question.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN back < out THEN 'back before out' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H127 came back too early, and it has no card either. The task keeps back before out as the first question.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN back < out THEN 'back before out' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H127 came back too early, and it has no card either. The task keeps back before out as the first question.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H127 came back too early, and it has no card either. The task keeps back before out as the first question.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H128 has no band and no pieces. The task asks for the band before the pieces.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN back < out THEN 'back before out' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H128 has no band and no pieces. The task asks for the band before the pieces.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN back < out THEN 'back before out' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H127 came back too early, and it has no card either. The task keeps back before out as the first question.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN back < out THEN 'back before out' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H127 came back too early, and it has no card either. The task keeps back before out as the first question.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H128 has no band and no pieces. The task asks for the band before the pieces.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN back < out THEN 'back before out' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H127 came back too early, and it has no card either. The task keeps back before out as the first question.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: One H123 has no pieces, and it is only called a double now. The first yes wins, so the new questions go above ref twice.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN back < out THEN 'back before out' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H128 has no band and no pieces. The task asks for the band before the pieces.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN back < out THEN 'back before out' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H127 came back too early, and it has no card either. The task keeps back before out as the first question.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H127 came back too early, and it has no card either. The task keeps back before out as the first question.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H128 has no band and no pieces. The task asks for the band before the pieces.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN back < out THEN 'back before out' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H127 came back too early, and it has no card either. The task keeps back before out as the first question.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H124 has only one hire and good days, and still its band 0999 has no card. Ask for the band too: see 5.3, Once, and known.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: The reason no real pieces never comes. Give the pieces a question of their own, behind the one for the band.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN pieces < 1 THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: One H123 has no pieces at all, and it is only called a double. For a missing number, the test gives no yes.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN pieces IS NULL THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H125 has 0 pieces, and that is no hire either. Missing or below 1, says the task.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN pieces <= 1 OR pieces IS NULL THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H129 has 1 piece, and that is enough.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN pieces < 1 OR pieces = NULL THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN NOT (pieces >= 1) THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: One H123 has no pieces at all, and it is only called a double. For a missing number, the test gives no yes.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: That finds the bands that do have a card. Turn the question round.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.band = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: cards has no column band. The number of a band stands there in the column id.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE band = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: cards has no column band. The number of a band stands there in the column id.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN band = '0999' THEN 'no such band' WHEN pieces < 1 THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: That names one band by hand. The table cards knows which bands there are.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged;
reply: Only those with a reason have to wait. Leave the last line as it was.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'No such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: The reasons must be written letter for letter, all in small letters.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: The reasons must be written letter for letter, all in small letters.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: A WHEN has no THEN. Each question needs its answer.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back <= out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H129 went out and came back on the same day, and that is fine. Leave the first question as it was.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = m.band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: Nothing is called m here. Write monday.band, or only band.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band', WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: There is no comma between the lines of a CASE.
reject: WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: The late papers are gone from your program. Leave the INSERT where it was.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NULL;
reply: Only those with a reason have to wait. Leave the last line as it was.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = ref) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: A ref is the number of a hire. Compare the band with the card.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN no such band WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: A reason is a text, so it needs quote marks.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) OR (pieces >= 1) IS NOT TRUE THEN 'no such band' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: The reason no real pieces never comes. Give the pieces a question of their own, behind the one for the band.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN pieces >= 1 THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: That gives the reason to the hires with good pieces. Turn the question round.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN band NOT IN (SELECT id FROM cards) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H128 names no band at all, and NOT IN has no answer for a NULL. Ask with NOT EXISTS.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN pieces = 0 OR pieces IS NULL THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H130 has -1 pieces, and that is not 0. Everything below 1 is bad.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN NOT (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: Now the test is turned round twice, so it finds the good pieces. IS NOT TRUE does it alone. Take away the NOT in front.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pices >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: One of these names is not known here. monday has ref, band, out, back, pieces and cents. cards has id, name and phone.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' ELSE NULL WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: ELSE comes last, behind all the questions.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800) WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN NOT EXISTS (SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: A semicolon ends the INSERT. It is gone here.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN band IS NULL THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: H124 names a band, 0999, and that one has no card. Ask the table cards.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN band IN ('0999') THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: That names one band by hand. The table cards knows which bands there are.
reject: INSERT INTO monday VALUES ('H127', '0999', '2026-04-09', '2026-04-08', 2, 1200), ('H128', NULL, '2026-04-09', '2026-04-10', 0, 1500), ('H129', '0044', '2026-04-09', '2026-04-09', 1, 900), ('H130', '0058', '2026-04-09', '2026-04-11', -1, 800); WITH judged AS (SELECT ref, CASE WHEN back < out THEN 'back before out' WHEN band = '0999' OR band IS NULL THEN 'no such band' WHEN (pieces >= 1) IS NOT TRUE THEN 'no real pieces' WHEN COUNT(*) OVER (PARTITION BY ref) > 1 THEN 'ref twice' END AS reason FROM monday) SELECT ref, reason FROM judged WHERE reason IS NOT NULL;
reply: The reasons are right. But do not name the bands by hand: the table cards knows which ones there are.
needs: The reasons are right. But do not name the bands by hand: the table cards knows which ones there are.
  cards
expect:
  H122 | back before out
  H123 | no real pieces
  H123 | ref twice
  H124 | no such band
  H125 | no real pieces
  H127 | back before out
  H128 | no such band
  H130 | no real pieces
```
# checks.totals
Snowflake, for the expert (F2): that a column which is neither grouped nor inside SUM or COUNT is an error there is still "to check" (COURSE.md 6, row 5.7), so the chapter says only "most databases refuse that" and names no database.
Snowflake, for the expert (F2): the chapter says that Snowflake writes `a IS DISTINCT FROM b`. Read in the documentation, not run; the twin `IS NOT DISTINCT FROM` stands in COURSE.md 6, row 4.3. Row to add for 5.7: `a IS DISTINCT FROM b` is a yes when the two differ, also when only one is NULL.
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
reply: Three days differ on both sides. But 9 April stands on paper only, and 10 April was loaded only. A JOIN drops a day without a partner.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d JOIN slip s ON s.day = d.out WHERE d.hires <> s.hires OR d.cents <> s.cents;
reply: Three days differ on both sides. But 9 April stands on paper only, and 10 April was loaded only. A JOIN drops a day without a partner.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires <> s.hires OR d.cents <> s.cents;
reply: The join keeps 9 and 10 April, and the WHERE drops them again: NULL is not unequal to anything. Compare with IS NOT.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d LEFT JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: Now each loaded day stays. But 9 April stands on paper only, and that is the worst case. Keep both sides.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM slip s LEFT JOIN days d ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: Now each day on paper stays. But 10 April was loaded and is not on paper. Keep both sides.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d RIGHT JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: Now each day on paper stays. But 10 April was loaded and is not on paper. Keep both sides.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires AND d.cents IS NOT s.cents;
reply: With AND, both numbers must differ. One of them is enough.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires;
reply: 6 April has 2 hires on both sides, and its cents differ. Compare the cents too.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.cents IS NOT s.cents;
reply: 13 April has 2500 cents on both sides, but 2 hires here and 1 there. Compare the hires too.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: One line has no day. The day stands on the other side there. COALESCE takes the first that is not NULL.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT s.day AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: One line has no day. The day stands on the other side there. COALESCE takes the first that is not NULL.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out;
reply: 8 April agrees and need not be here. Keep only the days where a number differs.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS s.hires OR d.cents IS s.cents;
reply: Those are the days that agree. You want the others.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.out IS NULL OR s.day IS NULL;
reply: Those days are missing on one side. 6, 7 and 13 April stand on both sides, and their numbers differ.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires <> s.hires OR d.cents <> s.cents OR s.day = NULL;
reply: Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, d.cents, s.hires, s.cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: Five days differ. Show five columns: the day, both numbers of hires, then both numbers of cents.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.day WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: In days the day is called out, on paper it is called day. So say d.out and s.day.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE hires IS NOT hires OR cents IS NOT cents;
reply: Both sides have the columns hires and cents. Say which one you mean, as in d.hires and s.hires.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires, d.cents IS NOT s.hires, s.cents;
reply: Compare the numbers one by one, with OR between the two tests.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out HAVING d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: Here the groups are made already, in the step days. Test their rows with WHERE.
reject: WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: The late papers are gone from your program. Leave the INSERT where it was.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY band) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: One row of paper is one day. So make one group for each day out, as it was.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(s.day, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: One line has no day. The day stands on the other side there. COALESCE takes the first that is not NULL.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, COALESCE(d.hires, 0), s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: A 0 says that somebody counted, and there was nothing. Here nobody wrote a line, so show the NULL.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.out IS NOT NULL AND (d.hires IS NOT s.hires OR d.cents IS NOT s.cents);
reply: That throws out the days that stand on one side only. Those are the ones to look for.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: Five days differ. Show five columns: the day, both numbers of hires, then both numbers of cents.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out;
reply: 8 April agrees and need not be here. Keep only the days where a number differs.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s;
reply: ON is missing. Now each loaded day stands beside each slip. Say when the two belong together.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d JOIN slip s;
reply: ON is missing. Now each loaded day stands beside each slip. Say when the two belong together.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, COALESCE(d.hires, 0), COALESCE(s.hires, 0) AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE COALESCE(d.hires, 0) <> COALESCE(s.hires, 0) OR COALESCE(d.cents, 0) <> COALESCE(s.cents, 0);
reply: A 0 says that somebody counted, and there was nothing. Here nobody wrote a line, so show the NULL.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE NOT (d.hires = s.hires AND d.cents = s.cents);
reply: For 9 and 10 April, the = gives NULL, and NOT leaves it NULL. So the WHERE drops both days. Compare with IS NOT.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE NOT d.hires = s.hires OR NOT d.cents = s.cents;
reply: For 9 and 10 April, the = gives NULL, and NOT leaves it NULL. So the WHERE drops both days. Compare with IS NOT.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out GROUP BY d.out;
reply: The step days has made the groups already. Here you only compare. Keep the days where a number differs, with WHERE.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d JOIN slip s ON s.day = d.out GROUP BY d.out;
reply: The step days has made the groups already. Here you only compare. Keep the days where a number differs, with WHERE.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE COALESCE(d.hires, 0) <> COALESCE(s.hires, 0);
reply: 6 April has 2 hires on both sides, and its cents differ. Compare the cents too.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE COALESCE(d.cents, 0) <> COALESCE(s.cents, 0);
reply: 13 April has 2500 cents on both sides, but 2 hires here and 1 there. Compare the hires too.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, hires, s.hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: Both sides have the columns hires and cents. Say which one you mean, as in d.hires and s.hires.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hire, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: One of these names is not known here. days has out, hires and cents. slip has day, hires and cents.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500) INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR d.cents IS NOT s.cents;
reply: A semicolon ends the INSERT. It is gone here.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires IS NOT s.hires OR WHERE d.cents IS NOT s.cents;
reply: A query has one WHERE. Join the two tests with OR.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.out IS NOT NULL;
reply: That throws out the days that stand on one side only. Those are the ones to look for.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT d.out AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d FULL JOIN slip s ON s.day = d.out WHERE d.hires <> s.hires;
reply: The join keeps 9 and 10 April, and the WHERE drops them again: NULL is not unequal to anything. Compare with IS NOT.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); WITH days AS (SELECT out, COUNT(*) AS hires, SUM(cents) AS cents FROM monday GROUP BY out) SELECT COALESCE(d.out, s.day) AS day, d.hires, s.hires AS slip_hires, d.cents, s.cents AS slip_cents FROM days d LEFT JOIN slip s ON s.day = d.out;
reply: Now each loaded day stays. But 9 April stands on paper only, and that is the worst case. Keep both sides.
reject: INSERT INTO monday VALUES ('H127', '0044', '2026-04-10', '2026-04-11', 1, 2000), ('H128', '0012', '2026-04-13', '2026-04-14', 1, 1000), ('H129', '0007', '2026-04-13', '2026-04-15', 2, 1500); INSERT INTO slip VALUES ('2026-04-13', 1, 2500); SELECT '2026-04-06', 2, 2, 4500, 5000 UNION ALL SELECT '2026-04-07', 3, 2, 8900, 6500 UNION ALL SELECT '2026-04-09', NULL, 1, NULL, 1900 UNION ALL SELECT '2026-04-10', 1, NULL, 2000, NULL UNION ALL SELECT '2026-04-13', 2, 1, 2500, 2500;
reply: The rows are right. But let the query find the days: count in monday, as the step days did.
needs: The rows are right. But let the query find the days: count in monday, as the step days did.
  FROM monday
expect:
  2026-04-06 | 2 | 2 | 4500 | 5000
  2026-04-07 | 3 | 2 | 8900 | 6500
  2026-04-10 | 1 | NULL | 2000 | NULL
  2026-04-13 | 2 | 1 | 2500 | 2500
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
reply: Rental 33 has no piano at all, and NOT IN looks away. Ask with NOT EXISTS.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE months < 1 UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: One late rental has no months at all. For a missing number, your test gives no yes, so it is not counted.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new WHERE piano NOT IN (SELECT id FROM pianos) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE months < 1 UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: Rental 33 has no piano at all, and NOT IN looks away. Ask with NOT EXISTS.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months > 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: One month is enough. At least 1 means that 1 is fine.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE months <= 1 OR months IS NULL UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: One month is enough. At least 1 means that 1 is fine.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months < 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: IS NOT TRUE turns round what stands in the brackets. So put the rule for a good rental in there.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE NOT (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: Now the test is turned round twice, so it counts the good rentals. Take away the NOT in front.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE months >= 1 UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: That counts the good rentals. A check counts the bad ones.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: All four rules belong inside the view, before its semicolon, with UNION ALL between them.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano); INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: The view still knows no rule for the months. Add `months at least 1`, and then `not empty`.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months ok', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: The names must be written letter for letter: `months at least 1`, `not empty`.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'Not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: The names must be written letter for letter: `months at least 1`, `not empty`.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', 2 UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: First comes 3, 0, 2, 3, and then 0, 1, 0, 0.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: That counts the rentals whose piano is known. Turn the question round.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.id) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: In pianos the number is called id, in pianos_new it is called piano. Compare those two.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.piano = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: In pianos the number is called id, in pianos_new it is called piano. Compare those two.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE piano = piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: In pianos the number is called id, in pianos_new it is called piano. Compare those two.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new WHERE piano IS NULL UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: That is the rental without a piano. Rental 35 has one, P09, and it is not in the list of pianos.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE months < 1 OR months = NULL UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano); INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule; SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE; SELECT 'not empty', COUNT(*) = 0 FROM pianos_new;
reply: All four rules belong inside the view, before its semicolon, with UNION ALL between them.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: Between two rules stands UNION ALL.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE months = 0 OR months IS NULL UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: One late rental runs for -1 months. Everything below 1 is bad.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE NOT (months >= 1) UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: One late rental has no months at all. For a missing number, your test gives no yes, so it is not counted.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; SELECT * FROM report;
reply: The report must run twice, after the late rentals and without rows. Leave the lines below the view as they were.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n LEFT JOIN pianos p ON p.id = n.piano UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: The join keeps all rentals. Count only those where no piano was found.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n JOIN pianos p ON p.id <> n.piano UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: Each piano is different from some other piano. You want those that are not in the list at all.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: That is the number of rows. The rule asks about it: is it 0? In SQLite, a yes is a 1.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) > 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: Turned round: that says 1 when there are rows. But 1 means bad here, and bad is a table without rows.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) FROM pianos_new HAVING COUNT(*) = 0; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: With HAVING, the line is gone as soon as all is well. Put the question behind the comma.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', 1 FROM pianos_new HAVING COUNT(*) = 0; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: With HAVING, the line is gone as soon as all is well. Put the question behind the comma.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) FROM pianos_new WHERE COUNT(*) = 0; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: WHERE looks at single rows and cannot count them. Put the question about COUNT behind the comma, where the number stands.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) IS NULL FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: COUNT gives 0 for an empty table, and never NULL. So compare the count with 0.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) FROM pianos_new WHERE no IS NULL; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: In an empty table no row can break a rule. So ask how many rows there are at all, without WHERE.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', 0; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: That number is typed by hand, so it cannot change. Let the view count.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', EXISTS (SELECT 1 FROM pianos_new); INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: Turned round: that says 1 when there are rows. But 1 means bad here, and bad is a table without rows.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', no = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: That asks one row for its number. Ask the whole table how many rows it has, with COUNT.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (month >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: One of these names is not known here. pianos_new has no, piano, start, months and cents. pianos has id.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*), 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: All rules need the same two columns: the name, and a number.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano); UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: The view ends at its semicolon. All four rules stand in front of it.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100) SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: A semicolon ends the INSERT. It is gone here.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty' COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: Between the name and the number stands a comma.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', SUM(no) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: COUNT gives 0 for an empty table, and never NULL. So compare the count with 0.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = n.piano) UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; SELECT * FROM report ORDER BY rule;
reply: The report must run twice, after the late rentals and without rows. Leave the lines below the view as they were.
reject: SELECT 'months at least 1', 3 UNION ALL SELECT 'not empty', 0 UNION ALL SELECT 'number once', 2 UNION ALL SELECT 'piano known', 3; SELECT 'months at least 1', 0 UNION ALL SELECT 'not empty', 1 UNION ALL SELECT 'number once', 0 UNION ALL SELECT 'piano known', 0;
reply: The report must come out of the view, both times. Leave the lines below it as they were.
reject: CREATE VIEW report AS SELECT 'number once' AS rule, COUNT(*) AS bad FROM (SELECT no FROM pianos_new GROUP BY no HAVING COUNT(*) > 1) UNION ALL SELECT 'piano known', COUNT(*) FROM pianos_new n WHERE n.piano IN ('P09', 'P12') OR n.piano IS NULL UNION ALL SELECT 'months at least 1', COUNT(*) FROM pianos_new WHERE (months >= 1) IS NOT TRUE UNION ALL SELECT 'not empty', COUNT(*) = 0 FROM pianos_new; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-14', 1, 0), (36, 'P03', '2026-04-15', NULL, NULL), (36, 'P12', '2026-04-16', -1, 100); SELECT * FROM report ORDER BY rule; DELETE FROM pianos_new; SELECT * FROM report ORDER BY rule;
reply: The report is right. But do not name the pianos by hand: the table pianos knows which ones there are.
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
expect:
  months at least 1 | 3
  not empty | 0
  number once | 2
  piano known | 3
  months at least 1 | 0
  not empty | 1
  number once | 0
  piano known | 0
```
```cell sql id=ws5-test-the-check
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
reply: IS NOT treats two NULLs as equal, so the missing day passes. Ask for a yes, and count the rest.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date(start) IS NULL; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: date makes 1 May of 31 April and is content. Compare its answer with the text.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE start IS NULL OR date(start) <> start; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: The empty start is found now. But of soon, date makes NULL, and NULL <> soon gives no yes.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date(start) IS NULL OR start IS NULL; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: date makes 1 May of 31 April and is content. Compare its answer with the text.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE start IS NULL; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: That finds some of the three, but not the 31 April. Only date can tell whether a day exists.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date(start) <> start OR start = NULL; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE NOT (date(start) = start); SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: For the missing start and for soon, the test gives NULL. NOT cannot turn that into a yes.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date(start) = start; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: That counts the real days. A check counts the bad ones.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date(start) IS start; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: That counts the real days. A check counts the bad ones.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE (date(start) <> start) IS NOT TRUE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: IS NOT TRUE turns round what stands in the brackets. So put the test for a real day in there.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE (date(start) = start) IS FALSE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: For the missing start and for soon, the test gives NULL. NOT cannot turn that into a yes.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE start NOT GLOB '????-??-??'; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: That finds some of the three, but not the 31 April. Only date can tell whether a day exists.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE start IS NULL OR start = 'soon'; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: That finds some of the three, but not the 31 April. Only date can tell whether a day exists.
reject: CREATE VIEW bad_days AS SELECT 3 AS bad; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: That number is typed by hand, so it is the same before and after. Let the view count.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date('start') <> start; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: With quote marks, that is the word start and no column. Leave them out.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE typeof(start) <> 'text'; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: That finds some of the three, but not the 31 April. Only date can tell whether a day exists.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE (date(start) = start) IS NOT TRUE; SELECT * FROM bad_days;
reply: The check must run twice, before and after the bad rows. Leave the lines below the view as they were.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE (date(day) = day) IS NOT TRUE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: One of these names is not known here. pianos_new has the columns no, piano, start, months and cents.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE COALESCE(date(start), start) <> start; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: COALESCE puts something in the place of the missing answer, and so it hides the fault. Ask for a clear yes.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE date(start) IS NOT TRUE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: For SQLite any day is a yes, also the 1 May that it makes of 31 April. First compare it with start.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: That counts all rentals, first 6 and then 9. A check counts the bad ones only.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE (dat(start) = start) IS NOT TRUE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: SQLite has no function with that name. The one that you need is called date.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE (date(strat) = strat) IS NOT TRUE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: One of these names is not known here. pianos_new has the columns no, piano, start, months and cents.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE NOT (date(start) = start) IS NOT TRUE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: Now the test is turned round twice, so it counts the real days. Take away the NOT in front.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE start NOT LIKE '2026-__-__'; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: That finds some of the three, but not the 31 April. Only date can tell whether a day exists.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE (date(start) = start) IS NOT TRUE; SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100) SELECT * FROM bad_days;
reply: A semicolon ends the INSERT. It is gone here.
reject: SELECT 0; SELECT 3;
reply: The two numbers must come out of the check. Leave the lines below the view as they were.
reject: CREATE VIEW bad_days AS SELECT COUNT(*) AS bad FROM pianos_new WHERE start IS NULL OR start IN ('soon', '2026-04-31'); SELECT * FROM bad_days; INSERT INTO pianos_new VALUES (36, 'P01', '2026-04-31', 1, 0), (37, 'P02', NULL, 1, 100), (38, 'P03', 'soon', 1, 100); SELECT * FROM bad_days;
reply: The numbers are right. But next time it is another day. Do not name the days: let date find them.
needs: The two numbers must come out of the check. Leave the lines below the view as they were.
  SELECT * FROM bad_days;
  INSERT INTO pianos_new VALUES
    (36, 'P01', '2026-04-31', 1, 0),
    (37, 'P02', NULL, 1, 100),
    (38, 'P03', 'soon', 1, 100);
  SELECT * FROM bad_days;
needs: The numbers are right. But next time it is another day. Do not name the days: let date find them.
  date(start)
expect:
  0
  3
```
```cell sql id=ws5-aside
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
reply: Rental 33 has no piano, and NOT IN has no answer for a NULL. The sum is 11 all the same.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: One of the two rentals 34 costs -3800. The task asks for the price before the number.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 37 has -1 months and no price. The task asks for the months before the price.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 37 has -1 months and no price. The task asks for the months before the price.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: One of the two rentals 34 costs -3800. The task asks for the price before the number.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 37 has -1 months and no price. The task asks for the months before the price.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 36 has no known piano and 0 months. The task asks for the piano first.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN piano NOT IN (SELECT id FROM pianos) THEN 'no such piano' WHEN months < 1 THEN 'no real months' WHEN cents < 0 THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 33 has no piano, and NOT IN has no answer for a NULL. The sum is 11 all the same.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN months < 1 THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 39 has no months, so less than 1 gives no yes. Ask for a clear yes, and take the rest.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN cents < 0 THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 40 has no price, so less than 0 gives no yes. Ask for a clear yes, and take the rest.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents > 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 38 costs 0. The price is bad only below 0.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months > 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: One month is enough. Only below 1 is bad.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Three verdicts are still missing. Go on with no real months, and mind the order.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: One rental costs -3800, and nobody asks. The verdict is bad price, letter for letter.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: The number 34 stands there twice. The last question is missing: number twice, letter for letter.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: One rental costs -3800, and nobody asks. The verdict is bad price, letter for letter.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 32 runs for 0 months, and nobody asks. The verdict is no real months, letter for letter.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: A good rental gets no verdict at all now. ELSE says fine for all that are left.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'Fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: The verdicts must be written letter for letter, all in small letters.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'wrong price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: One rental costs -3800, and nobody asks. The verdict is bad price, letter for letter.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN cents < 0 OR cents = NULL THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Nothing is ever equal to NULL, and nothing is different from it either. Ask with IS.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict DESC;
reply: The numbers are fine or not, but the lines stand in another order. Sort by verdict, from A to Z.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY COUNT(*);
reply: The numbers are fine or not, but the lines stand in another order. Sort by verdict, from A to Z.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.piano = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: In pianos the number is called id. In pianos_new it is called piano.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: That finds the rentals whose piano is known. Turn the question round.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: COUNT alone would press all rows into one. Write OVER with PARTITION BY behind it, and it only looks.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months', WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: There is no comma between the lines of a CASE.
reject: WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: The late papers are gone from your program. Leave the INSERT where it was.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN piano IS NULL THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 35 has a piano, P09, but it is not in the list of pianos. Ask the list.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER () > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: An empty OVER counts all rows together. PARTITION BY says what to count for.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY piano) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: The verdict is number twice, so count the rows for each no.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, verdict FROM judged ORDER BY verdict;
reply: That shows each row alone. Make a group for each verdict, and count it.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: A WHEN has no THEN. Each question needs its answer.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN months >= 1 THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: That gives the verdict to the good ones. Turn the question round.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN months = 0 OR months IS NULL THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Rental 37 has -1 months, and that is not 0. Everything below 1 is bad.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN NOT (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Now the test is turned round twice, so it finds the good ones. Take away the NOT in front.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN NOT (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: Now the test is turned round twice, so it finds the good ones. Take away the NOT in front.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months < 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: IS NOT TRUE turns round what stands in the brackets. So put the rule for a good rental in there.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' ELSE 'fine' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: ELSE comes last, behind all the questions.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN bad price WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: A verdict is a text, so it needs quote marks.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (month >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: One of these names is not known here. pianos_new has no, piano, start, months and cents. pianos has id.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL) WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: A semicolon ends the INSERT. It is gone here.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS FALSE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: For a missing number the test gives neither yes nor no, and so not FALSE. Take everything that is no yes.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN piano IS NULL OR piano IN ('P09', 'P12') THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN COUNT(*) OVER (PARTITION BY no) > 1 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: The verdicts are right. But do not name the pianos by hand: the table pianos knows which ones there are.
reject: INSERT INTO pianos_new VALUES (36, 'P12', '2026-04-14', 0, 100), (37, 'P03', '2026-04-15', -1, NULL), (38, 'P06', '2026-04-16', 1, 0), (39, 'P02', '2026-04-17', NULL, 3800), (40, 'P07', '2026-04-18', 2, NULL); WITH judged AS (SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pianos p WHERE p.id = piano) THEN 'no such piano' WHEN (months >= 1) IS NOT TRUE THEN 'no real months' WHEN (cents >= 0) IS NOT TRUE THEN 'bad price' WHEN no = 34 THEN 'number twice' ELSE 'fine' END AS verdict FROM pianos_new) SELECT verdict, COUNT(*) FROM judged GROUP BY verdict ORDER BY verdict;
reply: The verdicts are right. But the task wants OVER, which finds the double number itself, whatever it is.
needs: The verdicts are right. But do not name the pianos by hand: the table pianos knows which ones there are.
  FROM pianos
needs: The verdicts are right. But the task wants OVER, which finds the double number itself, whatever it is.
  OVER (PARTITION BY no
expect:
  bad price | 2
  fine | 2
  no real months | 3
  no such piano | 3
  number twice | 1
```
```cell python id=ws5-warn-or-stop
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
reply: day is real has no bad rows, and still it stops the load. An empty list has nothing to say. Skip it.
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
reply: One missing price stops the whole load now. That rule only warns.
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
reply: The stop is right. But now rules without bad rows are printed too. An empty list has nothing to say.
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
reply: Rules without bad rows are quiet now. But number once has two bad rows, and the first load still goes in.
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
reply: The rule that stops is named twice, once by print and once by the error. Only warnings are printed.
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
reply: That ends the function without a word, and then the program prints loaded. An error is not so quiet: raise one.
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
reply: STOP comes from the last line of the program already. Raise the error, and that line prints it.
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
reply: With a comma, the error gets two things and shows them in brackets. Make one f-text of it.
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
reply: A plus cannot join a text and a number. Write one f-text with both in curly brackets.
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
reply: Without the f in front, the curly brackets stay as they are.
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
reply: The message names the rule, but not how many bad rows it found. Add the number.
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
reply: Show how many bad rows there are, not the rows themselves. len counts them.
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
reply: STOP comes from the last line of the program already. Raise the error, and that line prints it.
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
reply: One = ties a name to a value. To compare, write two: ==.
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
reply: Capital letters count. In the list the words are stop and warn.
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
reply: stop and warn are texts, so they need quote marks.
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
reply: That raise stands outside the loop, so it stops every load. Put it below the test for the one rule.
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
reply: The program below catches a ValueError and nothing else. So raise exactly that kind.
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
reply: day is real has no bad rows, and still it stops the load. An empty list has nothing to say. Skip it.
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
reply: Python cannot read the line with if. It ends with a colon.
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
reply: The warning begins with the word warn. Then comes the name, then the number.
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
reply: A text alone cannot be raised. Put it into the brackets of a ValueError.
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
reply: Show how many bad rows there are, not the rows themselves. len counts them.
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
reply: Leave the loop at the end as it was. It loads both days, and it catches the ValueError.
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
reply: Rules without bad rows are quiet now. But number once has two bad rows, and the first load still goes in.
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
reply: The message needs the name and the number only. STOP comes from the last line of the program.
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
reply: The message needs the name and the number only. STOP comes from the last line of the program.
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
reply: With or, one of the two is enough: a warning would stop the load as well. Both must hold.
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
reply: Take away the sign behind the name. Only a space stands there, as in `number once 2`.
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
reply: Take away the sign behind the name. Only a space stands there, as in `number once 2`.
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
reply: Take away the sign behind the name. Only a space stands there, as in `number once 2`.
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
reply: Take away the sign behind the name. Only a space stands there, as in `number once 2`.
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
reply: The number is the last thing in the text, as in `number once 2`. Take away what stands behind it.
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
reply: In this function, the name of the rule is called name.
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
reply: exit would end the whole program, so the second load never gets its turn. A ValueError ends only this one load.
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
reply: That ends the whole loop at the first quiet rule. continue goes on with the next one.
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
reply: That ends the whole loop at the first quiet rule. continue goes on with the next one.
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
reply: One missing price stops the whole load now. That rule only warns.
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
reply: Rules without bad rows are quiet now. But number once has two bad rows, and the first load still goes in.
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
reply: Name and number stick together. Put a space between them, as in `number once 2`.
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
reply: Now a warning says nothing at all. If the rule only warns, print the word, the name and the number.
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
reply: Take away the sign behind the name. Only a space stands there, as in `number once 2`.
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
reply: day is real has no bad rows, and still it stops the load. An empty list has nothing to say. Skip it.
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
reply: The stop is right. But now rules without bad rows are printed too. An empty list has nothing to say.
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
reply: The task wants the name and the number only, as in `number once 2`.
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
reply: The lines are right, but no error was raised. Whoever calls run may overlook what it gives back. Raise a ValueError.
needs: The lines are right, but no error was raised. Whoever calls run may overlook what it gives back. Raise a ValueError.
  raise ValueError
expect:
  warn price known 1
  STOP number once 2
  warn phone known 1
  loaded
```
