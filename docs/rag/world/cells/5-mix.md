# mix.two Two lists, one list (420)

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
reply: `n` is smallest for the best place, and the largest sum comes first. So give `1 / n` points.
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
      best = max(points.values())
      print('best sum:',
            round(best, 4))
      return sorted(points, key=
          lambda i: (-points[i], i))

  print(*mix(words, near))
  print(*mix(near, words))
reply: `n` is smallest for the best place, and the largest sum comes first. So give `1 / n` points.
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
              points[i] += 1 / 61
      best = max(points.values())
      print('best sum:',
            round(best, 4))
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
              points[i] += 1 / (60 + n)
      best = max(points.values())
      print('best sum:',
            round(best, 4))
      return sorted(points, key=
          lambda i: (-points[i], i))

  print(*mix(words, near))
  print(*mix(near, words))
reply: `n` holds the 60 already: it is 61 for the first place. So `1 / n` is enough.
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
reply: `ids.index(i)` counts from 0, and the 60 is missing. `n` is ready for you: take `1 / n`.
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
reply: `ids.index(i)` counts from 0, and the 60 is missing. `n` is ready for you: take `1 / n`.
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
reply: `//` leaves only the whole number, and here that is 0. Divide with one `/`.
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
reply: A piece that has points already gets none from the second list. Add for each list, without the `if`.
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
reply: `==` asks whether two things are the same. To add, write `+=`.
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
reply: `=+` puts the new value in place of the old one. To add, the plus stands first: `+=`.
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
reply: That takes points away. Add them, with `+=`.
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
reply: The points belong to the piece, not to the place: `points[i]`.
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
reply: That works out a sum and then forgets it. To add to what is there, write `+=`.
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
reply: The piece with the fewest points stands first now. The minus was right.
reject:
  from collections import Counter

  words = ['P17', 'P15', 'P36']
  near = ['P28', 'P17', 'P25']

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              pass
      best = max(points.values())
      print('best sum:',
            round(best, 4))
      return sorted(points, key=
          lambda i: (-points[i], i))

  print(*mix(words, near))
  print(*mix(near, words))
reply: No piece gets points yet, so there is no best sum. Add to the points of the piece: `points[i] += ...`.
reject:
  from collections import Counter

  words = ['P17', 'P15', 'P36']
  near = ['P28', 'P17', 'P25']

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] += 60 / n
      best = max(points.values())
      print('best sum:',
            round(best, 4))
      return sorted(points, key=
          lambda i: (-points[i], i))

  print(*mix(words, near))
  print(*mix(near, words))
reply: Dividing by `n` is right. But the number in front of it is 1: `1 / n`.
reject:
  from collections import Counter

  words = ['P17', 'P15', 'P36']
  near = ['P28', 'P17', 'P25']

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points[i] += 61 / n
      best = max(points.values())
      print('best sum:',
            round(best, 4))
      return sorted(points, key=
          lambda i: (-points[i], i))

  print(*mix(words, near))
  print(*mix(near, words))
reply: Dividing by `n` is right. But the number in front of it is 1: `1 / n`.
reject:
  from collections import Counter

  words = ['P17', 'P15', 'P36']
  near = ['P28', 'P17', 'P25']

  def mix(*lists):
      points = Counter()
      for ids in lists:
          for i in ids:
              n = 61 + ids.index(i)
              points += 1 / n
      best = max(points.values())
      print('best sum:',
            round(best, 4))
      return sorted(points, key=
          lambda i: (-points[i], i))

  print(*mix(words, near))
  print(*mix(near, words))
reply: `points` is the whole Counter. Give the points to one piece: `points[i]`.
expect:
  best sum: 0.0325
  P17 P28 P15 P25 P36
  best sum: 0.0325
  P17 P28 P15 P25 P36
coach: ^(?![\s\S]*\n\s+points\b(?! = Counter)) => No piece gets points yet, so there is no best sum. Add to the points of the piece: `points[i] += ...`.
coach: \n\s+points\s*[-+]?=(?!=|\s*(Counter|\{|dict|defaultdict)) => `points` is the whole Counter. Give the points to one piece: `points[i]`.
coach: points\[ids\] => `ids` is a whole list. The points belong to one piece: `points[i]`.
coach: points(\[i\])?\.append => `append` is for lists, and the points of a piece are a number. Add to it with `+=`.
coach: points\[n\] => The points belong to the piece, not to the place: `points[i]`.
coach: points\[i\]\s*=\+ => `=+` puts the new value in place of the old one. To add, the plus stands first: `+=`.
coach: points\[i\]\s*== => `==` asks whether two things are the same. To add, write `+=`.
coach: \n\s+points\[i\]\s*\+(?!=) => That works out a sum and then forgets it. To add to what is there, write `+=`.
coach: points\[i\]\s*-= => That takes points away. Add them, with `+=`.
coach: points\[i\]\s*\* => A Counter begins at 0, and 0 times a number stays 0. Add, with `+=`.
coach: \d\s*//\s*n => `//` leaves only the whole number, and here that is 0. Divide with one `/`.
coach: if i in points:(?![\s\S]*else) => No piece has points at the start, so this `if` lets nobody in. A Counter begins at 0 by itself: leave the `if` away.
coach: max\(\s*points\[i\] => `max` keeps only the better of the two places. Both count: add, with `+=`.
coach: ['"]\s*1\s*/\s*n\s*['"] => In quotes it is only a text. Leave the quotes away, and Python divides.
coach: points\[i\] \+= [^\n]*\n\s*points\[i\] \+= => Each place is counted twice now. One such line is enough.
coach: not in points => A piece that has points already gets none from the second list. Add for each list, without the `if`.
coach: \n {12}return\b => This `return` ends the function at the first piece. The right one stands at the end already.
coach: \bround\(\s*1\s*/ => Do not round yet: then the places are worth the same. Add `1 / n` as it is.
coach: 1\s*/\s*6[01]\s*\+ => Python divides first and adds then. `n` holds the whole sum already: take `1 / n`.
coach: 60\s*\+\s*n|n\s*\+\s*60 => `n` holds the 60 already: it is 61 for the first place. So `1 / n` is enough.
coach: 1\s*/\s*\(\s*n\s*[-+] => `n` is right as it stands: 61 for the first place. Take `1 / n`.
coach: 1\s*/\s*[(]?(1\s*\+\s*)?ids\.index => `ids.index(i)` counts from 0, and the 60 is missing. `n` is ready for you: take `1 / n`.
coach: 1\s*/\s*i\b => `i` is an id, so it is a text. The number for its place is `n`: take `1 / n`.
coach: lambda i: \(points => The piece with the fewest points stands first now. The minus was right.
coach: [+=]\s*(1\s*)?-\s*n\b => With a minus, each further list would take points away. Give `1 / n` points.
coach: points\[i\]\s*\+?=\s*(points\[i\]\s*\+\s*)?n\s*(/\s*1\s*)?\n => `n` is smallest for the best place, and the largest sum comes first. So give `1 / n` points.
coach: points\[i\]\s*=\s*[(]?\s*\d+\s*/ => The second list writes over the first one. Add to what is there, with `+=`.
coach: \+=\s*1\s*(/\s*\d+\s*)?\n => Every place is worth the same now. A first place must be worth more than a third.
coach: 1\s*/\s*n\s*\)?\s*\*|\d\s*\*\s*[(]?\s*1\s*/\s*n => `1 / n` is enough. Do not multiply it.
coach: \b([2-9]|\d\d+)(\.\d+)?\s*/\s*n\b => Dividing by `n` is right. But the number in front of it is 1: `1 / n`.
coach: ^(?![\s\S]*1\s*/) => Each place is worth a fraction: 1 divided by `n`. Write `1 / n`.
miss: Four lines. The best sum is 0.0325 both times, and P17 is first, for it stands in both lists.
hint: One sign and one fraction: `+=`, and 1 divided by `n`.
```

# mix.pays Does the mix pay? (300)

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
      mixed[i] = mix(
          words[i], near[i])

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
reply: The mix is still a copy of one list. Call `mix` with both.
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
      mixed[i] = mix(words[i] + near[i])

  for lists in (words, near, mixed):
      print(hits(lists, 1),
            hits(lists, 3),
            hits(lists, 5))
reply: The plus makes one long list, and `mix` sees no second one. Hand over two: a comma in place of the plus.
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
reply: `mix` wants two lists, not one thing that holds both. Leave the extra brackets away.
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
reply: The same list twice changes nothing. Give `words[i]` and `near[i]`.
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
reply: `r['words']` is one long text, and `mix` would take it letter by letter. `words[i]` holds the ids, cut apart.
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
reply: The stars hand over each id alone, and `mix` takes each for a list. Leave the stars away.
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
reply: `mixed` holds the lists of all questions. Put this one in its place: `mixed[i] = ...`.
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
reply: The new list is made and then forgotten. Put it in its place: `mixed[i] = ...`.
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
reply: `mix` gives a list already. Leave the `[ ]` round it away.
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
      mixed[i] = mix(r)

  for lists in (words, near, mixed):
      print(hits(lists, 1),
            hits(lists, 3),
            hits(lists, 5))
reply: That is the whole row of the file. `mix` wants its two lists: `words[i]` and `near[i]`.
expect:
  20 23 23
  20 31 35
  22 32 34
coach: \n\s+mix\[i\]\s*= => `mix` is the function. The new list belongs in `mixed`: `mixed[i] = ...`.
coach: \bmix\[ => `mix` is a function, so its two lists stand in round brackets: `mix(...)`.
coach: mixed\.append => `mixed` is a dict, and a dict has no `append`. Put the list in its place: `mixed[i] = ...`.
coach: mixed\s*=\s*mix\( => `mixed` holds the lists of all questions. Put this one in its place: `mixed[i] = ...`.
coach: \n\s+mix\( => The new list is made and then forgotten. Put it in its place: `mixed[i] = ...`.
coach: =\s*\[\s*mix\( => `mix` gives a list already. Leave the `[ ]` round it away.
coach: mix\(\s*(r|ranks\[i\])\s*\) => That is the whole row of the file. `mix` wants its two lists: `words[i]` and `near[i]`.
coach: mix\(\s*(i\s*)?\) => `mix` gets no list here. Hand over two: `words[i]` and `near[i]`.
coach: mix\(\s*['\x22] => In quotes these are only words. Hand over the lists: `words[i]` and `near[i]`.
coach: \br\.(words|meaning) => `r` is a dict, so a dot does not work. The ids are cut apart already: take `words[i]` and `near[i]`.
coach: \bmix\([^\n]*(words|near)\[i\]\.split => `words[i]` and `near[i]` are lists already. Leave the `split` away.
coach: mix\((words|near)\s*,|,\s*(words|near)\s*\)(?!:) => `words` and `near` hold the lists of all questions. Take those of question `i`: `words[i]`.
coach: mix\(\s*zip\( => `zip` makes pairs, and `mix` wants two lists. Leave the `zip` away.
coach: mix\((\[|[(]) => `mix` wants two lists, not one thing that holds both. Leave the extra brackets away.
coach: mix\(\s*\*(words|near)\[ => The stars hand over each id alone, and `mix` takes each for a list. Leave the stars away.
coach: mix\(\s*r\[['\x22](words|meaning)['\x22]\]\s*, => `r['words']` is one long text, and `mix` would take it letter by letter. `words[i]` holds the ids, cut apart.
coach: mix\((words\[i\]\s*\+\s*near|near\[i\]\s*\+\s*words) => The plus makes one long list, and `mix` sees no second one. Hand over two: a comma in place of the plus.
coach: words\[i\]\s*\+\s*near\[i\]|near\[i\]\s*\+\s*words\[i\] => That puts one list behind the other, so the second one never gets to the top. Call `mix`.
coach: mix\((words\[i\]\s*,\s*words|near\[i\]\s*,\s*near)\[i\]\s*\) => The same list twice changes nothing. Give `words[i]` and `near[i]`.
coach: mix\([^,()\n]*,[^,()\n]*, => Now one list counts twice. Give each of the two once.
coach: mix\((near|words)\[i\]\s*\) => One list alone comes back as it was. Give both to `mix`.
coach: mix\([^\n]*\)\s*\[\s*0\s*\] => `[0]` keeps only the first id. Put the whole list into `mixed[i]`.
coach: mix\([^\n]*\)\s*\[[^\n]*: => The list is cut too early: `hits` takes the first `k` itself. Leave the cut away.
coach: mixed\[i\]\s*=\s*(set\(|\{) => A set keeps no order, and the order is what counts here. Call `mix` with both lists.
coach: mixed\[i\]\s*=\s*[\[(]?\s*(words|near)\[i\]\s*, => That puts the two lists side by side, and nobody mixes them. Call `mix` with both.
coach: mixed\[i\]\s*=\s*(near|words)\[i\]\s*\n => The mix is still a copy of one list. Call `mix` with both.
coach: ^(?![\s\S]*mixed\[) => `mixed` is still empty. Put in a list for each question: `mixed[i] = ...`.
miss: Three lines with three numbers. The mix is best at 1 and at 3; at 5 it is meaning.
hint: `mix` stands above, and it wants two lists. Which two belong to question `i`?
hint: Give it `words[i]` and `near[i]`.
```

# mix.today Only what counts today (330)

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
      begun = d['start'] <= today
      over = (d['until'] and
              d['until'] <= today)
      return (begun and not over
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
reply: A paper may be written before it counts. Look at its first day, `d['start']`, too.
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
reply: One question is missing: who may read the paper? Look at `d['readers']`, too.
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
reply: One question is missing: is the paper over? Look at `d['until']`, too.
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
reply: A paper that nobody has ended has an empty `until`, and an empty text is smaller than every day. Ask for the empty one first: `not d['until']`.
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
reply: The answer depends on who asks, and nothing here looks at `asker`. Papers for the asker's own group are allowed, too.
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
reply: A paper counts on its first day already: `start` may be today.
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
reply: On the day `until` itself, the paper is over. So `until` must be later than today.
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
reply: The staff may not read everything: the last paper is for the people of the shop alone. Compare the readers with `asker`.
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
reply: Python joins `and` before `or`. Put brackets round each question that holds an `or`.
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
reply: `'all' or asker` is always `'all'`. Ask whether the readers are `in ('all', asker)`.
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
reply: Python joins `and` before `or`. Put brackets round each question that holds an `or`.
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
reply: In quotes, `'asker'` is only a word. Without them it is the one who asks.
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
reply: `d` is a dict. Write `d['start']`, with brackets and quotes.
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
reply: The answer is worked out, but not handed back. Put `return` in front of it.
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
reply: A paper with a day in `until` still counts until that day comes: `or today < d['until']`.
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
reply: `or asker` alone is always true, for `asker` is a text with letters in it. Compare again: `or d['readers'] == asker`.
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
reply: An empty box in a file comes as an empty text, not as `None`. Ask with `not d['until']`.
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
reply: The dates and the readers belong to the paper, and `p` is a piece. Take them from `d`.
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
reply: A function that ends without a `return` gives `None`. Each way through it needs one, also the way of a paper that is not allowed: `return False`.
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
      if d['start'] > today:
          return False
      if d['until'] and d['until'] <= today:
          return False
      if d['readers'] != 'all' or d['readers'] != asker:
          return False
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
reply: A paper is never for `all` and for the asker's group at once, so one of the two is always true. Write `and` in place of `or`.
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
      return start <= today and (not until or until > today) and readers in ('all', asker)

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
reply: `start` is a field of the paper, and no name of its own. Write `d['start']`.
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
      return d['start'] <= today and (not d['until'] or d['until'] > today) and d['reader'] in ('all', asker)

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
reply: The name in the quotes is none of the three fields. They are `start`, `until` and `readers`.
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
      if d['start'] > today:
          return False
      if d['until'] == '':
          return True
      if d['until'] <= today:
          return False
      return d['readers'] in ('all', asker)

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
reply: `return True` ends the function, so for that paper nobody asks the questions below it. Say no early, with `return False`, and `True` only at the end.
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
      return d['start'] <= today and (not d['until'] or d['until'] > today) and d['readers'] == 'all' and d['readers'] == asker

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
reply: A paper is never for `all` and for the asker's group at once. One of the two is enough: `or`, with brackets round the two.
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
      d['start'] <= today
      not d['until'] or today < d['until']
      d['readers'] in ('all', asker)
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
reply: A question on a line of its own changes nothing: Python works it out and forgets it. Join the three with `and`, behind `return`.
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
      return d['start'] >= today and (not d['until'] or d['until'] > today) and d['readers'] in ('all', asker)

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
reply: Turned round: a paper has begun if `start` is today or earlier.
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
coach: def allowed(?=[\s\S]*[\s(\[]start *(\n|[<>!)\]:]|==|in\b|and\b|or\b)[\s\S]*for q in)(?![\s\S]*\bstart\s*(=[^=]|,)[\s\S]*for q in) => `start` is a field of the paper, and no name of its own. Write `d['start']`.
coach: def allowed(?=[\s\S]*[\s(\[]until *(\n|[<>!)\]:]|==|in\b|and\b|or\b)[\s\S]*for q in)(?![\s\S]*\buntil\s*(=[^=]|,)[\s\S]*for q in) => `until` is a field of the paper, and no name of its own. Write `d['until']`.
coach: def allowed(?=[\s\S]*[\s(\[]readers *(\n|[<>!)\]:]|==|in\b|and\b|or\b)[\s\S]*for q in)(?![\s\S]*\breaders\s*(=[^=]|,)[\s\S]*for q in) => `readers` is a field of the paper, and no name of its own. Write `d['readers']`.
coach: def allowed(?=[\s\S]*\bd(\[|\.get\()\s*['"](?!(start|until|readers)['"])[\s\S]*for q in) => The name in the quotes is none of the three fields. They are `start`, `until` and `readers`.
coach: ['"]asker['"] => In quotes, `'asker'` is only a word. Without them it is the one who asks.
coach: ['"]today['"] => In quotes, `'today'` is only a word. Without them it is the date.
coach: \bint\( => A day such as `'2026-04-12'` is no whole number. Compare the texts as they are.
coach: def allowed(?![\s\S]*\breturn\b[\s\S]*for q in) => The answer is worked out, but not handed back. Put `return` in front of it.
coach: d = docs\[p\['doc'\]\]\s+(\(|not\b|today\b|d\[) => A question on a line of its own changes nothing: Python works it out and forgets it. Join the three with `and`, behind `return`.
coach: until['"]\]\s*(is|==|is not|!=)\s*None => An empty box in a file comes as an empty text, not as `None`. Ask with `not d['until']`.
coach: asker\s*==\s*['"]staff => The staff may not read everything: the last paper is for the people of the shop alone. Compare the readers with `asker`.
coach: [(]\s*['"]all['"]\s+or\s+asker => `'all' or asker` is always `'all'`. Ask whether the readers are `in ('all', asker)`.
coach: \bin\s+['"]all['"]\s*, => The two belong in brackets: `in ('all', asker)`.
coach: \bor\s+asker\b(?!\s*(==|in)) => `or asker` alone is always true, for `asker` is a text with letters in it. Compare again: `or d['readers'] == asker`.
coach: \bif\b[^:]*(!=\s*['"]all['"]\s+or\b[^:]*!=\s*asker|!=\s*asker\s+or\b[^:]*!=\s*['"]all) => A paper is never for `all` and for the asker's group at once, so one of the two is always true. Write `and` in place of `or`.
coach: ^(?![\s\S]*not\s*\()[\s\S]*\breturn\s+(?!False|True)[^:]*(readers['"]\]|\breaders)\s*!= => `!=` asks the opposite. This asker may read the paper if its readers are `all` or the asker's group: ask with `==`.
coach: ==\s*['"]all['"]\s+and\b[^:]*(readers['"]\]|\breaders)\s*==\s*asker|==\s*asker\s+and\b[^:]*(readers['"]\]|\breaders)\s*==\s*['"]all => A paper is never for `all` and for the asker's group at once. One of the two is enough: `or`, with brackets round the two.
coach: \bif\b(?!\s+not\b)[^:]*((d\[['"]until['"]\]|\buntil|\bend)\s*>=?\s*today|today\s*<=?\s*(d\[['"]until['"]\]|\buntil|\bend))[^:]*:\s*return False => Turned round: a paper is over if `until` is today or earlier.
coach: \bif\b[^:]*((d\[['"]until['"]\]|\buntil|\bend)\s*<\s*today|today\s*>\s*(d\[['"]until['"]\]|\buntil|\bend))[^:]*:\s*return False => On the day `until` itself, the paper is over. So `until` must be later than today.
coach: ^(?![\s\S]*not\s*\()[\s\S]*\b(return|and|or|if)\s*[(]?\s*((d\[['"]until['"]\]|\buntil|\bend)\s*<=?\s*today|today\s*>=?\s*(d\[['"]until['"]\]|\buntil|\bend))(?![^:]*:\s*return False) => Turned round: a paper still counts if `until` is later than today.
coach: (d\[['"]until['"]\]|\buntil|\bend)\s*>=\s*today|today\s*<=\s*(d\[['"]until['"]\]|\buntil|\bend) => On the day `until` itself, the paper is over. So `until` must be later than today.
coach: (\bnot\s+(d\[['"]until['"]\]|\buntil|\bend)|(d\[['"]until['"]\]|\buntil|\bend)\s*==\s*['"]{2})\s+and\s+[(]?(today\s*<|(d\[['"]until['"]\]|\buntil|\bend)\s*>) => An `until` cannot be empty and later than today at once. One of the two is enough: `or`, with brackets round the two.
coach: \bif\s+[(]?(d\[['"]until['"]\]|\buntil|\bend)(\s*!=\s*['"]{2})?\s+or\s+((d\[['"]until['"]\]|\buntil|\bend)\s*<|today\s*>)[^:]*:\s*return False => A day in `until` is no reason yet to say no: it must also be today or earlier. Write `and` in place of `or`.
coach: def allowed(?![\s\S]*['"]readers['"][\s\S]*for q in) => One question is missing: who may read the paper? Look at `d['readers']`, too.
coach: def allowed\(p, asker\):(?![\s\S]*asker[\s\S]*for q in) => The answer depends on who asks, and nothing here looks at `asker`. Papers for the asker's own group are allowed, too.
coach: def allowed(?![\s\S]*['"]all['"][\s\S]*for q in) => A paper for `all` is for this asker, too. Ask whether the readers are `in ('all', asker)`.
coach: def allowed(?![\s\S]*['"]until['"][\s\S]*for q in) => One question is missing: is the paper over? Look at `d['until']`, too.
coach: def allowed(?![\s\S]*['"]start['"][\s\S]*for q in) => A paper may be written before it counts. Look at its first day, `d['start']`, too.
coach: \bif\b(?!\s+not\b)[^:]*((d\[['"]start['"]\]|\bstart|\bbegin)\s*<=?\s*today|today\s*>=?\s*(d\[['"]start['"]\]|\bstart|\bbegin))[^:]*:\s*return False => Turned round: a paper has begun if `start` is today or earlier.
coach: \bif\b[^:]*((d\[['"]start['"]\]|\bstart|\bbegin)\s*>=\s*today|today\s*<=\s*(d\[['"]start['"]\]|\bstart|\bbegin))[^:]*:\s*return False => A paper counts on its first day already: `start` may be today.
coach: ^(?![\s\S]*not\s*\()[\s\S]*\b(return|and|or|if)\s*[(]?\s*((d\[['"]start['"]\]|\bstart|\bbegin)\s*>=?\s*today|today\s*<=?\s*(d\[['"]start['"]\]|\bstart|\bbegin))(?![^:]*:\s*return False) => Turned round: a paper has begun if `start` is today or earlier.
coach: (d\[['"]start['"]\]|\bstart|\bbegin)\s*<\s*today|today\s*>\s*(d\[['"]start['"]\]|\bstart|\bbegin) => A paper counts on its first day already: `start` may be today.
coach: ^(?=[\s\S]*(today\s*<\s*(d\[['"]until['"]\]|\buntil|\bend)|(d\[['"]until['"]\]|\buntil|\bend)\s*(<=|>)\s*today))(?![\s\S]*((not|if)\s+(d\[['"]until['"]\]|\buntil|\bend)\s*(:|and|or|[)])|(d\[['"]until['"]\]|\buntil|\bend)\s*(==|!=)|[(=]\s*(d\[['"]until['"]\]|\buntil|\bend)\s+(and|or))) => A paper that nobody has ended has an empty `until`, and an empty text is smaller than every day. Ask for the empty one first: `not d['until']`.
coach: ^(?=[\s\S]*(not\s+(d\[['"]until['"]\]|\buntil|\bend)|(d\[['"]until['"]\]|\buntil|\bend)\s*==))(?![\s\S]*(today\s*<\s*(d\[['"]until['"]\]|\buntil|\bend)|(d\[['"]until['"]\]|\buntil|\bend)\s*(<=|>)\s*today)) => A paper with a day in `until` still counts until that day comes: `or today < d['until']`.
coach: return True\b(?=[\s\S]*\b(if|return)\b[^\n]*(['"](start|until|readers)['"]|\basker\b|\btoday\b)[\s\S]*for q in) => `return True` ends the function, so for that paper nobody asks the questions below it. Say no early, with `return False`, and `True` only at the end.
coach: def allowed(?![\s\S]*(\band\b|\bif\b|\ball\()[\s\S]*for q in)(?=[\s\S]*\bor\b[\s\S]*for q in) => With `or`, one Yes is enough. Here all three must be true: join them with `and`.
coach: \band\b(?!\s*:)[^():]*\bor\b(?![^:]*:\s*return False)|\breturn\b[^():]*\bor\b[^():]*\band\b => Python joins `and` before `or`. Put brackets round each question that holds an `or`.
coach: def allowed(?=[\s\S]*return True[\s\S]*for q in)(?![\s\S]*(return False|\n {4}return\b)[\s\S]*for q in) => A function that ends without a `return` gives `None`. Each way through it needs one, also the way of a paper that is not allowed: `return False`.
coach: def allowed(?=[\s\S]*return False[\s\S]*for q in)(?![\s\S]*(return True|\n {4}return\b)[\s\S]*for q in) => A function that ends without a `return` gives `None`. A paper that gets past all questions is allowed: put `return True` at the end.
miss: Seven lines. Three show the question, how many pieces are allowed, and the best three: a guest has 41 pieces, the staff 46. Then True and three times False: a paper counts on its first day, no longer on the day `until`, and only for its own readers.
hint: Three questions joined by `and`. The second one needs brackets, for it holds an `or`.
```

# mix.again A second look (320)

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
      first = [
          i for i in ids if any(
              c in text[i]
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
reply: Only pieces with a code come back now. Ten pieces go in, and ten must come out: put the others behind.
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
reply: You looked through the whole library. A second look sorts the pieces of `ids`, and brings in no others.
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
reply: `all` wants every code of the question in one piece. One of them is enough: `any`.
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
reply: `codes[0]` is only the first code. A question can have two codes, or none. Ask for each `c` in `codes`, with `any`.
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
reply: This goes code by code, so the pieces come in the order of the codes. Go through `ids`, and ask with `any` whether one of the codes fits.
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
reply: `codes` is a list, and only a text can stand in a text. Take each code alone: `any(c in text[i] for c in codes)`.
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
reply: The whole question stands in no piece. Look for its `codes`.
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
reply: Meaning has ranked these pieces already, so do not sort them again. Take them as they come in `ids`.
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
      for i in ids:
          if any(c in text[i] for c in codes):
              first += i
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
reply: `+=` takes the id apart, letter by letter. Put it in whole: `first.append(i)`.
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
      first = codes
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
reply: These are the codes, and `first` must hold ids, such as `P47`. Take the ids whose text holds one of the codes.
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
      first = [i for i in ids if i in codes]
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
reply: `i` is an id such as `P47`, and no code. Look for each code in the text of the piece, `text[i]`.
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
      first = [i for i in ids if any(codes)]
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
reply: That only asks whether the question has a code. Ask the text of the piece: `any(c in text[i] for c in codes)`.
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
      first = {i for i in ids if any(c in text[i] for c in codes)}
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
reply: A set keeps no order, and `+` cannot join it with a list. Make a list, with `[ ]`.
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
coach: first\s*=\s*(list\()?codes\b => These are the codes, and `first` must hold ids, such as `P47`. Take the ids whose text holds one of the codes.
coach: first\s*\+=\s*i\b => `+=` takes the id apart, letter by letter. Put it in whole: `first.append(i)`.
coach: first\s*=\s*first\s*\+\s*i\b => `first` is a list, and `i` is a text. Put it into the list: `first.append(i)`.
coach: \n\s+first\s*\+(?!=) => That works out a new list and then forgets it. Put the id in with `first.append(i)`.
coach: first\s*=\s*ids\b|\bif len\(codes\) => Now every piece stands in `first`, so nothing moves. Keep only those whose text holds one of the codes.
coach: first\s*=\s*[(]\s*(i|text\[i\]) for => Round brackets make no list here. Use square ones: `[i for i in ids if ...]`.
coach: \n\s+return i\b => `return` ends the function at the first piece that fits. Collect all of them in `first`.
coach: if i in first\s*\] => That takes the pieces with a code a second time, and the others get lost. Behind `first` belong those that are `not in first`.
coach: first\.append\(c\)|\[\s*c for c in codes => That collects the codes. Collect the ids of the pieces that hold one.
coach: first\s*=\s*(\{|set\() => A set keeps no order, and `+` cannot join it with a list. Make a list, with `[ ]`.
coach: first\s*=\s*any\( => `any` gives True or False, and `first` must be a list of ids: `[i for i in ids if ...]`.
coach: any\(\s*codes\s*\)|\bif codes\s*\] => That only asks whether the question has a code. Ask the text of the piece: `any(c in text[i] for c in codes)`.
coach: \bi in codes => `i` is an id such as `P47`, and no code. Look for each code in the text of the piece, `text[i]`.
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
coach: for i in ids:[\s\S]*\n {8,}return first => This `return` stands inside the loop, so it ends at the first piece. Move it to the left, below the loop.
coach: \]\s*\[:\s*\d => Every piece with a code belongs in front, and this cut keeps only some of them. Leave it away.
coach: return first\s*\n => Only pieces with a code come back now. Ten pieces go in, and ten must come out: put the others behind.
coach: return first \+ ids\b => Now the pieces with a code come twice. Put only the others behind them: `if i not in first`.
coach: return ids\b => The old list comes back as it was. Give back `first`, and the others behind it.
coach: return \[[^\]]*\]\s*\+\s*first\b => Now the pieces with a code stand at the end. `first` belongs in front of the others.
coach: sorted\(\s*(ids|i for|set|\[)|ids\.sort|\+\s*list\(\s*set => Meaning has ranked these pieces already, so do not sort them again. Take them as they come in `ids`.
coach: ^(?=[\s\S]*\bc in text\[i\])(?![\s\S]*for c in codes) => Nothing says what `c` is. Let `any` go through the codes: `any(c in text[i] for c in codes)`.
miss: Eleven lines. Eight show a question, its old first piece, the new first three, and still ten pieces: five of them get a new first piece. In the last three, only P47 moves, for its text holds neither of the two codes.
hint: Go through `ids`, and look at the text of each piece. One of the codes is enough, and `any` asks for that.
hint: Keep `i` if `any(c in text[i] for c in codes)`.
```

# mix.luck Better, or lucky? (390)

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
reply: That counts each change, whichever way it went. Better is `a < b`, and worse is `a > b`.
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
          up = a < b
          down = a > b
      return up, down

  for new in (mix, mended):
      up, down = moved(old, new)
      p = luck(up, down)
      print(up, down, round(p, 3))
reply: `=` keeps only the last question. Add each one to the count, with `+=`.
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
reply: Both lines count the same questions. Better is `a < b`, and worse is `a > b`.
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
reply: `a` and `b` are texts, `'0'` or `'1'`, and Python does not calculate with texts. Compare them: `a < b`.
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
              up = 1
          if a > b:
              down = 1
      return up, down

  for new in (mix, mended):
      up, down = moved(old, new)
      p = luck(up, down)
      print(up, down, round(p, 3))
reply: `= 1` sets the count to 1 again each time. To count up, write `+= 1`.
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
          up += a == '1' and b == '0'
          down += a == '0' and b == '1'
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
          up += new > old
          down += old > new
      return up, down

  for new in (mix, mended):
      up, down = moved(old, new)
      p = luck(up, down)
      print(up, down, round(p, 3))
reply: `old` and `new` are the whole lists. Compare the two marks of one question, `a` and `b`.
expect:
  6 4 0.754
  8 0 0.008
coach: else:\s*down => `else` also takes the questions that stayed as they were. Count only those that went down: `a > b`.
coach: \n {8}return up => `return` stands inside the loop, so it ends at the first question. It belongs below the loop, and it is there already.
coach: \n\s+(up|down)\s*=\s*\+?\s*1\b => `= 1` sets the count to 1 again each time. To count up, write `+= 1`.
coach: \n\s+(up|down)\s*== => `==` asks whether two things are the same, and the count stays as it was. To add, write `+=`.
coach: \b(up|down)\.append => `up` and `down` are numbers, and `append` is for lists. Add with `+=`.
coach: up \+= (b - a|a - b|a\s*\n|b\s*\n) => `a` and `b` are texts, `'0'` or `'1'`, and Python does not calculate with texts. Compare them: `a < b`.
coach: \b[ab]\s*(==|is)\s*[01]\b|\(a, b\)\s*==\s*\(\s*[01]\b => The file gives texts, `'0'` and `'1'`, with quotes. A text is never the same as a number.
coach: \b(old|new)\s*(<=?|>=?|==|!=)\s*(old\b|new\b|['"]) => `old` and `new` are the whole lists. Compare the two marks of one question, `a` and `b`.
coach: down\s*-= => A count goes up, also the count of the worse ones. Write `down += 1`.
coach: up \+= int\([ab]\) - int => A step down is -1, and it takes one away from the other count. Compare instead: `a < b`.
coach: ['"][01]['"]\s+or\b => With `or`, one of the two is enough, so questions that stayed as they were count, too. Join the two with `and`.
coach: up \+= b\s*==\s*['"]1['"]\s*\n|if b\s*==\s*['"]1['"]\s*:\s*up => That counts all hits of the new search, also those the old one had. Compare `a` and `b`.
coach: up \+= a\s*==\s*['"]0['"]\s*\n|if a\s*==\s*['"]0['"]\s*:\s*up => That counts all misses of the old search, also those that the new one shares. Compare `a` and `b`.
coach: \ba\s*!=\s*b\b => That counts each change, whichever way it went. Better is `a < b`, and worse is `a > b`.
coach: \n\s+(up|down|up, down) = [(]?(a|b|\() => `=` keeps only the last question. Add each one to the count, with `+=`.
coach: up \+= [^\n]*\n\s*up \+= => Both lines add to `up`. The second one belongs to `down`.
coach: up \+= (a < b|b > a)\s*down \+= (a < b|b > a)|up \+= (a > b|b < a)\s*down \+= (a > b|b < a)|up \+= (?!1\b)([^\n]+)\n\s*down \+= \5\n|if ([^\n:]+):\s*up \+= 1\s*if \6:\s*down => Both lines count the same questions. Better is `a < b`, and worse is `a > b`.
coach: (a|b)\s*(<=|>=)\s*(a|b)|\ba\s*==\s*b\b|\bb\s*==\s*a\b => A question that stays as it was tells nothing about the change. Leave it out: use `<` and `>`.
coach: up\s*\+=\s*[(]?(a\s*>\s*b|b\s*<\s*a|a\s*==\s*['"]1['"]\s*and\s*b\s*==\s*['"]0|b\s*==\s*['"]0['"]\s*and\s*a\s*==\s*['"]1|\(a, b\)\s*==\s*\(['"]1['"],\s*['"]0)|if\s*[(]?(a\s*>\s*b|b\s*<\s*a|a\s*==\s*['"]1['"]\s*and\s*b\s*==\s*['"]0|b\s*==\s*['"]0['"]\s*and\s*a\s*==\s*['"]1|\(a, b\)\s*==\s*\(['"]1['"],\s*['"]0)['"]?\)*\s*:\s*up\b => Turned round: better means that the old one is 0 and the new one is 1.
coach: zip\(old, new\):\s*(up|down)\s*(\+=|= \1 \+)\s*1\b => Nothing asks yet how the question has changed. Add 1 to `up` only if `a < b`.
coach: ^(?![\s\S]*\b(up|down)\s*(\+=|=\s*(up|down)\s*\+)) => Nothing is counted yet. Add to `up` if a question got better, and to `down` if it got worse.
coach: ^(?![\s\S]*down\s*(\+=|=\s*down)) => Nothing is ever worse now. Count the questions that went down, too.
coach: ^(?![\s\S]*up\s*(\+=|=\s*up)) => Nothing is ever better now. Count the questions that went up, too.
miss: Two lines: better, worse, and how often luck alone does the same. The mix has 6 and 4, the mended search 8 and 0.
hint: `a` is the old mark and `b` the new one. Which of them is larger if the question got better?
hint: `a < b` is True if the old one missed and the new one hit.
```

# mix.ask Ask again, in better words (320)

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
task: A model could rewrite a question; here a small list does it. Each pair of `told` has a guest's word and our own. Finish `rewrite`: if the guest's word stands in the question, put ours at the end of the question, with a space in front. The question itself stays as it is.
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
reply: Nothing is added yet. "Animals" comes by accident: no word fits, so the first piece of the file wins. Ask whether `old` stands in the question, and add `new`.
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
            'A nappy for my puppy?',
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
            'A nappy for my puppy?',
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
            'A nappy for my puppy?',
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
            'A nappy for my puppy?',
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
reply: The guest's word stands in the question already. Our papers know the other one: add only `new`.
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
reply: With two words of the list, the second one pushes the first one out. Add to `out`, not to `question`.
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
reply: The guest's own word is gone now. Leave the question as it is, and put `new` at its end.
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
reply: That ends the loop too early. Go through the whole list first, and return then.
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
              out = out.replace(old, old + ' ' + new)
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'A nappy for my puppy?',
            'Where is bus 12?'):
      new = rewrite(q)
      print(new)
      print('  ', search(new))
reply: Our word stands in the middle of the question now. Put it at the very end: `out += ' ' + new`.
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
              out.append(new)
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'A nappy for my puppy?',
            'Where is bus 12?'):
      new = rewrite(q)
      print(new)
      print('  ', search(new))
reply: `out` is a text, and `append` is for lists. To add to a text, write `out += ' ' + new`.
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
              out += ' ', new
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'A nappy for my puppy?',
            'Where is bus 12?'):
      new = rewrite(q)
      print(new)
      print('  ', search(new))
reply: A comma makes a pair, and a pair is no text. Join the two with a plus: `' ' + new`.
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
              out += '  ' + new
      return out

  for q in ('May my puppy come?',
            'And for a nappy?',
            'A nappy for my puppy?',
            'Where is bus 12?'):
      new = rewrite(q)
      print(new)
      print('  ', search(new))
reply: Two spaces or more stand there now. One is enough.
expect:
  May my puppy come? dogs
     Animals
  And for a nappy? babies
     Toilets
  A nappy for my puppy? babies dogs
     Animals
  Where is bus 12?
     Bus and car
coach: \bpass\b => Nothing is added yet. "Animals" comes by accident: no word fits, so the first piece of the file wins. Ask whether `old` stands in the question, and add `new`.
coach: ['"](old|new)['"] => In quotes it is only a word, and no name. Leave the quotes away.
coach: if new in => The guest says the old word. Look for `old`, and add `new`.
coach: if old in told\b => Every word of the list stands in `told`. Look into the question: `if old in question`.
coach: split\(\) => `split` cuts at spaces only, so the question mark stays on the last word. Ask `if old in question`.
coach: question in old|question\s*==\s*old|old\s*==\s*question => The word is a small part of the question. Ask `if old in question`.
coach: old not in => Turned round: that adds the words which the guest did not say. Leave the `not` away.
coach: if old in question:\s*print => `print` only shows the word. Add it to `out`.
coach: \bout\.append\( => `out` is a text, and `append` is for lists. To add to a text, write `out += ' ' + new`.
coach: join\(\s*new\s*\) => `join` takes the word apart, letter by letter. Add it whole: `out += ' ' + new`.
coach: ['"] *['"]\s*,\s*new|out\s*=\s*out\s*, => A comma makes a pair, and a pair is no text. Join the two with a plus: `' ' + new`.
coach: \n\s+(out|question)\.replace\( => `replace` makes a new text, and here nobody keeps it. The guest's word should stay anyway: write `out += ' ' + new`.
coach: (\.replace|re\.sub)\([^\n]*(\bold\s*\+|\{old\}|\+\s*old\b) => Our word stands in the middle of the question now. Put it at the very end: `out += ' ' + new`.
coach: (out|question)\s*=\s*\+|=\+ => `=+` does not add. The plus stands first: `out += ' ' + new`.
coach: \n\s+out\s*\+(?!=) => That works out a new text and then forgets it. To add to what is there, write `out += ...`.
coach: \n\s+question\s*(\+=|=) => `out` is handed back at the end, not `question`. Add the word to `out`.
coach: (\+=?|=)\s*f?['"] {2,}|\{out\} {2,} => Two spaces or more stand there now. One is enough.
coach: (out|question)\[:-1\] => The question stays as it is, also its question mark. Put our word behind that mark.
coach: ['\x22], ?['\x22]|out\s*(\+=|=\s*out\s*\+)\s*['"] *[^\s'"{][^'"\n{]*['"] => Put a space between them, and no other sign.
coach: out\s*\+?=[^\n]*[^fF]['"][^'"\n]*\{new\} => Without an `f` in front of the quotes, `{new}` is only text. Write `' ' + new`.
coach: out\s*=\s*new\s*\+ => Now `new` stands in front. Put it behind the question: `out += ' ' + new`.
coach: \.replace\( => The guest's own word is gone now. Leave the question as it is, and put `new` at its end.
coach: \n {12}(return|break) => That ends the loop too early. Go through the whole list first, and return then.
coach: ['"]\s*\+\s*old\b => The guest's word stands in the question already. Our papers know the other one: add only `new`.
coach: out\s*=\s*new\s*\n => Now the guest's own question is gone. Put the word behind it: `out += ' ' + new`.
coach: out\s*\+=\s*new|(out|question)\s*\+\s*new|\{(out|question)\}\{new\} => The new word grows onto the last one. Put a space between them.
coach: \+\s*told\b(?!\[) => `told` is the whole list. Our word for this one is `new`.
coach: out\s*=\s*(question\s*\+\s*['"] |f['"]\{question\} ) => With two words of the list, the second one pushes the first one out. Add to `out`, not to `question`.
coach: def rewrite(?![\s\S]*\bif\b) => Every question gets every word now. Add one only if `old in question`.
miss: Eight lines: each new question, and below it the heading that is found. The third question gets two words, and the last one stays as it is.
hint: Two things to do: ask whether `old` stands in the question, and only then let `out` grow at its end.
hint: `if old in question:` and below it `out += ' ' + new`.
```
