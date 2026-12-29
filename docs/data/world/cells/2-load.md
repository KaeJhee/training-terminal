# load.raw
```python body id=as-it-came
with open('desk.csv',
          encoding='utf-8') as f:
    lines = f.read().splitlines()
print(lines[0])
print(lines[1][:21])
print(lines[1][21:])
```
```output
ref,band,out,back,pieces,fee
H101,0007,02/03/2026,
06/03/2026,4,64.00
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
reply: Now print the last line, below the number.
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines) - 1)
  print(lines[-1])
reply: The header is a line of the file too, so count it.
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines)
reply: Those are all the lines. Pick the last one by its place.
reject:
  print(13)
  print('512,H109,2026-03-28T08:00Z,1')
reply: Both lines are right. Now let the program read them from store.csv.
needs: Both lines are right. Now let the program read them from store.csv.
  'store.csv'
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
for piece in r.split(','):
    print('split:', piece)
values = next(csv.reader([r]))
for value in values:
    print('csv:', value)
```
```output
split: 0058
split: "Pike
split:  Perch and Sons"
csv: 0058
csv: Pike, Perch and Sons
```
```cell python id=names-on-cards
task: Print the columns id and name of each card in cards.csv, with a colon and a space between them. This program cuts one name in two.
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
      rows = csv.DictReader(f)
  for row in rows:
      print(row['id'] + ': '
            + row['name'])
reply: The file is closed when the indented lines are done. Read the records inside the with.
reject:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
  for row in rows:
      print(row[0] + ': ' + row[1])
reply: The file is closed when the indented lines are done. Read the records inside the with.
reject:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      for row in rows:
          print(row[0] + ': ' + row[1])
reply: csv.reader hands out the header too, and that is no card. DictReader leaves it out for you.
reject:
  print('0007: Dapplewick School')
  print('0012: Damp Squib Quartet')
  print('0012: Damp Squib Quartet')
  print('0031: Little Thunder Brass')
  print('0044: Zoë Arklow Trio')
  print('0058: Pike, Perch and Sons')
  print('44: Zoe Arklow Trio')
  print('0103: Tin Gate Choir')
  print('0103: Tin Gate Choir')
reply: The names are right. Now let the program read them from cards.csv.
needs: The names are right. Now let the program read them from cards.csv.
  'cards.csv'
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
task: Print the first two names of each header. Something hides in front of the first name of store.csv. Get rid of it by reading the files the right way. The page sees only what you print, so leave the last line as it is.
code:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          print(next(rows)[:2])
key:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='utf-8-sig',
                newline='') as f:
          rows = csv.reader(f)
          print(next(rows)[:2])
accept:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='utf_8_sig',
                newline='') as f:
          rows = csv.reader(f)
          print(next(rows)[:2])
reject:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='latin-1',
                newline='') as f:
          rows = csv.reader(f)
          print(next(rows)[:2])
reply: This encoding reads each byte alone, so the one mark became three odd letters. The files are UTF-8, one of them with a mark in front.
reject:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='cp1252',
                newline='') as f:
          rows = csv.reader(f)
          print(next(rows)[:2])
reply: This encoding reads each byte alone, so the one mark became three odd letters. The files are UTF-8, one of them with a mark in front.
reject:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='utf-16',
                newline='') as f:
          rows = csv.reader(f)
          print(next(rows)[:2])
reply: The files are UTF-8. Only the mark in front is new.
reject:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='utf-8-bom',
                newline='') as f:
          rows = csv.reader(f)
          print(next(rows)[:2])
reply: Python has no encoding of that name. Look at the last lines above the task.
reject:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='utf8-sig',
                newline='') as f:
          rows = csv.reader(f)
          print(next(rows)[:2])
reply: Python has no encoding of that name. Look at the last lines above the task.
reject:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='ascii',
                newline='') as f:
          rows = csv.reader(f)
          print(next(rows)[:2])
reply: That is another encoding. The files are UTF-8, one of them with a mark in front.
reject:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          print(next(rows)[1:])
reply: That throws the whole first name away. Only the mark should go.
reject:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          h = next(rows)
          h[0] = h[0][1:]
          print(h[:2])
reply: desk.csv has no mark, so your cut takes the first letter of ref. Let the encoding take the mark away.
reject:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                newline='') as f:
          rows = csv.reader(f)
          print(next(rows)[:2])
reply: Say how the file is written. Without a word about it, Python may take another encoding on another computer.
reject:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='utf-8-sig',
                newline='') as f:
          rows = csv.reader(f)
          for r in rows:
              print(r)
reply: The encoding is right. Now print two names of each header, and nothing else.
reject:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='utf-8-sig',
                newline='') as f:
          rows = csv.reader(f)
          print(next(rows))
reply: The encoding is right. Now print two names of each header, and nothing else.
reject:
  import csv
  for name in ['desk.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          print(next(rows)[:2])
reply: The mark is in store.csv, so leave that file in the list.
reject:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          next(rows)
          print(next(rows)[:2])
reply: Each next fetches one more record. The header is the first one, so call next only once.
reject:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          print(next(rows)[0].strip())
reply: The mark is still there: \ufeff in front of scan. Another encoding takes it away. It is named above the task.
reject:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          rows = csv.reader(f)
          names = next(rows)[:2]
          print([n.lstrip('\ufeff') for n in names])
reply: The names are right. Now let the encoding take the mark away: leave the lines below open as they were.
reject:
  import csv
  for name in ['store.csv',
               'desk.csv']:
      with open(name,
                encoding='utf-8',
                newline='') as f:
          if name == 'store.csv':
              f.read(1)
          rows = csv.reader(f)
          print(next(rows)[:2])
reply: The names are right. Now let the encoding take the mark away: leave the lines below open as they were.
needs: The names are right. Now let the encoding take the mark away: leave the lines below open as they were.
  ) as f:
      rows = csv.reader(f)
      print(next(rows)[:2])
expect:
  ['scan', 'ref']
  ['ref', 'band']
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
      print('missing',
            [c for c in wanted
             if c not in rows])
      print('new',
            [c for c in rows
             if c not in wanted])
reply: rows belongs to the file, and the file is closed here. The names are in header.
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
reject:
  print('desk.csv')
  print('missing', [])
  print('new', [])
  print('desk_new.csv')
  print('missing', ['fee'])
  print('new', ['price'])
reply: The lists are right. Now let the program make them from the header of each file.
needs: The lists are right. Now let the program make them from the header of each file.
  open(name,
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
reply: Nobody keeps the bad ones yet. Put them into their own list.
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
reply: Bad records land in the good list as well. A record goes into one list only.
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
reply: Bad records land in the good list as well. A record goes into one list only.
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
          if row == header:
              good.append(row)
          else:
              bad.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad',
        [r[0] for r in bad])
reply: That asks whether the record repeats the names of the header. Compare the two lengths.
reject:
  import csv
  good, bad = [], []
  with open('desk_new.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      header = next(rows)
      for row in rows:
          if row[5]:
              good.append(row)
          else:
              bad.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad',
        [r[0] for r in bad])
reply: H114 has five values only, so there is no row[5], and Python stops. Count the values with len.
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
          bad.append(row)
  print(len(good), 'good')
  print(len(bad), 'bad',
        [r[0] for r in bad])
reply: The file is closed when the indented lines are done. Read the records inside the with.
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
reject:
  print(2, 'good')
  print(2, 'bad', ['H114', 'H115'])
reply: The report is right. Now let the program count the records in desk_new.csv.
needs: The report is right. Now let the program count the records in desk_new.csv.
  'desk_new.csv'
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
task: A late card comes in. Put the id and the name of each card into the table, in place of printing them. Then print two numbers, without brackets: all cards in the table, and those of Peg O'Dell.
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone())
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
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
      if "'" not in r['name']:
          db.execute(f"INSERT INTO names VALUES ('{r['id']}', '{r['name']}')")

  answer = db.execute(
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
  print(answer.fetchone()[0])
reply: That leaves cards out, and nobody hears of it. All ten belong in the table. With a ?, the name O'Dell does no harm.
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
      if r['name'] == "Peg O'Dell":
          db.execute('INSERT INTO names VALUES (?, ?)', (r['id'], r['name']))

  answer = db.execute(
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
  print(answer.fetchone()[0])
reply: That leaves cards out, and nobody hears of it. All ten belong in the table. With a ?, the name O'Dell does no harm.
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
      n = r['name'].replace("'", '')
      db.execute(f"INSERT INTO names VALUES ('{r['id']}', '{n}')")

  answer = db.execute(
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
  print(answer.fetchone()[0])
reply: That changes the name, and nobody finds Peg O'Dell any more. With a ? the name stays as it is.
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
  print(answer.fetchone()[0])
reply: The INSERT stands below the loop, so it runs once, for the last card alone. Move it into the loop.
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
      pass
  db.execute(
      '''INSERT INTO names
         VALUES (?, ?)''',
      (r['id'], r['name']))

  answer = db.execute(
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
  print(answer.fetchone()[0])
reply: The INSERT stands below the loop, so it runs once, for the last card alone. Move it into the loop.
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
  print(answer.fetchone()[0])
reply: No card goes into the table yet. In the loop, an INSERT has to take the place of the print.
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone())
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
  print(answer.fetchone())
reply: fetchone gives a whole row, here a row with one value. Take that value with [0], both times.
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone())
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
  print(answer.fetchone()[0])
reply: fetchone gives a whole row, here a row with one value. Take that value with [0], both times.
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell"))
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
  print(answer.fetchone()[0])
reply: The quote mark in Peg O'Dell ends the text too early, and SQL trips over it. Put a ? there.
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
  print(answer.fetchone()[0])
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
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
    'SELECT COUNT(*) FROM names')
  print(answer.fetchone()[0])
  answer = db.execute(
    '''SELECT COUNT(*) FROM names
       WHERE name = ?''',
    ("Peg O'Dell",))
  print(answer.fetchone()[0])
reply: The loop still prints every card, and the task wants two numbers alone. Take that print out.
reject:
  print(10)
  print(1)
reply: Both numbers are right. Now let the program ask the table for them.
needs: Both numbers are right. Now let the program ask the table for them.
  .execute(
expect:
  10
  1
```
# load.twice
Snowflake, for the expert (F2): COPY INTO remembers the files it has loaded for 64 days and skips them; FORCE = TRUE loads them again and can double the rows; a file that was modified and staged again under its old name has a new checksum and is loaded again, and COPY INTO only adds rows (the paragraph on FORCE says so); a standard table does not enforce PRIMARY KEY or UNIQUE, a hybrid table does; the syntax of INSERT has no ON CONFLICT and no IGNORE; MERGE inserts two equal new source rows both, so doubles go out first. Read in the documentation on 2026-12-28, not run: sql/copy-into-table, ../user-guide/data-load-considerations-load, constraints-overview, sql/insert, sql/merge.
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
task: March, then May, and then Fermata steps on the March button again. Give the table a key, and skip what is there already. The last lines print how many new rows each press brings, and how many rows there are: the third press must bring 0.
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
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
              INSERT INTO raw_scans
              VALUES (?, ?, ?)
              ON CONFLICT DO NOTHING''',
                (name, n, r['ref']))

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(f'{name} {count() - before}')
  print(count(), 'rows')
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
              VALUES (?, ?, ?)''',
                (name, n, r['ref']))

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
reply: The third press belongs to the task, so leave March in the list twice. The load must put up with it.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT PRIMARY KEY,
     line INTEGER PRIMARY KEY,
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
reply: A table has one primary key only. A key of two columns is written once, at the end: PRIMARY KEY (file, line).
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT, line INTEGER,
     ref TEXT)''')

  def load(name):
      db.execute('DELETE FROM raw_scans WHERE file = ?', (name))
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
reply: One value alone still needs its comma to be a tuple: (name,).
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
              VALUES (?, ?, ?)''',
                (name, n, r['ref']))
      db.execute('DELETE FROM raw_scans WHERE file = ?', (name,))

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
reply: The DELETE belongs in front of the loop: first the old rows out, then the new ones in.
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
              VALUES (?, ?, ?)''',
                (name, n, r['ref']))

  def count():
      answer = db.execute('''
        SELECT COUNT(DISTINCT line)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
reply: The last lines only count the rows, so leave them as they are. The table needs the change.
reject:
  import csv, sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('''
    CREATE TABLE raw_scans
    (file TEXT UNIQUE,
     line INTEGER UNIQUE,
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
reply: May has a line 2, and so has March. A line names a row only together with its file.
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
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

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
  print(count(), 'rows')
reply: Each load empties the whole table, the rows of the other file too. Take out only the rows of the file that you load.
reject:
  for name, n in [('store.csv', 12),
                  ('store_may.csv', 12),
                  ('store.csv', 0)]:
      print(name, n)
  print(24, 'rows')
reply: The numbers are right. Now let the program count them: put the last lines back as they were.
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
              VALUES (?, ?, ?)''',
                (name, n, r['ref']))

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, 0 if before == 24 else 12)
  print(count(), 'rows')
reply: Nothing in the table says yet that a row may come only once. It needs a key.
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
              VALUES (?, ?, ?)
              ON CONFLICT DO NOTHING''',
                (name, n, r['ref']))

  def count():
      answer = db.execute('''
        SELECT COUNT(*)
        FROM raw_scans''')
      return answer.fetchone()[0]

  for name in ['store.csv',
               'store_may.csv',
               'store.csv']:
      before = count()
      load(name)
      print(name, count() - before)
reply: The program ends with the number of rows. Put its last line back.
needs: The numbers are right. Now let the program count them: put the last lines back as they were.
  = count()
expect:
  store.csv 12
  store_may.csv 12
  store.csv 0
  24 rows
```
# load.workshop
```python body id=nephews-file
with open('ludlam.csv',
          encoding='utf-8') as f:
    lines = f.read().splitlines()
print(lines[0])
print(lines[2])
```
```output
no;piano;customer;start;price
8;P02;Rosa Tamm;3/4/2026;38,00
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
  print(rows[0])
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
            newline='',
            delimiter=';') as f:
      rows = list(csv.DictReader(f))
  print(len(rows))
  print(rows[0])
reply: open does not know the word delimiter, so Python stops. It belongs to the reader, behind f.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, sep=';'))
  print(len(rows))
  for r in rows:
      if r['no'] == '9':
          print(r['customer'])
reply: The reader does not know the word sep, which other tools use. Here it is delimiter.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.DictReader(
          f, delimiter=';')
  print(len(rows))
  for r in rows:
      if r['no'] == '9':
          print(r['customer'])
reply: A reader hands out one record at a time, and has no length. list makes a list of the records.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.reader(
          f, delimiter=';'))
  print(len(rows))
  for r in rows:
      if r[0] == '9':
          print(r[2])
reply: Ten? csv.reader counts the header as a record, too. DictReader takes it out.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=';'))
  print(len(rows))
  for r in rows:
      print(r['customer'])
reply: The loop prints something for every record. Ask first whether its no is the one you want.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter='\t'))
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
  print(rows[0]['customer'])
reply: That record is another rental. The number of a rental stands in the column no, so look there.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=';'))
  print(len(rows))
  print(rows[0])
reply: That record is another rental. The number of a rental stands in the column no, so look there.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=';'))
  print(len(rows))
  print(rows['9']['customer'])
reply: rows is a list, so its square brackets take a place. Look at the column no of each record.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=';'))
  print(len(rows))
  for r in rows:
      if r['no'] == '9':
          print(r['name'])
reply: There is no such column. The first line of the file has the names: no, piano, customer, start, price.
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
reply: That is a whole record. Print its customer alone.
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=';'))
  print(len(rows))
  print(rows[9]['customer'])
reply: Nine records have the places 0 to 8. A place is no rental number: look at the column no.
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
reject:
  print(9)
  print('Bell; Book and Co')
reply: Both lines are right. Now let the program read them from ludlam.csv.
needs: Both lines are right. Now let the program read them from ludlam.csv.
  'ludlam.csv'
expect:
  9
  Bell; Book and Co
```
```cell python id=ws2-gate
task: Finish check_file. It returns two numbers, good and bad records. If the header is not the one we want, names and order, it stops with a ValueError.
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
reply: Next, count the bad records: H114 and H115 have the wrong number of values.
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
reply: Nothing stops the last file yet. If the header is not the one we want, raise a ValueError.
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
              pass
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
reply: Nothing stops the last file yet. If the header is not the one we want, raise a ValueError.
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
              if row == header:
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
reply: That asks whether the record repeats the names of the header. Compare the two lengths.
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
          assert header == wanted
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
reply: assert stops the program with an AssertionError. The last lines wait for a ValueError, so raise that one.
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
              raise KeyError('header')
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
reply: The last lines wait for a ValueError. Any other error goes past them, and the whole program stops.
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
reply: Nobody counts the bad records yet. Add 1 to bad for each of them.
reject:
  print((8, 0))
  print((2, 2))
  print('stopped')
reply: The lines are right. Now let check_file make them: put the calls at the end back as they were.
needs: The lines are right. Now let check_file make them: put the calls at the end back as they were.
  check_file(april,
expect:
  (8, 0)
  (2, 2)
  stopped
```
```cell python id=ws2-corrected
task: The movers send movers.csv again: J1 has a new day, and J8 is gone. Make the new version replace the old one, and keep April. Each load prints what is in the table: number of jobs, first day, last job.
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
  apr = 'job,day\nA1,2026-04-02\n'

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

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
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
  apr = 'job,day\nA1,2026-04-02\n'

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

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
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
  apr = 'job,day\nA1,2026-04-02\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      for r in rows:
          db.execute('''
          INSERT OR REPLACE INTO raw_moves
          VALUES (?, ?, ?, ?)''',
            (name, rows.line_num,
             r['job'], r['day']))

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
reply: J8 is not in the new version, so J8 stays. In front of the loop, take out all rows of the file.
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
  apr = 'job,day\nA1,2026-04-02\n'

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

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
reply: J8 is not in the new version, so J8 stays. In front of the loop, take out all rows of the file.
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
  apr = 'job,day\nA1,2026-04-02\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      for r in rows:
          db.execute('''
          INSERT INTO raw_moves
          VALUES (?, ?, ?, ?)''',
            (name, rows.line_num,
             r['job'], r['day']))

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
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
  apr = 'job,day\nA1,2026-04-02\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      for r in rows:
          db.execute('''
          INSERT INTO raw_moves
          VALUES (?, ?, ?, ?)''',
            (name, rows.line_num,
             r['job'], r['day']))

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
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
  apr = 'job,day\nA1,2026-04-02\n'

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

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
reply: April goes out as well. Take out the rows of this one file, not all rows.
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
  apr = 'job,day\nA1,2026-04-02\n'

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

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
reply: The DELETE runs again for every record, and takes out the rows before it. Move it in front of the loop.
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
  apr = 'job,day\nA1,2026-04-02\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      for r in rows:
          db.execute('''
          DELETE FROM raw_moves
          WHERE file = ?''', (name,))
          db.execute('''
          INSERT INTO raw_moves
              VALUES (?, ?, ?, ?)''',
                (name, rows.line_num,
                 r['job'], r['day']))

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
reply: The DELETE runs again for every record, and takes out the rows before it. Move it in front of the loop.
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
  apr = 'job,day\nA1,2026-04-02\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      for r in rows:
          db.execute('DELETE FROM raw_moves WHERE file = ? AND job = ?', (name, r['job']))
          db.execute('''
          INSERT INTO raw_moves
          VALUES (?, ?, ?, ?)
          ON CONFLICT DO NOTHING''',
            (name, rows.line_num,
             r['job'], r['day']))

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
reply: J8 is not in the new version, so J8 stays. In front of the loop, take out all rows of the file.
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
  apr = 'job,day\nA1,2026-04-02\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      with db:
          db.execute('''
          DELETE FROM raw_moves
          WHERE file = 'movers.csv'
          ''')
          for r in rows:
              db.execute('''
              INSERT INTO raw_moves
              VALUES (?, ?, ?, ?)''',
                (name, rows.line_num,
                 r['job'], r['day']))

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
reply: That takes March out when April comes in, too. Take out the rows of the file that is loaded now: name.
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
  apr = 'job,day\nA1,2026-04-02\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      with db:
          db.execute('''
          DELETE FROM raw_moves
          WHERE file = 'name' ''')
          for r in rows:
              db.execute('''
              INSERT INTO raw_moves
              VALUES (?, ?, ?, ?)''',
                (name, rows.line_num,
                 r['job'], r['day']))

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
reply: SQL does not know the names of your program. Put a ? there, and the value behind the SQL.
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
  apr = 'job,day\nA1,2026-04-02\n'

  def load(name, text):
      rows = csv.DictReader(
        io.StringIO(text))
      with db:
          db.execute('''
          DELETE FROM raw_moves
          WHERE file = name ''')
          for r in rows:
              db.execute('''
              INSERT INTO raw_moves
              VALUES (?, ?, ?, ?)''',
                (name, rows.line_num,
                 r['job'], r['day']))

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
reply: SQL does not know the names of your program. Put a ? there, and the value behind the SQL.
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
  apr = 'job,day\nA1,2026-04-02\n'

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

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers_new.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
reply: The new version came under the old name, so leave it that way. load knows the old rows by it.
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
  apr = 'job,day\nA1,2026-04-02\n'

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

  for name, text in [
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
reply: The old version has come in already, so leave it in the list. The load must put up with it.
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
  apr = 'job,day\nA1,2026-04-02\n'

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

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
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
  apr = 'job,day\nA1,2026-04-02\n'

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

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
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
  apr = 'job,day\nA1,2026-04-02\n'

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

  for name, text in [
      ('movers.csv', old),
      ('movers_apr.csv', apr),
      ('movers.csv', new)]:
      load(name, text)
      db.execute("DELETE FROM raw_moves WHERE job = 'J8'")
      answer = db.execute('''
        SELECT COUNT(*), MIN(day),
          MAX(job)
        FROM raw_moves''')
      print(answer.fetchone())
reply: That mends J8 by hand, and the next file has other changes. Let load take out the old rows of its file.
reject:
  print((8, '2026-03-02', 'J8'))
  print((9, '2026-03-02', 'J8'))
  print((8, '2026-03-01', 'J7'))
reply: The lines are right. Now let the table give them: put the last lines back as they were.
needs: The lines are right. Now let the table give them: put the last lines back as they were.
  answer.fetchone()
expect:
  (8, '2026-03-02', 'J8')
  (9, '2026-03-02', 'J8')
  (8, '2026-03-01', 'J7')
```
