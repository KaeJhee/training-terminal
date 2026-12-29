Chapter 7 is a guided project (ENGINEERING.md 11), so its cells hold more than the others:

- `reject` and `reply`: a wrong answer whose rows are wrong, and its cause in the page. The words "does not know this mistake" mean that the page names none.
- `late` and `cause`: a wrong answer with the right rows for May. Only the late papers of the step show it, so `tests/book_gate.py` proves it and `check.py` does not.
- `run` and `gives`: those late papers. The page runs them behind the program of the reader.

# may.load
```python body id=may-lines
with open('desk_may.csv',
          encoding='utf-8') as f:
    lines = f.read().splitlines()
print(lines[0])
for line in lines[1:3]:
    print(line[:21])
    print('    ', line[21:])
```
```output
ref,band,out,back,pieces,fee
H301,0007,04/05/2026,
     07/05/2026,3,54.00
H302,0058,05/05/2026,
     08/05/2026,2,36.00
```
```cell python id=may-open
task: Finish `look`. It prints the name of a file, whether its header is the one we want (names and order), and the number of its records.
code:
  def look(name, wanted):
      with open(name,
                encoding='utf-8'
                ) as f:
          text = f.read()
      lines = text.splitlines()
      header = lines[0].split(',')
      print(name, header == wanted,
            len(lines))

  look('desk_may.csv',
       ['ref', 'band', 'out',
        'back', 'pieces', 'fee'])
  look('store_may.csv',
       ['scan', 'ref', 'left_at',
        'pieces'])
key:
  import csv

  def look(name, wanted):
      with open(name, newline='',
                encoding='utf-8-sig'
                ) as f:
          rows = csv.reader(f)
          header = next(rows)
          records = list(rows)
      print(name, header == wanted,
            len(records))

  look('desk_may.csv',
       ['ref', 'band', 'out',
        'back', 'pieces', 'fee'])
  look('store_may.csv',
       ['scan', 'ref', 'left_at',
        'pieces'])
accept:
  import csv

  def look(name, wanted):
      with open(name, newline='',
                encoding='utf-8-sig'
                ) as f:
          rows = csv.DictReader(f)
          records = list(rows)
          header = rows.fieldnames
      print(name, header == wanted,
            len(records))

  look('desk_may.csv',
       ['ref', 'band', 'out',
        'back', 'pieces', 'fee'])
  look('store_may.csv',
       ['scan', 'ref', 'left_at',
        'pieces'])
accept:
  import csv

  def look(name, wanted):
      with open(name, newline='',
                encoding='utf-8-sig'
                ) as f:
          rows = csv.reader(f)
          everything = list(rows)
      header = everything[0]
      records = everything[1:]
      print(name, header == wanted,
            len(records))

  look('desk_may.csv',
       ['ref', 'band', 'out',
        'back', 'pieces', 'fee'])
  look('store_may.csv',
       ['scan', 'ref', 'left_at',
        'pieces'])
reject:
  import csv

  def look(name, wanted):
      with open(name, newline='',
                encoding='utf-8-sig'
                ) as f:
          rows = csv.reader(f)
          header = next(rows)
          records = list(rows)
      print(name, header == wanted,
            len(records) + 1)

  look('desk_may.csv',
       ['ref', 'band', 'out',
        'back', 'pieces', 'fee'])
  look('store_may.csv',
       ['scan', 'ref', 'left_at',
        'pieces'])
reply: The number is one too high. Something was counted that is no record: the line with the names at the top, or the empty piece after the last line end.
reject:
  import csv

  def look(name, wanted):
      with open(name, newline='',
                encoding='utf-8'
                ) as f:
          rows = csv.reader(f)
          header = next(rows)
          records = list(rows)
      print(name, header == wanted,
            len(records))

  look('desk_may.csv',
       ['ref', 'band', 'out',
        'back', 'pieces', 'fee'])
  look('store_may.csv',
       ['scan', 'ref', 'left_at',
        'pieces'])
reply: The Store's header looks right, and is not. A hidden mark still stands in front of its first name.
reject:
  import csv

  def look(name, wanted):
      with open(name, newline='',
                encoding='utf-8-sig'
                ) as f:
          first = f.readline()[:-1]
          header = first.split(',')
          records = list(
              csv.reader(f))
      print(name, header == wanted,
            len(records))

  look('desk_may.csv',
       ['ref', 'band', 'out',
        'back', 'pieces', 'fee'])
  look('store_may.csv',
       ['scan', 'ref', 'left_at',
        'pieces'])
reply: The Store's header looks right, and is not. Behind its last name still stands a hidden sign: this file ends each line with two signs, and only one was taken away.
reject:
  import csv

  def look(name, wanted):
      with open(name, newline='',
                encoding='utf-8-sig'
                ) as f:
          rows = csv.reader(f)
          header = next(rows)
          records = list(rows)
      print(name, header == wanted,
            len(records) - 1)

  look('desk_may.csv',
       ['ref', 'band', 'out',
        'back', 'pieces', 'fee'])
  look('store_may.csv',
       ['scan', 'ref', 'left_at',
        'pieces'])
reply: This page does not know this mistake, so it names no cause.
reject:
  import csv

  def look(name, wanted):
      with open(name, newline='',
                encoding='utf-8-sig'
                ) as f:
          rows = csv.reader(f)
          header = next(rows)
          records = list(rows)
      print(name, header == wanted,
            len(header))

  look('desk_may.csv',
       ['ref', 'band', 'out',
        'back', 'pieces', 'fee'])
  look('store_may.csv',
       ['scan', 'ref', 'left_at',
        'pieces'])
reply: This page does not know this mistake, so it names no cause.
late:
  def look(name, wanted):
      with open(name,
                encoding='utf-8-sig'
                ) as f:
          text = f.read()
      lines = text.splitlines()
      header = lines[0].split(',')
      print(name, header == wanted,
            len(lines) - 1)

  look('desk_may.csv',
       ['ref', 'band', 'out',
        'back', 'pieces', 'fee'])
  look('store_may.csv',
       ['scan', 'ref', 'left_at',
        'pieces'])
cause: The lines were counted. The note of H301 runs over three lines, and H301 is still one record.
late:
  import csv

  def look(name, wanted):
      with open(name, newline='',
                encoding='utf-8-sig'
                ) as f:
          rows = csv.reader(f)
          header = next(rows)
          records = list(rows)
      print(name, sorted(header) == sorted(wanted),
            len(records))

  look('desk_may.csv',
       ['ref', 'band', 'out',
        'back', 'pieces', 'fee'])
  look('store_may.csv',
       ['scan', 'ref', 'left_at',
        'pieces'])
cause: This header has the right names in another order, and it got a True.
run:
  import contextlib, io
  names = ['scan', 'ref', 'left_at',
           'pieces']
  look('store_may.csv', names)
  for first, last, note in (
          ('\ufeff', '', 'in front'),
          ('', '\r', 'behind')):
      said = io.StringIO()
      with contextlib.redirect_stdout(said):
          look('store_may.csv',
               [first + 'scan', 'ref',
                'left_at',
                'pieces' + last])
      if ' True ' in said.getvalue():
          print('hidden sign', note)
gives: store_may.csv True 12
run:
  with open('note.csv', 'w',
            newline='') as f:
      f.write('ref,note\n'
              'H301,"by the\n'
              'back door,\n'
              'please"\n'
              'H302,ring twice\n')
  look('note.csv', ['ref', 'note'])
  look('note.csv', ['note', 'ref'])
gives:
  note.csv True 2
  note.csv False 2
expect:
  desk_may.csv True 12
  store_may.csv True 12
```
# may.clean
```sql body id=may-raw
SELECT ref, out, back, pieces
FROM raw_desk_may
WHERE line IN (6, 7, 8, 10, 13);
```
```output
ref  | out        | back       | pieces
-----+------------+------------+-------
H305 | 11/05/2026 | 14/05/2026 | 4
H305 | 11/05/2026 | 14/05/2026 | 4
H306 | 13/05/2026 | 12/05/2026 | 2
H308 | 20/05/2026 | 22/05/2026 | two
H311 | 31/05/2026 |            | 1
```
```cell sql id=may-judge
task: Finish the view `verdicts`. Each line of `raw_desk_may` gets a reason to wait, or NULL if it is fine. The first that fits wins: `exact copy` (an equal line stands above), `no real pieces` (no whole number, or below 1), `back before out`.
code:
  CREATE VIEW verdicts AS
  WITH fixed AS (
    SELECT line, trim(ref) AS ref,
      band, pieces, fee,
      substr(out, 7) || '-' ||
        substr(out, 4, 2) || '-' ||
        substr(out, 1, 2) AS out,
      back
    FROM raw_desk_may)
  SELECT line, ref, CASE
      WHEN pieces = 'two'
        THEN 'no real pieces'
    END AS reason
  FROM fixed;
  SELECT ref, reason FROM verdicts
  WHERE reason IS NOT NULL
  ORDER BY line;
key:
  CREATE VIEW verdicts AS
  WITH fixed AS (
    SELECT line, trim(ref) AS ref,
      band, pieces, fee,
      substr(out, 7) || '-' ||
        substr(out, 4, 2) || '-' ||
        substr(out, 1, 2) AS out,
      CASE WHEN back <> '' THEN
        substr(back, 7) || '-' ||
        substr(back, 4, 2) || '-' ||
        substr(back, 1, 2)
      END AS back
    FROM raw_desk_may)
  SELECT line, ref, CASE
      WHEN ROW_NUMBER() OVER (
        PARTITION BY ref, band, out,
          back, pieces, fee
        ORDER BY line) > 1
        THEN 'exact copy'
      WHEN pieces GLOB '*[^0-9]*'
        OR CAST(pieces
          AS INTEGER) < 1
        THEN 'no real pieces'
      WHEN back < out
        THEN 'back before out'
    END AS reason
  FROM fixed;
  SELECT ref, reason FROM verdicts
  WHERE reason IS NOT NULL
  ORDER BY line;
accept: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN EXISTS (SELECT 1 FROM fixed x WHERE x.line < f.line AND x.ref = f.ref AND x.band = f.band AND x.out = f.out AND x.back IS f.back AND x.pieces = f.pieces AND x.fee = f.fee) THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed f; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
accept: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN line > MIN(line) OVER (PARTITION BY ref, band, out, back, pieces, fee) THEN 'exact copy' WHEN pieces = '' OR pieces GLOB '*[^0-9]*' OR pieces + 0 = 0 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
reject: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
reply: H305 stands there twice, and neither line has a reason yet.
reject: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
reply: H306 comes back a day before it goes out, and it has no reason yet.
reject: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '[0-9]*[^0-9]*' OR pieces IN ('', '0') THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
reply: H308 has the word two for its pieces, and it has no reason yet.
reject: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN back END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
reply: H301 comes back three days after it goes out, and it was refused. Are both days written in the same way, the year first?
reject: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, out, back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
reply: H310 comes back in June, and that is after May. The two days were not compared as year, month, day.
reject: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
reply: H311 is still out, and that is no fault. Mind its empty day back: as a text, it stands before every day.
reject: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN COUNT(*) OVER (PARTITION BY ref, band, out, back, pieces, fee) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
reply: Line 17 is the first of its equal lines, so it is the hire itself. Only the later ones are copies.
reject: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
reply: This page does not know this mistake, so it names no cause.
reject: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
reply: This page does not know this mistake, so it names no cause.
late: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
cause: Line 18 is a copy, and it has 0 pieces. Two reasons fit, and the later one of the list has won.
late: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN back < out THEN 'back before out' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
cause: H321 has 0 pieces, and it comes back too early. Two reasons fit, and the later one of the list has won.
late: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR pieces = '' THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
cause: H323 has 0 pieces. That is a whole number, but it is below 1, and line 17 got no reason.
late: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR pieces = '0' THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
cause: H326 has nothing in pieces, and nothing is no number. It got no reason.
late: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
cause: H327 has 2.5 pieces, and that is no whole number.
late: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
cause: H322 stands there six times, and no two of these lines are equal. Lines that differ are no copies.
late: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back <= out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
cause: Line 15 goes out and comes back on one day. That is allowed, and it was refused.
late: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN EXISTS (SELECT 1 FROM fixed x WHERE x.line < f.line AND x.ref = f.ref AND x.band = f.band AND x.out = f.out AND x.back = f.back AND x.pieces = f.pieces AND x.fee = f.fee) THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed f; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
cause: Line 21 is a copy of line 20, and it was not found. Both have no day back, and NULL = NULL is not a yes.
late: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces IN ('', '0', 'two', '2.5') THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
cause: H328 has something in pieces that is no whole number, and it got no reason. A test for the faults that you have met misses the next one.
late: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN line = 1 + LAG(line) OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
cause: Line 28 is an exact copy of line 2, the hire H301, and it was not found. A copy may stand far below its first line.
late: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) = 2 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
cause: Line 30 is the third of three equal lines, so it is a copy like line 18. It was not found.
late: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces NOT GLOB '[1-9]' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
cause: This page does not know this mistake, so it names no cause.
run:
  INSERT INTO raw_desk_may VALUES
    (14, 'H321', '0012', '28/05/2026',
     '27/05/2026', '0', '20.00'),
    (15, 'H322', '0058', '28/05/2026',
     '28/05/2026', '1', '20.00'),
    (16, 'H322', '0058', '28/05/2026',
     '28/05/2026', '3', '20.00'),
    (17, 'H323', '0007', '29/05/2026',
     '30/05/2026', '0', '20.00'),
    (18, 'H323', '0007', '29/05/2026',
     '30/05/2026', '0', '20.00'),
    (19, 'H324', '0031', '02/06/2026',
     '30/05/2026', '2', '20.00'),
    (20, 'H325', '0044', '30/05/2026',
     '', '10', '20.00'),
    (21, 'H325', '0044', '30/05/2026',
     '', '10', '20.00'),
    (22, 'H326', '0103', '30/05/2026',
     '01/06/2026', '', '20.00'),
    (23, 'H327', '0103', '30/05/2026',
     '01/06/2026', '2.5', '20.00'),
    (24, 'H322', '0058', '28/05/2026',
     '28/05/2026', '1', '25.00'),
    (25, 'H322', '0058', '28/05/2026',
     '29/05/2026', '1', '20.00'),
    (26, 'H322', '0058', '27/05/2026',
     '28/05/2026', '1', '20.00'),
    (27, 'H322', '0044', '28/05/2026',
     '28/05/2026', '1', '20.00'),
    (28, 'H301', '0007', '04/05/2026',
     '07/05/2026', '3', '54.00'),
    (29, 'H328', '0103', '30/05/2026',
     '01/06/2026', '3x', '20.00'),
    (30, 'H323', '0007', '29/05/2026',
     '30/05/2026', '0', '20.00');
  SELECT line, ref, reason
  FROM verdicts
  WHERE line > 13
    AND reason IS NOT NULL
  ORDER BY line;
gives:
  14 | H321 | no real pieces
  17 | H323 | no real pieces
  18 | H323 | exact copy
  19 | H324 | back before out
  21 | H325 | exact copy
  22 | H326 | no real pieces
  23 | H327 | no real pieces
  28 | H301 | exact copy
  29 | H328 | no real pieces
  30 | H323 | exact copy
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
task: Finish the view `trips_may`. An O behind the H becomes a 0, and an empty ref becomes NULL. The day is the one on our clock, and in May that is two hours ahead of UTC.
code:
  CREATE VIEW trips_may AS
  SELECT scan,
    ref,
    date(left_at, '+1 hour')
      AS day,
    CAST(pieces AS INTEGER)
      AS pieces
  FROM raw_store_may;
  SELECT scan, ref, day, pieces
  FROM trips_may
  WHERE scan IN
    ('602', '603', '608');
key:
  CREATE VIEW trips_may AS
  SELECT scan,
    CASE WHEN ref <> '' THEN
      substr(ref, 1, 1) || replace(
        substr(ref, 2), 'O', '0')
    END AS ref,
    date(left_at, '+2 hours')
      AS day,
    CAST(pieces AS INTEGER)
      AS pieces
  FROM raw_store_may;
  SELECT scan, ref, day, pieces
  FROM trips_may
  WHERE scan IN
    ('602', '603', '608');
accept: CREATE VIEW trips_may AS SELECT scan, NULLIF(replace(ref, 'O', '0'), '') AS ref, date(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
accept: CREATE VIEW trips_may AS SELECT scan, CASE WHEN length(ref) > 0 THEN substr(ref, 1, 1) || replace( substr(ref, 2), 'O', '0') END AS ref, date(left_at, '+120 minutes') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
reject: CREATE VIEW trips_may AS SELECT scan, CASE WHEN ref <> '' THEN substr(ref, 1, 1) || substr(ref, 2) END AS ref, date(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
reply: A letter O still stands in a ref. Behind the H there are only digits.
reject: CREATE VIEW trips_may AS SELECT scan, CASE WHEN ref <> '' THEN substr(ref, 1, 1) || replace( substr(ref, 2), 'O', '0') END AS ref, date(left_at, '+1 hour') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
reply: A scan from late in the evening still has its day in UTC. In May, 22:00 there is midnight here, so from then on it is the next day.
reject: CREATE VIEW trips_may AS SELECT scan, replace(ref, 'O', '0') AS ref, date(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
reply: An empty text still stands in place of a ref. It looks like nothing, but it is no NULL.
reject: CREATE VIEW trips_may AS SELECT scan, CASE WHEN ref <> '' THEN substr(ref, 1, 1) || replace( substr(ref, 2), 'O', '') END AS ref, date(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
reply: This page does not know this mistake, so it names no cause.
reject: CREATE VIEW trips_may AS SELECT scan, CASE WHEN ref <> '' THEN substr(ref, 1, 1) || replace( substr(ref, 2), 'O', '0') END AS ref, datetime(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
reply: This page does not know this mistake, so it names no cause.
late: CREATE VIEW trips_may AS SELECT scan, CASE WHEN ref <> '' THEN substr(ref, 1, 1) || replace( substr(ref, 2), 'O', '0') END AS ref, date(left_at, '+3 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
cause: Scan 614 left one minute before our midnight, and it got the next day. The clock was moved too far.
late: CREATE VIEW trips_may AS SELECT scan, CASE WHEN ref <> '' THEN substr(ref, 1, 1) || replace( substr(ref, 2), 'O', '0') ELSE 'NULL' END AS ref, date(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
cause: This page does not know this mistake, so it names no cause.
run:
  INSERT INTO raw_store_may VALUES
    (14, '613', 'H3OO',
     '2026-05-31T22:00Z', '2'),
    (15, '614', 'H312',
     '2026-05-29T21:59Z', '1'),
    (16, '615', '',
     '2026-05-29T09:00Z', '4');
  SELECT scan,
    COALESCE(ref, 'no ref'), day
  FROM trips_may
  WHERE scan IN ('613', '614', '615')
  ORDER BY scan;
gives:
  613 | H300 | 2026-06-01
  614 | H312 | 2026-05-29
  615 | no ref | 2026-05-29
expect:
  602 | H302 | 2026-05-05 | 2
  603 | H303 | 2026-05-06 | 1
  608 | NULL | 2026-05-18 | 5
```
# may.tables
```sql body id=may-seven
SELECT line, ref, band, back,
  pieces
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
```sql body id=may-who-points
CREATE TABLE halls (
  id TEXT PRIMARY KEY);
CREATE TABLE concerts (
  day TEXT,
  hall TEXT REFERENCES halls(id));
SELECT "table", "from"
FROM pragma_foreign_key_list(
  'concerts');
```
```output
table | from
------+-----
halls | hall
```
```cell sql id=may-tables
task: Give `may_hires` its rules, and link its `band` to `cards`. Change only the table. The end shows how many hires got in, which lines did not, and your link.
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
    (99, 'H398', '0007',
     '2026-05-32', NULL, '1', 1000);
  INSERT OR IGNORE INTO may_hires
  SELECT ref, band, out, back,
    pieces, cents
  FROM may_staged;
  SELECT COUNT(*) FROM may_hires;
  SELECT line, ref FROM may_staged s
  WHERE NOT EXISTS (
    SELECT 1 FROM may_hires h
    WHERE h.ref = s.ref);
  SELECT "table", "from"
  FROM pragma_foreign_key_list(
    'may_hires');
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
      CHECK (
        typeof(pieces) = 'integer')
      CHECK (pieces > 0),
    cents INTEGER,
    CHECK (back >= out));
  INSERT INTO may_staged VALUES
    (99, 'H398', '0007',
     '2026-05-32', NULL, '1', 1000);
  INSERT OR IGNORE INTO may_hires
  SELECT ref, band, out, back,
    pieces, cents
  FROM may_staged;
  SELECT COUNT(*) FROM may_hires;
  SELECT line, ref FROM may_staged s
  WHERE NOT EXISTS (
    SELECT 1 FROM may_hires h
    WHERE h.ref = s.ref);
  SELECT "table", "from"
  FROM pragma_foreign_key_list(
    'may_hires');
accept: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL UNIQUE, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK (typeof(pieces) = 'integer' AND pieces BETWEEN 1 AND 500), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
accept: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL, out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (NOT back < out), FOREIGN KEY (band) REFERENCES cards (id)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT NOT NULL CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reply: H311 is still out, and that is allowed. Your table refused it, because its day back is missing.
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER NOT NULL, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reply: H305 was refused. Its fee is not known yet, and that is allowed.
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reply: H305 got in twice. Nothing says yet that a ref may stand there only once.
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reply: H306 got in, and it comes back before it goes out.
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reply: Pieces that are no whole number got in. In SQLite, INTEGER is only a wish, and a word counts as more than 0.
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) = out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reply: Line 99 goes out on the 32nd of May, and it got in. No rule said a clear no. Mind that a CHECK that answers NULL refuses nobody.
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL, out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reply: The output shows no link from band to cards.
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)) STRICT; INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reply: STRICT stops the whole INSERT at the word two. The task wants the bad line skipped, and the others in.
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(name), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reply: The link points at a column that is no key. Which column of cards is one?
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY REFERENCES cards(id), band TEXT NOT NULL, out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reply: All bands of May have a card. So the link starts at another column, or it points at another table.
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 1), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reply: This page does not know this mistake, so it names no cause.
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out AND out < '2026-05-31')); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reply: This page does not know this mistake, so it names no cause.
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hire (ref TEXT); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reply: This page does not know this mistake, so it names no cause.
late: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
cause: A hire without a ref got in. In SQLite, a key of texts may be missing, unless you forbid it.
late: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
cause: H333 got in without a band. A link may be empty, unless you forbid it.
late: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
cause: H334 got in without a day out. A CHECK that answers NULL refuses nobody.
late: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) = back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
cause: H335 comes back on the 32nd of June, and it got in. No rule said a clear no. Mind that a CHECK that answers NULL refuses nobody.
late: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (back IS NULL OR date(back) IS NOT NULL), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
cause: The 31st of June got in, and June has 30 days. For SQLite that day is 1 July, and the rule has to notice the difference.
late: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS NOT NULL), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
cause: The 31st of June got in, and June has 30 days. For SQLite that day is 1 July, and the rule has to notice the difference.
late: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer'), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
cause: H336 got in with 0 pieces.
late: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER CHECK (pieces = CAST(pieces AS INTEGER)) CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
cause: H337 got in without its pieces. A CHECK that answers NULL refuses nobody.
late: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back > out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
cause: H331 goes out and comes back on one day. That is allowed, and your table refused it.
late: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces BETWEEN 1 AND 6), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
cause: H342 breaks no sentence of the list, and your table refused it. It went out in April, has 12 pieces and costs 2,500.00.
run:
  INSERT OR IGNORE INTO may_hires
    (ref, band, out, back,
     pieces, cents)
  VALUES
    ('H331', '0007', '2026-05-28',
     '2026-05-28', 2, 900),
    ('H332', '0012', '2026-06-02',
     NULL, 1, NULL),
    ('H332', '0058', '2026-06-03',
     NULL, 1, 900),
    (NULL, '0012', '2026-05-28',
     NULL, 2, 900),
    ('H333', NULL, '2026-05-28',
     NULL, 2, 900),
    ('H334', '0012', NULL,
     NULL, 2, 900),
    ('H335', '0012', '2026-05-28',
     '2026-06-32', 2, 900),
    ('H339', '0012', '2026-05-28',
     '2026-06-31', 2, 900),
    ('H340', '0012', '2026-06-31',
     NULL, 2, 900),
    ('H336', '0012', '2026-05-28',
     NULL, 0, 900),
    ('H337', '0012', '2026-05-28',
     NULL, NULL, 900),
    ('H338', '0012', '2026-05-28',
     NULL, 2.5, 900),
    ('H342', '0007', '2026-04-28',
     '2026-05-28', 12, 250000);
  SELECT COALESCE(ref, 'no ref')
  FROM may_hires
  WHERE ref IS NULL OR ref > 'H330'
  ORDER BY ref;
gives:
  H331
  H332
  H342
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
```sql body id=may-big-hires
SELECT c.id, h.ref
FROM cards c
LEFT JOIN desk_may h
  ON h.band = c.id
  AND h.pieces > 3;
```
```output
id   | ref
-----+-----
0007 | H307
0012 | H305
0031 | H304
0044 | NULL
0058 | NULL
0103 | NULL
```
```cell sql id=may-no-ref
task: Find the hire for each trip without a ref: the same pieces, at most one day apart, and no trip of its own. Show scan and ref, with NULL where no hire fits.
code:
  INSERT INTO desk_may VALUES
    ('H312', '0012', '2026-05-10',
     NULL, 3, 5400),
    ('H313', '0058', '2026-05-27',
     NULL, 3, 5400),
    ('H314', '0007', '2026-05-28',
     NULL, 2, 3600),
    ('H315', '0031', '2026-05-26',
     NULL, 4, 7200),
    ('H316', '0044', '2026-05-21',
     NULL, 7, 900);
  INSERT INTO store_may VALUES
    (613, 'H313', '2026-05-27', 3),
    (614, NULL, '2026-05-29', 2),
    (615, NULL, '2026-05-20', 7);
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
     NULL, 3, 5400),
    ('H314', '0007', '2026-05-28',
     NULL, 2, 3600),
    ('H315', '0031', '2026-05-26',
     NULL, 4, 7200),
    ('H316', '0044', '2026-05-21',
     NULL, 7, 900);
  INSERT INTO store_may VALUES
    (613, 'H313', '2026-05-27', 3),
    (614, NULL, '2026-05-29', 2),
    (615, NULL, '2026-05-20', 7);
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
accept: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, (SELECT d.ref FROM desk_may d WHERE d.pieces = s.pieces AND julianday(d.out) - julianday(s.day) BETWEEN -1 AND 1 AND d.ref NOT IN (SELECT ref FROM store_may WHERE ref IS NOT NULL)) FROM store_may s WHERE s.ref IS NULL;
accept: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 AND d.ref NOT IN (SELECT ref FROM store_may WHERE ref IS NOT NULL) WHERE s.ref IS NULL;
reject: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 AND d.ref NOT IN (SELECT ref FROM store_may) WHERE s.ref IS NULL;
reply: No scan has found a hire. One of your conditions says yes to nobody. Could a NULL stand in it?
reject: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
reply: Scan 611 has dropped out. No hire fits it, and that is an answer too.
reject: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
reply: H312 went out 17 days before scan 611, and only one day is allowed. A day too early counts like a day too late.
reject: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL;
reply: H313 fits by day and pieces, but it has a trip of its own, scan 613.
reject: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces >= s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
reply: H315 is only a day away from scan 611, but it has 4 pieces, not 3.
reject: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) < 1 AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
reply: H314 is one day away from scan 614, and one day is still allowed.
reject: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND julianday(s.day) - julianday(d.out) BETWEEN 0 AND 1 AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
reply: H316 is one day after scan 615. That is allowed, as one day before is.
reject: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 2 AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
reply: H310 goes out two days after scan 614. The limit is one day.
reject: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces < s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
reply: This page does not know this mistake, so it names no cause.
reject: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT d.ref, s.scan FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
reply: This page does not know this mistake, so it names no cause.
reject: SELECT 608, 'H307' UNION ALL SELECT 611, NULL UNION ALL SELECT 614, 'H314' UNION ALL SELECT 615, 'H316';
reply: The rows are right. This page looks for a query that reads the trips with FROM store_may.
needs: The rows are right. This page looks for a query that reads the trips with FROM store_may.
  FROM store_may
expect:
  608 | H307
  611 | NULL
  614 | H314
  615 | H316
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
```sql body id=may-first-yes
SELECT ref, pieces, CASE
    WHEN cents IS NULL
      THEN 'fee not known'
    WHEN pieces > 3
      THEN 'many pieces'
    ELSE 'fine'
  END AS says
FROM desk_may
WHERE ref IN
  ('H303', 'H305', 'H307');
```
```output
ref  | pieces | says
-----+--------+--------------
H303 | 1      | fine
H305 | 4      | fee not known
H307 | 5      | many pieces
```
```cell sql id=may-explain
task: Add five reasons to the `CASE`, in this order. `put aside`: no day out. `look next month`: no trip, and out after 30 May. `never left`: no trip. `pieces differ`. `day differs`: more than one day apart, early or late.
code:
  CREATE VIEW explained_may AS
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
    FROM aside_may)
  SELECT
    COALESCE(b.ref, t.ref) AS ref,
    b.ref IS NOT NULL AS hires,
    COALESCE(t.n, 0) AS trips,
    CASE
      WHEN t.ref GLOB 'scan *'
        THEN 'no ref'
      WHEN b.ref IS NULL
        THEN 'never booked'
      ELSE 'match'
    END AS reason
  FROM booked b
  FULL JOIN trips t
    ON t.ref = b.ref;
  SELECT reason,
    SUM(hires), SUM(trips)
  FROM explained_may
  GROUP BY reason;
key:
  CREATE VIEW explained_may AS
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
    FROM aside_may)
  SELECT
    COALESCE(b.ref, t.ref) AS ref,
    b.ref IS NOT NULL AS hires,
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
  FULL JOIN trips t
    ON t.ref = b.ref;
  SELECT reason,
    SUM(hires), SUM(trips)
  FROM explained_may
  GROUP BY reason;
accept: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out >= '2026-05-31' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) >= 2 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
accept: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL THEN '' || CASE WHEN b.out > '2026-05-30' THEN 'look next month' ELSE 'never left' END || '' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
reject: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
reply: H306 has no day out and no pieces, so every comparison gave NULL. Then ELSE called it a match.
reject: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.out IS NULL THEN 'put aside' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
reply: H308 was called never left. It has no trip because its booking could not be read, and that is the deeper reason.
reject: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
reply: H311 goes out on 31 May too, but its trip is here, scan 612. Only a hire without a trip has to wait.
reject: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL THEN 'never left' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
reply: H310 was called never left. It goes out on the last day of May, so its trip may stand in June's file.
reject: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
reply: This page does not know this mistake, so it names no cause.
reject: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
reply: This page does not know this mistake, so it names no cause.
reject: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
reply: This page does not know this mistake, so it names no cause.
reject: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b LEFT JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
reply: This page does not know this mistake, so it names no cause.
late: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out >= '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
cause: H341 goes out on 30 May. Even one day late, its trip would stand in this file. So its reason is never left.
late: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) >= 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
cause: H342 left one day late, and one day is allowed.
late: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' WHEN b.pieces <> t.pieces THEN 'pieces differ' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
cause: H343 has two faults: other pieces and another day. The later reason of the list has won.
late: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 2 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
cause: H344 left two days early. That is more than one day, and early counts like late.
late: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces < t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
cause: H345 has fewer pieces on the trip than in the booking, and it was called a match. Too few differs as much as too many.
late: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.ref IN ('H306', 'H308') THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
cause: H346 waits in aside_may, like H306 and H308, and it was not put aside. What those rows have in common is that they have no day out.
run:
  INSERT INTO desk_may VALUES
    ('H341', '0012', '2026-05-30',
     NULL, 1, 900),
    ('H342', '0058', '2026-05-10',
     NULL, 2, 900),
    ('H343', '0007', '2026-05-12',
     NULL, 2, 900),
    ('H344', '0031', '2026-05-17',
     NULL, 1, 900),
    ('H345', '0012', '2026-05-20',
     NULL, 4, 900);
  INSERT INTO aside_may VALUES
    ('H346', 'no such day', 900);
  INSERT INTO store_may VALUES
    (641, 'H342', '2026-05-11', 2),
    (642, 'H343', '2026-05-20', 3),
    (643, 'H344', '2026-05-15', 1),
    (644, 'H345', '2026-05-20', 3);
  SELECT ref, reason
  FROM explained_may
  WHERE ref IN
      ('H305', 'H308', 'H309')
    OR ref BETWEEN 'H341' AND 'H346'
  ORDER BY ref;
gives:
  H305 | day differs
  H308 | put aside
  H309 | pieces differ
  H341 | never left
  H342 | match
  H343 | pieces differ
  H344 | day differs
  H345 | pieces differ
  H346 | put aside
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
print(matched - right,
      'matched wrongly')
print(real - right, 'missed')
```
```output
2 matched wrongly
4 missed
```
```cell python id=may-report
task: Finish `report`. It gets three counts: matched rightly, matched at all, and really with a trip. It prints precision and recall, rounded to 2 digits, each with its range.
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

  def report(right, matched, real):
      print('precision', right / 40)
      print('recall', right / 40)

  report(30, 32, 34)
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

  def report(right, matched, real):
      share = right / matched
      print('precision',
            round(share, 2),
            wilson(right, matched))
      share = right / real
      print('recall',
            round(share, 2),
            wilson(right, real))

  report(30, 32, 34)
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

  def report(right, matched, real):
      share = right / matched
      print('precision',
            f'{share:.2f}',
            wilson(right, matched))
      share = right / real
      print('recall',
            f'{share:.2f}',
            wilson(right, real))

  report(30, 32, 34)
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

  def report(right, matched, real):
      for name, n in [('precision', matched), ('recall', real)]:
          print(name, round(right / n, 2), wilson(right, n))

  report(30, 32, 34)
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

  def report(right, matched, real):
      share = right / real
      print('precision',
            round(share, 2),
            wilson(right, real))
      share = right / matched
      print('recall',
            round(share, 2),
            wilson(right, matched))

  report(30, 32, 34)
reply: Precision and recall have changed places.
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

  def report(right, matched, real):
      print('precision', right / 40)
      print('recall', right / 40)

  report(30, 32, 34)
reply: This share is 30 of all 40 hires. Neither of the two questions asks about all 40.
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

  def report(right, matched, real):
      share = right / matched
      print('precision', share,
            wilson(right, matched))
      share = right / real
      print('recall', share,
            wilson(right, real))

  report(30, 32, 34)
reply: The share is right, and it is not rounded to 2 digits.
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

  def report(right, matched, real):
      share = right / matched
      print('precision',
            round(share, 2))
      share = right / real
      print('recall',
            round(share, 2))

  report(30, 32, 34)
reply: The share is right, and its range is missing.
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

  def report(right, matched, real):
      share = right / matched
      print('precision',
            round(share, 2),
            wilson(right, 40))
      share = right / real
      print('recall',
            round(share, 2),
            wilson(right, 40))

  report(30, 32, 34)
reply: The share is right. Its range was worked out with all 40 hires.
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

  def report(right, matched, real):
      share = right / matched
      print('precision',
            round(share, 2),
            wilson(right, matched))
      share = right / real
      print('recall',
            round(share, 2),
            wilson(real, 40))

  report(30, 32, 34)
reply: This page does not know this mistake, so it names no cause.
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

  def report(right, matched, real):
      share = right / matched
      print('precision',
            round(share, 2),
            wilson(right, matched))
      share = right / real
      print('recall',
            round(share, 3),
            wilson(right, real))

  report(30, 32, 34)
reply: This page does not know this mistake, so it names no cause.
late:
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

  def report(right, matched, real):
      share = right / matched
      print('precision', 0.94, (0.8, 0.98))
      share = right / real
      print('recall', 0.88, (0.73, 0.95))

  report(30, 32, 34)
cause: An old number came out again, although report got new ones. Something in it does not use what it is given.
late:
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

  def report(right, matched, real):
      share = matched / real
      print('precision',
            round(share, 2),
            wilson(right, matched))
      share = right / real
      print('recall',
            round(share, 2),
            wilson(right, real))

  report(30, 32, 34)
cause: This page does not know this mistake, so it names no cause.
run: report(7, 9, 16)
gives:
  precision 0.78 (0.45, 0.94)
  recall 0.44 (0.23, 0.67)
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
        day = day.date()
        return day.isoformat()
    except ValueError:
        return None

for text in ['31/05/2026',
             '32/05/2026', '']:
    print(day_of(text))
```
```output
2026-05-31
None
None
```
```python free id=may-in-one-go
import csv, re, sqlite3
from datetime import datetime
from datetime import timedelta

DESK = 'desk_may.csv'
STORE = 'store_may.csv'
HOURS = 2

# --- read a file, or stop ---
def read(name, wanted):
    found, size = [], len(wanted)
    with open(name, newline='',
              encoding='utf-8-sig'
              ) as f:
        rows = csv.reader(f)
        header = next(rows)
        if header != wanted:
            raise ValueError(
              f'{name}: {header}')
        for r in rows:
            n = rows.line_num
            if len(r) != size:
                raise ValueError(
                  f'{name}: {n}')
            pairs = zip(wanted, r)
            found.append(
              (n, dict(pairs)))
    return found

# --- repair a value, or None ---
fits = re.fullmatch

def ref_of(text):
    ref = text.strip().upper()
    tail = ref[1:]
    tail = tail.replace('O', '0')
    ref = ref[:1] + tail
    if fits('H[0-9]{3}', ref):
        return ref

def band_of(text):
    if fits('[0-9]{2}', text):
        return '00' + text
    if fits('[0-9]{4}', text):
        return text

def day_of(text):
    try:
        day = datetime.strptime(
          text, '%d/%m/%Y')
        day = day.date()
        return day.isoformat()
    except ValueError:
        return None

def cents_of(text):
    text = text.replace(',', '')
    if fits('[0-9]+[.][0-9]{2}',
            text):
        return int(
          text.replace('.', ''))

# --- judge one booking ---
cards = read('cards.csv',
  ['id', 'name', 'phone',
   'changed'])
bands = [band_of(r['id'])
         for _, r in cards]
refs = []

def why_not(r):
    ref = ref_of(r['ref'])
    band = band_of(r['band'])
    out = day_of(r['out'])
    back = day_of(r['back'])
    pieces = r['pieces']
    if ref is None:
        return 'no real ref'
    if ref in refs:
        return 'ref twice'
    if band not in bands:
        return 'no such band'
    if out is None:
        return 'no such day'
    if r['back'] and back is None:
        return 'no such day'
    if not fits('[1-9][0-9]*',
                pieces):
        return 'no real pieces'
    if back and back < out:
        return 'back before out'

# --- both files ---
desk = read(DESK,
  ['ref', 'band', 'out', 'back',
   'pieces', 'fee'])
store = read(STORE,
  ['scan', 'ref', 'left_at',
   'pieces'])

# --- three tables with rules ---
# ':memory:' keeps nothing. To
# keep May, write 'may.db' here.
# Give June a file of its own.
db = sqlite3.connect(':memory:')
# From BEGIN on, nothing is saved
# before the commit at the end.
db.execute('BEGIN')
# A second run starts afresh.
for t in ['hires', 'put_aside',
          'trips']:
    db.execute('DROP TABLE '
               f'IF EXISTS {t}')
db.execute('''
  CREATE TABLE hires (
  ref TEXT NOT NULL PRIMARY KEY,
  band TEXT NOT NULL,
  out TEXT NOT NULL,
  back TEXT,
  pieces INTEGER NOT NULL
    CHECK (pieces > 0),
  cents INTEGER,
  CHECK (back >= out))''')
db.execute('''
  CREATE TABLE put_aside (
  line INTEGER, ref TEXT,
  reason TEXT, text TEXT)''')
db.execute('''
  CREATE TABLE trips (
  scan INTEGER PRIMARY KEY,
  ref TEXT,
  day TEXT NOT NULL,
  pieces INTEGER NOT NULL)''')

# --- the Desk ---
seen = []
for line, r in desk:
    if r in seen:
        continue
    seen.append(r)
    ref = ref_of(r['ref'])
    reason = why_not(r)
    if reason:
        db.execute(
          '''INSERT INTO put_aside
          VALUES (?, ?, ?, ?)''',
          (line, ref, reason,
           ';'.join(r.values())))
    else:
        refs.append(ref)
        db.execute(
          '''INSERT INTO hires
            VALUES
            (?, ?, ?, ?, ?, ?)''',
          (ref,
           band_of(r['band']),
           day_of(r['out']),
           day_of(r['back']),
           int(r['pieces']),
           cents_of(r['fee'])))

# --- the Store ---
for line, r in store:
    left = datetime.strptime(
      r['left_at'],
      '%Y-%m-%dT%H:%MZ')
    left += timedelta(hours=HOURS)
    ref = ref_of(r['ref'])
    # No ref is one thing. A ref
    # that nobody can read is
    # another.
    raw = r['ref'].strip()
    if raw and not ref:
        print('odd ref: scan',
              r['scan'], raw)
    db.execute(
      '''INSERT INTO trips
         VALUES (?, ?, ?, ?)''',
      (int(r['scan']), ref,
       left.date().isoformat(),
       int(r['pieces'])))

# --- does it add up? ---
def one(sql):
    return db.execute(
      sql).fetchone()[0]

clean = one(
  'SELECT COUNT(*) FROM hires')
aside = one(
  '''SELECT COUNT(*)
     FROM put_aside''')
copies = len(desk) - len(seen)
total = clean + aside + copies
if total != len(desk):
    raise ValueError(
      'a booking is lost')
# All is there, so save it.
db.commit()

print(len(desk), 'lines:',
      clean, 'clean,',
      aside, 'put aside,',
      copies, 'copy')
for row in db.execute(
    'SELECT * FROM put_aside'):
    print(row)
for row in db.execute(
    '''SELECT ref FROM hires
       WHERE cents IS NULL'''):
    print('fee not known:',
          row[0])
print(len(store), 'trips')
for row in db.execute(
    '''SELECT scan FROM trips
       WHERE ref IS NULL'''):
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
