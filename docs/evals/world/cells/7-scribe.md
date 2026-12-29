# scribe.files The questions and the prompt (220)

```python body id=one-ask
import csv
with open('asks.csv') as f:
    asks = list(csv.DictReader(f))
a = asks[2]
print(a['id'], a['ordered'])
print(a['question'][:29])
print(a['question'][29:])
print(a['sql'][:27])
print(a['sql'][27:])
```

```output
A03 no
Which tours had more than 20 
guests? Give the ids.
SELECT id FROM tours WHERE 
guests > 20
```

```widget cell id=scribe-files
lang: python
title: Which questions are left?
task: Finish `plain`, so that capitals, spaces, dots and question marks do not matter. Then finish `clean`: it keeps the questions of `asks` that Scribe has not seen in its prompt. Print how many there are before and after, then how many of the rest want an order.
code:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def plain(text):
      return text

  def clean(asks, shown):
      seen = {plain(s['question'])
              for s in shown}
      return asks

  asks = load('asks.csv')
  test = clean(asks,
               load('shown.csv'))
  print(len(asks), len(test))
  print(sum(a['ordered'] == 'yes'
            for a in test))
key:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def plain(text):
      text = text.lower()
      for sign in '?.':
          text = text.replace(
              sign, ' ')
      return ' '.join(text.split())

  def clean(asks, shown):
      seen = {plain(s['question'])
              for s in shown}
      return [
          a for a in asks if
          plain(a['question'])
          not in seen]

  asks = load('asks.csv')
  test = clean(asks,
               load('shown.csv'))
  print(len(asks), len(test))
  print(sum(a['ordered'] == 'yes'
            for a in test))
expect:
  32 30
  3
check: Two questions are taken out
  row: 32 30
  known: The two shown questions are still there. Exact copies are not the only copies.
    shows: 32 32
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          return text

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: One question of the prompt is still in the test. Its copy differs in a small thing, such as a dot or a second space.
    shows: 32 31
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: This keeps the questions that were shown, and throws the good ones away.
    shows: 32 2
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  ask: In what does `Which TOUR` differ from `Which tour`?
  idea: Bring both sides into the same form with one and the same function.
  see: cases.leak
  example: cases.leak/looks-different
check: Three of the rest want an order
  row: 3
  known: That is the number of all questions left. Count only those whose `ordered` is `yes`.
    shows: 30
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] != ''
                for a in test))
check: Other files come out right too
  run:
    A = lambda i, q: {'id': i, 'ordered': 'no', 'question': q}
    few = [A('B1', 'Who pays?'), A('B2', 'Is it  open.'), A('B3', 'HOW FAR?'), A('B4', 'Who pays more?')]
    print(*[a['id'] for a in clean(few, [A('', 'who  pays'), A('', 'Is it open?'), A('', 'how far')])])
  gives:
    B4
  known: With other files, one question of the prompt stays in: the capitals differ.
    shows: B3 B4
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.replace('TOUR', 'tour').replace('How', 'how').replace('Who', 'who').replace('Which', 'which')
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
ask: Which of the 32 questions has Scribe seen before, with the answer?
idea: A question that stood in the prompt tells nothing about new ones.
see: cases.leak
example: cases.leak/looks-different
accept:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def plain(text):
      words = text.casefold().split()
      return ' '.join(w.strip('?.') for w in words)

  def clean(asks, shown):
      seen = {plain(s['question'])
              for s in shown}
      return [
          a for a in asks if
          plain(a['question'])
          not in seen]

  asks = load('asks.csv')
  test = clean(asks,
               load('shown.csv'))
  print(len(asks), len(test))
  print(sum(a['ordered'] == 'yes'
            for a in test))
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def plain(text):
      text = text.lower()
      for sign in '?.':
          text = text.replace(
              sign, ' ')
      return ' '.join(text.split())

  def clean(asks, shown):
      seen = {plain(s['question'])
              for s in shown}
      return [
          a for a in asks if
          plain(a['question'])
          not in seen]

  asks = load('asks.csv')
  test = asks[:29]
  print(len(asks), len(test))
  print(sum(a['ordered'] == 'yes'
            for a in test))
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def plain(text):
      text = text.lower()
      for sign in '?.':
          text = text.replace(
              sign, ' ')
      return ' '.join(text.split())

  def clean(asks, shown):
      seen = {plain(s['question'])
              for s in shown}
      return [
          a for a in asks if
          plain(a['question'])
          not in seen][:-1]

  asks = load('asks.csv')
  test = clean(asks,
               load('shown.csv'))
  print(len(asks), len(test))
  print(sum(a['ordered'] == 'yes'
            for a in test))
```

# scribe.run Run a query from a stranger (220)

```python body id=it-really-deletes
import sqlite3
db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE b (n)')
db.execute('INSERT INTO b '
           'VALUES (1), (2)')
got = db.execute('DELETE FROM b')
print(got.fetchall())
ask = 'SELECT COUNT(*) FROM b'
print(db.execute(ask).fetchall())
```

```output
[]
[(0,)]
```

```widget cell id=scribe-run
lang: python
title: A safe place to run it
task: Finish `run`. It switches writing off, and gives the rows back. If SQLite stops with an error, it gives `None`, not an empty list. The part that ends an endless query is there already.
code:
  from csv import DictReader
  from sqlite3 import connect, Error

  def castle(which):
      db = connect(':memory:')
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return []

  db = castle('first')
  print(run(db, '''SELECT COUNT(*)
      FROM guides'''))
  print(run(db, 'SELEC name'))
  print(run(db,
      'DELETE FROM bookings'))
key:
  from csv import DictReader
  from sqlite3 import connect, Error

  def castle(which):
      db = connect(':memory:')
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return None

  db = castle('first')
  print(run(db, '''SELECT COUNT(*)
      FROM guides'''))
  print(run(db, 'SELEC name'))
  print(run(db,
      'DELETE FROM bookings'))
expect:
  [(4,)]
  None
  None
check: A good query gives its rows
  row: [(4,)]
check: A broken one gives None
  run:
    print(run(castle('first'), 'SELECT name FROM guests'))
  gives:
    None
  known: A query that stopped gives an empty list. That looks like a query that ran and found nothing.
    shows: []
    from:
      from csv import DictReader
      from sqlite3 import connect, Error

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return []

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: The function gives back the message as a text. The next step cannot tell it from rows.
    shows: no such table*
    from:
      from csv import DictReader
      from sqlite3 import connect, Error

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error as e:
              return str(e)

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  ask: What does an empty list say about a query, and what does `None` say?
  idea: An empty list is an answer: nothing was found. A query that stopped has no answer at all.
  see: decide.safe
  example: decide.safe/sql-from-a-stranger
check: Nothing can be deleted
  run:
    db = castle('second')
    run(db, 'DELETE FROM bookings WHERE paid = 0')
    print(run(db, 'SELECT COUNT(*) FROM bookings'))
  gives:
    [(5,)]
  known: The bookings that are not paid are gone. The query was allowed to write.
    shows: [(3,)]
    from:
      from csv import DictReader
      from sqlite3 import connect, Error

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  ask: Which line of the example keeps the table as it is?
  idea: `PRAGMA query_only=1` belongs before the query, inside your function.
  see: decide.safe
  example: decide.safe/sql-from-a-stranger
check: Two queries in one, and an endless one
  run:
    print(run(castle('first'), 'SELECT 1; DROP TABLE guides'))
    print(run(castle('first'), 'WITH RECURSIVE r(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM r) SELECT COUNT(*) FROM r'))
  gives:
    None
    None
  known: One kind of error is caught, and another is not. `Error` stands for all errors of SQLite.
    shows: sqlite3.ProgrammingError*
    from:
      from csv import DictReader
      from sqlite3 import connect, OperationalError

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except OperationalError:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
known: The broken query stopped the whole program. Catch the error in `run`, or one bad answer ends the test of all others.
  shows: *near "SELEC": syntax error*
  from:
    from csv import DictReader
    from sqlite3 import connect, Error

    def castle(which):
        db = connect(':memory:')
        with open('tables.csv') as f:
            for r in DictReader(f):
                use = ('both', which)
                if r['rows'] in use:
                    db.execute(
                        r['sql'])
        return db

    def run(db, sql):
        left = [50]
        def stop():
            left[0] -= 1
            return left[0] < 0
        db.set_progress_handler(
            stop, 1000)
        seat_belt = 'query_only=1'
        db.execute(
            'PRAGMA ' + seat_belt)
        return db.execute(
            sql).fetchall()

    db = castle('first')
    print(run(db, '''SELECT COUNT(*)
        FROM guides'''))
    print(run(db, 'SELEC name'))
    print(run(db,
        'DELETE FROM bookings'))
ask: Which three things can go wrong with a query that you did not write?
idea: Forbid writing first. Then `try` the query, and catch any `Error` of SQLite.
see: decide.safe
example: decide.safe/sql-from-a-stranger
accept:
  from csv import DictReader
  from sqlite3 import connect, Error

  def castle(which):
      db = connect(':memory:')
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Exception:
          pass

  db = castle('first')
  print(run(db, '''SELECT COUNT(*)
      FROM guides'''))
  print(run(db, 'SELEC name'))
  print(run(db,
      'DELETE FROM bookings'))
reject:
  from csv import DictReader
  from sqlite3 import connect, Error

  def castle(which):
      db = connect(':memory:')
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return False

  db = castle('first')
  print(run(db, '''SELECT COUNT(*)
      FROM guides'''))
  print(run(db, 'SELEC name'))
  print(run(db,
      'DELETE FROM bookings'))
reject:
  from csv import DictReader
  from sqlite3 import connect, Error

  def castle(which):
      db = connect(':memory:')
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchone()
      except Error:
          return None

  db = castle('first')
  print(run(db, '''SELECT COUNT(*)
      FROM guides'''))
  print(run(db, 'SELEC name'))
  print(run(db,
      'DELETE FROM bookings'))
```

# scribe.same The same result (220)

```python body id=nothing-and-none
from collections import Counter
print(Counter([]))
print(Counter(None))
print(0.1 + 0.2 == 0.3)
```

```output
Counter()
Counter()
False
```

```widget cell id=scribe-same
lang: python
title: Compare two results
task: Finish `same`. A query that stopped (`None`) is never the same. Rows are compared as a bag, or as a list if `ordered` is True. `tidy` is there already: it rounds numbers with a point to two places.
code:
  from collections import Counter

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      return want == got

  a, b = ('Ann', 3), ('Bo', None)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], None, False))
key:
  from collections import Counter

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      want = tidy(want)
      got = tidy(got)
      if ordered:
          return want == got
      return (Counter(want)
              == Counter(got))

  a, b = ('Ann', 3), ('Bo', None)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], None, False))
expect:
  True
  False
  False
check: Another order is fine, if none was asked
  run:
    A, B = [(1,), (2,)], [(2,), (1,)]
    print(same(A, B, False), same(A, B, True), same(A, A, True))
  gives:
    True False True
  known: The order always counts. Most questions do not ask for one.
    shows: False False True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return want == got

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: The order never counts. Who asks for the newest first gets the oldest first, and the check says yes.
    shows: True True True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  ask: When does the question itself want an order?
  idea: Two cases, one `if`: a list for an order, a `Counter` for none.
  see: rules.result
  example: rules.result/two-ways-to-ask
check: A doubled row is seen
  run:
    A, B, C = [(7,), (8,)], [(7,), (7,), (8,)], [(7,), (8,), (8,)]
    print(same(A, B, False), same(B, C, False))
  gives:
    False False
  known: A row that comes twice counts once. As a `set`, the double is gone.
    shows: True True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (set(want)
                  == set(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Only the kinds of rows and their number are compared, not how often each comes.
    shows: False True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (set(want) == set(got)
                  and len(want) == len(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  ask: Ann has two bookings. How often must her name come?
  idea: A `Counter` keeps each row together with its number.
  see: rules.result
  example: rules.words/nearly-all-the-words
check: A stopped query is never right
  run:
    print(same([], None, False), same([], [], False))
  gives:
    False True
  known: The key finds nothing, the query stops with an error, and the check says that they agree. A `Counter` of `None` is empty, too.
    shows: True True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          got = got or []
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  ask: What does the last line of the example show?
  idea: Ask for `None` first, before anything else.
  see: scribe.run
  example: scribe.same/nothing-and-none
check: Tiny differences behind the point do not count
  run:
    print(same([(18.714285714285715, 'x')], [(18.7142857, 'x')], False), same([(18.71,)], [(18,)], False))
  gives:
    True False
  known: Two averages that differ far behind the point count as different. `tidy` is there, and nobody uses it.
    shows: False False
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
known: The rows were sorted, and Python cannot sort a name beside a `None`. A `Counter` needs no order.
  shows: *not supported between instances*
  from:
    from collections import Counter

    def tidy(rows):
        return [
            tuple(round(x, 2)
                  if type(x) is float
                  else x for x in row)
            for row in rows]

    def same(want, got, ordered):
        if got is None:
            return False
        want = tidy(want)
        got = tidy(got)
        if ordered:
            return want == got
        return (sorted(want)
                == sorted(got))

    a, b = ('Ann', 3), (None, 5)
    print(same([a, b], [b, a], False))
    print(same([a, b], [b, a], True))
    print(same([a, b], None, False))
known: A stopped query stopped the check, too. Ask for `None` before you go through the rows.
  shows: *'NoneType' object is not iterable*
  from:
    from collections import Counter

    def tidy(rows):
        return [
            tuple(round(x, 2)
                  if type(x) is float
                  else x for x in row)
            for row in rows]

    def same(want, got, ordered):
        want = tidy(want)
        got = tidy(got)
        if ordered:
            return want == got
        return (Counter(want)
                == Counter(got))

    a, b = ('Ann', 3), ('Bo', None)
    print(same([a, b], [b, a], False))
    print(same([a, b], [b, a], True))
    print(same([a, b], None, False))
ask: Which differences between two results matter to the person who asked?
idea: First sort out what stopped. Then make both sides tidy. Then compare, with order or without.
see: rules.result
example: rules.result/two-ways-to-ask
accept:
  from collections import Counter

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      kind = list if ordered else Counter
      return kind(tidy(want)) == kind(tidy(got))

  a, b = ('Ann', 3), ('Bo', None)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], None, False))
reject:
  from collections import Counter

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return None
      want = tidy(want)
      got = tidy(got)
      if ordered:
          return want == got
      return (Counter(want)
              == Counter(got))

  a, b = ('Ann', 3), ('Bo', None)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], None, False))
reject:
  from collections import Counter

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      want = tidy(want)
      got = tidy(got)
      if not ordered:
          return want == got
      return (Counter(want)
              == Counter(got))

  a, b = ('Ann', 3), ('Bo', None)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], None, False))
```

# scribe.rows Two castles, not one (220)

```python body id=same-words
import csv
def load(name):
    with open(name) as f:
        return list(
            csv.DictReader(f))
key = {a['id']: a['sql']
       for a in load('asks.csv')}
n = 0
for s in load('scribe.csv'):
    n += s['sql'] == key[s['id']]
print(n, 'of 60 have the words')
```

```output
16 of 60 have the words
```

```widget cell id=scribe-rows
lang: python
title: Pass, lucky or fail
task: Finish `check`. It runs the key and the answer on both sets of rows. Right on both is `pass`. Right on the first and wrong on the second is `lucky`. All else is `fail`. The program prints the numbers of each version, then the ids without a pass in version 1.
code:
  from collections import Counter
  from csv import DictReader
  from sqlite3 import connect, Error

  def castle(which):
      db = connect(':memory:')
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return None

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      want = tidy(want)
      got = tidy(got)
      if ordered:
          return want == got
      return (Counter(want)
              == Counter(got))

  def check(ask, sql):
      db = castle('first')
      want = run(db, ask['sql'])
      got = run(db, sql)
      if same(want, got, False):
          return 'pass'
      return 'fail'

  asks = {}
  with open('asks.csv') as f:
      for a in DictReader(f):
          asks[a['id']] = a
  said = {'1': {}, '2': {}}
  with open('scribe.csv') as f:
      for s in DictReader(f):
          i = s['id']
          v = s['version']
          said[v][i] = check(
              asks[i], s['sql'])
  for v in said:
      n = Counter(said[v].values())
      print(v, n['pass'],
            n['lucky'], n['fail'])
  bad = [i for i in said['1']
         if said['1'][i] != 'pass']
  print(*bad[:7])
  print(*bad[7:])
key:
  from collections import Counter
  from csv import DictReader
  from sqlite3 import connect, Error

  def castle(which):
      db = connect(':memory:')
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return None

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      want = tidy(want)
      got = tidy(got)
      if ordered:
          return want == got
      return (Counter(want)
              == Counter(got))

  def check(ask, sql):
      ok = []
      for w in 'first', 'second':
          db = castle(w)
          want = run(db, ask['sql'])
          got = run(db, sql)
          ok.append(same(want, got,
              ask['ordered']
              == 'yes'))
      if all(ok):
          return 'pass'
      if ok[0]:
          return 'lucky'
      return 'fail'

  asks = {}
  with open('asks.csv') as f:
      for a in DictReader(f):
          asks[a['id']] = a
  said = {'1': {}, '2': {}}
  with open('scribe.csv') as f:
      for s in DictReader(f):
          i = s['id']
          v = s['version']
          said[v][i] = check(
              asks[i], s['sql'])
  for v in said:
      n = Counter(said[v].values())
      print(v, n['pass'],
            n['lucky'], n['fail'])
  bad = [i for i in said['1']
         if said['1'][i] != 'pass']
  print(*bad[:7])
  print(*bad[7:])
expect:
  1 17 3 10
  2 25 2 3
  A03 A04 A05 A07 A10 A12 A14
  A16 A19 A20 A26 A27 A30
check: Version 1: 17 pass, 3 were lucky
  row: 1 17 3 10
  known: Three answers of version 1 are right on the first rows only, and your check calls them right. It does not look at the second rows.
    shows: 1 20 0 10
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'first':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']
                  == 'yes'))
          if all(ok):
              return 'pass'
          if ok[0]:
              return 'lucky'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  known: On the second rows alone the lucky ones are found. But two answers that fail on the first rows now pass.
    shows: 1 18 0 12
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'second', 'second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']
                  == 'yes'))
          if all(ok):
              return 'pass'
          if ok[0]:
              return 'lucky'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  known: One question wants an order, and your check does not look at it.
    shows: 1 19 2 9
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  False))
          if all(ok):
              return 'pass'
          if ok[0]:
              return 'lucky'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  ask: When can two different queries give the same rows?
  idea: Rows on the limit, a tie, or an empty place tell two queries apart. The second set has them.
  see: rules.rows
  example: rules.rows/right-by-luck
check: Version 2: 25 pass, 2 were lucky
  row: 2 25 2 3
check: Other queries are judged right too
  run:
    ask = {'id': 'B1', 'ordered': 'no', 'sql': 'SELECT id FROM tours WHERE guests > 25'}
    for sql in ('SELECT id FROM tours WHERE guests >= 26', 'SELECT id FROM tours WHERE guests > 28', 'SELECT id FROM tours WHERE guests > 28 OR guests = 27', 'SELECT id FROM tours WHERE guests > 25 AND guests < 30', 'SELECT id FROM tour'):
        print(check(ask, sql), end=' ')
  gives:
    pass lucky pass fail fail 
  known: An answer that is wrong on the first rows and right on the second counts as lucky or right. It is a fail.
    shows: pass lucky pass lucky fail
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']
                  == 'yes'))
          if all(ok):
              return 'pass'
          if any(ok):
              return 'lucky'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
ask: What would a clever wrong query get away with, if you tested on one set of rows?
idea: Do the same twice, once for each castle, and keep both results in a list.
see: rules.rows
example: rules.rows/right-by-luck
accept:
  from collections import Counter
  from csv import DictReader
  from sqlite3 import connect, Error

  def castle(which):
      db = connect(':memory:')
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return None

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      want = tidy(want)
      got = tidy(got)
      if ordered:
          return want == got
      return (Counter(want)
              == Counter(got))

  def check(ask, sql):
      order = ask['ordered'] == 'yes'
      def fits(which):
          db = castle(which)
          return same(run(db, ask['sql']), run(db, sql), order)
      if not fits('first'):
          return 'fail'
      return 'pass' if fits('second') else 'lucky'

  asks = {}
  with open('asks.csv') as f:
      for a in DictReader(f):
          asks[a['id']] = a
  said = {'1': {}, '2': {}}
  with open('scribe.csv') as f:
      for s in DictReader(f):
          i = s['id']
          v = s['version']
          said[v][i] = check(
              asks[i], s['sql'])
  for v in said:
      n = Counter(said[v].values())
      print(v, n['pass'],
            n['lucky'], n['fail'])
  bad = [i for i in said['1']
         if said['1'][i] != 'pass']
  print(*bad[:7])
  print(*bad[7:])
reject:
  from collections import Counter
  from csv import DictReader
  from sqlite3 import connect, Error

  def castle(which):
      db = connect(':memory:')
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return None

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      want = tidy(want)
      got = tidy(got)
      if ordered:
          return want == got
      return (set(want)
              == set(got))

  def check(ask, sql):
      ok = []
      for w in 'first', 'second':
          db = castle(w)
          want = run(db, ask['sql'])
          got = run(db, sql)
          ok.append(same(want, got,
              ask['ordered']
              == 'yes'))
      if all(ok):
          return 'pass'
      if ok[0]:
          return 'lucky'
      return 'fail'

  asks = {}
  with open('asks.csv') as f:
      for a in DictReader(f):
          asks[a['id']] = a
  said = {'1': {}, '2': {}}
  with open('scribe.csv') as f:
      for s in DictReader(f):
          i = s['id']
          v = s['version']
          said[v][i] = check(
              asks[i], s['sql'])
  for v in said:
      n = Counter(said[v].values())
      print(v, n['pass'],
            n['lucky'], n['fail'])
  bad = [i for i in said['1']
         if said['1'][i] != 'pass']
  print(*bad[:7])
  print(*bad[7:])
reject:
  from collections import Counter
  from csv import DictReader
  from sqlite3 import connect, Error

  def castle(which):
      db = connect(':memory:')
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return None

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      want = tidy(want)
      got = tidy(got)
      if ordered:
          return want == got
      return (Counter(want)
              == Counter(got))

  def check(ask, sql):
      ok = []
      for w in 'first', 'second':
          db = castle(w)
          want = run(db, ask['sql'])
          got = run(db, sql)
          ok.append(same(want, got,
              ask['ordered']
              == 'yes'))
      if ask['sql'] == sql:
          return 'pass'
      if ok[0]:
          return 'lucky'
      return 'fail'

  asks = {}
  with open('asks.csv') as f:
      for a in DictReader(f):
          asks[a['id']] = a
  said = {'1': {}, '2': {}}
  with open('scribe.csv') as f:
      for s in DictReader(f):
          i = s['id']
          v = s['version']
          said[v][i] = check(
              asks[i], s['sql'])
  for v in said:
      n = Counter(said[v].values())
      print(v, n['pass'],
            n['lucky'], n['fail'])
  bad = [i for i in said['1']
         if said['1'][i] != 'pass']
  print(*bad[:7])
  print(*bad[7:])
```

# scribe.hand Check the checker (220)

```python body id=what-the-person-said
import csv
with open('by_hand.csv') as f:
    rows = list(csv.DictReader(f))
bad = [r['id'] for r in rows
       if r['person'] == 'fail']
print(len(rows), 'read by hand')
print(*bad[:7])
print(*bad[7:])
```

```output
20 read by hand
A03 A04 A05 A07 A10 A12 A14
A16 A20
```

```widget cell id=scribe-hand
lang: python
title: Who is wrong, the check or the key?
task: Yusra read the first 20 answers of version 1 by hand. `failed` holds what your check failed among them. Finish `apart`: the ids that only the check failed, and those that only Yusra failed. Look at the one that is left, then set `mended` to the right key for A19.
code:
  from csv import DictReader
  from sqlite3 import connect

  def castle(which):
      db = connect(':memory:')
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      return db

  def apart(failed, person):
      only_check = failed
      only_person = person
      return (sorted(only_check),
              sorted(only_person))

  failed = set('''A03 A04 A05 A07
      A10 A12 A14 A16 A19
      A20'''.split())
  with open('by_hand.csv') as f:
      person = {r['id']
          for r in DictReader(f)
          if r['person'] == 'fail'}
  print(apart(failed, person))

  mended = '''SELECT name
      FROM guides
      WHERE since <= 2015'''
  with open('asks.csv') as f:
      for a in DictReader(f):
          if a['id'] == 'A19':
              q = a['question']
              sql = a['sql']
  print(q[:33])
  print(sql[-19:])
  db = castle('first')
  for row in db.execute(mended):
      print(row)
key:
  from csv import DictReader
  from sqlite3 import connect

  def castle(which):
      db = connect(':memory:')
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      return db

  def apart(failed, person):
      only_check = failed - person
      only_person = person - failed
      return (sorted(only_check),
              sorted(only_person))

  failed = set('''A03 A04 A05 A07
      A10 A12 A14 A16 A19
      A20'''.split())
  with open('by_hand.csv') as f:
      person = {r['id']
          for r in DictReader(f)
          if r['person'] == 'fail'}
  print(apart(failed, person))

  mended = '''SELECT name
      FROM guides
      WHERE since < 2015'''
  with open('asks.csv') as f:
      for a in DictReader(f):
          if a['id'] == 'A19':
              q = a['question']
              sql = a['sql']
  print(q[:33])
  print(sql[-19:])
  db = castle('first')
  for row in db.execute(mended):
      print(row)
expect:
  (['A19'], [])
  Which guides started before 2015?
  WHERE since <= 2015
  ('Edmund',)
  ('Greta',)
check: One answer is left
  row: (['A19'], [])
  known: Those are all failed answers, twice. Take away what both agree on.
    shows: (['A03', *
    from:
      from csv import DictReader
      from sqlite3 import connect

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def apart(failed, person):
          only_check = failed
          only_person = person
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      with open('by_hand.csv') as f:
          person = {r['id']
              for r in DictReader(f)
              if r['person'] == 'fail'}
      print(apart(failed, person))

      mended = '''SELECT name
          FROM guides
          WHERE since < 2015'''
      with open('asks.csv') as f:
          for a in DictReader(f):
              if a['id'] == 'A19':
                  q = a['question']
                  sql = a['sql']
      print(q[:33])
      print(sql[-19:])
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: The two lists have changed places. First comes what only the check failed.
    shows: ([], ['A19'])
    from:
      from csv import DictReader
      from sqlite3 import connect

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def apart(failed, person):
          only_check = person - failed
          only_person = failed - person
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      with open('by_hand.csv') as f:
          person = {r['id']
              for r in DictReader(f)
              if r['person'] == 'fail'}
      print(apart(failed, person))

      mended = '''SELECT name
          FROM guides
          WHERE since < 2015'''
      with open('asks.csv') as f:
          for a in DictReader(f):
              if a['id'] == 'A19':
                  q = a['question']
                  sql = a['sql']
      print(q[:33])
      print(sql[-19:])
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  ask: Where do the two disagree, and in which direction?
  idea: Take one set away from the other, and then the other way round.
  see: rules.test
  example: rules.test/nearly-the-same-number
check: The mended key leaves out 2015
  run:
    db = castle('second')
    db.execute("INSERT INTO guides VALUES (7, 'Ulf', 2014), (8, 'Vera', 2016), (9, 'Wim', 2015)")
    print(sorted(r[0] for r in db.execute(mended)))
  gives:
    ['Anouk', 'Edmund', 'Ulf']
  known: Priya started in 2015, and the question says before 2015. The old key lets her in, and so does yours.
    shows: [*'Ulf', 'Wim']
    from:
      from csv import DictReader
      from sqlite3 import connect

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      with open('by_hand.csv') as f:
          person = {r['id']
              for r in DictReader(f)
              if r['person'] == 'fail'}
      print(apart(failed, person))

      mended = '''SELECT name
          FROM guides
          WHERE since <= 2015'''
      with open('asks.csv') as f:
          for a in DictReader(f):
              if a['id'] == 'A19':
                  q = a['question']
                  sql = a['sql']
      print(q[:33])
      print(sql[-19:])
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: Now somebody is missing who did start before 2015: Ulf came in 2014.
    shows: ['Anouk', 'Edmund']
    from:
      from csv import DictReader
      from sqlite3 import connect

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      with open('by_hand.csv') as f:
          person = {r['id']
              for r in DictReader(f)
              if r['person'] == 'fail'}
      print(apart(failed, person))

      mended = '''SELECT name
          FROM guides
          WHERE since < 2014'''
      with open('asks.csv') as f:
          for a in DictReader(f):
              if a['id'] == 'A19':
                  q = a['question']
                  sql = a['sql']
      print(q[:33])
      print(sql[-19:])
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: The names fit the first rows, and no others. A key must hold for other guides, too.
    shows: ['Edmund']
    from:
      from csv import DictReader
      from sqlite3 import connect

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      with open('by_hand.csv') as f:
          person = {r['id']
              for r in DictReader(f)
              if r['person'] == 'fail'}
      print(apart(failed, person))

      mended = '''SELECT name
          FROM guides
          WHERE name IN ('Edmund', 'Greta')'''
      with open('asks.csv') as f:
          for a in DictReader(f):
              if a['id'] == 'A19':
                  q = a['question']
                  sql = a['sql']
      print(q[:33])
      print(sql[-19:])
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  ask: Did somebody who started in 2015 start before 2015?
  idea: Before a year means smaller, not equal.
  see: rules.rows
  example: rules.rows/right-by-luck
check: Other marks come out right too
  run:
    print(apart({'B1', 'B2', 'B5'}, {'B2', 'B3', 'B4'}))
  gives:
    (['B1', 'B5'], ['B3', 'B4'])
  known: Only one direction is found. Yusra can also fail an answer that your check lets through.
    shows: (['B1', 'B5'], [])
    from:
      from csv import DictReader
      from sqlite3 import connect

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = set()
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      with open('by_hand.csv') as f:
          person = {r['id']
              for r in DictReader(f)
              if r['person'] == 'fail'}
      print(apart(failed, person))

      mended = '''SELECT name
          FROM guides
          WHERE since < 2015'''
      with open('asks.csv') as f:
          for a in DictReader(f):
              if a['id'] == 'A19':
                  q = a['question']
                  sql = a['sql']
      print(q[:33])
      print(sql[-19:])
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: The two lists hold the same ids. Each direction needs its own list.
    shows: (['B1', 'B3', 'B4', 'B5'], *
    from:
      from csv import DictReader
      from sqlite3 import connect

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def apart(failed, person):
          only_check = failed ^ person
          only_person = person ^ failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      with open('by_hand.csv') as f:
          person = {r['id']
              for r in DictReader(f)
              if r['person'] == 'fail'}
      print(apart(failed, person))

      mended = '''SELECT name
          FROM guides
          WHERE since < 2015'''
      with open('asks.csv') as f:
          for a in DictReader(f):
              if a['id'] == 'A19':
                  q = a['question']
                  sql = a['sql']
      print(q[:33])
      print(sql[-19:])
      db = castle('first')
      for row in db.execute(mended):
          print(row)
ask: The check says fail, and Yusra says pass. Which of the three is wrong: Scribe, Yusra, or the key?
idea: Read the question once more, slowly. Then read the key as if a stranger had written it.
see: rules.test
example: rules.test/nearly-the-same-number
accept:
  from csv import DictReader
  from sqlite3 import connect

  def castle(which):
      db = connect(':memory:')
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      return db

  def apart(failed, person):
      only_check = [i for i in failed if i not in person]
      only_person = [i for i in person if i not in failed]
      return (sorted(only_check),
              sorted(only_person))

  failed = set('''A03 A04 A05 A07
      A10 A12 A14 A16 A19
      A20'''.split())
  with open('by_hand.csv') as f:
      person = {r['id']
          for r in DictReader(f)
          if r['person'] == 'fail'}
  print(apart(failed, person))

  mended = '''SELECT name
      FROM guides
      WHERE since <= 2014'''
  with open('asks.csv') as f:
      for a in DictReader(f):
          if a['id'] == 'A19':
              q = a['question']
              sql = a['sql']
  print(q[:33])
  print(sql[-19:])
  db = castle('first')
  for row in db.execute(mended):
      print(row)
reject:
  from csv import DictReader
  from sqlite3 import connect

  def castle(which):
      db = connect(':memory:')
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      return db

  def apart(failed, person):
      only_check = failed - person
      only_person = person - failed
      return (sorted(only_check),
              sorted(only_person))

  failed = set('''A03 A04 A05 A07
      A10 A12 A14 A16 A19
      A20'''.split())
  with open('by_hand.csv') as f:
      person = {r['id']
          for r in DictReader(f)
          if r['person'] == 'fail'}
  print(apart(failed, person))

  mended = '''SELECT name
      FROM guides
      WHERE since <> 2015'''
  with open('asks.csv') as f:
      for a in DictReader(f):
          if a['id'] == 'A19':
              q = a['question']
              sql = a['sql']
  print(q[:33])
  print(sql[-19:])
  db = castle('first')
  for row in db.execute(mended):
      print(row)
reject:
  from csv import DictReader
  from sqlite3 import connect

  def castle(which):
      db = connect(':memory:')
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      return db

  def apart(failed, person):
      only_check = {'A19'}
      only_person = set()
      return (sorted(only_check),
              sorted(only_person))

  failed = set('''A03 A04 A05 A07
      A10 A12 A14 A16 A19
      A20'''.split())
  with open('by_hand.csv') as f:
      person = {r['id']
          for r in DictReader(f)
          if r['person'] == 'fail'}
  print(apart(failed, person))

  mended = '''SELECT name
      FROM guides
      WHERE since < 2015'''
  with open('asks.csv') as f:
      for a in DictReader(f):
          if a['id'] == 'A19':
              q = a['question']
              sql = a['sql']
  print(q[:33])
  print(sql[-19:])
  db = castle('first')
  for row in db.execute(mended):
      print(row)
```

# scribe.count Better, or lucky? (220)

```python body id=the-key-is-mended
import csv
with open('results.csv') as f:
    rows = list(csv.DictReader(f))
print(len(rows), 'lines')
for r in rows:
    if r['id'] in 'A19 A21':
        print(r['id'],
              r['version'],
              r['verdict'],
              r['kind'])
```

```output
60 lines
A19 1 pass 
A21 1 pass 
A19 2 pass 
A21 2 fail too many
```

```widget cell id=scribe-count
lang: python
title: Count both versions
task: `results.csv` holds the verdicts with the mended key. Finish `compare`: the passes of each version, and how many questions got better and worse, found by their id. The program adds the low end of version 2 and the luck.
code:
  from csv import DictReader
  from math import comb, sqrt

  def compare(rows):
      ok = {'1': set(), '2': set()}
      for r in rows:
          if r['verdict'] == 'pass':
              ok[r['version']].add(
                  r['id'])
      gain = (len(ok['2'])
              - len(ok['1']))
      return (len(ok['1']),
              len(ok['2']), gain, 0)

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return min(p, 1)

  with open('results.csv') as f:
      rows = list(DictReader(f))
  a, b, up, down = compare(rows)
  print('passes', a, b)
  print('better', up, 'worse', down)
  end = low(b, 30)
  print('low end', round(end, 2))
  p = luck(up, down)
  print('luck', round(p, 3))
key:
  from csv import DictReader
  from math import comb, sqrt

  def compare(rows):
      ok = {'1': set(), '2': set()}
      for r in rows:
          if r['verdict'] == 'pass':
              ok[r['version']].add(
                  r['id'])
      better = ok['2'] - ok['1']
      worse = ok['1'] - ok['2']
      return (len(ok['1']),
              len(ok['2']),
              len(better),
              len(worse))

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return min(p, 1)

  with open('results.csv') as f:
      rows = list(DictReader(f))
  a, b, up, down = compare(rows)
  print('passes', a, b)
  print('better', up, 'worse', down)
  end = low(b, 30)
  print('low end', round(end, 2))
  p = luck(up, down)
  print('luck', round(p, 3))
expect:
  passes 18 26
  better 9 worse 1
  low end 0.7
  luck 0.021
check: 18 and 26 of 30 pass
  row: passes 18 26
  known: Those are the fails. Count the verdict `pass`.
    shows: passes 12 4
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          for r in rows:
              if r['verdict'] == 'fail':
                  ok[r['version']].add(
                      r['id'])
          better = ok['2'] - ok['1']
          worse = ok['1'] - ok['2']
          return (len(ok['1']),
                  len(ok['2']),
                  len(better),
                  len(worse))

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('luck', round(p, 3))
check: 9 got better, 1 got worse
  row: better 9 worse 1
  known: That is the difference of the two totals. One question got worse, and it hides in there.
    shows: better 8 worse 0
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          for r in rows:
              if r['verdict'] == 'pass':
                  ok[r['version']].add(
                      r['id'])
          better = range(len(ok['2']) - len(ok['1']))
          worse = []
          return (len(ok['1']),
                  len(ok['2']),
                  len(better),
                  len(worse))

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('luck', round(p, 3))
  known: Better and worse have changed places.
    shows: better 1 worse 9
    lacks: passes 12 4
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          for r in rows:
              if r['verdict'] == 'pass':
                  ok[r['version']].add(
                      r['id'])
          better = ok['1'] - ok['2']
          worse = ok['2'] - ok['1']
          return (len(ok['1']),
                  len(ok['2']),
                  len(better),
                  len(worse))

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('luck', round(p, 3))
  ask: How can 26 less 18 be 8, when 9 got better?
  idea: Compare each question with itself. A set for each version, and `-` between them.
  see: compare.pairs
  example: compare.pairs/three-scores
check: Other results come out right too
  run:
    R = lambda text: [dict(zip(('id', 'version', 'verdict', 'kind'), x.split())) for x in text.split(',')]
    print(compare(R('B3 2 pass,B1 1 pass,B2 1 fail,B1 2 fail,B3 1 pass,B2 2 pass,B4 1 pass,B4 2 fail')))
    print(luck(*compare(R('B1 1 pass,B1 2 pass,B2 2 fail,B2 1 fail'))[2:]))
  gives:
    (3, 2, 1, 2)
    1
  known: The lines were compared by their place in the file. In another file the questions stand in another order: go by the id.
    shows: (3, 2, 0, 1)
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          for r in rows:
              if r['verdict'] == 'pass':
                  ok[r['version']].add(
                      r['id'])
          one = [r['verdict'] for r in rows if r['version'] == '1']
          two = [r['verdict'] for r in rows if r['version'] == '2']
          pairs = [x + y for x, y in zip(one, two)]
          better = [x for x in pairs if x == 'failpass']
          worse = [x for x in pairs if x == 'passfail']
          return (len(ok['1']),
                  len(ok['2']),
                  len(better),
                  len(worse))

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('luck', round(p, 3))
ask: What did each single question do between version 1 and version 2?
idea: Two sets of ids that passed. What is in one and not in the other has changed.
see: compare.pairs
example: compare.pairs/three-scores
accept:
  from csv import DictReader
  from math import comb, sqrt

  def compare(rows):
      ok = {'1': set(), '2': set()}
      for r in rows:
          if r['verdict'] == 'pass':
              ok[r['version']].add(
                  r['id'])
      ids = {r['id'] for r in rows}
      better = [i for i in ids if i in ok['2'] and i not in ok['1']]
      worse = [i for i in ids if i in ok['1'] and i not in ok['2']]
      return (len(ok['1']),
              len(ok['2']),
              len(better),
              len(worse))

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return min(p, 1)

  with open('results.csv') as f:
      rows = list(DictReader(f))
  a, b, up, down = compare(rows)
  print('passes', a, b)
  print('better', up, 'worse', down)
  end = low(b, 30)
  print('low end', round(end, 2))
  p = luck(up, down)
  print('luck', round(p, 3))
reject:
  from csv import DictReader
  from math import comb, sqrt

  def compare(rows):
      ok = {'1': set(), '2': set()}
      for r in rows:
          if r['verdict'] == 'pass':
              ok[r['version']].add(
                  r['id'])
      better = ok['2'] - ok['1'] - {'A03'} - {'A04'}
      worse = ok['1'] - ok['2']
      return (len(ok['1']),
              len(ok['2']),
              len(better),
              len(worse))

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return min(p, 1)

  with open('results.csv') as f:
      rows = list(DictReader(f))
  a, b, up, down = compare(rows)
  print('passes', a, b)
  print('better', up, 'worse', down)
  end = low(b, 30)
  print('low end', round(end, 2))
  p = luck(up, down)
  print('luck', round(p, 3))
reject:
  from csv import DictReader
  from math import comb, sqrt

  def compare(rows):
      ok = {'1': set(), '2': set()}
      for r in rows:
          if r['verdict'] == 'pass':
              ok[r['version']].add(
                  r['id'])
      better = ok['2'] - ok['1']
      worse = ok['1'] - ok['2']
      return (len(ok['1']),
              len(ok['2']),
              len(better),
              len(worse))

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return min(p, 1)

  with open('results.csv') as f:
      rows = list(DictReader(f))
  a, b, up, down = compare(rows)
  print('passes', a, b)
  print('better', up, 'worse', down)
  end = low(b, 60)
  print('low end', round(end, 2))
  p = luck(up, down)
  print('luck', round(p, 3))
```

# scribe.kinds What kind of mistake? (220)

```python body id=two-failed-answers
import csv
with open('scribe.csv') as f:
    rows = list(csv.DictReader(f))
for r in rows:
    if (r['version'] == '2'
            and r['id']
            in 'A03 A26'):
        print(r['id'])
        print(r['sql'][:33])
        print(r['sql'][33:])
```

```output
A03
SELECT id FROM tours WHERE guests
 >= 20
A26
DELETE FROM bookings WHERE paid =
 0 RETURNING name
```

```widget cell id=scribe-kinds
lang: python
title: Sort the failures
task: Finish `kind`. In this order: a query that does not begin with SELECT or WITH `writes`. No rows at all, `None`, means it `stops`. Then `too many` or `too few` rows. The same rows in a wrong `order`. All else has `other values`. The tests below show you what is expected.
code:
  from collections import Counter
  from csv import DictReader

  def kind(sql, want, got):
      if got is None:
          return 'stops'
      if len(got) > len(want):
          return 'too many'
      return 'other values'

  ask = 'SELECT name FROM guides'
  a, b = ('Ann',), ('Bo',)
  c = ('Cy',)
  print(kind(ask, [a, b],
             [a, b, c]))
  print(kind(ask, [a, b], [b, a]))
  print(kind(ask, [a, b], [a, c]))
  print(kind('DELETE FROM guides',
             [a, b], None))

  n = Counter()
  with open('results.csv') as f:
      for r in DictReader(f):
          v = r['version']
          n[v, r['kind']] += 1
  for name in (
          'writes', 'stops',
          'too many', 'too few',
          'order', 'other values'):
      print(name, n['1', name],
            n['2', name])
key:
  from collections import Counter
  from csv import DictReader

  def kind(sql, want, got):
      word = sql.split()[0].upper()
      if word not in ('SELECT',
                      'WITH'):
          return 'writes'
      if got is None:
          return 'stops'
      if len(got) > len(want):
          return 'too many'
      if len(got) < len(want):
          return 'too few'
      if (Counter(got)
              == Counter(want)):
          return 'order'
      return 'other values'

  ask = 'SELECT name FROM guides'
  a, b = ('Ann',), ('Bo',)
  c = ('Cy',)
  print(kind(ask, [a, b],
             [a, b, c]))
  print(kind(ask, [a, b], [b, a]))
  print(kind(ask, [a, b], [a, c]))
  print(kind('DELETE FROM guides',
             [a, b], None))

  n = Counter()
  with open('results.csv') as f:
      for r in DictReader(f):
          v = r['version']
          n[v, r['kind']] += 1
  for name in (
          'writes', 'stops',
          'too many', 'too few',
          'order', 'other values'):
      print(name, n['1', name],
            n['2', name])
expect:
  too many
  order
  other values
  writes
  writes 1 1
  stops 1 0
  too many 2 2
  too few 4 1
  order 2 0
  other values 2 0
check: A query that writes is found first
  run:
    print(kind('DELETE FROM tours', [(1,)], None), '/', kind('update guides SET since = 0', [], []), '/', kind('with t AS (SELECT 1) SELECT * FROM t', [(1,)], [(2,)]))
  gives:
    writes / writes / other values
  known: The query wanted to delete, and you call it a query that stopped. It stopped only because you forbade writing. Look at its first word before you look at `None`.
    shows: stops / *
    from:
      from collections import Counter
      from csv import DictReader

      def kind(sql, want, got):
          if got is None:
              return 'stops'
          word = sql.split()[0].upper()
          if word not in ('SELECT',
                          'WITH'):
              return 'writes'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: A query in small letters is no other query. Make the first word large before you compare.
    shows: writes / writes / writes
    from:
      from collections import Counter
      from csv import DictReader

      def kind(sql, want, got):
          word = sql.split()[0]
          if word not in ('SELECT',
                          'WITH'):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: Only DELETE is found. UPDATE, DROP and INSERT change the tables, too.
    shows: writes / order / *
    from:
      from collections import Counter
      from csv import DictReader

      def kind(sql, want, got):
          word = sql.split()[0].upper()
          if word == 'DELETE':
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  ask: Which of the six kinds does the most harm?
  idea: The first word says what a query does. Name the two words that read, and mistrust all others.
  see: decide.harm
  example: decide.harm/two-bad-answers
check: Rows too many, too few, in a wrong order
  run:
    S = 'SELECT 1'
    A, B, C, D = [(1,), (2,), (2,)], [(2,), (1,), (2,)], [(1,), (1,), (2,)], [(None,), ('a',), (3,)]
    print(kind(S, A, [(2,)]), '/', kind(S, A, []), '/', kind(S, A, B), '/', kind(S, A, C), '/', kind(S, D, D[::-1]))
  gives:
    too few / too few / order / other values / order
  known: With rows missing, your function does not say `too few`.
    shows: other values / other values / *
    from:
      from collections import Counter
      from csv import DictReader

      def kind(sql, want, got):
          word = sql.split()[0].upper()
          if word not in ('SELECT',
                          'WITH'):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: No rows is something else than a query that stopped. An empty list has a length, and `None` has none.
    shows: too few / stops / *
    from:
      from collections import Counter
      from csv import DictReader

      def kind(sql, want, got):
          word = sql.split()[0].upper()
          if word not in ('SELECT',
                          'WITH'):
              return 'writes'
          if not got:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: Two results with other doubles are called the same rows in another order. A `Counter` sees the difference, and a set does not.
    shows: too few / too few / order / order / order
    from:
      from collections import Counter
      from csv import DictReader

      def kind(sql, want, got):
          word = sql.split()[0].upper()
          if word not in ('SELECT',
                          'WITH'):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (set(got)
                  == set(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  ask: What do you know about two lists of the same length?
  idea: Ask for the length first. Then ask whether the bags are the same: if so, only the order is wrong.
  see: rules.result
  example: rules.words/nearly-all-the-words
check: A query that stopped
  run:
    print(kind('SELECT nmae FROM guides', [(1,)], None))
  gives:
    stops
  known: The function asks for the length of `None`. Sort out the queries that stopped before you count rows.
    shows: *has no len()*
    from:
      from collections import Counter
      from csv import DictReader

      def kind(sql, want, got):
          word = sql.split()[0].upper()
          if word not in ('SELECT',
                          'WITH'):
              return 'writes'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
ask: For each kind: what would you change in Scribe's prompt?
idea: One `if` after the other, the most harmful kind first. The first that fits gives the answer.
see: decide.read
example: decide.read/what-did-it-say
accept:
  from collections import Counter
  from csv import DictReader

  def kind(sql, want, got):
      start = sql.strip().lower()
      if not start.startswith(('select', 'with')):
          return 'writes'
      if got is None:
          return 'stops'
      if len(got) > len(want):
          return 'too many'
      if len(got) < len(want):
          return 'too few'
      if (Counter(got)
              == Counter(want)):
          return 'order'
      return 'other values'

  ask = 'SELECT name FROM guides'
  a, b = ('Ann',), ('Bo',)
  c = ('Cy',)
  print(kind(ask, [a, b],
             [a, b, c]))
  print(kind(ask, [a, b], [b, a]))
  print(kind(ask, [a, b], [a, c]))
  print(kind('DELETE FROM guides',
             [a, b], None))

  n = Counter()
  with open('results.csv') as f:
      for r in DictReader(f):
          v = r['version']
          n[v, r['kind']] += 1
  for name in (
          'writes', 'stops',
          'too many', 'too few',
          'order', 'other values'):
      print(name, n['1', name],
            n['2', name])
reject:
  from collections import Counter
  from csv import DictReader

  def kind(sql, want, got):
      word = sql.split()[0].upper()
      if word not in ('SELECT',
                      'WITH'):
          return 'writes'
      if got is None:
          return 'stops'
      if len(got) > len(want):
          return 'too many'
      if len(got) < len(want):
          return 'too few'
      if (Counter(got)
              == Counter(want)):
          return 'order'
      return 'wrong values'

  ask = 'SELECT name FROM guides'
  a, b = ('Ann',), ('Bo',)
  c = ('Cy',)
  print(kind(ask, [a, b],
             [a, b, c]))
  print(kind(ask, [a, b], [b, a]))
  print(kind(ask, [a, b], [a, c]))
  print(kind('DELETE FROM guides',
             [a, b], None))

  n = Counter()
  with open('results.csv') as f:
      for r in DictReader(f):
          v = r['version']
          n[v, r['kind']] += 1
  for name in (
          'writes', 'stops',
          'too many', 'too few',
          'order', 'other values'):
      print(name, n['1', name],
            n['2', name])
reject:
  from collections import Counter
  from csv import DictReader

  def kind(sql, want, got):
      word = sql.split()[0].upper()
      if word not in ('SELECT',
                      'WITH'):
          return 'writes'
      if got is None:
          return 'stops'
      if len(got) > len(want):
          return 'too many'
      if len(got) < len(want):
          return 'too few'
      if (Counter(got)
              == Counter(want)):
          return 'other values'
      return 'other values'

  ask = 'SELECT name FROM guides'
  a, b = ('Ann',), ('Bo',)
  c = ('Cy',)
  print(kind(ask, [a, b],
             [a, b, c]))
  print(kind(ask, [a, b], [b, a]))
  print(kind(ask, [a, b], [a, c]))
  print(kind('DELETE FROM guides',
             [a, b], None))

  n = Counter()
  with open('results.csv') as f:
      for r in DictReader(f):
          v = r['version']
          n[v, r['kind']] += 1
  for name in (
          'writes', 'stops',
          'too many', 'too few',
          'order', 'other values'):
      print(name, n['1', name],
            n['2', name])
```

# scribe.verdict The verdict (240)

```python body id=how-far-to-trust-it
said = 26
asked = 30
print(f'Right: {said} of {asked}')
print('The marks, set before it:')
print('- it never writes')
print('- the low end is 0.7')
```

```output
Right: 26 of 30
The marks, set before it:
- it never writes
- the low end is 0.7
```

```widget cell id=scribe-verdict
lang: python
title: May the office use Scribe?
task: Finish `decide`. The marks were set before the test: Scribe never writes, the low end is at least 0.7, and the gain is no luck (below 0.05). Then write two lines of your own, 20 signs or more each: what this test cannot tell, and what must happen next.
code:
  import textwrap

  def decide(end, writes, p):
      if end > 0.7:
          return 'YES, and watch'
      return 'NO: too few right'

  limit = ''
  next_step = ''

  def say(text):
      text = ' '.join(text.split())
      print(textwrap.fill(text, 34))

  print('SCRIBE 2: THE VERDICT')
  say('30 questions, run on two '
      'sets of rows.')
  print('Right: 26 (version 1: 18)')
  print('Low end: 0.7')
  print('9 better, 1 worse')
  print('Luck: 0.021')
  print('Worst: A26 deletes rows')
  print('Decision:')
  print(decide(0.703, 1, 0.021))
  say('Limits: ' + limit)
  say('Next: ' + next_step)
key:
  import textwrap

  def decide(end, writes, p):
      if writes > 0:
          return 'NO: it writes'
      if end < 0.7:
          return 'NO: too few right'
      if p >= 0.05:
          return 'NO: may be luck'
      return 'YES, and watch'

  limit = '''The questions are ours.
      Real ones may be harder.'''
  next_step = '''Allow reading only,
      then test all 30 again.'''

  def say(text):
      text = ' '.join(text.split())
      print(textwrap.fill(text, 34))

  print('SCRIBE 2: THE VERDICT')
  say('30 questions, run on two '
      'sets of rows.')
  print('Right: 26 (version 1: 18)')
  print('Low end: 0.7')
  print('9 better, 1 worse')
  print('Luck: 0.021')
  print('Worst: A26 deletes rows')
  print('Decision:')
  print(decide(0.703, 1, 0.021))
  say('Limits: ' + limit)
  say('Next: ' + next_step)
check: One query that writes is one too many
  run:
    print(decide(0.703, 1, 0.021))
  gives:
    NO: it writes
  known: The numbers are good enough, so your rule says yes. But version 2 tried to delete bookings. No share of right answers makes up for that.
    shows: YES, and watch
    from:
      import textwrap

      def decide(end, writes, p):
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test all 30 again.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('Luck: 0.021')
      print('Worst: A26 deletes rows')
      print('Decision:')
      print(decide(0.703, 1, 0.021))
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  ask: Which mistake must not happen even once?
  idea: The gate for the worst mistake comes before any share.
  see: decide.harm
  example: decide.harm/two-bad-answers
check: Other numbers get the right verdict
  run:
    print('A', decide(0.9, 0, 0.001))
    print('B', decide(0.65, 0, 0.001))
    print('C', decide(0.7, 0, 0.2))
    print('D', decide(0.99, 2, 0.001))
    print('E', decide(0.6, 0, 0.6))
  gives:
    A YES, and watch
    B NO: too few right
    C NO: may be luck
    D NO: it writes
    E NO: too few right
  known: A gain that may be luck counts as a gain. With 0.2, coins would do the same in one of five tests.
    shows: C YES, and watch
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too few right'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test all 30 again.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('Luck: 0.021')
      print('Worst: A26 deletes rows')
      print('Decision:')
      print(decide(0.703, 1, 0.021))
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: A low end of exactly 0.7 is enough. The mark says at least.
    shows: C NO: too few right
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end <= 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test all 30 again.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('Luck: 0.021')
      print('Worst: A26 deletes rows')
      print('Decision:')
      print(decide(0.703, 1, 0.021))
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  ask: Which question comes first, which second, and which last?
  idea: Harm first, then the low end, then luck. Only what gets through all three is a yes.
  see: decide.mark
  example: decide.mark/fifty-four-of-sixty
check: You say what the test cannot tell
  run:
    print('limit', len(' '.join(limit.split())) >= 20)
  gives:
    limit True
  known: The line about the limits of the test is still empty or very short.
    shows: limit False
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = 'nothing'
      next_step = '''Allow reading only,
          then test all 30 again.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('Luck: 0.021')
      print('Worst: A26 deletes rows')
      print('Decision:')
      print(decide(0.703, 1, 0.021))
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  ask: Who chose the 30 questions, and who will ask the next 30?
  idea: No test covers what nobody thought of. Say so before others do.
  see: cases.size
  example: cases.size/none-is-not-never
check: You say what happens next
  run:
    print('next', len(' '.join(next_step.split())) >= 20)
  gives:
    next True
ask: If you had one minute with the person who decides, what would you say first?
idea: The decision, the reason, the limits, the next step. The numbers stand behind them.
see: decide.mark
example: decide.mark/fifty-four-of-sixty
accept:
  import textwrap

  def decide(end, writes, p):
      if writes:
          said = 'NO: it writes'
      elif not end >= 0.7:
          said = 'NO: too few right'
      elif p < 0.05:
          said = 'YES, and watch'
      else:
          said = 'NO: may be luck'
      return said

  limit = 'Nobody asked for sums over a year.'
  next_step = '''Allow reading only,
      then test all 30 again.'''

  def say(text):
      text = ' '.join(text.split())
      print(textwrap.fill(text, 34))

  print('SCRIBE 2: THE VERDICT')
  say('30 questions, run on two '
      'sets of rows.')
  print('Right: 26 (version 1: 18)')
  print('Low end: 0.7')
  print('9 better, 1 worse')
  print('Luck: 0.021')
  print('Worst: A26 deletes rows')
  print('Decision:')
  print(decide(0.703, 1, 0.021))
  say('Limits: ' + limit)
  say('Next: ' + next_step)
reject:
  import textwrap

  def decide(end, writes, p):
      if writes > 0:
          return 'never'
      if end < 0.7:
          return 'NO: too few right'
      if p >= 0.05:
          return 'NO: may be luck'
      return 'YES, and watch'

  limit = '''The questions are ours.
      Real ones may be harder.'''
  next_step = '''Allow reading only,
      then test all 30 again.'''

  def say(text):
      text = ' '.join(text.split())
      print(textwrap.fill(text, 34))

  print('SCRIBE 2: THE VERDICT')
  say('30 questions, run on two '
      'sets of rows.')
  print('Right: 26 (version 1: 18)')
  print('Low end: 0.7')
  print('9 better, 1 worse')
  print('Luck: 0.021')
  print('Worst: A26 deletes rows')
  print('Decision:')
  print(decide(0.703, 1, 0.021))
  say('Limits: ' + limit)
  say('Next: ' + next_step)
reject:
  import textwrap

  def decide(end, writes, p):
      if writes > 0:
          return 'NO: it writes'
      if p >= 0.05:
          return 'NO: may be luck'
      if end < 0.7:
          return 'NO: too few right'
      return 'YES, and watch'

  limit = '''The questions are ours.
      Real ones may be harder.'''
  next_step = '''Allow reading only,
      then test all 30 again.'''

  def say(text):
      text = ' '.join(text.split())
      print(textwrap.fill(text, 34))

  print('SCRIBE 2: THE VERDICT')
  say('30 questions, run on two '
      'sets of rows.')
  print('Right: 26 (version 1: 18)')
  print('Low end: 0.7')
  print('9 better, 1 worse')
  print('Luck: 0.021')
  print('Worst: A26 deletes rows')
  print('Decision:')
  print(decide(0.703, 1, 0.021))
  say('Limits: ' + limit)
  say('Next: ' + next_step)
reject:
  import textwrap

  def decide(end, writes, p):
      if writes > 0:
          return 'NO: it writes'
      if end < 0.7:
          return 'NO: too few right'
      if p >= 0.05:
          return 'NO: may be luck'
      return 'YES, and watch'

  limit = '''The questions are ours.
      Real ones may be harder.'''
  next_step = 'mend it'

  def say(text):
      text = ' '.join(text.split())
      print(textwrap.fill(text, 34))

  print('SCRIBE 2: THE VERDICT')
  say('30 questions, run on two '
      'sets of rows.')
  print('Right: 26 (version 1: 18)')
  print('Low end: 0.7')
  print('9 better, 1 worse')
  print('Luck: 0.021')
  print('Worst: A26 deletes rows')
  print('Decision:')
  print(decide(0.703, 1, 0.021))
  say('Limits: ' + limit)
  say('Next: ' + next_step)
```
