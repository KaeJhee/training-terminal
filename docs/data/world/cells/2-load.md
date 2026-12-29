# load.raw
```python body id=as-it-came
with open('desk.csv',
          encoding='utf-8') as f:
    lines = f.read().splitlines()
for line in lines[:4]:
    print(line)
```
```output
ref,band,out,back,pieces,fee
H101,0007,02/03/2026,06/03/2026,4,64.00
H102,0012,03/03/2026,05/03/2026,2,30.00
H103,0031,04/03/2026,09/03/2026,8,"1,240.00"
```
```cell python id=store-lines
task: Look into the Store's file, store.csv. Print how many lines it has, and then its last line.
code:
  with open('desk.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
key:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[-1])
accept:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[12])
accept:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[len(lines) - 1])
reject:
  with open('stores.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[-1])
reply: There is no file of that name here. It is called store.csv.
reject:
  with open(store.csv,
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[-1])
reply: The name of a file is a text, so it needs quote marks.
reject:
  with open('desk.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[-1])
reply: That is the file of the Desk. The task asks for store.csv.
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read()
  print(len(lines))
  print(lines[-1])
reply: Without splitlines you have one long text, so you count its letters.
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().split('\n')
  print(len(lines))
  print(lines[-1])
reply: That counts an empty text behind the last line, too. splitlines leaves it out.
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines
  print(len(lines))
  print(lines[-1])
reply: splitlines needs its round brackets. Without them it does not run.
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[12:])
reply: With a colon you get a list with one line in it. Take the line itself: no colon.
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[13])
reply: The places start at 0, so 13 lines have the places 0 to 12. From the end, the first place is -1.
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[len(lines)])
reply: The places start at 0, so 13 lines have the places 0 to 12. From the end, the first place is -1.
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
reply: The number is right. Now print the last line below it.
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines)
reply: Those are all the lines. Pick the last one by its place.
expect:
  13
  512,H109,2026-03-28T08:00Z,1
```
```python body id=p-number-or-text
card = '0007'
print(int(card), card == '7')
```
```output
7 False
```
# load.records
Snowflake, for the expert (F2): when a CSV file is loaded, quote marks count only with FIELD_OPTIONALLY_ENCLOSED_BY = '"' (default NONE); spaces around a value stay unless TRIM_SPACE = TRUE (default FALSE). Read in the documentation, not run: sql/copy-into-table. FACTS.md 7.
```python body id=comma-inside
import csv
r = '0058,"Pike, Perch and Sons"'
print(r.split(','))
print(next(csv.reader([r])))
```
```output
['0058', '"Pike', ' Perch and Sons"']
['0058', 'Pike, Perch and Sons']
```
```cell python id=names-on-cards
task: Print the id and the name of each card in cards.csv, with a colon and a space between them. This program cuts one name in two.
code:
  with open('cards.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  for line in lines[1:]:
      cut = line.split(',')
      print(cut[0] + ': ' + cut[1])
key:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      for row in csv.DictReader(f):
          print(row['id'] + ': '
                + row['name'])
accept:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      next(rows)
      for row in rows:
          print(row[0] + ': ' + row[1])
reject:
  with open('cards.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  for line in lines[1:]:
      cut = line.split(',')
      print(cut[0] + ': ' + cut[1].strip('"'))
reply: The quote mark is gone, and the half name is still half. The comma inside it must not cut. Let the csv tools read the file.
reject:
  with open('cards.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  for line in lines[1:]:
      cut = next(csv.reader([line]))
      print(cut[0] + ': ' + cut[1])
reply: Python does not know csv yet. Fetch it first, with an import line at the top.
reject:
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      for row in csv.DictReader(f):
          print(row['id'] + ': '
                + row['name'])
reply: Python does not know csv yet. Fetch it first, with an import line at the top.
reject:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      for row in csv.DictReader(f.read()):
          print(row['id'] + ': '
                + row['name'])
reply: read() gives one long text, and the reader would take it letter by letter. Hand it the open file: f.
reject:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      for row in csv.DictReader(f):
          print(row[0] + ': '
                + row[1])
reply: DictReader hands you a dict, so ask it by name: id and name, in quote marks.
reject:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      for row in csv.reader(f):
          print(row['id'] + ': '
                + row['name'])
reply: csv.reader hands you a list, so ask it by place. Or take DictReader, and ask by name.
reject:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      for row in csv.DictReader(f):
          print(row[id] + ': '
                + row[name])
reply: The name of a column is a text. It needs quote marks.
reject:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(f)
      next(rows)
      for row in rows:
          print(row['id'] + ': '
                + row['name'])
reply: The school is missing. DictReader has taken the header by itself, so next throws the first card away.
reject:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      for row in csv.DictReader(f):
          print(row['ID'] + ': '
                + row['Name'])
reply: The columns are called id and name, in small letters.
reject:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      for row in rows:
          print(row[0] + ': ' + row[1])
reply: The names are whole now. But the header is not a card, so leave it out. DictReader does that for you.
expect:
  0007: Dapplewick School
  0012: Damp Squib Quartet
  0012: Damp Squib Quartet
  0031: Little Thunder Brass
  0044: Zoë Arklow Trio
  0058: Pike, Perch and Sons
  44: Zoe Arklow Trio
  0103: Tin Gate Choir
  0103: Tin Gate Choir
```
# load.encoding
```python body id=zoe-twice
raw = 'Zoë'.encode('utf-8')
print(raw)
print(raw.decode('utf-8'))
print(raw.decode('cp1252'))
```
```output
b'Zo\xc3\xab'
Zoë
ZoÃ«
```
```python body id=honest-stop error="UnicodeDecodeError"
raw = 'Zoë'.encode('cp1252')
print(raw.decode('utf-8'))
```
```cell python id=hidden-mark
task: Something hides in front of the first column of store.csv. Get rid of it by reading the file the right way.
code:
  import csv
  with open('store.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows))
key:
  import csv
  with open('store.csv',
            encoding='utf-8-sig',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows))
accept:
  import csv
  with open('store.csv',
            encoding='utf_8_sig',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows))
reject:
  import csv
  with open('store.csv',
            encoding='latin-1',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows))
reply: This encoding makes a letter of every byte, so the one mark became three odd letters. The file is UTF-8, with a mark in front.
reject:
  import csv
  with open('store.csv',
            encoding='cp1252',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows))
reply: This encoding makes a letter of every byte, so the one mark became three odd letters. The file is UTF-8, with a mark in front.
reject:
  import csv
  with open('store.csv',
            encoding='utf-16',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows))
reply: The file is UTF-8. Only the mark in front is new.
reject:
  import csv
  with open('store.csv',
            encoding='utf-8-bom',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows))
reply: Python has no encoding of that name. Look at the last lines above the task.
reject:
  import csv
  with open('store.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows)[1:])
reply: That throws the whole column scan away. Only the mark should go.
reject:
  import csv
  with open('store.csv',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows))
reply: Say how the file is written. Without a word about it, Python may take another encoding on another computer.
expect:
  ['scan', 'ref', 'left_at', 'pieces']
```
# load.header
```python body id=by-name
import csv
with open('desk_new.csv',
          encoding='utf-8',
          newline='') as f:
    first = next(csv.reader(f))
print(first[:3])
print(first[3:])
```
```output
['ref', 'band', 'pieces']
['out', 'back', 'price']
```
```cell python id=what-moved
task: Compare the header of each file with the list we want. Print the names that are missing, then the names that are new.
code:
  import csv
  wanted = ['ref', 'band', 'out',
            'back', 'pieces', 'fee']
  for name in ['desk.csv',
               'desk_new.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          header = next(rows)
      print(name)
      print('missing', [])
      print('new', [])
key:
  import csv
  wanted = ['ref', 'band', 'out',
            'back', 'pieces', 'fee']
  for name in ['desk.csv',
               'desk_new.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          header = next(rows)
      print(name)
      print('missing',
            [c for c in wanted
             if c not in header])
      print('new',
            [c for c in header
             if c not in wanted])
accept:
  import csv
  wanted = ['ref', 'band', 'out',
            'back', 'pieces', 'fee']
  for name in ['desk.csv',
               'desk_new.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          header = next(rows)
      print(name)
      print('missing', sorted(set(wanted) - set(header)))
      print('new', sorted(set(header) - set(wanted)))
accept:
  import csv
  wanted = ['ref', 'band', 'out',
            'back', 'pieces', 'fee']
  for name in ['desk.csv',
               'desk_new.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          header = next(rows)
      print(name)
      missing, new = [], []
      for c in wanted:
          if c not in header:
              missing.append(c)
      for c in header:
          if c not in wanted:
              new.append(c)
      print('missing', missing)
      print('new', new)
reject:
  import csv
  wanted = ['ref', 'band', 'out',
            'back', 'pieces', 'fee']
  for name in ['desk.csv',
               'desk_new.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          header = next(rows)
      print(name)
      print('missing', ['fee'])
      print('new', ['price'])
reply: That is typed by hand, so desk.csv has it as well, and there nothing is missing. Let Python compare the two lists.
reject:
  import csv
  wanted = ['ref', 'band', 'out',
            'back', 'pieces', 'fee']
  for name in ['desk.csv',
               'desk_new.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          header = next(rows)
      print(name)
      print('missing', [w for w, h in zip(wanted, header) if w != h])
      print('new', [h for w, h in zip(wanted, header) if w != h])
reply: That compares place by place. A column that only moved is not missing.
reject:
  import csv
  wanted = ['ref', 'band', 'out',
            'back', 'pieces', 'fee']
  for name in ['desk.csv',
               'desk_new.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          header = next(rows)
      print(name)
      print('missing',
            [c for c in header
             if c not in wanted])
      print('new',
            [c for c in wanted
             if c not in header])
reply: The two lists have changed places. Missing means: wanted, and not there.
reject:
  import csv
  wanted = ['ref', 'band', 'out',
            'back', 'pieces', 'fee']
  for name in ['desk.csv',
               'desk_new.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          header = next(rows)
      print(name)
      print('missing',
            [c for c in wanted
             if c in header])
      print('new',
            [c for c in header
             if c in wanted])
reply: Those are the names that both lists have. Turn the question round with not in.
reject:
  import csv
  wanted = ['ref', 'band', 'out',
            'back', 'pieces', 'fee']
  for name in ['desk.csv',
               'desk_new.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          header = next(rows)
      print(name)
      print('missing', set(wanted) - set(header))
      print('new', set(header) - set(wanted))
reply: Good thinking, but this gives you a set. The task shows lists, and sorted makes a list of a set.
reject:
  import csv
  wanted = ['ref', 'band', 'out',
            'back', 'pieces', 'fee']
  for name in ['desk.csv',
               'desk_new.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          header = next(rows)
      print(name)
      print('missing', list(wanted) - list(header))
      print('new', list(header) - list(wanted))
reply: Python cannot take one list away from another. Go through one of them, and ask whether each name is in the other.
reject:
  import csv
  wanted = ['ref', 'band', 'out',
            'back', 'pieces', 'fee']
  for name in ['desk.csv',
               'desk_new.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          header = next(rows)
      print(name)
      print('missing', [])
      print('new',
            [c for c in header
             if c not in wanted])
reply: The new names are right. Now the other way round: what was wanted and is not in the header?
reject:
  import csv
  wanted = ['ref', 'band', 'out',
            'back', 'pieces', 'fee']
  for name in ['desk.csv',
               'desk_new.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          header = next(rows)
      print(name)
      print('missing',
            [c for c in wanted
             if c not in header])
      print('new', [])
reply: The missing names are right. Now the other way round: what is in the header and was not wanted?
expect:
  desk.csv
  missing []
  new []
  desk_new.csv
  missing ['fee']
  new ['price']
```
# load.count
Snowflake, for the expert (F2): COPY INTO with ON_ERROR = CONTINUE leaves bad rows out and goes on; for a bulk load the default is ABORT_STATEMENT, so it stops. Read in the documentation, not run: sql/copy-into-table. FACTS.md 7.
```python body id=quiet-reader
import csv
with open('desk_new.csv',
          encoding='utf-8',
          newline='') as f:
    for r in csv.DictReader(f):
        print(r['ref'],
              r['price'],
              r.get(None))
```
```output
H113 30.00 None
H114 None None
H115 1 ['240.00']
H116 54.00 None
```
```python body id=p-same-length
header = ['ref', 'price']
rows = [['H1', '30.00'],
        ['H2'],
        ['H3', '1', '240.00']]
n = len(header)
for row in rows:
    print(len(row) == n)
```
```output
True
False
False
```
```cell python id=in-is-out
task: Two records of desk_new.csv have the wrong number of values. Sort them out: print how many are good, how many are bad, and the refs of the bad ones.
code:
  import csv
  good, bad = [], []
  with open('desk_new.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          good.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad',
        [r[0] for r in bad])
key:
  import csv
  good, bad = [], []
  with open('desk_new.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          if len(row) == len(header):
              good.append(row)
          else:
              bad.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad',
        [r[0] for r in bad])
accept:
  import csv
  good, bad = [], []
  with open('desk_new.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          if len(row) != len(header):
              bad.append(row)
          else:
              good.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad',
        [r[0] for r in bad])
reject:
  import csv
  good, bad = [], []
  with open('desk_new.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          if len(row) >= len(header):
              good.append(row)
          else:
              bad.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad',
        [r[0] for r in bad])
reply: Too many values is as wrong as too few. H115 lost its quote marks, and its price fell in two.
reject:
  import csv
  good, bad = [], []
  with open('desk_new.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          if len(row) <= len(header):
              good.append(row)
          else:
              bad.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad',
        [r[0] for r in bad])
reply: Too few values is as wrong as too many. H114 has no price at all.
reject:
  import csv
  good, bad = [], []
  with open('desk_new.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          if len(row) != len(header):
              good.append(row)
          else:
              bad.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad',
        [r[0] for r in bad])
reply: Two and two, but the lists have changed places. H113 has six values, as the header has six names.
reject:
  import csv
  good, bad = [], []
  with open('desk_new.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          if len(row) == len(header):
              good.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad',
        [r[0] for r in bad])
reply: Two are good, and two fell off the van. Keep the bad ones too, in their own list.
reject:
  import csv
  good, bad = [], []
  with open('desk_new.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          if len(row) == len(header):
              pass
          else:
              bad.append(row)
          good.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad',
        [r[0] for r in bad])
reply: The bad ones are found, and they are in the good list as well. A record goes into one list only.
reject:
  import csv
  good, bad = [], []
  with open('desk_new.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          if len(row) != len(header):
              bad.append(row)
          good.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad',
        [r[0] for r in bad])
reply: The bad ones are found, and they are in the good list as well. A record goes into one list only.
reject:
  import csv
  good, bad = [], []
  with open('desk_new.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          if len(row) == header:
              good.append(row)
          else:
              bad.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad',
        [r[0] for r in bad])
reply: len(row) is a number, and header is a list. Compare one length with the other.
reject:
  import csv
  good, bad = [], []
  with open('desk_new.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          if len(row) == len(header):
              good.append(row)
          else:
              bad.append(row[0])
  print(len(good), 'good')
  print(len(bad), 'bad',
        [r[0] for r in bad])
reply: The last line takes the first value of each bad record. So put the whole row into the list.
expect:
  2 good
  2 bad ['H114', 'H115']
```
# load.database
```python body id=into-a-table
import sqlite3
db = sqlite3.connect(':memory:')
db.execute('''CREATE TABLE scans
  (scan INTEGER, ref TEXT)''')
for row in [(501, 'H101'),
            (502, 'H102')]:
    db.execute(
      '''INSERT INTO scans
         VALUES (?, ?)''', row)
answer = db.execute(
  'SELECT COUNT(*) FROM scans')
first = answer.fetchone()
print(first)
print(first[0])
```
```output
(2,)
2
```
```cell python id=ask-the-table
task: A late card comes in. Put the id and the name of each card into the table, in place of printing them. Then print how many cards the Damp Squib Quartet has: the number alone.
code:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE names
    (id TEXT, name TEXT)''')
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(f)
      cards = list(rows)
  cards.append({
      'id': '0120',
      'name': "Peg O'Dell"})
  for r in cards:
      print(r['id'], r['name'])

  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ('Damp Squib Quartet',))
  print(answer.fetchone())
key:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE names
    (id TEXT, name TEXT)''')
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(f)
      cards = list(rows)
  cards.append({
      'id': '0120',
      'name': "Peg O'Dell"})
  for r in cards:
      db.execute(
        '''INSERT INTO names
           VALUES (?, ?)''',
        (r['id'], r['name']))

  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ('Damp Squib Quartet',))
  print(answer.fetchone()[0])
accept:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE names
    (id TEXT, name TEXT)''')
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(f)
      cards = list(rows)
  cards.append({
      'id': '0120',
      'name': "Peg O'Dell"})
  for r in cards:
      db.execute(
        '''INSERT INTO names (id, name)
           VALUES (?, ?)''',
        (r['id'], r['name']))

  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ('Damp Squib Quartet',))
  print(answer.fetchone()[0])
accept:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE names
    (id TEXT, name TEXT)''')
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(f)
      cards = list(rows)
  cards.append({
      'id': '0120',
      'name': "Peg O'Dell"})
  for r in cards:
      db.execute(
        '''INSERT INTO names
           VALUES (:id, :name)''',
        {'id': r['id'], 'name': r['name']})

  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ('Damp Squib Quartet',))
  print(answer.fetchone()[0])
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE names
    (id TEXT, name TEXT)''')
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(f)
      cards = list(rows)
  cards.append({
      'id': '0120',
      'name': "Peg O'Dell"})
  for r in cards:
      print(r['id'], r['name'])

  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ('Damp Squib Quartet',))
  print(answer.fetchone()[0])
reply: The table is still empty. In the loop, an INSERT has to take the place of the print.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE names
    (id TEXT, name TEXT)''')
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(f)
      cards = list(rows)
  cards.append({
      'id': '0120',
      'name': "Peg O'Dell"})
  for r in cards:
      db.execute(
        '''INSERT INTO names
           VALUES (?, ?)''',
        (r['id'], r['name']))

  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ('Damp Squib Quartet',))
  print(answer.fetchone())
reply: The cards are in. fetchone gives a whole row, here a row with one value. Take that value with [0].
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE names
    (id TEXT, name TEXT)''')
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(f)
      cards = list(rows)
  cards.append({
      'id': '0120',
      'name': "Peg O'Dell"})
  for r in cards:
      db.execute(
        '''INSERT INTO names
           VALUES (?, ?)''',
        (r['id'], r['name']))

  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ('Damp Squib Quartet'))
  print(answer.fetchone()[0])
reply: The comma behind the name is gone. Without it that is a text and no tuple, and each letter counts as a value.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE names
    (id TEXT, name TEXT)''')
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(f)
      cards = list(rows)
  cards.append({
      'id': '0120',
      'name': "Peg O'Dell"})
  for r in cards:
      db.execute(
        '''INSERT INTO names
           VALUES (?, ?)''',
        (r['name'], r['id']))

  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ('Damp Squib Quartet',))
  print(answer.fetchone()[0])
reply: The values go in by place, and the first place is the id.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE names
    (id TEXT, name TEXT)''')
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(f)
      cards = list(rows)
  cards.append({
      'id': '0120',
      'name': "Peg O'Dell"})
  for r in cards:
      db.execute(f"INSERT INTO names VALUES ('{r['id']}', '{r['name']}')")

  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ('Damp Squib Quartet',))
  print(answer.fetchone()[0])
reply: The quote mark in Peg O'Dell ends the text too early, and SQL trips over the rest. Put a ? where a value goes.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE names
    (id TEXT, name TEXT)''')
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(f)
      cards = list(rows)
  cards.append({
      'id': '0120',
      'name': "Peg O'Dell"})
  for r in cards:
      db.execute(
        '''INSERT INTO names
           VALUES (?, ?)''',
        r['id'], r['name'])

  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ('Damp Squib Quartet',))
  print(answer.fetchone()[0])
reply: execute takes two things: the SQL, and one tuple. Put the two values in round brackets of their own.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE names
    (id TEXT, name TEXT)''')
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(f)
      cards = list(rows)
  cards.append({
      'id': '0120',
      'name': "Peg O'Dell"})
  for r in cards:
      db.execute(
        '''INSERT INTO names
           VALUES (?, ?)''',
        (r['id'], r['name']))

  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ('Damp Squib Quartet',))
  print(answer.fetchone[0])
reply: fetchone needs its round brackets first. The [0] comes behind them.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE names
    (id TEXT, name TEXT)''')
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(f)
      cards = list(rows)
  cards.append({
      'id': '0120',
      'name': "Peg O'Dell"})
  for r in cards:
      db.execute(
        '''INSERT INTO names
           VALUES (?, ?)''',
        r)

  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ('Damp Squib Quartet',))
  print(answer.fetchone()[0])
reply: r is the whole card, with more than two values. Make a tuple of the id and the name.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE names
    (id TEXT, name TEXT)''')
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(f)
      cards = list(rows)
  cards.append({
      'id': '0120',
      'name': "Peg O'Dell"})
  for r in cards:
      db.execute(
        '''INSERT INTO names
           VALUES (?)''',
        (r['id'], r['name']))

  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ('Damp Squib Quartet',))
  print(answer.fetchone()[0])
reply: The table has two columns, so it takes two question marks.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE names
    (id TEXT, name TEXT)''')
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(f)
      cards = list(rows)
  cards.append({
      'id': '0120',
      'name': "Peg O'Dell"})
  for r in cards:
      print(r['id'], r['name'])
      db.execute(
        '''INSERT INTO names
           VALUES (?, ?)''',
        (r['id'], r['name']))

  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ('Damp Squib Quartet',))
  print(answer.fetchone()[0])
reply: The table is filled. Now take the print out of the loop: the task wants the number alone.
expect:
  2
```
# load.twice
Snowflake, for the expert (F2): COPY INTO remembers the files it has loaded for 64 days and skips them; FORCE = TRUE loads them again and can double the rows; MERGE inserts two equal new source rows both, so doubles go out first. Read in the documentation, not run: sql/copy-into-table, ../user-guide/data-load-considerations-load, sql/merge. FACTS.md 7. Not known: what COPY does with a changed file of the same name, so the page says nothing about it.
```python body id=out-and-in
import sqlite3
db = sqlite3.connect(':memory:')
db.execute('''
  CREATE TABLE raw_refs
  (file TEXT, line INTEGER,
   ref TEXT,
   PRIMARY KEY (file, line))''')

def load(name, refs):
    rows = enumerate(
        refs, start=2)
    with db:
        db.execute('''
        DELETE FROM raw_refs
        WHERE file = ?''',
          (name,))
        for line, ref in rows:
            db.execute('''
            INSERT INTO raw_refs
            VALUES (?, ?, ?)''',
              (name, line, ref))

load('april.csv',
     ['H113', 'H141', 'H115'])
load('april.csv',
     ['H113', 'H114'])
for row in db.execute(
      'SELECT * FROM raw_refs'):
    print(row)
```
```output
('april.csv', 2, 'H113')
('april.csv', 3, 'H114')
```
```cell python id=pressed-twice
task: March, then May, and then Fermata steps on the March button again. Give the table a key, and skip what is there already, so that each file has its 12 scans once. The last lines count the rows of each file.
code:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT)''')

  def load(name):
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT INTO raw_scans
              VALUES (?, ?, ?)''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
key:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT,
     PRIMARY KEY (file, line))''')

  def load(name):
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT INTO raw_scans
              VALUES (?, ?, ?)
              ON CONFLICT DO NOTHING''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
accept:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT,
     PRIMARY KEY (file, line))''')

  def load(name):
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT OR IGNORE INTO raw_scans
              VALUES (?, ?, ?)''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
accept:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT,
     UNIQUE (file, line))''')

  def load(name):
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT INTO raw_scans
              VALUES (?, ?, ?)
              ON CONFLICT DO NOTHING''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
accept:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT)''')

  def load(name):
      db.execute('DELETE FROM raw_scans WHERE file = ?', (name,))
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT INTO raw_scans
              VALUES (?, ?, ?)''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT)''')

  def load(name):
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT INTO raw_scans
              VALUES (?, ?, ?)
              ON CONFLICT DO NOTHING''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
reply: That skips a row whose key is there already. This table has no key yet.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT,
     PRIMARY KEY (file, line))''')

  def load(name):
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT INTO raw_scans
              VALUES (?, ?, ?)''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
reply: Now a key that is taken stops the load with an error. Say behind the values what to do then.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT,
     PRIMARY KEY (ref))''')

  def load(name):
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT INTO raw_scans
              VALUES (?, ?, ?)''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
reply: Now a key that is taken stops the load with an error. Say behind the values what to do then.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT PRIMARY KEY)''')

  def load(name):
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT INTO raw_scans
              VALUES (?, ?, ?)
              ON CONFLICT DO NOTHING''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
reply: H105 took two trips, and both are true, so ref is no good as a key. The key of a raw row is its file and its line.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT,
     PRIMARY KEY (ref))''')

  def load(name):
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT INTO raw_scans
              VALUES (?, ?, ?)
              ON CONFLICT DO NOTHING''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
reply: H105 took two trips, and both are true, so ref is no good as a key. The key of a raw row is its file and its line.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT,
     PRIMARY KEY (file, ref))''')

  def load(name):
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT INTO raw_scans
              VALUES (?, ?, ?)
              ON CONFLICT DO NOTHING''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
reply: H105 took two trips, and both are true, so ref is no good as a key. The key of a raw row is its file and its line.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT,
     PRIMARY KEY (line))''')

  def load(name):
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT INTO raw_scans
              VALUES (?, ?, ?)
              ON CONFLICT DO NOTHING''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
reply: May has a line 2, and so has March. A line names a row only together with its file.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT,
     PRIMARY KEY (file))''')

  def load(name):
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT INTO raw_scans
              VALUES (?, ?, ?)
              ON CONFLICT DO NOTHING''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
reply: Now a file may have one row only. The line belongs to the key, too.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT
     PRIMARY KEY (file, line))''')

  def load(name):
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT INTO raw_scans
              VALUES (?, ?, ?)
              ON CONFLICT DO NOTHING''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
reply: The key is a line of its own, so it needs a comma in front.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT,
     PRIMARY KEY (file, line))''')

  def load(name):
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT INTO raw_scans
              ON CONFLICT DO NOTHING
              VALUES (?, ?, ?)''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
reply: The words are right. Their place is behind the values, at the end of the statement.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT)''')

  def load(name):
      db.execute('DELETE FROM raw_scans')
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.DictReader(f)
          for r in rows:
              n = rows.line_num
              db.execute('''
              INSERT INTO raw_scans
              VALUES (?, ?, ?)''',
                (name, n, r['ref']))

  load('store.csv')
  load('store_may.csv')
  load('store.csv')
  for row in db.execute('''
      SELECT file, COUNT(*)
      FROM raw_scans
      GROUP BY file'''):
      print(row)
reply: Each load empties the whole table, so May is gone. Take out only the rows of the file that you load.
expect:
  ('store.csv', 12)
  ('store_may.csv', 12)
```
# load.workshop
```python body id=nephews-file
with open('ludlam.csv',
          encoding='utf-8') as f:
    lines = f.read().splitlines()
for line in lines[:4]:
    print(line)
```
```output
no;piano;customer;start;price
7;P01;Dapplewick School;3/2/2026;45,50
8;P02;Rosa Tamm;3/4/2026;38,00
9;P03;"Bell; Book and Co";3/14/2026;52,00
```
```cell python id=ws2-semicolons
task: Read Mr Ludlam's file, ludlam.csv. Print how many records it has, then the customer of rental 9.
code:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(f))
  print(len(rows))
  print(rows[2])
key:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=';'))
  print(len(rows))
  for r in rows:
      if r['no'] == '9':
          print(r['customer'])
accept:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=';'))
  print(len(rows))
  print(rows[2]['customer'])
reject:
  with open('ludlam.csv', encoding='utf-8') as f:
      rows = [x.split(';') for x in f.read().splitlines()[1:]]
  print(len(rows))
  print(rows[2][2])
reply: That name has a semicolon inside its quote marks. Let the csv tools do the cutting.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=';'))
  print(len(rows))
  for r in rows:
      if r['no'] == 9:
          print(r['customer'])
reply: Everything in a file is text, so no number is equal to it. Compare with '9'.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f))
  print(len(rows))
  for r in rows:
      if r['no'] == '9':
          print(r['customer'])
reply: The reader still cuts at commas, so there is no column of that name. Say which sign stands between the values.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, ';'))
  print(len(rows))
  for r in rows:
      if r['no'] == '9':
          print(r['customer'])
reply: The sign needs its name in front: delimiter=. Without it, DictReader takes it for the names of the columns.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=','))
  print(len(rows))
  for r in rows:
      if r['no'] == '9':
          print(r['customer'])
reply: The sign between the values is the semicolon here. The comma belongs to the prices.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=';'))
  print(len(rows))
  print(rows[2])
reply: The record is the right one, and it is whole now. Print its customer alone.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=';'))
  print(len(rows))
  print(rows[9]['customer'])
reply: Nine records have the places 0 to 8. And a place is not the number of a rental: look at the column no.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=';'))
  print(len(rows))
  print(rows[8]['customer'])
reply: That is the last record, rental 14. A place is not the number of a rental: look at the column no.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=';'))
  print(len(rows))
  for r in rows:
      if r['piano'] == 'P09':
          print(r['customer'])
reply: No piano P09 is in this file. The number of a rental stands in the column no.
expect:
  9
  Bell; Book and Co
```
```cell python id=ws2-gate
task: Finish check_file. It returns two numbers, good records and bad ones. If the header is not the one we want, names and order, it stops with a ValueError.
code:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          for row in rows:
              good += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
key:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          if header != wanted:
              raise ValueError('header')
          for row in rows:
              if len(row) == len(header):
                  good += 1
              else:
                  bad += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
accept:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          if not header == wanted:
              raise ValueError('header')
          for row in rows:
              if len(row) == len(header):
                  good += 1
              else:
                  bad += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
reject:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          if header != wanted:
              print('stopped')
          for row in rows:
              if len(row) == len(header):
                  good += 1
              else:
                  bad += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
reply: It says stopped, and then it goes on. raise really stops.
reject:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          if header != wanted:
              return 0, 0
          for row in rows:
              if len(row) == len(header):
                  good += 1
              else:
                  bad += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
reply: return hands back a value, and the program goes on as if all were well. raise is loud.
reject:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          if header != wanted:
              return 'stopped'
          for row in rows:
              if len(row) == len(header):
                  good += 1
              else:
                  bad += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
reply: return hands back a value, and the program goes on as if all were well. raise is loud.
reject:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          if header != wanted:
              raise ValueError('header')
          for row in rows:
              if len(row) != len(header):
                  good += 1
              else:
                  bad += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
reply: The two numbers have changed places. A good record has as many values as the header has names.
reject:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          if header != wanted:
              raise 'header'
          for row in rows:
              if len(row) == len(header):
                  good += 1
              else:
                  bad += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
reply: raise needs an error, not a bare text. Take a ValueError, with your text in its brackets.
reject:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          if header == wanted:
              raise ValueError('header')
          for row in rows:
              if len(row) == len(header):
                  good += 1
              else:
                  bad += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
reply: Now it stops when the header is the right one. Turn the test round.
reject:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          if len(header) != len(wanted):
              raise ValueError('header')
          for row in rows:
              if len(row) == len(header):
                  good += 1
              else:
                  bad += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
reply: The last header has the right names in another order. Compare the two lists as they are.
reject:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          if set(header) != set(wanted):
              raise ValueError('header')
          for row in rows:
              if len(row) == len(header):
                  good += 1
              else:
                  bad += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
reply: The last header has the right names in another order. Compare the two lists as they are.
reject:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          if sorted(header) != sorted(wanted):
              raise ValueError('header')
          for row in rows:
              if len(row) == len(header):
                  good += 1
              else:
                  bad += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
reply: The last header has the right names in another order. Compare the two lists as they are.
reject:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          if header != wanted:
              raise ValueError('header')
          for row in rows:
              good += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
reply: The header is checked now. Next, count the bad records: H114 and H115 have the wrong number of values.
reject:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          for row in rows:
              if len(row) == len(header):
                  good += 1
              else:
                  bad += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
reply: The counting is right. Now the header: nothing stops the last file yet.
reject:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          if header != wanted:
              raise ValueError('header')
          for row in rows:
              if len(row) >= len(header):
                  good += 1
              else:
                  bad += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
reply: Too many values is as wrong as too few: see 2.5, Nothing falls off the van.
reject:
  import csv

  def check_file(name, wanted):
      good = bad = 0
      with open(
          name, newline='',
          encoding='utf-8-sig'
      ) as f:
          rows = csv.reader(f)
          header = next(rows)
          if header != wanted:
              raise ValueError('header')
          for row in rows:
              if len(row) == len(header):
                  good += 1
      return good, bad

  april = 'desk_new.csv'
  print(check_file('movers.csv',
    ['job', 'no', 'day', 'piano']))
  print(check_file(april,
    ['ref', 'band', 'pieces',
     'out', 'back', 'price']))
  try:
      n = check_file(april,
        ['ref', 'band', 'out',
         'back', 'pieces', 'price'])
      print('loaded', n)
  except ValueError:
      print('stopped')
reply: The bad records are left out of the good ones, and nobody counts them. Add 1 to bad for each.
expect:
  (8, 0)
  (2, 2)
  stopped
```
```cell python id=ws2-corrected
task: The movers send movers.csv again. Job J1 has a new day, and job J8 is gone. Make the new version replace the old one. The last lines print for each file: number of jobs, first day, last job.
code:
  import csv, io, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_moves
    (file TEXT, line INTEGER,
     job TEXT, day TEXT,
     PRIMARY KEY (file, line))''')
  with open('movers.csv',
            encoding='utf-8') as f:
      old = f.read()
  new = old.replace('2026-03-02',
                    '2026-03-01')
  new = new.replace(
    'J8,19,2026-03-28,P09\n', '')
  feb = 'job,day\nF1,2026-02-11\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      for r in rows:
          db.execute('''
          INSERT INTO raw_moves
          VALUES (?, ?, ?, ?)
          ON CONFLICT DO NOTHING''',
            (name, rows.line_num,
             r['job'], r['day']))

  load('movers_feb.csv', feb)
  load('movers.csv', old)
  load('movers.csv', new)
  for row in db.execute('''
      SELECT COUNT(*), MIN(day),
        MAX(job)
      FROM raw_moves
      GROUP BY file'''):
      print(row)
key:
  import csv, io, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_moves
    (file TEXT, line INTEGER,
     job TEXT, day TEXT,
     PRIMARY KEY (file, line))''')
  with open('movers.csv',
            encoding='utf-8') as f:
      old = f.read()
  new = old.replace('2026-03-02',
                    '2026-03-01')
  new = new.replace(
    'J8,19,2026-03-28,P09\n', '')
  feb = 'job,day\nF1,2026-02-11\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      with db:
          db.execute('''
          DELETE FROM raw_moves
          WHERE file = ?''', (name,))
          for r in rows:
              db.execute('''
              INSERT INTO raw_moves
              VALUES (?, ?, ?, ?)''',
                (name, rows.line_num,
                 r['job'], r['day']))

  load('movers_feb.csv', feb)
  load('movers.csv', old)
  load('movers.csv', new)
  for row in db.execute('''
      SELECT COUNT(*), MIN(day),
        MAX(job)
      FROM raw_moves
      GROUP BY file'''):
      print(row)
reject:
  import csv, io, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_moves
    (file TEXT, line INTEGER,
     job TEXT, day TEXT,
     PRIMARY KEY (file, line))''')
  with open('movers.csv',
            encoding='utf-8') as f:
      old = f.read()
  new = old.replace('2026-03-02',
                    '2026-03-01')
  new = new.replace(
    'J8,19,2026-03-28,P09\n', '')
  feb = 'job,day\nF1,2026-02-11\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      for r in rows:
          db.execute('''
          INSERT OR REPLACE INTO raw_moves
          VALUES (?, ?, ?, ?)''',
            (name, rows.line_num,
             r['job'], r['day']))

  load('movers_feb.csv', feb)
  load('movers.csv', old)
  load('movers.csv', new)
  for row in db.execute('''
      SELECT COUNT(*), MIN(day),
        MAX(job)
      FROM raw_moves
      GROUP BY file'''):
      print(row)
reply: J1 has its new day. But J8 is still in the table. Take all rows of the old version out first: see 2.7, Load it twice.
reject:
  import csv, io, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_moves
    (file TEXT, line INTEGER,
     job TEXT, day TEXT,
     PRIMARY KEY (file, line))''')
  with open('movers.csv',
            encoding='utf-8') as f:
      old = f.read()
  new = old.replace('2026-03-02',
                    '2026-03-01')
  new = new.replace(
    'J8,19,2026-03-28,P09\n', '')
  feb = 'job,day\nF1,2026-02-11\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      for r in rows:
          db.execute('''
          INSERT INTO raw_moves
          VALUES (?, ?, ?, ?)
          ON CONFLICT (file, line)
          DO UPDATE SET
          day = excluded.day''',
            (name, rows.line_num,
             r['job'], r['day']))

  load('movers_feb.csv', feb)
  load('movers.csv', old)
  load('movers.csv', new)
  for row in db.execute('''
      SELECT COUNT(*), MIN(day),
        MAX(job)
      FROM raw_moves
      GROUP BY file'''):
      print(row)
reply: J1 has its new day. But J8 is still in the table. Take all rows of the old version out first: see 2.7, Load it twice.
reject:
  import csv, io, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_moves
    (file TEXT, line INTEGER,
     job TEXT, day TEXT)''')
  with open('movers.csv',
            encoding='utf-8') as f:
      old = f.read()
  new = old.replace('2026-03-02',
                    '2026-03-01')
  new = new.replace(
    'J8,19,2026-03-28,P09\n', '')
  feb = 'job,day\nF1,2026-02-11\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      for r in rows:
          db.execute('''
          INSERT INTO raw_moves
          VALUES (?, ?, ?, ?)''',
            (name, rows.line_num,
             r['job'], r['day']))

  load('movers_feb.csv', feb)
  load('movers.csv', old)
  load('movers.csv', new)
  for row in db.execute('''
      SELECT COUNT(*), MIN(day),
        MAX(job)
      FROM raw_moves
      GROUP BY file'''):
      print(row)
reply: Both versions are in the table now. Take the old rows of this file out first.
reject:
  import csv, io, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_moves
    (file TEXT, line INTEGER,
     job TEXT, day TEXT,
     PRIMARY KEY (file, line))''')
  with open('movers.csv',
            encoding='utf-8') as f:
      old = f.read()
  new = old.replace('2026-03-02',
                    '2026-03-01')
  new = new.replace(
    'J8,19,2026-03-28,P09\n', '')
  feb = 'job,day\nF1,2026-02-11\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      for r in rows:
          db.execute('''
          INSERT INTO raw_moves
          VALUES (?, ?, ?, ?)''',
            (name, rows.line_num,
             r['job'], r['day']))

  load('movers_feb.csv', feb)
  load('movers.csv', old)
  load('movers.csv', new)
  for row in db.execute('''
      SELECT COUNT(*), MIN(day),
        MAX(job)
      FROM raw_moves
      GROUP BY file'''):
      print(row)
reply: The key refuses the new version, because the old one is still there. Take the old rows of this file out first.
reject:
  import csv, io, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_moves
    (file TEXT, line INTEGER,
     job TEXT, day TEXT,
     PRIMARY KEY (file, line))''')
  with open('movers.csv',
            encoding='utf-8') as f:
      old = f.read()
  new = old.replace('2026-03-02',
                    '2026-03-01')
  new = new.replace(
    'J8,19,2026-03-28,P09\n', '')
  feb = 'job,day\nF1,2026-02-11\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      with db:
          db.execute('''
          DELETE FROM raw_moves''')
          for r in rows:
              db.execute('''
              INSERT INTO raw_moves
              VALUES (?, ?, ?, ?)''',
                (name, rows.line_num,
                 r['job'], r['day']))

  load('movers_feb.csv', feb)
  load('movers.csv', old)
  load('movers.csv', new)
  for row in db.execute('''
      SELECT COUNT(*), MIN(day),
        MAX(job)
      FROM raw_moves
      GROUP BY file'''):
      print(row)
reply: movers.csv is right, but February is gone. Take out the rows of this one file, not all rows.
reject:
  import csv, io, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_moves
    (file TEXT, line INTEGER,
     job TEXT, day TEXT,
     PRIMARY KEY (file, line))''')
  with open('movers.csv',
            encoding='utf-8') as f:
      old = f.read()
  new = old.replace('2026-03-02',
                    '2026-03-01')
  new = new.replace(
    'J8,19,2026-03-28,P09\n', '')
  feb = 'job,day\nF1,2026-02-11\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      for r in rows:
          db.execute('DELETE FROM raw_moves WHERE file = ?', (name,))
          db.execute('''
          INSERT INTO raw_moves
          VALUES (?, ?, ?, ?)
          ON CONFLICT DO NOTHING''',
            (name, rows.line_num,
             r['job'], r['day']))

  load('movers_feb.csv', feb)
  load('movers.csv', old)
  load('movers.csv', new)
  for row in db.execute('''
      SELECT COUNT(*), MIN(day),
        MAX(job)
      FROM raw_moves
      GROUP BY file'''):
      print(row)
reply: One job is left for each file. The DELETE runs again for every record, so move it in front of the loop.
reject:
  import csv, io, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_moves
    (file TEXT, line INTEGER,
     job TEXT, day TEXT,
     PRIMARY KEY (file, line))''')
  with open('movers.csv',
            encoding='utf-8') as f:
      old = f.read()
  new = old.replace('2026-03-02',
                    '2026-03-01')
  new = new.replace(
    'J8,19,2026-03-28,P09\n', '')
  feb = 'job,day\nF1,2026-02-11\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      for r in rows:
          db.execute('''
          INSERT INTO raw_moves
          VALUES (?, ?, ?, ?)
          ON CONFLICT DO NOTHING''',
            (name, rows.line_num,
             r['job'], r['day']))
      db.execute('DELETE FROM raw_moves WHERE file = ?', (name,))

  load('movers_feb.csv', feb)
  load('movers.csv', old)
  load('movers.csv', new)
  for row in db.execute('''
      SELECT COUNT(*), MIN(day),
        MAX(job)
      FROM raw_moves
      GROUP BY file'''):
      print(row)
reply: The DELETE comes behind the INSERT, so it takes the new rows out as well. First out, then in.
reject:
  import csv, io, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_moves
    (file TEXT, line INTEGER,
     job TEXT, day TEXT,
     PRIMARY KEY (file, line))''')
  with open('movers.csv',
            encoding='utf-8') as f:
      old = f.read()
  new = old.replace('2026-03-02',
                    '2026-03-01')
  new = new.replace(
    'J8,19,2026-03-28,P09\n', '')
  feb = 'job,day\nF1,2026-02-11\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      with db:
          db.execute('''
          DELETE FROM raw_moves
          WHERE file = ?''', (name))
          for r in rows:
              db.execute('''
              INSERT INTO raw_moves
              VALUES (?, ?, ?, ?)''',
                (name, rows.line_num,
                 r['job'], r['day']))

  load('movers_feb.csv', feb)
  load('movers.csv', old)
  load('movers.csv', new)
  for row in db.execute('''
      SELECT COUNT(*), MIN(day),
        MAX(job)
      FROM raw_moves
      GROUP BY file'''):
      print(row)
reply: One value alone still needs its comma to be a tuple: (name,).
reject:
  import csv, io, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_moves
    (file TEXT, line INTEGER,
     job TEXT, day TEXT,
     PRIMARY KEY (file, line))''')
  with open('movers.csv',
            encoding='utf-8') as f:
      old = f.read()
  new = old.replace('2026-03-02',
                    '2026-03-01')
  new = new.replace(
    'J8,19,2026-03-28,P09\n', '')
  feb = 'job,day\nF1,2026-02-11\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      for r in rows:
          db.execute('''
          INSERT INTO raw_moves
          VALUES (?, ?, ?, ?)
          ON CONFLICT DO NOTHING''',
            (name, rows.line_num,
             r['job'], r['day']))

  load('movers_feb.csv', feb)
  load('movers.csv', old)
  db.execute("DELETE FROM raw_moves WHERE job = 'J8'")
  for row in db.execute('''
      SELECT COUNT(*), MIN(day),
        MAX(job)
      FROM raw_moves
      GROUP BY file'''):
      print(row)
reply: That mends J8 by hand, and the next file will have other changes. Let load take the old rows of its file out.
expect:
  (7, '2026-03-01', 'J7')
  (1, '2026-02-11', 'F1')
```
