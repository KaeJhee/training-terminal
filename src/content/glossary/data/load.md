id: raw-layer
term: raw layer
also: raw, raw data, raw table
section: load.raw
lang: python
def: The data as it arrived, every value still a text, and nobody changes it. All repairs happen in later layers, so you can always start again from here.
example:
  raw = ['ref,pieces', 'H7,04']
  tidy = [int(raw[1].split(',')[1])]
  print(raw[1], tidy)
see: staging, record

id: staging
term: staging
also: staging layer, staged
section: load.raw
lang: python
def: The layer between raw and clean. Here names and texts are tidied, and problems are marked. No row is dropped yet.
example:
  raw = ' tin whistle '
  staged = raw.strip()
  print(staged)
see: raw-layer

id: csv
term: CSV
also: CSV file, comma-separated values
section: load.records
lang: python
def: A text file with one record after the other and a sign between the values, mostly a comma. A value that holds that sign stands in quote marks. Read it with the csv module, never with split.
example:
  import csv
  line = 'P02,"Tamm, Rosa"'
  print(next(csv.reader([line])))
see: record, delimiter

id: delimiter
term: delimiter
also: separator
section: load.records
lang: python
def: The sign that stands between two values in a file. It is mostly a comma. Where prices are written with a comma, it is often a semicolon.
example:
  import csv
  line = 'P02;38,00'
  rows = csv.reader([line], delimiter=';')
  print(next(rows))
see: csv, record

id: record
term: record
also: records
section: load.records
lang: python
def: All values that belong together, such as one card or one hire. It becomes one row of a table. In a CSV file it can run over several lines, if a value in quote marks holds a line break.
example:
  import csv
  lines = ['7,"two\n', 'lines"\n']
  print(len(list(csv.reader(lines))))
see: csv, rejected-record

id: encoding
term: encoding
also: text encoding, character set
section: load.encoding
lang: python
def: The rule that says which bytes make which letter. Most text files do not tell you which one they have, so ask whoever sent them.
example:
  print('é'.encode('utf-8'))
  print('é'.encode('latin-1'))
see: utf-8, mojibake

id: utf-8
term: UTF-8
also: utf8
section: load.encoding
lang: python
def: The usual encoding today. Plain English letters take one byte, all others take two to four. Bytes that do not fit its rules are an error, and that makes it a good first test.
example:
  for sign in 'aé€':
      print(sign, len(sign.encode('utf-8')))
see: encoding, byte-order-mark

id: byte-order-mark
term: byte-order mark
also: BOM, utf-8-sig
section: load.encoding
lang: python
def: A hidden sign that some programs put at the start of a file. It sticks to the name of the first column. The encoding utf-8-sig takes it away.
example:
  raw = '\ufeffno'.encode('utf-8')
  print([raw.decode('utf-8')])
  print([raw.decode('utf-8-sig')])
see: encoding, utf-8

id: mojibake
term: mojibake
also: broken letters
section: load.encoding
lang: python
def: Text that was read with the wrong encoding, so that one letter has become two or three odd ones. No error tells you about it.
example:
  raw = 'café'.encode('utf-8')
  print(raw.decode('cp1252'))
see: encoding, utf-8

id: header-drift
term: header drift
also: schema drift
section: load.header
lang: python
def: The columns of a file have changed since the last time: one was renamed, moved, added or left out. Compare the header with the list that you want, before you load anything.
example:
  wanted = ['no', 'piano']
  header = ['no', 'model']
  print(header == wanted)
see: csv, rejected-record

id: rejected-record
term: rejected record
also: bad record, rejects
section: load.count
lang: python
def: A record that did not pass the test and was not loaded. Keep it, and count it: the records loaded and the records rejected make up all that you have read.
example:
  read, loaded = 100, 97
  print('rejected:', read - loaded)
see: record, header-drift

id: placeholder
term: placeholder
also: question mark, bound value
section: load.database
lang: python
def: A sign in a statement of SQL that keeps a place free for a value. In sqlite3 it is a question mark. The value is handed over apart from the SQL, so it is never read as SQL.
example:
  import sqlite3
  db = sqlite3.connect(':memory:')
  row = db.execute('SELECT ?', ("O'Dell",))
  print(row.fetchone())
see: csv

id: idempotent
term: idempotent
also: safe to run twice
section: load.twice
lang: python
def: A step is idempotent if running it twice leaves the same result as running it once. A load gets there with a key that skips what is there, or by taking the old rows of the file out first.
example:
  names = {'P01'}
  names.add('P01')
  names.add('P01')
  print(names)
see: raw-layer
