# load.raw
```python body id=as-it-came
with open('desk.csv', encoding='utf-8') as f:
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
  with open('desk.csv', encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
key:
  with open('store.csv', encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[-1])
reject:
  with open('store.csv', encoding='utf-8') as f:
      lines = f.read()
  print(len(lines))
  print(lines[-1])
reply: Without splitlines you have one long text, so you count its letters.
reject:
  with open('store.csv', encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[12:])
reply: That is a list with one line in it. Take the line itself: lines[-1].
expect:
  13
  512,H109,2026-03-28T08:00Z,1
```
```python body id=p-number-or-text
print(int('0007'), '0007' == '7')
```
```output
7 False
```
# load.records
```python body id=comma-inside
import csv
line = '0058,"Pike, Perch and Sons",555-0105'
print(line.split(','))
print(next(csv.reader([line])))
```
```output
['0058', '"Pike', ' Perch and Sons"', '555-0105']
['0058', 'Pike, Perch and Sons', '555-0105']
```
```cell python id=names-on-cards
task: Print the id and the name of each card in cards.csv, with a colon between them. This program cuts one name in two.
code:
  with open('cards.csv', encoding='utf-8') as f:
      for line in f.read().splitlines()[1:]:
          bits = line.split(',')
          print(bits[0] + ': ' + bits[1])
key:
  import csv
  with open('cards.csv', encoding='utf-8',
            newline='') as f:
      for row in csv.DictReader(f):
          print(row['id'] + ': ' + row['name'])
accept:
  import csv
  with open('cards.csv', encoding='utf-8', newline='') as f:
      rows = csv.reader(f)
      next(rows)
      for row in rows:
          print(row[0] + ': ' + row[1])
reject:
  import csv
  with open('cards.csv', encoding='utf-8', newline='') as f:
      for row in csv.reader(f):
          print(row[0] + ': ' + row[1])
reply: The names are whole now. But the header is not a card. DictReader keeps it apart.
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
  with open('store.csv', encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows))
key:
  import csv
  with open('store.csv', encoding='utf-8-sig',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows))
reject:
  import csv
  with open('store.csv', encoding='latin-1', newline='') as f:
      rows = csv.reader(f)
      print(next(rows))
reply: latin-1 never complains, and never helps. Now one mark is three odd letters.
reject:
  import csv
  with open('store.csv', encoding='utf-8', newline='') as f:
      rows = csv.reader(f)
      print(next(rows)[1:])
reply: That throws the whole column scan away.
expect:
  ['scan', 'ref', 'left_at', 'pieces']
```
# load.header
```python body id=by-name
import csv
with open('desk_new.csv', encoding='utf-8',
          newline='') as f:
    first = next(csv.reader(f))
print(first)
```
```output
['ref', 'band', 'pieces', 'out', 'back', 'price']
```
```cell python id=what-moved
task: Compare the header of desk_new.csv with the list we expect. Print the names that are missing, then the names that are new.
code:
  import csv
  wanted = ['ref', 'band', 'out',
            'back', 'pieces', 'fee']
  with open('desk_new.csv', encoding='utf-8',
            newline='') as f:
      header = next(csv.reader(f))
  print('missing', [])
  print('new', [])
key:
  import csv
  wanted = ['ref', 'band', 'out',
            'back', 'pieces', 'fee']
  with open('desk_new.csv', encoding='utf-8',
            newline='') as f:
      header = next(csv.reader(f))
  print('missing', [c for c in wanted if c not in header])
  print('new', [c for c in header if c not in wanted])
accept:
  import csv
  wanted = ['ref', 'band', 'out', 'back', 'pieces', 'fee']
  with open('desk_new.csv', encoding='utf-8', newline='') as f:
      header = next(csv.reader(f))
  print('missing', sorted(set(wanted) - set(header)))
  print('new', sorted(set(header) - set(wanted)))
reject:
  import csv
  wanted = ['ref', 'band', 'out', 'back', 'pieces', 'fee']
  with open('desk_new.csv', encoding='utf-8', newline='') as f:
      header = next(csv.reader(f))
  print('missing', [w for w, h in zip(wanted, header) if w != h])
  print('new', [h for w, h in zip(wanted, header) if w != h])
reply: That compares place by place. A column that only moved is not missing.
reject:
  import csv
  wanted = ['ref', 'band', 'out', 'back', 'pieces', 'fee']
  with open('desk_new.csv', encoding='utf-8', newline='') as f:
      header = next(csv.reader(f))
  print('missing', [c for c in header if c not in wanted])
  print('new', [c for c in wanted if c not in header])
reply: The two lists have changed places. Missing means: wanted, and not there.
expect:
  missing ['fee']
  new ['price']
```
# load.count
```python body id=quiet-reader
import csv
with open('desk_new.csv', encoding='utf-8',
          newline='') as f:
    for row in csv.DictReader(f):
        print(row['ref'], row['price'], row.get(None))
```
```output
H113 30.00 None
H114 None None
H115 1 ['240.00']
H116 54.00 None
```
```python body id=p-same-length
header = ['ref', 'band', 'price']
rows = [['H1', '0007', '30.00'],
        ['H2', '0012'],
        ['H3', '0031', '1', '240.00']]
for row in rows:
    print(len(row) == len(header))
```
```output
True
False
False
```
```cell python id=in-is-out
task: Two records of desk_new.csv have the wrong number of fields. Sort them out: print how many are good, how many are bad, and the refs of the bad ones.
code:
  import csv
  good, bad = [], []
  with open('desk_new.csv', encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          good.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad', [r[0] for r in bad])
key:
  import csv
  good, bad = [], []
  with open('desk_new.csv', encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          if len(row) == len(header):
              good.append(row)
          else:
              bad.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad', [r[0] for r in bad])
reject:
  import csv
  good, bad = [], []
  with open('desk_new.csv', encoding='utf-8', newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          if len(row) >= len(header):
              good.append(row)
          else:
              bad.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad', [r[0] for r in bad])
reply: Too many fields is as wrong as too few. H115 lost its quote marks, and its price fell in two.
reject:
  import csv
  good, bad = [], []
  with open('desk_new.csv', encoding='utf-8', newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          if len(row) == len(header):
              good.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad', [r[0] for r in bad])
reply: Two went in the bin, and nobody noticed. Keep the bad ones too.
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
      'INSERT INTO scans VALUES (?, ?)',
      row)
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
task: Put the id and the name of each card of cards.csv into the table. Then print how many cards the Damp Squib Quartet has: the number alone.
code:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE names
    (id TEXT, name TEXT)''')
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(f):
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
      for r in csv.DictReader(f):
          db.execute(
            'INSERT INTO names VALUES (?, ?)',
            (r['id'], r['name']))

  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ('Damp Squib Quartet',))
  print(answer.fetchone()[0])
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('CREATE TABLE names (id TEXT, name TEXT)')
  with open('cards.csv', encoding='utf-8', newline='') as f:
      for r in csv.DictReader(f):
          db.execute('INSERT INTO names VALUES (?, ?)', (r['id'], r['name']))
  answer = db.execute('SELECT COUNT(*) FROM names WHERE name = ?', ('Damp Squib Quartet',))
  print(answer.fetchone())
reply: The cards are in. fetchone gives a whole row, here a row with one value. Take that value with [0].
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('CREATE TABLE names (id TEXT, name TEXT)')
  with open('cards.csv', encoding='utf-8', newline='') as f:
      for r in csv.DictReader(f):
          db.execute('INSERT INTO names VALUES (?, ?)', (r['id'], r['name']))
  answer = db.execute('SELECT COUNT(*) FROM names WHERE name = ?', ('Damp Squib Quartet'))
  print(answer.fetchone()[0])
reply: The comma behind the name is gone. Without it that is a text and no tuple, and each letter counts as a value.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('CREATE TABLE names (id TEXT, name TEXT)')
  with open('cards.csv', encoding='utf-8', newline='') as f:
      for r in csv.DictReader(f):
          db.execute('INSERT INTO names VALUES (?, ?)', (r['name'], r['id']))
  answer = db.execute('SELECT COUNT(*) FROM names WHERE name = ?', ('Damp Squib Quartet',))
  print(answer.fetchone()[0])
reply: The values go in by place, and the first place is the id.
expect:
  2
```
# load.twice
```python body id=out-and-in
import sqlite3
db = sqlite3.connect(':memory:')
db.execute('''CREATE TABLE raw_refs
  (file TEXT, line INTEGER, ref TEXT,
   PRIMARY KEY (file, line))''')

def load(name, refs):
    with db:
        db.execute(
          'DELETE FROM raw_refs WHERE file = ?',
          (name,))
        for line, ref in enumerate(refs, 2):
            db.execute(
              'INSERT INTO raw_refs VALUES (?, ?, ?)',
              (name, line, ref))

load('april.csv', ['H113', 'H141', 'H115'])
load('april.csv', ['H113', 'H114'])
for row in db.execute('SELECT * FROM raw_refs'):
    print(row)
```
```output
('april.csv', 2, 'H113')
('april.csv', 3, 'H114')
```
```cell python id=pressed-twice
task: Fermata has stepped on the button again, so the file is loaded twice. Give the table a key and skip what is there already, so that 12 scans stay 12.
code:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT)''')

  def load(path):
      with open(path,
                encoding='utf-8-sig',
                newline='') as f:
          rows = csv.DictReader(f)
          for r in rows:
              db.execute(
                '''INSERT INTO raw_scans
                   VALUES (?, ?, ?)''',
                (path, rows.line_num,
                 r['ref']))

  load('store.csv')
  load('store.csv')
  answer = db.execute(
    'SELECT COUNT(*) FROM raw_scans')
  print(answer.fetchone()[0])
key:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT,
     PRIMARY KEY (file, line))''')

  def load(path):
      with open(path,
                encoding='utf-8-sig',
                newline='') as f:
          rows = csv.DictReader(f)
          for r in rows:
              db.execute(
                '''INSERT INTO raw_scans
                   VALUES (?, ?, ?)
                   ON CONFLICT DO NOTHING''',
                (path, rows.line_num,
                 r['ref']))

  load('store.csv')
  load('store.csv')
  answer = db.execute(
    'SELECT COUNT(*) FROM raw_scans')
  print(answer.fetchone()[0])
accept:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('CREATE TABLE raw_scans (file TEXT, line INTEGER, ref TEXT)')
  def load(path):
      db.execute('DELETE FROM raw_scans WHERE file = ?', (path,))
      with open(path, encoding='utf-8-sig', newline='') as f:
          rows = csv.DictReader(f)
          for r in rows:
              db.execute('INSERT INTO raw_scans VALUES (?, ?, ?)', (path, rows.line_num, r['ref']))
  load('store.csv')
  load('store.csv')
  print(db.execute('SELECT COUNT(*) FROM raw_scans').fetchone()[0])
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('CREATE TABLE raw_scans (file TEXT, line INTEGER, ref TEXT)')
  def load(path):
      with open(path, encoding='utf-8-sig', newline='') as f:
          rows = csv.DictReader(f)
          for r in rows:
              db.execute('INSERT INTO raw_scans VALUES (?, ?, ?) ON CONFLICT DO NOTHING', (path, rows.line_num, r['ref']))
  load('store.csv')
  load('store.csv')
  print(db.execute('SELECT COUNT(*) FROM raw_scans').fetchone()[0])
reply: That skips a row whose key is there already. This table has no key yet.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('CREATE TABLE raw_scans (file TEXT, line INTEGER, ref TEXT, PRIMARY KEY (file, line))')
  def load(path):
      with open(path, encoding='utf-8-sig', newline='') as f:
          rows = csv.DictReader(f)
          for r in rows:
              db.execute('INSERT INTO raw_scans VALUES (?, ?, ?)', (path, rows.line_num, r['ref']))
  load('store.csv')
  load('store.csv')
  print(db.execute('SELECT COUNT(*) FROM raw_scans').fetchone()[0])
reply: The key is right, and now the second load stops with an error. Say what to do then: ON CONFLICT DO NOTHING.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('CREATE TABLE raw_scans (file TEXT, line INTEGER, ref TEXT, PRIMARY KEY (ref))')
  def load(path):
      with open(path, encoding='utf-8-sig', newline='') as f:
          rows = csv.DictReader(f)
          for r in rows:
              db.execute('INSERT INTO raw_scans VALUES (?, ?, ?) ON CONFLICT DO NOTHING', (path, rows.line_num, r['ref']))
  load('store.csv')
  load('store.csv')
  print(db.execute('SELECT COUNT(*) FROM raw_scans').fetchone()[0])
reply: One scan is gone. H105 took two trips, and both are true. The key of a raw row is its file and line.
expect:
  12
```
# load.workshop
```python body id=nephews-file
with open('ludlam.csv', encoding='utf-8') as f:
    for line in f.read().splitlines()[:4]:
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
  with open('ludlam.csv', encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(f))
  print(len(rows))
  print(rows[2])
key:
  import csv
  with open('ludlam.csv', encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(f, delimiter=';'))
  print(len(rows))
  for r in rows:
      if r['no'] == '9':
          print(r['customer'])
accept:
  import csv
  with open('ludlam.csv', encoding='utf-8', newline='') as f:
      rows = list(csv.DictReader(f, delimiter=';'))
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
  with open('ludlam.csv', encoding='utf-8', newline='') as f:
      rows = list(csv.DictReader(f, delimiter=';'))
  print(len(rows))
  for r in rows:
      if r['no'] == 9:
          print(r['customer'])
reply: Everything in a file is text. Compare with '9'.
expect:
  9
  Bell; Book and Co
```
```cell python id=ws2-gate
task: Finish check_file. It returns the number of good records and of bad ones, and stops with a ValueError when the header is not the one we want.
code:
  import csv

  def check_file(path, wanted):
      good = bad = 0
      with open(path, encoding='utf-8-sig',
                newline='') as f:
          rows = csv.reader(f)
          header = next(rows)
          for row in rows:
              good += 1
      return good, bad

  print(check_file('movers.csv',
        ['job', 'no', 'day', 'piano']))
  print(check_file('desk_new.csv',
        ['ref', 'band', 'pieces',
         'out', 'back', 'price']))
  try:
      check_file('desk_new.csv', ['ref', 'band'])
  except ValueError:
      print('stopped')
key:
  import csv

  def check_file(path, wanted):
      good = bad = 0
      with open(path, encoding='utf-8-sig',
                newline='') as f:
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

  print(check_file('movers.csv',
        ['job', 'no', 'day', 'piano']))
  print(check_file('desk_new.csv',
        ['ref', 'band', 'pieces',
         'out', 'back', 'price']))
  try:
      check_file('desk_new.csv', ['ref', 'band'])
  except ValueError:
      print('stopped')
reject:
  import csv
  def check_file(path, wanted):
      good = bad = 0
      with open(path, encoding='utf-8-sig', newline='') as f:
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
  print(check_file('movers.csv', ['job', 'no', 'day', 'piano']))
  print(check_file('desk_new.csv', ['ref', 'band', 'pieces', 'out', 'back', 'price']))
  try:
      print(check_file('desk_new.csv', ['ref', 'band']))
  except ValueError:
      print('stopped')
reply: It says stopped, and then it goes on. raise really stops.
expect:
  (8, 0)
  (2, 2)
  stopped
```
```cell python id=ws2-corrected
task: The movers send movers.csv again. Job J1 has a new day, and job J8 is gone. Load the new version so that it replaces the old one. The last lines print the number of jobs, the first day and the last job.
code:
  import csv, io, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE raw_moves
    (file TEXT, line INTEGER, job TEXT,
     day TEXT, PRIMARY KEY (file, line))''')
  with open('movers.csv',
            encoding='utf-8') as f:
      old = f.read()
  new = old.replace('2026-03-02', '2026-03-01')
  new = new.replace(
    'J8,19,2026-03-28,P09\n', '')

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      for r in rows:
          db.execute(
            '''INSERT INTO raw_moves
               VALUES (?, ?, ?, ?)
               ON CONFLICT DO NOTHING''',
            (name, rows.line_num,
             r['job'], r['day']))

  load('movers.csv', old)
  load('movers.csv', new)
  for row in db.execute(
      '''SELECT COUNT(*), MIN(day),
           MAX(job) FROM raw_moves'''):
      print(row)
key:
  import csv, io, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE raw_moves
    (file TEXT, line INTEGER, job TEXT,
     day TEXT, PRIMARY KEY (file, line))''')
  with open('movers.csv',
            encoding='utf-8') as f:
      old = f.read()
  new = old.replace('2026-03-02', '2026-03-01')
  new = new.replace(
    'J8,19,2026-03-28,P09\n', '')

  def load(name, text):
      with db:
          db.execute(
            '''DELETE FROM raw_moves
               WHERE file = ?''', (name,))
          rows = csv.DictReader(
            io.StringIO(text))
          for r in rows:
              db.execute(
                '''INSERT INTO raw_moves
                   VALUES (?, ?, ?, ?)''',
                (name, rows.line_num,
                 r['job'], r['day']))

  load('movers.csv', old)
  load('movers.csv', new)
  for row in db.execute(
      '''SELECT COUNT(*), MIN(day),
           MAX(job) FROM raw_moves'''):
      print(row)
reject:
  import csv, io, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('CREATE TABLE raw_moves (file TEXT, line INTEGER, job TEXT, day TEXT)')
  with open('movers.csv', encoding='utf-8') as f:
      old = f.read()
  new = old.replace('2026-03-02', '2026-03-01').replace('J8,19,2026-03-28,P09\n', '')
  def load(name, text):
      rows = csv.DictReader(io.StringIO(text))
      for r in rows:
          db.execute('INSERT INTO raw_moves VALUES (?, ?, ?, ?)', (name, rows.line_num, r['job'], r['day']))
  load('movers.csv', old)
  load('movers.csv', new)
  print(db.execute('SELECT COUNT(*), MIN(day), MAX(job) FROM raw_moves').fetchone())
reply: Both versions are in the table now. Take the old rows of this file out first.
reject:
  import csv, io, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('CREATE TABLE raw_moves (file TEXT, line INTEGER, job TEXT, day TEXT, PRIMARY KEY (file, line))')
  with open('movers.csv', encoding='utf-8') as f:
      old = f.read()
  new = old.replace('2026-03-02', '2026-03-01').replace('J8,19,2026-03-28,P09\n', '')
  def load(name, text):
      rows = csv.DictReader(io.StringIO(text))
      for r in rows:
          db.execute('INSERT OR REPLACE INTO raw_moves VALUES (?, ?, ?, ?)', (name, rows.line_num, r['job'], r['day']))
  load('movers.csv', old)
  load('movers.csv', new)
  print(db.execute('SELECT COUNT(*), MIN(day), MAX(job) FROM raw_moves').fetchone())
reply: J1 has its new day. But J8 is no longer in the file, and still in the table. Take all rows of the old version out first: see 2.7, Load it twice.
expect:
  (7, '2026-03-01', 'J7')
```
