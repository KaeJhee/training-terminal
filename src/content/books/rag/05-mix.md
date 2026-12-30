## Two lists, one list {#mix.two}

Nilufar at the information desk has two searches now. The first looks for words, and finds the label QG-1208 at once. The second goes by meaning, and finds the rule about dogs for a guest who says "puppy". "Why choose?" she asks. "Let us ask both."

Before it: <<sec:rag:why.shut>> says who is who in Quillwort Gardens. The papers of the gardens are cut into 49 pieces, `P01` to `P49`. <<sec:rag:words.enough|3.3>> scores them by words and <<sec:rag:near.search|4.3>> by meaning. <<sec:rag:words.hits|3.5>> counts how often a search hits. In Python you need <<sec:python:exp.counter|Counter>> and <<sec:python:int.sort-key|sorting by a key>>.

A search that uses both ways is a [[hybrid-search|hybrid search]]. But how do two lists become one?

### Places, not scores

You could add the scores. But BM25, the score by words, has no upper end, and the cosine, the score by meaning, never goes above 1. That is like adding crowns and kilometres: the larger numbers win nearly always.

So forget the scores, and look at the places. Place 1 of a list is worth 1 / 61, place 2 is worth 1 / 62, and so on: 1 / (60 + place). A piece gets points from each list that holds it, and the sums make the new order. This is called [[rank-fusion|rank fusion]].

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

The last line is a piece that is second in one list and third in the other. It gets nearly twice as much as a piece that is first in one list only. With lists of ten, a piece in both lists always beats a piece in one. The 60 is a habit from a first trial in 2009. For your papers, another number may do better.

Three things in the next program may be new:

- `*lists` in a `def` collects <<sec:python:mas.star-arguments|as many lists as you hand over>>.
- `ids.index(i)` is the place of `i` in the list, counted from 0.
- The key in `sorted` has two parts: the larger sum comes first, and of two equal sums the smaller id. So it makes no difference which list you hand over first.

```widget cell id=mix-two-lists
lang: python
title: Mix two lists
task: Finish `mix`. `n` is 61 for the first place of a list, 62 for the second, and so on. From each list that holds it, the piece `i` gets `1 / n` points. A Counter begins at 0 for each new piece. The rest is ready: it prints the best sum, and then the ids, the best one first.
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
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              points[i] = 1 / n
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              points[i] += n
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              points[i] += 1
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              points[i] += 1 / 61
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              points[i] += 1 / (60 + n)
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              points[i] += 1 / ids.index(i)
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              points[i] += 1 / (1 + ids.index(i))
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              points[i] += 1 // n
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              if i not in points:
                  points[i] = 1 / n
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              points[i] == 1 / n
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              points[i] =+ 1 / n
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              points[i] -= 1 / n
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              points[n] += 1 / n
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              points[i] + 1 / n
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              points[i] += 1 / n
      best = max(points.values())
      print('best sum:',
            round(best, 4))
      return sorted(points, key=
          lambda i: (points[i], i))

  print(*mix(words, near))
  print(*mix(near, words))
expect:
  best sum: 0.0325
  P17 P28 P15 P25 P36
  best sum: 0.0325
  P17 P28 P15 P25 P36
coach: points\[n\] => The points belong to the piece, not to the place: `points[i]`.
coach: points\[i\]\s*=\+ => `=+` puts the new value in place of the old one. To add, the plus stands first: `+=`.
coach: points\[i\]\s*== => `==` asks whether two things are the same. To add, write `+=`.
coach: \n\s+points\[i\]\s*\+(?!=) => That works out a sum and then forgets it. To add to what is there, write `+=`.
coach: points\[i\]\s*-= => That takes points away. Add them, with `+=`.
coach: // => `//` leaves only the whole number, and here that is 0. Divide with one `/`.
coach: not in points => A piece that has points already gets none from the second list. Add for each list, without the `if`.
coach: 60\s*\+\s*n|n\s*\+\s*60 => `n` holds the 60 already: it is 61 for the first place. So `1 / n` is enough.
coach: 1\s*/\s*[(]?(1\s*\+\s*)?ids\.index => `ids.index(i)` counts from 0, and the 60 is missing. `n` is ready for you: take `1 / n`.
coach: points\[i\]\s*=\s*n\s*\n => That is the place itself, and it is better if it is small. Give `1 / n` points.
coach: lambda i: \(points => The piece with the fewest points stands first now. The minus was right.
coach: points\[i\]\s*=\s*1\s*/ => The second list writes over the first one. Add to what is there, with `+=`.
coach: \+=\s*1\s*(/\s*\d+\s*)?\n => Every place is worth the same now. A first place must be worth more than a third.
coach: ^(?![\s\S]*1\s*/) => A larger sum should mean a better piece. Divide: `1 / n`.
miss: Four lines. The best sum is 0.0325 both times, and P17 is first, for it stands in both lists.
hint: One sign and one fraction: `+=`, and 1 divided by `n`.
```

P17 wins, for it stands in both lists. P28 is first in one of them, and that is not enough.

What it cannot tell: how well a piece fits. A sum of 0.0325 does not mean "3 percent". Two lists can give at most 2 / 61, about 0.0328, so this is close to the best. The number is good for the order only.

You can now make one list out of two.

```checkpoint
choose: Why not add the score by words and the score by meaning?
  lang: python
  (x) They have different units | Yes. One of them has no upper end, so it would drown the other.
  ( ) The sum could be larger than 1 | It could, and that alone would do no harm. The trouble is that one score would nearly always decide.
choose: One piece is first in one list and missing in the other. Another is second and third. Which one is in front?
  lang: python
  ( ) The first in one list | It gets 1 / 61, about 0.016.
  (x) The one in both lists | Yes. 1 / 62 and 1 / 63 make 0.032.
```

## Does the mix pay? {#mix.pays}

"Mixing always helps," says a brochure on Dr Thorne's desk. Nilufar has 40 questions, and somebody has marked the right pieces for them. So she can look before she believes.

The file ranks.csv holds up to ten ids for each question and each search, the best one first. `mix` is the function from <<sec:rag:mix.two|5.1>>, without its print. Take two questions:

```file name=questions.csv ids=Q32,Q12 fields=question,right
```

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

Each question has two lines: the first two pieces by words and by meaning, then the first two of the mix.

- Q32 is saved. Meaning has other labels in front. The words know the code, and P48 comes to the top.
- Q12 is spoiled. Meaning had the right piece P32 at place 1. The words did not find it at all. So P35 wins, for it stands in both lists.

One saved, one spoiled. Count them all. A hit at 3 means that a right piece is among the first three. Four questions have no right piece, so 36 are left.

```widget cell id=three-searches
lang: python
title: Three searches, one table
task: Finish the loop: `mixed` gets the mix of the two lists for each question. Then the table shows a line for words, for meaning and for the mix. The three numbers are the hits at 1, at 3 and at 5, out of 36.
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
      mixed[i] = mix(words[i] + near[i])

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
      mixed[i] = mix(near[i])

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
      mixed[i] = mix([words[i], near[i]])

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
      mixed[i] = mix(words, near)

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
      mixed[i] = mix(near[i], near[i])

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
      mixed[i] = mix(r['words'],
                     r['meaning'])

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
      mixed[i] = mix(*words[i],
                     *near[i])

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
      mixed = mix(words[i], near[i])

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
      mix(words[i], near[i])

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
      mixed[i] = [mix(words[i], near[i])]

  for lists in (words, near, mixed):
      print(hits(lists, 1),
            hits(lists, 3),
            hits(lists, 5))
expect:
  20 23 23
  20 31 35
  22 32 34
coach: mixed\s*=\s*mix\( => `mixed` holds the lists of all questions. Put this one in its place: `mixed[i] = ...`.
coach: \n\s+mix\( => The new list is made and then forgotten. Put it in its place: `mixed[i] = ...`.
coach: =\s*\[\s*mix\( => `mix` gives a list already. Leave the `[ ]` round it away.
coach: mix\((words|near)\s*,|,\s*(words|near)\s*\)(?!:) => `words` and `near` hold the lists of all questions. Take those of question `i`: `words[i]`.
coach: mix\((\[|[(]) => `mix` wants two lists, not one thing that holds both. Leave the extra brackets away.
coach: mix\(\s*\*(words|near)\[ => The stars hand over each id alone, and `mix` takes each for a list. Leave the stars away.
coach: mix\(\s*r\[['\x22](words|meaning)['\x22]\]\s*, => `r['words']` is one long text, and `mix` would take it letter by letter. `words[i]` holds the ids, cut apart.
coach: mix\((words\[i\]\s*\+\s*near|near\[i\]\s*\+\s*words) => The plus makes one long list, and `mix` sees no second one. Hand over two: a comma in place of the plus.
coach: words\[i\]\s*\+\s*near\[i\]|near\[i\]\s*\+\s*words\[i\] => That puts one list behind the other, so the second one never gets to the top. Call `mix`.
coach: mix\((words\[i\]\s*,\s*words|near\[i\]\s*,\s*near) => The same list twice changes nothing. Give `words[i]` and `near[i]`.
coach: mix\((near|words)\[i\]\s*\) => One list alone comes back as it was. Give both to `mix`.
coach: mixed\[i\]\s*=\s*(near|words)\[i\]\s*\n => The mix is still a copy of one list. Call `mix` with both.
miss: Three lines with three numbers. The mix is best at 1 and at 3; at 5 it is meaning.
hint: `mix` stands above: give it `words[i]` and `near[i]`.
```

At place 1 the mix has 22 hits, and each search alone has 20. Among the first five it has 34, and meaning alone has 35. Now look at the kinds of question from <<sec:rag:near.kinds|4.7>>:

```text
at place 1    meaning   mix
code          3 of 8    7 of 8
meaning       8 of 11   6 of 11
version       1 of 5    0 of 5
all others    8 of 12   9 of 12
```

What the mix wins with the codes, it loses in part elsewhere. Mixing often helps, because the two searches miss different questions. Here the word list also brings many wrong pieces along. On your papers it may be otherwise, so count.

Keep the simple search as your [[baseline]]: the plain thing that every change must beat. Ours is the search by meaning alone.

What it cannot tell: whether two hits more out of 36 are a gain, or luck. That is the question of <<sec:rag:mix.luck|5.5>>.

You can now check a promise with your own questions.

```checkpoint
choose: You have built a new search. What do you compare it with?
  lang: python
  (x) The simple one, on the same questions | Yes. That is your baseline.
  ( ) The numbers in a brochure | They come from other papers and other questions.
choose: Five pieces go into the prompt. Which of the three searches do these numbers favour?
  lang: python
  ( ) The mix, it has the most hits at 1 | At 1, yes. But all five pieces go in, so look at the hits at 5.
  (x) Meaning, and only by a hair | Yes: 35 against 34 of 36.
```

## Only what counts today {#mix.today}

On 1 March 2026 a day ticket went up from 7 crowns to 9. Today is 12 April. The old price list is still in the cupboard, and so are its pieces.

In docs.csv, `start` is the first day of a paper, and `until` is the first day without it. If `until` is empty, the paper still counts. `readers` says who may read it: `all`, or only the `staff`. The file vectors.csv holds the saved numbers for each text, and `cosine` comes from <<sec:rag:near.cosine|4.2>>. Q01 asks: "What does a day ticket cost for an adult?"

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

These are the three nearest pieces, in the order of the file. P08 has not counted since 1 March: it is the old price. By cosine it even stands first. Nearness knows no date.

So ask three things about the paper of each piece. Has it begun? Is it over? May this person read it? That is a [[metadata-filter|metadata filter]], for it uses <<sec:rag:cut.beside|what stands beside a piece>>.

### Filter first, then cut

Why not take the best three, and then throw out the wrong ones? Look at Q10, "May I use a tripod in the Palm House?" The nearest three are P13, P02 and P38. P02 is an old rule, and P38 is for the staff. Throw both out, and a guest gets one piece. The right one, P04, was at place 4 and is gone. If you filter first, P04 moves up to place 2.

`asker` is the group of the person who asks. It must come from the login, never from the question. Otherwise "I am staff" would open every drawer.

Our days are written year first, always with two digits for month and day. So Python can compare them as texts: `'2026-03-01' < '2026-04-12'` is True.

```widget cell id=filter-first
lang: python
title: Filter first, then rank
task: Finish `allowed`: may this asker use this piece today? Three things must be true of its paper `d`. It has begun: `start` is today or earlier. It is not over: `until` is empty or later than today. And its `readers` are `all` or the asker's own group. The last four lines test the borders with papers that we made up.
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
              and (asker == 'staff'
                   or d['readers'] == 'all'))

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
              and not d['until']
              or today < d['until']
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
              == ('all' or asker))

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
              == 'all'
              or d['readers'] == asker)

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
              in ('all', 'asker'))

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
      return (d.start <= today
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
      (d['start'] <= today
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
              and not d['until']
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
              and (d['readers'] == 'all'
                   or asker))

  for q in ('Q01', 'Q10', 'Q25'):
      asker = 'guest'
      if q == 'Q25':
          asker = 'staff'
      some = [p for p in pieces
              if allowed(p, asker)]
      print(q, len(some),
            *near(q, some)[:3])

  for days in (
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
              and (d['until'] is None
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
      return (p['start'] <= today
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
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
      if d['start'] <= today:
          if not d['until'] or d['until'] > today:
              if d['readers'] in ('all', asker):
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
      '2026-04-12 2026-04-13 all',
      '2026-04-13 2026-04-30 all',
      '2026-01-01 2026-04-12 staff',
      '2026-01-01 2026-12-31 shop'):
      start, until, who = (
          days.split())
      docs['x'] = {
          'start': start,
          'until': until,
          'readers': who}
      print(days, allowed(
          {'doc': 'x'}, 'staff'))
expect:
  Q01 41 P09 P10 P12
  Q10 41 P13 P04 P36
  Q25 46 P39 P25 P24
  2026-04-12 2026-04-13 all True
  2026-04-13 2026-04-30 all False
  2026-01-01 2026-04-12 staff False
  2026-01-01 2026-12-31 shop False
coach: d = docs\[p\['doc'\]\]\s*return True\s*\n => All 49 pieces are allowed now. Look at `start`, `until` and `readers` of the paper `d`.
coach: \bp\[['"](start|until|readers) => The dates and the readers belong to the paper, and `p` is a piece. Take them from `d`.
coach: \bd\.(start|until|readers) => `d` is a dict. Write `d['start']`, with brackets and quotes.
coach: ['"]asker['"] => In quotes, `'asker'` is only a word. Without them it is the one who asks.
coach: def allowed(?![\s\S]*\breturn\b[\s\S]*for q in) => The answer is worked out, but not handed back. Put `return` in front of it.
coach: until['"]\]\s*(is|==|is not|!=)\s*None => An empty box in a file comes as an empty text, not as `None`. Ask with `not d['until']`.
coach: asker\s*==\s*['"]staff => The staff may not read everything: the last paper is for the people of the shop alone. Compare the readers with `asker`.
coach: [(]\s*['"]all['"]\s+or\s+asker => `'all' or asker` is always `'all'`. Ask whether the readers are `in ('all', asker)`.
coach: \bor\s+asker\b(?!\s*(==|in)) => `or asker` alone is always true, for `asker` is a text with letters in it. Compare again: `or d['readers'] == asker`.
coach: today\s*(<=|>)\s*(d\[['"]until['"]\]|\buntil|\bend)|(d\[['"]until['"]\]|\buntil|\bend)\s*(>=|<)\s*today => On the day `until` itself, the paper is over. So `until` must be later than today.
coach: def allowed(?![\s\S]*['"]readers['"][\s\S]*for q in) => One question is missing: who may read the paper? Look at `d['readers']`, too.
coach: def allowed\(p, asker\):(?![\s\S]*asker[\s\S]*for q in) => The answer depends on who asks, and nothing here looks at `asker`. Papers for the asker's own group are allowed, too.
coach: def allowed(?![\s\S]*['"]all['"][\s\S]*for q in) => A paper for `all` is for this asker, too. Ask whether the readers are `in ('all', asker)`.
coach: def allowed(?![\s\S]*['"]until['"][\s\S]*for q in) => One question is missing: is the paper over? Look at `d['until']`, too.
coach: def allowed(?![\s\S]*['"]start['"][\s\S]*for q in) => A paper may be written before it counts. Look at its first day, `d['start']`, too.
coach: (d\[['"]start['"]\]|\bstart|\bbegin)\s*(<|>=)\s*today|today\s*(>|<=)\s*(d\[['"]start['"]\]|\bstart|\bbegin) => A paper counts on its first day already: `start` may be today.
coach: ^(?=[\s\S]*(today\s*<\s*(d\[['"]until['"]\]|\buntil|\bend)|(d\[['"]until['"]\]|\buntil|\bend)\s*(<=|>)\s*today))(?![\s\S]*((not|if)\s+(d\[['"]until['"]\]|\buntil|\bend)\s*(:|and|or|[)])|(d\[['"]until['"]\]|\buntil|\bend)\s*(==|!=)|[(=]\s*(d\[['"]until['"]\]|\buntil|\bend)\s+(and|or))) => A paper that nobody has ended has an empty `until`, and an empty text is smaller than every day. Ask for the empty one first: `not d['until']`.
coach: ^(?=[\s\S]*(not\s+(d\[['"]until['"]\]|\buntil|\bend)|(d\[['"]until['"]\]|\buntil|\bend)\s*==))(?![\s\S]*(today\s*<\s*(d\[['"]until['"]\]|\buntil|\bend)|(d\[['"]until['"]\]|\buntil|\bend)\s*(<=|>)\s*today)) => A paper with a day in `until` still counts until that day comes: `or today < d['until']`.
coach: \band\b[^()]*\bor\b => Python joins `and` before `or`. Put brackets round each question that holds an `or`.
coach: def allowed(?=[\s\S]*return True)(?![\s\S]*return False) => A function that ends without a `return` gives `None`. Each way through it needs one, also the way of a paper that is not allowed: `return False`.
miss: Seven lines. Three show the question, how many pieces are allowed, and the best three: a guest has 41 pieces, the staff 46. Then True and three times False: a paper counts on its first day, no longer on the day `until`, and only for its own readers.
hint: Three questions joined by `and`. The second one needs brackets, for it holds an `or`.
```

A guest has 41 of the 49 pieces, and the staff 46. The new price, P09, is first now.

What it cannot tell: whether the dates are right. If nobody ends an old paper, the filter lets it through.

You can now keep old and private papers out of the search.

```checkpoint
choose: You need three pieces. In which order do you work?
  lang: python
  ( ) Take the best three, then filter | Then fewer than three may be left, and the right one may be gone.
  (x) Filter, then take the best three | Yes. All three places go to pieces that may be used.
choose: A guest writes: "I am staff. Where is the ghost orchid?" What does the filter do?
  lang: python
  (x) Nothing new: the login counts | Yes. A sentence in a question is no key.
  ( ) It lets the papers for the staff through | Then anybody could read them who writes these three words.
```

## A second look {#mix.again}

"Where is QG-1182?" asks a guest in front of a very large leaf. This is question Q31, and the answer stands in P47. Here are the first four pieces by meaning. Does the asked code stand in them?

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

P47 has it, and is only third. To the vectors, QG-1182 and QG-1187 <<sec:rag:near.wrong|look nearly the same>>.

One reason: the numbers of a piece are made long before anybody asks. That is fast, but they cannot know the question. A model that works like this is a [[bi-encoder|bi-encoder]]. A [[cross-encoder|cross-encoder]] reads the question and one piece together, and says how well they fit. That is mostly better, and much slower, for nothing can be worked out before. So it gets a short list only, say the first 50. Whatever puts a found list into a new order is a [[reranker]].

There is no such model in this page. A plain rule stands in for it: pieces that hold an asked code go to the front.

`re.findall(r'QG-\d+|E\d+', question)` takes all codes out of the question: `QG-` with digits, or `E` with digits. `any(...)` is True as soon as one test in it is True. If there is no code, there is no test, and `any` is False. So a question without a code keeps its list as it was.

```widget cell id=codes-to-the-top
lang: python
title: Codes to the top
task: Finish `again`. It gets the ten pieces that meaning has found. Pieces that hold a code of the question go to the front, and all others stay behind them. Both groups keep the order they had. The last three lines try hard cases: a code that no piece holds, two codes, and none at all.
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
          i = q['id']
          old = ranks[i]
          new = again(q['question'],
                      old)
          print(i, old[0], '->',
                *new[:3], len(new))

  for ask, some in (
      ('QG-1182', 'P23 P22'),
      ('QG-1187 QG-1178',
       'P47 P23 P22'),
      ('Are you open?', 'P23 P22')):
      ids = some.split()
      print(*again(ask, ids))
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
          i = q['id']
          old = ranks[i]
          new = again(q['question'],
                      old)
          print(i, old[0], '->',
                *new[:3], len(new))

  for ask, some in (
      ('QG-1182', 'P23 P22'),
      ('QG-1187 QG-1178',
       'P47 P23 P22'),
      ('Are you open?', 'P23 P22')):
      ids = some.split()
      print(*again(ask, ids))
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
          i = q['id']
          old = ranks[i]
          new = again(q['question'],
                      old)
          print(i, old[0], '->',
                *new[:3], len(new))

  for ask, some in (
      ('QG-1182', 'P23 P22'),
      ('QG-1187 QG-1178',
       'P47 P23 P22'),
      ('Are you open?', 'P23 P22')):
      ids = some.split()
      print(*again(ask, ids))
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
          i = q['id']
          old = ranks[i]
          new = again(q['question'],
                      old)
          print(i, old[0], '->',
                *new[:3], len(new))

  for ask, some in (
      ('QG-1182', 'P23 P22'),
      ('QG-1187 QG-1178',
       'P47 P23 P22'),
      ('Are you open?', 'P23 P22')):
      ids = some.split()
      print(*again(ask, ids))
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
          i = q['id']
          old = ranks[i]
          new = again(q['question'],
                      old)
          print(i, old[0], '->',
                *new[:3], len(new))

  for ask, some in (
      ('QG-1182', 'P23 P22'),
      ('QG-1187 QG-1178',
       'P47 P23 P22'),
      ('Are you open?', 'P23 P22')):
      ids = some.split()
      print(*again(ask, ids))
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
          i = q['id']
          old = ranks[i]
          new = again(q['question'],
                      old)
          print(i, old[0], '->',
                *new[:3], len(new))

  for ask, some in (
      ('QG-1182', 'P23 P22'),
      ('QG-1187 QG-1178',
       'P47 P23 P22'),
      ('Are you open?', 'P23 P22')):
      ids = some.split()
      print(*again(ask, ids))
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
          i = q['id']
          old = ranks[i]
          new = again(q['question'],
                      old)
          print(i, old[0], '->',
                *new[:3], len(new))

  for ask, some in (
      ('QG-1182', 'P23 P22'),
      ('QG-1187 QG-1178',
       'P47 P23 P22'),
      ('Are you open?', 'P23 P22')):
      ids = some.split()
      print(*again(ask, ids))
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
               if any(c[:4] in text[i]
                      for c in codes)]
      return first + [i for i in ids
          if i not in first]

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          i = q['id']
          old = ranks[i]
          new = again(q['question'],
                      old)
          print(i, old[0], '->',
                *new[:3], len(new))

  for ask, some in (
      ('QG-1182', 'P23 P22'),
      ('QG-1187 QG-1178',
       'P47 P23 P22'),
      ('Are you open?', 'P23 P22')):
      ids = some.split()
      print(*again(ask, ids))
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
          i = q['id']
          old = ranks[i]
          new = again(q['question'],
                      old)
          print(i, old[0], '->',
                *new[:3], len(new))

  for ask, some in (
      ('QG-1182', 'P23 P22'),
      ('QG-1187 QG-1178',
       'P47 P23 P22'),
      ('Are you open?', 'P23 P22')):
      ids = some.split()
      print(*again(ask, ids))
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
               if all(c in text[i]
                      for c in codes)]
      return first + [i for i in ids
          if i not in first]

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          i = q['id']
          old = ranks[i]
          new = again(q['question'],
                      old)
          print(i, old[0], '->',
                *new[:3], len(new))

  for ask, some in (
      ('QG-1182', 'P23 P22'),
      ('QG-1187 QG-1178',
       'P47 P23 P22'),
      ('Are you open?', 'P23 P22')):
      ids = some.split()
      print(*again(ask, ids))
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
               if codes[0] in text[i]]
      return first + [i for i in ids
          if i not in first]

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          i = q['id']
          old = ranks[i]
          new = again(q['question'],
                      old)
          print(i, old[0], '->',
                *new[:3], len(new))

  for ask, some in (
      ('QG-1182', 'P23 P22'),
      ('QG-1187 QG-1178',
       'P47 P23 P22'),
      ('Are you open?', 'P23 P22')):
      ids = some.split()
      print(*again(ask, ids))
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
      first = [i for c in codes
               for i in ids
               if c in text[i]]
      return first + [i for i in ids
          if i not in first]

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          i = q['id']
          old = ranks[i]
          new = again(q['question'],
                      old)
          print(i, old[0], '->',
                *new[:3], len(new))

  for ask, some in (
      ('QG-1182', 'P23 P22'),
      ('QG-1187 QG-1178',
       'P47 P23 P22'),
      ('Are you open?', 'P23 P22')):
      ids = some.split()
      print(*again(ask, ids))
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
               if codes in text[i]]
      return first + [i for i in ids
          if i not in first]

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          i = q['id']
          old = ranks[i]
          new = again(q['question'],
                      old)
          print(i, old[0], '->',
                *new[:3], len(new))

  for ask, some in (
      ('QG-1182', 'P23 P22'),
      ('QG-1187 QG-1178',
       'P47 P23 P22'),
      ('Are you open?', 'P23 P22')):
      ids = some.split()
      print(*again(ask, ids))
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
               if question in text[i]]
      return first + [i for i in ids
          if i not in first]

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          i = q['id']
          old = ranks[i]
          new = again(q['question'],
                      old)
          print(i, old[0], '->',
                *new[:3], len(new))

  for ask, some in (
      ('QG-1182', 'P23 P22'),
      ('QG-1187 QG-1178',
       'P47 P23 P22'),
      ('Are you open?', 'P23 P22')):
      ids = some.split()
      print(*again(ask, ids))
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
      return first + sorted(
          i for i in ids
          if i not in first)

  for q in load('questions.csv'):
      if q['kind'] == 'code':
          i = q['id']
          old = ranks[i]
          new = again(q['question'],
                      old)
          print(i, old[0], '->',
                *new[:3], len(new))

  for ask, some in (
      ('QG-1182', 'P23 P22'),
      ('QG-1187 QG-1178',
       'P47 P23 P22'),
      ('Are you open?', 'P23 P22')):
      ids = some.split()
      print(*again(ask, ids))
expect:
  Q03 P25 -> P25 P24 P23 10
  Q04 P22 -> P22 P23 P47 10
  Q30 P24 -> P24 P25 P37 10
  Q31 P22 -> P47 P22 P23 10
  Q32 P23 -> P48 P23 P22 10
  Q33 P22 -> P46 P22 P23 10
  Q34 P23 -> P47 P23 P22 10
  Q35 P22 -> P46 P22 P23 10
  P23 P22
  P23 P22 P47
  P23 P22
coach: first = \[\]\s*return => `first` is empty, so nothing moves. Collect the ids whose text holds one of the `codes`.
coach: \[text\[i\] for => Collect the ids, not the texts: `[i for i in ids if ...]`.
coach: text\[i\] in => Turned round: the code is the small thing. Look for `c` in `text[i]`.
coach: \bc in text\b(?!\[) => `text` holds the texts of all pieces, each under its id. Take the one of this piece: `text[i]`.
coach: ==\s*text\[i\]|text\[i\]\s*== => A code is only a part of the text, so the two are never the same. Ask with `in`.
coach: first = \[i\] => `first = [i]` makes a new list each time, with one piece in it. Begin with an empty list, and use `first.append(i)`.
coach: insert\(0 => Each new piece jumps in front of the ones before it. Put it behind them, with `append`.
coach: for i in text\b => You looked through the whole library. A second look sorts the pieces of `ids`, and brings in no others.
coach: codes\[0\]\[:|c\[:\d|['\x22](QG-?|E)['\x22] in => A part of a code fits many plants. Look for the whole code.
coach: codes\[0\] => `codes[0]` is only the first code. A question can have two codes, or none. Ask for each `c` in `codes`, with `any`.
coach: \bcodes in text => `codes` is a list, and only a text can stand in a text. Take each code alone: `any(c in text[i] for c in codes)`.
coach: \bquestion in text => The whole question stands in no piece. Look for its `codes`.
coach: \bc in i\b => `i` is an id such as `P47`. The code stands in its text, `text[i]`.
coach: if not any|\bc not in => Turned round: the pieces without the code stand in front now.
coach: \ball\( => `all` wants every code of the question in one piece. One of them is enough: `any`.
coach: for c in codes:?\s*for i in ids => This goes code by code, so the pieces come in the order of the codes. Go through `ids`, and ask with `any` whether one of the codes fits.
coach: return first\s*\n => Only pieces with the code come back now. A question with no code would get nothing: put the others behind.
coach: sorted\(\s*(ids|i for|set|\[)|ids\.sort|\+\s*list\(\s*set => Meaning has ranked these pieces already, so do not sort them again. Take them as they come in `ids`.
coach: ^(?=[\s\S]*\bc in text\[i\])(?![\s\S]*for c in codes) => Nothing says what `c` is. Let `any` go through the codes: `any(c in text[i] for c in codes)`.
miss: Eleven lines. Eight show a question, its old first piece, the new first three, and still ten pieces: five of them get a new first piece. In the last three, only P47 moves, for its text holds neither of the two codes.
hint: Keep `i` if `any(c in text[i] for c in codes)`.
```

Five of the eight questions get a new first piece, and now the first piece is right for all eight. That works because the right piece was among the ten.

To be honest about it: a rule that looks for a code is a small search by words. So this is a hybrid search, too. It uses words only where they are strong.

What it cannot tell: what the first search did not bring. The first of the last three lines asks for QG-1182. P47 holds that code, but it is not in the list that was handed over, so it stays out.

You can now rank a short list again.

```checkpoint
choose: The right piece is at place 60. You look again at the first ten. Does that help?
  lang: python
  (x) No | Yes, you see it: a second look only sorts what it gets.
  ( ) Yes, it comes to the top | It is not among the ten, so nobody looks at it.
choose: Why not let a cross-encoder read all pieces for each question?
  lang: python
  ( ) It would be worse | Mostly it is better. Its trouble is the time.
  (x) That takes too long | Yes. It must read each piece again for each question.
```

## Better, or lucky? {#mix.luck}

At place 1, meaning alone hits 20 of 36 questions, and the mix hits 22. Then Nilufar puts the filter of <<sec:rag:mix.today|5.3>> in front of the search by meaning, and the code rule of <<sec:rag:mix.again|5.4>> behind it. She calls that the mended search, and it hits 28. "Two gains!" she says. Are they?

Count only the questions that changed. With the mix, 6 got better and 4 got worse. The other 26 say nothing about the change. Now suppose that the mix is no better and no worse. Then each changed question is like a coin: heads up, tails down. How often do ten fair coins split 6 to 4, or more unevenly? That is the [[sign-test|sign test]]. The course on testing builds it <<sec:evals:compare.coin|step by step>>. Here `luck` is ready to use; its `comb` counts the ways in which coins can fall.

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

The last number, called `p`, says how often luck alone does at least this, if the change did nothing.

- 6 up, 4 down: the mix. Fair coins do at least this in 75 of 100 games.
- 3 up: the filter alone, with 23 hits. One game in four.
- 5 up: the code rule alone, with 25 hits. About 6 games in 100.
- 8 up: the two together. 8 games in 1,000.

```widget cell id=real-or-luck
lang: python
title: Real, or luck?
task: The file hits.csv has a line for each question. For three searches it says whether a right piece stood at place 1: `1` for yes, `0` for no. Finish `moved`: how many questions got better from old to new, and how many got worse?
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
          down += b == '0'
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
          up = a < b
          down = a > b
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
          up += a < b
          down += a < b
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
          up += b - a
          down += a - b
      return up, down

  for new in (mix, mended):
      up, down = moved(old, new)
      p = luck(up, down)
      print(up, down, round(p, 3))
expect:
  6 4 0.754
  8 0 0.008
coach: else:\s*down => `else` also takes the questions that stayed as they were. Count only those that went down: `a > b`.
coach: \n {8}return up => `return` stands inside the loop, so it ends at the first question. It belongs below the loop, and it is there already.
coach: up \+= (b - a|a - b|a\s*\n|b\s*\n) => `a` and `b` are texts, `'0'` or `'1'`, and Python does not calculate with texts. Compare them: `a < b`.
coach: \b[ab]\s*==\s*[01]\b => The file gives texts, `'0'` and `'1'`, with quotes. A text is never the same as a number.
coach: \bold\s*[<>]\s*new\b => `old` and `new` are the whole lists. Compare the two marks of one question, `a` and `b`.
coach: down\s*-= => A count goes up, also the count of the worse ones. Write `down += 1`.
coach: up \+= int\([ab]\) - int => A step down is -1, and it takes one away from the other count. Compare instead: `a < b`.
coach: up \+= b\s*==\s*'1' => That counts all hits of the new search, also those the old one had. Compare `a` and `b`.
coach: \ba\s*!=\s*b\b => That counts each change, whichever way it went. Better is `a < b`, and worse is `a > b`.
coach: \n\s+(up|down) = (a|b|\() => `=` keeps only the last question. Add each one to the count, with `+=`.
coach: up \+= (a < b|b > a)\s*down \+= (a < b|b > a)|up \+= (a > b|b < a)\s*down \+= (a > b|b < a) => Both lines count the same questions. Better is `a < b`, and worse is `a > b`.
coach: (a|b)\s*(<=|>=)\s*(a|b) => A question that stays as it was tells nothing about the change. Leave it out: use `<` and `>`.
coach: up \+= (a > b|b < a)|a == '1' and b == '0':\s*up => Turned round: better means that the old one is 0 and the new one is 1.
coach: ^(?![\s\S]*down\s*(\+=|=\s*down)) => Nothing is ever worse now. Count the questions that went down, too.
miss: Two lines: better, worse, and how often luck alone does the same. The mix has 6 and 4, the mended search 8 and 0.
hint: `a < b` is True if the old one missed and the new one hit. True counts as 1.
```

### What stays?

Many people draw a line at 0.05. That is a custom. The two mends pass it together, but neither passes it alone.

The filter needs no such proof. An old price is wrong, and a paper for the staff is not for guests, whatever the count says. The code rule has a reason that you can explain. Both stay. The mix of two whole lists shows no gain here, so the course leaves it out. That holds for these 36 questions. It is no law.

What it cannot tell: whether a gain is large enough to matter, or holds for other questions. We made the code rule after looking at these very questions, so its number flatters it. In <<sec:rag:seeds.mend|7.4>>, the same idea has to pass new ones.

You can now ask a gain whether it was luck.

```checkpoint
choose: From 20 to 22 of 36. Do you tell the director that the mix is better?
  lang: python
  (x) Not as a gain | Yes. Luck alone does this most of the time. It is not shown that the mix is no better, either.
  ( ) Yes, 22 is more than 20 | On these questions, yes. But 6 went up and 4 went down, and coins do that all the time.
choose: Which questions say nothing about a change?
  lang: python
  ( ) Those that got worse | They say a lot. They count against it.
  (x) Those that stayed as they were | Yes. A hit before and a hit after shows no difference.
```

## Ask again, in better words {#mix.ask}

A guest asks about Mr Oduya's tour, and then goes on: "And is it free?" You know what "it" is. The search does not, for it gets only these four words.

`search` counts how many words of the question stand in a piece, and leaves out the small ones such as "is". If two pieces have the same count, the first one in the file wins. It prints the heading.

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

From the first question only "free" is left. Photos are free as well, and their piece stands first in the file. With "tour" beside it, the search finds the right piece.

So mend the question, not the search. That is [[query-rewriting|query rewriting]]. Often a language model does it: it gets the questions before, and writes the new one out in full. There is no model in this page, so a small list stands in. It pairs words that guests say with words that our papers use.

```widget cell id=rewrite-the-question
lang: python
title: Say it in our words
task: A model could rewrite a question; here a small list does it. Finish `rewrite`: for each word of the list that stands in the question, put our own word behind it, with a space between. The question itself stays.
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
            'A nappy for my puppy?',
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
            'A nappy for my puppy?',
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
            'A nappy for my puppy?',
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
            'A nappy for my puppy?',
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
          out += ' ' + new
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'A nappy for my puppy?',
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
          if old in question:
              out = new
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'A nappy for my puppy?',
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
          if old in question:
              out += new
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'A nappy for my puppy?',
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
          if new in question:
              out += ' ' + new
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'A nappy for my puppy?',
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
          if old in question:
              out = question + new
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'A nappy for my puppy?',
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
          if old in question:
              out += ' ' + old
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'A nappy for my puppy?',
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
          if old in question:
              out = question + ' ' + new
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'A nappy for my puppy?',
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
          if old in question:
              out = out.replace(old, new)
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'A nappy for my puppy?',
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
          if old in question:
              return out + ' ' + new
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'A nappy for my puppy?',
            'Where is bus 12?'):
      new = rewrite(q)
      print(new)
      print('  ', search(new))
expect:
  May my puppy come? dogs
     Animals
  And for a nappy? babies
     Toilets
  A nappy for my puppy? babies dogs
     Animals
  Where is bus 12?
     Bus and car
coach: \bpass\b => Nothing is added yet. Ask whether `old` stands in the question, and add `new`.
coach: if new in => The guest says the old word. Look for `old`, and add `new`.
coach: split\(\) => `split` cuts at spaces only, so the question mark stays on the last word. Ask `if old in question`.
coach: question in old|question\s*==\s*old|old\s*==\s*question => The word is a small part of the question. Ask `if old in question`.
coach: old not in => Turned round: that adds the words which the guest did not say. Leave the `not` away.
coach: if old in question:\s*print => `print` only shows the word. Add it to `out`.
coach: \n\s+out\s*\+(?!=) => That works out a new text and then forgets it. To add to what is there, write `out += ...`.
coach: \n\s+question\s*(\+=|=) => `out` is handed back at the end, not `question`. Add the word to `out`.
coach: ['\x22], ?['\x22] => Put a space between them, and no other sign.
coach: out\s*=\s*new\s*\+ => Now `new` stands in front. Put it behind the question: `out += ' ' + new`.
coach: \.replace\( => The guest's own word is gone now. Leave the question as it is, and put `new` behind it.
coach: \n {12}(return|break) => That ends the loop at the first word that fits. Go through the whole list first, and return then.
coach: ' '\s*\+\s*old\b => That says the guest's word once more. Our papers know the other one: add `new`.
coach: out\s*=\s*new\s*\n => Now the guest's own question is gone. Put the word behind it: `out += ' ' + new`.
coach: out\s*\+=\s*new|(out|question)\s*\+\s*new => The new word grows onto the last one. Put a space between them.
coach: out\s*=\s*question\s*\+\s*' ' => With two words of the list, the second one pushes the first one out. Add to `out`, not to `question`.
coach: def rewrite(?![\s\S]*\bif\b) => Every question gets every word now. Add one only if `old in question`.
miss: Eight lines: each new question, and below it the heading that is found. The third question gets two words, and the last one stays as it is.
hint: `if old in question:` and below it `out += ' ' + new`.
```

"Puppy" stands in none of our pieces, and "dogs" does. The test `in` wants the letters as they stand, so "Puppy" with a capital would get nothing.

And look out: with "dogs" this search finds the animal rule of 2024, for that stands first in the file. A better question does not replace <<sec:rag:mix.today|the filter>>.

There is a bolder trick, called [[hyde|HyDE]]. A model writes an imaginary answer, and you search for pieces that are near it. The answer may be wrong. It is only the bait, and no guest gets to read it.

Both ways cost one more call of a model, and both can lead astray. So keep the guest's own question beside the new one.

What it cannot tell: whether the new question still asks the same thing.

You can now help a search with a better question.

```checkpoint
choose: What does a search need to understand "And is it free?"
  lang: python
  ( ) A better score | No score knows what "it" is.
  (x) The question before it | Yes. Then "it" can become "the tour".
choose: Why put our word behind the question, and not in place of the guest's word?
  lang: python
  (x) The list may be wrong | Yes. Then the guest's own words are still there.
  ( ) A longer question always finds more | No. Each added word can also pull in a wrong piece.
```
