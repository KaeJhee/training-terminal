# compare.one Change one thing (260)

```python body id=few-and-many
bare = 'Answer from the sheet.'
shown = bare + '''
Is the moat deep? I do not know.
My gloves? Ask at the gate.'''
for prompt in (bare, shown):
    words = len(prompt.split())
    print(words, words * 60)
```

```output
4 240
18 1080
```

```widget cell id=what-was-changed
lang: python
title: What was changed?
task: Each version of Herald has a recipe. Print, for each step from one version to the next, the names of the parts that changed. Which step cannot tell why the score moved?
code:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             ])
key:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             if a[part] != b[part]])
accept:
  v1 = {'prompt': 'short', 'examples': 0, 'model': 'small'}
  v2 = {'prompt': 'warm', 'examples': 0, 'model': 'small'}
  v3 = {'prompt': 'say if unsure', 'examples': 4, 'model': 'large'}
  for a, b in (v1, v2), (v2, v3):
      out = []
      for part in a:
          if not a[part] == b[part]:
              out.append(part)
      print(out)
needs: Keep the loop as it is: each version beside the one before it. Let the program find the names.
  for a, b in (v1, v2), (v2, v3):
reject:
  print("['prompt']")
  print("['prompt', 'examples', 'model']")
reply: Keep the loop as it is: each version beside the one before it. Let the program find the names.
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             if a[part] == b[part]])
reply: Those are the parts that stayed the same. You want the others.
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large'}
  for a, b in (v1, v2), (v1, v3):
      print([part for part in a
             if a[part] != b[part]])
reply: Keep the loop as it is: each version beside the one before it. Let the program find the names.
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large'}
  for a, b in (v1, v2), (v2, v3):
      print([b[part] for part in a
             if a[part] != b[part]])
reply: Those are the new values. Print the name of the part, such as `model`.
expect:
  ['prompt']
  ['prompt', 'examples', 'model']
coach: a\[part\]\s*==\s*b\[part\] => Those are the parts that stayed the same. You want the others.
coach: \[b\[part\]\s+for => Those are the new values. Print the name of the part, such as `model`.
coach: ^(?![\s\S]*!=) => Both lists hold all parts. Keep only a part whose value differs: `a[part] != b[part]`.
miss: Two lists: one name in the first, three names in the second.
hint: A list like this can end with an `if`.
```

# compare.pairs Question by question (240)

```sql body id=three-scores
SELECT SUM(v1 = 'pass') AS v1,
  SUM(v2 = 'pass') AS v2,
  SUM(v3 = 'pass') AS v3
FROM cases;
```

```output
v1 | v2 | v3
---+----+---
42 | 44 | 54
```

```widget cell id=better-and-worse
lang: sql
title: Better, worse, the same
task: Version 2 passes two questions more than version 1. Show one row with three numbers: how many questions got better, how many got worse, and how many are as they were.
code:
  SELECT
    SUM(v2 = 'pass')
      - SUM(v1 = 'pass') AS better
  FROM cases;
key:
  SELECT
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
accept:
  SELECT
    COUNT(CASE WHEN v1 = 'fail' AND v2 = 'pass' THEN 1 END),
    COUNT(CASE WHEN v1 = 'pass' AND v2 = 'fail' THEN 1 END),
    COUNT(CASE WHEN v1 = v2 THEN 1 END)
  FROM cases;
needs: These numbers were typed by hand. Let SQL count them in `cases`.
  FROM cases
reject:
  SELECT * FROM (VALUES
    (7, 5, 48));
reply: These numbers were typed by hand. Let SQL count them in `cases`.
reject:
  SELECT
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS better,
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reply: Better and worse have changed places. Better is a fail that became a pass.
reject:
  SELECT
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = 'pass'
      AND v2 = 'pass') AS same
  FROM cases;
reply: A question that failed twice stayed as it was, too. Compare the two columns with each other.
reject:
  SELECT
    SUM(v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reply: The first number holds all passes of version 2. Better means that version 1 failed the question before.
expect:
  7 | 5 | 48
coach: -\s*SUM => This gives the difference only. Count the two directions apart: a fail that became a pass, and a pass that became a fail.
coach: ^\s*SELECT\s+SUM\(\s*v1\s*=\s*'pass'\s+AND\s+v2\s*=\s*'fail' => Better and worse have changed places. Better is a fail that became a pass.
coach: SUM\(v1\s*=\s*'pass'\s+AND\s+v2\s*=\s*'pass'\) => A question that failed twice stayed as it was, too. Compare the two columns with each other.
coach: ^\s*SELECT\s+SUM\(\s*v2\s*=\s*'pass'\s*\) => The first number holds all passes of version 2. Better means that version 1 failed the question before.
miss: One row with three numbers that add up to 60.
hint: Better is `v1 = 'fail' AND v2 = 'pass'`. In SQLite you can add up such tests.
```

# compare.coin Ask a coin (280)

```python body id=twelve-coins
from random import random, seed
seed(1)
far = 0
for k in range(2000):
    heads = 0
    for toss in range(12):
        heads += random() < 0.5
    if heads >= 7 or heads <= 5:
        far = far + 1
print(far / 2000)
```

```output
0.762
```

```widget cell id=sign-test
lang: python
title: Work it out without tossing
task: `better` and `worse` count the questions that changed. How often would fair coins split at least as unevenly? Add up the ways for the larger number and all beyond it. Double that, divide by `2 ** n`, and never go over 1.
code:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = comb(n, k)
      p = ways / 2 ** n
      return round(p, 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(6, 0))
  print(luck(3, 3))
key:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(6, 0))
  print(luck(3, 3))
accept:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = 0
      for i in range(k, n + 1):
          ways = ways + comb(n, i)
      return round(min(1, 2 * ways / 2 ** n), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(6, 0))
  print(luck(3, 3))
needs: Those numbers were typed by hand. Finish `luck`, and let the program print.
  print(luck(7, 5))
  print(luck(14, 2))
reject:
  print('0.774')
  print('0.004')
  print('0.031')
  print('1')
reply: Those numbers were typed by hand. Finish `luck`, and let the program print.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(6, 0))
  print(luck(3, 3))
reply: This asks for luck in one direction only. The new version could also have been that much worse: double it.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(6, 0))
  print(luck(3, 3))
reply: `range` stops before its end, so the case where all coins agree is missing. Go up to `n + 1`.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(p, 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(6, 0))
  print(luck(3, 3))
reply: For 3 and 3 this gives more than 1, since the middle is counted twice. A chance ends at 1: `min(p, 1)`.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = comb(n, k)
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(6, 0))
  print(luck(3, 3))
reply: That is the chance of exactly this split. More uneven ones count too: add up from `k` to `n`.
expect:
  0.774
  0.004
  0.031
  1
coach: ways\s*=\s*comb\(n,\s*k\) => That is the chance of exactly this split. More uneven ones count too: add up from `k` to `n`.
coach: range\(k,\s*n\) => `range` stops before its end, so the case where all coins agree is missing. Go up to `n + 1`.
coach: ^(?![\s\S]*2\s*\*(?!\*)\s*(ways|sum|p\b))(?![\s\S]*(ways|p)\s*\*=?\s*2\b) => This asks for luck in one direction only. The new version could also have been that much worse: double it.
coach: ^(?![\s\S]*min\() => For 3 and 3 this gives more than 1, since the middle is counted twice. A chance ends at 1: `min(p, 1)`.
miss: Four numbers. The first is 0.774, the next two are below 0.05, and the last is 1.
hint: `comb(12, 7)` is the number of ways to get 7 heads from 12 coins.
hint: `sum(comb(n, i) for i in range(k, n + 1))` adds up the ways from `k` to `n`.
```

# compare.range How big is the gain? (270)

```python body id=from-1-to-3
import csv
with open('answers.csv') as f:
    rows = list(csv.DictReader(f))

def good(v):
    return [r['person'] == 'pass'
            for r in rows
            if r['version'] == v]

pairs = zip(good('1'), good('3'))
change = [b - a for a, b in pairs]
print(change[6:16])
print(sum(change) / len(change))
```

```output
[1, 0, 0, 0, 1, 1, 0, 0, 0, 0]
0.2
```

```widget cell id=draw-again
lang: python
title: Draw the questions again
task: From version 1 to 3 the test gains 12 of 60. Draw 60 changes at random, with putting back, and note the average. Do it 2000 times, sort, and print the values at places 50 and 1949, with two places.
code:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          total += change[i]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
key:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * n)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
accept:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      drawn = [change[int(random() * n)] for i in range(n)]
      means.append(sum(drawn) / n)
  means = sorted(means)
  print(round(means[50], 2),
        round(means[1949], 2))
needs: Those numbers were typed by hand. Draw 2000 times, and read them from the list.
  for k in range(2000):
reject:
  print('0.08 0.32')
reply: Those numbers were typed by hand. Draw 2000 times, and read them from the list.
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * n)
          total += change[at]
      means.append(total / n)
  print(round(means[50], 2),
        round(means[1949], 2))
reply: The list is not in order, so place 50 is any value. Sort the averages first.
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * n)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[0], 2),
        round(means[-1], 2))
reply: Those are the smallest and the largest of all, and they grow with each round. Leave 50 out at either end.
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * n)
          total += change[at]
      means.append(total)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reply: Those are sums of 60 changes. Divide by `n` for the average.
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      at = int(random() * n)
      for i in range(n):
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reply: Each round draws one place and takes it 60 times. Draw anew inside the inner loop.
expect:
  0.08 0.32
coach: change\[i\] => Each round takes the same 60 changes, so nothing varies. Take one at a random place: `int(random() * n)`.
coach: int\(random\(\)\) => `int(random())` is always 0. Multiply first: `int(random() * n)`.
coach: random\(\)[^\n]*\n\s*for\s+i\s+in => Each round draws one place and takes it 60 times. Draw anew inside the inner loop.
coach: ^(?![\s\S]*(\.sort\(\)|sorted\()) => The list is not in order, so place 50 is any value. Sort the averages first.
coach: means\[0\]|min\(means => Those are the smallest and the largest of all, and they grow with each round. Leave 50 out at either end.
coach: append\(total\) => Those are sums of 60 changes. Divide by `n` for the average.
miss: Two numbers, and 0.2 lies between them. Both are above 0.
hint: `int(random() * n)` is a random place from 0 to `n - 1`.
```

# compare.many Twenty versions, one winner (240)

```python body id=one-of-twenty
for tries in (5, 20, 100):
    some = 1 - 0.95 ** tries
    up = 1 - 0.975 ** tries
    print(tries, round(some, 2),
          round(up, 2))
```

```output
5 0.23 0.12
20 0.64 0.4
100 0.99 0.92
```

```widget cell id=share-the-luck
lang: python
title: Share the luck
task: Five new versions were compared with the old one, and here are their chances of luck. A cautious rule: with five tries, each `p` must be below 0.05 / 5. Print the names that pass, and how many would pass without that rule.
code:
  p = {'A': 0.03, 'B': 0.004,
       'C': 0.6, 'D': 0.045,
       'E': 0.02}
  limit = 0.05
  for name in p:
      if p[name] < limit:
          print(name, 'is no luck')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
key:
  p = {'A': 0.03, 'B': 0.004,
       'C': 0.6, 'D': 0.045,
       'E': 0.02}
  limit = 0.05 / len(p)
  for name in p:
      if p[name] < limit:
          print(name, 'is no luck')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
accept:
  p = {'A': 0.03, 'B': 0.004,
       'C': 0.6, 'D': 0.045,
       'E': 0.02}
  limit = 0.05 / len(p)
  for name in p:
      if p[name] * 5 < 0.05:
          print(name, 'is no luck')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
needs: Those lines were typed by hand. Mend `limit`, and let the loop choose.
  for name in p:
reject:
  print('B is no luck')
  print('4 without it')
reply: Those lines were typed by hand. Mend `limit`, and let the loop choose.
reject:
  p = {'A': 0.03, 'B': 0.004,
       'C': 0.6, 'D': 0.045,
       'E': 0.02}
  limit = 0.05 * len(p)
  for name in p:
      if p[name] < limit:
          print(name, 'is no luck')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
reply: That makes the limit larger, so even more get through. Five tries must share the 0.05: divide.
reject:
  p = {'A': 0.03, 'B': 0.004,
       'C': 0.6, 'D': 0.045,
       'E': 0.02}
  limit = 0.05 / len(p)
  for name in p:
      if p[name] > limit:
          print(name, 'is no luck')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
reply: Those are the versions where luck may explain the gain. You want the ones below the limit.
expect:
  B is no luck
  4 without it
coach: limit\s*=\s*0\.05\s*\n => With 0.05 for each, four of five versions win. Divide the limit by the number of tries.
coach: 0\.05\s*\* => That makes the limit larger, so even more get through. Five tries must share the 0.05: divide.
coach: >\s*limit => Those are the versions where luck may explain the gain. You want the ones below the limit.
miss: Two lines: one name with `is no luck`, then `4 without it`.
hint: `len(p)` is the number of tries.
```

# compare.again Ask five times (250)

```python body id=five-tries
import csv
with open('tries.csv') as f:
    rows = list(csv.DictReader(f))
for r in rows[:4]:
    print(r['id'], r['tries'],
          r['tries'].count('P'))
```

```output
Q01 PPPPP 5
Q03 PPPPP 5
Q07 PPFPP 4
Q08 FPFFF 1
```

```widget cell id=once-always-usually
lang: python
title: Which number do you report?
task: Herald 3 was asked 20 questions, five times each. `P` is a pass. Print four numbers of 20: how many pass the first time, how many every time, how many at least once, and how many in the mean of the five tries. For the last one count all `P` in `p`.
code:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
  print(first, always, once,
        p / 5)
key:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t == 'PPPPP'
      once += 'P' in t
      p += t.count('P')
  print(first, always, once,
        p / 5)
accept:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  t = [r['tries'] for r in rows]
  print(sum(x[0] == 'P' for x in t), sum('F' not in x for x in t), sum(x != 'FFFFF' for x in t),
        ''.join(t).count('P') / 5)
needs: Those numbers were typed by hand. Count them in the file.
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
reject:
  print('15 11 19 16.0')
reply: Those numbers were typed by hand. Count them in the file.
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += 'P' in t
      once += t == 'PPPPP'
      p += t.count('P')
  print(first, always, once,
        p / 5)
reply: The last two have changed places. Every time means that no `F` is there.
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t.count('P') >= 3
      once += 'P' in t
      p += t.count('P')
  print(first, always, once,
        p / 5)
reply: Three of five is most of the time. Every time is `PPPPP`.
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t == 'PPPPP'
      once += 'P' in t
  print(first, always, once,
        p / 5)
reply: `p` is still 0. Add up every single pass: `t.count('P')`.
expect:
  15 11 19 16.0
coach: always \+= 'P' in t => The last two have changed places. Every time means that no `F` is there.
coach: always \+= t\.count\('P'\)\s*> => Three of five is most of the time. Every time is `PPPPP`.
coach: always \+=[\s\S]*once \+=(?![\s\S]*\bp \+=) => `p` is still 0. Add up every single pass: `t.count('P')`.
coach: ^(?![\s\S]*always \+=) => `always` and `once` are still 0. For each question look at all five signs in `t`.
miss: One line with four numbers. The second is the smallest, and the third the largest.
hint: `t == 'PPPPP'` is every time. `'P' in t` is at least once.
```

# compare.groups A total that lies (260)

```sql body id=old-against-new
SELECT version,
  SUM(asked) AS asked,
  ROUND(1.0 * SUM(good)
        / SUM(asked), 2) AS good
FROM live
GROUP BY version
ORDER BY version;
```

```output
version | asked | good
--------+-------+-----
new     | 100   | 0.75
old     | 100   | 0.5
```

```widget cell id=same-mixture
lang: sql
title: Look at the groups
task: The new version seems far better on real guests. Show one row for each version and kind, in that order, with its share of good answers. Two places.
code:
  SELECT version,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version
  ORDER BY version;
key:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
accept:
  SELECT version, kind,
    ROUND(good * 1.0 / asked, 2)
  FROM live
  ORDER BY version, kind;
needs: These numbers were typed by hand. Let SQL work them out from `live`.
  FROM live
reject:
  SELECT * FROM (VALUES
    ('new', 'plain', 0.85),
    ('new', 'tricky', 0.35),
    ('old', 'plain', 0.9),
    ('old', 'tricky', 0.4));
reply: These numbers were typed by hand. Let SQL work them out from `live`.
reject:
  SELECT version, kind,
    ROUND(SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reply: A whole number by a whole number gives a whole number, so all is 0. Write `1.0 *` in front.
reject:
  SELECT kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY kind
  ORDER BY kind;
reply: Now the versions are mixed together. Group by both.
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / 100, 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reply: Each group was asked another number of questions. Divide by its own `SUM(asked)`.
expect:
  new | plain | 0.85
  new | tricky | 0.35
  old | plain | 0.9
  old | tricky | 0.4
coach: ^(?![\s\S]*1\.0)(?![\s\S]*CAST) => A whole number by a whole number gives a whole number, so all is 0. Write `1.0 *` in front.
coach: /\s*100 => Each group was asked another number of questions. Divide by its own `SUM(asked)`.
coach: GROUP BY\s+kind\s => Now the versions are mixed together. Group by both.
coach: GROUP BY\s+version\s*(ORDER|;) => That is the total again. Group by `version, kind`, and show the kind.
miss: Four rows: version, kind, share. Compare plain with plain, and tricky with tricky.
hint: `GROUP BY version, kind` makes a group of each pair.
```

```widget scene id=who-got-which-guests
title: Who got which guests
step: The new version answered in the morning, when school classes ask plain things. The old one had the evenings.
  tile new "80 plain, 20 tricky"
  tile old "20 plain, 80 tricky"
step: So the totals compare mornings with evenings, not one version with another.
  tile new "75 of 100"
  tile old "50 of 100"
step: Let a coin decide for each guest who answers. Then both versions meet the same mixture.
  tile coin "new or old" new
  tile new "50 plain, 50 tricky"
  tile old "50 plain, 50 tricky"
```

# compare.workshop Squire, second try (290)

```python body id=thirteen-to-nineteen
import csv
with open('squire.csv') as f:
    rows = list(csv.DictReader(f))
for who in ('yusra', 'second'):
    n = 0
    for r in rows:
        n += r[who] == 'pass'
    print(who, n, 'of', len(rows))
```

```output
yusra 13 of 24
second 19 of 24
```

```widget cell id=ws5-which-letters
lang: python
title: Which letters changed?
task: Squire got a new prompt, and Yusra judged again (`second`). Print two lines: the ids of the letters that became good, then those that became bad.
code:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['second'] == 'pass':
          better.append(r['id'])
  print(*better)
  print(*worse)
key:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['yusra'] != r['second']:
          if r['second'] == 'pass':
              better.append(r['id'])
          else:
              worse.append(r['id'])
  print(*better)
  print(*worse)
accept:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      pair = r['yusra'], r['second']
      if pair == ('fail', 'pass'):
          better.append(r['id'])
      if pair == ('pass', 'fail'):
          worse.append(r['id'])
  print(*better)
  print(*worse)
needs: Those ids were typed by hand. Let the program compare the two columns.
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
reject:
  print('L01 L05 L10 L11 L14 L15 L17 L20')
  print('L09 L13')
reply: Those ids were typed by hand. Let the program compare the two columns.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['second'] == 'pass':
          better.append(r['id'])
      else:
          worse.append(r['id'])
  print(*better)
  print(*worse)
reply: Each letter lands in a list now, also those that did not change. First ask whether the two marks differ.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['yusra'] != r['second']:
          if r['yusra'] == 'pass':
              better.append(r['id'])
          else:
              worse.append(r['id'])
  print(*better)
  print(*worse)
reply: The lists have changed places. `second` is the new mark: if that is a pass, the letter got better.
expect:
  L01 L05 L10 L11 L14 L15 L17 L20
  L09 L13
coach: if r\['yusra'\] == 'pass':\s*\n\s*better => The lists have changed places. `second` is the new mark: if that is a pass, the letter got better.
coach: ^(?![\s\S]*yusra) => Each letter lands in a list now, also those that did not change. First ask whether the two marks differ.
miss: Two lines of ids: eight letters got better, and two worse.
hint: A letter that got better: `yusra` is `fail`, and `second` is `pass`.
```

```widget cell id=ws5-how-many-letters
lang: python
title: How many letters would do?
task: 8 better and 2 worse could be luck. How many letters must the test have before the same mixture gives a `p` below 0.05? Grow the test by the factors 2 and 3, and print the letters, and `p` with three places.
code:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            luck(8, 2))
key:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            luck(8 * times,
                 2 * times))
accept:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            luck(times * 8, times * 2))
needs: Those numbers were typed by hand. Let `luck` work them out.
  for times in (1, 2, 3):
reject:
  print('24 0.109')
  print('48 0.012')
  print('72 0.001')
reply: Those numbers were typed by hand. Let `luck` work them out.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            luck(8 * times,
                 2))
reply: More letters bring more of both kinds. The letters that got worse grow by the same factor.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            round(luck(8, 2) / times, 3))
reply: You cannot divide or multiply a finished chance. Work it out anew, with more letters on both sides.
expect:
  24 0.109
  48 0.012
  72 0.001
coach: luck\(8,\s*2\)\s*[/*] => You cannot divide or multiply a finished chance. Work it out anew, with more letters on both sides.
coach: luck\(8,\s*2\) => `p` is the same each time, since `luck` always gets 8 and 2. Let both numbers grow.
coach: 8\s*\*\s*times,\s*2\) => More letters bring more of both kinds. The letters that got worse grow by the same factor.
miss: Three lines: 24, 48 and 72 letters, each with its `p`.
hint: Twice as many letters: 16 better and 4 worse.
```
