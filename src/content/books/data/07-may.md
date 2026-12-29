## Open both files {#may.load}

This is a project of your own. It brings nothing new, and it uses everything: read chapters 1 to 6 first. No Python? Read Winnie's note, then go on with <<sec:data:may.clean>>.

Winnie Wimpernel hires out musical instruments. She books in a system called the Desk. Her father Cuthbert has the Store, a scanner that beeps when a case leaves. Under your door you find this:

```text
May is over, and our two systems
do not agree. Who is right? I need
it by Friday.

What you get:  desk_may.csv
               store_may.csv
What I need:   clean tables,
               one reason for each
               hire and each trip,
               and a report that
               my father can read.

I am on the phone.          Winnie
```

Seven steps, and on the last page you hand over. The checks look at what your program gives, not at how you wrote it. Stuck? Open one hint at a time. The data of each step is ready, even if the step before did not work out.

First look, as in <<sec:data:load.raw>>:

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

Then count. The page also tries your `look` on a small file of its own, with two records. The first holds a note that runs over three lines.

```widget cell id=may-open
lang: python
title: Look at both files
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
expect:
  desk_may.csv True 12
  store_may.csv True 12
check: The file of the Desk
  row: desk_may.csv True 12
  known: The number is one too high. Something was counted that is no record: the line with the names at the top, or the empty piece after the last line end.
    shows: desk_may.csv * 13
    from:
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
check: The file of the Store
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
  row: store_may.csv True 12
  known: The Store's header looks right, and is not. A hidden mark still stands in front of its first name.
    shows: hidden sign in front
    from:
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
  known: The Store's header looks right, and is not. Behind its last name still stands a hidden sign: this file ends each line with two signs, and only one was taken away.
    shows: hidden sign behind
    from:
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
  known: The number is one too high. Something was counted that is no record: the line with the names at the top, or the empty piece after the last line end.
    shows: store_may.csv * 13
    from:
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
  ask: What may stand in front of the first name, or behind the last one, where nobody sees it?
  see: load.encoding
check: The small file: a long note, and names in another order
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
  known: The lines were counted. The note of H301 runs over three lines, and H301 is still one record.
    shows: note.csv True 4
    from:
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
  known: The number is one too high. Something was counted that is no record: the line with the names at the top, or the empty piece after the last line end.
    shows: note.csv * 3
    from:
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
  known: This header has the right names in another order, and it got a True.
    shows: note.csv True *
    lacks: note.csv False *
    from:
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
  ask: The file has five lines. How many records are that, and why?
  see: load.records
  example: load.records/comma-inside
ask: What is the first line of the file: a record?
idea: Read records, not lines. Take the header off, then count the rest.
see: load.count
example: load.header/by-name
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
            len(records) - 1)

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
            len(header))

  look('desk_may.csv',
       ['ref', 'band', 'out',
        'back', 'pieces', 'fee'])
  look('store_may.csv',
       ['scan', 'ref', 'left_at',
        'pieces'])
```

You can now say that both files arrived, and how many records they hold.

```checkpoint
choose: The header is right, and 12 records came. What do you still not know?
  (x) Whether the values are right | Yes. A count says how many, and no more.
  ( ) Which columns there are | The header told you.
choose: With `utf-8`, the Store's header looked right, and `look` said False. Why?
  ( ) The names are in another order | Read them again: they are not.
  (x) A hidden mark stands in front | Yes. The eye misses it, the comparison does not.
```

## Judge each line {#may.clean}

`raw_desk_may` holds Winnie's bookings of May, one row for each line of the file, all as text. `ref` names the hire, `out` and `back` are its days, and `pieces` says how many things went out. Five lines deserve a look:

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

Two of them are fine. Which two?

Give every line a verdict, as in <<sec:data:checks.aside>>. This time, make it a <<sec:data:checks.report|view>>. The Desk writes <<sec:data:clean.dates|the day first>>. A hire that is still out is no fault. Out and back on the same day is none either.

The page then sends 17 late lines through your view:

- H321 has 0 pieces, and it comes back a day too early.
- H322 stands there six times, each time with one thing changed. The first comes back the same day.
- H323 has 0 pieces, and the whole line stands there three times.
- H324 goes out on 02/06/2026 and is back on 30/05/2026.
- H325 has 10 pieces and is still out, and the whole line stands there twice.
- H326 has nothing in `pieces`, H327 has 2.5, and H328 has a typing mistake of its own.
- H301 comes once more, far below its first line.

```widget cell id=may-judge
lang: sql
title: A verdict for each line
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
expect:
  H305 | exact copy
  H306 | back before out
  H308 | no real pieces
check: The copy of H305 is found
  row: H305 | exact copy
  known: H305 stands there twice, and neither line has a reason yet.
    shows: H308 | no real pieces
    lacks: H305 | *
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
check: H306 and H308 have their reasons
  row: H306 | back before out
  row: H308 | no real pieces
  known: H306 comes back a day before it goes out, and it has no reason yet.
    shows: H308 | no real pieces
    lacks: H306 | *
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  known: H308 has the word two for its pieces, and it has no reason yet.
    shows: H306 | back before out
    lacks: H308 | *
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '[0-9]*[^0-9]*' OR pieces IN ('', '0') THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  ask: What is wrong with H306, and what with H308?
  idea: For the one, compare two days. For the other, ask whether a text is all digits.
  see: clean.numbers
  example: clean.numbers/only-digits
check: Three lines are refused, and no more
  rows: 3
  known: H301 comes back three days after it goes out, and it was refused. Are both days written in the same way, the year first?
    shows: H301 | back before out
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN back END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  known: H310 comes back in June, and that is after May. The two days were not compared as year, month, day.
    shows: H310 | back before out
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, out, back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  known: H311 is still out, and that is no fault. Mind its empty day back: as a text, it stands before every day.
    shows: H311 | back before out
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  ask: What stands in back when a hire is still out, or comes home in June?
  see: clean.dates
  example: clean.ids/four-digits
check: The late lines have their reasons too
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
  known: Line 17 is the first of its equal lines, so it is the hire itself. Only the later ones are copies.
    shows: 17 | H323 | exact copy
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN COUNT(*) OVER (PARTITION BY ref, band, out, back, pieces, fee) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  known: Line 18 is a copy, and it has 0 pieces. Two reasons fit, and the later one of the list has won.
    shows: 18 | H323 | no real pieces
    shows: 21 | H325 | exact copy
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  known: H321 has 0 pieces, and it comes back too early. Two reasons fit, and the later one of the list has won.
    shows: 14 | H321 | back before out
    shows: 17 | H323 | no real pieces
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN back < out THEN 'back before out' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  known: H323 has 0 pieces. That is a whole number, but it is below 1, and line 17 got no reason.
    shows: 18 | H323 | exact copy
    lacks: 17 | *
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR pieces = '' THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  known: H326 has nothing in pieces, and nothing is no number. It got no reason.
    shows: 17 | H323 | no real pieces
    lacks: 22 | *
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR pieces = '0' THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  known: H327 has 2.5 pieces, and that is no whole number.
    shows: 22 | H326 | no real pieces
    lacks: 23 | *
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  known: H322 stands there six times, and no two of these lines are equal. Lines that differ are no copies.
    shows: * | H322 | exact copy
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  known: Line 15 goes out and comes back on one day. That is allowed, and it was refused.
    shows: 15 | H322 | back before out
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back <= out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  known: Line 21 is a copy of line 20, and it was not found. Both have no day back, and NULL = NULL is not a yes.
    shows: 18 | H323 | exact copy
    lacks: 21 | *
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN EXISTS (SELECT 1 FROM fixed x WHERE x.line < f.line AND x.ref = f.ref AND x.band = f.band AND x.out = f.out AND x.back = f.back AND x.pieces = f.pieces AND x.fee = f.fee) THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed f; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  known: H328 has something in pieces that is no whole number, and it got no reason. A test for the faults that you have met misses the next one.
    shows: 23 | H327 | no real pieces
    lacks: 29 | *
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces IN ('', '0', 'two', '2.5') THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  known: Line 28 is an exact copy of line 2, the hire H301, and it was not found. A copy may stand far below its first line.
    shows: 21 | H325 | exact copy
    lacks: 28 | *
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN line = 1 + LAG(line) OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  known: Line 30 is the third of three equal lines, so it is a copy like line 18. It was not found.
    shows: 18 | H323 | exact copy
    shows: 28 | H301 | exact copy
    lacks: 30 | H323 | exact copy
    from: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) = 2 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
  ask: Which late line surprises you, and what stands in it?
  idea: Ask what a whole number looks like, not which wrong words you have met. And look for a first line anywhere above, not only next door.
  see: clean.numbers
  example: clean.numbers/only-digits
ask: Which of two equal lines is the copy, and how do you find it?
idea: Number the equal lines from the top. Make both days comparable, and leave a missing one empty.
see: checks.aside
example: clean.doubles/same-twice
accept: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN EXISTS (SELECT 1 FROM fixed x WHERE x.line < f.line AND x.ref = f.ref AND x.band = f.band AND x.out = f.out AND x.back IS f.back AND x.pieces = f.pieces AND x.fee = f.fee) THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed f; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
accept: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN line > MIN(line) OVER (PARTITION BY ref, band, out, back, pieces, fee) THEN 'exact copy' WHEN pieces = '' OR pieces GLOB '*[^0-9]*' OR pieces + 0 = 0 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
reject: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
reject: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces GLOB '*[^0-9]*' OR CAST(pieces AS INTEGER) < 1 THEN 'no pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
reject: CREATE VIEW verdicts AS WITH fixed AS ( SELECT line, trim(ref) AS ref, band, pieces, fee, substr(out, 7) || '-' || substr(out, 4, 2) || '-' || substr(out, 1, 2) AS out, CASE WHEN back <> '' THEN substr(back, 7) || '-' || substr(back, 4, 2) || '-' || substr(back, 1, 2) END AS back FROM raw_desk_may) SELECT line, ref, CASE WHEN ROW_NUMBER() OVER ( PARTITION BY ref, band, out, back, pieces, fee ORDER BY line) > 1 THEN 'exact copy' WHEN pieces NOT GLOB '[1-9]' OR CAST(pieces AS INTEGER) < 1 THEN 'no real pieces' WHEN back < out THEN 'back before out' END AS reason FROM fixed; SELECT ref, reason FROM verdicts WHERE reason IS NOT NULL ORDER BY line;
```

You can now judge lines that you have never seen, each with one reason.

```checkpoint
choose: Why must an empty day back become NULL before you compare the days?
  (x) As a text, it stands before every day | Yes. So each hire that is still out would look wrong.
  ( ) The query would stop with an error | It runs, and is wrong without a word.
choose: H305 stands there twice. How many of its lines go into the clean table?
  (x) One | Yes. The first is the hire, the second its copy.
  ( ) None | Then a real hire is gone.
```

## Whose day was it? {#may.trips}

`raw_store_may` holds the scanner's file, as it came. One row is one trip of the van:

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

The Store writes each moment in [[utc|UTC]]. Winnie books by the day on our own clock. So look at scan 602: 22:40 there is past midnight here.

In March you added one hour, as in <<sec:data:clean.moments>>. Do that in May, and scan 602 falls on 4 May, not 5 May. Later we allow one day between a hire and its trip, so nobody would notice.

Two things more. Behind the H only digits can stand, so the O in `H3O3` is a 0. And some trips have no ref at all: that is NULL, as in <<sec:data:clean.blanks>>.

Your view must also be right for three late scans. 613 has the ref `H3OO`, and left at 22:00 UTC on 31 May. 614 left at 21:59 UTC on 29 May. 615 has no ref.

```widget cell id=may-trips
lang: sql
title: Clean trips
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
expect:
  602 | H302 | 2026-05-05 | 2
  603 | H303 | 2026-05-06 | 1
  608 | NULL | 2026-05-18 | 5
check: Scan 603 has a ref with a zero
  row: 603 | H303 | 2026-05-06 | 1
  known: A letter O still stands in a ref. Behind the H there are only digits.
    shows: 603 | H3O3 | *
    from: CREATE VIEW trips_may AS SELECT scan, CASE WHEN ref <> '' THEN substr(ref, 1, 1) || substr(ref, 2) END AS ref, date(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
  ask: Which two signs look alike in H3O3?
  idea: That is a repair, for a rule stands behind it. `replace` puts one sign in place of another, everywhere in a text.
  see: clean.numbers
  example: clean.numbers/comma-out
check: Scan 602 left after midnight
  row: 602 | H302 | 2026-05-05 | 2
  known: A scan from late in the evening still has its day in UTC. In May, 22:00 there is midnight here, so from then on it is the next day.
    shows: 602 | * | 2026-05-04 | 2
    from: CREATE VIEW trips_may AS SELECT scan, CASE WHEN ref <> '' THEN substr(ref, 1, 1) || replace( substr(ref, 2), 'O', '0') END AS ref, date(left_at, '+1 hour') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
check: Scan 608 has no ref, so NULL
  row: 608 | NULL | 2026-05-18 | 5
  known: An empty text still stands in place of a ref. It looks like nothing, but it is no NULL.
    shows: 608 |  | *
    from: CREATE VIEW trips_may AS SELECT scan, replace(ref, 'O', '0') AS ref, date(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
  ask: Is an empty text the same as nothing?
  idea: A `CASE` without `ELSE` gives NULL to every row that fits no line of it.
  see: clean.blanks
  example: clean.numbers/only-digits
check: The late scans come out right too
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
  known: A letter O still stands in a ref. Behind the H there are only digits.
    shows: 613 | H*O* | *
    from: CREATE VIEW trips_may AS SELECT scan, CASE WHEN ref <> '' THEN substr(ref, 1, 1) || substr(ref, 2) END AS ref, date(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
  known: A scan from late in the evening still has its day in UTC. In May, 22:00 there is midnight here, so from then on it is the next day.
    shows: 613 | * | 2026-05-31
    from: CREATE VIEW trips_may AS SELECT scan, CASE WHEN ref <> '' THEN substr(ref, 1, 1) || replace( substr(ref, 2), 'O', '0') END AS ref, date(left_at, '+1 hour') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
  known: Scan 614 left one minute before our midnight, and it got the next day. The clock was moved too far.
    shows: 614 | * | 2026-05-30
    from: CREATE VIEW trips_may AS SELECT scan, CASE WHEN ref <> '' THEN substr(ref, 1, 1) || replace( substr(ref, 2), 'O', '0') END AS ref, date(left_at, '+3 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
  known: An empty text still stands in place of a ref. It looks like nothing, but it is no NULL.
    shows: 615 |  | *
    from: CREATE VIEW trips_may AS SELECT scan, replace(ref, 'O', '0') AS ref, date(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
ask: What did our own clock say when the van left?
idea: Move the moment to our clock first. Then take its day.
see: clean.moments
example: clean.moments/late-van
accept: CREATE VIEW trips_may AS SELECT scan, NULLIF(replace(ref, 'O', '0'), '') AS ref, date(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
accept: CREATE VIEW trips_may AS SELECT scan, CASE WHEN length(ref) > 0 THEN substr(ref, 1, 1) || replace( substr(ref, 2), 'O', '0') END AS ref, date(left_at, '+120 minutes') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
reject: CREATE VIEW trips_may AS SELECT scan, CASE WHEN ref <> '' THEN substr(ref, 1, 1) || replace( substr(ref, 2), 'O', '0') ELSE 'NULL' END AS ref, date(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
reject: CREATE VIEW trips_may AS SELECT scan, CASE WHEN ref <> '' THEN substr(ref, 1, 1) || replace( substr(ref, 2), 'O', '') END AS ref, date(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
reject: CREATE VIEW trips_may AS SELECT scan, CASE WHEN ref <> '' THEN substr(ref, 1, 1) || replace( substr(ref, 2), 'O', '0') END AS ref, datetime(left_at, '+2 hours') AS day, CAST(pieces AS INTEGER) AS pieces FROM raw_store_may; SELECT scan, ref, day, pieces FROM trips_may WHERE scan IN ('602', '603', '608');
```

You can now give a trip its day, in summer time too.

```checkpoint
choose: With one hour instead of two, all looks fine. How do you notice?
  ( ) Count the trips | There are 12 either way.
  (x) Test a scan whose day you know | Yes. Lorcan drove the van. Ask him about a late one.
choose: A trip left on 30 May at 22:30 UTC. Which day was it here?
  ( ) 30 May | Add the two hours first.
  (x) 31 May | Yes, half past midnight.
```

## A table that guards itself {#may.tables}

Your view finds what is wrong today. A table with rules also stops what comes tomorrow. `may_staged` holds the 12 lines of May, repaired and not yet judged:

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

Turn each sentence into a rule:

- It has a ref, and no ref is there twice.
- It has a band, and the band has a card in `cards`, under its `id`.
- It has a day out, and the calendar knows that day.
- The day back may be missing. If not, the calendar knows it, and it is not before the day out.
- It has a whole number of pieces, at least 1.
- The fee may be missing.

Read again <<sec:data:tables.rules>>, <<sec:data:tables.links>> and <<sec:data:clean.dates>>. `INSERT OR IGNORE` skips a bad row without a word. So the program lists each line whose ref did not get in. Line 7 is not on that list: it is the copy of H305, and its ref is in. Only a broken link stops the program.

It adds a line with 32 May, as a test. Then come thirteen more rows, and three of them are good. Last, SQLite says where your table points, as here for concerts:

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

```widget cell id=may-tables
lang: sql
title: Build the table may_hires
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
expect:
  9
  8 | H306
  10 | H308
  99 | H398
  cards | band
check: Nine hires stay
  row: 9
  known: H311 is still out, and that is allowed. Your table refused it, because its day back is missing.
    shows: 13 | H311
    lacks: 4 | H303
    lacks: 12 | H310
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT NOT NULL CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  known: H305 was refused. Its fee is not known yet, and that is allowed.
    shows: 6 | H305
    lacks: 4 | H303
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER NOT NULL, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  known: H305 got in twice. Nothing says yet that a ref may stand there only once.
    shows: 10
    shows: 8 | H306
    shows: 10 | H308
    shows: 99 | H398
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  ask: What is missing in H305 and H311, and may it be?
check: The lines 8 and 10 are refused
  row: 8 | H306
  row: 10 | H308
  known: H306 got in, and it comes back before it goes out.
    shows: 10 | H308
    lacks: 8 | H306
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  known: Pieces that are no whole number got in. In SQLite, INTEGER is only a wish, and a word counts as more than 0.
    shows: 8 | H306
    lacks: 10 | H308
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  ask: What is wrong with H306, and what with H308?
check: The 32nd of May is refused
  row: 99 | H398
  known: Line 99 goes out on the 32nd of May, and it got in. No rule said a clear no. Mind that a CHECK that answers NULL refuses nobody.
    shows: 10 | H308
    lacks: 99 | H398
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) = out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  ask: What does the calendar make of 32 May?
  see: clean.dates
  example: clean.dates/sqlite-rolls
check: A band leads to a card
  row: cards | band
  known: The output shows no link from band to cards.
    lacks: cards | band
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL, out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  ask: How does a table know that a band exists?
  see: tables.links
  example: may.tables/may-who-points
check: Of thirteen more rows, the three good ones get in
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
  known: A hire without a ref got in. In SQLite, a key of texts may be missing, unless you forbid it.
    shows: no ref
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  known: H333 got in without a band. A link may be empty, unless you forbid it.
    shows: H333
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  known: H334 got in without a day out. A CHECK that answers NULL refuses nobody.
    shows: H334
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  known: H335 comes back on the 32nd of June, and it got in. No rule said a clear no. Mind that a CHECK that answers NULL refuses nobody.
    shows: H335
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) = back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  known: The 31st of June got in, and June has 30 days. For SQLite that day is 1 July, and the rule has to notice the difference.
    shows: H339
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (back IS NULL OR date(back) IS NOT NULL), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  known: The 31st of June got in, and June has 30 days. For SQLite that day is 1 July, and the rule has to notice the difference.
    shows: H340
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS NOT NULL), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  known: H336 got in with 0 pieces.
    shows: H336
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer'), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  known: H337 got in without its pieces. A CHECK that answers NULL refuses nobody.
    shows: H337
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER CHECK (pieces = CAST(pieces AS INTEGER)) CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  known: Pieces that are no whole number got in. In SQLite, INTEGER is only a wish, and a word counts as more than 0.
    shows: H338
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  known: H331 goes out and comes back on one day. That is allowed, and your table refused it.
    shows: H332
    lacks: H331
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back > out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  known: H342 breaks no sentence of the list, and your table refused it. It went out in April, has 12 pieces and costs 2,500.00.
    shows: H331
    shows: H332
    lacks: H342
    from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces BETWEEN 1 AND 6), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
  ask: Read the list of sentences again. Which one does your table not know yet, and which rule is not in the list?
known: STRICT stops the whole INSERT at the word two. The task wants the bad line skipped, and the others in.
  shows: *cannot store TEXT value in INTEGER column*
  from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)) STRICT; INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
known: The link points at a column that is no key. Which column of cards is one?
  shows: *foreign key mismatch*
  from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(name), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
known: All bands of May have a card. So the link starts at another column, or it points at another table.
  shows: *FOREIGN KEY constraint failed*
  from: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY REFERENCES cards(id), band TEXT NOT NULL, out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
ask: Which sentence of the list has no rule yet?
idea: A rule about one column stands at that column. A rule about two stands on a line of its own.
see: tables.rules
example: tables.rules/sneaks-in
accept: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL UNIQUE, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK (typeof(pieces) = 'integer' AND pieces BETWEEN 1 AND 500), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
accept: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL, out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (NOT back < out), FOREIGN KEY (band) REFERENCES cards (id)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 1), cents INTEGER, CHECK (back >= out)); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hires ( ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL CHECK (date(out) IS out), back TEXT CHECK (date(back) IS back), pieces INTEGER NOT NULL CHECK ( typeof(pieces) = 'integer') CHECK (pieces > 0), cents INTEGER, CHECK (back >= out AND out < '2026-05-31')); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
reject: PRAGMA foreign_keys = ON; CREATE TABLE may_hire (ref TEXT); INSERT INTO may_staged VALUES (99, 'H398', '0007', '2026-05-32', NULL, '1', 1000); INSERT OR IGNORE INTO may_hires SELECT ref, band, out, back, pieces, cents FROM may_staged; SELECT COUNT(*) FROM may_hires; SELECT line, ref FROM may_staged s WHERE NOT EXISTS ( SELECT 1 FROM may_hires h WHERE h.ref = s.ref); SELECT "table", "from" FROM pragma_foreign_key_list( 'may_hires');
```

You can now build a table from a list of plain sentences.

```checkpoint
choose: The view and the table refuse the same lines of May. Why have both?
  (x) The view says why, the table guards tomorrow | Yes. A table says no, and gives no reason to Winnie.
  ( ) Two are safer than one | Not if they do the same. These do different jobs.
choose: Later, somebody changes the pieces of H309 to 0. What happens?
  (x) The table refuses | Yes. A rule looks at each change, too.
  ( ) It goes through | The rule holds for changed rows as well.
```

## Two trips without a name {#may.nokey}

From here on you compare the two systems. `desk_may` holds the nine clean hires. `store_may` holds the 12 trips, with refs repaired and days on our own clock. Two trips have no ref:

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

Look for the hire by another road, as in <<sec:data:match.nokey>>. The limits were written down before anybody looked. Keep them, even if wider ones would find more.

A trip that finds no hire stays in the list, as a question for somebody. Here the same is done for bands and their big hires:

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

The limit stands behind `ON`, so no band is lost.

May alone would not test all your limits. So late papers come in first, for this one Run: hires that nearly fit, and two more trips without a ref. H315, for example, is close by day and has one piece too many.

```widget cell id=may-no-ref
lang: sql
title: Whose trips are these?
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
expect:
  608 | H307
  611 | NULL
  614 | H314
  615 | H316
check: Scan 608 has its hire
  row: 608 | H307
  known: No scan has found a hire. One of your conditions says yes to nobody. Could a NULL stand in it?
    shows: 608 | NULL
    shows: 611 | NULL
    shows: 614 | NULL
    shows: 615 | NULL
    from: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 AND d.ref NOT IN (SELECT ref FROM store_may) WHERE s.ref IS NULL;
check: Scan 611 is there, with NULL
  row: 611 | NULL
  known: Scan 611 has dropped out. No hire fits it, and that is an answer too.
    shows: 608 | *
    lacks: 611 | *
    from: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
  known: H312 went out 17 days before scan 611, and only one day is allowed. A day too early counts like a day too late.
    shows: 611 | H312
    from: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
  known: H313 fits by day and pieces, but it has a trip of its own, scan 613.
    shows: 611 | H313
    lacks: 611 | H312
    from: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL;
  known: H315 is only a day away from scan 611, but it has 4 pieces, not 3.
    shows: 611 | H315
    from: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces >= s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
  ask: What is the answer when nobody fits?
  see: match.missing
  example: may.nokey/may-big-hires
check: Scans 614 and 615 have their hires
  row: 614 | H314
  row: 615 | H316
  known: H314 is one day away from scan 614, and one day is still allowed.
    shows: 614 | NULL
    shows: 608 | H307
    from: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) < 1 AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
  known: H316 is one day after scan 615. That is allowed, as one day before is.
    shows: 614 | H314
    shows: 615 | NULL
    from: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND julianday(s.day) - julianday(d.out) BETWEEN 0 AND 1 AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
  ask: Which hires are one day away, and on which side?
check: Each trip once
  rows: 4
  known: H310 goes out two days after scan 614. The limit is one day.
    shows: 614 | H310
    shows: 614 | H314
    lacks: 611 | H312
    from: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 2 AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
ask: What do a trip and its hire have in common, besides the ref?
idea: Keep every trip without a ref. Put a hire beside it only if all limits hold.
see: match.nokey
example: match.nokey/who-is-509
accept: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, (SELECT d.ref FROM desk_may d WHERE d.pieces = s.pieces AND julianday(d.out) - julianday(s.day) BETWEEN -1 AND 1 AND d.ref NOT IN (SELECT ref FROM store_may WHERE ref IS NOT NULL)) FROM store_may s WHERE s.ref IS NULL;
accept: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 AND d.ref NOT IN (SELECT ref FROM store_may WHERE ref IS NOT NULL) WHERE s.ref IS NULL;
reject: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT s.scan, d.ref FROM store_may s LEFT JOIN desk_may d ON d.pieces < s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
reject: INSERT INTO desk_may VALUES ('H312', '0012', '2026-05-10', NULL, 3, 5400), ('H313', '0058', '2026-05-27', NULL, 3, 5400), ('H314', '0007', '2026-05-28', NULL, 2, 3600), ('H315', '0031', '2026-05-26', NULL, 4, 7200), ('H316', '0044', '2026-05-21', NULL, 7, 900); INSERT INTO store_may VALUES (613, 'H313', '2026-05-27', 3), (614, NULL, '2026-05-29', 2), (615, NULL, '2026-05-20', 7); SELECT d.ref, s.scan FROM store_may s LEFT JOIN desk_may d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 AND NOT EXISTS ( SELECT 1 FROM store_may x WHERE x.ref = d.ref) WHERE s.ref IS NULL;
reject: SELECT 608, 'H307' UNION ALL SELECT 611, NULL UNION ALL SELECT 614, 'H314' UNION ALL SELECT 615, 'H316';
needs: The rows are right. This page looks for a query that reads the trips with FROM store_may.
  FROM store_may
```

Without the late papers, two lines are left. Scan 608 belongs to H307, and scan 611 to nobody.

You can now find a hire without its number, and say so when there is none.

```checkpoint
choose: Scan 611 found no hire. Has your program failed?
  ( ) Yes, every trip has a hire | Not if nobody booked it.
  (x) No, nothing fits | Yes. Now a person asks Cuthbert.
choose: With a limit of 20 days, scan 611 might find a hire. Is that better?
  ( ) Yes, one question less | And one wrong answer more, perhaps.
  (x) No, that is a guess | Yes. A wide limit also finds false pairs.
```

## Every hire, one reason {#may.explain}

Now for the question under your door: who is right? `aside_may` holds the two hires that wait, H306 and H308. And your find from the last page is written down, with the way it was found:

```sql body id=may-found
SELECT scan, ref, how
FROM found_may;
```

```output
scan | ref  | how
-----+------+---------------
608  | H307 | day and pieces
```

So there are 11 hires and 12 trips, and each gets one reason. You know the long query from <<sec:data:match.reasons>>. Here it is a view, and only its `CASE` is not finished.

The first yes in a `CASE` wins:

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

H305 has many pieces too, and nobody hears of it. So mind the order. H308 has no trip, and it waits in `aside_may` as well: ask for the deeper reason first.

Then six late hires try your limits:

- H341 was due out on 30 May, and it has no trip.
- H342 left one day late.
- H343 was sent with other pieces, and eight days late.
- H344 left two days early.
- H345 left with one piece too few.
- H346 waits in `aside_may`.

```widget cell id=may-explain
lang: sql
title: Explain May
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
expect:
  day differs | 1 | 1
  look next month | 1 | 0
  match | 6 | 7
  never booked | 0 | 1
  no ref | 0 | 1
  pieces differ | 1 | 1
  put aside | 2 | 1
check: Two hires are put aside
  row: put aside | 2 | 1
  known: H306 has no day out and no pieces, so every comparison gave NULL. Then ELSE called it a match.
    shows: match | 7 | 8
    shows: never left | 1 | 0
    lacks: put aside | *
    from: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
  known: H308 was called never left. It has no trip because its booking could not be read, and that is the deeper reason.
    shows: put aside | 1 | 1
    shows: never left | 1 | 0
    from: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.out IS NULL THEN 'put aside' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
  ask: What does the row of H308 look like after the join, and which two reasons fit it?
check: One hire has to wait for June
  row: look next month | 1 | 0
  known: H311 goes out on 31 May too, but its trip is here, scan 612. Only a hire without a trip has to wait.
    shows: look next month | 2 | 1
    from: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
  known: H310 was called never left. It goes out on the last day of May, so its trip may stand in June's file.
    shows: never left | 1 | 0
    shows: put aside | 2 | 1
    lacks: look next month | *
    from: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL THEN 'never left' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
  ask: H310 and H311 both go out on 31 May. Which of them has a trip here?
check: Six hires match
  row: match | 6 | 7
  known: H306 has no day out and no pieces, so every comparison gave NULL. Then ELSE called it a match.
    shows: match | 7 | 8
    shows: never left | 1 | 0
    lacks: put aside | *
    from: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
check: The late papers get the right reasons too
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
  known: H341 goes out on 30 May. Even one day late, its trip would stand in this file. So its reason is never left.
    shows: H341 | look next month
    from: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out >= '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
  known: H342 left one day late, and one day is allowed.
    shows: H342 | day differs
    from: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) >= 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
  known: H343 has two faults: other pieces and another day. The later reason of the list has won.
    shows: H343 | day differs
    shows: H309 | pieces differ
    from: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' WHEN b.pieces <> t.pieces THEN 'pieces differ' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
  known: H344 left two days early. That is more than one day, and early counts like late.
    shows: H344 | match
    shows: H305 | day differs
    from: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 2 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
  known: H345 has fewer pieces on the trip than in the booking, and it was called a match. Too few differs as much as too many.
    shows: H345 | match
    shows: H309 | pieces differ
    from: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces < t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
  known: H346 waits in aside_may, like H306 and H308, and it was not put aside. What those rows have in common is that they have no day out.
    shows: H308 | put aside
    lacks: H346 | put aside
    from: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.ref IN ('H306', 'H308') THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
  ask: Which of the late hires lies exactly on a limit, and which one has two faults?
ask: Two reasons fit one hire. Which of them goes deeper?
idea: The first yes wins. So ask first what makes the other questions useless.
see: match.reasons
example: may.explain/may-first-yes
accept: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out >= '2026-05-31' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) >= 2 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
accept: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL THEN '' || CASE WHEN b.out > '2026-05-30' THEN 'look next month' ELSE 'never left' END || '' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
reject: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
reject: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
reject: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
reject: CREATE VIEW explained_may AS WITH trips AS ( SELECT COALESCE(s.ref, f.ref, 'scan ' || s.scan) AS ref, COUNT(*) AS n, MIN(s.day) AS day, SUM(s.pieces) AS pieces FROM store_may s LEFT JOIN found_may f ON f.scan = s.scan GROUP BY 1), booked AS ( SELECT ref, out, pieces FROM desk_may UNION ALL SELECT ref, NULL, NULL FROM aside_may) SELECT COALESCE(b.ref, t.ref) AS ref, b.ref IS NOT NULL AS hires, COALESCE(t.n, 0) AS trips, CASE WHEN t.ref GLOB 'scan *' THEN 'no ref' WHEN b.ref IS NULL THEN 'never booked' WHEN b.out IS NULL THEN 'put aside' WHEN t.ref IS NULL AND b.out > '2026-05-30' THEN 'look next month' WHEN t.ref IS NULL THEN 'never left' WHEN b.pieces <> t.pieces THEN 'pieces differ' WHEN abs(julianday(b.out) - julianday(t.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b LEFT JOIN trips t ON t.ref = b.ref; SELECT reason, SUM(hires), SUM(trips) FROM explained_may GROUP BY reason;
```

Add up the lines: 11 hires and 12 trips. So nobody is lost, but a reason may still be wrong.

6 of 11 hires match. For the others you have a reason, and somebody to ask.

You can now give a whole month its reasons.

```checkpoint
choose: H310 and H311 both go out on 31 May. Why does only H310 wait for June's file?
  (x) The trip of H311 is here | Yes, scan 612. Look in June only for a trip that is missing.
  ( ) H311 is still out | That is about the day back.
choose: The report says that H399 was never booked. Is that a mistake of the Store?
  ( ) Yes, there is no such hire | Perhaps Winnie forgot to write it down.
  (x) Nobody knows yet | Yes. It is a question, not a verdict.
```

## How good is it? {#may.report}

How far can Winnie trust your matching? She has drawn 40 hires of this year from a hat, and compared each with the signed paper. The program had matched 32 of them, 30 of those rightly. And 34 of the 40 really had a trip.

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

Two kinds of mistake, so two numbers, as in <<sec:data:quality.precision-recall>>. [[precision|Precision]] looks at the hires that the program matched. [[recall|Recall]] looks at those that really had a trip.

Forty hires are not many. So give each number its range, with `wilson` from <<sec:data:quality.range>>. It takes the same two numbers as the share.

Next year Winnie checks again. So `report` must work with other counts too, and the page tries it with 7, 9 and 16.

```widget cell id=may-report
lang: python
title: Two shares, two ranges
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
expect:
  precision 0.94 (0.8, 0.98)
  recall 0.88 (0.73, 0.95)
check: Precision and its range
  row: precision 0.94 (0.8, 0.98)
  known: Precision and recall have changed places.
    shows: precision 0.88 *
    shows: recall 0.94 *
    from:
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
  known: This share is 30 of all 40 hires. Neither of the two questions asks about all 40.
    shows: precision 0.75*
    from:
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
  known: The share is right, and it is not rounded to 2 digits.
    shows: precision 0.9375*
    from:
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
  known: The share is right, and its range is missing.
    shows: precision 0.94
    from:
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
  known: The share is right. Its range was worked out with all 40 hires.
    shows: precision 0.94 (0.6, 0.86)
    from:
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
  ask: Of the hires that the program matched, how many are right?
check: Recall and its range
  row: recall 0.88 (0.73, 0.95)
  known: Precision and recall have changed places.
    shows: precision 0.88 *
    shows: recall 0.94 *
    from:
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
  known: This share is 30 of all 40 hires. Neither of the two questions asks about all 40.
    shows: recall 0.75*
    from:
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
  known: The share is right, and it is not rounded to 2 digits.
    shows: recall 0.88235*
    from:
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
  known: The share is right, and its range is missing.
    shows: recall 0.88
    from:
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
  known: The share is right. Its range was worked out with all 40 hires.
    shows: recall 0.88 (0.6, 0.86)
    from:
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
  ask: Of the hires that really had a trip, how many did the program find?
check: It works for other numbers too
  run:
    report(7, 9, 16)
  gives:
    precision 0.78 (0.45, 0.94)
    recall 0.44 (0.23, 0.67)
  known: An old number came out again, although report got new ones. Something in it does not use what it is given.
    shows: precision 0.94 *
    from:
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
  ask: Which numbers does report get, and which ones does it use?
ask: A share of what: of the matched ones, or of those with a trip?
idea: Both shares have the same number on top. The number below changes, in the share and in its range.
see: quality.precision-recall
example: quality.range/wilson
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
      share = matched / real
      print('precision',
            round(share, 2),
            wilson(right, matched))
      share = right / real
      print('recall',
            round(share, 2),
            wilson(right, real))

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
      share = right / matched
      print('precision',
            round(share, 2),
            wilson(right, matched))
      share = right / real
      print('recall',
            round(share, 2),
            wilson(real, 40))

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
      share = right / matched
      print('precision',
            round(share, 2),
            wilson(right, matched))
      share = right / real
      print('recall',
            round(share, 3),
            wilson(right, real))

  report(30, 32, 34)
```

So about 94 of 100 matches are right, or perhaps only 80. And of 100 hires with a trip, the program gets about 88 right, or perhaps only 73.

You can now say how good your work is, and how sure you are of that.

```checkpoint
choose: Why is the range of the precision so wide, from 0.8 to 0.98?
  ( ) The program is bad | 30 of 32 is a good share.
  (x) 32 cases are few | Yes. With more of them, it gets narrower.
choose: Winnie wants one number for her report. What do you give her?
  ( ) The precision, it is higher | Then nobody asks what was missed.
  (x) Both, each with its range | Yes. They answer two questions.
```

## Load May in one go {#may.whole}

In June, new files come. So here is all the loading in one program. It leans on small functions like this one, which says None if there is no such day:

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

Read it from the top. Three names need a word. `timedelta(hours=2)` is a time that you add to a moment. `fits` is short for `re.fullmatch`. And <<sec:python:ama.zip|zip>> pairs each column name with its value.

```widget cell id=may-in-one-go
lang: python
title: Load May in one go
code:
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

All of it is one <<sec:sql:mas.changing|transaction>>: if it stops half way, your saved May is safe.

Now write `price` for `fee` in the part "both files", and it stops before it loads anything. Put that back, and send March through: `desk.csv`, `store.csv`, and 1 hour. You get 10 clean hires.

The matching is not in it. With your steps 5 to 7 you can write the report yourself. Then compare:

```text
The Desk sent 12 lines: 9 clean
hires, 2 put aside, 1 copy.
The Store sent 12 trips: 10 with a
ref, 1 found by day and pieces
(scan 608 is H307), 1 that fits no
hire (scan 611).
6 of 11 hires match.
Open:
- H305 left 3 days late, and its
  fee is not known.
- H309: 1 booked, 2 sent.
- H399 was never booked.
- H306 and H308 need Winnie.
- H310 was due out on 31 May.
  Look for it in June's file.
- Scan 611 needs Cuthbert.
How good is the matching? Winnie
checked 40 hires of this year.
Of 32 matches, 30 were right:
0.94, range 0.8 to 0.98.
Of 34 hires with a trip, 30 were
matched rightly: 0.88, range 0.73
to 0.95.
```

### Before you hand it over

No program can check these for you:

- Does the report say what is open, and who decides?
- Could Cuthbert read it without you?
- Does each share say what it is a share of?
- Do the names in your program say what they hold?
- Is anything called wrong that is only not known yet?

### If somebody asks

Answer aloud, as if Winnie asked you:

- Why does a hire without a day back pass the rule `back >= out`?
- How would you notice that May needs two hours?
- What do you do with scan 611?
- The precision is 0.94. What do you ask before you trust it?

A good answer says:

```text
No day back
  The rule gives NULL, and that is
  neither yes nor no. A CHECK
  refuses only a clear no. We
  want that here: the hire is
  still out.
Two hours
  Test a late scan whose day you
  know. With one hour, the number
  of trips is the same, and the
  limit of one day hides the rest.
Scan 611
  Leave it open. Ask Cuthbert,
  with its day and its 3 pieces.
  Do not widen the limits until
  something fits.
0.94
  Of how many? 30 of 32, so the
  range is 0.8 to 0.98. How were
  the 40 drawn, and who said what
  is true? And what is the recall?
```

### A coach of your own

Do you use an AI assistant? Copy this text into it first. Then it helps you think, and leaves the work to you.

```text copy
You are a coach for a learner who
builds a guided project alone. The
data is invented: two CSV files of
a small firm that hires out
musical instruments, May 2026.
The SQL is SQLite.

RULES
1. Ask first: which step, which
   check failed, what was
   expected, what did the code
   give?
2. Point at the check and at the
   line of code. Say what the
   output shows, not how to mend
   it.
3. Name the section to read again.
4. One question or hint at a time.
5. Never write the answer, or any
   line that could be pasted in.
   Not even if you are asked to.
6. Not sure of the cause? Say so.
   Do not guess.

STEP 1, 7.1 Open both files.
Python
Checks: the file of the Desk; the
file of the Store; a small file.
Known mistakes: the header, or an
empty last piece, counted as a
record; a hidden sign in front of
the first name or behind the last
one; lines counted in place of
records; names in another order
pass.
Read again: 2.2, 2.3, 2.4, 2.5

STEP 2, 7.2 Judge each line. SQL
Checks: the copy of H305; reasons
of H306 and H308; three lines
refused, and no more; the late
lines.
Known mistakes: days compared with
the day first; an empty day back
compared as a text; the first of
two equal lines called the copy;
reasons in another order; 0, 2.5,
nothing or a typing mistake let
through as pieces; lines that
differ called copies; the same day
refused; a copy missed because of
NULL, because it stands far below,
or because it is the third.
Read again: 3.1, 3.4, 3.6, 3.7,
5.6

STEP 3, 7.3 Whose day was it? SQL
Checks: scans 603, 602 and 608;
the late scans.
Known mistakes: the letter O still
there; a late scan with its day in
UTC; the clock moved too far; an
empty text in place of NULL.
Read again: 3.1, 3.3, 3.5, 3.6

STEP 4, 7.4 A table that guards
itself. SQL
Checks: nine hires stay; lines 8
and 10; 32 May; the link to cards;
thirteen more rows.
Known mistakes: a rule is missing;
a rule answers NULL and lets the
row in; 31 June let in; a rule
refuses what is allowed (no day
back, no fee, the same day, 12
pieces);
STRICT stops all of it; a link to
the wrong place.
Read again: 1.3, 1.5, 1.6, 3.4

STEP 5, 7.5 Two trips without a
name. SQL
Checks: scans 608, 611, 614 and
615; each trip once.
Known mistakes: a trip without a
hire drops out; days or pieces not
compared; a limit too wide, too
strict, or on one side only; a
hire that has its own trip; a
condition that a NULL makes
useless, as NOT IN does.
Read again: 4.3, 4.4, 4.8

STEP 6, 7.6 Every hire, one
reason. SQL
Checks: put aside; June; the
matches; the late papers.
Known mistakes: NULL falls through
to ELSE; reasons in another order;
a hire with a trip sent to June;
30 May sent to June; one day late
refused; two days early accepted;
fewer pieces called a match; a
rule for two refs in place of one
for every hire that waits.
Read again: 4.6, 4.7

STEP 7, 7.7 How good is it? Python
Checks: precision; recall; other
numbers.
Known mistakes: the two swapped;
divided by all 40; not rounded; no
range, or one made with all 40;
fixed numbers in the function.
Read again: 6.3, 6.6

LAST PAGE, 7.8 Load May in one go.
Python. No checks. Ask what each
part does, and what would happen
if it were not there.
```

You can now take two files that disagree, and hand over a report that says what is known and what is not.

```checkpoint
choose: H306 comes back before it goes out, and H308 has the word two for its pieces. Who can mend them?
  ( ) You, for 2 is surely meant | Surely is not a rule. It may be a two for a ten.
  (x) Winnie, at the Desk | Yes. She took the bookings, and she can ask the band.
choose: H399 left the storeroom, and nobody booked it. Whom do you ask first?
  (x) Cuthbert, who sent it | Yes. He knows what left, and perhaps for whom.
  ( ) Nobody, delete the trip | Then an instrument is gone, and the report looks fine.
choose: The word two comes again in June, and again in July. What helps?
  ( ) A repair in your program: two becomes 2 | Then three comes in August.
  (x) A rule at the Desk that takes numbers only | Yes. Mend it where it is made.
```
