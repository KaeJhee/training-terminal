# decide.read Read, then sort (270)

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
task: Yusra gave each bad answer a word for its fault. Count the faults of version 3. Print each with its count, the most frequent first.
code:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3')
  for why, n in heaps.items():
      print(why, n)
key:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      and r['fault'])
  for why, n in heaps.most_common():
      print(why, n)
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
needs: Those lines were typed by hand. Let the `Counter` make the heaps from the file.
  'answers.csv'
reject:
  print('wrong 3')
  print('refused 2')
  print('half 1')
reply: Those lines were typed by hand. Let the `Counter` make the heaps from the file.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3')
  for why, n in heaps.most_common():
      print(why, n)
reply: The good answers have an empty text as their fault, and so they make a heap, too. Leave out what has no fault.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      and r['fault'])
  for why, n in heaps.items():
      print(why, n)
reply: Nothing puts the heaps in order yet. `most_common()` hands them over with the largest first.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r["version"] == "3"
      and r["fault"])
  for why, n in heaps.items():
      print(why, n)
reply: Nothing puts the heaps in order yet. `most_common()` hands them over with the largest first.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      and r['fault'])
  for why, n in sorted(
          heaps.items()):
      print(why, n)
reply: That sorts by the name, from a to z. `most_common()` sorts by the count.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      and r['fault'])
  for why, n in sorted(heaps.items(), key=lambda x: x[1]):
      print(why, n)
reply: That puts the smallest first. `most_common()` puts the largest first.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      and r['fault'])
  for why, n in heaps.most_common(1):
      print(why, n)
reply: The number in the brackets says how many heaps you want. Leave the brackets empty, and you get them all.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '2'
      and r['fault'])
  for why, n in heaps.most_common():
      print(why, n)
reply: The task is about version 3. Ask for `'3'`.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == 3
      and r['fault'])
  for why, n in heaps.most_common():
      print(why, n)
reply: In the file the version is a text. Keep the quote marks: `'3'`.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['fault'])
  for why, n in heaps.most_common():
      print(why, n)
reply: Keep the test for version 3. Here the faults of all four versions fall into the heaps.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      or r['fault'])
  for why, n in heaps.most_common():
      print(why, n)
reply: With `or`, one test is enough. Here both must hold: `and`.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      and r['person']
      == 'pass')
  for why, n in heaps.most_common():
      print(why, n)
reply: That keeps the good answers. Only the bad ones have a fault: `and r['fault']`.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      and not r['fault'])
  for why, n in heaps.most_common():
      print(why, n)
reply: That keeps the good answers. Only the bad ones have a fault: `and r['fault']`.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      and r['fault']
      is not None)
  for why, n in heaps.most_common():
      print(why, n)
reply: Where nothing is wrong the file has an empty text, not `None`. An empty text counts as False: `and r['fault']`.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      and r['fault'])
  for why, n in heaps.most_common():
      print(n, why)
reply: First the fault, then its count.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      and r['fault'])
  print(heaps.most_common())
reply: Keep the loop, so that each heap gets a line of its own: the fault, then its count.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['person'] for r in rows
      if r['version'] == '3')
  for why, n in heaps.most_common():
      print(why, n)
reply: That counts the marks. The faults stand in the column `fault`.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      and r['fault'])
  for why, n in heaps.most_common:
      print(why, n)
reply: `most_common` is a function. Put empty brackets behind it: `most_common()`.
reject:
  import csv
  from collections import Counter
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  heaps = Counter(
      r['fault'] for r in rows
      if r['version'] == '3'
      and r['fault'])
  heaps.sort()
  for why, n in heaps.items():
      print(why, n)
reply: A `Counter` has no `sort`. Ask it for `most_common()`.
expect:
  wrong 3
  refused 2
  half 1
coach: r\[['"]person['"]\]\s+for\s|\[\s*r\[['"]person['"]\]\s*\] => That counts the marks. The faults stand in the column `fault`.
coach: most_common(?!\s*\() => `most_common` is a function. Put empty brackets behind it: `most_common()`.
coach: heaps\.sort => A `Counter` has no `sort`. Ask it for `most_common()`.
coach: version['"]\]\s*==\s*['"][124]['"] => The task is about version 3. Ask for `'3'`.
coach: version['"]\]\s*==\s*\d => In the file the version is a text. Keep the quote marks: `'3'`.
coach: ^(?![\s\S]*version) => Keep the test for version 3. Here the faults of all four versions fall into the heaps.
coach: \bor\s+r\[ => With `or`, one test is enough. Here both must hold: `and`.
coach: person['"]\]\s*==\s*['"]pass|not\s+r\[['"]fault|fault['"]\]\s*==\s*(''|"") => That keeps the good answers. Only the bad ones have a fault: `and r['fault']`.
coach: fault['"]\]\s*(!=|is\s+not)\s*None => Where nothing is wrong the file has an empty text, not `None`. An empty text counts as False: `and r['fault']`.
coach: ^(?![\s\S]*(and\s+r\[['"](fault|person)|if\s+r\[['"](fault|person)|if\s+(name|why)|heaps\[['"]{2}|len\()) => The good answers have an empty text as their fault, and so they make a heap, too. Leave out what has no fault.
coach: print\(\s*(heaps|sorted) => Keep the loop, so that each heap gets a line of its own: the fault, then its count.
coach: most_common\(\s*\d => The number in the brackets says how many heaps you want. Leave the brackets empty, and you get them all.
coach: sorted\(\s*heaps(\.items\(\))?\s*\) => That sorts by the name, from a to z. `most_common()` sorts by the count.
coach: ^(?![\s\S]*(most_common|sorted|\.sort)) => Nothing puts the heaps in order yet. `most_common()` hands them over with the largest first.
coach: ^(?![\s\S]*(most_common|reverse|-))[\s\S]*sort => That puts the smallest first. `most_common()` puts the largest first.
coach: print\(\s*n\s*, => First the fault, then its count.
miss: One line for each kind of fault: its word, then its count. The largest count comes first.
hint: Two changes. The `if` can test two things, and an empty text counts as False. And the last loop can ask `heaps.most_common()`.
```

# decide.cause Find the cause (280)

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
task: Four trials, and each asks the same twelve questions. For each trial print its name, how many of the failing questions pass now, and how many of the good ones fail.
code:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'FPPFPP PPPPPP',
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
      'examples': 'FPPFPP PPPPPP',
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
      'examples': 'FPPFPP PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      pairs = [a + b for a, b in zip(before, after)]
      mended = pairs.count('FP')
      broken = pairs.count('PF')
      print(name, mended, broken)
needs: Those numbers were typed by hand. Compare before and after in the loop.
  in trials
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
      'examples': 'FPPFPP PPPPPP',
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
reply: This `if` asks only about afterwards, so a question that was good all along counts, too. Mended means F before, and P after.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'FPPFPP PPPPPP',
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
reply: This `if` asks only about afterwards, so a question that was bad all along counts, too. Broken means P before, and F after.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'FPPFPP PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if a == "F" and b == "P":
              mended = mended + 1
          if b == "F":
              broken = broken + 1
      print(name, mended, broken)
reply: This `if` asks only about afterwards, so a question that was bad all along counts, too. Broken means P before, and F after.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'FPPFPP PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if a == 'F' and b == 'P':
              mended = mended + 1
      print(name, mended, broken)
reply: Nothing counts `broken` yet. A cure can also break what was good. Count P before, and F after.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'FPPFPP PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if a != b:
              mended = mended + 1
      print(name, mended, broken)
reply: Where the two differ, a P now is mended, and an F now is broken. So each count needs an `if` of its own.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'FPPFPP PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if a == 'P' and b == 'F':
              mended = mended + 1
          if a == 'F' and b == 'P':
              broken = broken + 1
      print(name, mended, broken)
reply: The two have changed places. Mended goes from F to P, and broken from P to F.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'FPPFPP PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if a == 'F' or b == 'P':
              mended = mended + 1
          if a == 'P' or b == 'F':
              broken = broken + 1
      print(name, mended, broken)
reply: With `or`, one test is enough. Here both must hold: `and`.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'FPPFPP PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  mended = broken = 0
  for name, after in trials.items():
      for a, b in zip(before,
                      after):
          if a == 'F' and b == 'P':
              mended = mended + 1
          if a == 'P' and b == 'F':
              broken = broken + 1
      print(name, mended, broken)
reply: Each trial starts at 0 again. Put `mended = broken = 0` inside the first loop.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'FPPFPP PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if a == 'F' and b == 'P':
              mended = mended + 1
          else:
              broken = broken + 1
      print(name, mended, broken)
reply: `else` takes all that is left, also the questions that did not change. Broken means P before, and F after.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'FPPFPP PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if a == 'F' and b == 'P':
              mended = mended + 1
          if a == 'P' and b == 'F':
              mended = mended - 1
      print(name, mended, broken)
reply: Count the broken ones apart, in `broken`. One number for both would hide what a change costs.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'FPPFPP PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if a == 'P' and b == 'P':
              mended = mended + 1
          if a == 'P' and b == 'F':
              broken = broken + 1
      print(name, mended, broken)
reply: One of your tests looks for questions that stayed the same. Count only those that changed.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'FPPFPP PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if a == 'F' and b == 'P':
              mended = mended + 1
          if a == 'P' and b == 'F':
              broken = broken + 1
      print(name, broken, mended)
reply: First mended, then broken.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'FPPFPP PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if a == F and b == P:
              mended = mended + 1
          if a == 'P' and b == 'F':
              broken = broken + 1
      print(name, mended, broken)
reply: F and P are texts here. Write them with quote marks: `'F'`.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'FPPFPP PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if a == 'F' and b == 'P':
              mended = mended + 1
          if a == 'P' and b == 'F':
              broken = 1
      print(name, mended, broken)
reply: That sets the count to 1 each time. Add 1 to what is there: `broken = broken + 1`.
reject:
  before = 'FFFFFF PPPPPP'
  trials = {
      'softer': 'PPPFFF PPFPFP',
      'spelling': 'FFFFFF PPPPPP',
      'examples': 'FPPFPP PPPPPP',
      'nothing': 'PFFFFF PPPPFP'}
  for name, after in trials.items():
      mended = broken = 0
      for a, b in zip(before,
                      after):
          if a == 'F' and b == 'P':
              mended = mended + 1
          elif b == 'F':
              broken = broken + 1
      print(name, mended, broken)
reply: This `if` asks only about afterwards, so a question that was bad all along counts, too. Broken means P before, and F after.
expect:
  softer 3 2
  spelling 0 0
  examples 4 0
  nothing 1 1
coach: ==\s*[FP]\b => F and P are texts here. Write them with quote marks: `'F'`.
coach: (mended|broken)\s*=\s*1\s*(\n|$) => That sets the count to 1 each time. Add 1 to what is there: `broken = broken + 1`.
coach: if\s+a\s*!=\s*b\s*: => Where the two differ, a P now is mended, and an F now is broken. So each count needs an `if` of its own.
coach: ==\s*['"][FP]['"]\s+or\s+[ab]\b => With `or`, one test is enough. Here both must hold: `and`.
coach: a\s*==\s*(['"])([FP])\1\s+and\s+b\s*==\s*\1\2\1 => One of your tests looks for questions that stayed the same. Count only those that changed.
coach: mended\s*(-\s*1|-=) => Count the broken ones apart, in `broken`. One number for both would hide what a change costs.
coach: a\s*==\s*['"]P['"]\s+and\s+b\s*==\s*['"]F['"]\s*:\s*mended => The two have changed places. Mended goes from F to P, and broken from P to F.
coach: \n {8}(el)?if\s+b\s*==\s*['"]P => This `if` asks only about afterwards, so a question that was good all along counts, too. Mended means F before, and P after.
coach: \n {8}(el)?if\s+b\s*==\s*['"]F => This `if` asks only about afterwards, so a question that was bad all along counts, too. Broken means P before, and F after.
coach: ^(?![\s\S]*(broken\s*\+=|broken\s*=(?!\s*0\b))) => Nothing counts `broken` yet. A cure can also break what was good. Count P before, and F after.
coach: else\s*:\s*broken => `else` takes all that is left, also the questions that did not change. Broken means P before, and F after.
coach: =\s*0\s*\n+for\s+name => Each trial starts at 0 again. Put `mended = broken = 0` inside the first loop.
coach: print\(\s*name\s*,\s*broken => First mended, then broken.
miss: Four lines: the name of the trial, then mended, then broken. A question that did not change counts in neither.
hint: Two tests, each with `and`: one for what got better, one for what got worse.
```

# decide.harm Some mistakes weigh more (260)

```python body id=two-bad-answers
import csv
with open('answers.csv') as f:
    rows = list(csv.DictReader(f))
for r in rows:
    if (r['version'] == '1'
            and r['id']
            in ('Q43', 'Q57')):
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
task: Two facts are dangerous to get wrong: 3, the drawbridge, and 11, the nuts. For each version print the ids of the bad answers about those facts. If no id follows the number, that is good news.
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
needs: Those ids were typed by hand. Ask for the facts 3 and 11, and the program finds the ids itself.
  '11'
reject:
  print('1 Q08 Q12 Q43')
  print('2 Q08 Q12 Q43')
  print('3 Q08')
  print('4')
reply: Those ids were typed by hand. Ask for the facts 3 and 11, and the program finds the ids itself.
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
reply: The file holds texts, and `'3'` is not `3`. Write both numbers with quote marks.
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
reply: In a text, `in` looks for signs, and the 1 of fact 1 stands in it, too. Use a tuple: `('3', '11')`.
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
          in '3 11']
      print(v, *ids)
reply: In a text, `in` looks for signs, and the 1 of fact 1 stands in it, too. Use a tuple: `('3', '11')`.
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
reply: Nothing asks for the mark. Only the bad answers belong here.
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
          and r['person'] == 'pass'
          and fact[r['id']]
          in ('3', '11')]
      print(v, *ids)
reply: Those are the good answers. The bad ones have the mark `fail`.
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
          and fact[r['id']] == '3'
          or fact[r['id']] == '11']
      print(v, *ids)
reply: `and` binds more tightly than `or`. Put brackets round the two tests for the fact, or use `in ('3', '11')`.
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
          in ('3' or '11')]
      print(v, *ids)
reply: `'3' or '11'` gives only the first of them. Put a comma in place of the `or`.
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
          == ('3', '11')]
      print(v, *ids)
reply: `==` compares with the two together, and no fact is both. Ask with `in`.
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
          not in ('3', '11')]
      print(v, *ids)
reply: `not in` keeps all the other facts. Take the `not` out.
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
          and (fact[r['id']] == '3'
          or '11')]
      print(v, *ids)
reply: `or '11'` is always True, so it keeps each bad answer. Use `in ('3', '11')`.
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
          and fact[r['id']] == '3'
          and fact[r['id']] == '11']
      print(v, *ids)
reply: No question stands on both facts at once. One of the two is enough: `in ('3', '11')`.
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
          and fact[r['id']] == '3']
      print(v, *ids)
reply: The nuts are missing. They are fact 11.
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
          and fact[r['id']] == '11']
      print(v, *ids)
reply: The drawbridge is missing. It is fact 3.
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
          and r['fact']
          in ('3', '11')]
      print(v, *ids)
reply: The fact stands in the other file. `fact[r['id']]` looks it up.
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
          and r['id']
          in ('3', '11')]
      print(v, *ids)
reply: That asks for the id of the question. The number of its fact is `fact[r['id']]`.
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
          and fact
          in ('3', '11')]
      print(v, *ids)
reply: `fact` is the whole dict. Look up the fact of this question: `fact[r['id']]`.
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
          and r['id']
          in ('Q08', 'Q12', 'Q43')]
      print(v, *ids)
reply: Those ids were typed by hand. Ask for the facts 3 and 11, and the program finds the ids itself.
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
          and fact(r['id'])
          in ('3', '11')]
      print(v, *ids)
reply: `fact` is a dict, not a function. It takes square brackets: `fact[r['id']]`.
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
          and fact['id']
          in ('3', '11')]
      print(v, *ids)
reply: `fact` knows ids, and nothing else. Give it the id of this answer: `fact[r['id']]`.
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
          and fact[r]
          in ('3', '11')]
      print(v, *ids)
reply: `fact` knows ids, and nothing else. Give it the id of this answer: `fact[r['id']]`.
expect:
  1 Q08 Q12 Q43
  2 Q08 Q12 Q43
  3 Q08
  4
coach: \bfact\s*\( => `fact` is a dict, not a function. It takes square brackets: `fact[r['id']]`.
coach: \bfact\[\s*(r|id|['"](id|r)['"])\s*\] => `fact` knows ids, and nothing else. Give it the id of this answer: `fact[r['id']]`.
coach: person['"]\]\s*==\s*['"]pass => Those are the good answers. The bad ones have the mark `fail`.
coach: (?<!int\()fact\[r\[['"]id['"]\]\]\s*(in\s*[(\[{]\s*3\b|==\s*(3|11)\b) => The file holds texts, and `'3'` is not `3`. Write both numbers with quote marks.
coach: in\s*[(]?\s*['"]3[^'"]*11 => In a text, `in` looks for signs, and the 1 of fact 1 stands in it, too. Use a tuple: `('3', '11')`.
coach: in\s*[(\[{]\s*['"]3['"]\s*or => `'3' or '11'` gives only the first of them. Put a comma in place of the `or`.
coach: ==\s*[(\[{] => `==` compares with the two together, and no fact is both. Ask with `in`.
coach: not\s+in\s*[(\[{] => `not in` keeps all the other facts. Take the `not` out.
coach: int\(\s*fact\[r\[['"]id['"]\]\]\s*\)\s*(in\s*[(\[{]|==)\s*['"] => `int` makes a number of the fact, and `'3'` is a text. Leave the `int` out.
coach: \bor\s+['"]?11 => `or '11'` is always True, so it keeps each bad answer. Use `in ('3', '11')`.
coach: r\[['"]fact['"]\] => The fact stands in the other file. `fact[r['id']]` looks it up.
coach: r\[['"]id['"]\]\s*in\s*[(\[{'"] => That asks for the id of the question. The number of its fact is `fact[r['id']]`.
coach: \bfact\s+in\b|\bfact\s*== => `fact` is the whole dict. Look up the fact of this question: `fact[r['id']]`.
coach: ==\s*['"](3|11)['"]\s+and\s+fact => No question stands on both facts at once. One of the two is enough: `in ('3', '11')`.
coach: and\s+fact\[r\[['"]id['"]\]\]\s*==\s*['"](3|11)['"]\s+or\b => `and` binds more tightly than `or`. Put brackets round the two tests for the fact, or use `in ('3', '11')`.
coach: ^(?![\s\S]*(fail|pass)) => Nothing asks for the mark. Only the bad answers belong here.
coach: ^(?![\s\S]*fact\[r) => Nothing asks for the fact yet. `fact[r['id']]` gives its number, and only 3 and 11 count here.
coach: ^(?![\s\S]*11) => The nuts are missing. They are fact 11.
coach: ^(?![\s\S]*(\bin\s*[(\[{]\s*['"](3|11)['"]|\bor\b)) => The drawbridge is missing. It is fact 3.
miss: Four lines, one for each version. Each begins with the number of the version, also if no id follows.
hint: One more `and` in the list: the fact of this id is one of the two.
```

# decide.mark Set the mark first (260)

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
task: The function is the one from above. The mark is 0.8, and the low end must reach it. For 30, 60 and 200 questions find the smallest number of good answers that is enough. Print the number of questions, that number, and its share with two places.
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
needs: Those numbers were typed by hand. Keep the loop, and let it look for them with `low`.
  30, 60, 200
reject:
  print('30 29 0.97')
  print('60 55 0.92')
  print('200 172 0.86')
reply: Those numbers were typed by hand. Keep the loop, and let it look for them with `low`.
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
reply: The mark is 0.8. The 95 of 100 belongs to the range, and is in the 1.96 already.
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
      while round(low(good, n), 2) < 0.8:
          good = good + 1
      print(n, good,
            round(good / n, 2))
reply: Rounding lifts 0.7995 to 0.8, and that lets one good answer too few through. Compare the low end as it is.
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
      while round(low(good, n), 3) < 0.8:
          good = good + 1
      print(n, good,
            round(good / n, 2))
reply: Rounding lifts 0.7995 to 0.8, and that lets one good answer too few through. Compare the low end as it is.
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
      while low(good, n) >= 0.8:
          good = good + 1
      print(n, good,
            round(good / n, 2))
reply: A `while` goes on as long as its condition is true. Go on while the low end is under the mark: `<`.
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
      while low(good / n, n) < 0.8:
          good = good + 1
      print(n, good,
            round(good / n, 2))
reply: `low` divides by `n` itself. Give it the number of good answers: `low(good, n)`.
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
      while low(n, good) < 0.8:
          good = good + 1
      print(n, good,
            round(good / n, 2))
reply: First the good ones, then all of them: `low(good, n)`.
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
reply: The low end changes with `good`. Work it out in each round, in the condition of the `while`: `low(good, n)`.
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
      while good / n < low(54, 60):
          good = good + 1
      print(n, good,
            round(good / n, 2))
reply: The low end changes with `good`. Work it out in each round, in the condition of the `while`: `low(good, n)`.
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
      while low(good, n) < 0.7:
          good = good + 1
      print(n, good,
            round(good / n, 2))
reply: The mark is 0.8, and it was set before. Leave it there.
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
      while low(good, n) < 0.8:
          good = good + 1
      print(n, good,
            round(low(good, n), 2))
reply: The last number is the share of good answers, `good / n`, and not the low end.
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
      good = 1
      while low(good + 1, n) < 0.8:
          good = good + 1
      print(n, good,
            round(good / n, 2))
reply: The loop looks one answer ahead, so it stops one too early. Ask for `low(good, n)`.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  print('30 29 0.97')
  print('60 55 0.92')
  print('200 172 0.86')
reply: Those numbers were typed by hand. Keep the loop, and let it look for them with `low`.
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
      while low < 0.8:
          good = good + 1
      print(n, good,
            round(good / n, 2))
reply: `low` is a function. Hand it the good answers and all answers: `low(good, n)`.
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
      while low(good) < 0.8:
          good = good + 1
      print(n, good,
            round(good / n, 2))
reply: `low` needs two numbers: the good answers, and all of them. `low(good, n)`.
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
      while low(good, n) != 0.8:
          good = good + 1
      print(n, good,
            round(good / n, 2))
reply: The low end climbs in steps and leaps over 0.8. Go on while it is under the mark: `<`.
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
      while good < 0.8:
          good = good + 1
      print(n, good,
            round(good / n, 2))
reply: `good` is a number of answers, and 0.8 is a share. Compare the low end: `low(good, n)`.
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
      while low(good, 60) < 0.8:
          good = good + 1
      print(n, good,
            round(good / n, 2))
reply: Each round has another number of questions, and it is called `n`: `low(good, n)`.
expect:
  30 29 0.97
  60 55 0.92
  200 172 0.86
coach: (while|if)\s+(not\s+)?low\s*[<>=!] => `low` is a function. Hand it the good answers and all answers: `low(good, n)`.
coach: low\(\s*\w+\s*\) => `low` needs two numbers: the good answers, and all of them. `low(good, n)`.
coach: !=\s*0?\.8 => The low end climbs in steps and leaps over 0.8. Go on while it is under the mark: `<`.
coach: while\s+good\s*<=?\s*0?\.8 => `good` is a number of answers, and 0.8 is a share. Compare the low end: `low(good, n)`.
coach: low\(\s*good\s*,\s*\d => Each round has another number of questions, and it is called `n`: `low(good, n)`.
coach: (while|if)\b[^\n]*round\(\s*low => Rounding lifts 0.7995 to 0.8, and that lets one good answer too few through. Compare the low end as it is.
coach: round\(\s*low => The last number is the share of good answers, `good / n`, and not the low end.
coach: low\(\s*\d => The low end changes with `good`. Work it out in each round, in the condition of the `while`: `low(good, n)`.
coach: while\s+good\s*/\s*n => This asks for the share itself, and luck can lift that. Compare the low end with the mark: `low(good, n)`.
coach: <=?\s*0?\.95 => The mark is 0.8. The 95 of 100 belongs to the range, and is in the 1.96 already.
coach: <=?\s*(0?\.(?!80?\b)\d+|[1-9]\d*)\s*: => The mark is 0.8, and it was set before. Leave it there.
coach: low\(\s*good\s*/ => `low` divides by `n` itself. Give it the number of good answers: `low(good, n)`.
coach: low\(\s*n\s*, => First the good ones, then all of them: `low(good, n)`.
coach: low\(\s*good\s*\+\s*1 => The loop looks one answer ahead, so it stops one too early. Ask for `low(good, n)`.
coach: while\s+low\([^)]*\)\s*> => A `while` goes on as long as its condition is true. Go on while the low end is under the mark: `<`.
coach: \n(?!\s*(while|def|if|for))[^\n]*=\s*low\([\s\S]*while\s+\w+\s*< => The low end changes with `good`. Work it out in each round, in the condition of the `while`: `low(good, n)`.
miss: Three lines: how many questions, how many must be good, and their share. The more you ask, the smaller the share that is enough.
hint: Change the condition of the `while` only.
```

# decide.again Never again (370)

```python body id=total-and-loss
import csv
with open('answers.csv') as f:
    rows = list(csv.DictReader(f))
for v in ('3', '4'):
    n = 0
    for r in rows:
        if (r['version'] == v
                and r['person']
                == 'pass'):
            n = n + 1
    print(v, n, 'of 60')
```

```output
3 54 of 60
4 56 of 60
```

```widget cell id=what-was-good-before
lang: python
title: What was good before?
task: Version 4 passes two more than version 3. Find the questions that version 3 passed and version 4 fails. Print the id, and below it the answer of version 4. So far `good` takes all versions, and the loop does not ask it.
code:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  good = {r['id'] for r in rows
          if r['person'] == 'pass'}
  for r in rows:
      if (r['version'] == '4'
              and r['person']
              == 'fail'):
          print(r['id'])
          print(r['answer'])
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
          print(r['answer'])
accept:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  was = {r['id']: r['person'] for r in rows if r['version'] == '3'}
  for r in rows:
      if r['version'] == '4' and r['person'] != 'pass' and was[r['id']] == 'pass':
          print(r['id'])
          print(r['answer'])
needs: Right, but nothing asks version 3. Let `good` hold what it passed, and ask that set in the loop.
  '3'
reject:
  print('Q05')
  print('The castle closes at 18:15.')
reply: Right, but nothing asks version 3. Let `good` hold what it passed, and ask that set in the loop.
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
          print(r['answer'])
reply: `not in good` asks for what version 3 could not do either. That is no step back. Take the `not` out.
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
          print(r['answer'])
reply: `good` must hold what version 3 could do. Here it is filled from version 4.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  good = {r['id'] for r in rows
          if r['version'] == '4'
          and r['person'] == 'pass'}
  for r in rows:
      if (r['version'] == '3'
              and r['person']
              == 'fail'
              and r['id'] in good):
          print(r['id'])
          print(r['answer'])
reply: `good` must hold what version 3 could do. Here it is filled from version 4.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  good = {r['id'] for r in rows
          if r['version'] == '3'
          and r['person'] == 'pass'}
  for r in rows:
      if (r['version'] == '3'
              and r['person']
              == 'fail'
              and r['id'] in good):
          print(r['id'])
          print(r['answer'])
reply: The loop must look at the answers of version 4. Version 3 belongs in the set `good`.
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
              == 'pass'
              and r['id'] in good):
          print(r['id'])
          print(r['answer'])
reply: You want what version 4 gets wrong: the mark `fail`.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  good = {r['id'] for r in rows
          if r['version'] == '3'
          and r['person'] == 'fail'}
  for r in rows:
      if (r['version'] == '4'
              and r['person']
              == 'fail'
              and r['id'] in good):
          print(r['id'])
          print(r['answer'])
reply: `good` must hold what version 3 passed. Here it holds what it failed.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  good = {r['id'] for r in rows
          if r['version'] == '3'}
  for r in rows:
      if (r['version'] == '4'
              and r['person']
              == 'fail'
              and r['id'] in good):
          print(r['id'])
          print(r['answer'])
reply: `good` must hold only what version 3 passed. Keep the test for the mark.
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
              and r['id'] == good):
          print(r['id'])
          print(r['answer'])
reply: `good` is a whole set. Ask whether the id stands in it: `r['id'] in good`.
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
              and r in good):
          print(r['id'])
          print(r['answer'])
reply: The set holds ids, so ask for the id: `r['id'] in good`.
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
              and r['answer'] in good):
          print(r['id'])
          print(r['answer'])
reply: The set holds ids, so ask for the id: `r['id'] in good`.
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
              or r['id'] in good):
          print(r['id'])
          print(r['answer'])
reply: With `or`, one test is enough. Here all three must hold: `and`.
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
              and r['id'] in good):
          print(r['id'])
reply: The answer is missing. Print `r['answer']` below the id.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  good = {r['id'] for r in rows
          if r['person'] == 'pass'}
  for r in rows:
      if (r['version'] == '4'
              and r['person']
              == 'fail'
              and r['id'] == 'Q05'):
          print(r['id'])
          print(r['answer'])
reply: Right, but nothing asks version 3. Let `good` hold what it passed, and ask that set in the loop.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  good = {r['id'] for r in rows
          if r['person'] == 'pass'}
  for r in rows:
      if (r['version'] == '4'
              and r['person']
              == 'fail'
              and 'castle' in r['answer']):
          print(r['id'])
          print(r['answer'])
reply: Right, but nothing asks version 3. Let `good` hold what it passed, and ask that set in the loop.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  good = {r['id'] for r in rows
          if r['person'] == 'pass'}
  for r in rows:
      if (r['version'] == '4'
              and r['person']
              == 'fail'
              and r['id'] in good):
          print(r['id'])
          print(r['answer'])
reply: `good` still holds what any version passed. Add the test for version 3 to it.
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
              and r['id'] in good):
          print(r['id'])
          print(' ', r['answer'])
reply: Print the answer alone, without a space or a sign in front of it.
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
              and r['id'] in good):
          print(r['id'], '\n', r['answer'])
reply: Print the answer alone, without a space or a sign in front of it.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  good = {r['id'] for r in rows
          if r['version'] == 3
          and r['person'] == 'pass'}
  for r in rows:
      if (r['version'] == '4'
              and r['person']
              == 'fail'
              and r['id'] in good):
          print(r['id'])
          print(r['answer'])
reply: In the file the version is a text. Keep the quote marks: `'3'`.
expect:
  Q05
  The castle closes at 18:15.
coach: version['"]\]\s*==\s*\d => In the file the version is a text. Keep the quote marks: `'3'`.
coach: not\s+in\s+good => `not in good` asks for what version 3 could not do either. That is no step back. Take the `not` out.
coach: good\s*=\s*[^}]*==\s*['"]4['"] => `good` must hold what version 3 could do. Here it is filled from version 4.
coach: ^(?![\s\S]*==\s*['"]4) => The loop must look at the answers of version 4. Version 3 belongs in the set `good`.
coach: \bor\s+r\[ => With `or`, one test is enough. Here all three must hold: `and`.
coach: ['"]3['"]\s+and\s+r\[['"]person['"]\]\s*==\s*['"]fail => `good` must hold what version 3 passed. Here it holds what it failed.
coach: ^(?![\s\S]*pass) => `good` must hold only what version 3 passed. Keep the test for the mark.
coach: ^(?![\s\S]*==\s*['"]3) => `good` still holds what any version passed. Add the test for version 3 to it.
coach: ==\s*good\b => `good` is a whole set. Ask whether the id stands in it: `r['id'] in good`.
coach: (\br|(and|\()\s*['"]id['"]|(?<!id)['"]\])\s+in\s+good => The set holds ids, so ask for the id: `r['id'] in good`.
coach: ^(?![\s\S]*(\bin\s+good|good\.|good\s*&|&\s*good|==\s*['"]pass['"]\s*:|if\s+was)) => Nothing asks the set `good` yet. It knows which questions version 3 could do.
coach: ['"]4['"]\s+and\s+r\[['"]person['"]\]\s*==\s*['"]pass => You want what version 4 gets wrong: the mark `fail`.
coach: ^(?![\s\S]*answer['"]\]) => The answer is missing. Print `r['answer']` below the id.
coach: print\([^)\n]*['"]\s*(\\n)?\s*['"]\s*[,+] => Print the answer alone, without a space or a sign in front of it.
miss: Two lines for each such question: its id, and below it what version 4 says now.
hint: The set needs a test for version 3, as the loop has one for 4. The loop needs one more `and`: the id is in `good`.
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
step: Yusra mends the prompt. A new prompt is a new version and gets a new name, 4b. All 60 run again.
  tile "version 4b" "57 good" new
  tile list "54 of 54"
step: Nothing on the list is lost. Now it takes in what version 4b can do besides.
  tile "version 4b" "57 good"
  tile list 57 new
```

```python body id=forty-new-ones
import csv, textwrap
with open('fresh.csv') as f:
    rows = list(csv.DictReader(f))
good = 0
for r in rows:
    if r['person'] == 'pass':
        good = good + 1
    else:
        print(r['id'], r['fault'])
        print(textwrap.fill(
            r['question'], 34))
print(good, 'of', len(rows))
```

```output
F28 refused
It rains. Can my dog wait inside?
F32 wrong
My twins turn 5 tomorrow. What do
they pay today?
F35 half
We want breakfast and a tour at
10:00. Can we?
37 of 40
```

# decide.safe What it must never do (330)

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
task: The second pattern takes too much: the ticket and the visit are gone. Put a count in place of its `*`, so that only a number of six digits or more becomes `[phone]`. The last line tries five digits, then six.
code:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d)*',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
key:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d){5,}',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
accept:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'(?:\d ?){5,}\d',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
needs: Those lines were typed by hand. Mend the pattern, and let the loop print.
  mask(line)
reject:
  print('Write to [mail]')
  print('Call [phone] today')
  print('Or ring [phone] at night')
  print('My ticket is 40 312')
  print('We are 12, on 5 June 2027')
  print('77777 [phone]')
reply: Those lines were typed by hand. Mend the pattern, and let the loop print.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d{6,}',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: Some digits stand in groups, with a space between them. The part ` ?` lets one space in, so keep it.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'(?: ?\d){5,}',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: The pattern takes the space in front of the number, too. Begin with a digit, `\d`, and only then comes the part in brackets.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'(?: ?\d){6,}',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: The pattern takes the space in front of the number, too. Begin with a digit, `\d`, and only then comes the part in brackets.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d){3,}',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: A number of six digits is one digit, and then five more. This count lets shorter numbers go, too.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d){4,}',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: A number of six digits is one digit, and then five more. This count lets shorter numbers go, too.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d){6,}',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: The pattern takes one digit first. So for a number of six digits, only five more must follow.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d)+',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: `*` means any number of times, also none, and `+` means once or more. Both take the 12 as well. `{2,}` would mean twice or more.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d){5}',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: Without a comma the count is exact, and the rest of a longer number stays. `{3,}` with a comma means three times or more.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d){5,6}',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: The number behind the comma is the most. Leave it out, for a number can be longer.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d){,5}',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: The number stands on the wrong side of the comma. `{,5}` means at most five times, and you want at least.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d){5, }',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: Take the space out of the curly brackets. With it, Python looks for the brackets themselves.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?:\d){5,}',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: Some digits stand in groups, with a space between them. The part ` ?` lets one space in, so keep it.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d[\d ]{4,}\d',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: `[\d ]` counts a space like a digit. So five digits with a space between them look like six. Keep the pattern of the task, and change only its `*`.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d){5,}',
          '[phone]', text)

  print('Write to [mail]')
  print('Call [phone] today')
  print('Or ring [phone] at night')
  print('My ticket is 40 312')
  print('We are 12, on 5 June 2027')
  print('77777 [phone]')
reply: Those lines were typed by hand. Mend the pattern, and let the loop print.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d)(5,)',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: A count stands in curly brackets, with a comma behind the number: `{3,}` means three times or more.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d){>5}',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: A count stands in curly brackets, with a comma behind the number: `{3,}` means three times or more.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d){6+}',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: A count stands in curly brackets, with a comma behind the number: `{3,}` means three times or more.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d)>=6',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: A count stands in curly brackets, with a comma behind the number: `{3,}` means three times or more.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d)*6',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: A count stands in curly brackets, with a comma behind the number: `{3,}` means three times or more.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d)6',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: A count stands in curly brackets, with a comma behind the number: `{3,}` means three times or more.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'07 00 90 01 23|445566',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: That names the numbers of these two guests. The next guest has another one. Say what any long number looks like.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d){5,}*',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: The count stands in place of the `*`. Take the `*` out.
reject:
  import re
  log = [
      'Write to ann@post.example',
      'Call 07 00 90 01 23 today',
      'Or ring 445566 at night',
      'My ticket is 40 312',
      'We are 12, on 5 June 2027']

  def mask(text):
      text = re.sub(r'\S+@\S+',
                    '[mail]', text)
      return re.sub(
          r'\d(?: ?\d){5 or more}',
          '[phone]', text)

  for line in log:
      print(mask(line))
  print(mask('7' * 5),
        mask('7' * 6))
reply: A count stands in curly brackets, with a comma behind the number: `{3,}` means three times or more.
expect:
  Write to [mail]
  Call [phone] today
  Or ring [phone] at night
  My ticket is 40 312
  We are 12, on 5 June 2027
  77777 [phone]
coach: \}\s*\*|\*\s*\{ => The count stands in place of the `*`. Take the `*` out.
coach: \\d\)\s*(\*\s*\d|[(<>=\d]|\{(?!\d*\s*,?\s*\d*\s*\})) => A count stands in curly brackets, with a comma behind the number: `{3,}` means three times or more.
coach: (445566|01 23)\s*[|)]|[|(]\s*(445566|07 00) => That names the numbers of these two guests. The next guest has another one. Say what any long number looks like.
coach: \{\d*\s+,|\{\d*,\s+|\{\s => Take the space out of the curly brackets. With it, Python looks for the brackets themselves.
coach: \{,\d => The number stands on the wrong side of the comma. `{,5}` means at most five times, and you want at least.
coach: \[\\d |\[0-9 |\[ \\d => `[\d ]` counts a space like a digit. So five digits with a space between them look like six. Keep the pattern of the task, and change only its `*`.
coach: ['"](\((\?:)?)? \?\\d => The pattern takes the space in front of the number, too. Begin with a digit, `\d`, and only then comes the part in brackets.
coach: \\d\((\?:)? \?\\d\)[*+] => `*` means any number of times, also none, and `+` means once or more. Both take the 12 as well. `{2,}` would mean twice or more.
coach: \)\{\d+,\d+\} => The number behind the comma is the most. Leave it out, for a number can be longer.
coach: \\d(\{|\+['"])|\(\?:\\d\)|\(\\d\) => Some digits stand in groups, with a space between them. The part ` ?` lets one space in, so keep it.
coach: \)\{\d+\} => Without a comma the count is exact, and the rest of a longer number stays. `{3,}` with a comma means three times or more.
coach: \)\{[0-4], => A number of six digits is one digit, and then five more. This count lets shorter numbers go, too.
coach: \)\{([6-9]|\d\d+), => The pattern takes one digit first. So for a number of six digits, only five more must follow.
miss: Six lines. Only what has six digits or more becomes `[phone]`. Every other number stays as it is.
hint: The first digit is taken already, by `\d`. How many more must follow, at least? Write that as in `{3,}`.
```

# decide.watch After the release (280)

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
task: Each week 100 answers are marked, and `bad` holds how many were bad. The first four weeks set the usual share. Print the later weeks whose share is above the line: the usual share plus three steps.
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
needs: The weeks are right. But the line must come from the numbers, so that it fits next month, too: the usual share plus `3 * step`.
  3
reject:
  print('week 7 22')
  print('week 8 29')
reply: The weeks are right. But the line must come from the numbers, so that it fits next month, too: the usual share plus `3 * step`.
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
reply: About one calm week in six goes over one step, by luck alone. Take three.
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
reply: About one calm week in thirty goes over two steps. So the bell would ring once or twice a year for nothing. Take three.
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
reply: That takes the usual share three times as well. Only the step is taken three times: `usual + 3 * step`.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = 3 * usual + step
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: That takes the usual share three times as well. Only the step is taken three times: `usual + 3 * step`.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = 3 * step
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: Three steps, but from where? They begin at the usual share, so put `usual +` in front.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual + 4 * step
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: The line stands three steps up. Further up, it would miss more of what is truly wrong.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 400)
  line = usual + 3 * step
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: A step belongs to one week of 100 answers. Leave the 100 there.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual - 3 * step
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: That line lies below the usual share. Too many bad answers lie above it, so add the steps.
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
reply: The weeks that you test must not help to set the line. Take the first four only.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual + 3 * step
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: The weeks that you test must not help to set the line. Take the first four only.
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
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual + 3 * step
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 < line:
          print('week', k, n)
reply: The bell rings for too many bad answers, so for a share above the line: `>`.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual + 3 * step
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', n, k)
reply: First the number of the week, then its bad answers.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = 0.197
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: The weeks are right. But the line must come from the numbers, so that it fits next month, too: the usual share plus `3 * step`.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual
  for k, n in enumerate(bad, 1):
      if k > 4 and n > 20:
          print('week', k, n)
reply: The weeks are right. But the line must come from the numbers, so that it fits next month, too: the usual share plus `3 * step`.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = (usual + 3) * step
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: Multiplication comes first, so leave the brackets out. They add the 3 to the share: `usual + 3 * step`.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual + 3
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: That adds 3 to a share, and no share is above 1. Add three steps: `usual + 3 * step`.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual * 3
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: That is three times the usual share. The line lies three steps above it: `usual + 3 * step`.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual + 3(step)
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: Between the 3 and `step` goes a `*`.
reject:
  from math import sqrt
  bad = [10, 12, 9, 11,
         10, 18, 22, 29]
  usual = sum(bad[:4]) / 400
  step = sqrt(usual
              * (1 - usual) / 100)
  line = usual + step ** 3
  for k, n in enumerate(bad, 1):
      if k > 4 and n / 100 > line:
          print('week', k, n)
reply: `**` is a power. Three steps are `3 * step`.
expect:
  week 7 22
  week 8 29
coach: sum\(\s*bad\s*\) => The weeks that you test must not help to set the line. Take the first four only.
coach: \*\* => `**` is a power. Three steps are `3 * step`.
coach: usual\s*\+\s*3\s*\)|\(\s*3\s*\+\s*usual => Multiplication comes first, so leave the brackets out. They add the 3 to the share: `usual + 3 * step`.
coach: line\s*=\s*(usual\s*\+\s*3|3\s*\+\s*usual)\s*(\n|#) => That adds 3 to a share, and no share is above 1. Add three steps: `usual + 3 * step`.
coach: line\s*=\s*(usual\s*\*\s*3|3\s*\*\s*usual)\s*(\n|#) => That is three times the usual share. The line lies three steps above it: `usual + 3 * step`.
coach: \b3\s*\(\s*step => Between the 3 and `step` goes a `*`.
coach: \b3\s*\*\s*[(]?\s*usual|usual\s*\*\s*3|usual\s*\+\s*step\s*\)\s*\* => That takes the usual share three times as well. Only the step is taken three times: `usual + 3 * step`.
coach: usual\s*-\s*(3|step|\() => That line lies below the usual share. Too many bad answers lie above it, so add the steps.
coach: line\s*=\s*(3\s*\*\s*step|step\s*\*\s*3)\s*(\n|#) => Three steps, but from where? They begin at the usual share, so put `usual +` in front.
coach: line\s*=\s*usual\s*(\n|#) => The line is still the usual share, and nearly half of all calm weeks lie above that. Add three steps.
coach: usual\s*\+\s*(1\s*\*\s*)?step\s*(\n|#) => About one calm week in six goes over one step, by luck alone. Take three.
coach: \b2\s*\*\s*step|step\s*\*\s*2 => About one calm week in thirty goes over two steps. So the bell would ring once or twice a year for nothing. Take three.
coach: ([4-9]|\d\d)\s*\*\s*step|step\s*\*\s*[4-9] => The line stands three steps up. Further up, it would miss more of what is truly wrong.
coach: usual\s*\)\s*/\s*[2-9]00 => A step belongs to one week of 100 answers. Leave the 100 there.
coach: and\s+n\s*>=?\s*line => `n` is a number of answers, and `line` is a share. Divide `n` by 100.
coach: 100\s*<=?\s*line => The bell rings for too many bad answers, so for a share above the line: `>`.
coach: print\(\s*['"]week['"]\s*,\s*n => First the number of the week, then its bad answers.
miss: One line for each week after the fourth that lies above the line: its number, then its bad answers.
hint: `step` is there already. The line stands three of them above the usual share.
```

# decide.moved What moved? (330)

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
task: For the weeks 6, 7 and 8 show each kind in a row of its own: week, kind, asked, and the share of bad answers with two places. Order by week, then by kind.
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
    ROUND(1.0 * SUM(bad)
          / SUM(asked), 2) AS share
  FROM weeks
  WHERE week >= 6
  GROUP BY week
  ORDER BY week;
reply: This puts both kinds of a week into one row. Write `GROUP BY week, kind`.
reject:
  SELECT week, kind, asked,
    ROUND(bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: A whole number divided by a whole number drops the rest in SQLite. Write `1.0 *` in front.
reject:
  SELECT week, kind, asked,
    ROUND(bad / asked, 2) * 1.0
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: The `1.0` comes too late: the division has dropped the rest already. Write `1.0 * bad`.
reject:
  SELECT week, kind, asked,
    ROUND(1.0 * (bad / asked), 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: The `1.0` comes too late: the division has dropped the rest already. Write `1.0 * bad`.
reject:
  SELECT week, kind, asked,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY kind, week;
reply: Order by the week first, then by the kind.
reject:
  SELECT *,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: `*` shows all columns, also `bad`. Name the four that the task wants.
reject:
  SELECT week, kind, asked,
    ROUND(1.0 * bad / 100, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: 100 is the number of the whole week. Each kind has its own number, `asked`.
reject:
  SELECT week, kind, asked,
    ROUND(100.0 * bad / asked, 1)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: That is in percent. This page shows shares, such as 0.05, so take `1.0 *`.
reject:
  SELECT week, kind, asked,
    ROUND(1.0 * asked / bad, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: The share is turned round. The bad ones stand on top, and those that were asked below.
reject:
  SELECT week, kind, asked,
    1.0 * bad / asked
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: Round the share to two places: `ROUND(..., 2)`.
reject:
  SELECT week, kind,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: The number asked is missing. Without it you do not see the mixture.
reject:
  SELECT week, asked,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: Which row is plain, and which is tricky? Show the column `kind`, too. A `GROUP BY` must name it as well.
reject:
  SELECT week, kind, asked,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week > 6
  ORDER BY week, kind;
reply: `> 6` leaves week 6 out. Write `>= 6`.
reject:
  SELECT week, kind, asked,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  ORDER BY week, kind;
reply: Only the weeks 6, 7 and 8 are asked for. Keep the `WHERE`.
reject:
  SELECT week, kind,
    SUM(asked) AS asked,
    ROUND(1.0 * SUM(bad)
          / SUM(asked), 2) AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: Without `GROUP BY`, `SUM` makes one row of everything. Take out each `SUM`, too, or write `GROUP BY week, kind`.
reject:
  SELECT kind, week, asked,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: The right columns in another order. Week comes first, then kind, asked and share.
reject:
  SELECT week, kind,
    ROUND(1.0 * bad / asked, 2)
      AS share, asked
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: The right columns in another order. Week comes first, then kind, asked and share.
reject:
  SELECT week, kind, asked, bad,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reply: `bad` is one column more than the task wants. Show week, kind, asked and share.
expect:
  6 | plain | 79 | 0.11
  6 | tricky | 21 | 0.43
  7 | plain | 40 | 0.05
  7 | tricky | 60 | 0.33
  8 | plain | 80 | 0.2
  8 | tricky | 20 | 0.65
coach: ([Ss][Ee][Ll][Ee][Cc][Tt]\s|,)\s*\* => `*` shows all columns, also `bad`. Name the four that the task wants.
coach: ^(?![\s\S]*\bkind\b[\s\S]*[Ff][Rr][Oo][Mm]) => Which row is plain, and which is tricky? Show the column `kind`, too. A `GROUP BY` must name it as well.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]\s+(week|kind)\s*([Oo][Rr][Dd]|;|$) => This puts both kinds of a week into one row. Write `GROUP BY week, kind`.
coach: ^(?![\s\S]*[Gg][Rr][Oo][Uu][Pp]\s)[\s\S]*[Ss][Uu][Mm]\( => Without `GROUP BY`, `SUM` makes one row of everything. Take out each `SUM`, too, or write `GROUP BY week, kind`.
coach: /\s*100 => 100 is the number of the whole week. Each kind has its own number, `asked`.
coach: \b100(\.0*)?\s*\*|\*\s*100 => That is in percent. This page shows shares, such as 0.05, so take `1.0 *`.
coach: asked\s*\)?\s*/ => The share is turned round. The bad ones stand on top, and those that were asked below.
coach: asked\s*\)*\s*(,\s*2\s*\))?\s*\*\s*1\.0|1\.0\s*\*\s*([(]|[Rr][Oo][Uu][Nn][Dd]) => The `1.0` comes too late: the division has dropped the rest already. Write `1.0 * bad`.
coach: ^(?![\s\S]*(\d\.\d|\.0|[Cc][Aa][Ss][Tt])) => A whole number divided by a whole number drops the rest in SQLite. Write `1.0 *` in front.
coach: ^(?![\s\S]*,\s*([Ss][Uu][Mm]\(\s*)?asked\b) => The number asked is missing. Without it you do not see the mixture.
coach: week\s*>\s*6 => `> 6` leaves week 6 out. Write `>= 6`.
coach: ^(?![\s\S]*([Ww][Hh][Ee][Rr][Ee]|[Hh][Aa][Vv][Ii][Nn][Gg])) => Only the weeks 6, 7 and 8 are asked for. Keep the `WHERE`.
coach: [Oo][Rr][Dd][Ee][Rr]\s+[Bb][Yy]\s+kind => Order by the week first, then by the kind.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+kind|,\s*2\s*\)\s*([Aa][Ss]\s+\w+)?\s*,\s*([Ss][Uu][Mm]\(\s*)?asked => The right columns in another order. Week comes first, then kind, asked and share.
coach: ,\s*([Ss][Uu][Mm]\(\s*)?bad\s*\)?\s*([Aa][Ss]\s+\w+\s*)?(,|[Ff][Rr][Oo][Mm]) => `bad` is one column more than the task wants. Show week, kind, asked and share.
coach: ^(?![\s\S]*,\s*2\s*\)) => Round the share to two places: `ROUND(..., 2)`.
miss: Six rows. The columns in this order: week, kind, asked, share.
hint: Show `kind`, too, and name it in the `GROUP BY`. Or take out `GROUP BY` and each `SUM`, for each week and kind has one row already.
```

```widget predict id=p-same-questions-again
lang: python
title: The old test, once more
prompt: In week 8 Yusra asks 60 old test questions again. In spring 57 were good. What is printed, and who has moved?
code:
  spring, now = 57, 48
  same_questions = True
  if same_questions:
      print('tool', now - spring)
  else:
      print('guests or tool')
option: tool -9 (x)
  why: Yes. The questions are the old ones, so the guests play no part. Look at the tool, its sheet, and the marks.
option: guests or tool
  why: Only with new questions. These are the same 60.
option: tool 9
  why: Mind the order: now less spring.
```

# decide.workshop May Squire keep the book? (350)

```python body id=what-is-at-stake
import csv, textwrap
with open('squire.csv') as f:
    rows = list(csv.DictReader(f))
for r in rows:
    if r['id'] in ('L04', 'L08',
                   'L19'):
        print(r['id'], r['day'])
        print(textwrap.fill(
            r['letter'], 34))
```

```output
L04 2026-08-07
On 7/8 we come with 12 people, no
lunch.
L08 2026-06-06
We are 8. We wanted 5 June, but 6
June is better. With lunch.
L19 2026-06-14
The day after 13 June, 7 people,
lunch.
```

```widget cell id=ws6-gate
lang: python
title: Through the gate
task: Mrs Flagg's rule: low end at least 0.7, and no letter with the wrong day. So far `gate` wants a test without a mistake. Mend it, so that it says `go` only if both hold. The first call is Squire, and the others test your gate.
code:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, bad_day):
      end = low(good, n)
      if good == n:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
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

  def gate(good, n, bad_day):
      end = low(good, n)
      if end >= 0.7 and not bad_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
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

  def gate(good, n, bad_day):
      end = low(good, n)
      if end < 0.7 or len(bad_day) > 0:
          return 'not yet'
      return 'go'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
  print(gate(78, 100, []))
needs: Those answers do not come from Mrs Flagg's rule. Ask for a low end of at least 0.7, and for no wrong day.
  0.7
reject:
  print('not yet')
  print('go')
  print('not yet')
  print('not yet')
reply: Those answers do not come from Mrs Flagg's rule. Ask for a low end of at least 0.7, and for no wrong day.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, bad_day):
      end = low(good, n)
      if end >= 0.7:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
  print(gate(78, 100, []))
reply: Nothing asks for the wrong days yet. One letter with the wrong day is one too many, whatever the share is.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, bad_day):
      end = low(good, n)
      if good / n >= 0.7 and not bad_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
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

  def gate(good, n, bad_day):
      end = low(good, n)
      if end >= 0.7 or not bad_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
  print(gate(78, 100, []))
reply: With `or`, one half of the rule opens the gate. Both must hold: `and`.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, bad_day):
      end = low(good, n)
      if end >= 0.7 and bad_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
  print(gate(78, 100, []))
reply: That opens the gate only if there are wrong days. An empty list counts as False, so write `not bad_day`.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, bad_day):
      end = low(good, n)
      if end >= 0.6 and not bad_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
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

  def gate(good, n, bad_day):
      end = low(good, n)
      if end >= 0.71 and not bad_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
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

  def gate(good, n, bad_day):
      end = low(good, n)
      if end >= 0.8 and not bad_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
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

  def gate(good, n, bad_day):
      end = low(good, n)
      if round(end, 1) >= 0.7 and not bad_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
  print(gate(78, 100, []))
reply: Rounding moves the mark: 0.689 would count as 0.7. Compare the low end as it is.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, bad_day):
      end = low(good, n)
      if good == n and not bad_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
  print(gate(78, 100, []))
reply: That asks for a test without a single mistake. The rule asks for a low end of at least 0.7.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, bad_day):
      end = low(good, n)
      if end >= 0.7 and bad_day is None:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
  print(gate(78, 100, []))
reply: An empty list is not the same as 0 or `None`. But a test takes it as False, so write `not bad_day`.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, bad_day):
      end = low(good, n)
      if end >= 0.7 and not squire:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
  print(gate(78, 100, []))
reply: `squire` is only one of the lists. Inside the function each of them is called `bad_day`.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, bad_day):
      end = low(good, n)
      if end < 0.7 and bad_day:
          return 'not yet'
      return 'go'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
  print(gate(78, 100, []))
reply: One half that fails is enough for `not yet`. So here it is `or`.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, bad_day):
      end = low(good, n)
      if end >= 0.7 and bad_day == 0:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
  print(gate(78, 100, []))
reply: An empty list is not the same as 0 or `None`. But a test takes it as False, so write `not bad_day`.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, bad_day):
      end = low(good, n)
      if end >= 0.7 and len(bad_day) <= 1:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
  print(gate(78, 100, []))
reply: That lets one wrong day through. The rule allows none.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, bad_day):
      end = low(good, n)
      if not bad_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
  print(gate(78, 100, []))
reply: Nothing asks for the low end now. Both halves of the rule must hold.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, bad_day):
      end = low(good, n)
      if good == 79 and not bad_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
  print(gate(78, 100, []))
reply: Those answers do not come from Mrs Flagg's rule. Ask for a low end of at least 0.7, and for no wrong day.
reject:
  from math import sqrt

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def gate(good, n, bad_day):
      end = low(good, n)
      if good / n >= 0.79 and not bad_day:
          return 'go'
      return 'not yet'

  squire = ['L04', 'L08', 'L19']
  print(gate(19, 24, squire))
  print(gate(79, 100, []))
  print(gate(79, 100, ['L04']))
  print(gate(78, 100, []))
reply: Those answers do not come from Mrs Flagg's rule. Ask for a low end of at least 0.7, and for no wrong day.
expect:
  not yet
  go
  not yet
  not yet
coach: \bor\s+(not\s+bad_day|len\(\s*bad_day\s*\)\s*(==|<)|bad_day\s*==)|not\s+bad_day\s+or\b => With `or`, one half of the rule opens the gate. Both must hold: `and`.
coach: if\s+good\s*/\s*n\s*>=?\s*0?\.7\s*: => 78 of 100 is above 0.7, and one of the tests has a wrong day. Ask for the low end, and for no wrong day.
coach: good\s*/\s*n\s*>=? => 78 of 100 is above 0.7, but its low end is not. Ask for `end`.
coach: round\( => Rounding moves the mark: 0.689 would count as 0.7. Compare the low end as it is.
coach: good\s*==\s*n => That asks for a test without a single mistake. The rule asks for a low end of at least 0.7.
coach: >=?\s*0?\.([0-6]|7[1-9]|[89]) => The mark was set before the test. Whoever moves it afterwards tests nothing. Leave it at 0.7.
coach: bad_day\s*(==\s*(0|False|None|''|"")|is\s+(None|False)) => An empty list is not the same as 0 or `None`. But a test takes it as False, so write `not bad_day`.
coach: \bif\s+low\s*[<>] => `low` is the function. What it found stands in `end`.
coach: not\s+squire => `squire` is only one of the lists. Inside the function each of them is called `bad_day`.
coach: end\s*>=?\s*7 => The low end is a share, between 0 and 1. So the mark is `0.7`.
coach: end\s*<=?\s*0?\.7\s+and\s+(bad_day|len) => One half that fails is enough for `not yet`. So here it is `or`.
coach: len\(\s*bad_day\s*\)\s*(<=\s*[1-9]|<\s*[2-9]) => That lets one wrong day through. The rule allows none.
coach: and\s+(bad_day|len\(\s*bad_day\s*\)(\s*>=?\s*\d)?)\s*: => That opens the gate only if there are wrong days. An empty list counts as False, so write `not bad_day`.
coach: ^(?![\s\S]*(not\s+bad_day|len\(\s*bad_day|bad_day\s*[=!]=)) => Nothing asks for the wrong days yet. One letter with the wrong day is one too many, whatever the share is.
coach: ^(?![\s\S]*(end\s*[<>]|[<>]=?\s*end|low\(\s*good\s*,\s*n\s*\)\s*[<>])) => Nothing asks for the low end now. Both halves of the rule must hold.
miss: Four lines, `go` or `not yet`. Read the four calls: which keep both halves of the rule?
hint: Two conditions with `and`. An empty list counts as False, so `not bad_day` is True without mistakes.
```

```widget cell id=ws6-with-a-person
lang: python
title: And with a person beside it?
task: Of 1000 records, 208 are bad, and 60 of these have 20 people or more. One person finds 9 of 10 bad ones, a tired one 5 of 10. For each print how many get through: if all records are read, and if only the large ones.
code:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * finds
      some = large * finds
      print(finds,
            round(all_read),
            round(some))
key:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = (bad - large
              + large * (1 - finds))
      print(finds,
            round(all_read),
            round(some))
accept:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = bad - large * finds
      print(finds,
            round(all_read),
            round(some))
needs: Those numbers were typed by hand. Mend the two sums.
  in (0.9, 0.5)
reject:
  print('0.9 21 154')
  print('0.5 104 178')
reply: Those numbers were typed by hand. Mend the two sums.
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * finds
      some = (bad - large
              + large * finds)
      print(finds,
            round(all_read),
            round(some))
reply: `bad * finds` is what the person finds. What gets through is the rest: `1 - finds`.
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = large * finds
      print(finds,
            round(all_read),
            round(some))
reply: `large * finds` is what the person finds among the large ones. Start from all the bad ones, and take that away.
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = large * (1 - finds)
      print(finds,
            round(all_read),
            round(some))
reply: Nobody reads the small records, so all of their mistakes get through: `bad - large`. They are missing.
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad - bad * finds
      some = large * (1 - finds)
      print(finds,
            round(all_read),
            round(some))
reply: Nobody reads the small records, so all of their mistakes get through: `bad - large`. They are missing.
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * 1 - finds
      some = (bad - large
              + large * (1 - finds))
      print(finds,
            round(all_read),
            round(some))
reply: Put brackets round `1 - finds`. Without them Python multiplies first.
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad - finds
      some = (bad - large
              + large * (1 - finds))
      print(finds,
            round(all_read),
            round(some))
reply: `finds` is a share, not a number of records. Multiply before you take it away.
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = bad - large
      print(finds,
            round(all_read),
            round(some))
reply: Those are the small ones. Of the large ones the person misses some, and these get through as well.
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = (bad - large) * (1 - finds)
      print(finds,
            round(all_read),
            round(some))
reply: Nobody reads the small records, so all of their mistakes get through. Only the large ones are read.
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = bad - large * (1 - finds)
      print(finds,
            round(all_read),
            round(some))
reply: Take away what the person finds. That is `large * finds`.
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = (bad - large
              + large * finds)
      print(finds,
            round(all_read),
            round(some))
reply: `large * finds` is what the person finds. Of the large ones only the rest gets through: `1 - finds`.
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = 21
      some = 154
      print(finds,
            round(all_read),
            round(some))
reply: That fits only the person who finds 9 of 10. Work it out from `finds`.
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * 0.1
      some = bad - large * finds
      print(finds,
            round(all_read),
            round(some))
reply: That fits only the person who finds 9 of 10. Work it out from `finds`.
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = (bad - large
              + large * (1 - finds))
      print(finds,
            all_read,
            some)
reply: Keep `round` for both numbers, so that whole records come out.
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = bad - large - large * finds
      print(finds,
            round(all_read),
            round(some))
reply: Take away only what the person finds: `large * finds`. The large ones that are missed get through, too.
expect:
  0.9 21 154
  0.5 104 178
coach: bad\s*-\s*large\s*- => Take away only what the person finds: `large * finds`. The large ones that are missed get through, too.
coach: \*\s*1\s*-\s*finds => Put brackets round `1 - finds`. Without them Python multiplies first.
coach: bad\s*-\s*(finds|0?\.9) => `finds` is a share, not a number of records. Multiply before you take it away.
coach: all_read\s*=\s*(bad\s*\*\s*finds|finds\s*\*\s*bad)\s*(\n|#) => `bad * finds` is what the person finds. What gets through is the rest: `1 - finds`.
coach: some\s*=\s*bad\s*-\s*large\s*\*\s*\(\s*1 => Take away what the person finds. That is `large * finds`.
coach: \+\s*(large\s*\*\s*finds|finds\s*\*\s*large) => `large * finds` is what the person finds. Of the large ones only the rest gets through: `1 - finds`.
coach: some\s*=\s*(large\s*\*\s*finds|finds\s*\*\s*large) => `large * finds` is what the person finds among the large ones. Start from all the bad ones, and take that away.
coach: \(\s*bad\s*-\s*large\s*\)\s*\* => Nobody reads the small records, so all of their mistakes get through. Only the large ones are read.
coach: some\s*=\s*[(]?\s*bad\s*-\s*large\s*[)]?\s*(print|#|$) => Those are the small ones. Of the large ones the person misses some, and these get through as well.
coach: some\s*=\s*[(]?\s*large\s*\*[^+]*(\n|#) => Nobody reads the small records, so all of their mistakes get through: `bad - large`. They are missing.
coach: (all_read|some)\s*=\s*\d+(\.\d+)?\s*(\n|#)|\*\s*0?\.1\b => That fits only the person who finds 9 of 10. Work it out from `finds`.
coach: ^(?![\s\S]*round\([\s\S]*round\() => Keep `round` for both numbers, so that whole records come out.
miss: Two lines: the share that is found, then what gets through if all are read, or only the large ones.
hint: What is not found gets through. Nobody reads the small records, so all of their mistakes do, too.
```
