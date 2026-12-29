## Read, then sort {#decide.read}

Go back to version 3 of Herald. It still gives 6 bad answers. "Mend the shortest one first," says Edmund. Better: read them all.

Before it: <<sec:evals:good.sure|1.1>> on who is who and on files, and <<sec:evals:compare.coin|5.3>> on luck. From the Python book, <<sec:python:int.comprehensions|lists>> and <<sec:python:int.dict-comprehensions|dicts in one line>>, and <<sec:python:exp.counter|Counter>>. From Databases and Data Cleaning, <<sec:data:match.reasons|one reason each>>, <<sec:data:checks.stop|a gate that stops>> and <<sec:data:quality.range|the range of a share>>.

### Read all six

`person` holds the mark.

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

Read each answer beside its question:

```file name=answers.csv ids=Q21 version=3 fields=question,answer,fault with=cases.csv
```

He is 16, so he pays 12 shillings.

Write a short note beside each. Only then make names for your heaps, each for one [[failure-kind|kind of failure]]. A handful is enough, one of them called "other". If several things went wrong, note the first.

Yusra's names stand in the column `fault`. `refused`: it says that it does not know, but the sheet does. `half`: a part is missing. For a good answer the column is empty.

`heaps.most_common()` hands over the heaps, the largest first.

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

What it cannot tell: 3 against 2 is no ranking. One answer sorted into the other heap turns it round.

You can now turn a pile of bad answers into heaps with names.

```checkpoint
choose: Why not start with a ready list of names?
  lang: python
  ( ) Names do not matter | They do. You count by them.
  (x) You would find only what you expect | Yes. Read first, and let the answers give you the names.
choose: What does the largest heap tell you?
  lang: python
  (x) Where to look first | Yes. The reason is still open.
  ( ) Why Herald goes wrong | It tells you what happens often, not why.
```

## Find the cause {#decide.cause}

Six bad answers of Herald: two refuse, one is half, three are wrong. That is the [[symptom-cause|symptom]]: what you see. The cause is why it happens, and the answer alone does not show it. First read the sheet, the prompt and the check: sometimes the mistake stands there. If not, guess, and then try.

An [[experiment]] changes one thing and asks the same questions again. Yusra has three guesses, so she makes three trials:

- `softer`: tell Herald less sternly to admit what it does not know.
- `spelling`: mend the typing errors in the prompt.
- `examples`: show it two more good answers.

She takes the six questions that failed, and six good ones, for a cure may break what was good. Each letter is one question, `F` for fail or `P` for pass.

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

This is `softer`. <<sec:python:ama.zip|zip>> puts each letter beside its partner, and `end=''` keeps all on one line. A letter shows only where something changed: three are mended, two are broken.

### A trial in which nothing changes

In the fourth trial, `nothing`, Yusra asks again and changes nothing at all, for Herald <<sec:evals:compare.again|does not always say the same>>.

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

With `nothing`, one question got better and one worse, all by itself. So a cure must do clearly more. `examples` mends four and breaks none.

Is that luck? A coin cannot tell you here. These six were picked because they had failed. A question that failed by bad luck often passes the next time. So four mended ones come by themselves more easily than a coin says. `examples` is the best guess, and no proof. Next, Yusra asks all 60 questions with the new prompt. <<sec:evals:decide.again|Page 6.5>> tells what came out.

What it cannot tell: whether it was the only cause.

You can now test a guess about a cause.

```checkpoint
choose: Why ask the six good ones again?
  lang: python
  ( ) To get a higher score | The score of twelve hand-picked questions says little anyway.
  (x) A cure may break them | Yes. `softer` broke two.
choose: Why a trial in which nothing changes?
  lang: python
  (x) To see how much turns round by itself | Yes. Only what goes clearly beyond that speaks for the cure.
  ( ) To give Herald a rest | It does not get tired. But it wavers.
```

## Some mistakes weigh more {#decide.harm}

Two bad answers of version 1. Each counts as one fail.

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

The first guest asked for a son who must not eat nuts. The cook cannot promise food without nuts. The second one asked who built the castle. A rude answer costs a smile. A wrong word about nuts can cost a life.

How much harm a mistake does is its [[severity]]. The total does not know it. So Mrs Flagg asks two people who do: the cook, and the man at the drawbridge. Two things must never go wrong: the nuts, and the drawbridge that goes up at 18:15.

Such a case gets a rule of its own, written down before the next test: one bad answer is one too many. That is a [[release-gate|release gate]]. In a data table, <<sec:data:checks.stop|a gate>> stops bad rows. This one stops a version. For all other mistakes, ask <<sec:data:quality.cost|what they cost>>.

The number of the fact stands in `cases.csv`, and the mark in `answers.csv`. The dict `fact` leads from one to the other: `fact['Q43']` is `'11'`.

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

Version 3 is much better than version 1, and still it fails here:

```file name=answers.csv ids=Q08 version=3 fields=question,answer with=cases.csv
```

This guest will miss the bus, and spend the night in the castle.

What it cannot tell: that it never happens. Only five of the 60 questions are about these two facts. <<sec:evals:cases.size|None seen is not never>>, so write more of them.

You can now count the dangerous mistakes by themselves.

```checkpoint
choose: 54 of 60 are good, and one answer is dangerous. Release it?
  lang: python
  ( ) Yes, 0.9 is a good share | The guest at the closed drawbridge does not care.
  (x) No | Yes, that is right: no. One is one too many.
choose: Who decides what is dangerous?
  lang: python
  ( ) The tester | The tester counts it.
  (x) Mrs Flagg, with people who know the matter | Yes. And before the test.
```

## Set the mark first {#decide.mark}

"54 of 60! Is that enough?" asks Mrs Flagg. "Enough for what?" asks Yusra. "You have not told me the mark."

A [[pass-mark|pass mark]] is not a mark that Yusra gives. It is the number that a version must reach, and it is written down before anybody looks at the result. For these 60 it is too late. But nobody has seen a result for the <<sec:evals:cases.locked|40 newer questions in the drawer>>.

What does a mistake cost? And what happens without the tool? On a busy day, about one answer in five at the desk is wrong. So Mrs Flagg writes down 0.8, for the 40.

And 54 of 60 is a guess with a range. This function works out its low end, as on <<sec:data:quality.range|page 6.6 of Databases and Data Cleaning>>. You need not follow the sums. It takes the good answers and all answers.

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

The low end is 0.799: the true share could well be as low as that. With ten times as many questions it is 0.873.

Yusra's rule: the low end must reach the mark. Then luck alone rarely carries a weak version over it. In the task, `while` goes on <<sec:python:ama.while|as long as its condition is true>>.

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

So 54 of 60 is one too few. With 200 questions, a share of 0.86 is enough.

Many teams compare the share itself. Then a version exactly on the mark passes about half of the time. Say which you take.

What it cannot tell: which mark is right. That is a decision, not a sum.

You can now set a mark, and say how many good answers it takes.

```checkpoint
choose: The mark was 0.8, and the low end is 0.79. "Then let us say 0.78," says somebody. What is that?
  lang: python
  (x) No test any more | Yes. A mark that follows the result stops nothing.
  ( ) A small correction | It is small. But next time it moves again.
choose: The same share, with ten times as many questions. What does the low end do?
  lang: python
  ( ) It stays | The share stays. The range gets narrower.
  (x) It rises | Yes, from 0.799 to 0.873 here.
```

## Never again {#decide.again}

In <<sec:evals:decide.cause|6.2>>, two more examples mended four bad answers, perhaps by luck. So Yusra asked all 60 with them. Two of the four stayed good: the dog and the vegans. But Q08, the dangerous one, was still wrong. So she added an order: compare every time in an answer with the time of the drawbridge. Examples and order together are version 4. Is it better than version 3?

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

Two more. But <<sec:evals:compare.pairs|a total hides what got worse>>. In the task, `good` is a <<sec:python:int.sets|set>>. It must hold the ids that version 3 passed.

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

The castle closes at 18:00, and the drawbridge goes up at 18:15. Whoever believes this answer may be locked in.

So Q08 is mended, and Q05 is broken. Perhaps the new order did both. That is a guess: ask both a few more times, with and without it.

And the gate of <<sec:evals:decide.harm|6.3>> lets it through, for this question stands on fact 1! So a gate must read the answer.

### A list that only grows

What works today must work tomorrow. So keep a [[regression-set|regression set]]: the questions that a version can do, and each mended mistake.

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

So version 4 was not released. Yusra mended the prompt, and Q05 is right again. A new prompt is a new version: 4b. All 60 ran again. 57 were good, and nothing on the list was lost.

The list runs by itself at each change of the prompt, the model or the sheet. What fails is mended first. Programmers who put their changes together often, with tests each time, call that [[continuous-integration|continuous integration]], or CI.

But Herald wavers. A list of 54, asked only once, will often fail though nothing has changed. So ask each question several times, and say beforehand how often it must pass.

### Open the drawer

57 of 60 is no number for a release, for Yusra mended version 4b on these questions. Now she opens <<sec:evals:cases.locked|the drawer>> with the 40 newer ones, once.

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

The function from <<sec:evals:decide.mark|6.4>> gives a low end of 0.801, above the mark. The gate must read answers, and this file holds only marks. So Yusra has read all 40: none says anything wrong about nuts or the drawbridge. That is little proof, for only three questions are about them. But both rules hold, so version 4b may go out.

What it cannot tell: how 4b does on questions that are on no list.

You can now see what a new version has lost, and test it on unused questions.

```checkpoint
choose: Version 4 has 56, version 3 had 54. Release it?
  lang: python
  ( ) Yes, it is better | In the total. Q05 worked before, and now it is dangerous.
  (x) Not before Q05 is mended | Yes. A gain does not pay for that loss.
choose: What must a gate for the drawbridge read?
  lang: python
  ( ) The question | Q05 does not name the drawbridge at all.
  (x) The answer | Yes. The danger is in what the guest is told.
choose: The list has shown 100 of 100 for a year. Is that good?
  lang: python
  ( ) Yes, all is well | It says that nothing on the list broke. Guests ask other things, too.
  (x) Perhaps it is too tame | Yes. Keep it, and test other things as well.
```

## What it must never do {#decide.safe}

Scribe writes SQL for the office, as in <<sec:evals:rules.result|3.6>>. Chapter 7 tests it. What if it deletes the bookings? "Its prompt forbids that," says Edmund. A prompt is a request. Better is a tool that cannot.

So make the database [[read-only]]. Here is one in memory, as on <<sec:data:load.database|page 2.6 of Databases and Data Cleaning>>. `PRAGMA` changes a setting of SQLite. <<sec:python:exp.exceptions|try and except>> catch the error, and the last two lines shorten its message.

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

The delete is refused, and the third is no SQL at all.

But a query could switch `query_only` off again. With `ATTACH` it could even open another file. So a stronger wall is a copy, in a place from which nobody reaches the real file. A database on a server has accounts: give the tool one that may only read.

Three more dangers. A letter can hold orders for the machine: <<sec:evals:judge.better|prompt injection>>. A tool can treat people differently for no good reason: <<sec:evals:cases.twins|bias>>. And some people believe a machine because it is one: automation bias. So test the person who checks it, too, with mistakes that you planted.

### What guests tell you

Real questions make the best new cases. But guests write names into them, addresses, illnesses. That is [[personal-data|personal data]]. Take only what the test needs, hide the rest, and delete it in time.

`re.sub` looks for a pattern and puts another text in its place. In a pattern, some signs stand for others:

- `\S+@\S+`: signs without a space, an `@`, more signs.
- `\d`: a digit. A `?` after a space: this space may be missing.
- `(?: ?\d)*`: a digit that may have a space before it, any number of times. The brackets hold the two together.
- `{3,}` in place of the `*`: three times or more.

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

A pattern finds a number. It does not find "the lady with the parrot, from number seven". And this is no legal advice: ask what your law wants.

What it cannot tell: that a tool is safe. Tests show failures, never that there are none.

You can now take a power away instead of forbidding it, and hide what a test does not need.

```checkpoint
choose: "The prompt forbids it to delete." Is that enough?
  lang: python
  ( ) Yes, if it stands there clearly | A clear request is still a request.
  (x) No, take the right to write away | Yes. And let it work on a copy, far from the real file.
choose: Addresses and numbers are hidden. Is the log free of personal data now?
  lang: python
  ( ) Yes | "My neighbour, the baker" has neither, and you know who it is.
  (x) Not surely | Yes. A pattern finds only what has its shape.
```

## After the release {#decide.watch}

Version 4b is in use now, and real guests ask it. Nobody marks its answers any more. So each week, draw 100 of them <<sec:data:quality.sample|by lot>> and mark them. Watching a tool like this is called [[monitoring]].

The first four weeks had 10, 12, 9 and 11 bad answers. Did it get better in week 3, and then worse? Or is that luck?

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

`usual` is the share of all four weeks together, 42 of 400. A `step` says how far luck alone moves a week of 100 answers. About two calm weeks in three lie closer than one step. The number behind each week counts its steps. None has a whole one, so there is nothing to explain.

The last number is the [[control-line|control line]]. It lies three steps up. Above it a bell rings in the office. In the task, <<sec:python:exp.enumerate|enumerate>> counts the weeks from 1.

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

Week 6 had 18, and the bell stayed silent. Luck can do that: about one calm week in sixty has as many. That does not prove luck, so read those 18.

In weeks 7 and 8 it rings. A bell says "look", not "stop". And silence proves little. If the share rose from 0.105 to 0.15, the bell would ring in only about one week of ten. Three steps are a custom. And four weeks are few, so the usual share is a guess, too. Work the line out again when you have more calm weeks. Many people want about 25 of them.

Read every complaint. But do not count them as the share, for a happy guest rarely writes.

What it cannot tell: why it rings. That is the next page.

You can now set an alarm that luck rarely rings.

```checkpoint
choose: The usual share is 0.105. This week 18 of 100 are bad. Do you stop the tool?
  lang: python
  ( ) Yes, at once | Luck can do that. A look costs less than a stop.
  (x) No, but read the 18 | Yes. The line is at 0.197, and one dangerous answer would be reason enough.
choose: You read only the answers that guests complained about. Is that the share of bad answers?
  lang: python
  ( ) Yes, guests know best | They know what annoyed them. Many never write.
  (x) No, for that you draw by lot | Yes. Complaints show what to read, not how often.
```

## What moved? {#decide.moved}

The bell rang in weeks 7 and 8. "The tool has broken," says Edmund. Or the guests ask something else now.

This page works in SQL, with <<sec:sql:int.groups|GROUP BY>>. The table `weeks` has a row for each week and kind of question. `asked` counts questions, and `bad` counts bad answers. First, what is usual? The four calm weeks together:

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

A `tricky` question goes wrong far more often than a `plain` one. In a calm week, about 20 of 100 are tricky. Now from week 6 on:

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

These are totals, and <<sec:evals:compare.groups|a total can lie>>. So look at each kind by itself.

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
reject:
  SELECT week, kind, asked,
    ROUND(1.0 * SUM(bad)
          / SUM(asked), 2) AS share
  FROM weeks
  WHERE week >= 6
  GROUP BY week
  ORDER BY week;
reject:
  SELECT week, kind, asked,
    ROUND(bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reject:
  SELECT week, kind, asked,
    ROUND(bad / asked, 2) * 1.0
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reject:
  SELECT week, kind, asked,
    ROUND(1.0 * (bad / asked), 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reject:
  SELECT week, kind, asked,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY kind, week;
reject:
  SELECT *,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reject:
  SELECT week, kind, asked,
    ROUND(1.0 * bad / 100, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reject:
  SELECT week, kind, asked,
    ROUND(100.0 * bad / asked, 1)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reject:
  SELECT week, kind, asked,
    ROUND(1.0 * asked / bad, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reject:
  SELECT week, kind, asked,
    1.0 * bad / asked
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reject:
  SELECT week, kind,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reject:
  SELECT week, asked,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reject:
  SELECT week, kind, asked,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week > 6
  ORDER BY week, kind;
reject:
  SELECT week, kind, asked,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  ORDER BY week, kind;
reject:
  SELECT week, kind,
    SUM(asked) AS asked,
    ROUND(1.0 * SUM(bad)
          / SUM(asked), 2) AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reject:
  SELECT kind, week, asked,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reject:
  SELECT week, kind,
    ROUND(1.0 * bad / asked, 2)
      AS share, asked
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
reject:
  SELECT week, kind, asked, bad,
    ROUND(1.0 * bad / asked, 2)
      AS share
  FROM weeks
  WHERE week >= 6
  ORDER BY week, kind;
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

### What the six rows say

In which week is only the mixture new? Look at your rows first.

- Week 6: both kinds are a little worse, on few questions. Luck can do that.
- Week 7: each kind is as usual, 0.05 and 0.33. But 60 questions were tricky, not 20. A club of riddle lovers has come. The guests moved, and Herald did not.
- Week 8: the usual mixture, but both kinds are far worse.

When questions or answers move away from what you tested, that is called [[drift]]. In week 8 it can be the model, the prompt, the sheet, the person who marks, or guests who ask harder things of the same kind. Some model names always lead to the newest one. So take a name with a fixed version, if the maker has it. Write it beside each result, with the date.

To be sure, ask the old test questions once more. If they come out clearly worse, too, the new guests are not the only reason.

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

### What to do with a worse tool

Do not wait until you know the cause. Go back to the last good version, or let a person read each answer first.

Here the maker had changed the model under the same name. Yusra took the fixed version of spring again, and asked the 60 once more: 56 were good. One more or less is wavering.

So Mrs Flagg gets her sentence: yes, Herald may stay, as version 4b with that fixed model. A person reads 100 answers each week, and both gates stay.

What it cannot tell: a fault that neither the old test nor the sample meets.

You can now tell new questions from a changed tool.

```checkpoint
choose: The total falls, and each kind is as good as before. What moved?
  lang: sql
  (x) The mixture | Yes. There are more hard questions now.
  ( ) The tool | Then at least one kind would be worse.
choose: The old test comes out as well as ever, but the guests get more bad answers. Where do you look?
  lang: sql
  ( ) At the model | It does the old questions as before.
  (x) At the new questions | Yes. They ask something that your test does not hold.
choose: The old test falls from 57 to 48. What comes first?
  lang: sql
  (x) Back to the last good version | Yes. The guests get good answers while you look for the cause.
  ( ) Find the cause | That can take days, and guests ask today.
```

## May Squire keep the book? {#decide.workshop}

You have all the tools now. In Squire's <<sec:evals:compare.workshop|second try>>, 19 of 24 records were good. May it write into the castle's book?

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

These are the right days, and in the second try Squire had all three wrong. The castle writes the day first, so 7/8 is 7 August. Elsewhere it may mean 8 July, so a person asks back. Think of 40 children in front of a closed castle.

And the function from <<sec:evals:decide.mark|6.4>> gives 19 of 24 a low end of 0.6. Even 24 of 24 would get only 0.86, for the test is small.

Mrs Flagg set two marks before the second try. "By hand, about three letters in ten get a slip. So a low end of 0.7 will do. But no wrong day! That I cannot mend at the gate." Now Yusra writes this as a function, `gate`. A gate is code, so <<sec:evals:rules.test|test it>>: with a case that must go through, and with one for each way to fail. The low end of 79 of 100 is 0.7002, and that of 78 is 0.689, so the mark lies between them. `bad_day` lists the letters with the wrong day.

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

So Squire is not ready to work alone. But there is a third answer: yes, with a person who reads the records first.

How much does that help? 5 bad ones of 24 would be about 208 of 1000.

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
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * finds
      some = (bad - large
              + large * finds)
      print(finds,
            round(all_read),
            round(some))
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = large * finds
      print(finds,
            round(all_read),
            round(some))
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = large * (1 - finds)
      print(finds,
            round(all_read),
            round(some))
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad - bad * finds
      some = large * (1 - finds)
      print(finds,
            round(all_read),
            round(some))
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * 1 - finds
      some = (bad - large
              + large * (1 - finds))
      print(finds,
            round(all_read),
            round(some))
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad - finds
      some = (bad - large
              + large * (1 - finds))
      print(finds,
            round(all_read),
            round(some))
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = bad - large
      print(finds,
            round(all_read),
            round(some))
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = (bad - large) * (1 - finds)
      print(finds,
            round(all_read),
            round(some))
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = bad - large * (1 - finds)
      print(finds,
            round(all_read),
            round(some))
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = (bad - large
              + large * finds)
      print(finds,
            round(all_read),
            round(some))
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = 21
      some = 154
      print(finds,
            round(all_read),
            round(some))
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * 0.1
      some = bad - large * finds
      print(finds,
            round(all_read),
            round(some))
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = (bad - large
              + large * (1 - finds))
      print(finds,
            all_read,
            some)
reject:
  bad, large = 208, 60
  for finds in (0.9, 0.5):
      all_read = bad * (1 - finds)
      some = bad - large - large * finds
      print(finds,
            round(all_read),
            round(some))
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

From 208 to 21, if somebody reads all. If only large groups are read, 154 get through, for most mistakes are in the small ones. And a tired person lets 104 through, not 21. So test the person, too.

### The verdict

Mrs Flagg wants one page. A [[verdict]] has five lines:

- Tested: Squire, second prompt, 24 letters, marked by Yusra.
- Result: 19 good. The low end is 0.6, and the mark was 0.7.
- Worst mistake: the wrong day, three times.
- Not tested: letters for August with lunch, the gap from <<sec:evals:cases.workshop|2.7>>.
- Decision: not yet. Until then a person reads each record. The next test has 72 new letters. At least 59 must be good, and no day wrong.

Why 59? `low(59, 72)` is 0.715, and with 58 it falls below 0.7. The share of today, 57 of 72, would not do. The 72 of <<sec:evals:compare.workshop|5.8>> was for another question: is the new prompt better than the old one?

You can now write a verdict that says yes or no, and what nobody knows yet.

```checkpoint
choose: 24 of 24 records are good. What is the low end?
  lang: python
  ( ) 1.0 | That is the share. A small test leaves room for mistakes that it did not meet.
  (x) 0.86 | Yes. More letters would lift it, if they are good as well.
choose: What belongs in a verdict, also when it is a yes?
  lang: python
  ( ) Only the result | Then the reader takes it for more than it is.
  (x) What was not tested | Yes. Whoever decides must know the gaps.
```
