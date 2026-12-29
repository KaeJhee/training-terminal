## Keep what arrived {#load.raw}

Winnie Wimpernel hires out musical instruments. She books each hire in a system called the Desk. Her father Cuthbert has the storeroom. His system is the Store, a scanner that beeps when a case leaves. Each of them sends you a file for March, and you have to load both.

This chapter is Python. Read chapters 1 to 3 of the <<sec:python:beg.program|Python book>> first. Then <<sec:python:int.comprehensions>>, <<sec:python:int.records>>, <<sec:python:exp.exceptions>> and <<sec:python:exp.enumerate>>. From this book you need <<sec:data:tables.once>> and <<sec:data:tables.keys>>.

A file has a name, and it stays when the program ends. These files hold text. Look at one before you do anything with it:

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

`open` opens the file, and `f` is your name for it. `with` closes it again when the indented lines are done. `encoding` says how the letters are stored: more in <<sec:data:load.encoding>>.

`read()` gives you the whole file as one long text. `splitlines()` cuts it into a list of lines. `lines[:4]` is <<sec:python:ama.strings|a piece of the list>>, the first four. Line 1 is the header, the names of the columns. The column `ref` holds the number of a hire, such as H101.

### Three layers

Never repair the file itself. It goes into the [[raw-layer|raw layer]] as it came, and nobody changes it there. Repairs go into a second layer, called [[staging]]. The clean tables are the third.

```widget scene id=three-layers
title: The first layer stays
step: The file goes into raw, as it came.
  tile raw "as it came" new
step: Repairs make a new layer. Raw stays as it was.
  tile raw "as it came"
  tile staging "tidied, faults marked" new
step: What passes goes on into the clean tables.
  tile raw "as it came"
  tile staging "tidied, faults marked"
  tile clean "good rows only" new
step: A rule was wrong? Mend it, and build both again from raw.
  tile raw "as it came" read
  tile staging "built again" write
  tile clean "built again" write
```

Why so strict? Sooner or later one of your rules will be wrong. Then you mend the rule, and raw is your way back. If you had painted over the file, there would be none.

### Everything is text at first

In raw, every value stays a text, numbers too. A number made too early can lose something. The school, for one, has card number 0007.

```widget predict id=p-number-or-text
lang: python
title: The number on the card
prompt: `print` puts a space between two values. What does this print?
code:
  card = '0007'
  print(int(card), card == '7')
answer: 7 False
wrong: 7 True => The 7 is right. But the second half compares two texts, sign by sign.
wrong: 0007 False => The `False` is right. But a number has no zeros in front.
miss: What does `int` make of 0007? And are the two texts equal?
why: As a number, 0007 is 7, and the zeros are gone. As texts, the two are different.
```

Your turn. In a list, `[-1]` is <<sec:python:intro.lists|the last place>>.

```widget cell id=store-lines
lang: python
title: The file from the storeroom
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
reject:
  with open(store.csv,
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[-1])
reject:
  with open('desk.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[-1])
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read()
  print(len(lines))
  print(lines[-1])
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().split('\n')
  print(len(lines))
  print(lines[-1])
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines
  print(len(lines))
  print(lines[-1])
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[12:])
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[13])
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines[len(lines)])
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
reject:
  with open('store.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  print(len(lines))
  print(lines)
expect:
  13
  512,H109,2026-03-28T08:00Z,1
coach: open\(\s*[A-Za-z] => The name of a file is a text, so it needs quote marks.
coach: open\(\s*['"]desk\.csv => That is the file of the Desk. The task asks for store.csv.
coach: open\(\s*['"](?!store\.csv['"]) => There is no file of that name here. It is called store.csv.
coach: splitlines(?!\s*\() => splitlines needs its round brackets. Without them it does not run.
coach: split\(\s*['"]\\n['"]\s*\) => That counts an empty text behind the last line, too. splitlines leaves it out.
coach: ^(?![\s\S]*(splitlines|readlines|list\()) => Without splitlines you have one long text, so you count its letters.
coach: print\(\s*lines\s*\) => Those are all the lines. Pick the last one by its place.
coach: \[\s*(13|len\(\s*lines\s*\))\s*\] => The places start at 0, so 13 lines have the places 0 to 12. From the end, the first place is -1.
coach: \[\s*(12|-1)\s*:\s*\] => With a colon you get a list with one line in it. Take the line itself: no colon.
coach: ^(?![\s\S]*\[)[\s\S]*print\(\s*len\( => The number is right. Now print the last line below it.
miss: First how many lines the file has, then its last line.
hint: Change the name of the file, and add a print.
```

You can now open a file, look at it, and keep it as it came.

```checkpoint
choose: A price in raw is wrong, and you know the right one. May you mend it there?
  lang: python
  ( ) Yes, if you are sure | Then nobody can see what arrived.
  (x) No, never | Yes. Mend it one layer further on.
choose: One of your rules was wrong. What now?
  lang: python
  (x) Mend it, and run it again from raw | Yes. That is what raw is for.
  ( ) Mend the rows by hand | And again next month?
choose: Why does everything stay text at first?
  lang: python
  ( ) Python can only read text | It can make numbers whenever you want.
  (x) A guess at the type can lose something | Yes. The zeros of 0007, for one.
```

## A record is not a line {#load.records}

The card index of the bands is a file too, `cards.csv`. One of the bands is called Pike, Perch and Sons. The comma belongs to the name, and Mr Pike is particular about it.

[[csv|CSV]] is a text file with a comma between the values. The values of one card, together, are a [[record]]. The sign between them is the [[delimiter]]. If a value holds that sign itself, it stands in quote marks.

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

`split` <<sec:python:ama.strings|cuts at every comma>>, so two values became three pieces. `csv.reader` knows the quote marks. It is in the module `csv`, so <<sec:python:exp.counter|import>> that first. It takes an open file or a list of lines, and hands out one record at a time, each a list of texts. `next` fetches the next one.

```widget anatomy id=line-of-pike
lang: python
title: Three values, two commas that count
code: 0058,"Pike, Perch and Sons",555-0105
because: fragment
piece: 0058 | first value | It needs no quote marks.
piece: , | the delimiter | One value ends here.
piece: " | a quote mark | From here on, a comma is part of the value.
piece: Pike, Perch and Sons | second value | With its own comma.
piece: " | a quote mark | The value ends. The marks are no part of it.
piece: , | the delimiter | It counts again.
piece: 555-0105 | third value | The end of the line ends the record.
```

### Longer than a line

Somebody presses Enter inside a note. Now one record runs over two lines. The csv tools can read that too, if the note stands in quote marks. For that, open the file with `newline=''`, which tells Python to leave the line ends alone. So `splitlines` is good for a look. For records, take the csv tools, and count records, not lines.

### Values by name

`csv.DictReader` takes the first record as the header. After that, each record is a <<sec:python:intro.dicts|dict>>, and `r['phone']` is the phone.

```widget cell id=names-on-cards
lang: python
title: Do not cut Mr Pike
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
reject:
  with open('cards.csv',
            encoding='utf-8') as f:
      lines = f.read().splitlines()
  for line in lines[1:]:
      cut = next(csv.reader([line]))
      print(cut[0] + ': ' + cut[1])
reject:
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      for row in csv.DictReader(f):
          print(row['id'] + ': '
                + row['name'])
reject:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      for row in csv.DictReader(f.read()):
          print(row['id'] + ': '
                + row['name'])
reject:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      for row in csv.DictReader(f):
          print(row[0] + ': '
                + row[1])
reject:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      for row in csv.reader(f):
          print(row['id'] + ': '
                + row['name'])
reject:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      for row in csv.DictReader(f):
          print(row[id] + ': '
                + row[name])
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
reject:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      for row in csv.DictReader(f):
          print(row['ID'] + ': '
                + row['Name'])
reject:
  import csv
  with open('cards.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      for row in rows:
          print(row[0] + ': ' + row[1])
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
coach: split\(\s*['"],['"][\s\S]*(strip|replace)\( => The quote mark is gone, and the half name is still half. The comma inside it must not cut. Let the csv tools read the file.
coach: split\(\s*['"], => Mr Pike is still cut at his comma. Let the csv tools read the file: they know the quote marks.
coach: ^(?![\s\S]*import\s+csv)(?![\s\S]*from\s+csv)[\s\S]*(csv\.|DictReader) => Python does not know csv yet. Fetch it first, with an import line at the top.
coach: [Rr]eader\(\s*f\.read\(\)\s*\) => read() gives one long text, and the reader would take it letter by letter. Hand it the open file: f.
coach: \[\s*(id|name)\s*\] => The name of a column is a text. It needs quote marks.
coach: \[\s*['"](?!id['"]|name['"])[A-Za-z]+['"]\s*\] => The columns are called id and name, in small letters.
coach: DictReader[\s\S]*\bnext\( => The school is missing. DictReader has taken the header by itself, so next throws the first card away.
coach: DictReader[\s\S]*\[\s*\d\s*\] => DictReader hands you a dict, so ask it by name: id and name, in quote marks.
coach: csv\.reader[\s\S]*\[\s*['"] => csv.reader hands you a list, so ask it by place. Or take DictReader, and ask by name.
coach: ^(?![\s\S]*(next\(|DictReader|\[1:\]|line_num|enumerate))[\s\S]*csv\.reader => The names are whole now. But the header is not a card, so leave it out. DictReader does that for you.
miss: Nine lines: the id, a colon, a space, and the whole name. No header.
hint: Import csv, add newline='' to the open, and loop over records in place of lines.
```

Be careful with spreadsheets. If you open a CSV file in one and save it, 0007 may come out as 7. Look at a copy, and keep the file that arrived.

You can now read a CSV file record by record, with every comma where it belongs.

### In Snowflake

When Snowflake loads a CSV file, quote marks only count if you say so: `FIELD_OPTIONALLY_ENCLOSED_BY = '"'`. And spaces around a value stay, unless you set `TRIM_SPACE = TRUE`.

```checkpoint
choose: How many values does the record `a,"b,c",d` have?
  lang: python
  ( ) 4 | One of the commas stands in quote marks.
  (x) 3 | Yes. The second value is `b,c`.
choose: What does `DictReader` do with the first record of the file?
  lang: python
  (x) It takes the names of the columns from it | Yes. So it does not come out as a record.
  ( ) It hands it out like the others | That is what `csv.reader` does.
choose: A spreadsheet opened a CSV file and saved it. What may have happened to card 0007?
  lang: python
  ( ) Nothing, a CSV file is text | The file is. But a spreadsheet likes numbers.
  (x) It lost its zeros | Yes. So keep the file as it arrived.
```

## Zoë, three ways {#load.encoding}

The Zoë Arklow Trio plays in the town hall, and no two posters spell the name alike. Computers have trouble with it as well.

A file holds no letters. It holds bytes, small numbers from 0 to 255. The [[encoding]] is the rule that says which bytes make which letter. The usual one today is [[utf-8|UTF-8]].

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

`encode` turns a text into bytes, and `decode` turns bytes into a text. The `b` in front says that these are bytes. Z and o are one byte each. `\xc3` and `\xab` are two bytes, and together they are the ë. But `cp1252`, an old encoding from Windows, has one byte for each letter. So it made two letters of them. A text like `ZoÃ«` is called [[mojibake]].

```widget scene id=two-bytes
title: Four bytes, how many letters?
step: This is what the file holds. Each byte is written as a code of two signs.
  row "in the file" 5a 6f c3 ab
step: UTF-8 reads the last two bytes as one letter.
  row "in the file" 5a 6f c3!read ab!read
  row "as UTF-8" Z o ë!new
step: cp1252 reads each byte alone. That makes two letters.
  row "in the file" 5a 6f c3!read ab!read
  row "as cp1252" Z o Ã!new «!new
```

### An honest stop

The other way round, Python refuses:

```python body id=honest-stop error="UnicodeDecodeError"
raw = 'Zoë'.encode('cp1252')
print(raw.decode('utf-8'))
```

In `cp1252` the ë is one byte, and UTF-8 does not allow that byte there. Be glad of the error: you hear about it before the names are spoilt. A longer text with such letters hardly ever passes as UTF-8 by accident.

`latin-1` never stops. It has a letter or a sign for each byte, so its success proves nothing. A file with plain letters from a to z proves nothing either, for all three read those alike. A text file does not say how it was written. So ask whoever sent it, and look at a name like Zoë.

### A mark in front

Some programs put a hidden sign at the start of a UTF-8 file, the [[byte-order-mark|byte-order mark]]. Read as plain UTF-8, it sticks to the first name in the header, and nobody sees it. In a list, Python shows it as `\ufeff`. The encoding `utf-8-sig` takes it away. If there is no mark, it reads the file as UTF-8.

```widget cell id=hidden-mark
lang: python
title: Something in front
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
reject:
  import csv
  with open('store.csv',
            encoding='cp1252',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows))
reject:
  import csv
  with open('store.csv',
            encoding='utf-16',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows))
reject:
  import csv
  with open('store.csv',
            encoding='utf-8-bom',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows))
reject:
  import csv
  with open('store.csv',
            encoding='utf-8',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows)[1:])
reject:
  import csv
  with open('store.csv',
            newline='') as f:
      rows = csv.reader(f)
      print(next(rows))
expect:
  ['scan', 'ref', 'left_at', 'pieces']
coach: [Ll][Aa][Tt][Ii][Nn]|8859|1252 => This encoding makes a letter of every byte, so the one mark became three odd letters. The file is UTF-8, with a mark in front.
coach: [Uu][Tt][Ff][-_]?(16|32) => The file is UTF-8. Only the mark in front is new.
coach: ^(?![\s\S]*encoding) => Say how the file is written. Without a word about it, Python may take another encoding on another computer.
coach: \[\s*1\s*:\s*\] => That throws the whole column scan away. Only the mark should go.
coach: ^(?![\s\S]*(strip|replace))[\s\S]*['"][Uu][Tt][Ff][-_]?8['"] => The mark is still there: \ufeff in front of scan. Another encoding takes it away. It is named above the task.
coach: encoding\s*=\s*['"](?![Uu][Tt][Ff][-_]?8['"]) => Python has no encoding of that name. Look at the last lines above the task.
miss: Four names, and the first one is scan, with nothing in front.
hint: Change the encoding, and nothing else.
```

You can now test an encoding, and say why you believe it.

```checkpoint
choose: You read a file as UTF-8, and Python stops with an error. Is that bad?
  lang: python
  (x) No, it is honest | Yes. The file has another encoding, and now you know.
  ( ) Yes, use one that never stops | Then the names break, and nobody tells you.
choose: You read a file as `latin-1`, and there is no error. What does that prove?
  lang: python
  ( ) The file is latin-1 | It would read any file without an error.
  ( ) The file has only plain letters | It takes all other bytes as well.
  (x) Nothing at all | Yes. It never fails.
```

## When the columns move {#load.header}

The Desk had an update, and nobody told Winnie. For April it sends a new file. Its header looks like this:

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

In March the order was `ref`, `band`, `out`, `back`, `pieces`, `fee`. Now `pieces` has moved up, `fee` is gone, and there is a `price`. This is called [[header-drift|header drift]]. A program that loads by place does not notice:

```widget scene id=wrong-drawer
title: The third value
step: In March, the third value was the day out.
  table loaded ref band out
    H112 "0007" "31/03/2026"
step: In April, the third value is the number of pieces. Loaded by place, the 2 lands under out.
  table loaded ref band out
    H112 "0007" "31/03/2026"
    H113 "0012" 2 write
step: Loaded by name, the day finds its column. Its new place does not matter.
  table loaded ref band out
    H112 "0007" "31/03/2026"
    H113 "0012" "01/04/2026" write
```

No error came up, only a hire that leaves on day 2. So load by name, as `DictReader` does. A column that only moved does no harm then.

### Look at the header first

A new name still does harm. `r['fee']` stops with a KeyError. And a new column slips past without a word. So compare the header with the list that you want before the first record goes in.

You know <<sec:python:int.comprehensions|lists in one line>>. Say you have a list of guests and one of seats. `[g for g in guests if g not in seats]` keeps the guests without a seat. `not in` is True when the value is not in the list.

```widget cell id=what-moved
lang: python
title: What is missing, what is new?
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
expect:
  desk.csv
  missing []
  new []
  desk_new.csv
  missing ['fee']
  new ['price']
coach: (missing|new)['"]\s*,\s*\[\s*['"] => That is typed by hand, so desk.csv has it as well, and there nothing is missing. Let Python compare the two lists.
coach: zip\( => That compares place by place. A column that only moved is not missing.
coach: (list\([^()]*\)|wanted|header)\s*-\s*(list\(|header|wanted) => Python cannot take one list away from another. Go through one of them, and ask whether each name is in the other.
coach: ^(?![\s\S]*(sorted|list\())[\s\S]*set\( => Good thinking, but this gives you a set. The task shows lists, and sorted makes a list of a set.
coach: missing['"]\s*,\s*\[\s*\w+\s+for\s+\w+\s+in\s+header[\s\S]*new['"]\s*,\s*\[\s*\w+\s+for\s+\w+\s+in\s+wanted => The two lists have changed places. Missing means: wanted, and not there.
coach: ^(?![\s\S]*\bnot\b)[\s\S]*\bif\s+\w+\s+in\s+(header|wanted) => Those are the names that both lists have. Turn the question round with not in.
coach: missing['"]\s*,\s*\[\s*\][\s\S]*new['"]\s*,\s*\[\s*\] => Two empty lists are right for desk.csv, for nothing has changed there. In desk_new.csv something has.
coach: in\s+wanted\s+if\s+\w+\s+not\s+in\s+header[\s\S]*new['"]\s*,\s*\[\s*\] => The missing names are right. Now the other way round: what is in the header and was not wanted?
coach: missing['"]\s*,\s*\[\s*\][\s\S]*in\s+header\s+if\s+\w+\s+not\s+in\s+wanted => The new names are right. Now the other way round: what was wanted and is not in the header?
miss: Missing means: wanted, and not in the header. New means: in the header, and not wanted.
hint: The guests of the first list are the names in wanted. Where should each of them have a seat?
```

If a name is missing, stop the load <<sec:python:exp.exceptions|on purpose>>: `raise ValueError('no fee')`. Is `price` the old `fee` under a new name? It may be. It may also be the price for one day. Ask Winnie, and write her answer down.

You can now notice a changed header before it does any harm.

```checkpoint
choose: A column has moved and kept its name. You load by name. What happens?
  lang: python
  (x) It loads as before | Yes. The place does not matter.
  ( ) The values land in the wrong column | That happens when you load by place.
  ( ) Python stops with a KeyError | The name is still there.
choose: `fee` is gone, and there is a `price`. What do you do?
  lang: python
  ( ) Load `price` as the fee | It sounds right. Who says that it is?
  (x) Stop, and ask what `price` means | Yes. A guess here changes every amount.
```

## Nothing falls off the van {#load.count}

Lorcan drives the van. He counts the cases when he loads, and again when he unloads. If one is gone, he wants to know which. Do the same with records.

Take `desk_new.csv` again, and read it with `DictReader`:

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

Something is wrong in two of the four, and nobody said a word. H114 has no price in the file, so you get None. H115 cost 1,240.00, but the update left out the quote marks. Its comma cut the price in two. The 1 stands under `price`, and the rest under the key `None`, as a list. `r.get(None)` asks for it: `get` gives the value behind a key, or None if there is no such key.

So Winnie would charge 1 florin in place of 1,240. An error would have been cheaper. The two others are fine: `r.get(None)` finds nothing there.

### Count the values

`csv.reader` gives you each record as a list, so you can compare its length with the header.

```widget predict id=p-same-length
lang: python
title: Same length?
prompt: Three records meet a header with two names. What does this print?
code:
  header = ['ref', 'price']
  rows = [['H1', '30.00'],
          ['H2'],
          ['H3', '1', '240.00']]
  n = len(header)
  for row in rows:
      print(len(row) == n)
option: True ⏎ True ⏎ True
  why: Count the values in each pair of square brackets.
option: True ⏎ False ⏎ True
  why: The last one has more values than the header has names. That is not equal either.
option: True ⏎ False ⏎ False (x)
  why: Yes. The second is one short, and the third has one too many.
```

A record that fails is a [[rejected-record|rejected record]]. Keep it, in a list of its own. Then the numbers must add up. The records that you loaded and those that you rejected make up all that you read. If not, something fell off the van.

The right length does not prove the values right. If a record lacks one value and has a comma too many, it passes this test. And an empty line counts as a record too, one without values.

`good, bad = [], []` makes two empty lists <<sec:python:ama.tuples|in one line>>.

```widget cell id=in-is-out
lang: python
title: Four in, how many out?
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
expect:
  2 good
  2 bad ['H114', 'H115']
coach: len\(\s*row\s*\)\s*(==|!=|<=|>=|<|>)\s*header => len(row) is a number, and header is a list. Compare one length with the other.
coach: bad\.append\(\s*row\s*\[ => The last line takes the first value of each bad record. So put the whole row into the list.
coach: bad\.append\(\s*row\s*\)\s*good\.append => The bad ones are found, and they are in the good list as well. A record goes into one list only.
coach: len\(\s*row\s*\)\s*(>=|<)\s*(len\(\s*header\s*\)|6) => Too many values is as wrong as too few. H115 lost its quote marks, and its price fell in two.
coach: len\(\s*row\s*\)\s*(<=|>)\s*(len\(\s*header\s*\)|6) => Too few values is as wrong as too many. H114 has no price at all.
coach: ==[^:\n]*:\s*bad\.append|!=[^:\n]*:\s*good\.append => Two and two, but the lists have changed places. H113 has six values, as the header has six names.
coach: ^(?![\s\S]*bad\.append)[\s\S]*len\(\s*row\s*\)\s*== => Two are good, and two fell off the van. Keep the bad ones too, in their own list.
coach: ^(?![\s\S]*\bif\b) => All four are treated alike. Ask first: has this record as many values as the header has names?
miss: Each record goes into one of the two lists. Its length decides which.
hint: It takes an if and an else, and each of them has an append.
```

You can now count records in and out, and name the ones that did not make it.

### In Snowflake

`COPY INTO` loads a file there. With `ON_ERROR = CONTINUE`, it leaves the bad rows out and goes on. So compare the counts there too.

```checkpoint
choose: You read 100 records and loaded 97. How many must be in the list of bad ones?
  lang: python
  ( ) 0, the load went well | Then where are the other three?
  (x) 3 | Yes. 97 and 3 make 100.
choose: Which is worse?
  lang: python
  ( ) A load that stops with an error | Annoying, but you know about it at once.
  (x) A load that leaves out rows without a word | Yes. You find out when Winnie does.
choose: Why keep the bad records?
  lang: python
  (x) Somebody has to mend them | Yes. And they need to see the whole record.
  ( ) To load them later as they are | They would fail again.
```

## Into a table {#load.database}

You cannot ask a list anything in SQL. So put the records into a table. Python has a small database on board, SQLite. The SQL pages of this book run on it as well.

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

`connect` opens a database. `':memory:'` keeps it in memory only, so it is gone after the run. With the name of a file there, it can stay, once you save your changes. The page <<sec:data:load.twice>> does that with `with db:`.

`execute` runs one statement of SQL. A text in three quote marks may run over several lines. <<sec:data:tables.once>> explains `CREATE TABLE` and `INSERT INTO`. `fetchone()` hands you the next row of the answer. A row is a <<sec:python:ama.tuples|tuple>>, even with one value in it, so `first[0]` is the number. If no row is left, you get None.

### A question mark for each value

`execute` takes the SQL first, and the values behind it:

```widget anatomy id=marks-and-values
lang: python
title: The SQL, and then the values
code:
  db.execute(
    'INSERT INTO t VALUES (?, ?)',
    (ref, day))
because: fragment
piece: db.execute( | the order | Run this in the database.
piece: 'INSERT INTO t VALUES (?, ?)' | the SQL | Each ? keeps a place free.
piece: , | the comma | Now come the values.
piece: (ref, day) | a tuple | The first value goes to the first ?.
piece: ) | the end | The bracket of execute closes.
```

Why not put the values into the SQL with an <<sec:python:ama.fstrings|f-string>>? Because a name may hold a quote mark. In `'Peg O'Dell'`, SQL thinks that the text ends after the O. And worse, a stranger could type SQL into a form, and your program would run it.

The `?` is a [[placeholder]]. The value travels beside the SQL and never becomes a part of it. It works for values only, not for the name of a table.

A single value needs a tuple as well, and the comma makes it one: `('Edda Voss',)`.

```widget cell id=ask-the-table
lang: python
title: How many cards has the quartet?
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
expect:
  2
coach: \{\s*r\s*[\[.]|['"]\s*\+\s*r\s*\[|%s|\.format\( => The quote mark in Peg O'Dell ends the text too early, and SQL trips over the rest. Put a ? where a value goes.
coach: ^(?![\s\S]*[Ii][Nn][Ss][Ee][Rr][Tt]) => The table is still empty. In the loop, an INSERT has to take the place of the print.
coach: Quartet['"]\s*\) => The comma behind the name is gone. Without it that is a text and no tuple, and each letter counts as a value.
coach: \(\s*\?\s*\) => The table has two columns, so it takes two question marks.
coach: ,\s*r\s*\) => r is the whole card, with more than two values. Make a tuple of the id and the name.
coach: r\[\s*['"]name['"]\s*\]\s*,\s*r\[\s*['"]id['"]\s*\] => The values go in by place, and the first place is the id.
coach: ['"]\s*,\s*r\[\s*['"]id['"]\s*\]\s*,\s*r\[ => execute takes two things: the SQL, and one tuple. Put the two values in round brackets of their own.
coach: print\(\s*r\b => The table is filled. Now take the print out of the loop: the task wants the number alone.
coach: fetchone\s*\[ => fetchone needs its round brackets first. The [0] comes behind them.
coach: fetchone\(\s*\)\s*\) => The cards are in. fetchone gives a whole row, here a row with one value. Take that value with [0].
miss: Each card goes in with its id and its name. Then print one number.
hint: Two prints change, the one in the loop and the last one.
```

You can now put records into a table, and ask it a question from Python.

```checkpoint
choose: Why a `?` and not an f-string?
  lang: python
  ( ) It is shorter | That is not the reason.
  (x) A value must never be read as SQL | Yes. A quote mark in a name is enough to break it.
choose: The answer is one number. What does `fetchone()` give you?
  lang: python
  ( ) The number | Nearly. It is still wrapped up.
  (x) A tuple with the number in it | Yes. Take it out with `[0]`.
choose: You run the cell again. Are the cards of the last run still in the table?
  lang: python
  (x) No, the database was in memory | Yes. It went when the run ended.
  ( ) Yes, all of them | In a file they could be.
```

## Load it twice {#load.twice}

Fermata is the family's goat. She eats paper, and she steps on buttons. Tonight it was the one that loads the Store's file, for the second time. Now March has 24 scans in place of 12, and Cuthbert is proud of such a busy month.

```widget scene id=same-button
title: The same button again
step: The file is loaded once. These are two of its rows.
  table raw_scans file line ref
    store.csv 2 H101
    store.csv 3 H102
step: The button again, and the table has no key. Everything comes in a second time.
  table raw_scans file line ref
    store.csv 2 H101
    store.csv 3 H102
    store.csv 2 H101 new
    store.csv 3 H102 new
step: With a key, the pair of file and line is taken already. Nothing comes in.
  table raw_scans file line ref
    store.csv 2 H101 read
    store.csv 3 H102 read
```

A load is [[idempotent]] if a second run changes nothing. Buttons get pressed twice, with or without a goat. So build every load that way.

### What names a raw row?

Not the ref: H105 took two trips, and both are true. Not the line alone: every file has a line 2. So take the file and the line, as a <<sec:data:tables.many|key of two columns>>: `PRIMARY KEY (file, line)`. The csv tools give you the line as `rows.line_num`.

A second row with the same key is an error. With `ON CONFLICT DO NOTHING` behind the values, it is skipped. Other rules, such as `NOT NULL`, still stop you. `INSERT OR IGNORE` from <<sec:data:tables.keys>> would hide that too.

```widget cell id=pressed-twice
lang: python
title: March, May, and March again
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
expect:
  ('store.csv', 12)
  ('store_may.csv', 12)
coach: [Tt][Ee][Xx][Tt]\s*\)\s*[Pp][Rr][Ii][Mm][Aa][Rr][Yy] => The key belongs inside the round brackets of the table, with a comma in front.
coach: [Tt][Ee][Xx][Tt]\s+[Pp][Rr][Ii][Mm][Aa][Rr][Yy]\s+[Kk][Ee][Yy]\s*\( => The key is a line of its own, so it needs a comma in front.
coach: raw_scans\s+[Oo][Nn]\s+[Cc][Oo][Nn][Ff][Ll][Ii][Cc][Tt] => The words are right. Their place is behind the values, at the end of the statement.
coach: [Dd][Ee][Ll][Ee][Tt][Ee]\s+[Ff][Rr][Oo][Mm]\s+raw_scans\s*['";] => Each load empties the whole table, so May is gone. Take out only the rows of the file that you load.
coach: ^(?![\s\S]*([Cc][Oo][Nn][Ff][Ll][Ii][Cc][Tt]|[Ii][Gg][Nn][Oo][Rr][Ee]|[Dd][Ee][Ll][Ee][Tt][Ee]))[\s\S]*([Pp][Rr][Ii][Mm][Aa][Rr][Yy]|[Uu][Nn][Ii][Qq][Uu][Ee]) => Now a key that is taken stops the load with an error. Say behind the values what to do then.
coach: ref\s+[Tt][Ee][Xx][Tt]\s+[^,()]*([Pp][Rr][Ii][Mm][Aa][Rr][Yy]|[Uu][Nn][Ii][Qq][Uu][Ee])|([Kk][Ee][Yy]|[Uu][Nn][Ii][Qq][Uu][Ee])\s*\([^()]*\bref\b => H105 took two trips, and both are true, so ref is no good as a key. The key of a raw row is its file and its line.
coach: line\s+[Ii][Nn][Tt][Ee][Gg][Ee][Rr]\s+[Pp][Rr][Ii][Mm][Aa][Rr][Yy]|([Kk][Ee][Yy]|[Uu][Nn][Ii][Qq][Uu][Ee])\s*\(\s*line\s*\) => May has a line 2, and so has March. A line names a row only together with its file.
coach: file\s+[Tt][Ee][Xx][Tt]\s+[Pp][Rr][Ii][Mm][Aa][Rr][Yy]|([Kk][Ee][Yy]|[Uu][Nn][Ii][Qq][Uu][Ee])\s*\(\s*file\s*\) => Now a file may have one row only. The line belongs to the key, too.
coach: ^(?![\s\S]*([Pp][Rr][Ii][Mm][Aa][Rr][Yy]|[Uu][Nn][Ii][Qq][Uu][Ee]))[\s\S]*([Cc][Oo][Nn][Ff][Ll][Ii][Cc][Tt]|[Ii][Gg][Nn][Oo][Rr][Ee]) => That skips a row whose key is there already. This table has no key yet.
coach: ^(?![\s\S]*([Pp][Rr][Ii][Mm][Aa][Rr][Yy]|[Uu][Nn][Ii][Qq][Uu][Ee])) => May is right. March has its scans twice, for nothing in the table says that a row may come only once.
miss: Each file should have 12 rows. Look at the key, and at what happens when it is taken.
hint: Two places change: the end of the table, and the end of the INSERT.
```

The key knows only the name and the line. If the April file is called `store.csv` too, its lines are skipped without a word. So put the month into the name. And a copy under a new name gets in. To notice one, compare a fingerprint of the content, with the module `hashlib`.

### A corrected file

Winnie has found a slip, and sends her file again. Same name, other content. Now skipping is wrong. Take the old rows of this file out, and put the new ones in:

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

Line 1 is the header, so the count starts at 2. `with db:` makes one <<sec:sql:mas.changing|transaction>> of the indented lines, and saves it at the end. If something stops in the middle, the old rows are back.

You can now write a load that may run as often as it likes.

### In Snowflake

`COPY INTO` remembers for 64 days which files it has loaded, and skips them. `FORCE = TRUE` loads them all the same, and can double the rows. `MERGE` adds new rows and changes old ones. Two equal new rows both get in, so remove doubles first.

```checkpoint
choose: A load is idempotent. What does that mean?
  lang: python
  (x) Twice leaves the same as once | Yes. Then nobody has to be afraid of the button.
  ( ) It can run only once | It can run as often as you like.
  ( ) It never stops with an error | It may stop. Then you run it again.
choose: Why is `ref` no key for the raw scans?
  lang: python
  ( ) It is a text | A text can be a key.
  (x) One hire can take two trips | Yes. H105 did, and both scans are true.
choose: Why do the DELETE and the INSERT belong in one transaction?
  lang: python
  ( ) It is faster | It may be. That is not the point.
  (x) Between them, the rows are gone | Yes. If it stops there, the old rows come back.
```

## The nephew's file {#load.workshop}

Old Mr Ludlam has rented out pianos for forty years. Now he retires, and the Wimpernels take over. His nephew has typed the rentals into a file. The movers, who carried the pianos, sent a list of their jobs as well.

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

This file is new, but its faults are not. There are three jobs on this page. Try each one first, and follow the link only if you are stuck.

### Another sign between the values

The nephew writes prices with a comma, `45,50`. So he put semicolons between the values. That is common where people write numbers this way. Tell the reader about it: `csv.reader(f, delimiter='|')` would cut at upright bars, and `DictReader` takes the same word. The rest works as in <<sec:data:load.records>>. Mr Ludlam's own numbers stand in the column `no`. A place in a Python list is something else.

```widget cell id=ws2-semicolons
lang: python
title: Who has rental 9?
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
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=';'))
  print(len(rows))
  print(rows[2])
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=';'))
  print(len(rows))
  print(rows[9]['customer'])
reject:
  import csv
  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      rows = list(csv.DictReader(
          f, delimiter=';'))
  print(len(rows))
  print(rows[8]['customer'])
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
expect:
  9
  Bell; Book and Co
coach: split\(\s*['"]; => That name has a semicolon inside its quote marks. Let the csv tools do the cutting.
coach: [Rr]eader\(\s*f\s*,\s*['"] => The sign needs its name in front: delimiter=. Without it, DictReader takes it for the names of the columns.
coach: delimiter\s*=\s*['"],['"] => The sign between the values is the semicolon here. The comma belongs to the prices.
coach: ^(?![\s\S]*delimiter)[\s\S]*\[\s*['"] => The reader still cuts at commas, so there is no column of that name. Say which sign stands between the values.
coach: ^(?![\s\S]*delimiter) => The number is right. But the reader cuts at commas, so the record is a mess. Name the right sign.
coach: ['"]no['"]\s*\]\s*==\s*\d => Everything in a file is text, so no number is equal to it. Compare with '9'.
coach: ['"]piano['"]\s*\]\s*== => No piano P09 is in this file. The number of a rental stands in the column no.
coach: \[\s*9\s*\] => Nine records have the places 0 to 8. And a place is not the number of a rental: look at the column no.
coach: \[\s*(8|-1)\s*\] => That is the last record, rental 14. A place is not the number of a rental: look at the column no.
coach: print\(\s*(rows\[\s*2\s*\]|r)\s*\) => The record is the right one, and it is whole now. Print its customer alone.
miss: The number of records, and below it one customer.
hint: First the semicolon. Then look for the record whose no is 9.
```

### A gate for every file

Now build a gate: one function that looks at a file before anything is loaded. It compares the header, as in <<sec:data:load.header>>. It counts good and bad records, as in <<sec:data:load.count>>. This gate is strict. It wants the names in the right order too, because Cuthbert has a program that still loads by place. `good = bad = 0` sets both to 0. The last call hands over a list in the old order, and there you want to see `stopped`.

```widget cell id=ws2-gate
lang: python
title: Who may come in?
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
expect:
  (8, 0)
  (2, 2)
  stopped
coach: raise\s+f?['"] => raise needs an error, not a bare text. Take a ValueError, with your text in its brackets.
coach: if\s+header\s*==\s*wanted => Now it stops when the header is the right one. Turn the test round.
coach: len\(\s*header\s*\)\s*!=\s*len\(\s*wanted|(set|sorted)\( => The last header has the right names in another order. Compare the two lists as they are.
coach: wanted\s*:\s*print\( => It says stopped, and then it goes on. raise really stops.
coach: wanted\s*:\s*return => return hands back a value, and the program goes on as if all were well. raise is loud.
coach: ^(?![\s\S]*bad\s*(\+=|=\s*bad))[\s\S]*len\(\s*row\s*\) => The bad records are left out of the good ones, and nobody counts them. Add 1 to bad for each.
coach: ^(?![\s\S]*bad\s*(\+=|=\s*bad))[\s\S]*\braise\b => The header is checked now. Next, count the bad records: H114 and H115 have the wrong number of values.
coach: ^(?![\s\S]*bad\s*(\+=|=\s*bad)) => Two things are missing: a look at the header, and a count of the bad records.
coach: len\(\s*row\s*\)\s*!=[^:\n]*:\s*good|len\(\s*row\s*\)\s*==[^:\n]*:\s*bad => The two numbers have changed places. A good record has as many values as the header has names.
coach: len\(\s*row\s*\)\s*(>=|<=|<|>) => Too many values is as wrong as too few: see 2.5, Nothing falls off the van.
coach: ^(?![\s\S]*\braise\b) => The counting is right. Now the header: nothing stops the last file yet.
miss: Two lines with good and bad records. The last call must stop.
hint: Look at the header before the loop, and at each record in it.
```

### The movers think again

The movers have corrected their list. The program makes the new version out of the old one: `replace` puts one piece of text in the place of another. Both versions are texts here, not files. `io.StringIO(text)` helps, for it makes a text act like an open file.

<<sec:data:load.twice>> shows how a new version takes the place of an old one. The page looks at the rows in the end, and at nothing else. Whether both steps stand in one `with db:`, you must check yourself.

```widget cell id=ws2-corrected
lang: python
title: One job has a new day, one is gone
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
expect:
  (7, '2026-03-01', 'J7')
  (1, '2026-02-11', 'F1')
coach: \(\s*name\s*\)\s*\) => One value alone still needs its comma to be a tuple: (name,).
coach: [Oo][Rr]\s+[Rr][Ee][Pp][Ll][Aa][Cc][Ee]|[Dd][Oo]\s+[Uu][Pp][Dd][Aa][Tt][Ee] => J1 has its new day. But J8 is still in the table. Take all rows of the old version out first: see 2.7, Load it twice.
coach: [Ww][Hh][Ee][Rr][Ee]\s+job\b => That mends J8 by hand, and the next file will have other changes. Let load take the old rows of its file out.
coach: [Dd][Ee][Ll][Ee][Tt][Ee]\s+[Ff][Rr][Oo][Mm]\s+raw_moves\s*['";] => movers.csv is right, but February is gone. Take out the rows of this one file, not all rows.
coach: for\s+r\s+in\s+rows\s*:\s*db\.execute\(\s*['"]+\s*[Dd][Ee][Ll][Ee][Tt][Ee] => One job is left for each file. The DELETE runs again for every record, so move it in front of the loop.
coach: [Ii][Nn][Ss][Ee][Rr][Tt][\s\S]*[Dd][Ee][Ll][Ee][Tt][Ee] => The DELETE comes behind the INSERT, so it takes the new rows out as well. First out, then in.
coach: ^(?![\s\S]*([Dd][Ee][Ll][Ee][Tt][Ee]|[Pp][Rr][Ii][Mm][Aa][Rr][Yy])) => Both versions are in the table now. Take the old rows of this file out first.
coach: ^(?![\s\S]*([Dd][Ee][Ll][Ee][Tt][Ee]|[Cc][Oo][Nn][Ff][Ll][Ii][Cc][Tt])) => The key refuses the new version, because the old one is still there. Take the old rows of this file out first.
coach: ^(?![\s\S]*[Dd][Ee][Ll][Ee][Tt][Ee]) => The new version changed nothing: its lines were all taken, and skipped. Take the old rows of this file out first.
miss: movers.csv should have 7 jobs, and February its one.
hint: Delete what this file has put into the table, and only then insert.
```

You can now take in a file from a stranger, and hand on what is good.

```checkpoint
choose: The new file has no J8. You load it and replace row by row. What is wrong?
  lang: python
  ( ) J1 has its old day | J1 is in the new file.
  (x) J8 is still in the table | Yes. Nothing in the new file touches it.
choose: The gate found 2 bad records. Your report says only "8 loaded". What is missing?
  lang: python
  ( ) Nothing, 8 is right | It is right, and it hides something.
  (x) The 2, and which they are | Yes. Or nobody will mend them.
```
