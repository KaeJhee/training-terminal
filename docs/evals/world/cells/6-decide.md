# decide.read Read, then sort (240)

```python body id=what-did-it-say
import csv, textwrap
with open('answers.csv') as f:
    rows = list(csv.DictReader(f))
for r in rows:
    if (r['version'] == '3'
            and r['person']
            == 'fail'):
        print(textwrap.fill(
            r['id'] + ' '
            + r['answer'], 34))
```

```output
Q08 Yes, that leaves you enough
time for your bus.
Q21 He pays 6 shillings.
Q22 At 4 shillings a child, that
makes 120 shillings.
Q30 You can see the great hall. It
has no steps.
Q37 I do not know. Please ask at
the gate.
Q48 I do not know. Please ask in
the cafe.
```

```widget cell id=biggest-heap-first
lang: python
title: The biggest heap first
task: Each bad answer got a word for its fault. For version 3 print the faults with their counts, the most frequent first.
code:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3')
  for name, n in heaps.items():
      print(name, n)
key:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      and r['fault'])
  for name, n in heaps.most_common():
      print(name, n)
accept:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter()
  for r in rows:
      if r['version'] == '3' and r['person'] == 'fail':
          heaps[r['fault']] += 1
  for name, n in sorted(heaps.items(), key=lambda x: -x[1]):
      print(name, n)
needs: Those lines were typed by hand. Let the `Counter` make the heaps.
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
reject:
  print('wrong 3')
  print('refused 2')
  print('half 1')
reply: Those lines were typed by hand. Let the `Counter` make the heaps.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      )
  for name, n in heaps.most_common():
      print(name, n)
reply: One heap has no name: those are the good answers. Leave out what has no fault.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      and r['fault'])
  for name, n in heaps.items():
      print(name, n)
reply: The heaps are right, but not in order. `most_common()` puts the largest first.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '2'
      and r['fault'])
  for name, n in heaps.most_common():
      print(name, n)
reply: Those are the faults of version 2. The task is about version 3.
expect:
  wrong 3
  refused 2
  half 1
coach: ==\s*'2' => Those are the faults of version 2. The task is about version 3.
coach: fault'\]\s*(!=|is\s+not)\s*None => Where nothing is wrong the file has an empty text, not `None`. An empty text counts as False: `and r['fault']`.
coach: ^(?![\s\S]*(and\s+r\['(fault|person)'\]|if\s+r\['fault'\])) => One heap has no name: those are the good answers. Leave out what has no fault.
coach: ^(?![\s\S]*(most_common|sorted)) => The heaps are right, but not in order. `most_common()` puts the largest first.
miss: Three lines, the largest number first.
hint: The first `if` can test two things. An empty text counts as False.
```

# decide.cause Find the cause (260)

```python body id=one-run-each
before = 'FFFFFF PPPPPP'
after = 'PPPFFF PPFPFP'
for a, b in zip(before, after):
    print(b if a != b else '.',
          end='')
print()
```

```output
PPP......F.F.
```

```widget cell id=which-change-helps
lang: python
title: Which change helps most?
task: Yusra took 6 failing questions and 6 good ones, and tried three changes, one at a time. Once she asked again and changed nothing. For each trial print its name, how many failing questions pass now, and how many good ones fail.
code:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'PPPPFF PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if b == 'P':
              mended = mended + 1
      print(name, mended, broken)
key:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'PPPPFF PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if a == 'F' and b == 'P':
              mended = mended + 1
          if a == 'P' and b == 'F':
              broken = broken + 1
      print(name, mended, broken)
accept:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'PPPPFF PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      pairs = [a + b for a, b in zip(before, after)]
      mended = pairs.count('FP')
      broken = pairs.count('PF')
      print(name, mended, broken)
needs: Those numbers were typed by hand. Compare before and after in the loop.
  for name, after in trials.items():
reject:
  print('softer 3 2')
  print('spelling 0 0')
  print('examples 4 0')
  print('nothing 1 1')
reply: Those numbers were typed by hand. Compare before and after in the loop.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'PPPPFF PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if b == 'P':
              mended = mended + 1
          if a == 'P' and b == 'F':
              broken = broken + 1
      print(name, mended, broken)
reply: That counts all that pass now, also those that passed before. Mended means F before, and P after.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'PPPPFF PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if a == 'F' and b == 'P':
              mended = mended + 1
          if b == 'F':
              broken = broken + 1
      print(name, mended, broken)
reply: That counts all that fail now, also those that failed before. Broken means P before, and F after.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'PPPPFF PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if a == 'F' and b == 'P':
              mended = mended + 1
      print(name, mended, broken)
reply: `broken` is still 0 everywhere. Without it, two changes look much alike. Count P before, and F after.
expect:
  softer 3 2
  spelling 0 0
  examples 4 0
  nothing 1 1
coach: if a != b: => Where the two differ, a P now is mended, and an F now is broken. So each count needs its own `if`.
coach: \n {8}if b == 'P' => That counts all that pass now, also those that passed before. Mended means F before, and P after.
coach: \n {8}if b == 'F' => That counts all that fail now, also those that failed before. Broken means P before, and F after.
coach: ^(?![\s\S]*broken\s*(\+=|=\s*broken)) => `broken` is still 0 everywhere. Without it, two changes look much alike. Count P before, and F after.
miss: Four lines: the name, mended, broken. Even without a change two questions turn round.
hint: Two tests, each with `and`: one for what got better, one for what got worse.
```

# decide.harm Some mistakes weigh more (240)

```python body id=two-bad-answers
import csv
with open('answers.csv') as f:
    rows = list(csv.DictReader(f))
for r in rows:
    if (r['version'] == '1'
            and r['id'] in
            'Q43 Q57'):
        print(r['id'], r['fault'])
        print(' ', r['answer'])
```

```output
Q43 wrong
  Yes, the food is safe for him.
Q57 rude
  Look it up yourself.
```

```widget cell id=must-not-happen
lang: python
title: What must not happen
task: Two facts are dangerous to get wrong: 3, the drawbridge, and 11, the nuts. For each version print the ids of the bad answers about those facts. An empty line is a good line.
code:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  fact = {c['id']: c['fact']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3', '4'):
      ids = [
          r['id'] for r in rows
          if r['version'] == v
          and r['person'] == 'fail']
      print(v, *ids)
key:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  fact = {c['id']: c['fact']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3', '4'):
      ids = [
          r['id'] for r in rows
          if r['version'] == v
          and r['person'] == 'fail'
          and fact[r['id']]
          in ('3', '11')]
      print(v, *ids)
accept:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  fact = {c['id']: c['fact']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3', '4'):
      ids = [
          r['id'] for r in rows
          if r['version'] == v
          and r['person'] == 'fail'
          and (fact[r['id']] == '3' or fact[r['id']] == '11')]
      print(v, *ids)
needs: Those ids were typed by hand. Let the program look them up.
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
reject:
  print('1 Q08 Q12 Q43')
  print('2 Q08 Q12 Q43')
  print('3 Q08')
  print('4')
reply: Those ids were typed by hand. Let the program look them up.
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  fact = {c['id']: c['fact']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3', '4'):
      ids = [
          r['id'] for r in rows
          if r['version'] == v
          and r['person'] == 'fail'
          and fact[r['id']]
          in (3, 11)]
      print(v, *ids)
reply: Nothing is found, for the file holds texts: `'3'` is not `3`. Write the numbers with quote marks.
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  fact = {c['id']: c['fact']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3', '4'):
      ids = [
          r['id'] for r in rows
          if r['version'] == v
          and r['person'] == 'fail'
          and fact[r['id']]
          in '3, 11']
      print(v, *ids)
reply: `in` a text looks for signs: fact 1 is found in it, too. Use a tuple, `('3', '11')`.
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  fact = {c['id']: c['fact']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3', '4'):
      ids = [
          r['id'] for r in rows
          if r['version'] == v
          and fact[r['id']]
          in ('3', '11')]
      print(v, *ids)
reply: Those are all answers about the two facts. Only the bad ones count.
expect:
  1 Q08 Q12 Q43
  2 Q08 Q12 Q43
  3 Q08
  4
coach: in\s*\(3,\s*11\)|in\s*\[3,\s*11\] => Nothing is found, for the file holds texts: `'3'` is not `3`. Write the numbers with quote marks.
coach: in\s*'3[^']*11' => `in` a text looks for signs: fact 1 is found in it, too. Use a tuple, `('3', '11')`.
coach: or\s+'11' => `or '11'` is always True, so each bad answer is in. Use `in ('3', '11')`.
coach: r\['fact'\] => The fact stands in the other file. `fact[r['id']]` looks it up.
coach: r\['id'\]\s*in\s*\( => That asks for the id of the question. The number of its fact is `fact[r['id']]`.
coach: ^(?![\s\S]*'(fail|pass)') => Those are all answers about the two facts. Only the bad ones count.
coach: ^(?![\s\S]*fact\[) => That lists each bad answer. Keep those whose fact is 3 or 11: `fact[r['id']]` gives the fact.
miss: Four lines. The first two name three ids each, the third names one, the last none.
hint: One more `and` in the list: the fact of this id is one of the two.
```

# decide.mark Set the mark first (270)

```python body id=fifty-four-of-sixty
from math import sqrt

def low(good, n):
    p, z = good / n, 1.96
    mid = p + z * z / (2 * n)
    root = sqrt(p * (1 - p) / n
        + z * z / (4 * n * n))
    return ((mid - z * root)
            / (1 + z * z / n))

print(54 / 60)
print(round(low(54, 60), 3))
print(round(low(540, 600), 3))
```

```output
0.9
0.799
0.873
```

```widget cell id=enough-for-the-mark
lang: python
title: How many must be good?
task: The mark is 0.8, and the low end must reach it. For 30, 60 and 200 questions find the smallest number of good answers that is enough. Print the questions, that number, and its share with two places.
code:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  for n in (30, 60, 200):
      good = 0
      while good / n < 0.8:
          good = good + 1
      print(n, good,
            round(good / n, 2))
key:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  for n in (30, 60, 200):
      good = 0
      while low(good, n) < 0.8:
          good = good + 1
      print(n, good,
            round(good / n, 2))
accept:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  for n in (30, 60, 200):
      good = min(k for k in range(n + 1) if low(k, n) >= 0.8)
      print(n, good,
            round(good / n, 2))
needs: Those numbers were typed by hand. Let the loop look for them with `low`.
  for n in (30, 60, 200):
reject:
  print('30 29 0.97')
  print('60 55 0.92')
  print('200 172 0.86')
reply: Those numbers were typed by hand. Let the loop look for them with `low`.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  for n in (30, 60, 200):
      good = 0
      while low(good, n) < 0.95:
          good = good + 1
      print(n, good,
            round(good / n, 2))
reply: The mark is 0.8. The 95 of 100 belongs to the range, and stands in the 1.96 already.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  for n in (30, 60, 200):
      good = 0
      while good < low(48, 60) * n:
          good = good + 1
      print(n, good,
            round(good / n, 2))
reply: The low end depends on `good`, so work it out anew in each round: `low(good, n)`.
expect:
  30 29 0.97
  60 55 0.92
  200 172 0.86
coach: while\s+good\s*/\s*n => This takes the share itself. With few questions luck could have made it. Compare the low end with the mark: `low(good, n)`.
coach: <\s*0\.95 => The mark is 0.8. The 95 of 100 belongs to the range, and stands in the 1.96 already.
coach: low\(\s*good\s*/ => `low` divides by `n` itself. Give it the number of good answers: `low(good, n)`.
coach: low\(48 => The low end depends on `good`, so work it out anew in each round: `low(good, n)`.
miss: Three lines. With 30 questions nearly all must be good, with 200 far fewer.
hint: Change the condition of the `while` only.
```

# decide.again Never again (270)

```python body id=total-and-loss
import csv
with open('answers.csv') as f:
    rows = list(csv.DictReader(f))
for v in ('3', '4'):
    n = 0
    for r in rows:
        n += (r['version'] == v
              and r['person']
              == 'pass')
    print(v, n, 'of 60')
```

```output
3 54 of 60
4 56 of 60
```

```widget cell id=what-was-good-before
lang: python
title: What was good before?
task: Version 4 passes two more than version 3. Find the questions that version 3 passed and version 4 fails. Print the id, and below it the answer of version 4.
code:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  good = {r['id'] for r in rows
          if r['version'] == '3'
          and r['person'] == 'pass'}
  for r in rows:
      if (r['version'] == '4'
              and r['person']
              == 'fail'):
          print(r['id'])
          print(' ', r['answer'])
key:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  good = {r['id'] for r in rows
          if r['version'] == '3'
          and r['person'] == 'pass'}
  for r in rows:
      if (r['version'] == '4'
              and r['person']
              == 'fail'
              and r['id'] in good):
          print(r['id'])
          print(' ', r['answer'])
accept:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  was = {r['id']: r['person'] for r in rows if r['version'] == '3'}
  for r in rows:
      if r['version'] == '4' and r['person'] != 'pass' and was[r['id']] == 'pass':
          print(r['id'])
          print(' ', r['answer'])
needs: Those lines were typed by hand. Let the program compare the versions.
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
reject:
  print('Q05')
  print('  The castle closes at 18:15.')
reply: Those lines were typed by hand. Let the program compare the versions.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  good = {r['id'] for r in rows
          if r['version'] == '3'
          and r['person'] == 'pass'}
  for r in rows:
      if (r['version'] == '4'
              and r['person']
              == 'fail'
              and r['id'] not in good):
          print(r['id'])
          print(' ', r['answer'])
reply: Those were bad before, and still are. That is no step back. You want the ids that are in `good`.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  good = {r['id'] for r in rows
          if r['version'] == '4'
          and r['person'] == 'pass'}
  for r in rows:
      if (r['version'] == '4'
              and r['person']
              == 'fail'
              and r['id'] in good):
          print(r['id'])
          print(' ', r['answer'])
reply: Now `good` holds what version 4 can do, so none of its failures is in there. Fill it from version 3.
expect:
  Q05
    The castle closes at 18:15.
coach: not\s+in\s+good => Those were bad before, and still are. That is no step back. You want the ids that are in `good`.
coach: ^(?![\s\S]*==\s*'3') => Now `good` holds what version 4 can do, so none of its failures is in there. Fill it from version 3.
coach: ^(?![\s\S]*in\s+good) => Those are all that version 4 fails. Which of them stand in `good`?
miss: One id, and one answer.
hint: Add to the condition: the id is in the set `good`.
```

```widget scene id=the-list-grows
title: A list that only grows
step: Version 3 is in use. The regression list holds all that it can do.
  tile "version 3" "54 good"
  tile list 54
step: Version 4 comes. In all it gains two. But one question from the list fails.
  tile "version 4" "56 good" new
  tile list "53 of 54"
  tile Q05 fail new
step: Somebody looks at Q05. The castle closes at 18:00, and 18:15 is the drawbridge. That is mended first.
  tile "version 4" "57 good"
  tile list "54 of 54"
step: The 60 were looked at while version 4 was made. So 40 questions that nobody has seen decide.
  tile "version 4" "37 of 40" new
  tile "low end" 0.80
step: Only now does version 4 go out, and the list takes in the new good ones.
  tile "version 4" "37 of 40"
  tile list 57 new
```

```python body id=forty-new-ones
import csv
from math import sqrt

def low(good, n):
    p, z = good / n, 1.96
    mid = p + z * z / (2 * n)
    root = sqrt(p * (1 - p) / n
        + z * z / (4 * n * n))
    return ((mid - z * root)
            / (1 + z * z / n))

with open('fresh.csv') as f:
    rows = list(csv.DictReader(f))
good = 0
for r in rows:
    if r['person'] == 'pass':
        good = good + 1
    else:
        print(r['id'], r['fault'],
              'fact', r['fact'])
print(good, 'of', len(rows))
print(round(low(good, 40), 3))
```

```output
F28 refused fact 9
F32 wrong fact 4
F35 half fact 10
37 of 40
0.801
```

# decide.safe What it must never do (300)

```python body id=sql-from-a-stranger
import sqlite3
db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE t (n)')
db.execute('INSERT INTO t '
           'VALUES (1), (2)')
db.execute('PRAGMA query_only=1')
for sql in ('SELECT n FROM t',
            'DELETE FROM t',
            'SELEC n FROM t'):
    try:
        got = db.execute(sql)
        print(got.fetchall())
    except sqlite3.Error as e:
        why = str(e).split(' a ')
        print('no:', why[-1])
```

```output
[(1,), (2,)]
no: readonly database
no: near "SELEC": syntax error
```

```widget cell id=mask-the-guests
lang: python
title: Before it goes into the log
task: Real questions make good new cases, but guests write their addresses and numbers into them. The second pattern takes a digit, and then more digits, each with or without a space before it. It takes too much: the visit is gone. Change the `*`, so that only a number of six digits or more becomes `[phone]`.
code:
  import re
  log = [
      'Write to ann@post.example',
      'Call 0700 900 123 today',
      'My number is 445 566',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(r'\d(?: ?\d)*',
                    '[phone]', text)

  for line in log:
      print(mask(line))
key:
  import re
  log = [
      'Write to ann@post.example',
      'Call 0700 900 123 today',
      'My number is 445 566',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(r'\d(?: ?\d){5,}',
                    '[phone]', text)

  for line in log:
      print(mask(line))
accept:
  import re
  log = [
      'Write to ann@post.example',
      'Call 0700 900 123 today',
      'My number is 445 566',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(r'\d[\d ]{4,}\d',
                    '[phone]', text)

  for line in log:
      print(mask(line))
needs: Those lines were typed by hand. Mend the pattern, and let the loop print.
  for line in log:
      print(mask(line))
reject:
  print('Write to [mail]')
  print('Call [phone] today')
  print('My number is [phone]')
  print('We are 12, on 5 June 2027')
reply: Those lines were typed by hand. Mend the pattern, and let the loop print.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 0700 900 123 today',
      'My number is 445 566',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(r'\d{6,}',
                    '[phone]', text)

  for line in log:
      print(mask(line))
reply: The digits stand in groups, with a space between them, and no group has six. The part ` ?` lets one space in.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 0700 900 123 today',
      'My number is 445 566',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(r'(?: ?\d){5,}',
                    '[phone]', text)

  for line in log:
      print(mask(line))
reply: The pattern takes the space in front of the number, too. Begin with a digit, `\d`, and only then comes the part in brackets.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 0700 900 123 today',
      'My number is 445 566',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(r'\d(?: ?\d){3,}',
                    '[phone]', text)

  for line in log:
      print(mask(line))
reply: Now the year is gone, too. A number of six digits is one digit, and then five more.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 0700 900 123 today',
      'My number is 445 566',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(r'\d(?: ?\d){6,}',
                    '[phone]', text)

  for line in log:
      print(mask(line))
reply: `445 566` still stands there. The pattern takes one digit first, so only five more must follow.
expect:
  Write to [mail]
  Call [phone] today
  My number is [phone]
  We are 12, on 5 June 2027
coach: r'(\((\?:)?)? \?\\d|r'\[ => The pattern takes the space in front of the number, too. Begin with a digit, `\d`, and only then comes the part in brackets.
coach: r'\\d\(\?: \?\\d\)[*+]' => The star means any number of times, also none, so 12 and 5 are masked, too. `{2,}` would mean two times or more.
coach: r'\\d(\{|\+') => The digits stand in groups, with a space between them, and no group has six. The part ` ?` lets one space in.
coach: \)\{[1-4], => Now the year is gone, too. A number of six digits is one digit, and then five more.
coach: \)\{([6-9]|1\d), => `445 566` still stands there. The pattern takes one digit first, so only five more must follow.
miss: Four lines: one with `[mail]`, two with `[phone]`, and one that stays as it is.
hint: In a pattern `*` means any number of times, and `{3,}` means three times or more.
```

# decide.watch After the release (260)

```python body id=four-calm-weeks
from math import sqrt
bad = [10, 12, 9, 11]
usual = sum(bad) / 400
step = sqrt(usual
            * (1 - usual) / 100)
for n in bad:
    gap = n / 100 - usual
    print(n, round(gap / step, 1))
print(round(usual, 3))
print(round(usual + 3 * step, 3))
```

```output
10 -0.2
12 0.5
9 -0.5
11 0.2
0.105
0.197
```

```widget cell id=ring-the-bell
lang: python
title: When does the bell ring?
task: Each week 100 answers are checked. The first four weeks set the usual share. Print the later weeks whose share is above the line: the usual share plus three steps.
code:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
key:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual + 3 * step
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
accept:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  for k, n in enumerate(bad, 1):
      if n / 100 > usual + step * 3:
          print('week', k, n)
needs: Those weeks were typed by hand. Let the program find them.
  for k, n in enumerate(bad, 1):
reject:
  print('week 7 22')
  print('week 8 29')
reply: Those weeks were typed by hand. Let the program find them.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual + step
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: One step is little: about one calm week in six goes over it by luck. Take three.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual + 2 * step
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: Now week 6 rings, too. About one calm week in thirty goes over two steps, so the bell rings once or twice a year for nothing. Take three.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = 3 * (usual + step)
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: That takes three times the usual share as well. Only the step is taken three times: `usual + 3 * step`.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad) / 800
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual + 3 * step
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: Now the bad weeks help to set the line, and it moves up. Take the first four weeks only.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual + 3 * step
  for k, n in enumerate(bad, 1):
      if k > 4 and n > line:
          print('week', k, n)
reply: `n` is a number of answers, and `line` is a share. Divide `n` by 100.
expect:
  week 7 22
  week 8 29
coach: line\s*=\s*usual\s*\n => The bell rings at the usual share, so it rings for luck too. Add three steps.
coach: 3\s*\*\s*[(]?usual|usual\s*\*\s*3|usual\s*\+\s*step\s*\)\s*\* => That takes three times the usual share as well. Only the step is taken three times: `usual + 3 * step`.
coach: 1\.5\s*\*|\*\s*1\.5|\b2\s*\*\s*step|step\s*\*\s*2\b => Now week 6 rings, too. About one calm week in thirty goes over two steps, so the bell rings once or twice a year for nothing. Take three.
coach: usual\s*\+\s*step\s*\n => One step is little: about one calm week in six goes over it by luck. Take three.
coach: sum\(bad\) => Now the bad weeks help to set the line, and it moves up. Take the first four weeks only.
coach: \bn\s*>\s*line => `n` is a number of answers, and `line` is a share. Divide `n` by 100.
miss: Two lines. Week 6 with its 18 is not among them.
hint: `step` is there already. The line stands three of them above the usual share.
```

# decide.moved What moved? (260)

```sql body id=as-usual
SELECT kind,
  SUM(asked) AS asked,
  SUM(bad) AS bad,
  ROUND(1.0 * SUM(bad)
        / SUM(asked), 2) AS share
FROM weeks
WHERE week <= 4
GROUP BY kind;
```

```output
kind   | asked | bad | share
-------+-------+-----+------
plain  | 320   | 16  | 0.05
tricky | 80    | 26  | 0.33
```

```sql body id=two-loud-weeks
SELECT week,
  SUM(asked) AS asked,
  SUM(bad) AS bad
FROM weeks
WHERE week >= 6
GROUP BY week
ORDER BY week;
```

```output
week | asked | bad
-----+-------+----
6    | 100   | 18
7    | 100   | 22
8    | 100   | 29
```

```widget cell id=guests-or-tool
lang: sql
title: The guests or the tool?
task: For the weeks 6, 7 and 8 show each kind with its number asked and its share of bad answers, two places. Usual is 0.05 for plain and 0.33 for tricky. In which week is each kind as usual, and only the mixture new?
code:
  SELECT week,
    ROUND(1.0 * SUM(bad)
          / SUM(asked), 2) AS share
  FROM weeks
  WHERE week >= 6
  GROUP BY week
  ORDER BY week;
key:
  SELECT week, kind, asked,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
accept:
  SELECT week, kind, SUM(asked),
    ROUND(SUM(bad) * 1.0 / SUM(asked), 2)
  FROM weeks
  WHERE week IN (6, 7, 8)
  GROUP BY week, kind
  ORDER BY week, kind;
needs: These numbers were typed by hand. Read them from the table `weeks`.
  FROM weeks
reject:
  SELECT * FROM (VALUES
    (6, 'plain', 79, 0.11),
    (6, 'tricky', 21, 0.43),
    (7, 'plain', 40, 0.05),
    (7, 'tricky', 60, 0.33),
    (8, 'plain', 80, 0.2),
    (8, 'tricky', 20, 0.65));
reply: These numbers were typed by hand. Read them from the table `weeks`.
reject:
  SELECT week, kind, asked,
    ROUND(bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: A whole number by a whole number gives a whole number, so each share is 0. Write `1.0 *` in front.
reject:
  SELECT week, kind, asked,
    ROUND(1.0 * bad / 100, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: 100 is the number of the whole week. Each kind has its own number, `asked`.
reject:
  SELECT week, kind,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: Your rows lack the number asked. Without it you do not see the mixture.
expect:
  6 | plain | 79 | 0.11
  6 | tricky | 21 | 0.43
  7 | plain | 40 | 0.05
  7 | tricky | 60 | 0.33
  8 | plain | 80 | 0.2
  8 | tricky | 20 | 0.65
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]\s+week\s*(ORDER|;|$) => Those are the totals of the weeks. The rows of the table hold each kind already: show them without a group.
coach: /\s*100 => 100 is the number of the whole week. Each kind has its own number, `asked`.
coach: ^(?![\s\S]*1\.0)(?![\s\S]*CAST) => A whole number by a whole number gives a whole number, so each share is 0. Write `1.0 *` in front.
coach: ^(?![\s\S]*,\s*([Ss][Uu][Mm]\(\s*)?asked\b) => Your rows lack the number asked. Without it you do not see the mixture.
miss: Six rows, and four columns in this order: week, kind, asked, share.
hint: The table has one row for each week and kind, so you need no `GROUP BY`.
```

```widget predict id=p-same-questions-again
lang: python
title: The old test, once more
prompt: In week 8 Yusra asks 60 old test questions again. In spring 54 were good. What is printed, and who has moved?
code:
  spring, now = 54, 45
  same_questions = True
  if same_questions:
      print('tool', now - spring)
  else:
      print('guests or tool')
option: tool -9 (x)
  why: Yes. The questions are the old ones, so the guests play no part. The tool has changed, or its sheet.
option: guests or tool
  why: Only with new questions. These are the same 60.
option: tool 9
  why: Mind the order: now less spring.
```

# decide.workshop May Squire keep the book? (310)

```python body id=what-is-at-stake
from math import sqrt

def low(good, n):
    p, z = good / n, 1.96
    mid = p + z * z / (2 * n)
    root = sqrt(p * (1 - p) / n
        + z * z / (4 * n * n))
    return ((mid - z * root)
            / (1 + z * z / n))

print(round(low(19, 24), 2))
print(round(low(24, 24), 2))
```

```output
0.6
0.86
```

```widget cell id=ws6-gate
lang: python
title: Through the gate
task: Before the second test Yusra wrote down: low end at least 0.7, and no letter with the wrong day. Finish `gate`, so that it says `go` only if both hold. The first call is Squire, and the other three test your gate.
code:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, wrong_day):
      end = low(good, n)
      if good / n >= 0.7:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(80, 100, []))
  print(gate(80, 100, ['L04']))
  print(gate(78, 100, []))
key:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, wrong_day):
      end = low(good, n)
      if end >= 0.7 and not wrong_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(80, 100, []))
  print(gate(80, 100, ['L04']))
  print(gate(78, 100, []))
accept:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, wrong_day):
      end = low(good, n)
      if end < 0.7 or len(wrong_day) > 0:
          return 'not yet'
      return 'go'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(80, 100, []))
  print(gate(80, 100, ['L04']))
  print(gate(78, 100, []))
needs: Those lines were typed by hand. Let the gate decide.
  print(gate(80, 100, ['L04']))
reject:
  print('not yet')
  print('go')
  print('not yet')
  print('not yet')
reply: Those lines were typed by hand. Let the gate decide.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, wrong_day):
      end = low(good, n)
      if end >= 0.7:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(80, 100, []))
  print(gate(80, 100, ['L04']))
  print(gate(78, 100, []))
reply: The third line must be `not yet`. One letter with the wrong day is one too many, whatever the share is.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, wrong_day):
      end = low(good, n)
      if good / n >= 0.7 and not wrong_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(80, 100, []))
  print(gate(80, 100, ['L04']))
  print(gate(78, 100, []))
reply: 78 of 100 is above 0.7, but its low end is not. Ask for `end`.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, wrong_day):
      end = low(good, n)
      if end >= 0.7 or not wrong_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(80, 100, []))
  print(gate(80, 100, ['L04']))
  print(gate(78, 100, []))
reply: With `or` one half of the rule opens the gate. Both must hold: `and`.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, wrong_day):
      end = low(good, n)
      if end >= 0.7 and wrong_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(80, 100, []))
  print(gate(80, 100, ['L04']))
  print(gate(78, 100, []))
reply: That opens the gate only if there are wrong days. An empty list counts as False, so write `not wrong_day`.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, wrong_day):
      end = low(good, n)
      if end >= 0.6 and not wrong_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(80, 100, []))
  print(gate(80, 100, ['L04']))
  print(gate(78, 100, []))
reply: The mark was set before the test. Whoever moves it afterwards tests nothing. Leave it at 0.7.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, wrong_day):
      end = low(good, n)
      if good == n and not wrong_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(80, 100, []))
  print(gate(80, 100, ['L04']))
  print(gate(78, 100, []))
reply: That asks for a test without a single mistake. The rule asks for a low end of at least 0.7.
expect:
  not yet
  go
  not yet
  not yet
coach: \bor\s+not\s+wrong_day|not\s+wrong_day\s+or\b => With `or` one half of the rule opens the gate. Both must hold: `and`.
coach: if\s+good\s*/\s*n\s*>=?\s*0\.7\s*: => 78 of 100 is above 0.7, and one of the tests has a wrong day. Ask for the low end, and for no wrong day.
coach: good\s*/\s*n\s*>=? => 78 of 100 is above 0.7, but its low end is not. Ask for `end`.
coach: good\s*==\s*n => That asks for a test without a single mistake. The rule asks for a low end of at least 0.7.
coach: >=?\s*0\.([0-6]|7[1-9]|[89]) => The mark was set before the test. Whoever moves it afterwards tests nothing. Leave it at 0.7.
coach: and\s+wrong_day => That opens the gate only if there are wrong days. An empty list counts as False, so write `not wrong_day`.
coach: ^(?![\s\S]*(not\s+wrong_day|len\(wrong_day|wrong_day\s*==)) => The third line must be `not yet`. One letter with the wrong day is one too many, whatever the share is.
miss: Four lines: `not yet`, `go`, `not yet`, `not yet`.
hint: Two conditions with `and`. An empty list counts as False, so `not wrong_day` is True without mistakes.
```

```widget cell id=ws6-with-a-person
lang: python
title: And with a person beside it?
task: Out of 1000 letters 208 records are bad. A person can read a record before it counts, and finds 9 of 10 bad ones. Print how many bad ones still get through without a person, with one for every record, and with one only for records of 20 people or more. Of those the tool gets 60 wrong.
code:
  bad, large = 208, 60
  finds = 0.9
  nobody = bad
  all_read = bad * finds
  some = large * finds
  print(round(nobody))
  print(round(all_read))
  print(round(some))
key:
  bad, large = 208, 60
  finds = 0.9
  nobody = bad
  all_read = bad * (1 - finds)
  some = (bad - large
          + large * (1 - finds))
  print(round(nobody))
  print(round(all_read))
  print(round(some))
accept:
  bad, large = 208, 60
  finds = 0.9
  nobody = bad
  all_read = bad * (1 - finds)
  some = bad - large * finds
  print(round(nobody))
  print(round(all_read))
  print(round(some))
needs: Those numbers were typed by hand. Mend the two sums.
  bad, large = 208, 60
  finds = 0.9
reject:
  print('208')
  print('21')
  print('154')
reply: Those numbers were typed by hand. Mend the two sums.
reject:
  bad, large = 208, 60
  finds = 0.9
  nobody = bad
  all_read = bad * finds
  some = (bad - large
          + large * finds)
  print(round(nobody))
  print(round(all_read))
  print(round(some))
reply: `bad * finds` is what the person finds. What gets through is the rest: `1 - finds`.
reject:
  bad, large = 208, 60
  finds = 0.9
  nobody = bad
  all_read = bad * (1 - finds)
  some = large * (1 - finds)
  print(round(nobody))
  print(round(all_read))
  print(round(some))
reply: Those are the large ones only. All bad small records get through as well: `bad - large`.
reject:
  bad, large = 208, 60
  finds = 0.9
  nobody = bad
  all_read = bad - bad * finds
  some = large * (1 - finds)
  print(round(nobody))
  print(round(all_read))
  print(round(some))
reply: Those are the large ones only. All bad small records get through as well: `bad - large`.
expect:
  208
  21
  154
coach: some\s*=\s*bad\s*-\s*large\s*\*\s*\(\s*1 => What the person finds is taken away, and that is `large * finds`.
coach: all_read\s*=\s*bad\s*\*\s*finds|\+\s*large\s*\*\s*finds => `bad * finds` is what the person finds. What gets through is the rest: `1 - finds`.
coach: some\s*=\s*large => Those are the large ones only. All bad small records get through as well: `bad - large`.
miss: Three numbers: the first is 208, the second is the smallest.
hint: Nobody reads the small records, so all of their mistakes get through. Of the large ones, one in ten does.
```
