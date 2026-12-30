# near.place A place for a meaning (400)

```widget scene id=a-map-of-meaning
title: Neighbours by meaning
step: Imagine a map of squares. A program gives each text a place on it. The rule about dogs lands on square 6.
  grid map 5x5 at=1,1
  tile dogs "square 6" new
step: "Puppy" lands beside it. The two words share no letters in a row, but people use them in the same places.
  grid map 5x5 at=1,2 on=6
  tile dogs "square 6"
  tile puppy "square 7" new
step: A day ticket and a season ticket stand together, too. They are far from the dogs.
  grid map 5x5 at=3,3 on=6,7,23
  tile dogs "square 6"
  tile puppy "square 7"
  tile tickets "squares 18 and 23" new
step: The question gets a place on the same map. The search takes what stands nearest to it.
  grid map 5x5 at=0,1 on=6,7,18,23
  tile question "square 1" new
  tile nearest "square 6: dogs" new
```

```python body id=one-vector
import csv
from math import hypot

def load(name):
    with open(name) as f:
        return list(
            csv.DictReader(f))

vec = {}
for r in load('vectors.csv'):
    vec[r['id']] = list(map(
        int, r['vector'].split()))

v = vec['Q02']
print(len(v), 'numbers')
print(*v[:8])
print(*vec['P03'][:8])

print(hypot(3, 4))
steps = [3, 4]
print(hypot(*steps))
```

```output
96 numbers
67 7 -10 22 33 -30 -9 -8
69 39 9 12 37 0 -7 9
5.0
5.0
```

```widget cell id=how-far-apart
lang: python
title: How far apart?
task: Finish `far`, the straight way from one place to another. `steps` holds only the first difference so far: put in the difference of each pair of numbers. `hypot(*steps)` makes one distance of them. The loop shows how far three questions stand from the rule about dogs, P03.
code:
  import csv
  from math import hypot

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def far(a, b):
      steps = [a[0] - b[0]]
      return hypot(*steps)

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
key:
  import csv
  from math import hypot

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def far(a, b):
      steps = [x - y for x, y
               in zip(a, b)]
      return hypot(*steps)

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
accept:
  import csv
  from math import hypot

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def far(a, b):
      return hypot(*(
          x - y for x, y in zip(a, b)))

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
accept:
  import csv
  from math import hypot

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def far(a, b):
      return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
reject:
  import csv
  from math import hypot

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def far(a, b):
      steps = [x - y for x, y
               in zip(a, b)]
      return hypot(steps)

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
reply: `hypot` wants the numbers one by one. The star in front unpacks the list: `hypot(*steps)`.
reject:
  import csv
  from math import hypot

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def far(a, b):
      return hypot(
          x - y for x, y in zip(a, b))

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
reply: `hypot` wants the numbers one by one. The star in front unpacks the list: `hypot(*steps)`.
reject:
  import csv
  from math import hypot

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def far(a, b):
      return abs(hypot(*a) - hypot(*b))

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
reply: That compares how long the two are, not where they point. Take the numbers away one by one.
reject:
  import csv
  from math import hypot

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def far(a, b):
      steps = [a[0] - b[0]]
      return hypot(*steps)

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
reply: That is the way in one direction only. A place here has 96 numbers, and all of them count.
reject:
  import csv
  from math import hypot

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def far(a, b):
      steps = [x + y for x, y
               in zip(a, b)]
      return hypot(*steps)

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
reply: For a distance you take one number away from the other: `x - y`.
reject:
  import csv
  from math import hypot

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def far(a, b):
      return sum(
          abs(x - y)
          for x, y in zip(a, b))

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
reply: That is a distance, too: the way along the streets, and not the straight one. Use `hypot`.
reject:
  import csv
  from math import hypot

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  vec = {}
  for r in load('vectors.csv'):
      vec[r['id']] = list(map(
          int, r['vector'].split()))

  def far(a, b):
      steps = [x - y for x, y
               in zip(a, b)]
      return sum(steps)

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
reply: In a sum, a step to the left takes away a step to the right. `hypot` squares them first.
expect:
  Q02 86
  Q38 89
  Q23 106
coach: hypot\((?!\s*\*) => `hypot` wants the numbers one by one. The star in front unpacks the list: `hypot(*steps)`.
coach: hypot\(\*a\)\s*-\s*hypot\(\*b\) => That compares how long the two are, not where they point. Take the numbers away one by one.
coach: \[\s*a\[0\]\s*-\s*b\[0\]\s*\] => That is the way in one direction only. A place here has 96 numbers, and all of them count.
coach: x\s*\+\s*y => For a distance you take one number away from the other: `x - y`.
coach: sum\([^\n]*\n?[^\n]*\babs\( => That is a distance, too: the way along the streets, and not the straight one. Use `hypot`.
coach: \bsum\( => In a sum, a step to the left takes away a step to the right. `hypot` squares them first.
miss: Three lines. The two questions about dogs stand closer than the one about the gates.
hint: `zip(a, b)` gives pairs of numbers. The list wants `x - y` for each pair.
```

# near.cosine The angle, not the length (340)

```python body id=three-arrows
from math import hypot, sumprod

def cosine(a, b):
    long = hypot(*a) * hypot(*b)
    return sumprod(a, b) / long

a = [3, 1]
for b in ([6, 2], [1, 3],
          [-1, 3]):
    print(b, sumprod(a, b),
          round(cosine(a, b), 2))
```

```output
[6, 2] 20 1.0
[1, 3] 6 0.6
[-1, 3] 0 0.0
```

```widget cell id=finish-the-cosine
lang: python
title: Finish the cosine
task: Finish `cosine`: the dot product, `sumprod(a, b)`, divided by the length of `a` and by the length of `b`. The length of `a` is `hypot(*a)`; the star hands over its numbers one by one. The loop asks which piece fits "Can I bring my puppy?".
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
      return sumprod(a, b)

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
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

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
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
      return sumprod(a, b) / hypot(*a) / hypot(*b)

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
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
      return sumprod(a, b)

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
reply: That is the dot product. It grows with the length of the vectors. Divide by both lengths.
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
      long = hypot(*a)
      return sumprod(a, b) / long

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
reply: Only one length is divided out. The other vector has a length, too.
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
      long = hypot(*a) + hypot(*b)
      return sumprod(a, b) / long

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
reply: Do not add the two lengths. Divide by one and by the other, or by their product.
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
      return (sumprod(a, b)
          / hypot(*a) * hypot(*b))

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
reply: This divides by one length and multiplies by the other. Divide by both.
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
      long = len(a) * len(b)
      return sumprod(a, b) / long

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
reply: `len` counts the numbers: 96 each time. The length of an arrow is `hypot(*a)`.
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
      long = sum(a) * sum(b)
      return sumprod(a, b) / long

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
reply: The sum of the numbers is not the length. `hypot(*a)` is.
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
      long = hypot(a) * hypot(*b)
      return sumprod(a, b) / long

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
reply: `hypot` wants the numbers one by one. A star in front unpacks them: `hypot(*a)`.
expect:
  P03 0.63
  P21 0.48
  P37 0.45
coach: hypot\([ab]\) => `hypot` wants the numbers one by one. A star in front unpacks them: `hypot(*a)`.
coach: return sumprod\(a, b\)\s*\n => That is the dot product. It grows with the length of the vectors. Divide by both lengths.
coach: \blen\(a => `len` counts the numbers: 96 each time. The length of an arrow is `hypot(*a)`.
coach: \bsum\(a => The sum of the numbers is not the length. `hypot(*a)` is.
coach: hypot\(\*a\)\s*\+ => Do not add the two lengths. Divide by one and by the other, or by their product.
coach: /\s*hypot\(\*a\)\s*\*\s*hypot => This divides by one length and multiplies by the other. Divide by both.
coach: ^(?![\s\S]*hypot\(\*b\)) => Only one length is divided out. The other vector has a length, too.
miss: Three lines. P03, the rule about dogs, has the highest number.
hint: First the two lengths, multiplied. Then `sumprod(a, b)` divided by that.
```

# near.search Search by meaning (310)

```python body id=puppy-finds-dogs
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

pieces = load('pieces.csv')
q = vec['Q02']
pieces.sort(key=lambda p:
    -cosine(q, vec[p['id']]))
for p in pieces[:3]:
    print(p['id'], p['doc'],
          p['head'])
```

```output
P03 rules26 Animals
P01 rules24 Animals
P30 events Flower nights
```

```widget cell id=nearest-pieces
lang: python
title: The nearest pieces
task: Finish `search`: it gives the ids of the `k` pieces whose vectors have the highest cosine with the question, the best one first. The three questions are about a berry, about lunch and about a nappy.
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  def search(question, k):
      return ids[:k]

  for q in ('Q07', 'Q11', 'Q15'):
      print(q, *search(q, 3))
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  def search(question, k):
      return sorted(ids, key=lambda i:
          -cosine(vec[question],
                  vec[i]))[:k]

  for q in ('Q07', 'Q11', 'Q15'):
      print(q, *search(q, 3))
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  def search(question, k):
      return sorted(ids, key=lambda i: cosine(vec[question], vec[i]), reverse=True)[:k]

  for q in ('Q07', 'Q11', 'Q15'):
      print(q, *search(q, 3))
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  def search(question, k):
      return ids[:k]

  for q in ('Q07', 'Q11', 'Q15'):
      print(q, *search(q, 3))
reply: These are the first pieces of the file, whatever the question is. Rank them by their cosine.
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  def search(question, k):
      return sorted(ids, key=lambda i:
          cosine(vec[question],
                  vec[i]))[:k]

  for q in ('Q07', 'Q11', 'Q15'):
      print(q, *search(q, 3))
reply: `sorted` puts the smallest first, and that is the piece that fits worst. Put a minus in front.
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  def search(question, k):
      return sorted(ids, key=lambda i:
          -cosine(vec[question],
                  vec[i]))[-k:]

  for q in ('Q07', 'Q11', 'Q15'):
      print(q, *search(q, 3))
reply: With the minus in the key, the best stand in front. Take `[:k]`.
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  def search(question, k):
      return sorted(ids, key=lambda i:
          -cosine(vec[question],
                  vec[i]))

  for q in ('Q07', 'Q11', 'Q15'):
      print(q, *search(q, 3))
reply: All 49 come back now. Cut the list with `[:k]`.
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  def search(question, k):
      return [max(ids, key=lambda i:
          cosine(vec[question],
                 vec[i]))]

  for q in ('Q07', 'Q11', 'Q15'):
      print(q, *search(q, 3))
reply: That is the best one only. The search shall give `k`, so sort them.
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  def search(question, k):
      return sorted(ids, key=lambda i:
          -cosine(question,
                  vec[i]))[:k]

  for q in ('Q07', 'Q11', 'Q15'):
      print(q, *search(q, 3))
reply: `question` is an id such as `Q07`. Its numbers are `vec[question]`.
expect:
  Q07 P28 P41 P06
  Q11 P05 P41 P45
  Q15 P36 P43 P24
coach: cosine\(question => `question` is an id such as `Q07`. Its numbers are `vec[question]`.
coach: return ids\[:k\] => These are the first pieces of the file, whatever the question is. Rank them by their cosine.
coach: \bmax\(ids => That is the best one only. The search shall give `k`, so sort them.
coach: \[-k:\] => With the minus in the key, the best stand in front. Take `[:k]`.
coach: ^(?![\s\S]*\[:k\])(?![\s\S]*nlargest) => All 49 come back now. Cut the list with `[:k]`.
coach: lambda i:\s*cosine(?![\s\S]*reverse) => `sorted` puts the smallest first, and that is the piece that fits worst. Put a minus in front.
miss: Three lines. The best ones are P28 for the berry, P05 for lunch and P36 for the nappy.
hint: Like in the example: sort by minus the cosine, then take the first `k`.
```

# near.wrong Near is not true (330)

```python body id=opposites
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

text = {r['id']: r['text'] for r
        in load('pairs.csv')}
for a, b in (('S1', 'S2'),
             ('S1', 'S3')):
    print(text[b][:34])
    c = cosine(vec[a], vec[b])
    print(round(c, 2))
```

```output
Dogs are not allowed in the garden
0.8
You may bring your puppy to the pa
0.69
```

```widget cell id=codes-get-lost
lang: python
title: Codes get lost
task: Eight questions ask about a code, such as QG-1207. Finish the loop: `best` is the nearest piece, and `lost` collects the ids of the questions whose best piece is not the right one.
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  lost = []
  for q in load('questions.csv'):
      if q['kind'] != 'code':
          continue
      lost.append(q['id'])
  print(len(lost), 'lost:')
  print(*lost)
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  lost = []
  for q in load('questions.csv'):
      if q['kind'] != 'code':
          continue
      best = max(ids, key=lambda i:
          cosine(vec[q['id']], vec[i]))
      if best not in q['right']:
          lost.append(q['id'])
  print(len(lost), 'lost:')
  print(*lost)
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  lost = []
  for q in load('questions.csv'):
      if q['kind'] != 'code':
          continue
      best = max(ids, key=lambda i:
          cosine(vec[q['id']], vec[i]))
      if best not in q['right'].split():
          lost.append(q['id'])
  print(len(lost), 'lost:')
  print(*lost)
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  lost = []
  for q in load('questions.csv'):
      if q['kind'] != 'code':
          continue
      lost.append(q['id'])
  print(len(lost), 'lost:')
  print(*lost)
reply: Each question counts as lost now. First find the nearest piece with `max`, then look whether it is right.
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  lost = []
  for q in load('questions.csv'):
      if q['kind'] != 'code':
          continue
      best = max(ids, key=lambda i:
          cosine(vec[q['id']], vec[i]))
      if best in q['right']:
          lost.append(q['id'])
  print(len(lost), 'lost:')
  print(*lost)
reply: These are the questions that went well. You want the lost ones: `not in`.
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  lost = []
  for q in load('questions.csv'):
      if q['kind'] != 'code':
          continue
      best = min(ids, key=lambda i:
          cosine(vec[q['id']], vec[i]))
      if best not in q['right']:
          lost.append(q['id'])
  print(len(lost), 'lost:')
  print(*lost)
reply: `min` finds the piece that fits worst. The nearest one has the highest cosine: `max`.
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  lost = []
  for q in load('questions.csv'):
      best = max(ids, key=lambda i:
          cosine(vec[q['id']], vec[i]))
      if best not in q['right']:
          lost.append(q['id'])
  print(len(lost), 'lost:')
  print(*lost)
reply: The line about `code` is gone, so all forty questions are looked at.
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

  ids = [p['id'] for p
         in load('pieces.csv')]

  lost = []
  for q in load('questions.csv'):
      if q['kind'] != 'code':
          continue
      best = max(ids, key=lambda i:
          cosine(vec[q['id']], vec[i]))
      if best not in q['right']:
          lost.append(best)
  print(len(lost), 'lost:')
  print(*lost)
reply: Collect the id of the question, `q['id']`, not the piece.
expect:
  5 lost:
  Q31 Q32 Q33 Q34 Q35
coach: ^(?![\s\S]*'code') => The line about `code` is gone, so all forty questions are looked at.
coach: \bmin\( => `min` finds the piece that fits worst. The nearest one has the highest cosine: `max`.
coach: append\(best\) => Collect the id of the question, `q['id']`, not the piece.
coach: if best in|if best == q => These are the questions that went well. You want the lost ones: `not in`.
coach: ^(?![\s\S]*\b(max|sorted)\() => Each question counts as lost now. First find the nearest piece with `max`, then look whether it is right.
miss: Two lines: 5 questions are lost, and their ids.
hint: `max(ids, key=lambda i: cosine(vec[q['id']], vec[i]))` is the nearest piece.
```

# near.index A shelf for a million vectors (340)

```python body id=seven-groups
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

ids = [p['id'] for p
       in load('pieces.csv')]
guides = ids[::7]

def near(v, names):
    return max(names, key=lambda
        i: cosine(v, vec[i]))

groups = {g: [] for g in guides}
for i in ids:
    g = near(vec[i], guides)
    groups[g].append(i)

for g in guides:
    print(g, len(groups[g]))
```

```output
P01 9
P08 10
P15 5
P22 7
P29 4
P36 4
P43 10
```

```widget cell id=open-some-groups
lang: python
title: Open only some groups
task: Finish `quick`: it looks at the seven guides only, takes the `many` nearest ones, and gives the ids in their groups. The program prints how often the best of these is the same as the best of all, for 40 questions, and how many pieces were read.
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

  ids = [p['id'] for p
         in load('pieces.csv')]
  guides = ids[::7]

  def near(v, names):
      return max(names, key=lambda
          i: cosine(v, vec[i]))

  groups = {g: [] for g in guides}
  for i in ids:
      g = near(vec[i], guides)
      groups[g].append(i)

  asks = [q['id'] for q
          in load('questions.csv')]

  def quick(v, many):
      best = guides[:many]
      return [i for g in best
              for i in groups[g]]

  for many in (1, 2, 4, 7):
      same, read = 0, 0
      for q in asks:
          v = vec[q]
          some = quick(v, many)
          read += len(some)
          same += (near(v, some)
                   == near(v, ids))
      print(many, same,
            round(read / len(asks)))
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

  ids = [p['id'] for p
         in load('pieces.csv')]
  guides = ids[::7]

  def near(v, names):
      return max(names, key=lambda
          i: cosine(v, vec[i]))

  groups = {g: [] for g in guides}
  for i in ids:
      g = near(vec[i], guides)
      groups[g].append(i)

  asks = [q['id'] for q
          in load('questions.csv')]

  def quick(v, many):
      best = sorted(guides, key=lambda g:
          -cosine(v, vec[g]))[:many]
      return [i for g in best
              for i in groups[g]]

  for many in (1, 2, 4, 7):
      same, read = 0, 0
      for q in asks:
          v = vec[q]
          some = quick(v, many)
          read += len(some)
          same += (near(v, some)
                   == near(v, ids))
      print(many, same,
            round(read / len(asks)))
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

  ids = [p['id'] for p
         in load('pieces.csv')]
  guides = ids[::7]

  def near(v, names):
      return max(names, key=lambda
          i: cosine(v, vec[i]))

  groups = {g: [] for g in guides}
  for i in ids:
      g = near(vec[i], guides)
      groups[g].append(i)

  asks = [q['id'] for q
          in load('questions.csv')]

  def quick(v, many):
      best = sorted(guides, key=lambda g: cosine(v, vec[g]), reverse=True)[:many]
      return [i for g in best
              for i in groups[g]]

  for many in (1, 2, 4, 7):
      same, read = 0, 0
      for q in asks:
          v = vec[q]
          some = quick(v, many)
          read += len(some)
          same += (near(v, some)
                   == near(v, ids))
      print(many, same,
            round(read / len(asks)))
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

  ids = [p['id'] for p
         in load('pieces.csv')]
  guides = ids[::7]

  def near(v, names):
      return max(names, key=lambda
          i: cosine(v, vec[i]))

  groups = {g: [] for g in guides}
  for i in ids:
      g = near(vec[i], guides)
      groups[g].append(i)

  asks = [q['id'] for q
          in load('questions.csv')]

  def quick(v, many):
      best = guides[:many]
      return [i for g in best
              for i in groups[g]]

  for many in (1, 2, 4, 7):
      same, read = 0, 0
      for q in asks:
          v = vec[q]
          some = quick(v, many)
          read += len(some)
          same += (near(v, some)
                   == near(v, ids))
      print(many, same,
            round(read / len(asks)))
reply: These are the first guides of the list, whatever the question is. Sort them by their cosine with `v`.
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

  ids = [p['id'] for p
         in load('pieces.csv')]
  guides = ids[::7]

  def near(v, names):
      return max(names, key=lambda
          i: cosine(v, vec[i]))

  groups = {g: [] for g in guides}
  for i in ids:
      g = near(vec[i], guides)
      groups[g].append(i)

  asks = [q['id'] for q
          in load('questions.csv')]

  def quick(v, many):
      best = sorted(guides, key=lambda g:
          cosine(v, vec[g]))[:many]
      return [i for g in best
              for i in groups[g]]

  for many in (1, 2, 4, 7):
      same, read = 0, 0
      for q in asks:
          v = vec[q]
          some = quick(v, many)
          read += len(some)
          same += (near(v, some)
                   == near(v, ids))
      print(many, same,
            round(read / len(asks)))
reply: The farthest groups are opened now. Put a minus in front of `cosine`.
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

  ids = [p['id'] for p
         in load('pieces.csv')]
  guides = ids[::7]

  def near(v, names):
      return max(names, key=lambda
          i: cosine(v, vec[i]))

  groups = {g: [] for g in guides}
  for i in ids:
      g = near(vec[i], guides)
      groups[g].append(i)

  asks = [q['id'] for q
          in load('questions.csv')]

  def quick(v, many):
      best = sorted(guides, key=lambda g:
          -cosine(v, vec[g]))
      return [i for g in best
              for i in groups[g]]

  for many in (1, 2, 4, 7):
      same, read = 0, 0
      for q in asks:
          v = vec[q]
          some = quick(v, many)
          read += len(some)
          same += (near(v, some)
                   == near(v, ids))
      print(many, same,
            round(read / len(asks)))
reply: All groups are opened, so nothing is saved. Cut the list with `[:many]`.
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

  ids = [p['id'] for p
         in load('pieces.csv')]
  guides = ids[::7]

  def near(v, names):
      return max(names, key=lambda
          i: cosine(v, vec[i]))

  groups = {g: [] for g in guides}
  for i in ids:
      g = near(vec[i], guides)
      groups[g].append(i)

  asks = [q['id'] for q
          in load('questions.csv')]

  def quick(v, many):
      best = sorted(guides, key=lambda g:
          -cosine(v, vec[g]))[:1]
      return [i for g in best
              for i in groups[g]]

  for many in (1, 2, 4, 7):
      same, read = 0, 0
      for q in asks:
          v = vec[q]
          some = quick(v, many)
          read += len(some)
          same += (near(v, some)
                   == near(v, ids))
      print(many, same,
            round(read / len(asks)))
reply: One group is opened each time. Take as many as `many` says.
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

  ids = [p['id'] for p
         in load('pieces.csv')]
  guides = ids[::7]

  def near(v, names):
      return max(names, key=lambda
          i: cosine(v, vec[i]))

  groups = {g: [] for g in guides}
  for i in ids:
      g = near(vec[i], guides)
      groups[g].append(i)

  asks = [q['id'] for q
          in load('questions.csv')]

  def quick(v, many):
      best = sorted(guides, key=lambda g:
          -cosine(v, vec[g]))[:many]
      return best

  for many in (1, 2, 4, 7):
      same, read = 0, 0
      for q in asks:
          v = vec[q]
          some = quick(v, many)
          read += len(some)
          same += (near(v, some)
                   == near(v, ids))
      print(many, same,
            round(read / len(asks)))
reply: These are the guides alone. Give all ids that stand in their groups.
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

  ids = [p['id'] for p
         in load('pieces.csv')]
  guides = ids[::7]

  def near(v, names):
      return max(names, key=lambda
          i: cosine(v, vec[i]))

  groups = {g: [] for g in guides}
  for i in ids:
      g = near(vec[i], guides)
      groups[g].append(i)

  asks = [q['id'] for q
          in load('questions.csv')]

  def quick(v, many):
      best = [near(v, guides)]
      return [i for g in best
              for i in groups[g]]

  for many in (1, 2, 4, 7):
      same, read = 0, 0
      for q in asks:
          v = vec[q]
          some = quick(v, many)
          read += len(some)
          same += (near(v, some)
                   == near(v, ids))
      print(many, same,
            round(read / len(asks)))
reply: Only one group is opened, whatever `many` says. Sort `guides`, and cut with `[:many]`.
expect:
  1 19 7
  2 27 16
  4 36 29
  7 40 49
coach: \[\s*near\( => Only one group is opened, whatever `many` says. Sort `guides`, and cut with `[:many]`.
coach: best = guides\[:many\] => These are the first guides of the list, whatever the question is. Sort them by their cosine with `v`.
coach: lambda g:\s*cosine(?![\s\S]*reverse=True) => The farthest groups are opened now. Put a minus in front of `cosine`.
coach: \[:1\] => One group is opened each time. Take as many as `many` says.
coach: return best\s*\n => These are the guides alone. Give all ids that stand in their groups.
coach: ^(?![\s\S]*\[:many\]) => All groups are opened, so nothing is saved. Cut the list with `[:many]`.
miss: Four lines: how many groups are opened, for how many of 40 questions the best piece is the same, and the pieces read. With all 7 groups, it is 40 of 40.
hint: Sort `guides` by minus the cosine with `v`, and cut with `[:many]`.
```

# near.own Count your own numbers (300)

```python body id=three-letters-each
import re
from zlib import crc32

def bits(text):
    out = []
    t = text.lower()
    for w in re.split(r'\W+', t):
        w = f'<{w}>'
        for i in range(2, len(w)):
            out.append(w[i-2:i+1])
    return out

def place(b):
    return crc32(b.encode()) % 512

def count(text):
    v = [0] * 512
    for b in bits(text):
        v[place(b)] += 1
    return v

print(*bits('tripod'))
print(*bits('tripods'))
print(sum(count('tripods')))
```

```output
<tr tri rip ipo pod od>
<tr tri rip ipo pod ods ds>
7
```

```widget cell id=own-vectors
lang: python
title: Numbers without a model
task: Finish `count`: it makes a vector of 512 numbers from a text. Each bit of three letters has a number, `place(b)`, and adds 1 there. The second question has a spelling mistake, and the third uses other words.
code:
  import re
  from zlib import crc32
  from math import hypot, sumprod

  def bits(text):
      out = []
      t = text.lower()
      for w in re.split(r'\W+', t):
          w = f'<{w}>'
          for i in range(2, len(w)):
              out.append(w[i-2:i+1])
      return out

  def place(b):
      return crc32(b.encode()) % 512

  def count(text):
      v = [0] * 512
      v[0] = 1
      return v

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  rule = 'Tripods are not allowed.'
  asks = ['May I use a tripod?',
          'May I use a trypod?',
          'And my camera stand?']
  for text in asks:
      c = cosine(count(rule),
                 count(text))
      print(round(c, 2), text)
key:
  import re
  from zlib import crc32
  from math import hypot, sumprod

  def bits(text):
      out = []
      t = text.lower()
      for w in re.split(r'\W+', t):
          w = f'<{w}>'
          for i in range(2, len(w)):
              out.append(w[i-2:i+1])
      return out

  def place(b):
      return crc32(b.encode()) % 512

  def count(text):
      v = [0] * 512
      for b in bits(text):
          v[place(b)] += 1
      return v

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  rule = 'Tripods are not allowed.'
  asks = ['May I use a tripod?',
          'May I use a trypod?',
          'And my camera stand?']
  for text in asks:
      c = cosine(count(rule),
                 count(text))
      print(round(c, 2), text)
accept:
  import re
  from zlib import crc32
  from math import hypot, sumprod

  def bits(text):
      out = []
      t = text.lower()
      for w in re.split(r'\W+', t):
          w = f'<{w}>'
          for i in range(2, len(w)):
              out.append(w[i-2:i+1])
      return out

  def place(b):
      return crc32(b.encode()) % 512

  def count(text):
      v = [0] * 512
      for b in bits(text):
          k = place(b)
          v[k] = v[k] + 1
      return v

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  rule = 'Tripods are not allowed.'
  asks = ['May I use a tripod?',
          'May I use a trypod?',
          'And my camera stand?']
  for text in asks:
      c = cosine(count(rule),
                 count(text))
      print(round(c, 2), text)
reject:
  import re
  from zlib import crc32
  from math import hypot, sumprod

  def bits(text):
      out = []
      t = text.lower()
      for w in re.split(r'\W+', t):
          w = f'<{w}>'
          for i in range(2, len(w)):
              out.append(w[i-2:i+1])
      return out

  def place(b):
      return crc32(b.encode()) % 512

  def count(text):
      v = [0] * 512
      v[0] = 1
      return v

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  rule = 'Tripods are not allowed.'
  asks = ['May I use a tripod?',
          'May I use a trypod?',
          'And my camera stand?']
  for text in asks:
      c = cosine(count(rule),
                 count(text))
      print(round(c, 2), text)
reply: Every text gets the same vector now, so all are equal. Go through `bits(text)`.
reject:
  import re
  from zlib import crc32
  from math import hypot, sumprod

  def bits(text):
      out = []
      t = text.lower()
      for w in re.split(r'\W+', t):
          w = f'<{w}>'
          for i in range(2, len(w)):
              out.append(w[i-2:i+1])
      return out

  def place(b):
      return crc32(b.encode()) % 512

  def count(text):
      v = [0] * 512
      for b in text.split():
          v[place(b)] += 1
      return v

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  rule = 'Tripods are not allowed.'
  asks = ['May I use a tripod?',
          'May I use a trypod?',
          'And my camera stand?']
  for text in asks:
      c = cosine(count(rule),
                 count(text))
      print(round(c, 2), text)
reply: These are whole words. Then `tripod` and `Tripods` share nothing. Use `bits(text)`.
reject:
  import re
  from zlib import crc32
  from math import hypot, sumprod

  def bits(text):
      out = []
      t = text.lower()
      for w in re.split(r'\W+', t):
          w = f'<{w}>'
          for i in range(2, len(w)):
              out.append(w[i-2:i+1])
      return out

  def place(b):
      return crc32(b.encode()) % 512

  def count(text):
      v = [0] * 512
      for b in bits(text):
          v[len(b)] += 1
      return v

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  rule = 'Tripods are not allowed.'
  asks = ['May I use a tripod?',
          'May I use a trypod?',
          'And my camera stand?']
  for text in asks:
      c = cosine(count(rule),
                 count(text))
      print(round(c, 2), text)
reply: All bits have three letters, so they all land in one place. Use `place(b)`.
reject:
  import re
  from zlib import crc32
  from math import hypot, sumprod

  def bits(text):
      out = []
      t = text.lower()
      for w in re.split(r'\W+', t):
          w = f'<{w}>'
          for i in range(2, len(w)):
              out.append(w[i-2:i+1])
      return out

  def place(b):
      return crc32(b.encode()) % 512

  def count(text):
      v = [0] * 512
      for b in text:
          v[place(b)] += 1
      return v

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  rule = 'Tripods are not allowed.'
  asks = ['May I use a tripod?',
          'May I use a trypod?',
          'And my camera stand?']
  for text in asks:
      c = cosine(count(rule),
                 count(text))
      print(round(c, 2), text)
reply: That goes letter by letter, and all texts share letters. Use `bits(text)`.
reject:
  import re
  from zlib import crc32
  from math import hypot, sumprod

  def bits(text):
      out = []
      t = text.lower()
      for w in re.split(r'\W+', t):
          w = f'<{w}>'
          for i in range(2, len(w)):
              out.append(w[i-2:i+1])
      return out

  def place(b):
      return crc32(b.encode()) % 512

  def count(text):
      v = [0] * 512
      for b in bits(text):
          v[place(b)] += 1
          return v

  def cosine(a, b):
      long = hypot(*a) * hypot(*b)
      return sumprod(a, b) / long

  rule = 'Tripods are not allowed.'
  asks = ['May I use a tripod?',
          'May I use a trypod?',
          'And my camera stand?']
  for text in asks:
      c = cosine(count(rule),
                 count(text))
      print(round(c, 2), text)
reply: `return` stands in the loop: only the first bit is counted.
expect:
  0.3 May I use a tripod?
  0.12 May I use a trypod?
  0.0 And my camera stand?
coach: v\[0\] = 1 => Every text gets the same vector now, so all are equal. Go through `bits(text)`.
coach: \n        return v => `return` stands in the loop: only the first bit is counted.
coach: in text\.split\(\)|in text\.lower\(\)\.split => These are whole words. Then `tripod` and `Tripods` share nothing. Use `bits(text)`.
coach: for \w+ in text: => That goes letter by letter, and all texts share letters. Use `bits(text)`.
coach: v\[len\( => All bits have three letters, so they all land in one place. Use `place(b)`.
miss: Three lines: 0.3, 0.12 and 0.0. The spelling mistake costs more than half, but something is left. The camera stand gets nothing.
hint: A loop over `bits(text)`; in it, one line with `+= 1`.
```

# near.kinds Who wins where? (290)

```python body id=a-tie-on-top
import csv

def load(name):
    with open(name) as f:
        return list(
            csv.DictReader(f))

ranks = load('ranks.csv')
for r in ranks[1:5]:
    print(r['id'], '|',
          r['words'][:7], '|',
          r['meaning'][:7])
```

```output
Q02 | P05 | P03 P01
Q03 | P25 | P25 P24
Q04 | P22 P47 | P22 P23
Q05 | P15 P34 | P17 P13
```

```widget cell id=by-kind-of-question
lang: python
title: One table for each kind
task: Finish `share`: how many questions of one kind have the right piece at place 1, and how many such questions are there? The table shows words first, then meaning.
code:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = load('questions.csv')

  def share(way, kind):
      mine = asks
      hits = 0
      for q in mine:
          r = ranks[q['id']][way]
          if r[:3] == q['right']:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind))
key:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = load('questions.csv')

  def share(way, kind):
      mine = [q for q in asks
              if q['kind'] == kind]
      hits = 0
      for q in mine:
          r = ranks[q['id']][way]
          if r[:3] == q['right']:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind))
accept:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = load('questions.csv')

  def share(way, kind):
      mine = []
      for q in asks:
          if q['kind'] == kind:
              mine.append(q)
      hits = 0
      for q in mine:
          r = ranks[q['id']][way]
          if r[:3] == q['right']:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind))
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = load('questions.csv')

  def share(way, kind):
      mine = asks
      hits = 0
      for q in mine:
          r = ranks[q['id']][way]
          if r[:3] == q['right']:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind))
reply: Every kind gets the same line. Keep only the questions whose `q['kind']` is the `kind` that was given.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = load('questions.csv')

  def share(way, kind):
      mine = [q for q in asks
              if q['kind'] != kind]
      hits = 0
      for q in mine:
          r = ranks[q['id']][way]
          if r[:3] == q['right']:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind))
reply: These are all the other kinds. Compare with `==`.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = load('questions.csv')

  def share(way, kind):
      mine = [q for q in asks
              if q['kind'] == kind]
      hits = 0
      for q in mine:
          r = ranks[q['id']][way]
          if r[:3] == q['right']:
              hits += 1
      n = len(asks)
      return f'{hits} of {n}'

  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind))
reply: All forty questions are counted. Count those of the kind only.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = load('questions.csv')

  def share(way, kind):
      mine = [q['id'] for q in asks
              if q['kind'] == kind]
      hits = 0
      for q in mine:
          r = ranks[q['id']][way]
          if r[:3] == q['right']:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind))
reply: The loop below needs the whole row, not the id alone: `[q for q in asks if ...]`.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = load('questions.csv')

  def share(way, kind):
      mine = [q for q in asks
              if q['kind'] == kind]
      hits = 0
      for q in mine:
          r = ranks[q['id']]['words']
          if r[:3] == q['right']:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind))
reply: Both columns look at the same search now. Use `way`.
expect:
  meaning 3 of 11 8 of 11
  code 8 of 8 3 of 8
  words 6 of 7 7 of 7
  version 0 of 5 1 of 5
coach: \]\['(words|meaning)'\] => Both columns look at the same search now. Use `way`.
coach: !=\s*kind\s*\] => These are all the other kinds. Compare with `==`.
coach: \[q\['id'\] for => The loop below needs the whole row, not the id alone: `[q for q in asks if ...]`.
coach: len\(asks\) => All forty questions are counted. Count those of the kind only.
coach: mine = asks => Every kind gets the same line. Keep only the questions whose `q['kind']` is the `kind` that was given.
miss: Four lines. Words win for codes, meaning wins for meaning.
hint: A list with an `if`: `[q for q in asks if ...]`.
```
