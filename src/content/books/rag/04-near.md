## A place for a meaning {#near.place}

"Can I bring my puppy?" The search by words found the rule about picnics, for the rule about dogs never says "puppy". So we need a search that goes by meaning.

Before it: <<sec:rag:why.shut>> says who is who, and what `load` does. The papers of the gardens are cut into 49 pieces, P01 to P49. Nilufar tests with 40 questions, Q01 to Q40. <<sec:rag:words.blind>> tells of the puppy. From Python you need <<sec:python:ama.zip|zip>>, <<sec:python:int.comprehensions|lists in one line>> and <<sec:python:int.map-filter|map>>.

### A row of numbers

An [[embedding-model|embedding model]] is a program that was trained on many pairs of texts that belong together. The training moved such texts closer to each other, and pushed others apart.

For each text it gives you a row of numbers, its place on a map. This row is an [[embedding]]. Any such row of numbers is called a [[vector]].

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

The model has never met a dog. It has only read texts, and learned that "puppy" and "dogs" often belong together.

A paper map has two directions. Ours has 96. Only all 96 numbers together are a place.

### Where our numbers come from

The gardens are invented, but these numbers are real. A model called UAE-Large-V1 made them once, on another computer. No model runs in this page.

The model gave each text 1,024 numbers. To save room, we packed each row into 96 new ones, brought all rows to the same length (see <<sec:rag:near.cosine|page 4.2>>), and rounded.

Does that spoil the map? Not here, for we have only 96 texts: 49 pieces, 40 questions, and 7 loose sentences for <<sec:rag:near.wrong|page 4.4>>. The nearest piece stayed the same for every question. With a million texts you can shorten rows, too, but something gets lost, so measure how much.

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

`load` gives texts, so `split` cuts at the spaces, and `int` makes numbers. You see the first 8 of Q02, the puppy, and of P03, the rule about dogs.

Now a tool to measure with. Go 3 steps to the right and 4 steps up. The straight way there is `hypot(3, 4)`, which is 5. `hypot` takes any number of steps, but one by one. The star in `hypot(*steps)` unpacks a list.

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

Q02 and Q38 ask about a dog. Q23, about the gates in December, lies farther away. The numbers have no unit, so only compare them.

### Two quiet mistakes

- Two models have two maps, unless their maker says that they share one. Otherwise, never compare their rows.
- Some models, ours too, want a fixed sentence in front of each question. Forget it, and you get perhaps worse numbers, but no error.

What it cannot tell: why two texts are near. The numbers give no reason.

You can now say what an embedding is, without magic.

```checkpoint
choose: Nilufar takes a new embedding model, from another maker. What must be made again?
  lang: python
  ( ) The vectors of the questions | Then questions and pieces would lie on two different maps.
  (x) All vectors, of the pieces and of the questions | Yes. Every row must come from the same map, and the new model has a new one.
choose: What does the 17th number of a vector mean?
  lang: python
  ( ) How much the text is about animals | No number has a label like that. The training did not make any.
  (x) Nothing that you could name | Yes. Only the whole row is a place.
```

## The angle, not the length {#near.cosine}

"So near means a short way?" asks Nilufar. It can. But most searches by meaning ask something else: do two vectors point in the same direction?

Before it: <<sec:rag:near.place>>, for `hypot` and its star.

Think of a vector as an arrow, from the middle of the map to the place of the text. The [[cosine]] turns the angle between two arrows into one number:

- 1: both point the same way
- 0: they stand at a right angle
- -1: they point in opposite ways

How long the arrows are does not matter. But an arrow of length 0 points nowhere, so it has no cosine, and Python stops with an error.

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

You see each arrow with its length, `hypot(*a)`. The last number is its [[dot-product|dot product]] with `[3, 1]`: multiply in pairs, and add. For `[1, 3]` that is 3 times 1 plus 1 times 3, so 6. `sumprod` works it out, from Python 3.12 on.

Then divide the dot product by the lengths of both arrows:

- `[6, 2]`: 20 divided by 3.16 and by 6.32 is 1. The 20 is so high only because this arrow is long.
- `[1, 3]`: 6 divided by 3.16 and by 3.16 is 0.6.
- `[-1, 3]`: 0 stays 0, a right angle.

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
coach: ^(?![\s\S]*\(\*b)[\s\S]*hypot\(\*a\)|^(?![\s\S]*\(\*a)[\s\S]*hypot\(\*b\) => Only one length is divided out. The other vector has a length, too.
syntax: /\s*\(\s*hypot\([^\n)]*\)\s*\*\s*hypot\([^\n)]*\)\s*\n => One bracket is still open. Each `(` needs its `)`.
syntax: \)\s+hypot\( => A sign is missing between the two lengths. Multiply them, or divide by one and then by the other.
miss: Four lines. P03, the rule about dogs, has the highest number. The last line is 1.0, for those two arrows point the same way.
hint: First the two lengths, multiplied. Then `sumprod(a, b)` divided by that.
```

P03, the rule about dogs, is on top. P21 is about a water lily, and P37 says when the gates open.

### Is 0.63 good?

Nobody can say that from the number. P37 has nothing to do with a puppy, and still gets 0.45. Another model may put nearly all pairs above 0.6. So look at the order: which piece is higher than which?

### Way, angle or dot product?

Our rows are all about 100 long, because we made them so before rounding. So the shortest way and the cosine nearly agree: for 39 of 40 questions they lead to the same piece. If all rows are 1 long, the dot product is the cosine already, and many stores use that.

Many models give rows of different lengths. Then each measure can put another piece on top. Take the one that the maker of the model names: for most it is the cosine, for some the plain dot product.

What it cannot tell: whether a piece is near enough. A cosine is no grade.

You can now work out a cosine by hand.

```checkpoint
choose: What is the cosine of `[1, 2]` and `[10, 20]`?
  lang: python
  ( ) 10, because the second is ten times as long | The length is divided out. Only the direction counts.
  (x) 1 | Yes. Both arrows point the same way.
choose: Somebody says: "Over 0.8, a piece fits." What do you ask?
  lang: python
  (x) For which model, and measured on which questions? | Yes. Another model has other numbers for the same texts.
  ( ) Whether 0.9 would be safer | No fixed limit is safe before somebody has measured it.
```

## Search by meaning {#near.search}

"Where can I change a nappy?" No piece holds the word "nappy", nor "change". The search by words comes back with empty hands.

Before it: <<sec:rag:near.cosine>>, and from Python <<sec:python:int.sort-key|sorting by one part>> with a <<sec:python:int.lambdas|lambda>>.

The pieces got their vectors beforehand. The question gets one, too. Then the pieces with the highest cosine win. This is often called [[dense-retrieval|dense retrieval]].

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

`sort` puts the smallest first. The minus in front of `cosine` turns that round, so the best piece comes first. "Puppy" has found "dogs", although the two words share no letter. Now look at the texts of the first two:

```file name=pieces.csv ids=P03,P01 fields=text
```

P01 is the old rule, from 2024, and it says the opposite. Its cosine is 0.62, and that of P03 is 0.63. Both speak of the same thing, and the numbers know no date. We mend that in <<sec:rag:mix.today>>.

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

The berry finds P28, the poison line. Lunch finds P05, the long meadow. The nappy finds P36: "a table for changing babies".

How good is this? Of our 40 questions, 36 have a right piece. Here, meaning brings it among the first three for 31 of them, and words for 23. How to count it is on <<sec:rag:words.hits|page 3.5>>.

Two practical things:

- A question of your own has no vector here. With a model on your computer, one call would make it.
- Our loop compares one piece after the other. [[numpy|NumPy]], a Python package for rows of numbers, does the same for a million pieces in one go.

What it cannot tell: that anything fits. "Is there a swimming pool?" gets a nearest piece, too. It is the one about the toilets.

You can now search by meaning, with a sort and a cosine.

```checkpoint
choose: Why does the old rule about dogs come second for the puppy?
  lang: python
  (x) It speaks of the same thing, and a vector holds no date | Yes. Which rule counts today must be looked up beside the piece.
  ( ) The model made a mistake | It did its work: both rules are about dogs in the gardens.
choose: A guest asks something that nobody has asked before. What must happen before the search can begin?
  lang: python
  (x) The question gets a vector, from the same model | Yes. One call, and then it has a place on the map of the pieces.
  ( ) All pieces get new vectors | They have not changed, so theirs stay as they are. Only the question is new.
```

## Near is not true {#near.wrong}

"Dogs are allowed in the gardens." "Dogs are not allowed in the gardens." For a dog, one small word makes all the difference. For the numbers it makes little.

Before it: <<sec:rag:near.search>>. The file `pairs.csv` holds seven loose sentences, S1 to S7. Here are the first three:

```file name=pairs.csv ids=S1,S2,S3 fields=text
```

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

Compared with S1, the opposite in S2 gets 0.8. S3 says nearly the same in other words, and gets only 0.69. So near means at best that two texts speak of the same thing, and not that they agree. This trap is called [[similar-not-true|similar, not true]].

It is the same with who does what to whom:

```file name=pairs.csv ids=S4,S5,S6 fields=text
```

S4 and S5 turn the payment round, and get 0.97. S6 means the same as S4, and gets 0.71. Tests with a "not" have shown this weakness in other models, too. Newer ones may do better: try yours.

### Codes

The third trap is a code. Each plant has a label, such as QG-1187. The label of another plant can differ in one digit.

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

Five of eight are lost. "Where is QG-1182?" finds P22, and that piece is about QG-1187:

```file name=pieces.csv ids=P22,P47 fields=text
```

P47 is the right one, but it holds four codes, and comes third. This is no law: three questions with a code did find their piece. "What does E71 mean?" gave 0.59 to the right error and 0.53 to E17. That gap is small.

What it cannot tell: true from false, allowed from forbidden, new from old.

You can now name three things that vectors mix up: opposites, who does what, and codes.

```checkpoint
choose: Which question would you not leave to vectors alone?
  lang: python
  ( ) The one that asks: where can I change a nappy? | Here meaning is strong. It found the table for changing babies, on the page before.
  (x) The one that asks: where is QG-1208? | Yes. Another code looks nearly the same to the numbers.
choose: A question and a piece have a cosine of 0.9. Is the answer in the piece?
  lang: python
  ( ) Yes, 0.9 is nearly 1 | A piece that says the opposite can be as near as that.
  (x) The number does not show it | Yes. At best it shows that both speak of the same thing, and with some models not even that.
```

## A shelf for a million vectors {#near.index}

Our search compares the question with all 49 pieces. That is exact: it cannot miss the nearest one. With a package such as NumPy it stays quick for up to about a million rows, say the makers of one well-known library. By then, our own loop needs seconds for each question.

Before it: <<sec:rag:near.search>>.

Beyond that, you want a shelf with signs on it, a [[vector-index|vector index]]. It does not look everywhere, and now and then it misses the nearest piece. This is called [[ann|ANN]], for approximate nearest neighbour.

### Groups with a guide

One kind is [[ivf|IVF]], short for inverted file index. It sorts the rows into groups. Each has a guide, a row that stands for it. A search opens only the groups whose guides are nearest to the question.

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

`ids[::7]` takes every seventh piece as a guide: P01, P08 and so on. Each piece goes into the group of its nearest guide. That is a crude choice: a real index works out good guides first. In the task, `found += groups[g]` puts all ids of a group behind those in `found`.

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

The table leaves out some work: each question is first compared with the 7 guides.

- 2 groups open: 7 guides and 16 pieces on average, so 23 comparisons and not 49. The best piece is the same for 27 of 40 questions.
- 4 groups: 7 guides and 29 pieces. It is the same for 36.
- All 7: nothing is lost, and nothing is saved.

A real index has a setting like `many`: more groups, more work, fewer misses.

### Names you will hear

- [[hnsw|HNSW]] is the other common index. The name is short for "hierarchical navigable small world", a net in layers. A search jumps from neighbour to neighbour towards the question. It keeps a short list of the best rows so far. A longer list means more work and fewer misses.
- A [[vector-database|vector database]] holds rows, index, filters and updates together. Many ordinary databases hold vectors, too. An index and a filter can get in each other's way: see <<sec:rag:mix.today>>.
- FAISS is a library for the index alone.
- Quantisation stores each number of a vector with fewer bits. That saves much room and loses a little.
- LlamaIndex and LangChain are each a [[framework]]. LlamaIndex joins the parts of a RAG for you. LangChain has such parts, too, but its makers now speak first of [[agent|agents]], models that plan steps by themselves.

For 49 pieces you need none of them.

What it cannot tell: whether the piece is right. We compared with the exact search, and that one can be wrong, too.

You can now say what a fast search gives up.

```checkpoint
choose: Since yesterday, the same question brings another piece. No paper changed, and the model is the same. What is a likely cause?
  lang: python
  (x) Somebody added such an index | Yes. It can miss a piece that the exact search found.
  ( ) The vectors have grown old | Numbers in a file do not change by themselves.
choose: When can you do without an index?
  lang: python
  ( ) Never, a search by meaning needs one | This chapter did without one until now.
  (x) As long as comparing with every row is fast enough | Yes. Then nothing is missed, and there is less to look after.
```

## Count your own numbers {#near.own}

You want to try a question of your own, and the model is not here. So make a vector without a model. It takes some scissors.

Before it: <<sec:rag:near.cosine>>. New are `re.split`, `encode` and `crc32`, all explained below the program.

Cut each word into bits of three letters. The signs `<` and `>` mark where a word begins and ends. Then count the bits.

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

- `re.split(r'\W+', t)` cuts the text at spaces and at signs such as `?`.
- `w[i-2:i+1]` is a bit of three.
- `crc32` is a checksum: it makes one number of a text, always the same for the same text. It needs the form that `encode` gives.
- `% 512` keeps what is left over after dividing by 512, a number from 0 to 511.

The vector will be a row of 512 boxes. That number says which box counts the bit. This trick is called [[hashing]].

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

- The ending costs little. "Tripod" and "Tripods" share five bits, so the first question gets 0.3.
- The spelling mistake costs more than half. But 0.12 is left, and a search by words would find nothing for "trypod".
- The camera stand gets 0.0. It shares no three letters in a row with the rule, although it means the same.

So this is a search by letters, dressed up as a vector. Not every vector holds a meaning.

Now it is your turn. Put your own texts into `asks` and `rule`, and run it again. The page then says "Not yet", because it compares with our texts. Look at your numbers instead.

What it cannot tell: whether two bits landed in the same box by chance. More boxes make that rarer.

You can now make a vector for any text, and say what it is worth.

```checkpoint
choose: Why does "And my camera stand?" get 0.0?
  lang: python
  ( ) A camera stand is no tripod | For a person it is one. These numbers know nothing about that.
  (x) It shares no three letters in a row with the rule | Yes. Here only letters count.
choose: A program shows you a row of 512 numbers for each text. What do you ask?
  lang: python
  (x) What made these numbers | Yes. A trained model and a count of letters give very different maps.
  ( ) Whether 512 is enough for the meaning | A longer row holds no meaning either, if it only counts letters.
```

## Who wins where? {#near.kinds}

"Words or meaning, which search is better?" asks Dr Thorne, the director. Among the first three pieces, meaning was ahead, by 31 to 23 (<<sec:rag:near.search|page 4.3>>). Now Nilufar looks at place 1 alone. Of the 36 questions with a right piece, words have it there for 20, and meaning for 20. A tie!

Before it: <<sec:rag:words.enough>> and <<sec:rag:near.search>>, the two searches. The file `ranks.csv` holds what both found for each question, up to ten ids.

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

Each line shows the search by words, then the one by meaning. An id has three signs, so `[:7]` is two ids and a space, and `[:3]` in the task is place 1. For Q02 and Q03, words found only one piece.

For Q02, the puppy, meaning has the right one in front, P03. For Q05, about a glasshouse without heating, words have it, P15.

To see a pattern, sort the questions into drawers. In `questions.csv`, the column `kind` holds the [[kind-of-question|kind of question]]:

- `code`: it asks about a code
- `meaning`: the paper says it in other words
- `words`: the paper uses the same words
- `version`: there is an old rule and a new one

There are five more, all smaller. Take care: two kinds are named like the searches. A kind says how a question is worded, not which search wins.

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

The tie is gone.

- `code`: words win, 8 of 8 against 3.
- `meaning`: the search by meaning wins, 8 of 11 against 3.
- `words`: a surprise. The search by meaning is ahead, 7 of 7 against 6.
- `version`: both fail, with 0 and 1 of 5. Often the old rule stands in front, for neither search knows a date. Sometimes, above all with words, it is a piece about something else.

A total hides all this (<<sec:evals:compare.groups|page 5.7 of the course on testing>>). With 5 to 11 questions in a drawer, one more or less can be luck. 8 against 3 is worth following up. Can we have both? See <<sec:rag:mix.two|chapter 5>>.

What it cannot tell: which kinds your visitors ask. Count them.

You can now say who wins where.

```checkpoint
choose: A workshop has a list of spare parts, each with a number. Which search do you try first?
  lang: python
  (x) The one by words | Yes. A part number is a code, and there words are strong.
  ( ) The one by meaning | Numbers that differ in one digit look nearly the same to it.
choose: For the kind `version`, an old rule often stands in front of the new one. What helps?
  lang: python
  ( ) A better embedding model | The old rule and the new one would still be neighbours.
  (x) The dates of the papers | Yes. Take out what no longer counts, before you search. A piece about something else needs another cure.
```
