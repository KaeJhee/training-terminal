# near.place A place for a meaning (400)

```widget scene id=a-map-of-meaning
title: Neighbours by meaning
step: Imagine a map of squares. A program gives each text a place on it. The rule about dogs lands on square 6.
  grid map 5x5 at=1,1
  tile dogs "square 6" new
step: "Puppy" lands beside it. The two words look nothing alike, but people use them in the same kinds of sentences.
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

  # Your part: this function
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
      steps = [x - y for x y in zip(a, b)]
      return hypot(*steps)

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
reply: Behind `for`, a comma stands between two names.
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
      steps = [x, y for x, y in zip(a, b)]
      return hypot(*steps)

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
reply: The list wants one thing for each pair: the difference of the two.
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
      steps = [x - y for x, y in a, b]
      return hypot(*steps)

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
reply: A comma does not make pairs. `zip(a, b)` does: the first of each, the second of each, and so on.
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
      steps = [a - b]
      return hypot(*steps)

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
reply: Python cannot take one whole list away from another. Go pair by pair, with `zip(a, b)`.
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
      steps = [(x - y) ** 2 for x, y in zip(a, b)]
      return hypot(*steps)

  dogs = vec['P03']
  for name in ('Q02', 'Q38', 'Q23'):
      way = far(vec[name], dogs)
      print(name, round(way))
reply: `hypot` squares each step itself, so do not square them before.
expect:
  Q02 86
  Q38 89
  Q23 106
coach: print\(\s*\*?(steps|x\b|y\b|a\b|b\b|zip|list) => It helps to look. Now take this `print` out again, for the task wants three lines only.
coach: zip\(\s*\* => `zip` wants the two lists whole, without a star. The star is for `hypot`.
coach: \{\s*[a-z]\s*-|\bset\( => A set keeps each number only once, but two equal steps are still two steps. Take a list, with square brackets.
coach: a\[0\]\s*-\s*b\[0\]\s+for => This takes the first pair again and again. Use the names behind `for`: `x - y`.
coach: \b[ab]\[(\w)\][^\n]*for \1 in [ab]\b => `for x in a` gives the numbers of `a`, and not their places in the list. `zip(a, b)` brings the pairs.
coach: \b[ab]\[\s*\d*\s*:\s*\d*\s*\] => Not all directions are in it. A place here has 96 numbers, and all of them count.
coach: for [^\n]*\n[\s\S]*\n {4}steps\.append => `append` stands outside the loop, so it keeps the last step only. Move it in.
coach: =\s*\[\s*a\[0\]\s*-\s*b\[0\]\s*\]\s*return hypot => That is the way in one direction only. A place here has 96 numbers, and all of them count.
coach: [\[(=]\s*a\s*-\s*b\b => Python cannot take one whole list away from another. Go pair by pair, with `zip(a, b)`.
coach: in\s+[(]?\s*a\s*,\s*b\b => A comma does not make pairs. `zip(a, b)` does: the first of each, the second of each, and so on.
coach: in\s+a\s+for\b => Two `for` bring each number of `a` together with each number of `b`. Only those at the same place belong together: `zip(a, b)`.
coach: zip\(\s*(\w+)\s*,\s*\1\s*\) => This pairs a list with itself, so there is no difference. Pair `a` with `b`.
coach: \b([a-z])\s*-\s*\1\b => A number minus itself is always 0. Take the number of `b` away from the number of `a`.
coach: hypot\(\*a\)\s*-\s*hypot\(\*b\)|\babs\(\s*hypot => That compares how long the two are, not where they point. Take the numbers away one by one.
coach: hypot\(\s*\*a\s*, => That puts the two rows behind each other. A distance needs the differences between them.
coach: hypot\(\s*\w+\[ => That hands one step to `hypot`. It wants all of them: `hypot(*steps)`.
coach: hypot\((?!\s*\*) => `hypot` wants the numbers one by one. The star in front unpacks the list: `hypot(*steps)`.
coach: \n {4}hypot\( => The function hands nothing back. Put `return` in front of `hypot`.
coach: return\s+(steps|\[|zip) => These are the steps, not the way. `hypot(*steps)` makes one distance of a whole list.
coach: def far[\s\S]*\n {8}return => `return` stands in the loop, so the function ends after the first step. Move it to the left.
coach: def far[\s\S]*\n {8}steps\s*= => Each round writes over the step before. Make the list once, above the loop, and use `append`.
coach: range\(\s*(?!96\b)\d+\s*\) => Not all directions are looked at. A place here has 96 numbers, and all of them count.
coach: steps\s*=\s*(\[\s*|list\(\s*)?zip => `zip` makes pairs, and a pair is no step yet. Take one number of it away from the other.
coach: \*\*\s*2[\s\S]*hypot\(\s*\* => `hypot` squares each step itself, so do not square them before.
coach: \*\*\s*2 => These are squares. In the end you need the root, and `hypot(*steps)` does both.
coach: \b[a-z]\s*\+\s*[a-z]\b(?!\()|\]\s*\+\s*b\[ => For a distance you take one number away from the other: `x - y`.
coach: \b[a-z]\s*\*\s*[a-z]\s+for|\]\s*\*\s*b\[ => That multiplies the two. For a distance you take one number away from the other.
coach: sum\([^\n]*\n?[^\n]*\babs\( => That is a distance, too: the way along the streets, and not the straight one. Use `hypot`.
coach: \bsum\( => In a sum, a step to the left takes away a step to the right. `hypot` squares them first.
coach: \bmax\( => That is one step, the longest. The way is made of all 96: `hypot(*steps)`.
coach: /\s*(len|96) => No mean is needed. `hypot(*steps)` is the distance already.
coach: ^(?![\s\S]*zip\()[\s\S]*\ba\[\d+\] => Not all directions are in it yet. A place here has 96 numbers, and all of them count.
syntax: for\s+[a-z]\s+[a-z]\s+in => Behind `for`, a comma stands between two names.
syntax: \[\s*[a-z]\s*,\s*[a-z]\s+for => The list wants one thing for each pair: the difference of the two.
syntax: in\s+a\s*,\s*b\b => A comma does not make pairs. `zip(a, b)` does: the first of each, the second of each, and so on.
miss: Three lines. The two questions about dogs stand closer than the one about the gates. All 96 differences go into `hypot`, once each.
hint: `zip(a, b)` gives pairs of numbers. The list wants `x - y` for each pair.
```

# near.cosine The angle, not the length (340)

```python body id=three-arrows
from math import hypot, sumprod

a = [3, 1]
print(a, round(hypot(*a), 2))

for b in ([6, 2], [1, 3],
          [-1, 3]):
    print(b, round(hypot(*b), 2),
          sumprod(a, b))
```

```output
[3, 1] 3.16
[6, 2] 6.32 20
[1, 3] 3.16 6
[-1, 3] 3.16 0
```

```widget cell id=finish-the-cosine
lang: python
title: Finish the cosine
task: Finish `cosine`, for any two arrows `a` and `b`. So far it gives only the dot product. The last step is missing: divide by both lengths, as in the text above. The loop asks which piece fits "Can I bring my puppy?". The last line compares two arrows with the same direction, one twice as long as the other.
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

  # Your part: this function
  def cosine(a, b):
      return sumprod(a, b)

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
  print(cosine([3, 4], [6, 8]))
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
  print(cosine([3, 4], [6, 8]))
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
  print(cosine([3, 4], [6, 8]))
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
  print(cosine([3, 4], [6, 8]))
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
  print(cosine([3, 4], [6, 8]))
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
  print(cosine([3, 4], [6, 8]))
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
  print(cosine([3, 4], [6, 8]))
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
  print(cosine([3, 4], [6, 8]))
reply: `len` counts how many numbers stand in the list. The length of an arrow is `hypot(*a)`.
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
  print(cosine([3, 4], [6, 8]))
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
  print(cosine([3, 4], [6, 8]))
reply: `hypot` wants the numbers one by one. A star in front unpacks them: `hypot(*a)`.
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
      long = hypot(*a) * hypot(*a)
      return sumprod(a, b) / long

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
  print(cosine([3, 4], [6, 8]))
reply: The same arrow is measured twice. The other one has a length of its own.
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
      return sumprod(a, b) / (hypot(*a) * hypot(*b)

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
  print(cosine([3, 4], [6, 8]))
reply: One bracket is still open. Each `(` needs its `)`.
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
      return sumprod(a, b) / hypot(*a) hypot(*b)

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
  print(cosine([3, 4], [6, 8]))
reply: A sign is missing between the two lengths. Multiply them, or divide by one and then by the other.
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
      sumprod(a, b) / long

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
  print(cosine([3, 4], [6, 8]))
reply: The function hands nothing back. Put `return` in front of the last line.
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
      return long / sumprod(a, b)

  q = vec['Q02']
  for p in ('P03', 'P21', 'P37'):
      c = cosine(q, vec[p])
      print(p, round(c, 2))
  print(cosine([3, 4], [6, 8]))
reply: This stands upside down. The dot product goes in front, and the lengths divide it.
expect:
  P03 0.63
  P21 0.48
  P37 0.45
  1.0
coach: return\s+round\( => This rounds to whole numbers, and then most pieces look the same. The program rounds when it prints.
coach: hypot\(\s*\*\s*[(\[] => That is the way from one place to the other, as on the page before. Here the angle counts: the dot product, divided by both lengths.
coach: \bsum\(\s*a\s*\)\s*\*\s*sum\(\s*b\s*\)[\s\S]*hypot => For the dot product, first multiply in pairs, and then add. `sumprod(a, b)` does both.
coach: return sumprod\(a, b\)\s*\n {4}\S => The first `return` ends the function, so nothing below it runs. Take that one out.
coach: /\s*[(]?\s*\d => A fixed number fits one certain arrow. Measure each one: `hypot(*a)` and `hypot(*b)`.
coach: sumprod\(\s*\* => `sumprod` wants the two lists whole, without a star. The star is for `hypot`.
coach: hypot\(\s*[ab]\s*[,)] => `hypot` wants the numbers one by one. A star in front unpacks them: `hypot(*a)`.
coach: hypot\(\s*\*q\b => `q` is one certain question. Inside the function the two arrows are called `a` and `b`.
coach: hypot\(\s*\*a\s*, => That makes one long arrow of both. Each has a length of its own: `hypot(*a)` and `hypot(*b)`.
coach: \n {4}(sumprod|hypot|long\s*/) => The function hands nothing back. Put `return` in front of the last line.
coach: \blen\(\s*[ab] => `len` counts how many numbers stand in the list. The length of an arrow is `hypot(*a)`.
coach: \bsum\(\s*[ab]\s*\) => The sum of the numbers is not the length. `hypot(*a)` is.
coach: \bmax\(\s*[ab] => The largest number is not the length. `hypot(*a)` is.
coach: /\s*[(]?\s*[ab]\b => Python cannot divide by a whole list. Divide by its length, `hypot(*a)`, and by the other length.
coach: hypot\(\s*\*(\w)\s*\)\s*[*/]\s*hypot\(\s*\*\1\s*\) => The same arrow is measured twice. The other one has a length of its own.
coach: hypot\(\*[ab]\)\s*\+ => Do not add the two lengths. Divide by one and by the other, or by their product.
coach: /\s*hypot\(\*[ab]\)\s*\*\s*hypot => This divides by one length and multiplies by the other. Divide by both.
coach: // => Two strokes, `//`, cut off all that stands behind the point. Divide with one: `/`.
coach: (long|hypot\(\*[ab]\))\s*/\s*sumprod => This stands upside down. The dot product goes in front, and the lengths divide it.
coach: long\s*\*\*|long\s*\*\s*long => That divides by the lengths more than once. Each of the two counts one time.
coach: sumprod\(a, b\)\s*\*|\*\s*sumprod|sumprod\(a, b\)\s*- => Divide by the lengths. Then a long arrow no longer counts for more than a short one.
coach: ^(?![\s\S]*sumprod\()(?![\s\S]*\bzip\() => The lengths alone do not say where the arrows point. Divide the dot product, `sumprod(a, b)`, by them.
coach: ^(?![\s\S]*/) => That is the dot product. It grows with the length of the vectors. Divide by both lengths.
coach: ^(?![\s\S]*hypot\(\*b\))[\s\S]*hypot\(\*a\)|^(?![\s\S]*hypot\(\*a\))[\s\S]*hypot\(\*b\) => Only one length is divided out. The other vector has a length, too.
syntax: /\s*\(\s*hypot\([^\n)]*\)\s*\*\s*hypot\([^\n)]*\)\s*\n => One bracket is still open. Each `(` needs its `)`.
syntax: \)\s+hypot\( => A sign is missing between the two lengths. Multiply them, or divide by one and then by the other.
miss: Four lines. P03, the rule about dogs, has the highest number. The last line is 1.0, for those two arrows point the same way.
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
task: Finish `search`: it gives the ids of the `k` pieces whose vectors have the highest cosine with the question, the best one first. It hands back ids alone, such as `P05`, and not whole rows. The program wants three pieces for the question about a berry, two for the one about lunch, and one for the one about a nappy.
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

  # Your part: this function
  def search(question, k):
      return ids[:k]

  for ask, k in (('Q07', 3),
          ('Q11', 2), ('Q15', 1)):
      print(ask, *search(ask, k))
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
      q = vec[question]
      return sorted(ids,
          key=lambda i:
          -cosine(q, vec[i]))[:k]

  for ask, k in (('Q07', 3),
          ('Q11', 2), ('Q15', 1)):
      print(ask, *search(ask, k))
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

  for ask, k in (('Q07', 3),
          ('Q11', 2), ('Q15', 1)):
      print(ask, *search(ask, k))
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

  for ask, k in (('Q07', 3),
          ('Q11', 2), ('Q15', 1)):
      print(ask, *search(ask, k))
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

  for ask, k in (('Q07', 3),
          ('Q11', 2), ('Q15', 1)):
      print(ask, *search(ask, k))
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

  for ask, k in (('Q07', 3),
          ('Q11', 2), ('Q15', 1)):
      print(ask, *search(ask, k))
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

  for ask, k in (('Q07', 3),
          ('Q11', 2), ('Q15', 1)):
      print(ask, *search(ask, k))
reply: Nothing cuts the list yet. Keep the best ones with `[:k]`.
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

  for ask, k in (('Q07', 3),
          ('Q11', 2), ('Q15', 1)):
      print(ask, *search(ask, k))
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

  for ask, k in (('Q07', 3),
          ('Q11', 2), ('Q15', 1)):
      print(ask, *search(ask, k))
reply: `question` is an id such as `Q07`. Its numbers are `vec[question]`.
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
                  vec[i]))[:3]

  for ask, k in (('Q07', 3),
          ('Q11', 2), ('Q15', 1)):
      print(ask, *search(ask, k))
reply: This cuts at a fixed number. Take as many as `k` says.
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
                  vec[i])[:k]

  for ask, k in (('Q07', 3),
          ('Q11', 2), ('Q15', 1)):
      print(ask, *search(ask, k))
reply: A bracket of `sorted` is still open. Close it in front of `[:k]`.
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
                 vec[i]))[-k:]

  for ask, k in (('Q07', 3),
          ('Q11', 2), ('Q15', 1)):
      print(ask, *search(ask, k))
reply: Here the best piece comes last. Sort the other way round, with a minus in front of `cosine`, and take `[:k]`.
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
      return sorted(vec, key=lambda i:
          -cosine(vec[question],
                  vec[i]))[:k]

  for ask, k in (('Q07', 3),
          ('Q11', 2), ('Q15', 1)):
      print(ask, *search(ask, k))
reply: `vec` holds the questions and the loose sentences, too. Rank `ids`: these are the pieces alone.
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
      sorted(ids, key=lambda i:
          -cosine(vec[question],
                  vec[i]))[:k]

  for ask, k in (('Q07', 3),
          ('Q11', 2), ('Q15', 1)):
      print(ask, *search(ask, k))
reply: The function hands nothing back. Put `return` in front.
expect:
  Q07 P28 P41 P06
  Q11 P05 P41
  Q15 P36
coach: def search(?![\s\S]*(load\(|pieces\s*=))[\s\S]*\bpieces\b => There is no list `pieces` in this program. Rank `ids`, with `vec[i]`.
coach: def search[\s\S]*cosine\([^\n]*[<>] => A fixed limit does not sort the pieces, and it knows nothing about `k`. Sort `ids` by the cosine, then cut.
coach: \[:\s*k\s*[-+] => `[:k]` stops in front of place `k`. A list begins at 0, so that is `k` pieces already.
coach: lambda \w+:\s*-?\s*hypot\( => That is the length of a piece, and it knows nothing about the question. Sort by `cosine`.
coach: \bq\s*=\s*question\b(?![\s\S]*vec\[q\]) => `question` is an id such as `Q07`. Its numbers are `vec[question]`.
coach: vec\[ids\] => `ids` is the whole list. `lambda` gets one id at a time, so take `vec[i]`.
coach: (sorted\(\s*ids\b|\bids\.sort\()[^\n]*\n?[^\n]*\n?[^\n]*vec\[\w+\[['\"]id['\"]\]\] => `ids` holds the ids alone, not whole rows. `vec[i]` is enough.
coach: def search[\s\S]*\[['\"](head|doc|text)['\"]\]\s+for => The program wants the ids. Take `p['id']` of each row.
coach: def search(?![\s\S]*\breturn\b) => The function hands nothing back. Put `return` in front.
coach: def search(?![\s\S]*(append\(\s*\w+\[['\"]id['\"]\]|\[['\"]id['\"]\]\s+for\b))[\s\S]*vec\[\w+\[['\"]id['\"]\]\] => These are whole rows, and the program wants ids. Rank `ids`, with `vec[i]`, or take `p['id']` of each row at the end.
coach: def search[\s\S]*\n {8}return\b => `return` stands in the loop, so the function ends after the first piece. Move it to the left.
coach: \(\s*\w+\s*,\s*-?\s*cosine\( => In this pair the id stands in front, so the sort goes by the id. Put the cosine in front, or sort `ids` with a `key`.
coach: def search(?![\s\S]*(for (?!ask\b)\w+, \w+ in|\[1\]))[\s\S]*\(\s*-?\s*cosine\([^\n]*\)\s*,\s*\w+\s*\) => Each thing in this list is a pair: a cosine and an id. Hand back the ids alone: `[i for c, i in ...]`.
coach: (cosine|sumprod)\(\s*question|,\s*question\s*\)\s*\) => `question` is an id such as `Q07`. Its numbers are `vec[question]`.
coach: (cosine|sumprod)\(([^()\n]*,)?\s*i\s*[,)] => `i` is an id such as `P05`. Its numbers are `vec[i]`.
coach: ^(?![\s\S]*\bq\s*=)[\s\S]*(cosine\(\s*q\b|vec\[q\])|vec\[(ask|['\"]\w+['\"])\] => Inside the function the question is called `question`. Its numbers are `vec[question]`.
coach: cosine\(\s*vec\[(\w+)\]\s*,\s*vec\[\1\] => This compares a text with itself. Compare the question with each piece.
coach: key\s*=\s*-?\s*cosine => `key` wants a small function that takes one id: `lambda i: ...`.
coach: sorted\(\s*vec\b|\bin vec\b => `vec` holds the questions and the loose sentences, too. Rank `ids`: these are the pieces alone.
coach: =\s*ids\.sort\(|return\s+ids\.sort\( => `sort` changes the list and hands nothing back. Use `sorted(...)`, which gives a new list.
coach: \n {4}(sorted\(|nlargest\(|\w+\[:k\]) => The function hands nothing back. Put `return` in front.
coach: ids\[:k\]\s*, => This takes the first `k` of the file and sorts only those. Sort all pieces first, then cut.
coach: ^(?![\s\S]*\.sort\()[\s\S]*return ids\[:k\] => These are the first pieces of the file, whatever the question is. Rank them by their cosine.
coach: \bmax\(\s*ids => That is the best one only. The search shall give `k`, so sort them.
coach: vec\[\w+\]\s*\)\s*\[:k\]\s*\) => `[:k]` stands inside the brackets of `sorted`, so it cuts a number. It belongs behind them.
coach: :\s*-\s*cosine[\s\S]*reverse\s*=\s*True => The minus turns the order round, and `reverse=True` turns it back. Take one of the two.
coach: :\s*-\s*cosine[\s\S]*\[-k:\] => With the minus in the key, the best stand in front. Take `[:k]`.
coach: \[-k:\] => Here the best piece comes last. Sort the other way round, with a minus in front of `cosine`, and take `[:k]`.
coach: \[k:\] => `[k:]` throws the first `k` away and keeps the rest. Take `[:k]`.
coach: \[k\] => `[k]` takes a single id out of the list. A slice has a colon: `[:k]`.
coach: \[\s*1\s*: => A list begins at place 0, so `[1:` leaves out the best piece.
coach: \[\s*:\s*\d+\s*\] => This cuts at a fixed number. Take as many as `k` says.
coach: sorted\(\s*ids\s*\) => Without a `key`, `sorted` goes by the letters of the ids. Let it go by the cosine.
coach: append\(\s*cosine|\[\s*-?\s*cosine\([^\n]*for\b => A list of cosines does not say which piece each belongs to. Sort the ids, with the cosine as `key`.
coach: :\s*-?\s*sumprod => That is the dot product. Our vectors are rounded, so their lengths differ a little. Use `cosine`.
coach: ^(?![\s\S]*\[:k\])(?![\s\S]*nlargest) => Nothing cuts the list yet. Keep the best ones with `[:k]`.
coach: :\s*(abs\(\s*)?cosine(?![\s\S]*reverse\s*=\s*True) => `sorted` puts the smallest first, and that is the piece that fits worst. Put a minus in front.
syntax: vec\[\w+\]\s*\)\s*\[:k\] => A bracket of `sorted` is still open. Close it in front of `[:k]`.
miss: Three lines, with three pieces, two and one. The best are P28 for the berry, P05 for lunch and P36 for the nappy.
hint: Rank `ids`, not rows: `sorted(ids, key=lambda i: ...)`, with minus the cosine. Then take the first `k`.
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

for b in ('S2', 'S3'):
    c = cosine(vec['S1'], vec[b])
    print('S1', b, round(c, 2))
```

```output
S1 S2 0.8
S1 S3 0.69
```

```widget cell id=codes-get-lost
lang: python
title: Codes get lost
task: Eight questions ask about a code, such as QG-1207. Finish the loop. `best` is the nearest piece: the one of `ids` with the highest cosine. The right piece stands in the row of the question, in `q['right']`. `lost` collects the ids of the questions whose best piece is another one.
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
  # Your part: this loop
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
      v = vec[q['id']]
      best = max(ids, key=lambda i:
          cosine(v, vec[i]))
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
reply: Nobody looks for the nearest piece yet. Find it with `max`, then ask whether it is the right one.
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
reply: The line about `code` is gone. Put it back, for the task is about those eight questions.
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
reply: Collect the id of the question, `q['id']`, and nothing else.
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
      if best = q['right']:
          lost.append(q['id'])
  print(len(lost), 'lost:')
  print(*lost)
reply: One `=` stores a value. To compare, write two: `==`. And you want the ones that are not right.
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
      lost.append(q['id'])
  print(len(lost), 'lost:')
  print(*lost)
reply: Nobody asks yet whether `best` is the right piece. Put an `if` in front of `append`.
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
      best = sorted(ids, key=lambda i:
          -cosine(vec[q['id']], vec[i]))[:3]
      if q['right'] not in best:
          lost.append(q['id'])
  print(len(lost), 'lost:')
  print(*lost)
reply: Only the nearest piece counts here, not the first few. Take one id.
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
          cosine(q['id'], vec[i]))
      if best not in q['right']:
          lost.append(q['id'])
  print(len(lost), 'lost:')
  print(*lost)
reply: `q['id']` is an id such as `Q31`. Its numbers are `vec[q['id']]`.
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
      lost.append(q['id'])
  print(len(lost), 'lost:')
  print(*lost)
reply: The `if` stands outside the loop, so it comes only once, after the last question. Move it in.
expect:
  5 lost:
  Q31 Q32 Q33 Q34 Q35
coach: best\s*=\s*(cosine|sumprod)\( => That is one cosine, a number. `best` is the piece with the highest one: `max(ids, key=...)`.
coach: \n +break\b => `break` ends the loop too early, and the other questions are never looked at. Take it out.
coach: \n {4}lost\.append[\s\S]*lost\.append => Two lines with `append` are too many: the first one collects every question. Take it out.
coach: q\[['\"](?!(id|kind|right|question)['\"])\w+['\"]\]|best\s*(!=|==|not in|in)\s*q\[['\"](question|kind) => The right piece does not stand in that column. It stands in `q['right']`.
coach: print\(\s*\*?\s*(q\s*[,)]|q\.|list\(\s*q|load) => Good, you looked at the data. The right piece stands in `q['right']`. Now take this `print` out again, for the task wants two lines only.
coach: ^(?![\s\S]*def search)[\s\S]*\bsearch\( => `search` belongs to another page, and this program does not know it. Here you need one piece only: `max` over `ids`, with the cosine as `key`.
coach: ^(?![\s\S]*['\"]code['\"]) => The line about `code` is gone. Put it back, for the task is about those eight questions.
coach: \bmin\( => `min` finds the piece that fits worst. The nearest one has the highest cosine: `max`.
coach: max\([^\n]*\n?[^\n]*-\s*cosine => The minus turns the order round, so `max` finds the piece that fits worst. Leave the minus out.
coach: (max|sorted)\(\s*vec\b => `vec` holds the questions, too, and each question is nearest to itself. Look among `ids`: these are the pieces alone.
coach: lost = \[\](?![\s\S]*(best\[['\"]id['\"]\]|\)\s*\[['\"]id['\"]\]))[\s\S]*(max|sorted)\(\s*(pieces|rows|load)\b => This looks through whole rows, so `best` is a row as well. Look through `ids`, and `best` is an id.
coach: (!=|==)\s*q\[['\"]right['\"]\]\.split\(\)\s*: => `split` makes a list, and a text is never equal to a list. Compare with `q['right']` as it is.
coach: \n {4}if [^\n]*best[^\n]*:(?!\s*continue)[\s\S]*\n {4}lost\.append => `append` stands outside the `if`, so every question is collected. Move it in.
coach: cosine\(\s*q\s*,|cosine\([^()\n]*,\s*q\s*\) => `q` is the whole row of the question. Its numbers are `vec[q['id']]`.
coach: lambda\s+(\w+)\s*:\s*-?\s*cosine\(([^()]*,)?\s*\1\s*[,)] => The name behind `lambda` stands for an id such as `P25`. Its numbers stand in `vec`, under that id.
coach: cosine\(\s*q\[ => `q['id']` is an id such as `Q31`. Its numbers are `vec[q['id']]`.
coach: vec\[(q|['\"]id['\"]|q\[['\"](question|right|kind)['\"]\])\] => The numbers of a question stand under its id: `vec[q['id']]`.
coach: max\(\s*ids\s*\) => Without a `key`, `max` goes by the letters of the ids. Let it go by the cosine.
coach: max\(\s*\[?\s*(cosine|sumprod)\( => That gives the highest cosine, a number. You want the piece: `max(ids, key=...)`.
coach: sorted\([\s\S]*\[\s*:\s*\d+\s*\] => Only the nearest piece counts here, not the first few. Take one id.
coach: sorted\([^\n]*\n?\s*cosine[\s\S]*\[0\] => `sorted` puts the smallest first, and that is the piece that fits worst. Put a minus in front of `cosine`.
coach: ^(?![\s\S]*(\[0\]|\[-1\]))[\s\S]*sorted\( => `sorted` gives a whole list. The nearest piece is one id in it, `[0]` or `[-1]`.
coach: \bis not\b|best is\b => `is` asks whether two names stand for the same thing in memory. Compare two texts with `==`, `!=` or `in`.
coach: best\s*(!=|==|not in|in)\s*q\[['\"]id => `best` is a piece, and `q['id']` is the question. Compare it with the right piece, `q['right']`.
coach: (in|==|!=)\s*['\"]right['\"] => In quote marks alone, that is only a word. The right piece is `q['right']`.
coach: ['\"]right['\"]\]\s*\[ => `q['right']` is one text, so this takes single letters out of it. Compare with the whole of it.
coach: (in|==|!=)\s*right\b => There is no name `right`. The right piece stands in the row of the question: `q['right']`.
coach: if (not )?best\s*: => Every question has some nearest piece. Ask whether it is the right one, `q['right']`.
coach: \n {4}print\(\s*q|\n {8}print\( => Do not print in the loop. Collect the ids in `lost`; the last two lines print them.
coach: \nif\b => The `if` stands outside the loop, so it comes only once, after the last question. Move it in.
coach: lost\s*\+?=\s*(?!\s|\[) => Leave `lost` a list. `append` puts one id into it.
coach: append\((?!\s*q\[['\"]id['\"]\]) => Collect the id of the question, `q['id']`, and nothing else.
coach: if (best\s*==|q\[['\"]right['\"]\]\s*==)[^\n]*\s*lost => These are the questions that went well. You want the lost ones, so take `!=` in place of `==`.
coach: if (best|q\[['\"]right['\"]\]) in[^\n]*\s*lost => These are the questions that went well. You want the lost ones: `not in`.
coach: for \w+ in ids:(?![\s\S]*\b(max|sorted)\() => A loop can do it, but for each better piece it must keep two things: the cosine and the id. `max(ids, key=...)` does both in one line.
coach: ^(?![\s\S]*\b(max|sorted)\() => Nobody looks for the nearest piece yet. Find it with `max`, then ask whether it is the right one.
coach: ^(?![\s\S]*if [^\n]*best) => Nobody asks yet whether `best` is the right piece. Put an `if` in front of `append`.
syntax: if best\s*=(?!=) => One `=` stores a value. To compare, write two: `==`. And you want the ones that are not right.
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
task: Finish `quick`: it looks at the seven guides only, takes the `many` nearest ones, and gives the ids in their groups. Only the line with `best` needs a change. The program prints how often the best of these is the same as the best of all, for 40 questions, and how many pieces stood in the open groups.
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

  # Your part: this function
  def quick(v, many):
      best = guides[:many]
      found = []
      for g in best:
          found += groups[g]
      return found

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
      best = sorted(guides,
          key=lambda g:
          -cosine(v, vec[g]))[:many]
      found = []
      for g in best:
          found += groups[g]
      return found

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
      found = []
      for g in best:
          found += groups[g]
      return found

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
reply: This takes the first guides of the list, whatever the question is. Sort all seven by their cosine with `v`, then cut.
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
      found = []
      for g in best:
          found += groups[g]
      return found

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
reply: `sorted` puts the smallest first, and those are the farthest groups. Put a minus in front of `cosine`.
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
      found = []
      for g in best:
          found += groups[g]
      return found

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
reply: Nothing cuts the list of guides yet. Keep the nearest ones with `[:many]`.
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
      found = []
      for g in best:
          found += groups[g]
      return found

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
reply: This cuts at a fixed number. Open as many groups as `many` says.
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
      found = []
      for g in best:
          found += groups[g]
      return found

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
reply: That is one guide only, whatever `many` says. Sort `guides`, and cut with `[:many]`.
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
          -cosine(v, vec[g])[:many]
      found = []
      for g in best:
          found += groups[g]
      return found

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
reply: A bracket of `sorted` is still open. Close it in front of `[:many]`.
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
      best = sorted(ids, key=lambda g:
          -cosine(v, vec[g]))[:many]
      found = []
      for g in best:
          found += groups[g]
      return found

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
reply: These are all 49 pieces, and `quick` was meant to save work. Compare `v` with the `guides` only.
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
      return [groups[g] for g in best]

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
reply: That makes a list of lists. You need the ids themselves, in one list: `found += groups[g]`.
expect:
  1 19 7
  2 27 16
  4 36 29
  7 40 49
coach: for \w+ in best:[\s\S]*\n {8}found\s*=\s*\[ => Each round begins with an empty list again. Make `found` once, above the loop.
coach: print\(\s*\*?(best|found|groups|g\b|v\b) => It helps to look. Now take this `print` out again, for the task wants four lines only.
coach: def quick[\s\S]*\bsearch\( => `search` belongs to another page, and this program does not know it. Sort `guides` by minus the cosine with `v`.
coach: def quick(?![\s\S]*\breturn\b) => The function hands nothing back. End it with `return found`.
coach: found\s*\+=\s*\[?\s*g\b|(append|extend)\(\s*g\s*\) => `g` is only the name of a group. The ids in it are `groups[g]`.
coach: def quick[\s\S]*\n {8}return\b => `return` stands in the loop, so only the first group is handed over. Move it to the left.
coach: best\s*=\s*\[?\s*(near|max)\( => That is one guide only, whatever `many` says. Sort `guides`, and cut with `[:many]`.
coach: cosine\(\s*v\s*,\s*[a-z]\s*\) => A guide is an id. Its numbers are `vec[g]`.
coach: vec\[v\] => `v` holds the numbers already. Compare it with `vec[g]`.
coach: =\s*guides\.sort\( => `sort` changes the list and hands nothing back. Use `sorted(guides, ...)`.
coach: key\s*=\s*-?\s*cosine => `key` wants a small function that takes one id: `lambda g: ...`.
coach: sorted\(\s*ids\b => These are all 49 pieces, and `quick` was meant to save work. Compare `v` with the `guides` only.
coach: ^(?![\s\S]*guides\.sort\()[\s\S]*guides\[:many\] => This takes the first guides of the list, whatever the question is. Sort all seven by their cosine with `v`, then cut.
coach: sorted\(\s*(guides|groups)\s*\) => Without a `key`, the guides go by the letters of their ids. Let them go by the cosine with `v`.
coach: key[^\n]*\n?[^\n]*\blen\( => The size of a group does not say how near it is. Sort by the cosine with `v`.
coach: vec\[\w+\]\s*\)\s*\[:many\]\s*\) => `[:many]` stands inside the brackets of `sorted`, so it cuts a number. It belongs behind them.
coach: :\s*-\s*cosine[\s\S]*reverse\s*=\s*True => The minus turns the order round, and `reverse=True` turns it back. Take one of the two.
coach: :\s*-\s*cosine[\s\S]*\[-many:\] => With the minus in the key, the nearest stand in front. Take `[:many]`.
coach: \[many:\] => `[many:]` throws the first groups away and keeps the rest. Take `[:many]`.
coach: \[many\] => `[many]` takes a single guide out of the list. A slice has a colon: `[:many]`.
coach: \[:\s*\d+\s*\] => This cuts at a fixed number. Open as many groups as `many` says.
coach: def quick[\s\S]*lambda \w+:\s*cosine(?![\s\S]*reverse\s*=\s*True)(?![\s\S]*\[-many:\]) => `sorted` puts the smallest first, and those are the farthest groups. Put a minus in front of `cosine`.
coach: ^(?![\s\S]*many\])(?![\s\S]*range\(many\)) => Nothing cuts the list of guides yet. Keep the nearest ones with `[:many]`.
coach: return (best|sorted)|return \[\s*(\w) for \2 in best\s*\] => These are the guides alone. Give all ids that stand in their groups.
coach: return groups\[ => Only one group is handed over. Go through all guides in `best`.
coach: \[\s*groups\[\w+\]\s+for|append\(\s*groups => That makes a list of lists. You need the ids themselves, in one list: `found += groups[g]`.
coach: \n {8}\w+\s*=\s*groups\[ => Each round writes over the group before. Add to the list with `+=`.
syntax: vec\[\w+\]\s*\)\s*\[:many\] => A bracket of `sorted` is still open. Close it in front of `[:many]`.
miss: Four lines: how many groups are opened, for how many of 40 questions the best piece is the same, and how many pieces stood in them. With all 7 groups, it is 40 of 40.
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

print(*bits('tripod'))
print(*bits('tripods'))
for b in bits('tea'):
    print(b, place(b))
```

```output
<tr tri rip ipo pod od>
<tr tri rip ipo pod ods ds>
<te 195
tea 434
ea> 404
```

```widget cell id=own-vectors
lang: python
title: Numbers without a model
task: Finish `count`: it makes a vector of 512 numbers from a text. For each bit of three letters, `place(b)` names one of the 512 boxes, and 1 is added there. The second question has a spelling mistake, and the third uses other words. The last line counts one word twice and prints the fullest box.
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

  # Your part: this function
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
  print(max(count('tea, tea')))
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
  print(max(count('tea, tea')))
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
  print(max(count('tea, tea')))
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
  print(max(count('tea, tea')))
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
  print(max(count('tea, tea')))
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
  print(max(count('tea, tea')))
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
  print(max(count('tea, tea')))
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
  print(max(count('tea, tea')))
reply: `return` stands in the loop: only the first bit is counted.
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
          v[place(b)] = 1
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
  print(max(count('tea, tea')))
reply: That stores a 1, also if the bit has been there before. Add it: `+= 1`.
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
      for b in bits(text)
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
  print(max(count('tea, tea')))
reply: A line with `for` ends in a colon.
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
          place(b) += 1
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
  print(max(count('tea, tea')))
reply: `place(b)` is only the number of a box. The box itself is `v[place(b)]`.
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
          v[b] += 1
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
  print(max(count('tea, tea')))
reply: `b` is a bit of a word, and a list wants a number there. `place(b)` is that number.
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
  print(max(count('tea, tea')))
reply: The function hands nothing back. End it with `return v`.
expect:
  0.3 May I use a tripod?
  0.12 May I use a trypod?
  0.0 And my camera stand?
  2
coach: bits\(\s*['\"] => That counts one fixed word, whatever the text is. Use `bits(text)`.
coach: set\(\s*bits\( => A set keeps each bit only once, so a word that stands twice counts once. Go through `bits(text)` itself.
coach: \[\s*place\(\w+\)\s+for => That is a list of box numbers. The cosine needs all 512 boxes, with the count in each.
coach: def count(?![\s\S]*\+)[\s\S]*for \w+ in bits\(text\):\s*print\( => This only prints the boxes, and all of them stay empty. Add 1 to `v[place(b)]`.
coach: def count[\s\S]*\n {8}print\( => Take the `print` in the loop out again, for the task wants four lines only.
coach: v\[0\] = 1\s*return v => Every text gets the same vector now, so all are equal. Go through `bits(text)`.
coach: v\[0\] = 1\n[\s\S]*for \w+ in => The line `v[0] = 1` puts a 1 into every text. It was only there to begin with, so take it out.
coach: in\s+bits\s*: => `bits` alone is the function. Hand it the text: `bits(text)`.
coach: bits\(\s*(rule|asks)\s*\) => Inside the function the text is called `text`, whichever it is. Use `bits(text)`.
coach: in text\.split\(|in text\.lower\(\)\.split => These are whole words. Then `tripod` and `Tripods` share nothing. Use `bits(text)`.
coach: for \w+ in (text|list\(text\)|text\.lower\(\)): => That goes letter by letter, and all texts share letters. Use `bits(text)`.
coach: range\(\s*(len|512)|\benumerate\( => That goes by number and does not look at the letters. Take each bit of `bits(text)`, and let `place(b)` name its box.
coach: \n {8}v\s*=\s*\[0\] => Each round begins with empty boxes again. Make `v` once, above the loop.
coach: \n {8}return v => `return` stands in the loop: only the first bit is counted.
coach: v\[len\( => All bits have three letters, so they all land in one place. Use `place(b)`.
coach: v\[crc32 => A checksum is far larger than 512. `place(b)` brings it down to one of the 512 boxes.
coach: place\(\s*['\"] => In quote marks, `'b'` is only the letter b. Leave them out, so that each bit gets its own box.
coach: v\[place\(\s*(text|bits) => `place` wants one bit at a time. Go through `bits(text)` in a loop.
coach: v\[b\] => `b` is a bit of a word, and a list wants a number there. `place(b)` is that number.
coach: \bv\.append\( => The 512 boxes are there already. Add 1 in the one that `place(b)` names.
coach: v\[place\(\w+\)\]\s*=\s*\+\s*1 => `=+ 1` stores a 1, whatever was there before. To add, the plus comes first: `+= 1`.
coach: v\[place\(\w+\)\]\s*=\s*1 => That stores a 1, also if the bit has been there before. Add it: `+= 1`.
coach: \+=\s*(place|crc32|b\b) => Add 1 for each bit, and nothing else.
coach: \bv\s*\+= => `v` is the whole list. Add 1 to one box of it, the one that `place(b)` names.
coach: v\[\d+\]\s*\+= => All bits land in one box here. `place(b)` names the right one for each.
coach: v\[place\(\w+\)\]\s*\n => This line looks into a box and changes nothing. Add 1 there.
coach: return\s+(sum|max|len)\( => The cosine needs the whole list of 512 numbers. Return `v` itself.
coach: ^(?![\s\S]*def count[\s\S]*return[\s\S]*def cosine) => The function hands nothing back. End it with `return v`.
coach: ^(?![\s\S]*in bits\(text\)) => Nothing goes through the text yet. Take each bit of `bits(text)` in a loop.
syntax: for \w+ in [^\n:]*\n => A line with `for` ends in a colon.
syntax: \n {8}place\(\w+\)\s*\+?= => `place(b)` is only the number of a box. The box itself is `v[place(b)]`.
miss: Four lines: 0.3, 0.12 and 0.0, then a 2. The spelling mistake costs more than half, but something is left. The camera stand gets nothing.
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
task: Finish `share`: how many questions of one kind have the right piece at place 1, and how many such questions are there? At the start, `mine` holds all 40. In the table, each line is a kind of question. The two columns are the two searches: by words, then by meaning.
code:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = load('questions.csv')

  # Your part: this function
  def share(way, kind):
      mine = asks
      hits = 0
      for q in mine:
          r = ranks[q['id']][way]
          right = q['right'].split()
          if r[:3] in right:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  print('kind | words | meaning')
  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind),
            sep=' | ')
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
          right = q['right'].split()
          if r[:3] in right:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  print('kind | words | meaning')
  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind),
            sep=' | ')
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
          right = q['right'].split()
          if r[:3] in right:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  print('kind | words | meaning')
  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind),
            sep=' | ')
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
          right = q['right'].split()
          if r[:3] in right:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  print('kind | words | meaning')
  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind),
            sep=' | ')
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
          right = q['right'].split()
          if r[:3] in right:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  print('kind | words | meaning')
  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind),
            sep=' | ')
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
          right = q['right'].split()
          if r[:3] in right:
              hits += 1
      n = len(asks)
      return f'{hits} of {n}'

  print('kind | words | meaning')
  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind),
            sep=' | ')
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
          right = q['right'].split()
          if r[:3] in right:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  print('kind | words | meaning')
  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind),
            sep=' | ')
reply: The loop below needs the whole row, `q`, not one part of it.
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
          right = q['right'].split()
          if r[:3] in right:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  print('kind | words | meaning')
  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind),
            sep=' | ')
reply: Both columns look at the same search now. Use `way`.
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
              if q['kind'] = kind]
      hits = 0
      for q in mine:
          r = ranks[q['id']][way]
          right = q['right'].split()
          if r[:3] in right:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  print('kind | words | meaning')
  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind),
            sep=' | ')
reply: One `=` stores a value. To compare, write two: `==`.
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
      mine = [if q['kind'] == kind
              for q in asks]
      hits = 0
      for q in mine:
          r = ranks[q['id']][way]
          right = q['right'].split()
          if r[:3] in right:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  print('kind | words | meaning')
  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind),
            sep=' | ')
reply: In a list like this the `if` stands at the end, behind `for q in asks`.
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
              if q['kind'] == 'code']
      hits = 0
      for q in mine:
          r = ranks[q['id']][way]
          right = q['right'].split()
          if r[:3] in right:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  print('kind | words | meaning')
  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind),
            sep=' | ')
reply: That is one fixed kind. Compare with `kind`, the one that was handed over.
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
              if q['kind'] == 'kind']
      hits = 0
      for q in mine:
          r = ranks[q['id']][way]
          right = q['right'].split()
          if r[:3] in right:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  print('kind | words | meaning')
  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind),
            sep=' | ')
reply: In quote marks, `'kind'` is only a word. The kind that was handed over is `kind`.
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
      mine = []
      for q in asks:
          if q['kind'] == kind:
              mine = [q]
      hits = 0
      for q in mine:
          r = ranks[q['id']][way]
          right = q['right'].split()
          if r[:3] in right:
              hits += 1
      n = len(mine)
      return f'{hits} of {n}'

  print('kind | words | meaning')
  for kind in ('meaning', 'code',
               'words', 'version'):
      print(kind,
            share('words', kind),
            share('meaning', kind),
            sep=' | ')
reply: Each round makes a new list, so only the last question is left. Use `append`.
expect:
  kind | words | meaning
  meaning | 3 of 11 | 8 of 11
  code | 8 of 8 | 3 of 8
  words | 6 of 7 | 7 of 7
  version | 0 of 5 | 1 of 5
coach: \br\s+in\s+right => `r` holds up to ten ids in one text. Place 1 is the first of them, `r[:3]`.
coach: \br\[(:\s*(?!3\b)\d+|\d+)\] => An id such as `P09` has three signs, so place 1 is `r[:3]`.
coach: \[\s*kind\s+for => That fills the list with the name of the kind. The loop below needs the whole row, `q`.
coach: print\(\s*(mine|q\b|asks|hits|r\b|right|len) => It helps to look. Now take this `print` out again, for the task wants the table only.
coach: :\s*break\b => `break` ends the loop at the first question of another kind. Build `mine` with the questions of this kind instead.
coach: \bn\s*=\s*hits\b => That counts the hits only. `n` is the number of questions of this kind, so `len(mine)`.
coach: \bin\s+r\s*: => That looks at all ten places. Only the first id counts here, and that is `r[:3]`.
coach: \]\['(words|meaning)'\] => Both columns look at the same search now. Use `way`.
coach: mine = asks\s*\n[\s\S]*for q in mine:[\s\S]*(q\[['\"]kind['\"]\]\s*(!=\s*kind\s*:\s*continue|==\s*kind\s*(:(?!\s*continue)|and\b))|kind\s*==\s*q\[['\"]kind['\"]\]\s*(:(?!\s*continue)|and\b))[\s\S]*hits \+= 1[\s\S]*len\((mine|asks)\) => The hits are right now, but `n` still counts all 40 questions. Keep the questions of this kind in `mine` already, above the loop.
coach: ==\s*(kind|q\[['\"]kind['\"]\])\s*:\s*continue => This passes over the very kind that you want. `continue` belongs to the others.
coach: (!=\s*(kind|q\[)|if\s+not\s+q\[)(?![^\n]*:\s*continue) => These are all the other kinds. Compare with `==`.
coach: \[\s*q\[['\"]\w+['\"]\]\s+for|append\(\s*q\[ => The loop below needs the whole row, `q`, not one part of it.
coach: \{\s*q\s+for => Python cannot put rows into a set. Make a list, with square brackets.
coach: \(\s*q\s+for => `len` cannot count that. Make a list, with square brackets.
coach: mine\s*=\s*(sum|len)\( => That is a number. The loop below needs the rows themselves.
coach: in\s+ranks\b(?!\[) => `ranks` holds what the searches found. The kinds stand in `asks`.
coach: asks\[ => `asks` is a list, not a dict. Go through it, and keep the rows of this kind.
coach: mine\s*=\s*kind\b => That is only the name of the kind. Keep the rows of `asks` that belong to it.
coach: mine\s*=\s*\[\s*q\s*\] => Each round makes a new list, so only the last question is left. Use `append`.
coach: mine\s*\+=\s*q\b => `+=` would take the row apart. `append` puts it in whole.
coach: q\[kind\] => The column has one fixed name, in quote marks: `q['kind']`.
coach: q\.kind => A row is a dict here. Its kind is `q['kind']`.
coach: if\s+q\s*== => `q` is a whole row. Its kind is `q['kind']`.
coach: if\s+['\"]kind['\"] => In quote marks alone that is only a word. The kind of a question is `q['kind']`.
coach: ==\s*['\"]kind['\"] => In quote marks, `'kind'` is only a word. The kind that was handed over is `kind`.
coach: ==\s*['\"] => That is one fixed kind. Compare with `kind`, the one that was handed over.
coach: ==\s*way\b => `way` is the search, words or meaning. Compare with `kind`.
coach: for q in asks:?\s*if[^\n]*q\[['\"](?!kind['\"])\w+['\"]\] => The kind has a column of its own: `q['kind']`.
coach: len\(asks\) => All forty questions are counted. Count those of the kind only.
coach: ^(?![\s\S]*for q in mine:[\s\S]*\bkind\s*[:=])(?![\s\S]*for q in mine:[\s\S]*=\s*kind\b)[\s\S]*mine = asks\s*\n => Every kind gets the same line. Keep only the questions whose `q['kind']` is the `kind` that was given.
coach: ^(?![\s\S]*(==|in)\s*kind)(?![\s\S]*\bkind\s*==) => Nothing compares the kind of a question with `kind` yet.
syntax: ['\"]\]\s*=\s*kind => One `=` stores a value. To compare, write two: `==`.
syntax: \[\s*if\b => In a list like this the `if` stands at the end, behind `for q in asks`.
miss: Below the head of the table stand four lines, each for another kind. Words win for codes, meaning wins for meaning.
hint: A list with an `if`: `[q for q in asks if ...]`.
```
