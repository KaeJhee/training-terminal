# mix.two Two lists, one list (350)

```python body id=what-a-place-is-worth
for n in (1, 2, 3, 10):
    p = 1 / (60 + n)
    print(n, round(p, 4))
both = 1 / 62 + 1 / 63
print('both:', round(both, 4))
```

```output
1 0.0164
2 0.0161
3 0.0159
10 0.0143
both: 0.032
```

```widget cell id=mix-two-lists
lang: python
title: Mix two lists
task: Finish `mix`: a piece at place `n` of a list gets `1 / (60 + n)`; here `n` holds the 60 already. A piece that stands in both lists gets both. A Counter begins at 0 for each new piece. The best sum comes first; the last line is ready.
code:
  from collections import Counter

  words = ['P17', 'P15', 'P36']
  near = ['P28', 'P17', 'P25']

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] = n
      return sorted(points, key=
          lambda i: (-points[i], i))

  print(*mix(words, near))
  print(*mix(near, words))
key:
  from collections import Counter

  words = ['P17', 'P15', 'P36']
  near = ['P28', 'P17', 'P25']

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] += 1 / n
      return sorted(points, key=
          lambda i: (-points[i], i))

  print(*mix(words, near))
  print(*mix(near, words))
accept:
  from collections import Counter

  words = ['P17', 'P15', 'P36']
  near = ['P28', 'P17', 'P25']

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] = points[i] + 1 / n
      return sorted(points, key=
          lambda i: (-points[i], i))

  print(*mix(words, near))
  print(*mix(near, words))
reject:
  from collections import Counter

  words = ['P17', 'P15', 'P36']
  near = ['P28', 'P17', 'P25']

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] = n
      return sorted(points, key=
          lambda i: (-points[i], i))

  print(*mix(words, near))
  print(*mix(near, words))
reply: That is the place itself, and it is better if it is small. Give `1 / n` points.
reject:
  from collections import Counter

  words = ['P17', 'P15', 'P36']
  near = ['P28', 'P17', 'P25']

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] = 1 / n
      return sorted(points, key=
          lambda i: (-points[i], i))

  print(*mix(words, near))
  print(*mix(near, words))
reply: The second list writes over the first one. Add to what is there, with `+=`.
reject:
  from collections import Counter

  words = ['P17', 'P15', 'P36']
  near = ['P28', 'P17', 'P25']

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] += n
      return sorted(points, key=
          lambda i: (-points[i], i))

  print(*mix(words, near))
  print(*mix(near, words))
reply: A larger sum should mean a better piece. Divide: `1 / n`.
reject:
  from collections import Counter

  words = ['P17', 'P15', 'P36']
  near = ['P28', 'P17', 'P25']

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] += 1
      return sorted(points, key=
          lambda i: (-points[i], i))

  print(*mix(words, near))
  print(*mix(near, words))
reply: Every place is worth the same now. A first place must be worth more than a third.
reject:
  from collections import Counter

  words = ['P17', 'P15', 'P36']
  near = ['P28', 'P17', 'P25']

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] += 1 / n
      return sorted(points, key=
          lambda i: (points[i], i))

  print(*mix(words, near))
  print(*mix(near, words))
reply: The piece with the fewest points stands first now. The minus was right.
expect:
  P17 P28 P15 P25 P36
  P17 P28 P15 P25 P36
coach: points\[i\] = n\s*\n => That is the place itself, and it is better if it is small. Give `1 / n` points.
coach: lambda i: \(points => The piece with the fewest points stands first now. The minus was right.
coach: points\[i\] = 1\s*/ => The second list writes over the first one. Add to what is there, with `+=`.
coach: \+= 1\s*\n => Every place is worth the same now. A first place must be worth more than a third.
coach: ^(?![\s\S]*1\s*/) => A larger sum should mean a better piece. Divide: `1 / n`.
miss: Two lines. P17 is first in both, for it stands in both lists.
hint: One sign and one fraction: `+=`, and 1 divided by `n`.
```

# mix.pays Does the mix pay? (310)

```python body id=four-numbers
import csv
from collections import Counter

def load(name):
    with open(name) as f:
        return list(
            csv.DictReader(f))

ranks = {r['id']: r for r
         in load('ranks.csv')}

def mix(*lists):
    points = Counter()
    for ids in lists:
        for i in ids:
            n = 61 + ids.index(i)
            points[i] += 1 / n
    return sorted(points, key=
        lambda i: (-points[i], i))

for q in ('Q32', 'Q12'):
    r = ranks[q]
    a = r['words'].split()
    b = r['meaning'].split()
    print(q, a[:2], b[:2])
    print('  ', mix(a, b)[:2])
```

```output
Q32 ['P48', 'P47'] ['P23', 'P22']
   ['P48', 'P47']
Q12 ['P11', 'P35'] ['P32', 'P02']
   ['P35', 'P11']
```

```widget cell id=three-searches
lang: python
title: Three searches, one table
task: Finish the loop: `mixed` gets the mix of the two lists for each question. The table shows words, meaning and the mix, with the hits at 1, 3 and 5 out of 36.
code:
  import csv
  from collections import Counter

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] += 1 / n
      return sorted(points, key=
          lambda i: (-points[i], i))

  def hits(lists, k):
      n = 0
      for q in asks:
          top = lists[q['id']][:k]
          right = q['right'].split()
          if set(top) & set(right):
              n += 1
      return n

  words = {}
  near = {}
  mixed = {}
  for i, r in ranks.items():
      words[i] = r['words'].split()
      near[i] = r['meaning'].split()
      mixed[i] = near[i]

  for lists in (words, near, mixed):
      print(hits(lists, 1),
            hits(lists, 3),
            hits(lists, 5))
key:
  import csv
  from collections import Counter

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] += 1 / n
      return sorted(points, key=
          lambda i: (-points[i], i))

  def hits(lists, k):
      n = 0
      for q in asks:
          top = lists[q['id']][:k]
          right = q['right'].split()
          if set(top) & set(right):
              n += 1
      return n

  words = {}
  near = {}
  mixed = {}
  for i, r in ranks.items():
      words[i] = r['words'].split()
      near[i] = r['meaning'].split()
      mixed[i] = mix(words[i], near[i])

  for lists in (words, near, mixed):
      print(hits(lists, 1),
            hits(lists, 3),
            hits(lists, 5))
accept:
  import csv
  from collections import Counter

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] += 1 / n
      return sorted(points, key=
          lambda i: (-points[i], i))

  def hits(lists, k):
      n = 0
      for q in asks:
          top = lists[q['id']][:k]
          right = q['right'].split()
          if set(top) & set(right):
              n += 1
      return n

  words = {}
  near = {}
  mixed = {}
  for i, r in ranks.items():
      words[i] = r['words'].split()
      near[i] = r['meaning'].split()
      mixed[i] = mix(near[i], words[i])

  for lists in (words, near, mixed):
      print(hits(lists, 1),
            hits(lists, 3),
            hits(lists, 5))
reject:
  import csv
  from collections import Counter

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] += 1 / n
      return sorted(points, key=
          lambda i: (-points[i], i))

  def hits(lists, k):
      n = 0
      for q in asks:
          top = lists[q['id']][:k]
          right = q['right'].split()
          if set(top) & set(right):
              n += 1
      return n

  words = {}
  near = {}
  mixed = {}
  for i, r in ranks.items():
      words[i] = r['words'].split()
      near[i] = r['meaning'].split()
      mixed[i] = near[i]

  for lists in (words, near, mixed):
      print(hits(lists, 1),
            hits(lists, 3),
            hits(lists, 5))
reply: The mix is still a copy of the second list. Call `mix` with both.
reject:
  import csv
  from collections import Counter

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] += 1 / n
      return sorted(points, key=
          lambda i: (-points[i], i))

  def hits(lists, k):
      n = 0
      for q in asks:
          top = lists[q['id']][:k]
          right = q['right'].split()
          if set(top) & set(right):
              n += 1
      return n

  words = {}
  near = {}
  mixed = {}
  for i, r in ranks.items():
      words[i] = r['words'].split()
      near[i] = r['meaning'].split()
      mixed[i] = words[i] + near[i]

  for lists in (words, near, mixed):
      print(hits(lists, 1),
            hits(lists, 3),
            hits(lists, 5))
reply: That puts one list behind the other, so the second one never gets to the top. Call `mix`.
reject:
  import csv
  from collections import Counter

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] += 1 / n
      return sorted(points, key=
          lambda i: (-points[i], i))

  def hits(lists, k):
      n = 0
      for q in asks:
          top = lists[q['id']][:k]
          right = q['right'].split()
          if set(top) & set(right):
              n += 1
      return n

  words = {}
  near = {}
  mixed = {}
  for i, r in ranks.items():
      words[i] = r['words'].split()
      near[i] = r['meaning'].split()
      mixed[i] = mix(near[i])

  for lists in (words, near, mixed):
      print(hits(lists, 1),
            hits(lists, 3),
            hits(lists, 5))
reply: One list alone comes back as it was. Give both to `mix`.
reject:
  import csv
  from collections import Counter

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] += 1 / n
      return sorted(points, key=
          lambda i: (-points[i], i))

  def hits(lists, k):
      n = 0
      for q in asks:
          top = lists[q['id']][:k]
          right = q['right'].split()
          if set(top) & set(right):
              n += 1
      return n

  words = {}
  near = {}
  mixed = {}
  for i, r in ranks.items():
      words[i] = r['words'].split()
      near[i] = r['meaning'].split()
      mixed[i] = mix([words[i], near[i]])

  for lists in (words, near, mixed):
      print(hits(lists, 1),
            hits(lists, 3),
            hits(lists, 5))
reply: `mix` wants two lists, not one list that holds two. Leave the outer `[ ]` away.
reject:
  import csv
  from collections import Counter

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] += 1 / n
      return sorted(points, key=
          lambda i: (-points[i], i))

  def hits(lists, k):
      n = 0
      for q in asks:
          top = lists[q['id']][:k]
          right = q['right'].split()
          if set(top) & set(right):
              n += 1
      return n

  words = {}
  near = {}
  mixed = {}
  for i, r in ranks.items():
      words[i] = r['words'].split()
      near[i] = r['meaning'].split()
      mixed[i] = mix(words, near)

  for lists in (words, near, mixed):
      print(hits(lists, 1),
            hits(lists, 3),
            hits(lists, 5))
reply: `words` and `near` hold the lists of all questions. Take those of question `i`: `words[i]`.
expect:
  20 23 23
  20 31 35
  22 32 34
coach: mix\(words, near\) => `words` and `near` hold the lists of all questions. Take those of question `i`: `words[i]`.
coach: mix\(\[ => `mix` wants two lists, not one list that holds two. Leave the outer `[ ]` away.
coach: words\[i\]\s*\+\s*near\[i\]|near\[i\]\s*\+\s*words\[i\] => That puts one list behind the other, so the second one never gets to the top. Call `mix`.
coach: mix\((near|words)\[i\]\) => One list alone comes back as it was. Give both to `mix`.
coach: mixed\[i\] = near\[i\] => The mix is still a copy of the second list. Call `mix` with both.
miss: Three lines with three numbers. The mix is best at 1 and at 3; at 5 it is meaning.
hint: `mix` stands above: give it `words[i]` and `near[i]`.
```

# mix.today Only what counts today (320)

```python body id=yesterdays-rule
import csv
from math import hypot, sumprod

def load(name):
    with open(name) as f:
        return list(
            csv.DictReader(f))

vec = {}
for r in load('vectors.csv'):
    vec[r['id']] = list(map(
        int, r['vector'].split()))

def cosine(a, b):
    long = hypot(*a) * hypot(*b)
    return sumprod(a, b) / long

docs = {d['id']: d for d
        in load('docs.csv')}
pieces = load('pieces.csv')

def near(q, some):
    return sorted(
        [p['id'] for p in some],
        key=lambda i:
        -cosine(vec[q], vec[i]))

top = near('Q01', pieces)[:3]
for p in pieces:
    if p['id'] in top:
        d = docs[p['doc']]
        print(p['id'], d['until'],
              p['text'][:16])
```

```output
P08 2026-03-01 A day ticket cos
P09  A day ticket cos
P10  A season ticket 
```

```widget cell id=filter-first
lang: python
title: Filter first, then rank
task: Finish `allowed`: may this piece be used today, and by this asker? Its paper has begun, it is not over (`until` is empty, or later than today), and its readers are `all` or the asker's own group. Then the three searches look at allowed pieces only. The last three lines test the borders with papers that we made up.
code:
  import csv
  from math import hypot, sumprod

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  docs = {d['id']: d for d
          in load('docs.csv')}
  pieces = load('pieces.csv')
  today = '2026-04-12'

  def near(q, some):
      return sorted(
          [p['id'] for p in some],
          key=lambda i:
          -cosine(vec[q], vec[i]))

  def allowed(p, asker):
      d = docs[p['doc']]
      return True

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
          '2026-04-12 2026-04-30',
          '2026-04-13 2026-04-30',
          '2026-01-01 2026-04-12'):
      start, until = days.split()
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': 'all'}
      print(days, allowed(
          {'doc': 'x'}, 'guest'))
key:
  import csv
  from math import hypot, sumprod

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  docs = {d['id']: d for d
          in load('docs.csv')}
  pieces = load('pieces.csv')
  today = '2026-04-12'

  def near(q, some):
      return sorted(
          [p['id'] for p in some],
          key=lambda i:
          -cosine(vec[q], vec[i]))

  def allowed(p, asker):
      d = docs[p['doc']]
      return (d['start'] <= today
              and (not d['until']
                   or today < d['until'])
              and d['readers']
              in ('all', asker))

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
          '2026-04-12 2026-04-30',
          '2026-04-13 2026-04-30',
          '2026-01-01 2026-04-12'):
      start, until = days.split()
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': 'all'}
      print(days, allowed(
          {'doc': 'x'}, 'guest'))
accept:
  import csv
  from math import hypot, sumprod

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  docs = {d['id']: d for d
          in load('docs.csv')}
  pieces = load('pieces.csv')
  today = '2026-04-12'

  def near(q, some):
      return sorted(
          [p['id'] for p in some],
          key=lambda i:
          -cosine(vec[q], vec[i]))

  def allowed(p, asker):
      d = docs[p['doc']]
      if d['start'] > today or (d['until'] and d['until'] <= today):
          return False
      return d['readers'] == 'all' or d['readers'] == asker

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
          '2026-04-12 2026-04-30',
          '2026-04-13 2026-04-30',
          '2026-01-01 2026-04-12'):
      start, until = days.split()
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': 'all'}
      print(days, allowed(
          {'doc': 'x'}, 'guest'))
reject:
  import csv
  from math import hypot, sumprod

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  docs = {d['id']: d for d
          in load('docs.csv')}
  pieces = load('pieces.csv')
  today = '2026-04-12'

  def near(q, some):
      return sorted(
          [p['id'] for p in some],
          key=lambda i:
          -cosine(vec[q], vec[i]))

  def allowed(p, asker):
      d = docs[p['doc']]
      return True

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
          '2026-04-12 2026-04-30',
          '2026-04-13 2026-04-30',
          '2026-01-01 2026-04-12'):
      start, until = days.split()
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': 'all'}
      print(days, allowed(
          {'doc': 'x'}, 'guest'))
reply: All 49 pieces are allowed now. Look at `start`, `until` and `readers` of the paper `d`.
reject:
  import csv
  from math import hypot, sumprod

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  docs = {d['id']: d for d
          in load('docs.csv')}
  pieces = load('pieces.csv')
  today = '2026-04-12'

  def near(q, some):
      return sorted(
          [p['id'] for p in some],
          key=lambda i:
          -cosine(vec[q], vec[i]))

  def allowed(p, asker):
      d = docs[p['doc']]
      return ((not d['until']
                   or today < d['until'])
              and d['readers']
              in ('all', asker))

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
          '2026-04-12 2026-04-30',
          '2026-04-13 2026-04-30',
          '2026-01-01 2026-04-12'):
      start, until = days.split()
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': 'all'}
      print(days, allowed(
          {'doc': 'x'}, 'guest'))
reply: A paper may be written before it counts. Look at its first day, `start`, too.
reject:
  import csv
  from math import hypot, sumprod

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  docs = {d['id']: d for d
          in load('docs.csv')}
  pieces = load('pieces.csv')
  today = '2026-04-12'

  def near(q, some):
      return sorted(
          [p['id'] for p in some],
          key=lambda i:
          -cosine(vec[q], vec[i]))

  def allowed(p, asker):
      d = docs[p['doc']]
      return (d['start'] <= today
              and (not d['until']
                   or today < d['until']))

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
          '2026-04-12 2026-04-30',
          '2026-04-13 2026-04-30',
          '2026-01-01 2026-04-12'):
      start, until = days.split()
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': 'all'}
      print(days, allowed(
          {'doc': 'x'}, 'guest'))
reply: A guest may read papers for the staff now. Look at `readers`.
reject:
  import csv
  from math import hypot, sumprod

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  docs = {d['id']: d for d
          in load('docs.csv')}
  pieces = load('pieces.csv')
  today = '2026-04-12'

  def near(q, some):
      return sorted(
          [p['id'] for p in some],
          key=lambda i:
          -cosine(vec[q], vec[i]))

  def allowed(p, asker):
      d = docs[p['doc']]
      return (d['start'] <= today
              and d['readers']
              in ('all', asker))

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
          '2026-04-12 2026-04-30',
          '2026-04-13 2026-04-30',
          '2026-01-01 2026-04-12'):
      start, until = days.split()
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': 'all'}
      print(days, allowed(
          {'doc': 'x'}, 'guest'))
reply: The papers of 2024 are still in. Look at `until`.
reject:
  import csv
  from math import hypot, sumprod

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  docs = {d['id']: d for d
          in load('docs.csv')}
  pieces = load('pieces.csv')
  today = '2026-04-12'

  def near(q, some):
      return sorted(
          [p['id'] for p in some],
          key=lambda i:
          -cosine(vec[q], vec[i]))

  def allowed(p, asker):
      d = docs[p['doc']]
      return (d['start'] <= today
              and (today < d['until'])
              and d['readers']
              in ('all', asker))

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
          '2026-04-12 2026-04-30',
          '2026-04-13 2026-04-30',
          '2026-01-01 2026-04-12'):
      start, until = days.split()
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': 'all'}
      print(days, allowed(
          {'doc': 'x'}, 'guest'))
reply: A paper that counts today has an empty `until`, and no day is smaller than an empty text. Add `not d['until'] or`.
reject:
  import csv
  from math import hypot, sumprod

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  docs = {d['id']: d for d
          in load('docs.csv')}
  pieces = load('pieces.csv')
  today = '2026-04-12'

  def near(q, some):
      return sorted(
          [p['id'] for p in some],
          key=lambda i:
          -cosine(vec[q], vec[i]))

  def allowed(p, asker):
      d = docs[p['doc']]
      return (d['start'] <= today
              and (not d['until']
                   or today < d['until'])
              and d['readers']
              == asker)

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
          '2026-04-12 2026-04-30',
          '2026-04-13 2026-04-30',
          '2026-01-01 2026-04-12'):
      start, until = days.split()
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': 'all'}
      print(days, allowed(
          {'doc': 'x'}, 'guest'))
reply: A paper for `all` is for this asker, too. Ask whether the readers are `in ('all', asker)`.
reject:
  import csv
  from math import hypot, sumprod

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  docs = {d['id']: d for d
          in load('docs.csv')}
  pieces = load('pieces.csv')
  today = '2026-04-12'

  def near(q, some):
      return sorted(
          [p['id'] for p in some],
          key=lambda i:
          -cosine(vec[q], vec[i]))

  def allowed(p, asker):
      d = docs[p['doc']]
      return (d['start'] <= today
              and (not d['until']
                   or today < d['until'])
              and d['readers']
              == 'all')

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
          '2026-04-12 2026-04-30',
          '2026-04-13 2026-04-30',
          '2026-01-01 2026-04-12'):
      start, until = days.split()
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': 'all'}
      print(days, allowed(
          {'doc': 'x'}, 'guest'))
reply: Now the staff cannot read their own papers. Question Q25 needs one: allow `asker`, too.
reject:
  import csv
  from math import hypot, sumprod

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  docs = {d['id']: d for d
          in load('docs.csv')}
  pieces = load('pieces.csv')
  today = '2026-04-12'

  def near(q, some):
      return sorted(
          [p['id'] for p in some],
          key=lambda i:
          -cosine(vec[q], vec[i]))

  def allowed(p, asker):
      d = docs[p['doc']]
      return (d['start'] < today
              and (not d['until']
                   or today < d['until'])
              and d['readers']
              in ('all', asker))

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
          '2026-04-12 2026-04-30',
          '2026-04-13 2026-04-30',
          '2026-01-01 2026-04-12'):
      start, until = days.split()
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': 'all'}
      print(days, allowed(
          {'doc': 'x'}, 'guest'))
reply: A paper counts on its first day already. Use `<=`.
reject:
  import csv
  from math import hypot, sumprod

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  docs = {d['id']: d for d
          in load('docs.csv')}
  pieces = load('pieces.csv')
  today = '2026-04-12'

  def near(q, some):
      return sorted(
          [p['id'] for p in some],
          key=lambda i:
          -cosine(vec[q], vec[i]))

  def allowed(p, asker):
      d = docs[p['doc']]
      return (d['start'] <= today
              and (not d['until']
                   or today <= d['until'])
              and d['readers']
              in ('all', asker))

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
          '2026-04-12 2026-04-30',
          '2026-04-13 2026-04-30',
          '2026-01-01 2026-04-12'):
      start, until = days.split()
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': 'all'}
      print(days, allowed(
          {'doc': 'x'}, 'guest'))
reply: The day `until` is the first one without the paper. Use `<`.
expect:
  Q01 41 P09 P10 P12
  Q10 41 P13 P04 P36
  Q25 46 P39 P25 P24
  2026-04-12 2026-04-30 True
  2026-04-13 2026-04-30 False
  2026-01-01 2026-04-12 False
coach: today\s*<=\s*d\['until|until'\]\s*>=\s*today|until'\]\s*<\s*today => The day `until` is the first one without the paper. Use `<`.
coach: return True\s*\n => All 49 pieces are allowed now. Look at `start`, `until` and `readers` of the paper `d`.
coach: readers'\]\s*==\s*asker => A paper for `all` is for this asker, too. Ask whether the readers are `in ('all', asker)`.
coach: readers'\]\s*==\s*'all' => Now the staff cannot read their own papers. Question Q25 needs one: allow `asker`, too.
coach: ^(?![\s\S]*(not d\['until'\]|d\['until'\] ==))[\s\S]*today\s*<\s*d\['until'\] => A paper that counts today has an empty `until`, and no day is smaller than an empty text. Add `not d['until'] or`.
coach: ^(?![\s\S]*(today\s*<\s*d\['until|d\['until'\]\s*>|d\['until'\]\s*!=|\bif d\['until|not d\['until'\]\s*and)) => The papers of 2024 are still in. Look at `until`.
coach: ^(?![\s\S]*d\['readers'\]) => A guest may read papers for the staff now. Look at `readers`.
coach: ^(?![\s\S]*\[['\"]start['\"]\]\s*(<|>|!|=))(?![\s\S]*(<|>)=?\s*d\[['\"]start) => A paper may be written before it counts. Look at its first day, `start`, too.
coach: start'\]\s*<\s*today|today\s*>\s*d\['start|start'\]\s*>=\s*today: => A paper counts on its first day already. Use `<=`.
miss: Six lines. Three hold the question, how many pieces are allowed, and the best three: a guest has 41 pieces, the staff 46. Then True, False and False: a paper counts on its first day, and no longer on the day `until`.
hint: Three questions joined by `and`. The second one needs brackets, for it holds an `or`.
```

# mix.again A second look (330)

```python body id=the-code-is-there
import csv

def load(name):
    with open(name) as f:
        return list(
            csv.DictReader(f))

text = {}
for p in load('pieces.csv'):
    text[p['id']] = p['text']
ranks = {}
for r in load('ranks.csv'):
    ranks[r['id']] = (
        r['meaning'].split())

for i in ranks['Q31'][:4]:
    print(i, 'QG-1182' in text[i],
          text[i][:18])
```

```output
P22 False QG-1187 is the old
P23 False QG-1178 is the old
P47 True Round the pond: QG
P46 False On the south wall:
```

```widget cell id=codes-to-the-top
lang: python
title: Codes to the top
task: Finish `again`: it takes the ten pieces that meaning has found, and puts those that hold a code of the question in front. All others stay behind them, in their old order. The last line asks for a plant that stands in neither of two pieces.
code:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  text = {}
  for p in load('pieces.csv'):
      text[p['id']] = p['text']
  ranks = {}
  for r in load('ranks.csv'):
      ranks[r['id']] = (
          r['meaning'].split())

  def again(question, ids):
      codes = re.findall(
          r'QG-\d+|E\d+', question)
      first = []
      return first + [i for i in ids
          if i not in first]

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          old = ranks[q['id']]
          new = again(q['question'],
                      old)
          print(q['id'], old[0],
                new[0], len(new))
  print(*again('Where is QG-1182?',
               ['P22', 'P23']))
key:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  text = {}
  for p in load('pieces.csv'):
      text[p['id']] = p['text']
  ranks = {}
  for r in load('ranks.csv'):
      ranks[r['id']] = (
          r['meaning'].split())

  def again(question, ids):
      codes = re.findall(
          r'QG-\d+|E\d+', question)
      first = [i for i in ids
               if any(c in text[i]
                      for c in codes)]
      return first + [i for i in ids
          if i not in first]

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          old = ranks[q['id']]
          new = again(q['question'],
                      old)
          print(q['id'], old[0],
                new[0], len(new))
  print(*again('Where is QG-1182?',
               ['P22', 'P23']))
accept:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  text = {}
  for p in load('pieces.csv'):
      text[p['id']] = p['text']
  ranks = {}
  for r in load('ranks.csv'):
      ranks[r['id']] = (
          r['meaning'].split())

  def again(question, ids):
      codes = re.findall(
          r'QG-\d+|E\d+', question)
      first = [i for i in ids
               if any(c in text[i]
                      for c in codes)]
      return sorted(ids, key=lambda i: i not in first)

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          old = ranks[q['id']]
          new = again(q['question'],
                      old)
          print(q['id'], old[0],
                new[0], len(new))
  print(*again('Where is QG-1182?',
               ['P22', 'P23']))
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  text = {}
  for p in load('pieces.csv'):
      text[p['id']] = p['text']
  ranks = {}
  for r in load('ranks.csv'):
      ranks[r['id']] = (
          r['meaning'].split())

  def again(question, ids):
      codes = re.findall(
          r'QG-\d+|E\d+', question)
      first = []
      return first + [i for i in ids
          if i not in first]

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          old = ranks[q['id']]
          new = again(q['question'],
                      old)
          print(q['id'], old[0],
                new[0], len(new))
  print(*again('Where is QG-1182?',
               ['P22', 'P23']))
reply: `first` is empty, so nothing moves. Collect the ids whose text holds one of the `codes`.
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  text = {}
  for p in load('pieces.csv'):
      text[p['id']] = p['text']
  ranks = {}
  for r in load('ranks.csv'):
      ranks[r['id']] = (
          r['meaning'].split())

  def again(question, ids):
      codes = re.findall(
          r'QG-\d+|E\d+', question)
      first = [i for i in ids
               if any(c in text[i]
                      for c in codes)]
      return first

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          old = ranks[q['id']]
          new = again(q['question'],
                      old)
          print(q['id'], old[0],
                new[0], len(new))
  print(*again('Where is QG-1182?',
               ['P22', 'P23']))
reply: Only pieces with the code come back now. A question with no code would get nothing: put the others behind.
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  text = {}
  for p in load('pieces.csv'):
      text[p['id']] = p['text']
  ranks = {}
  for r in load('ranks.csv'):
      ranks[r['id']] = (
          r['meaning'].split())

  def again(question, ids):
      codes = re.findall(
          r'QG-\d+|E\d+', question)
      first = [i for i in ids
               if not any(c in text[i]
                      for c in codes)]
      return first + [i for i in ids
          if i not in first]

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          old = ranks[q['id']]
          new = again(q['question'],
                      old)
          print(q['id'], old[0],
                new[0], len(new))
  print(*again('Where is QG-1182?',
               ['P22', 'P23']))
reply: Turned round: the pieces without the code stand in front now.
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  text = {}
  for p in load('pieces.csv'):
      text[p['id']] = p['text']
  ranks = {}
  for r in load('ranks.csv'):
      ranks[r['id']] = (
          r['meaning'].split())

  def again(question, ids):
      codes = re.findall(
          r'QG-\d+|E\d+', question)
      first = [i for i in ids
               if any(c in i
                      for c in codes)]
      return first + [i for i in ids
          if i not in first]

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          old = ranks[q['id']]
          new = again(q['question'],
                      old)
          print(q['id'], old[0],
                new[0], len(new))
  print(*again('Where is QG-1182?',
               ['P22', 'P23']))
reply: `i` is an id such as `P47`. The code stands in its text, `text[i]`.
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  text = {}
  for p in load('pieces.csv'):
      text[p['id']] = p['text']
  ranks = {}
  for r in load('ranks.csv'):
      ranks[r['id']] = (
          r['meaning'].split())

  def again(question, ids):
      codes = re.findall(
          r'QG-\d+|E\d+', question)
      first = [i for i in text
               if codes[0][:3] in text[i]]
      return first + [i for i in ids
          if i not in first]

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          old = ranks[q['id']]
          new = again(q['question'],
                      old)
          print(q['id'], old[0],
                new[0], len(new))
  print(*again('Where is QG-1182?',
               ['P22', 'P23']))
reply: A part of a code fits many plants. Look for the whole code.
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  text = {}
  for p in load('pieces.csv'):
      text[p['id']] = p['text']
  ranks = {}
  for r in load('ranks.csv'):
      ranks[r['id']] = (
          r['meaning'].split())

  def again(question, ids):
      codes = re.findall(
          r'QG-\d+|E\d+', question)
      first = [i for i in text
               if any(c in text[i]
                      for c in codes)]
      return first + [i for i in ids
          if i not in first]

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          old = ranks[q['id']]
          new = again(q['question'],
                      old)
          print(q['id'], old[0],
                new[0], len(new))
  print(*again('Where is QG-1182?',
               ['P22', 'P23']))
reply: You looked through the whole library. A second look sorts the pieces of `ids`, and brings in no others.
expect:
  Q03 P25 P25 10
  Q04 P22 P22 10
  Q30 P24 P24 10
  Q31 P22 P47 10
  Q32 P23 P48 10
  Q33 P22 P46 10
  Q34 P23 P47 10
  Q35 P22 P46 10
  P22 P23
coach: first = \[\] => `first` is empty, so nothing moves. Collect the ids whose text holds one of the `codes`.
coach: return first\s*\n => Only pieces with the code come back now. A question with no code would get nothing: put the others behind.
coach: if not any => Turned round: the pieces without the code stand in front now.
coach: c in i\b => `i` is an id such as `P47`. The code stands in its text, `text[i]`.
coach: \[:\d\]\s*in => A part of a code fits many plants. Look for the whole code.
coach: for i in text\b => You looked through the whole library. A second look sorts the pieces of `ids`, and brings in no others.
miss: Nine lines: the question, the old first piece, the new one, and still ten pieces. Five of them change. In the last line, P22 and P23 stay as they are.
hint: Keep `i` if `any(c in text[i] for c in codes)`.
```

# mix.luck Better, or lucky? (330)

```python body id=who-moved
from math import comb

def luck(better, worse):
    n = better + worse
    few = min(better, worse)
    side = sum(comb(n, i) for i
               in range(few + 1))
    return min(1, 2 * side / 2**n)

for a, b in ((6, 4), (3, 0),
             (5, 0), (8, 0)):
    p = luck(a, b)
    print(a, 'up', b, 'down:',
          round(p, 3))
```

```output
6 up 4 down: 0.754
3 up 0 down: 0.25
5 up 0 down: 0.062
8 up 0 down: 0.008
```

```widget cell id=real-or-luck
lang: python
title: Real, or luck?
task: The file hits.csv says for each question whether the right piece stood at place 1: `1` or `0`, for three searches. Finish `moved`: how many questions got better from old to new, and how many got worse?
code:
  from math import comb
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def luck(better, worse):
      n = better + worse
      few = min(better, worse)
      side = sum(comb(n, i) for i
                 in range(few + 1))
      return min(1, 2 * side / 2**n)

  old, mix, mended = [], [], []
  for r in load('hits.csv'):
      old.append(r['meaning'])
      mix.append(r['mix'])
      mended.append(r['mended'])

  def moved(old, new):
      up, down = 0, 0
      for a, b in zip(old, new):
          up += b == '1'
      return up, down

  for new in (mix, mended):
      up, down = moved(old, new)
      p = luck(up, down)
      print(up, down, round(p, 3))
key:
  from math import comb
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def luck(better, worse):
      n = better + worse
      few = min(better, worse)
      side = sum(comb(n, i) for i
                 in range(few + 1))
      return min(1, 2 * side / 2**n)

  old, mix, mended = [], [], []
  for r in load('hits.csv'):
      old.append(r['meaning'])
      mix.append(r['mix'])
      mended.append(r['mended'])

  def moved(old, new):
      up, down = 0, 0
      for a, b in zip(old, new):
          up += a < b
          down += a > b
      return up, down

  for new in (mix, mended):
      up, down = moved(old, new)
      p = luck(up, down)
      print(up, down, round(p, 3))
accept:
  from math import comb
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def luck(better, worse):
      n = better + worse
      few = min(better, worse)
      side = sum(comb(n, i) for i
                 in range(few + 1))
      return min(1, 2 * side / 2**n)

  old, mix, mended = [], [], []
  for r in load('hits.csv'):
      old.append(r['meaning'])
      mix.append(r['mix'])
      mended.append(r['mended'])

  def moved(old, new):
      up, down = 0, 0
      for a, b in zip(old, new):
          up += (a, b) == ('0', '1')
          down += (a, b) == ('1', '0')
      return up, down

  for new in (mix, mended):
      up, down = moved(old, new)
      p = luck(up, down)
      print(up, down, round(p, 3))
reject:
  from math import comb
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def luck(better, worse):
      n = better + worse
      few = min(better, worse)
      side = sum(comb(n, i) for i
                 in range(few + 1))
      return min(1, 2 * side / 2**n)

  old, mix, mended = [], [], []
  for r in load('hits.csv'):
      old.append(r['meaning'])
      mix.append(r['mix'])
      mended.append(r['mended'])

  def moved(old, new):
      up, down = 0, 0
      for a, b in zip(old, new):
          up += b == '1'
      return up, down

  for new in (mix, mended):
      up, down = moved(old, new)
      p = luck(up, down)
      print(up, down, round(p, 3))
reply: That counts all hits of the new search, also those the old one had. Compare `a` and `b`.
reject:
  from math import comb
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def luck(better, worse):
      n = better + worse
      few = min(better, worse)
      side = sum(comb(n, i) for i
                 in range(few + 1))
      return min(1, 2 * side / 2**n)

  old, mix, mended = [], [], []
  for r in load('hits.csv'):
      old.append(r['meaning'])
      mix.append(r['mix'])
      mended.append(r['mended'])

  def moved(old, new):
      up, down = 0, 0
      for a, b in zip(old, new):
          up += a > b
          down += a < b
      return up, down

  for new in (mix, mended):
      up, down = moved(old, new)
      p = luck(up, down)
      print(up, down, round(p, 3))
reply: Turned round: better means that the old one is 0 and the new one is 1.
reject:
  from math import comb
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def luck(better, worse):
      n = better + worse
      few = min(better, worse)
      side = sum(comb(n, i) for i
                 in range(few + 1))
      return min(1, 2 * side / 2**n)

  old, mix, mended = [], [], []
  for r in load('hits.csv'):
      old.append(r['meaning'])
      mix.append(r['mix'])
      mended.append(r['mended'])

  def moved(old, new):
      up, down = 0, 0
      for a, b in zip(old, new):
          up += a < b
      return up, down

  for new in (mix, mended):
      up, down = moved(old, new)
      p = luck(up, down)
      print(up, down, round(p, 3))
reply: Nothing is ever worse now. Count the questions that went down, too.
reject:
  from math import comb
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def luck(better, worse):
      n = better + worse
      few = min(better, worse)
      side = sum(comb(n, i) for i
                 in range(few + 1))
      return min(1, 2 * side / 2**n)

  old, mix, mended = [], [], []
  for r in load('hits.csv'):
      old.append(r['meaning'])
      mix.append(r['mix'])
      mended.append(r['mended'])

  def moved(old, new):
      up, down = 0, 0
      for a, b in zip(old, new):
          up += a <= b
          down += a > b
      return up, down

  for new in (mix, mended):
      up, down = moved(old, new)
      p = luck(up, down)
      print(up, down, round(p, 3))
reply: A question that stays as it was tells nothing about the change. Leave it out: use `<` and `>`.
reject:
  from math import comb
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def luck(better, worse):
      n = better + worse
      few = min(better, worse)
      side = sum(comb(n, i) for i
                 in range(few + 1))
      return min(1, 2 * side / 2**n)

  old, mix, mended = [], [], []
  for r in load('hits.csv'):
      old.append(r['meaning'])
      mix.append(r['mix'])
      mended.append(r['mended'])

  def moved(old, new):
      up, down = 0, 0
      for a, b in zip(old, new):
          up += a != b
      return up, down

  for new in (mix, mended):
      up, down = moved(old, new)
      p = luck(up, down)
      print(up, down, round(p, 3))
reply: This counts every change as better. A change can go down, too.
reject:
  from math import comb
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def luck(better, worse):
      n = better + worse
      few = min(better, worse)
      side = sum(comb(n, i) for i
                 in range(few + 1))
      return min(1, 2 * side / 2**n)

  old, mix, mended = [], [], []
  for r in load('hits.csv'):
      old.append(r['meaning'])
      mix.append(r['mix'])
      mended.append(r['mended'])

  def moved(old, new):
      up, down = 0, 0
      for a, b in zip(old, new):
          if a < b:
              up += 1
          else:
              down += 1
      return up, down

  for new in (mix, mended):
      up, down = moved(old, new)
      p = luck(up, down)
      print(up, down, round(p, 3))
reply: `else` also takes the questions that stayed as they were. Count only those that went down: `a > b`.
expect:
  6 4 0.754
  8 0 0.008
coach: else:\s*\n?\s*down => `else` also takes the questions that stayed as they were. Count only those that went down: `a > b`.
coach: up \+= b == '1' => That counts all hits of the new search, also those the old one had. Compare `a` and `b`.
coach: up \+= a != b => This counts every change as better. A change can go down, too.
coach: <=|>= => A question that stays as it was tells nothing about the change. Leave it out: use `<` and `>`.
coach: up \+= (a > b|b < a) => Turned round: better means that the old one is 0 and the new one is 1.
coach: ^(?![\s\S]*down \+=) => Nothing is ever worse now. Count the questions that went down, too.
miss: Two lines: better, worse, and how often luck alone does the same. The mix has 6 and 4, the mended search 8 and 0.
hint: `a < b` is True if the old one missed and the new one hit. True counts as 1.
```

# mix.ask Ask again, in better words (270)

```python body id=and-is-it-free
import csv, re

def load(name):
    with open(name) as f:
        return list(
            csv.DictReader(f))

small = {r['word'] for r in
         load('small_words.csv')}
pieces = load('pieces.csv')

def words(text):
    t = text.lower()
    found = re.findall(r'\w+', t)
    return set(found) - small

def search(question):
    q = words(question)
    def fit(p):
        return len(
            q & words(p['text']))
    best = max(pieces, key=fit)
    return best['head']

for q in ('And is it free?',
          'Is the tour free?'):
    print(search(q))
```

```output
Photos
Tours
```

```widget cell id=rewrite-the-question
lang: python
title: Say it in our words
task: A model could rewrite a question; here a small list does it. Finish `rewrite`: if a word of the list stands in the question, our own word is put behind it. The question itself stays.
code:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}
  pieces = load('pieces.csv')

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return set(found) - small

  def search(question):
      q = words(question)
      def fit(p):
          return len(
              q & words(p['text']))
      best = max(pieces, key=fit)
      return best['head']

  told = {
      'nappy': 'babies',
      'puppy': 'dogs',
      'bloom': 'flower'}

  def rewrite(question):
      out = question
      for old, new in told.items():
          pass
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'Where is bus 12?'):
      new = rewrite(q)
      print(new)
      print('  ', search(new))
key:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}
  pieces = load('pieces.csv')

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return set(found) - small

  def search(question):
      q = words(question)
      def fit(p):
          return len(
              q & words(p['text']))
      best = max(pieces, key=fit)
      return best['head']

  told = {
      'nappy': 'babies',
      'puppy': 'dogs',
      'bloom': 'flower'}

  def rewrite(question):
      out = question
      for old, new in told.items():
          if old in question:
              out += ' ' + new
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'Where is bus 12?'):
      new = rewrite(q)
      print(new)
      print('  ', search(new))
accept:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}
  pieces = load('pieces.csv')

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return set(found) - small

  def search(question):
      q = words(question)
      def fit(p):
          return len(
              q & words(p['text']))
      best = max(pieces, key=fit)
      return best['head']

  told = {
      'nappy': 'babies',
      'puppy': 'dogs',
      'bloom': 'flower'}

  def rewrite(question):
      out = question
      for old, new in told.items():
          if old in question:
              out = f'{out} {new}'
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'Where is bus 12?'):
      new = rewrite(q)
      print(new)
      print('  ', search(new))
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}
  pieces = load('pieces.csv')

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return set(found) - small

  def search(question):
      q = words(question)
      def fit(p):
          return len(
              q & words(p['text']))
      best = max(pieces, key=fit)
      return best['head']

  told = {
      'nappy': 'babies',
      'puppy': 'dogs',
      'bloom': 'flower'}

  def rewrite(question):
      out = question
      for old, new in told.items():
          pass
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'Where is bus 12?'):
      new = rewrite(q)
      print(new)
      print('  ', search(new))
reply: Nothing is added yet. Ask whether `old` stands in the question, and add `new`.
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}
  pieces = load('pieces.csv')

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return set(found) - small

  def search(question):
      q = words(question)
      def fit(p):
          return len(
              q & words(p['text']))
      best = max(pieces, key=fit)
      return best['head']

  told = {
      'nappy': 'babies',
      'puppy': 'dogs',
      'bloom': 'flower'}

  def rewrite(question):
      out = question
      for old, new in told.items():
          out += ' ' + new
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'Where is bus 12?'):
      new = rewrite(q)
      print(new)
      print('  ', search(new))
reply: Every question gets every word now. Add one only if `old in question`.
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}
  pieces = load('pieces.csv')

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return set(found) - small

  def search(question):
      q = words(question)
      def fit(p):
          return len(
              q & words(p['text']))
      best = max(pieces, key=fit)
      return best['head']

  told = {
      'nappy': 'babies',
      'puppy': 'dogs',
      'bloom': 'flower'}

  def rewrite(question):
      out = question
      for old, new in told.items():
          if old in question:
              out = new
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'Where is bus 12?'):
      new = rewrite(q)
      print(new)
      print('  ', search(new))
reply: Now the guest's own question is gone. Put the word behind it: `out += ' ' + new`.
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}
  pieces = load('pieces.csv')

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return set(found) - small

  def search(question):
      q = words(question)
      def fit(p):
          return len(
              q & words(p['text']))
      best = max(pieces, key=fit)
      return best['head']

  told = {
      'nappy': 'babies',
      'puppy': 'dogs',
      'bloom': 'flower'}

  def rewrite(question):
      out = question
      for old, new in told.items():
          if old in question:
              out += new
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'Where is bus 12?'):
      new = rewrite(q)
      print(new)
      print('  ', search(new))
reply: The new word grows onto the last one. Put a space between them.
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}
  pieces = load('pieces.csv')

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return set(found) - small

  def search(question):
      q = words(question)
      def fit(p):
          return len(
              q & words(p['text']))
      best = max(pieces, key=fit)
      return best['head']

  told = {
      'nappy': 'babies',
      'puppy': 'dogs',
      'bloom': 'flower'}

  def rewrite(question):
      out = question
      for old, new in told.items():
          if new in question:
              out += ' ' + new
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'Where is bus 12?'):
      new = rewrite(q)
      print(new)
      print('  ', search(new))
reply: The guest says the old word. Look for `old`, and add `new`.
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}
  pieces = load('pieces.csv')

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return set(found) - small

  def search(question):
      q = words(question)
      def fit(p):
          return len(
              q & words(p['text']))
      best = max(pieces, key=fit)
      return best['head']

  told = {
      'nappy': 'babies',
      'puppy': 'dogs',
      'bloom': 'flower'}

  def rewrite(question):
      out = question
      for old, new in told.items():
          if old in question:
              out = question + new
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'Where is bus 12?'):
      new = rewrite(q)
      print(new)
      print('  ', search(new))
reply: The new word grows onto the last one. Put a space between them.
expect:
  May my puppy come? dogs
     Animals
  And for a nappy? babies
     Toilets
  Where is bus 12?
     Bus and car
coach: \bpass\b => Nothing is added yet. Ask whether `old` stands in the question, and add `new`.
coach: out = new => Now the guest's own question is gone. Put the word behind it: `out += ' ' + new`.
coach: out \+= new|(out|question) \+ new => The new word grows onto the last one. Put a space between them.
coach: if new in => The guest says the old word. Look for `old`, and add `new`.
coach: ^(?![\s\S]*if old in) => Every question gets every word now. Add one only if `old in question`.
miss: Six lines: each new question, and below it the heading that is found. The last question stays as it is.
hint: `if old in question:` and below it `out += ' ' + new`.
```
