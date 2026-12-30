# words.list The list at the back of the book (270)

```python body id=three-lines-of-a-list
import re

def words(text):
    t = text.lower()
    return re.findall(r'\w+', t)

texts = {
    'P15': 'The roof is open.',
    'P16': 'Storm on the roof.'}
index = {}
for i, text in texts.items():
    for word in words(text):
        index.setdefault(
            word, []).append(i)
for word in ('roof', 'storm'):
    print(word, index[word])
```

```output
roof ['P15', 'P16']
storm ['P16']
```

```widget cell id=build-the-list
lang: python
title: Build the list
task: Finish the two loops: for each word, `index` holds the ids of the pieces in which it stands. A piece has its id once for each word, also if the word stands there three times.
code:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      word = p['head']
      index[word] = [p['id']]

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
key:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set(words(p['text'])):
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
accept:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set(words(p['text'])):
          if word not in index:
              index[word] = []
          index[word].append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      word = p['head']
      index[word] = [p['id']]

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
reply: Now each heading has one id. Go through all words of `p['text']` with a second loop.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in words(p['text']):
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
reply: Some ids stand twice, for `crowns` is twice in a price. Go through `set(words(...))`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set(words(p['text'])):
          index[word] = [p['id']]

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
reply: This puts a new list there each time, so only the last piece is left. Add to the list with `append`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set(p['text'].split()):
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
reply: `split` leaves the dot at `roof.` and the capitals. Use `words`, which stands above.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set(p['text'].lower()):
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
reply: A loop over a text goes letter by letter. Give the text to `words` first.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set(words(p['text'])):
          index.setdefault(
              word, []).append(p['text'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
reply: The list needs the id of the piece, `p['id']`, not the piece itself.
expect:
  roof P15 P16
  crowns P02 P08 P09 P10 P11 P31
  orchid P38
  puppy
coach: in (set\()?p\['text'\](\.lower\(\))?\)?: => A loop over a text goes letter by letter. Give the text to `words` first.
coach: \.split\( => `split` leaves the dot at `roof.` and the capitals. Use `words`, which stands above.
coach: word = p\['head'\] => Now each heading has one id. Go through all words of `p['text']` with a second loop.
coach: index\[word\]\s*=\s*\[p\['id'\]\] => This puts a new list there each time, so only the last piece is left. Add to the list with `append`.
coach: append\(p\['text'\]\)|append\(p\) => The list needs the id of the piece, `p['id']`, not the piece itself.
coach: ^(?![\s\S]*(set\(|not in index)) => Some ids stand twice, for `crowns` is twice in a price. Go through `set(words(...))`.
miss: Four lines: each word with its ids. `puppy` has none.
hint: Two loops: one over the pieces, and in it one over `set(words(p['text']))`.
```

# words.rare Rare words count more (290)

```python body id=in-how-many-pieces
import csv, re

def words(text):
    t = text.lower()
    return re.findall(r'\w+', t)

with open('pieces.csv') as f:
    rows = [*csv.DictReader(f)]
texts = [words(r['text'])
         for r in rows]
N = len(texts)

for word in ('the', 'palm',
             'orchid'):
    n = sum(word in t
            for t in texts)
    print(word, n, 'of', N)
```

```output
the 39 of 49
palm 6 of 49
orchid 1 of 49
```

```widget cell id=weigh-a-word
lang: python
title: Weigh a word
task: Finish `idf`, the weight of a word: the logarithm of all pieces divided by the pieces that hold the word. A word in every piece gets 0. The last line asks for the piece that fits "the orchid" best.
code:
  import csv, re
  from math import log

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      rows = [*csv.DictReader(f)]
  texts = [words(r['text'])
           for r in rows]
  N = len(texts)

  def idf(word):
      n = sum(word in t
              for t in texts)
      return 1

  def weight(question, text):
      return sum(
          text.count(w) * idf(w)
          for w in words(question))

  for w in ('the', 'palm',
            'orchid'):
      print(w, round(idf(w), 2))
  best = max(texts, key=lambda t:
      weight('the orchid', t))
  print(*best[:5])
key:
  import csv, re
  from math import log

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      rows = [*csv.DictReader(f)]
  texts = [words(r['text'])
           for r in rows]
  N = len(texts)

  def idf(word):
      n = sum(word in t
              for t in texts)
      return log(N / n)

  def weight(question, text):
      return sum(
          text.count(w) * idf(w)
          for w in words(question))

  for w in ('the', 'palm',
            'orchid'):
      print(w, round(idf(w), 2))
  best = max(texts, key=lambda t:
      weight('the orchid', t))
  print(*best[:5])
accept:
  import csv, re
  from math import log

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      rows = [*csv.DictReader(f)]
  texts = [words(r['text'])
           for r in rows]
  N = len(texts)

  def idf(word):
      n = sum(word in t
              for t in texts)
      return log(N) - log(n)

  def weight(question, text):
      return sum(
          text.count(w) * idf(w)
          for w in words(question))

  for w in ('the', 'palm',
            'orchid'):
      print(w, round(idf(w), 2))
  best = max(texts, key=lambda t:
      weight('the orchid', t))
  print(*best[:5])
reject:
  import csv, re
  from math import log

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      rows = [*csv.DictReader(f)]
  texts = [words(r['text'])
           for r in rows]
  N = len(texts)

  def idf(word):
      n = sum(word in t
              for t in texts)
      return 1

  def weight(question, text):
      return sum(
          text.count(w) * idf(w)
          for w in words(question))

  for w in ('the', 'palm',
            'orchid'):
      print(w, round(idf(w), 2))
  best = max(texts, key=lambda t:
      weight('the orchid', t))
  print(*best[:5])
reply: Every word weighs 1 now, so the piece with the most `the` wins. Use `N` and `n`.
reject:
  import csv, re
  from math import log

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      rows = [*csv.DictReader(f)]
  texts = [words(r['text'])
           for r in rows]
  N = len(texts)

  def idf(word):
      n = sum(word in t
              for t in texts)
      return log(n / N)

  def weight(question, text):
      return sum(
          text.count(w) * idf(w)
          for w in words(question))

  for w in ('the', 'palm',
            'orchid'):
      print(w, round(idf(w), 2))
  best = max(texts, key=lambda t:
      weight('the orchid', t))
  print(*best[:5])
reply: Turned round: this is below 0. Divide all pieces by those that hold the word.
reject:
  import csv, re
  from math import log

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      rows = [*csv.DictReader(f)]
  texts = [words(r['text'])
           for r in rows]
  N = len(texts)

  def idf(word):
      n = sum(word in t
              for t in texts)
      return N / n

  def weight(question, text):
      return sum(
          text.count(w) * idf(w)
          for w in words(question))

  for w in ('the', 'palm',
            'orchid'):
      print(w, round(idf(w), 2))
  best = max(texts, key=lambda t:
      weight('the orchid', t))
  print(*best[:5])
reply: Without the logarithm, one rare word shouts down all others. Put `log( )` around it.
reject:
  import csv, re
  from math import log

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      rows = [*csv.DictReader(f)]
  texts = [words(r['text'])
           for r in rows]
  N = len(texts)

  def idf(word):
      n = sum(t.count(word)
              for t in texts)
      return log(N / n)

  def weight(question, text):
      return sum(
          text.count(w) * idf(w)
          for w in words(question))

  for w in ('the', 'palm',
            'orchid'):
      print(w, round(idf(w), 2))
  best = max(texts, key=lambda t:
      weight('the orchid', t))
  print(*best[:5])
reply: Count pieces, not places: a word that stands three times in one piece is in one piece.
reject:
  import csv, re
  from math import log10 as log

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      rows = [*csv.DictReader(f)]
  texts = [words(r['text'])
           for r in rows]
  N = len(texts)

  def idf(word):
      n = sum(word in t
              for t in texts)
      return log(N / n)

  def weight(question, text):
      return sum(
          text.count(w) * idf(w)
          for w in words(question))

  for w in ('the', 'palm',
            'orchid'):
      print(w, round(idf(w), 2))
  best = max(texts, key=lambda t:
      weight('the orchid', t))
  print(*best[:5])
reply: That is another logarithm. The order stays, but the numbers differ from ours: say which one you use.
reject:
  import csv, re
  from math import log

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      rows = [*csv.DictReader(f)]
  texts = [words(r['text'])
           for r in rows]
  N = len(texts)

  def idf(word):
      n = sum(word in t
              for t in texts)
      return log(N - n)

  def weight(question, text):
      return sum(
          text.count(w) * idf(w)
          for w in words(question))

  for w in ('the', 'palm',
            'orchid'):
      print(w, round(idf(w), 2))
  best = max(texts, key=lambda t:
      weight('the orchid', t))
  print(*best[:5])
reply: Divide, do not subtract: how many times more pieces are there than those with the word?
expect:
  the 0.23
  palm 2.1
  orchid 3.89
  the ghost orchid stands behind
coach: return 1\s*\n => Every word weighs 1 now, so the piece with the most `the` wins. Use `N` and `n`.
coach: log\(\s*n\s*/\s*N\s*\) => Turned round: this is below 0. Divide all pieces by those that hold the word.
coach: N\s*-\s*n => Divide, do not subtract: how many times more pieces are there than those with the word?
coach: log10 => That is another logarithm. The order stays, but the numbers differ from ours: say which one you use.
coach: return N\s*/\s*n => Without the logarithm, one rare word shouts down all others. Put `log( )` around it.
coach: t\.count\(word\) => Count pieces, not places: a word that stands three times in one piece is in one piece.
miss: Four lines: three words with their weights, the rare one highest, and the start of the piece about the orchid.
hint: `log(N / n)`: if a word stands in all pieces, `N / n` is 1, and its logarithm is 0.
```

# words.enough Enough is enough: BM25 (360)

```python body id=enough-is-enough
def part(f, long):
    k1, b = 1.2, 0.75
    room = 1 - b + b * long
    return round(f * (k1 + 1)
        / (f + k1 * room), 2)

for f in (1, 2, 5, 50):
    print(f, 'times:', part(f, 1))
print('short text:', part(1, 0.5))
print('long text: ', part(1, 2))
```

```output
1 times: 1.0
2 times: 1.38
5 times: 1.77
50 times: 2.15
short text: 1.26
long text:  0.71
```

```widget cell id=finish-bm25
lang: python
title: Finish BM25
task: Finish `part`, the middle of BM25. `f` is how often the word stands in the piece `t`. Take `k1` and `b` as they are. `room` is above 1 for a piece that is longer than the middle one. Then: `f` times `k1 + 1`, divided by `f` plus `k1` times `room`.
code:
  import csv, re
  from math import log

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return [w for w in found
              if w not in small]

  T = {}
  for r in load('pieces.csv'):
      T[r['id']] = (words(r['head'])
          + words(r['text']))
  N = len(T)
  middle = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / middle)
      return 1

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), t)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      print(*best[:3])
key:
  import csv, re
  from math import log

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return [w for w in found
              if w not in small]

  T = {}
  for r in load('pieces.csv'):
      T[r['id']] = (words(r['head'])
          + words(r['text']))
  N = len(T)
  middle = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / middle)
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), t)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      print(*best[:3])
accept:
  import csv, re
  from math import log

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return [w for w in found
              if w not in small]

  T = {}
  for r in load('pieces.csv'):
      T[r['id']] = (words(r['head'])
          + words(r['text']))
  N = len(T)
  middle = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / middle)
      top = f * (k1 + 1)
      return top / (f + k1 * room)

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), t)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      print(*best[:3])
reject:
  import csv, re
  from math import log

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return [w for w in found
              if w not in small]

  T = {}
  for r in load('pieces.csv'):
      T[r['id']] = (words(r['head'])
          + words(r['text']))
  N = len(T)
  middle = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / middle)
      return 1

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), t)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      print(*best[:3])
reply: Every piece gets the same now, whether it holds the word or not. Use `f` and `room`.
reject:
  import csv, re
  from math import log

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return [w for w in found
              if w not in small]

  T = {}
  for r in load('pieces.csv'):
      T[r['id']] = (words(r['head'])
          + words(r['text']))
  N = len(T)
  middle = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / middle)
      return (f * (k1 + 1)
              / f + k1 * room)

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), t)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      print(*best[:3])
reply: The brackets are missing. Without them only `f` stands below the line: `/ (f + k1 * room)`.
reject:
  import csv, re
  from math import log

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return [w for w in found
              if w not in small]

  T = {}
  for r in load('pieces.csv'):
      T[r['id']] = (words(r['head'])
          + words(r['text']))
  N = len(T)
  middle = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / middle)
      return ((f + k1 * room)
              / (k1 + 1))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), t)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      print(*best[:3])
reply: Turned round: `f * (k1 + 1)` stands above the line, and `f + k1 * room` below it.
reject:
  import csv, re
  from math import log

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return [w for w in found
              if w not in small]

  T = {}
  for r in load('pieces.csv'):
      T[r['id']] = (words(r['head'])
          + words(r['text']))
  N = len(T)
  middle = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / middle)
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), t)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    score(q, T[i]))
      print(*best[:3])
reply: The smallest score stands first now. The minus in front of `score` was right.
expect:
  P22 P47 P48
  P29 P26 P01
  P34 P40 P14
coach: return 1\s*\n => Every piece gets the same now, whether it holds the word or not. Use `f` and `room`.
coach: :\s*\n\s*score\(q => The smallest score stands first now. The minus in front of `score` was right.
coach: return \(\(f \+ k1|/\s*\(k1 \+ 1\) => Turned round: `f * (k1 + 1)` stands above the line, and `f + k1 * room` below it.
coach: /\s*f\s*\+ => The brackets are missing. Without them only `f` stands below the line: `/ (f + k1 * room)`.
miss: Three lines with three ids each. The first ones are P22, P29 and P34.
hint: Below the line stands a sum, so it needs brackets: `(f + k1 * room)`.
```

# words.blind What words cannot see (290)

```python body id=puppy-is-no-dog
import csv, re

def load(name):
    with open(name) as f:
        return list(
            csv.DictReader(f))

small = {r['word'] for r in
         load('small_words.csv')}

def words(text):
    t = text.lower()
    found = re.findall(r'\w+', t)
    return {w for w in found
            if w not in small}

known = set()
for p in load('pieces.csv'):
    known |= words(p['head'] + ' '
                   + p['text'])

for w in ('dog', 'dogs', 'puppy',
          'tripod', 'tripods'):
    print(w, w in known)
```

```output
dog False
dogs True
puppy False
tripod True
tripods True
```

```widget cell id=words-nobody-has
lang: python
title: Words that stand nowhere
task: Our 40 questions hold many words that stand in no piece. Finish the loop: `new` is the set of these words. A question is lost if all of its words are new. Word search finds nothing for it.
code:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return {w for w in found
              if w not in small}

  known = set()
  for p in load('pieces.csv'):
      known |= words(p['head'] + ' '
                     + p['text'])

  asked, strange, lost = 0, 0, 0
  for q in load('questions.csv'):
      mine = words(q['question'])
      new = mine
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
key:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return {w for w in found
              if w not in small}

  known = set()
  for p in load('pieces.csv'):
      known |= words(p['head'] + ' '
                     + p['text'])

  asked, strange, lost = 0, 0, 0
  for q in load('questions.csv'):
      mine = words(q['question'])
      new = {w for w in mine
             if w not in known}
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
accept:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return {w for w in found
              if w not in small}

  known = set()
  for p in load('pieces.csv'):
      known |= words(p['head'] + ' '
                     + p['text'])

  asked, strange, lost = 0, 0, 0
  for q in load('questions.csv'):
      mine = words(q['question'])
      new = mine - known
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return {w for w in found
              if w not in small}

  known = set()
  for p in load('pieces.csv'):
      known |= words(p['head'] + ' '
                     + p['text'])

  asked, strange, lost = 0, 0, 0
  for q in load('questions.csv'):
      mine = words(q['question'])
      new = mine
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: Every word is called new now. Keep only those that are not in `known`.
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return {w for w in found
              if w not in small}

  known = set()
  for p in load('pieces.csv'):
      known |= words(p['head'] + ' '
                     + p['text'])

  asked, strange, lost = 0, 0, 0
  for q in load('questions.csv'):
      mine = words(q['question'])
      new = {w for w in mine
             if w in known}
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: These are the words that our pieces do have. You want the others.
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return {w for w in found
              if w not in small}

  known = set()
  for p in load('pieces.csv'):
      known |= words(p['head'] + ' '
                     + p['text'])

  asked, strange, lost = 0, 0, 0
  for q in load('questions.csv'):
      mine = words(q['question'])
      new = known - mine
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: Turned round: this gives the words of the pieces that nobody asked for. Write `mine - known`.
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return {w for w in found
              if w not in small}

  known = set()
  for p in load('pieces.csv'):
      known |= words(p['head'] + ' '
                     + p['text'])

  asked, strange, lost = 0, 0, 0
  for q in load('questions.csv'):
      mine = words(q['question'])
      new = {w for w in mine
             if w not in known}
      asked += len(mine)
      strange += len(new)
      if new:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: One new word does not make a question lost. It is lost if `new` and `mine` are the same.
reject:
  import csv, re

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  small = {r['word'] for r in
           load('small_words.csv')}

  def words(text):
      t = text.lower()
      found = re.findall(r'\w+', t)
      return {w for w in found
              if w not in small}

  known = set()
  for p in load('pieces.csv'):
      known |= words(p['head'] + ' '
                     + p['text'])

  asked, strange, lost = 0, 0, 0
  for q in load('questions.csv'):
      mine = words(q['question'])
      new = [w for w in mine
             if w not in known]
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: A list is never equal to a set, so no question counts as lost. Use `{ }`.
expect:
  45 of 109
  5 questions lost
coach: new = mine\s*\n => Every word is called new now. Keep only those that are not in `known`.
coach: known\s*-\s*mine => Turned round: this gives the words of the pieces that nobody asked for. Write `mine - known`.
coach: if w in known => These are the words that our pieces do have. You want the others.
coach: if new: => One new word does not make a question lost. It is lost if `new` and `mine` are the same.
coach: new = \[ => A list is never equal to a set, so no question counts as lost. Use `{ }`.
miss: Two lines: how many words stand nowhere, and how many questions are lost.
hint: A set can take another one away: `mine - known`.
```

# words.hits Was the right one among them? (450)

```python body id=hit-or-miss
import csv

def load(name):
    with open(name) as f:
        return list(
            csv.DictReader(f))

ranks = {r['id']: r for r
         in load('ranks.csv')}
asks = [q for q
        in load('questions.csv')
        if q['right']]

for k in (1, 3, 10):
    hits = 0
    for q in asks:
        r = ranks[q['id']]
        top = r['words'].split()
        top = top[:k]
        right = q['right'].split()
        if set(top) & set(right):
            hits += 1
    print(k, hits, 'of',
          len(asks))
```

```output
1 20 of 36
3 23 of 36
10 23 of 36
```

```widget cell id=recall-and-precision
lang: python
title: Found, and worth reading
task: `n` is how many right pieces are among the first three. Finish the two functions. Recall: which share of the right pieces was found? Precision: which share of the three places holds a right piece? An empty place counts as well, for word search sometimes finds fewer than three.
code:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def recall(top, right):
      n = len(set(top) & set(right))
      return n

  def precision(top, right):
      n = len(set(top) & set(right))
      return n

  for way in ('words', 'meaning'):
      r, p = [], []
      for q in asks:
          top = ranks[q['id']][way]
          top = top.split()[:3]
          right = q['right'].split()
          r.append(
              recall(top, right))
          p.append(
              precision(top, right))
      n = len(asks)
      print(way,
            round(sum(r) / n, 2),
            round(sum(p) / n, 2))
key:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def recall(top, right):
      n = len(set(top) & set(right))
      return n / len(right)

  def precision(top, right):
      n = len(set(top) & set(right))
      return n / 3

  for way in ('words', 'meaning'):
      r, p = [], []
      for q in asks:
          top = ranks[q['id']][way]
          top = top.split()[:3]
          right = q['right'].split()
          r.append(
              recall(top, right))
          p.append(
              precision(top, right))
      n = len(asks)
      print(way,
            round(sum(r) / n, 2),
            round(sum(p) / n, 2))
accept:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def recall(top, right):
      return len(set(top) & set(right)) / len(right)

  def precision(top, right):
      n = len(set(top) & set(right))
      return n / 3

  for way in ('words', 'meaning'):
      r, p = [], []
      for q in asks:
          top = ranks[q['id']][way]
          top = top.split()[:3]
          right = q['right'].split()
          r.append(
              recall(top, right))
          p.append(
              precision(top, right))
      n = len(asks)
      print(way,
            round(sum(r) / n, 2),
            round(sum(p) / n, 2))
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def recall(top, right):
      n = len(set(top) & set(right))
      return n

  def precision(top, right):
      n = len(set(top) & set(right))
      return n

  for way in ('words', 'meaning'):
      r, p = [], []
      for q in asks:
          top = ranks[q['id']][way]
          top = top.split()[:3]
          right = q['right'].split()
          r.append(
              recall(top, right))
          p.append(
              precision(top, right))
      n = len(asks)
      print(way,
            round(sum(r) / n, 2),
            round(sum(p) / n, 2))
reply: `n` is a number of pieces. A share needs something to divide by.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def recall(top, right):
      n = len(set(top) & set(right))
      return n / len(top)

  def precision(top, right):
      n = len(set(top) & set(right))
      return n / len(right)

  for way in ('words', 'meaning'):
      r, p = [], []
      for q in asks:
          top = ranks[q['id']][way]
          top = top.split()[:3]
          right = q['right'].split()
          r.append(
              recall(top, right))
          p.append(
              precision(top, right))
      n = len(asks)
      print(way,
            round(sum(r) / n, 2),
            round(sum(p) / n, 2))
reply: The two are swapped. Recall divides by the right pieces, precision by the three places.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def recall(top, right):
      n = len(set(top) & set(right))
      return n / len(right)

  def precision(top, right):
      n = len(set(top) & set(right))
      return n / len(right)

  for way in ('words', 'meaning'):
      r, p = [], []
      for q in asks:
          top = ranks[q['id']][way]
          top = top.split()[:3]
          right = q['right'].split()
          r.append(
              recall(top, right))
          p.append(
              precision(top, right))
      n = len(asks)
      print(way,
            round(sum(r) / n, 2),
            round(sum(p) / n, 2))
reply: Precision asks about the three places, so divide by 3.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def recall(top, right):
      n = len(set(top) & set(right))
      return n / 3

  def precision(top, right):
      n = len(set(top) & set(right))
      return n / 3

  for way in ('words', 'meaning'):
      r, p = [], []
      for q in asks:
          top = ranks[q['id']][way]
          top = top.split()[:3]
          right = q['right'].split()
          r.append(
              recall(top, right))
          p.append(
              precision(top, right))
      n = len(asks)
      print(way,
            round(sum(r) / n, 2),
            round(sum(p) / n, 2))
reply: Three is the number of places. Recall asks how many right ones there are: `len(right)`.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def recall(top, right):
      n = len(set(top) & set(right))
      return n > 0

  def precision(top, right):
      n = len(set(top) & set(right))
      return n / 3

  for way in ('words', 'meaning'):
      r, p = [], []
      for q in asks:
          top = ranks[q['id']][way]
          top = top.split()[:3]
          right = q['right'].split()
          r.append(
              recall(top, right))
          p.append(
              precision(top, right))
      n = len(asks)
      print(way,
            round(sum(r) / n, 2),
            round(sum(p) / n, 2))
reply: That is a hit: is at least one there? Recall is a share, for three of our questions need two pieces.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def recall(top, right):
      n = len(set(top) & set(right))
      return n / len(right)

  def precision(top, right):
      n = len(set(top) & set(right))
      return n / len(top) if top else 0

  for way in ('words', 'meaning'):
      r, p = [], []
      for q in asks:
          top = ranks[q['id']][way]
          top = top.split()[:3]
          right = q['right'].split()
          r.append(
              recall(top, right))
          p.append(
              precision(top, right))
      n = len(asks)
      print(way,
            round(sum(r) / n, 2),
            round(sum(p) / n, 2))
reply: Some tools divide by the pieces that came back. Then a search looks precise because it found little. Divide by the 3 places.
expect:
  words 0.62 0.21
  meaning 0.83 0.3
coach: def recall[\s\S]*?/ (3|len\(top\))[\s\S]*?def precision[\s\S]*?/ len\(right\) => The two are swapped. Recall divides by the right pieces, precision by the three places.
coach: def recall[\s\S]*?/ (3|len\(top\))[\s\S]*?def precision => Three is the number of places. Recall asks how many right ones there are: `len(right)`.
coach: n > 0|bool\(n\)|min\( => That is a hit: is at least one there? Recall is a share, for three of our questions need two pieces.
coach: def precision[\s\S]*?/ len\(right\) => Precision asks about the three places, so divide by 3.
coach: return n\s*\n => `n` is a number of pieces. A share needs something to divide by.
coach: def precision[\s\S]*?/ (len\(top\)|max\() => Some tools divide by the pieces that came back. Then a search looks precise because it found little. Divide by the 3 places.
miss: Two lines: words 0.62 and 0.21, meaning 0.83 and 0.3.
hint: Recall divides by the right pieces, precision by the three places.
```

```python body id=which-size-finds-more
import csv, re
from math import log

def load(name):
    with open(name) as f:
        return list(
            csv.DictReader(f))

small = {r['word'] for r in
         load('small_words.csv')}

def words(text):
    t = text.lower()
    found = re.findall(r'\w+', t)
    return {w for w in found
            if w not in small}

text = ' '.join(
    p['text'] for p in
    load('pieces.csv')).split()
asks = [q for q
        in load('questions.csv')
        if q['proof']]

def first(ask, size):
    cuts = [
        ' '.join(text[i:i+size])
        for i in range(
            0, len(text), size)]
    bags = list(map(words, cuts))
    mine = words(ask)
    def weigh(w):
        n = sum(w in b
                for b in bags)
        return log(len(bags) / n)
    def fit(c):
        both = mine & words(c)
        return sum(map(
            weigh, sorted(both)))
    cuts.sort(key=fit,
              reverse=True)
    return cuts

for size in (10, 20, 40, 80):
    one, same = 0, 0
    for q in asks:
        top = first(
            q['question'], size)
        some = top[:160 // size]
        in_it = [q['proof'] in c
                 for c in some]
        one += in_it[0]
        same += any(in_it)
    print(size, len(top),
          one, same)
```

```output
10 93 10 15
20 47 13 22
40 24 17 23
80 12 21 23
```

# words.place How far up? (290)

```python body id=best-on-top
from math import log2

def gain(grades):
    return sum(
        g / log2(place + 1)
        for place, g
        in enumerate(grades, 1))

# full answer 2, a hint 1
best = gain([2, 1, 0])
for found in ([2, 0, 1],
              [0, 1, 2]):
    print(found, round(
        gain(found) / best, 2))
```

```output
[2, 0, 1] 0.95
[0, 1, 2] 0.62
```

```widget cell id=one-over-the-place
lang: python
title: One over the place
task: Finish `first`. If the first right piece stands at place 1, it gives 1, at place 2 a half, at place 3 a third. If no right piece is there, it gives 0. The mean of these is the MRR.
code:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def first(top, right):
      return int(top[:1] == right)

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
key:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def first(top, right):
      for place, p in enumerate(top, 1):
          if p in right:
              return 1 / place
      return 0

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
accept:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def first(top, right):
      places = [k for k, p in enumerate(top, 1) if p in right]
      return 1 / places[0] if places else 0

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def first(top, right):
      return int(top[:1] == right)

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reply: That is 1 for the first place and 0 for all others. A right piece at place 2 is worth a half.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def first(top, right):
      for place, p in enumerate(top):
          if p in right:
              return 1 / (place or 1)
      return 0

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reply: Python counts from 0, so place 2 gets the number 1. Start at 1: `enumerate(top, 1)`.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def first(top, right):
      for place, p in enumerate(top, 1):
          if p in right:
              return place
      return 0

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reply: That is the place itself: a larger number would be better. Give back `1 / place`.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def first(top, right):
      for place, p in enumerate(top, 1):
          if p in right:
              return 1 / place
          return 0

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reply: `return 0` stands in the loop, so only the first piece is looked at. Move it to the left.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def first(top, right):
      n = 0
      for place, p in enumerate(top, 1):
          if p in right:
              n += 1 / place
      return n

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reply: Only the first right piece counts here. Give the number back as soon as you meet it.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  ranks = {r['id']: r for r
           in load('ranks.csv')}
  asks = [q for q
          in load('questions.csv')
          if q['right']]

  def first(top, right):
      for place, p in enumerate(top, 1):
          if p == right:
              return 1 / place
      return 0

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reply: `right` is a list, because some questions need two pieces. Ask whether `p` is `in right`.
expect:
  words 0.6
  meaning 0.72
coach: \bright in top\b|\bp == right|\bright == p\b => `right` is a list, because some questions need two pieces. Ask whether `p` is `in right`.
coach: top\[:1\] == right => That is 1 for the first place and 0 for all others. A right piece at place 2 is worth a half.
coach: enumerate\(\s*top\s*\)|index\([^)]*\)(?!\s*\+) => Python counts from 0, so place 2 gets the number 1. Start at 1: `enumerate(top, 1)`.
coach: \n        return 0 => `return 0` stands in the loop, so only the first piece is looked at. Move it to the left.
coach: \+= 1 / place => Only the first right piece counts here. Give the number back as soon as you meet it.
coach: return place => That is the place itself: a larger number would be better. Give back `1 / place`.
miss: Two lines: words 0.6, meaning 0.72.
hint: Go through `top` with `enumerate(top, 1)`, and give back `1 / place` at the first piece that is right.
```
