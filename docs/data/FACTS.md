# Databases and Data Cleaning: fact base

All data is invented. On 2026-12-28 each `sql` block ran in an empty database in Python 3.14.4 (SQLite 3.50.4) and in the vendored sql.js (SQLite 3.54.1), with the same output, shown below it. Each `python` block ran in that Python, not in Pyodide.

[doc] = read in the linked page. [unverified] = do not teach yet.

## 0. What the reader can carry

- Every SQL run rebuilds the database (`sql-worker.js:31-36`, `66-72`): tables made in one cell are gone in the next. The names `customers`, `mechanics`, `vehicles` and `work_orders` are taken by the app's own tables (`src/index.template.html:2170-2174`).
- One call returns every result set (`sql-worker.js:38-40`), but if a statement fails only the error comes back (`:69-70`). Show "before" and "refused" in two cells.
- `PRAGMA foreign_keys` starts as 0 in this sql.js, and there is no `REGEXP` (both asked): use `GLOB`, or Python's `re`.
- SQL 4 s, Python 5 s, 50 rows shown (`docs/v5/READER.md` R85, R87). Scene tables: 6 columns, 10 rows (R106).
- `zoneinfo` can be imported, but needs the `tzdata` package in Pyodide ([doc](https://pyodide.org/en/stable/usage/wasm-constraints.html)), which the reader does not load (`src/index.template.html:14924-14932`): use fixed offsets.
- `import sqlite3` works in a Python cell. It is SQLite **3.39.0**, older than the page's 3.54.1: `FULL JOIN` and `ON CONFLICT` are there, `string_agg` is not. All Python snippets of the course ran in the page's worker with the same output as here.

## 1. Design tables and link them

**Must be able to:** say the grain of a table in one sentence; choose a key; link tables; build a many-to-many link; let the table refuse bad rows.

- **Grain** is what one row stands for: "one row per tool per loan". Write it down first.
- **Primary key**: identifies one row, never repeats, never empty. A *natural* key comes from the world (a serial number), a *surrogate* key from the database. It does not stop duplicates: add `UNIQUE` on what is unique in the world.
- **Foreign key**: a value that must exist as a key in another table. It goes on the "many" side and may be NULL unless the column is also `NOT NULL`. The parent column must be a primary key or `UNIQUE` ([doc](https://www.sqlite.org/foreignkeys.html)).
- **Many-to-many** needs a third table with one row per pair. Its key is usually the pair; facts about the pair (quantity) live there.
- **Normal forms in plain words.** First: one value per cell, no lists, no `phone1, phone2`. Second: every other column depends on the *whole* key, not on part of it. Third: columns depend on the key, not on another ordinary column. Aim: each fact stored once. A value *as it was then* (the fee charged that day) is a fact of its own, not a repetition.

```sql
CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE loans (id INTEGER PRIMARY KEY, member_id INTEGER NOT NULL REFERENCES members(id));
INSERT INTO members VALUES (1, 'Ada');
INSERT INTO loans VALUES (10, 99);  -- nobody has number 99
PRAGMA foreign_key_check;  -- finds old orphans
PRAGMA foreign_keys = ON;  -- for this connection only
INSERT INTO loans VALUES (11, 98);
```

```out
table | rowid | parent | fkid
loans | 10 | members | 0
ERROR FOREIGN KEY constraint failed
```

Inside an open transaction the switch does nothing, without an error. It does not check old rows.

```sql
CREATE TABLE tools (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);
CREATE TABLE loan_tools (loan_id INTEGER NOT NULL, tool_id INTEGER NOT NULL REFERENCES tools(id),
  qty INTEGER NOT NULL CHECK (qty > 0), PRIMARY KEY (loan_id, tool_id));
INSERT INTO tools VALUES (1,'saw'),(2,'drill');
INSERT INTO loan_tools VALUES (10,1,1),(10,2,2),(11,1,1);
INSERT INTO loan_tools VALUES (10,1,5);  -- the pair (10, 1) is there already
```

```out
ERROR UNIQUE constraint failed: loan_tools.loan_id, loan_tools.tool_id
```

```sql
CREATE TABLE t (code TEXT PRIMARY KEY, mail TEXT UNIQUE, qty INTEGER CHECK (qty > 0));
INSERT INTO t VALUES ('A', NULL, NULL), ('B', NULL, 5), (NULL, 'x', 1), (NULL, 'y', 1);
INSERT INTO t VALUES ('C', 'z', 'five'), ('007', 'w', '007');
SELECT code, mail, qty, typeof(qty) AS kind FROM t;
```

```out
code | mail | qty | kind
A | NULL | NULL | null
B | NULL | 5 | integer
NULL | x | 1 | integer
NULL | y | 1 | integer
C | z | five | text
007 | w | 7 | integer
```

`CHECK` passes when its answer is NULL; `UNIQUE` allows many NULLs; in SQLite a `TEXT PRIMARY KEY` accepts NULL ([an old bug, kept](https://www.sqlite.org/lang_createtable.html)); an `INTEGER` column takes the text `five` (and `'five' > 0` is true), while `'007'` becomes 7. Cure: `NOT NULL` as well, and `STRICT` after the closing bracket to refuse text in number columns. Even `STRICT` turns `'007'` into 7: IDs belong in `TEXT`.

**Usual mistakes:** no stated grain; a name used as a key; money in floating point (`0.1 + 0.2` is not `0.3`: store cents); local date styles (store `YYYY-MM-DD`; it sorts as text); expecting a foreign key to make an index (SQLite makes none).

## 2. Load messy files safely

**Must be able to:** keep the original, load everything as text, find delimiter and encoding, refuse a changed header, load twice without doubling rows.

- **Three layers.** *Raw*: exactly what arrived, all `TEXT`, plus file name, line number and load time. *Staging*: names fixed, spaces cut, types tried, problems marked. *Clean*: typed, with keys and constraints. Raw is never edited, so every repair can be repeated.
- **Why text first:** a type guess on loading destroys information (`00712` becomes 712) or one bad row stops the load.
- **A CSV record is not a line.** Fields in quotes may hold delimiters and line breaks; a quote inside is doubled. Never use `split(',')`. Open files with `newline=''` ([doc](https://docs.python.org/3/library/csv.html)).
- **Encoding** is not written in a plain text file; ask the sender. Strict UTF-8 is a good first test: other encodings rarely pass it by accident. `latin-1` never fails, so its success proves nothing. UTF-8 read as `cp1252` turns `José` into `JosÃ©` without an error; `errors='replace'` loses the letter. A byte order mark read as plain UTF-8 sticks to the first header (`'\ufeffid'`); `utf-8-sig` removes it.
- **Header drift**: a column renamed, moved, added or gone. Compare the header with the expected list *before* loading; map by name, not by position.
- **Idempotent**: running it twice leaves the same result as once. Either delete this file's rows and insert them again in *one* transaction, or insert with a key and skip or update on conflict.
- **Count** for each file: records read = loaded + rejected.

```python
import csv, io
text = 'id,name,note\r\n007,"Plum, Odile","two\r\nlines"\r\n008,Bram,"says ""hi"""\r\n'
print(text.splitlines()[1].split(','))
rows = list(csv.DictReader(io.StringIO(text, newline='')))
print(len(text.splitlines()), 'lines,', len(rows), 'records')
for r in rows: print(r)
```

```out
['007', '"Plum', ' Odile"', '"two']
4 lines, 2 records
{'id': '007', 'name': 'Plum, Odile', 'note': 'two\r\nlines'}
{'id': '008', 'name': 'Bram', 'note': 'says "hi"'}
```

`DictReader` takes wrong rows in silence: a missing field is `None`, extra ones sit under the key `None`. Count the fields yourself.

```sql
CREATE TABLE raw_tools (file TEXT, line INTEGER, id TEXT, qty TEXT, PRIMARY KEY (file, line));
CREATE TABLE tools (id TEXT PRIMARY KEY, qty INTEGER);
INSERT INTO raw_tools VALUES ('mon.csv',2,'007','3'),('mon.csv',3,'008','5');
INSERT INTO raw_tools VALUES ('mon.csv',2,'007','3'),('mon.csv',3,'008','5') ON CONFLICT DO NOTHING;  -- again
INSERT INTO tools SELECT id, CAST(qty AS INTEGER) FROM raw_tools WHERE true
  ON CONFLICT(id) DO UPDATE SET qty = excluded.qty;
SELECT (SELECT COUNT(*) FROM raw_tools) AS raw, (SELECT COUNT(*) FROM tools) AS clean;
```

```out
raw | clean
2 | 2
```

`WHERE true` is needed in SQLite when `INSERT ... SELECT` meets `ON CONFLICT`. File and line as a key catch the same file name again. A renamed copy needs a fingerprint of the content (`hashlib.sha256`); a *corrected* file needs delete-and-insert.

**Usual mistakes:** saving the CSV from a spreadsheet before loading; loading by column position; skipping bad rows without a count.

## 3. Fix IDs, dates, blanks and duplicates

**Must be able to:** tell a repair from a guess; repair by a written rule; keep the original beside the repair; choose one row on purpose.

```sql
SELECT CAST('1,234' AS INTEGER) AS a, CAST('' AS INTEGER) AS b, CAST('1.23457E+11' AS INTEGER) AS c,
  date('2026-02-31') AS d, date('03/04/2026') AS e;
WITH raw(v) AS (VALUES ('12'),('1,234'),(''),('-5'),(NULL))
SELECT v, CASE WHEN v <> '' AND v NOT GLOB '*[^0-9]*' THEN CAST(v AS INTEGER) END AS whole_number FROM raw;
WITH raw(v) AS (VALUES ('2026-02-28'),('2026-02-31'),('2026-3-4'))
SELECT v, date(v) IS v AS real_day FROM raw;
```

```out
a | b | c | d | e
1 | 0 | 1 | 2026-03-03 | NULL
v | whole_number
12 | 12
1,234 | NULL
 | NULL
-5 | NULL
NULL | NULL
v | real_day
2026-02-28 | 1
2026-02-31 | 0
2026-3-4 | 0
```

So test the text first, then cast. The digit test refuses `-5`: right for a count, wrong for a balance. `date()` rolls 31 February into March; comparing with the input catches that (but NULL passes: `NULL IS NULL`).

### IDs

- Leading zeros can be put back **only** if every ID has one known length and none was ever shorter. Otherwise `712` may be `712`, `0712` or `00712`.
- Test the length before you pad. `substr('0000' || id, -4)` cuts `10044` to `0044`, another ID, and makes `0000` from an empty text.
- `1.23457E+11` keeps six digits. The rest are **gone**. Excel keeps at most 15 significant digits; later ones become 0 ([Microsoft](https://support.microsoft.com/en-us/excel/keeping-leading-zeros-and-large-numbers)). Formatting as text brings nothing back. The only repair: a new export as text, or a lookup in another source.
- An ID is text, even if it is all digits. In Python, `123456789012` and `123456999999` both print as `1.23457E+11`; `int(float('12345678901234567'))` ends in 568.

### Spaces and look-alikes

```python
import unicodedata
a, b, c, d = 'AB12', 'AB12\u00a0', 'AB12\u200b', '\u0410B12'  # plain, no-break space, zero width, Cyrillic A
for s in (b, c, d):
    print(ascii(s), s == a, s.strip() == a, unicodedata.normalize('NFKC', s).strip() == a)
```

```out
'AB12\xa0' False True True
'AB12\u200b' False False False
'\u0410B12' False False False
```

`strip()` removes a no-break space but not a zero-width one; Unicode normalisation (NFKC) does not make the Cyrillic letter Latin. Test IDs for allowed characters. SQLite's `trim(x)` cuts only the ordinary space, and its `upper()` changes only `a-z`.

### Dates and times

- `03/04/2026` is 3 April or 4 March. One row cannot tell. A first number over 12 proves day-first for *that row*, and for the file only if one system wrote it. Proof both ways means a mixed file: ask the sender.
- A bare `46000` may be a spreadsheet day count from 1899-12-30 (right from March 1900 on).
- **Moment and calendar day are different things.** A moment belongs in UTC; a day needs a zone. The date part of a UTC time is the wrong day for evening events west of Greenwich. Never convert a birthday.
- An offset (`-04:00`) is not a zone. A zone has rules, and days of 23 or 25 hours.
- For a period use `>= start AND < day after end`. `BETWEEN '2026-03-01' AND '2026-03-31'` loses the 31st after midnight if there are times.

```python
from datetime import datetime, date, timedelta, timezone
for f in ('%d/%m/%Y', '%m/%d/%Y'): print(f, datetime.strptime('03/04/2026', f).date())
print(datetime.strptime('69', '%y').year, datetime.strptime('68', '%y').year, date(1899, 12, 30) + timedelta(46000))
t = datetime(2026, 3, 10, 2, 30, tzinfo=timezone.utc)
print(t.date(), t.astimezone(timezone(timedelta(hours=-4))).date())
```

```out
%d/%m/%Y 2026-04-03
%m/%d/%Y 2026-03-04
1969 2068 2025-12-09
2026-03-10 2026-03-09
```

### Text that means "nothing"

`''`, `' '`, `N/A`, `null`, `-`, `unknown`, `0000-00-00`, `9999-12-31`, `-1`. Decide **per column** and write the list down: `NA` is Namibia's country code, `Null` is a surname. "Not known" and "does not apply" are different; keep the reason in a second column if it matters. Do not fill blanks with 0: for `10, N/A, (blank), 20` the average is 15 for the known values and 7.5 with zeros.

### Duplicates

- **Exact**: every column the same. `DISTINCT` is enough, *if* two equal rows cannot both be true.
- **Same key, other values**: versions; choose by a rule.
- **Near**: other spelling, maybe the same thing. Propose pairs; a person or a second field (birthday, post code) decides. A similarity score is not proof: Python's `difflib` gives `Jon Hale` / `John Hale` 0.94 and `Unit 11` / `Unit 12` 0.86.
- `ROW_NUMBER()` needs an order with **no ties**, or the kept row may change between runs: end with a unique column.
- Rows with an empty key are not duplicates of each other.

```sql
WITH m(line, code, phone, changed) AS (VALUES
 (1,'A1','111','2026-01-05'),(2,'A1','222','2026-02-01'),(3,'A1',NULL,'2026-02-01'),(4,'B2','333','2026-01-01'),
 (5,NULL,'444','2026-01-01')),
r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY code
        ORDER BY changed DESC, phone IS NULL, line DESC) AS n FROM m WHERE code IS NOT NULL)
SELECT line, code, phone, CASE n WHEN 1 THEN 'keep' ELSE 'older copy' END AS decision FROM r
UNION ALL SELECT line, code, phone, 'no key' FROM m WHERE code IS NULL ORDER BY line;
```

```out
line | code | phone | decision
1 | A1 | 111 | older copy
2 | A1 | 222 | keep
3 | A1 | NULL | older copy
4 | B2 | 333 | keep
5 | NULL | 444 | no key
```

**Usual mistakes:** padding IDs by guess; `DISTINCT` to hide a join mistake; `GROUP BY` with `MAX()` on every column, which builds a row that never existed.

## 4. Match records between two systems

**Must be able to:** test keys before joining, join without multiplying, list what is on one side only, give every record one reason, so that they add up to the total.

- **Fan-out**: if the key occurs *a* times left and *b* times right, the join gives *a x b* rows and sums grow. Check first: `GROUP BY key HAVING COUNT(*) > 1` on both sides. Then bring one side to one row per key.
- **Anti-join**: rows without a partner. `NOT EXISTS`, or `LEFT JOIN ... WHERE right.key IS NULL` on a column that is never NULL there. `NOT IN` with one NULL in the list finds nothing.
- NULL never equals NULL in a join: rows with an empty key stay unmatched. Give them their own reason.

```sql
CREATE TABLE sent (ref TEXT, grams INTEGER);
CREATE TABLE got (ref TEXT);
INSERT INTO sent VALUES ('R1',500),('R2',300);
INSERT INTO got VALUES ('R1'),('R1'),('R2');
SELECT (SELECT SUM(grams) FROM sent) AS truth,
       (SELECT SUM(s.grams) FROM sent s JOIN got g ON g.ref = s.ref) AS after_join;
```

```out
truth | after_join
800 | 1300
```

**Everything explained, once.** Parcels up to 31 March; 5 g difference and 3 days on the way are normal.

```sql
CREATE TABLE sent (ref TEXT PRIMARY KEY, day TEXT, grams INTEGER);
CREATE TABLE got (id INTEGER PRIMARY KEY, ref TEXT, day TEXT, grams INTEGER);
INSERT INTO sent VALUES ('R100','2026-03-01',500),('R101','2026-03-01',750),('R102','2026-03-02',300),
 ('R103','2026-03-30',900),('R104','2026-03-03',420),('R105','2026-03-04',610),('R106','2026-03-05',50);
INSERT INTO got VALUES (1,'R100','2026-03-02',500),(2,'R101','2026-03-03',752),(3,'R102','2026-03-04',390),
 (4,'R104','2026-03-04',420),(5,'R104','2026-03-05',420),(6,'R999','2026-03-05',100);
WITH g AS (SELECT ref, COUNT(*) AS n, MIN(day) AS day, MIN(grams) AS grams FROM got GROUP BY ref),
r AS (SELECT s.ref IS NOT NULL AS in_sent, COALESCE(g.n, 0) AS in_got, CASE
   WHEN s.ref IS NULL THEN '1 arrived, never sent'
   WHEN g.ref IS NULL AND s.day > date('2026-03-31','-3 days') THEN '2 still on the way'
   WHEN g.ref IS NULL THEN '3 missing'
   WHEN g.n > 1 THEN '4 arrived more than once'
   WHEN abs(s.grams - g.grams) > 5 THEN '5 weight differs'
   WHEN julianday(g.day) - julianday(s.day) NOT BETWEEN 0 AND 3 THEN '6 date differs'
   ELSE '7 match' END AS reason
 FROM sent s FULL OUTER JOIN g ON g.ref = s.ref)
SELECT reason, SUM(in_sent) AS sent_rows, SUM(in_got) AS got_rows FROM r GROUP BY reason
UNION ALL SELECT 'total', SUM(in_sent), SUM(in_got) FROM r
UNION ALL SELECT 'tables', (SELECT COUNT(*) FROM sent), (SELECT COUNT(*) FROM got);
```

```out
reason | sent_rows | got_rows
1 arrived, never sent | 0 | 1
2 still on the way | 1 | 0
3 missing | 2 | 0
4 arrived more than once | 1 | 2
5 weight differs | 1 | 1
7 match | 2 | 2
total | 7 | 6
tables | 7 | 6
```

`CASE` stops at the first true line, so each record gets one reason; write down why this order. The last two lines must be equal: proof that nothing fell out.

**No shared reference.** Match on a date window (0 to 3 days), a tolerance (5 g), and one-to-one.

```sql
CREATE TABLE sent (id TEXT, day INTEGER, grams INTEGER);
CREATE TABLE got (id TEXT, day INTEGER, grams INTEGER);
INSERT INTO sent VALUES ('S1',1,500),('S2',2,500);
INSERT INTO got VALUES ('G1',2,500),('G2',3,502);
WITH pairs AS (SELECT s.id AS s, g.id AS g, abs(s.grams - g.grams) AS off, g.day - s.day AS gap
  FROM sent s JOIN got g ON g.day - s.day BETWEEN 0 AND 3 AND abs(s.grams - g.grams) <= 5),
ranked AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY s ORDER BY off, gap, g) AS best_for_s,
  ROW_NUMBER() OVER (PARTITION BY g ORDER BY off, gap, s) AS best_for_g FROM pairs)
SELECT * FROM ranked ORDER BY s, g;
```

```out
s | g | off | gap | best_for_s | best_for_g
S1 | G1 | 0 | 1 | 1 | 2
S1 | G2 | 2 | 2 | 2 | 2
S2 | G1 | 0 | 0 | 1 | 1
S2 | G2 | 2 | 1 | 2 | 1
```

Two parcels gave four pairs. Rows where both numbers are 1 are one-to-one, but one round keeps only S2-G1, although S1-G2 fits too. Take the matched ones out and repeat. But S1-G1 with S2-G2 is just as likely, so this group is *ambiguous*: record that as the reason and let a person decide. Match in passes, strictest first, and store the pass.

**A tolerance reaches over the border.** With one day of tolerance, a parcel of the last day may be booked on the first day of the next period. "Still on the way" is a place to look, not a finding: search the next file, then close it.

**Usual mistakes:** a wide tolerance to raise the match rate; matching totals only, where errors cancel; calling a cut-off difference an error; a growing "misc" reason.

## 5. Checks that catch bad data

**Must be able to:** write a check as a query that finds bad rows, stop the load when it fails, put bad rows aside with a reason.

| Kind | Question | Test |
|---|---|---|
| Completeness | All there? | expected files, days, row count; share of NULL |
| Uniqueness | Each key once? | `GROUP BY key HAVING COUNT(*) > 1` |
| Validity | Each value allowed? | type, range, list, pattern |
| Consistency | Do columns and tables agree? | back not before lent; no orphans |
| Freshness | Recent enough? | newest *event* date and load time against now |
| Reconciliation | Does it equal the source? | row count **and** sum, per group; errors can cancel in a total |

Valid is not *accurate*: a wrong but possible date passes. Accuracy needs the truth (chapter 6).

```sql
CREATE TABLE members (id INTEGER, name TEXT);
CREATE TABLE loans (id INTEGER, member_id INTEGER, qty INTEGER, lent TEXT, back TEXT);
INSERT INTO members VALUES (1,'Ada'),(2,'Bram');
INSERT INTO loans VALUES (10,1,1,'2026-03-01','2026-03-04'),(10,2,2,'2026-03-02',NULL),
 (11,9,1,'2026-03-03',NULL),(12,2,NULL,'2026-03-03','2026-03-01');
SELECT 'not empty' AS check_name, (SELECT COUNT(*) = 0 FROM loans) AS bad
UNION ALL SELECT 'id unique', (SELECT COUNT(*) FROM (SELECT id FROM loans GROUP BY id HAVING COUNT(*) > 1))
UNION ALL SELECT 'qty valid, naive', (SELECT COUNT(*) FROM loans WHERE qty < 1)
UNION ALL SELECT 'qty valid', (SELECT COUNT(*) FROM loans WHERE (qty >= 1) IS NOT TRUE)
UNION ALL SELECT 'back after lent', (SELECT COUNT(*) FROM loans WHERE back < lent)
UNION ALL SELECT 'member exists', (SELECT COUNT(*) FROM loans l WHERE NOT EXISTS (SELECT 1 FROM members m WHERE m.id = l.member_id))
UNION ALL SELECT 'fresh', (SELECT COALESCE(MAX(lent), '') < date('2026-03-04', '-1 day') FROM loans);
```

```out
check_name | bad
not empty | 0
id unique | 1
qty valid, naive | 0
qty valid | 1
back after lent | 1
member exists | 1
fresh | 0
```

- A NULL slips through `WHERE qty < 1`. `(rule) IS NOT TRUE` counts false and unknown.
- An empty table passes every "no bad rows" check: add "not empty" or an expected count.
- **Fail loudly**: a failed check stops the next step and names the rule, the number of rows and some examples. In Python `raise` an exception (`assert` disappears under `python -O`). Broken keys stop the load; a small drift may only warn.
- **Test the check**: put in one row that must fail.
- **Never a bare column beside `SUM` or `COUNT`** that is not in `GROUP BY`: SQLite takes it from some row without a word.
- **A gate in SQL**: `RAISE()` works only in triggers; use a constraint. With `CREATE TABLE gate (rule TEXT, bad INTEGER NOT NULL, CONSTRAINT no_bad_rows CHECK (bad = 0))`, storing a count of 1 stops with `CHECK constraint failed: no_bad_rows`.

**Quarantine**: bad rows go to their own table with a reason, and the counts prove that none was lost.

```sql
CREATE TABLE stage (line INTEGER PRIMARY KEY, id TEXT, qty TEXT);
INSERT INTO stage VALUES (2,'A1','3'),(3,'','2'),(4,'A2','two');
CREATE TABLE judged AS SELECT *, CASE WHEN trim(COALESCE(id,'')) = '' THEN 'no id'
   WHEN COALESCE(qty,'') = '' OR qty GLOB '*[^0-9]*' THEN 'qty is not a whole number' END AS reason FROM stage;
CREATE TABLE clean AS SELECT line, id, CAST(qty AS INTEGER) AS qty FROM judged WHERE reason IS NULL;
CREATE TABLE quarantine AS SELECT * FROM judged WHERE reason IS NOT NULL;
SELECT * FROM quarantine;
SELECT (SELECT COUNT(*) FROM stage) AS came_in, (SELECT COUNT(*) FROM clean) AS clean, (SELECT COUNT(*) FROM quarantine) AS put_aside;
```

```out
line | id | qty | reason
3 |  | 2 | no id
4 | A2 | two | qty is not a whole number
came_in | clean | put_aside
3 | 1 | 2
```

It needs an owner and a limit ("stop above 2 % of rows"), or it becomes a bin.

## 6. Measure quality

**Must be able to:** build a confusion matrix, choose the measure that fits the cost of each error, draw a fair sample, give a range, measure agreement.

- Say first what is *positive* (here: "damaged") and what is the **truth**. **TP** flagged, damaged; **FP** flagged, fine; **FN** missed; **TN** left alone, fine.
- **Accuracy** (TP+TN)/all. **Precision** TP/(TP+FP): of what I flagged, how much was right. **Recall** TP/(TP+FN): of what was there, how much I found. **F1** 2PR/(P+R); it ignores TN and weighs both errors the same.
- With no flags precision is 0/0: *undefined*, not 0 and not 100 %.
- A stricter limit usually trades recall for precision. The cost of a miss and of a false alarm decides.
- A limit chosen on one set of rows looks better on that set than it is. Measure it on rows that played no part in the choice.

```python
def measures(tp, fp, fn, tn):
    div = lambda a, b: round(a / b, 3) if b else None
    return dict(accuracy=div(tp + tn, tp + fp + fn + tn), precision=div(tp, tp + fp),
                recall=div(tp, tp + fn), f1=div(2 * tp, 2 * tp + fp + fn))
print('always "fine"', measures(0, 0, 20, 980))  # 1000 parcels, 20 damaged
print('checker      ', measures(15, 10, 5, 970))
```

```out
always "fine" {'accuracy': 0.98, 'precision': None, 'recall': 0.0, 'f1': 0.0}
checker       {'accuracy': 0.985, 'precision': 0.6, 'recall': 0.75, 'f1': 0.667}
```

- *Simple random*: every row has the same chance.
- *Stratified*: draw inside each group, so that small groups are seen. If the shares differ from the real ones, **weight** the groups back. 9,000 small rows, 2 wrong of 100 checked; 1,000 large, 20 of 100: 11 % unweighted, 3.8 % weighted.
- A sample of *flagged* rows gives precision only. For recall you must also sample the rows that were *not* flagged.
- Sort the ids, then draw; store the seed **and** the drawn ids. Python promises the same `random()` for a seed in every version, but not the same `sample()` ([doc](https://docs.python.org/3/library/random.html)). SQLite's `random()` takes no seed.

**A range for a proportion: the Wilson score interval, 95 %** ([NIST](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm)). The textbook p ± 1.96·√(p(1-p)/n) can leave 0-1 and has width 0 at 0 or 100 %.

```python
from math import sqrt
from statistics import NormalDist
def wilson(k, n, level=0.95):
    z = NormalDist().inv_cdf((1 + level) / 2)
    p, d = k / n, 1 + z*z/n
    mid, half = (p + z*z/(2*n)) / d, z * sqrt(p*(1 - p)/n + z*z/(4*n*n)) / d
    return round(mid - half, 3), round(mid + half, 3)
for k, n in [(46, 50), (50, 50), (460, 500), (0, 50)]: print(k, n, k / n, wilson(k, n))
```

```out
46 50 0.92 (0.812, 0.968)
50 50 1.0 (0.929, 1.0)
460 500 0.92 (0.893, 0.941)
0 50 0.0 (0.0, 0.071)
```

50 right out of 50 does not prove 100 %. Ten times the sample makes the range about a third as wide. "95 %" means: ranges built this way hold the true value about 95 times in 100 for most shares. If the true share is very close to 0 or 1 it can be only about 83 or 84 times, for a large sample too (worked out from the binomial: at worst 0.836 for n = 10, 0.839 for n = 100, 0.839 for n = 1000). It needs a simple random sample; it repairs no biased one and does not fit a weighted number.

**Do reviewers agree?** Percent agreement is the share of equal answers. **Cohen's kappa** takes out what chance would give: (po - pe) / (1 - pe), where pe comes from how often each reviewer uses each label: two people who answer without looking and say "wrong" for 4 and 5 of 10 slips agree on 0.4 x 0.5 + 0.6 x 0.5 = 0.5 of them. It is for *two* reviewers who judge the *same* items ([doc](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html)).

```python
def kappa(table):  # rows: reviewer 1, columns: reviewer 2
    n = sum(map(sum, table)); k = range(len(table))
    po = sum(table[i][i] for i in k) / n
    pe = sum(sum(table[i]) * sum(r[i] for r in table) for i in k) / n**2
    return round(po, 3), round(pe, 3), None if pe == 1 else round((po - pe) / (1 - pe), 3)
print(kappa([[2, 4], [6, 88]]))  # rare label
print(kappa([[45, 5], [5, 45]]))  # balanced labels
```

```out
(0.9, 0.87, 0.233)
(0.9, 0.5, 0.8)
```

Kappa is 1 for full agreement, 0 for chance level, can be negative, and is undefined if both use only one, the same, label. Rare labels can make it low although people nearly always agree: report both numbers and the table. Agreement is not correctness: two people can share a mistake. If it is low, make the rule clearer and label a new sample.

**Usual mistakes:** precision and recall swapped; one number without its sample size; letting reviewer 2 see reviewer 1's answer; testing on the rows used to write the rules.

## 7. Where Snowflake differs

Read on docs.snowflake.com on 2026-12-28 (page = address after `https://docs.snowflake.com/en/sql-reference/`). Nothing was run in Snowflake. A second reader (job F2) compared every sentence of the course with these pages on the same day: 21 places, 17 as they stood; four were changed, and two sentences were added.

| Topic | SQLite in this course | Snowflake [doc] | Page |
|---|---|---|---|
| **Constraints** | All enforced; `REFERENCES` only with the pragma | Standard tables enforce only `NOT NULL` and `CHECK`. A row passes a `CHECK` when the answer is TRUE or NULL, as in SQLite, and is refused only on FALSE. `PRIMARY KEY`, `UNIQUE`, `FOREIGN KEY` can be declared but are **not enforced**, so duplicates get in. *Hybrid* tables enforce them | `constraints-overview`, `sql/create-table-constraint` |
| **QUALIFY** | None: window function in a CTE, then `WHERE n = 1` | `QUALIFY ROW_NUMBER() OVER (PARTITION BY code ORDER BY changed DESC, line DESC) = 1` | `constructs/qualify` |
| **MERGE** | None: `INSERT ... ON CONFLICT DO UPDATE`, needs a unique key | `INSERT` has no `ON CONFLICT` (`sql/insert`). `MERGE INTO t USING s ON ... WHEN MATCHED THEN UPDATE ... WHEN NOT MATCHED THEN INSERT ...`. Several source rows for one updated row: an error by default. Two equal *new* source rows are **both inserted**: remove duplicates first | `sql/merge` |
| **COPY INTO, ON_ERROR** | None: load with Python | `CONTINUE`, `SKIP_FILE`, `SKIP_FILE_<n>`, `'SKIP_FILE_<n>%'`, `ABORT_STATEMENT` (default for bulk loads; Snowpipe: `SKIP_FILE`). `CONTINUE` leaves bad rows out: compare counts | `sql/copy-into-table` |
| CSV options | Python `csv` | Defaults: `FIELD_OPTIONALLY_ENCLOSED_BY = NONE` (set `'"'` for quoted fields), `TRIM_SPACE = FALSE`, `EMPTY_FIELD_AS_NULL = TRUE` (nothing at all between two delimiters; a quoted `""` is an empty text), `ERROR_ON_COLUMN_COUNT_MISMATCH = TRUE` | same |
| Same file twice | Own key | `COPY` remembers loaded files for 64 days and skips them, as long as they have **not changed**. A file that was changed and staged again has a new checksum and is loaded again, on top of the old rows. `FORCE = TRUE` loads every file again and can double rows | `../user-guide/data-load-considerations-load`, `sql/copy-into-table` |
| **TRY_CAST** | `CAST` never fails: 0, or part of the number | NULL instead of an error; input must be text | `functions/try_cast` |
| **TRY_TO_NUMBER** | `GLOB` test, then `CAST` | NULL if it cannot. Default scale is **0**, and the value is *rounded* to it: `98.76546` gives 99; write `TRY_TO_NUMBER(x, 10, 2)`. `'$7,543.21'` needs a format | `functions/try_to_decimal` |
| **TRY_TO_DATE** | `date(x) IS x` | NULL if it cannot. Without a format it guesses, and slashes are read **month first**. A whole number is read as time since 1970. Give the format: `TRY_TO_DATE(x, 'DD/MM/YYYY')`. `YY` starts at 1970 by default, so `69` is 2069 (Python: 1969) | `functions/try_to_date`, `date-time-input-output`, `parameters` |
| **LISTAGG** | `group_concat(x, ', ')`; default separator comma; NULL if nothing | `LISTAGG(x, ', ') WITHIN GROUP (ORDER BY x)`; default separator **empty**; `''` if nothing; no `WITHIN GROUP`, no fixed order | `functions/listagg` |
| **Time zone types** | None: text, by agreement in UTC | `TIMESTAMP_NTZ`: clock time, no zone (what `TIMESTAMP` means by default). `_LTZ`: UTC, shown in the session's zone. `_TZ`: UTC plus an **offset**, not the zone, so adding six months keeps the winter offset | `data-types-datetime` |
| Converting | Offsets: `date(t, '-4 hours')` | `CONVERT_TIMEZONE('UTC', 'America/New_York', ntz)::DATE`. The zone is the name of a place; then summer time is known. With two arguments, NTZ is taken as the *session's* zone, by default `America/Los_Angeles` | `functions/convert_timezone`, `parameters` |
| **Comparing text** | Case and end spaces count; `COLLATE NOCASE` for a-z | The same by default. `COLLATE(x, 'en-ci')` ignores case, `'en-ai'` accents, `'en-trim'` outer spaces; can be slower | `collation` |
| **NULL-safe equality** | `a IS b`, `a IS NOT DISTINCT FROM b` | `a IS NOT DISTINCT FROM b`, `EQUAL_NULL(a, b)` | `functions/is-distinct-from`, `functions/equal_null` |
| **LPAD** | `substr('0000' \|\| x, -4)` cuts a longer text at the left | `LPAD(x, 4, '0')` pads, and cuts a longer text to 4: test the length first | `functions/lpad` |
| **Order of NULL** | NULL counts as the smallest: last when sorted downwards | NULL counts as the largest: first in `DESC`, unless `NULLS LAST` or the setting `DEFAULT_NULL_ORDERING = 'FIRST'` | `constructs/order-by` |
| **Days between** | `julianday(b) - julianday(a)` | `DATEDIFF(day, a, b)` = b minus a, counted in calendar days | `functions/datediff` |
| **Counting a test** | `SUM(a = b)`: a test is 0 or 1 | A boolean does not become a number by itself inside `SUM`: `COUNT_IF(a = b)`. It gives NULL when no row fits | `functions/count_if`, `data-type-conversion` |
| **Bare column beside `SUM`** | SQLite takes it from some row | An error: neither grouped nor aggregated (001104) | `sql/select` |
| **Whole numbers divided** | `2 / 7` is 0 | `2 / 7` is 0.285714 (not in the course: no room) | `operators-arithmetic` |
| **SAMPLE** | `ORDER BY random() LIMIT n` | `SAMPLE (10)` is about 10 **percent**; `SAMPLE (10 ROWS)` is 10 rows. `BERNOULLI` (default) goes by row, `SYSTEM` by block: faster, can be biased. `SEED` only with `SYSTEM`/`BLOCK`, not with fixed rows, views or subqueries: so in the course neither form takes a seed, and the ids are written down | `constructs/sample` |

**Not verified for Snowflake, so not in the course:** `IS TRUE` and `IS NOT TRUE` (no page found); whether `TRY_TO_DATE('2026-02-31', 'YYYY-MM-DD')` gives NULL (expected, not stated); the largest `LISTAGG` result.
