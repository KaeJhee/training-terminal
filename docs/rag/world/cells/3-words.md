# words.list The list at the back of the book (300)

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
task: Finish the two loops: for each word of the texts, `index` holds the ids of the pieces in which it stands. An id stands only once in the list of a word, even if the piece has the word three times.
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
  print(len(index), 'words')
key:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      found = set(words(p['text']))
      for word in found:
          ids = index.setdefault(
              word, [])
          ids.append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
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
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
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
  print(len(index), 'words')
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
  print(len(index), 'words')
reply: `word` is still the heading. Go through the words of `p['text']` with a second loop.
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
      index.setdefault(
          word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `word` is still the heading. Go through the words of `p['text']` with a second loop.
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
  print(len(index), 'words')
reply: The word `crowns` stands twice in some prices, so their ids come twice. Go through `set(words(...))`.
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
          if word in index:
              index[word].append(p['id'])
          else:
              index[word] = [p['id']]

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: The word `crowns` stands twice in some prices, so their ids come twice. Go through `set(words(...))`.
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
  print(len(index), 'words')
reply: This puts a new list there each time, and the ids before it are lost. Add to the list with `append`.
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
  print(len(index), 'words')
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
  print(len(index), 'words')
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
      for word in p['text']:
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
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
  print(len(index), 'words')
reply: The list needs the id of the piece, `p['id']`.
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
              word, []).append(word)

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: The list needs the id of the piece, `p['id']`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      word = words(p['text'])
      index.setdefault(
          word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: This puts all words into `word` at once. Go through them with a second loop: `for word in ...`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set(words(p['head'])):
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: The task asks for the words of the text. Leave `p['head']` out.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set(words(p['head'] + ' ' + p['text'])):
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: The task asks for the words of the text. Leave `p['head']` out.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set(words(p)):
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `p` is the whole row. Its text is `p['text']`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set(words(text)):
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `p` is the whole row. Its text is `p['text']`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in sorted(set(words(p['text']))):
          index[word].append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: A new word has no list in `index` yet. `setdefault(word, [])` makes one.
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
          index.setdefault(word, p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `setdefault` puts something there only if the word is new, so all later ids are lost. Give it an empty list, and add the id with `append`.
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
          index.setdefault(word, [p['id']])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `setdefault` puts something there only if the word is new, so all later ids are lost. Give it an empty list, and add the id with `append`.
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
          index.setdefault(word, [])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `setdefault` gives you the list of the word. Now add the id to it: `.append(p['id'])`.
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
          index.setdefault(word, []) + [p['id']]

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `+` makes a new list, and nobody keeps it. `append` adds to the list that stands in `index`.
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
          index.get(word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `get` lends you an empty list, but does not put it into `index`. `setdefault` does both.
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
          index.setdefault(word, []).extend(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: An id is a text, so this adds its letters one by one. `append` adds it in one piece.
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
          index.setdefault(word, set()).add(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            len(index.get(word, [])))
  print(len(index), 'words')
reply: A set keeps no order, so the ids may come in any order. Collect them in a list, with `[]` and `append`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  for p in pieces:
      index = {}
      for word in set(words(p['text'])):
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `index` is made anew for each piece. Make it once, above the loop.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in sorted(set(words(p['text']))):
          pass
      index.setdefault(
          word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: This line stands beside the second loop, so it runs once for each piece, with the last word. Move it into the loop.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set(words(p['text']))
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: A line with `for` ends in a colon.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set(words(p['text']):
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: Three brackets are opened in this line, and only two are closed.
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
          if word not in index:
              index[word] = [p['id']]

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: Only the first id of a word gets in. Later ones need a line of their own, with `append`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in sorted(set(words(p['text']))):
          index[word] += [p['id']]

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: A new word has no list in `index` yet. `setdefault(word, [])` makes one.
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
          index.append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `index` holds a list for each word. Add to the list of this word, not to `index` itself.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for w in set(words(p['text'])):
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: The loop calls the word by another name than the line below it. Use one name in both.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      word = p['text']
      index[word] = [p['id']]

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: This puts all words into `word` at once. Go through them with a second loop: `for word in ...`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in p:
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `p` is the whole row. Its text is `p['text']`.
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
              word, []).append(id)

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: The list needs the id of the piece, `p['id']`.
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
      index.setdefault(word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: The line below `for` must stand four places further in than `for` itself.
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
              word, []).append p['id']

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `append` needs brackets around the id: `append(p['id'])`.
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
              word, [].append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: The bracket behind `setdefault` is still open. Close it in front of `.append`.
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
          index.setdefault(word, [])
              .append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: A line cannot begin with a dot here. Put `.append(...)` right behind `setdefault(...)`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set words(p['text']):
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `set` and `words` need brackets around what they work on: `set(words(p['text']))`.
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
          if word not in index
              index[word] = []
          index[word].append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: A line with `if` ends in a colon.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in ('roof', 'crowns',
                   'orchid', 'puppy'):
          if word in words(p['text']):
              index.setdefault(
                  word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: Your list must know every word of the texts, not only the four that are printed. Go through the words of `p['text']`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for p in pieces:
          for word in set(
                  words(p['text'])):
              index.setdefault(
                  word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: The loop over the pieces stands there already. With a second one, each id comes 49 times.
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
              word, []).append(pieces['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `pieces` holds all rows. The one that the loop has in its hand is `p`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in p['head'].lower().split():
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: The task asks for the words of the text. Leave `p['head']` out.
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
              'word', []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: In quotes, `word` is always the same four letters. Without them it is the word that the loop has in its hand.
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
              word).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: Without a second value, `setdefault` puts `None` there. Give it an empty list: `setdefault(word, [])`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in sorted(set(words(p['text']))):
          index[word].setdefault(
              []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `setdefault` belongs to `index` itself: `index.setdefault(word, [])`.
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
          if word in index:
              index[word].append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: A new word gets no id here. Its list must begin with this one: `index[word] = [p['id']]`.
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
          if word in index:
              index[word].append(p['id'])
          else:
              index[word] = []

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: A new word gets no id here. Its list must begin with this one: `index[word] = [p['id']]`.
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
              word, []).append(i)

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `i` belongs to the example above. Here the id of the piece is `p['id']`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set(words(p.text)):
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: A row is a dict. Its parts are fetched with square brackets and quotes: `p['text']` and `p['id']`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set(words(p[text])):
          index.setdefault(
              word, []).append(p[id])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: Without quotes, Python looks for a name of its own. Write `p['text']` and `p['id']`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for i, text in pieces.items():
      for word in words(text):
          index.setdefault(
              word, []).append(i)

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `pieces` is a list of rows, and only a dict has `items()`. Leave the line `for p in pieces` as it was. Then take `p['text']` and `p['id']`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for i, text in p.items():
          for word in words(text):
              index.setdefault(
                  word, []).append(i)

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `p` is the whole row. Its text is `p['text']`.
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
              word, []).append([p['id']])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: The square brackets make a new list, and that goes into the list as a whole. Leave them out: `append(p['id'])`.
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
          ids = index.setdefault(
              word, [])
          ids.append([p["id"]])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: The square brackets make a new list, and that goes into the list as a whole. Leave them out: `append(p['id'])`.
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
          index[word] = index.get(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `append` changes a list and gives nothing back, so `None` lands in `index`. Write `index.setdefault(word, []).append(...)` with nothing in front.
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
          index[word] = index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `append` changes a list and gives nothing back, so `None` lands in `index`. Write `index.setdefault(word, []).append(...)` with nothing in front.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in sorted(set(words(p['text']))):
          if p['id'] not in index[word]:
              index[word].append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: A new word has no list in `index` yet. `setdefault(word, [])` makes one.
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
          if word not in index:
              index.setdefault(
                  word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: This line runs only for a new word, so all later ids are lost. Leave the `if` out: `setdefault` looks for itself.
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
          if word not in index:
              index.setdefault(
                  word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: This line runs only for a new word, so all later ids are lost. Leave the `if` out: `setdefault` looks for itself.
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
          index[word] = []
          index[word].append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: Each piece gives the word a new, empty list here, and the ids before it are lost. Do that only `if word not in index`.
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
              p['id'], []).append(word)

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: Turned round: each word has a list, and the ids go into it.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in words(set(p['text'])):
          index.setdefault(
              word, []).append(p['id'])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `words` wants a text, and a set is none. First `words`, then `set`: `set(words(p['text']))`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in words(p["text"]):
          index.setdefault(
              word, []).append(p["id"])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: The word `crowns` stands twice in some prices, so their ids come twice. Go through `set(words(...))`.
reject:
  import csv, re

  def words(text):
      t = text.lower()
      return re.findall(r'\w+', t)

  with open('pieces.csv') as f:
      pieces = [*csv.DictReader(f)]

  index = {}
  for p in pieces:
      for word in set(words(p["text"])):
          index.setdefault(
              word, []).append(p["text"])

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: The list needs the id of the piece, `p['id']`.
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
              word, []).append(p['id']

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: The bracket behind `append` is still open. Close it at the end of the line.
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
          index.setdefault(word, []) = p['id']

  for word in ('roof', 'crowns',
               'orchid', 'puppy'):
      print(word,
            *index.get(word, []))
  print(len(index), 'words')
reply: `setdefault` hands you the list of the word. Nothing can be put in its place. Add to that list: `.append(p['id'])`.
reject:
  print('roof P15 P16')
  print('crowns P02 P08 P09 P10 P11 P31')
  print('orchid P38')
  print('puppy')
  print('431 words')
reply: These lines were typed by hand. Let the two loops fill `index`, and leave the prints as they are.
needs: These lines were typed by hand. Let the two loops fill `index`, and leave the prints as they are.
  index.get(word, [])
expect:
  roof P15 P16
  crowns P02 P08 P09 P10 P11 P31
  orchid P38
  puppy
  431 words
syntax: append\s+p => `append` needs brackets around the id: `append(p['id'])`.
syntax: \[\]\.append => The bracket behind `setdefault` is still open. Close it in front of `.append`.
syntax: \n\s*\.append => A line cannot begin with a dot here. Put `.append(...)` right behind `setdefault(...)`.
syntax: \b(set|words)\s+(words|p)\b => `set` and `words` need brackets around what they work on: `set(words(p['text']))`.
syntax: if [^\n:]*\n => A line with `if` ends in a colon.
syntax: for \w+ in (set|words)\([^\n:]*\n => A line with `for` ends in a colon.
syntax: set\(\s*words\(\s*p\[[^\]]*\]\s*\)\s*: => Three brackets are opened in this line, and only two are closed.
syntax: for \w+ in [^\n]*:\n {0,4}index => The line below `for` must stand four places further in than `for` itself.
syntax: append\([^()\n]*\n => The bracket behind `append` is still open. Close it at the end of the line.
syntax: setdefault\([^)]*\)\s*=[^=] => `setdefault` hands you the list of the word. Nothing can be put in its place. Add to that list: `.append(p['id'])`.
coach: \n +index\s*=\s*(\{\}|dict\(\)) => `index` is made anew for each piece. Make it once, above the loop.
coach: \bp\.(text|id|head)\b => A row is a dict. Its parts are fetched with square brackets and quotes: `p['text']` and `p['id']`.
coach: \bp\[(text|id|head)\] => Without quotes, Python looks for a name of its own. Write `p['text']` and `p['id']`.
coach: \b(pieces|texts)\.(items|keys|values)\( => `pieces` is a list of rows, and only a dict has `items()`. Leave the line `for p in pieces` as it was. Then take `p['text']` and `p['id']`.
coach: words\(\s*set\( => `words` wants a text, and a set is none. First `words`, then `set`: `set(words(p['text']))`.
coach: for \w+ in (set\()?p\[['"]text['"]\](\.lower\(\))?\)?\s*: => A loop over a text goes letter by letter. Give the text to `words` first.
coach: \n {4}for word in \( => Your list must know every word of the texts, not only the four that are printed. Go through the words of `p['text']`.
coach: for p in pieces:\s*\n\s*for p in pieces => The loop over the pieces stands there already. With a second one, each id comes 49 times.
coach: \bpieces\[ => `pieces` holds all rows. The one that the loop has in its hand is `p`.
coach: for word in [^\n]*\[['"]head['"]\] => The task asks for the words of the text. Leave `p['head']` out.
coach: \.split\( => `split` leaves the dot at `roof.` and the capitals. Use `words`, which stands above.
coach: word\s*=\s*p\[['"]head['"]\](?![\s\S]*for \w+ in (set|sorted|words|\{)) => `word` is still the heading. Go through the words of `p['text']` with a second loop.
coach: word\s*=\s*(set\()?(words\(|p\[['"]text['"]\]) => This puts all words into `word` at once. Go through them with a second loop: `for word in ...`.
coach: words\([^)\n]*\[['"]head['"]\] => The task asks for the words of the text. Leave `p['head']` out.
coach: in (set\()?words\(\s*(p|text|pieces)\s*\)|in (set\()?(p|text|texts)\)?\s*:|in p\.items\( => `p` is the whole row. Its text is `p['text']`.
coach: setdefault\(\s*['"]word['"]|index\[['"]word['"]\] => In quotes, `word` is always the same four letters. Without them it is the word that the loop has in its hand.
coach: setdefault\(\s*word\s*\) => Without a second value, `setdefault` puts `None` there. Give it an empty list: `setdefault(word, [])`.
coach: index\[word\]\.setdefault => `setdefault` belongs to `index` itself: `index.setdefault(word, [])`.
coach: setdefault\(\s*p\[['"]id['"]\]|index\[p\[['"]id['"]\]\] => Turned round: each word has a list, and the ids go into it.
coach: =\s*index\.(get|setdefault)\([^)]*\)\s*\.append => `append` changes a list and gives nothing back, so `None` lands in `index`. Write `index.setdefault(word, []).append(...)` with nothing in front.
coach: \.append\(\s*\[ => The square brackets make a new list, and that goes into the list as a whole. Leave them out: `append(p['id'])`.
coach: ^(?![\s\S]*\bi\s*(=|,|in\b))[\s\S]*append\(\s*i\s*\) => `i` belongs to the example above. Here the id of the piece is `p['id']`.
coach: append\(\s*(p|p\[['"]text['"]\]|word|id|['"](id|p)['"])\s*\) => The list needs the id of the piece, `p['id']`.
coach: \.add\(|=\s*list\(\s*set\( => A set keeps no order, so the ids may come in any order. Collect them in a list, with `[]` and `append`.
coach: extend\(\s*p\[['"]id['"]\]|\+=\s*p\[['"]id['"]\] => An id is a text, so this adds its letters one by one. `append` adds it in one piece.
coach: index\.append => `index` holds a list for each word. Add to the list of this word, not to `index` itself.
coach: for (?!word\b)\w+ in (set|words|sorted)[\s\S]*(index\[|setdefault\(\s*)word\b => The loop calls the word by another name than the line below it. Use one name in both.
coach: index\.get\([^)]*\)\.append => `get` lends you an empty list, but does not put it into `index`. `setdefault` does both.
coach: setdefault\(\s*word,\s*\[?p\[['"]id['"]\]\]?\s*\) => `setdefault` puts something there only if the word is new, so all later ids are lost. Give it an empty list, and add the id with `append`.
coach: setdefault\([^)]*\)\s*\+ => `+` makes a new list, and nobody keeps it. `append` adds to the list that stands in `index`.
coach: setdefault\([^)]*\)\s*\n\s*\n => `setdefault` gives you the list of the word. Now add the id to it: `.append(p['id'])`.
coach: not in index\s*:\s*\n {12}index\.setdefault\([^.]*\.append => This line runs only for a new word, so all later ids are lost. Leave the `if` out: `setdefault` looks for itself.
coach: for word in [^\n]*:\n {8}index\[word\]\s*=\s*\[\] => Each piece gives the word a new, empty list here, and the ids before it are lost. Do that only `if word not in index`.
coach: ^(?![\s\S]*index\[word\]\s*=\s*\[p)[\s\S]*if word in index\s*: => A new word gets no id here. Its list must begin with this one: `index[word] = [p['id']]`.
coach: ^(?![\s\S]*append)[\s\S]*not in index\s*:\s*\n\s*index\[word\]\s*= => Only the first id of a word gets in. Later ones need a line of their own, with `append`.
coach: ^(?![\s\S]*append)[\s\S]*index\[word\]\s*=\s*\[p\[['"]id['"]\]\] => This puts a new list there each time, and the ids before it are lost. Add to the list with `append`.
coach: ^(?![\s\S]*(setdefault|in index\b(?!\[)|= index\.get|defaultdict))[\s\S]*index\[word\](\.append|\s*\+=) => A new word has no list in `index` yet. `setdefault(word, [])` makes one.
coach: for \w+ in (set|words|sorted)[\s\S]*\n {4}index[.\[] => This line stands beside the second loop, so it runs once for each piece, with the last word. Move it into the loop.
coach: ^(?![\s\S]*(set\(|\{\*|fromkeys))[\s\S]*in words\( => The word `crowns` stands twice in some prices, so their ids come twice. Go through `set(words(...))`.
miss: Four lines with a word and its ids, and one with the number of words. `puppy` has no ids.
hint: Two loops: one over the pieces, and in it one over `set(words(p['text']))`.
```

# words.rare Rare words count more (300)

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
task: Finish `idf`, the weight of a word: divide the number of all pieces by the number of pieces that hold the word, and take the logarithm. The last two lines ask which piece fits "the orchid" best, and print its first words.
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
reply: `idf` still gives back 1 for every word, also for `the`. Let it use `N` and `n`.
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
      w = log(N / n)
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
reply: `idf` still gives back 1 for every word, also for `the`. Let it use `N` and `n`.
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
reply: Turned round: this gives weights below 0. Divide all pieces by those that hold the word.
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
reply: That is another logarithm. The order of the words stays, but the numbers differ. Here take `log` with one number in the brackets.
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
      return log(N / n, 2)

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
reply: That is another logarithm. The order of the words stays, but the numbers differ. Here take `log` with one number in the brackets.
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
      return N - n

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
      return log(N, n)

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
reply: With a comma, the second number tells Python which logarithm to take. Divide instead, so that one number is left: `N / n`.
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
      return log(N) / n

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
reply: Divide first, then take the logarithm of what comes out.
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
      return log(N) / log(n)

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
reply: Divide first, then take the logarithm of what comes out.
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
      return log(N // n)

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
reply: `//` drops all that stands behind the point. Take a single `/`.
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
      return n / N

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
reply: This grows when a word is common, and it should shrink. Divide the other way round, then take the logarithm.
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
      return n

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
reply: This grows when a word is common, and it should shrink. Divide the other way round, then take the logarithm.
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
      return log(n)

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
reply: This grows when a word is common, and it should shrink. Divide the other way round, then take the logarithm.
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
      return 1 / n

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
reply: This does not know how many pieces there are. Start from `N / n`.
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
      print(log(N / n))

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
reply: `print` only shows the number. `return` hands it to the line that asked.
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
      return round(log(N / n))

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
reply: Rounded too soon: `weight` needs the whole number. The rounding comes at the end.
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
      return log(1 + N / n)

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
reply: That is another formula of the same family. Here leave the added 1 out.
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
      return log(N / n) + 1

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
reply: That is another formula of the same family. Here leave the added 1 out.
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
      return log(N / word)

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
reply: `word` is a text, and a text cannot be divided. Its number of pieces is `n`.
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
      return math.log(N / n)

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
reply: `log` was fetched by its own name, so write it without `math.` in front.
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
      log(N / n)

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
reply: `idf` hands nothing back yet. Put `return` in front of the number.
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
      return log(N / n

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
reply: The bracket behind `log` is still open. Close it at the end of the line.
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
      return log(N)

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
reply: This does not look at `n`, so all words weigh the same. Start from `N / n`.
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
      return log N / n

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
reply: `log` needs brackets around the number it works on: `log(N / n)`.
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
      return N / log(n)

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
reply: Divide first, then take the logarithm of what comes out.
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
      return log(N / n) / log(10)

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
reply: That is another logarithm. The order of the words stays, but the numbers differ. Here take `log` with one number in the brackets.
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
      return Log(N / n)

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
reply: Python tells capitals from small letters. Write `log`.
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
      return (N / n).log()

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
reply: `log` stands in front, and the number in its brackets: `log(N / n)`.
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
      return log(rows / n)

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
reply: That is the whole list, and nobody can divide with a list. The number of all pieces is `N`.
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
      return log(1 - n / N)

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
reply: Turned round: this gives weights below 0. Divide all pieces by those that hold the word.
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
      return 1 + log(N / n)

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
reply: That is another formula of the same family. Here leave the added 1 out.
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
      return 1 - n / N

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
reply: This grows for a rare word, too, but it never gets past 1. So the orchid would weigh hardly more than a palm. Start from `N / n`, and take the logarithm.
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
      return ln(N / n)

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
reply: School books often write `ln` for this logarithm. In Python it is called `log`.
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
      return log[N / n]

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
reply: Square brackets pick something out of a list. `log` wants round ones: `log(N / n)`.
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
      return sqrt(N / n)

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
reply: That is the root. The task asks for the logarithm: `log`.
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
      return log(N % n)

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
reply: `%` gives what is left over after a division. Take `/`.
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
      return log(texts / n)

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
reply: That is the whole list, and nobody can divide with a list. The number of all pieces is `N`.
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
      return log(1 / n)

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
reply: This does not know how many pieces there are. Start from `N / n`.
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
      return log(N) - n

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
reply: Divide first, then take the logarithm of what comes out.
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
      return 1 / log(N / n)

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
reply: The weight is the logarithm of `N / n` and nothing more. Take away what stands in front of `log( )` or behind it.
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
      return -log(N / n)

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
reply: The weight is the logarithm of `N / n` and nothing more. Take away what stands in front of `log( )` or behind it.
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
      return N / n * log(N / n)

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
reply: The weight is the logarithm of `N / n` and nothing more. Take away what stands in front of `log( )` or behind it.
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
      return n * log(N / n)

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
reply: The weight is the logarithm of `N / n` and nothing more. Take away what stands in front of `log( )` or behind it.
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
      return log(N : n)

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
reply: Python divides with `/`, not with `:`.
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
      return (log(N / n)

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
reply: One bracket is still open. Each `(` needs its `)`.
reject:
  print('the 0.23')
  print('palm 2.1')
  print('orchid 3.89')
  print('the ghost orchid stands behind')
reply: These lines were typed by hand. Let `idf` work the numbers out.
needs: These lines were typed by hand. Let `idf` work the numbers out.
  round(idf(w), 2)
expect:
  the 0.23
  palm 2.1
  orchid 3.89
  the ghost orchid stands behind
syntax: return [^\n]*: => Python divides with `/`, not with `:`.
syntax: log\s*\([^)\n]*\n => The bracket behind `log` is still open. Close it at the end of the line.
syntax: return\s*\([^()\n]*\([^()\n]*\)[^()\n]*\n => One bracket is still open. Each `(` needs its `)`.
syntax: \blog +N => `log` needs brackets around the number it works on: `log(N / n)`.
coach: return\s*log\(\s*N\s*\)\s*\n => This does not look at `n`, so all words weigh the same. Start from `N / n`.
coach: math\.log => `log` was fetched by its own name, so write it without `math.` in front.
coach: \bln\( => School books often write `ln` for this logarithm. In Python it is called `log`.
coach: \b(Log|LOG)\( => Python tells capitals from small letters. Write `log`.
coach: \)\.log\( => `log` stands in front, and the number in its brackets: `log(N / n)`.
coach: \blog\[ => Square brackets pick something out of a list. `log` wants round ones: `log(N / n)`.
coach: \bsqrt\( => That is the root. The task asks for the logarithm: `log`.
coach: return\s*1\s*\n => `idf` still gives back 1 for every word, also for `the`. Let it use `N` and `n`.
coach: count\(word\) => Count pieces, not places: a word that stands three times in one piece is in one piece.
coach: import log(10|2)|log\([^()\n]*,\s*(2|10)\s*\)|/\s*log\(\s*10 => That is another logarithm. The order of the words stays, but the numbers differ. Here take `log` with one number in the brackets.
coach: log\(\s*N\s*, => With a comma, the second number tells Python which logarithm to take. Divide instead, so that one number is left: `N / n`.
coach: // => `//` drops all that stands behind the point. Take a single `/`.
coach: N\s*%\s*n => `%` gives what is left over after a division. Take `/`.
coach: N\s*-\s*n => Divide, do not subtract: how many times more pieces are there than those with the word?
coach: /\s*word => `word` is a text, and a text cannot be divided. Its number of pieces is `n`.
coach: [\s(](texts|rows)\s*/|/\s*(texts|rows)\b => That is the whole list, and nobody can divide with a list. The number of all pieces is `N`.
coach: print\(\s*log => `print` only shows the number. `return` hands it to the line that asked.
coach: round\(\s*log => Rounded too soon: `weight` needs the whole number. The rounding comes at the end.
coach: return\s*1\s*-\s*n\s*/\s*N => This grows for a rare word, too, but it never gets past 1. So the orchid would weigh hardly more than a palm. Start from `N / n`, and take the logarithm.
coach: log\(\s*1\s*\+|1\s*\+\s*log\(|log\([^)\n]*\)\s*\+\s*1|n\s*\+\s*1 => That is another formula of the same family. Here leave the added 1 out.
coach: log\(\s*(1\s*-\s*)?n\s*/\s*N => Turned round: this gives weights below 0. Divide all pieces by those that hold the word.
coach: log\(\s*N\s*\)\s*[-+*/]\s*n|log\(\s*N\s*\)\s*/|/\s*log\(\s*n => Divide first, then take the logarithm of what comes out.
coach: return\s*(n\s*/\s*N|n\s*\n|log\(\s*n\s*\)) => This grows when a word is common, and it should shrink. Divide the other way round, then take the logarithm.
coach: return\s*N\s*/\s*n\s*\n => Without the logarithm, one rare word shouts down all others. Put `log( )` around it.
coach: 1\s*/\s*n\s*\)?\s*\n => This does not know how many pieces there are. Start from `N / n`.
coach: for t in texts\)\n((?!return)[\s\S])*def weight => `idf` hands nothing back yet. Put `return` in front of the number.
coach: [-+*/]\s*log\(|log\([^)\n]*\)\s*[-+*/] => The weight is the logarithm of `N / n` and nothing more. Take away what stands in front of `log( )` or behind it.
miss: Four lines: three words with their weights, the rare one highest, and the first words of the piece about the orchid.
hint: `log(N / n)`: if a word stands in all pieces, `N / n` is 1, and its logarithm is 0.
```

# words.enough Enough is enough: BM25 (430)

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
task: Finish `score`, the score of the piece `t`. For each word of the question, multiply its weight by its `part` in this piece, and add it all up. `part` wants two numbers: how often the word stands in `t`, and how long `t` is, where 1 is the average.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return 1

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      long = len(t) / usual
      total = 0
      for w in words(question):
          f = t.count(w)
          total += (idf(w)
                    * part(f, long))
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      long = len(t) / usual
      return sum(
          idf(w)
          * part(t.count(w), long)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          total += (idf(w)
              * part(t.count(w),
                     len(t) / usual))
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return 1

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `score` still gives 1 to every piece. Go through the words of the question, and add up `idf` times `part`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          total += idf(w)
              * part(t.count(w),
                     len(t) / usual)
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: A formula on two lines needs round brackets around all of it. Or write it on one line.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return idf(w)
          * part(t.count(w),
                 len(t) / usual)

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: A formula on two lines needs round brackets around all of it. Or write it on one line.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      long = len(t) / usual
      return (idf(w)
          * part(t.count(w), long)
          for w in words(question)

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: A `for` behind the number needs `sum( )` around all of it.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          total += (idf(w)
              * part(t.count(w,
                     len(t) / usual))
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: The bracket behind `t.count` is still open: `t.count(w)`, and then the comma.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          total += (idf(w)
              * part(t.count(w),
                     len(t) : usual))
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Python divides with `/`, not with `:`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          total += (idf(w)
              * part(t.count(w),
                     len(t) / usual))
        return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Lines that belong together must begin in the same column.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          total =+ (idf(w)
              * part(t.count(w),
                     len(t) / usual))
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `=+` only puts a new number there each time. `+=` adds.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), len(w) / usual)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Count and measure the piece `t`, not the question or its words.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t[w], len(t) / usual)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `t` is the piece itself, a list of words. `t.count(w)` says how often a word stands in it, and `len(t)` how long it is.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(w.count(t), len(t) / usual)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Turned round: `t.count(w)` counts the word in the piece.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(text.count(w), len(text) / usual)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Here the piece is called `t`, and it is a list of words already.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), len(t) / usual)
          for w in question.split())

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `split` leaves the question mark on the last word. Take `words(question)`, as for the pieces.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), usual / N)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `T` holds all pieces, and `N` is their number. Here you want the length of this piece: `len(t)`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          for w in words(question)) * part(
              t.count(w),
              len(t) / usual)

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: First multiply for each word, then add up. So both numbers belong into one `sum( )`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      f = t.count(w)
      long = len(t) / usual
      return sum(
          idf(w) * part(f, long)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Up here `w` is no word yet. Count inside the loop.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          if w in t:
              total += idf(w)
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `part( )` is not in use yet. It says how much the word counts in this piece, and it stands in the place of the bare count of page 3.2.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          total += (idf(w)
              * part(t.count(w),
                     len(t) / usual))
      return total / len(
          words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: No mean is asked here. The score is the plain sum over the words.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      for w in words(question):
          total += (idf(w)
              * part(t.count(w),
                     len(t) / usual))
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: The sum must begin at 0. Put `total = 0` above the loop.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 1
      for w in words(question):
          total += (idf(w)
              * part(t.count(w),
                     len(t) / usual))
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: The sum must begin at 0. Put `total = 0` above the loop.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          total + (idf(w)
              * part(t.count(w),
                     len(t) / usual))
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: This works out a sum and forgets it. `+=` keeps it.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          total += idf(w) * part(t.count(w) len(t) / usual)
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: A comma must stand between the two numbers that `part` gets.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum[
          idf(w)
          * part(t.count(w),
                 len(t) / usual)
          for w in words(question)]

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `sum` wants round brackets, as every function does.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      long = len(t) / usual
      return sum(
          idf(w)
          * part(t.count(w), long)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Without the minus in front of `score`, the smallest score comes first. Put it back.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.5, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      long = len(t) / usual
      return sum(
          idf(w)
          * part(t.count(w), long)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Leave `k1` at 1.2 and `b` at 0.75. Other numbers give other scores.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          t.count(w) * idf(w)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `part( )` is not in use yet. It says how much the word counts in this piece, and it stands in the place of the bare count of page 3.2.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          part(t.count(w),
               len(t) / usual)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: A rare word must count more. Multiply each `part` by the weight of its word, `idf(w)`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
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
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `t` is the list of words. `part` wants a number: the length of `t`, where 1 is the average.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), 1)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: This treats every piece alike. Its own length is `len(t)`. Compare that with `usual`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), usual)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: This treats every piece alike. Its own length is `len(t)`. Compare that with `usual`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), len(t))
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `part` wants to know how long the piece is beside the others. Divide `len(t)` by `usual`, so that 1 is the average.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), usual / len(t))
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Turned round: a piece of twice the usual length must give 2. Divide the length of `t` by `usual`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), len(t) - usual)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Divide, do not subtract or multiply: 1 must come out for a piece of the usual length.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), len(t) // usual)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `//` drops all that stands behind the point. Take a single `/`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), len(T) / usual)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `T` holds all pieces, and `N` is their number. Here you want the length of this piece: `len(t)`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), len(question) / usual)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Count and measure the piece `t`, not the question or its words.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(f, long)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `f` and `long` are names inside `part`. Here you hand it the numbers: how often `w` stands in `t`, and how long `t` is.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(len(t) / usual, t.count(w))
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `part` wants the count first, and the length second.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(w in t, len(t) / usual)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `w in t` only says whether the word is there. `t.count(w)` says how often.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w) * part(t.count(w))
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `part` wants two numbers: how often the word stands there, and how long the piece is.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          + part(t.count(w), len(t) / usual)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Multiply the two numbers, and only then add up over the words.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(t)
          * part(t.count(w), len(t) / usual)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `idf` weighs one word at a time. Give it `w`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), len(t) / usual)
          for w in question)

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `question` is a text, so this goes letter by letter. Go through `words(question)`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w), len(t) / usual)
          for w in t)

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Only the words of the question count. Go through `words(question)`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return (idf(w)
          * part(t.count(w),
                 len(t) / usual))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Nobody goes through the words of the question yet. `for w in words(question)` does it.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return max(
          idf(w)
          * part(t.count(w),
                 len(t) / usual)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: This takes only the best word. Add up all of them.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return [
          idf(w)
          * part(t.count(w),
                 len(t) / usual)
          for w in words(question)]

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: This gives a list with one number for each word. `sum( )` adds them up.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      long = len(t) / usual
      return round(sum(
          idf(w)
          * part(t.count(w), long)
          for w in words(question)))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Rounded too soon. The rounding comes at the end, in the `print`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          total += (idf(w)
              * part(t.count(w),
                     len(t) / usual))
          return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `return` stands in the loop, so only the first word counts. Move it to the left, below `for`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          total += (idf(w)
              * part(t.count(w),
                     len(t) / usual))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `score` hands nothing back yet. Put `return` in front of the sum.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          total += (idf(w)
              * part(t.count(w),
                     len(t) / usual))
      print(total)

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: `print` only shows the number. `return` hands it to the line that asked.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          total = (idf(w)
              * part(t.count(w),
                     len(t) / usual))
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Each word writes over the one before it. Add up with `+=`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          total *= (idf(w)
              * part(t.count(w),
                     len(t) / usual))
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Add the words up with `+=`. Multiplied, one missing word would bring the whole piece to 0.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      for w in words(question):
          total = 0
          total += (idf(w)
              * part(t.count(w),
                     len(t) / usual))
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: The sum begins again at 0 with each word. Set it to 0 once, above the loop.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question)
          total += (idf(w)
              * part(t.count(w),
                     len(t) / usual))
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: A line with `for` ends in a colon.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
      total += (idf(w)
          * part(t.count(w),
                 len(t) / usual))
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: The line below `for` must stand four places further in than `for` itself.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      total = 0
      for w in words(question):
          total += (idf(w)
              * part(t.count(w),
                     len(t) / usual)
      return total

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: The bracket in front of `idf` is still open. Close it at the very end.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w)
          * part(t.count(w),
                 len(t) / usual)
          for w in words(question)

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: The bracket behind `sum` is still open. Close it behind `words(question)`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          for w in words(question):
          idf(w))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Inside `sum( )` the number comes first, and the `for` stands behind it.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      return sum(
          idf(w) part(t.count(w),
                 len(t) / usual)
          for w in words(question))

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Python wants a sign for every times: `idf(w) * part(...)`.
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
  usual = sum(
      map(len, T.values())) / N

  def idf(word):
      n = sum(word in t
              for t in T.values())
      return log(1 + (N - n + 0.5)
                 / (n + 0.5))

  def part(f, long):
      k1, b = 1.2, 0.75
      room = 1 - b + b * long
      return (f * (k1 + 1)
              / (f + k1 * room))

  def score(question, t):
      b = 0
      long = len(t) / usual
      return sum(
          idf(w)
          * part(t.count(w), long)
          for w in question)

  for q in ('What is QG-1187?',
            'Is there first aid?',
            'Any wheelchairs?'):
      best = sorted(T, key=lambda i:
                    -score(q, T[i]))
      top = score(q, T[best[0]])
      print(*best[:3],
            round(top, 2))
reply: Leave `k1` at 1.2 and `b` at 0.75. Other numbers give other scores.
reject:
  print('P22 P47 P48 8.41')
  print('P29 P26 P01 6.76')
  print('P34 P40 P14 3.17')
reply: These lines were typed by hand. Let `score` work them out.
needs: These lines were typed by hand. Let `score` work them out.
  round(top, 2)
expect:
  P22 P47 P48 8.41
  P29 P26 P01 6.76
  P34 P40 P14 3.17
syntax: for \w+ in words\(question\)\s*\n\s*(\w+\s*\+?=|return|if) => A line with `for` ends in a colon.
syntax: return\s*[(]?\s*idf\([^=]*for \w+ in words\(question\)\s*\n\s*\n => A `for` behind the number needs `sum( )` around all of it.
syntax: sum\([^=]*for \w+ in words\(question\)\s*\n\s*\n => The bracket behind `sum` is still open. Close it behind `words(question)`.
syntax: sum\(\s*for  => Inside `sum( )` the number comes first, and the `for` stands behind it.
syntax: \)\s*x?\s*part\( => Python wants a sign for every times: `idf(w) * part(...)`.
syntax: \n( *)for [^\n]*:\n\1\S => The line below `for` must stand four places further in than `for` itself.
syntax: t\.count\(\s*\w+\s*\)\s+len => A comma must stand between the two numbers that `part` gets.
syntax: \bsum\s*\[ => `sum` wants round brackets, as every function does.
syntax: =\s*[(]idf\(\w+\)\s*\*\s*part\(\s*t\.count\(\w+\),\s*len\(t\)\s*/\s*usual\)\s*\n {4}return => The bracket in front of `idf` is still open. Close it at the very end.
syntax: t\.count\(\s*\w+\s*, => The bracket behind `t.count` is still open: `t.count(w)`, and then the comma.
syntax: =\s*idf\(\w+\)\s*\n\s*\*|return\s*idf\(\w+\)\s*\n\s*\* => A formula on two lines needs round brackets around all of it. Or write it on one line.
syntax: \)\s*:\s*usual => Python divides with `/`, not with `:`.
syntax: \n {4}\w+ = 0\n {5,}for|\n {5,7}return => Lines that belong together must begin in the same column.
coach: def score\(question, t\):\n {4}return 1\s*\n => `score` still gives 1 to every piece. Go through the words of the question, and add up `idf` times `part`.
coach: ^(?![\s\S]*k1, b = 1\.2, 0\.75)|\n {4}(k1|b)\s*= => Leave `k1` at 1.2 and `b` at 0.75. Other numbers give other scores.
coach: ^(?![\s\S]*def score((?!\nfor q)[\s\S])*\bfor ) => Nobody goes through the words of the question yet. `for w in words(question)` does it.
coach: def score((?!\nfor q)[\s\S])*question\.(lower\(\)\.)?split => `split` leaves the question mark on the last word. Take `words(question)`, as for the pieces.
coach: def score((?!\nfor q)[\s\S])*for \w+ in question\s*[:)\n] => `question` is a text, so this goes letter by letter. Go through `words(question)`.
coach: def score((?!\nfor q)[\s\S])*for \w+ in (set\()?(t|T|small)\b => Only the words of the question count. Go through `words(question)`.
coach: ^(?![\s\S]*def score((?!\nfor q)[\s\S])*\bpart\() => `part( )` is not in use yet. It says how much the word counts in this piece, and it stands in the place of the bare count of page 3.2.
coach: ^(?![\s\S]*def score((?!\nfor q)[\s\S])*\bidf\() => A rare word must count more. Multiply each `part` by the weight of its word, `idf(w)`.
coach: def score((?!\nfor q)[\s\S])*\btext\b => Here the piece is called `t`, and it is a list of words already.
coach: def score((?!\nfor q)[\s\S])*\bT\[t\]|def score((?!\nfor q)[\s\S])*\bt\[ => `t` is the piece itself, a list of words. `t.count(w)` says how often a word stands in it, and `len(t)` how long it is.
coach: def score((?!\nfor q)[\s\S])*\w+\.count\(\s*t\s*\) => Turned round: `t.count(w)` counts the word in the piece.
coach: def score((?!\nfor q)[\s\S])*words\(question\)\s*\)\s*\* => First multiply for each word, then add up. So both numbers belong into one `sum( )`.
coach: \n {4}\w+\s*=\s*t\.count\(\s*w\b => Up here `w` is no word yet. Count inside the loop.
coach: def score((?!\nfor q)[\s\S])*// => `//` drops all that stands behind the point. Take a single `/`.
coach: def score((?!\nfor q)[\s\S])*part\(\s*(len\(|long\b) => `part` wants the count first, and the length second.
coach: ^(?![\s\S]*def score[\s\S]*\bf\s*=)[\s\S]*def score[\s\S]*part\(\s*f\b|^(?![\s\S]*def score[\s\S]*\blong\s*=)[\s\S]*def score[\s\S]*,\s*long\b => `f` and `long` are names inside `part`. Here you hand it the numbers: how often `w` stands in `t`, and how long `t` is.
coach: def score((?!\nfor q)[\s\S])*part\(\s*(\(\s*)?\w+ in t\b => `w in t` only says whether the word is there. `t.count(w)` says how often.
coach: def score((?!\nfor q)[\s\S])*(\)|return \w+)\s*/\s*(N\s*\n|len\(\s*words) => No mean is asked here. The score is the plain sum over the words.
coach: def score((?!\nfor q)[\s\S])*question\.count\(|def score((?!\nfor q)[\s\S])*len\(\s*(question|words|w)\b => Count and measure the piece `t`, not the question or its words.
coach: def score((?!\nfor q)[\s\S])*idf\(\s*(t|question|words)\b => `idf` weighs one word at a time. Give it `w`.
coach: def score((?!\nfor q)[\s\S])*part\(\s*t\.count\(\s*\w+\s*\)\s*\) => `part` wants two numbers: how often the word stands there, and how long the piece is.
coach: def score((?!\nfor q)[\s\S])*part\([^,]*,\s*t\s*\) => `t` is the list of words. `part` wants a number: the length of `t`, where 1 is the average.
coach: def score((?!\nfor q)[\s\S])*usual\s*/\s*len => Turned round: a piece of twice the usual length must give 2. Divide the length of `t` by `usual`.
coach: def score((?!\nfor q)[\s\S])*len\(\s*T\s*\)|def score((?!\nfor q)[\s\S])*,[^,\n]*\bN\s*\) => `T` holds all pieces, and `N` is their number. Here you want the length of this piece: `len(t)`.
coach: def score((?!\nfor q)[\s\S])*part\([^,]*,\s*(1|1\.0|usual)\s*\) => This treats every piece alike. Its own length is `len(t)`. Compare that with `usual`.
coach: def score((?!\nfor q)[\s\S])*(len\(\s*t\s*\)|long)\s*[-*+%]\s*usual => Divide, do not subtract or multiply: 1 must come out for a piece of the usual length.
coach: ^(?![\s\S]*def score((?!\nfor q)[\s\S])*\busual\b) => `part` wants to know how long the piece is beside the others. Divide `len(t)` by `usual`, so that 1 is the average.
coach: def score((?!\nfor q)[\s\S])*idf\(\s*\w+\s*\)\s*\+\s*part|def score((?!\nfor q)[\s\S])*part\((?![^\n]*idf\(\w+\)\s*\*)[^\n]*\)\s*\+\s*idf => Multiply the two numbers, and only then add up over the words.
coach: def score((?!\nfor q)[\s\S])*round\( => Rounded too soon. The rounding comes at the end, in the `print`.
coach: def score((?!\nfor q)[\s\S])*\bmax\( => This takes only the best word. Add up all of them.
coach: def score((?!\nfor q)[\s\S])*\*= => Add the words up with `+=`. Multiplied, one missing word would bring the whole piece to 0.
coach: def score((?!\nfor q)[\s\S])*for \w+ in [^\n]*:((?!\n {4}\S)[\s\S])*\n {8,}(\w+)\s*=\s*0\s*\n => The sum begins again at 0 with each word. Set it to 0 once, above the loop.
coach: def score((?!\nfor q)[\s\S])*for \w+ in [^\n]*:((?!\n {4}\S)[\s\S])*\n {8,}return => `return` stands in the loop, so only the first word counts. Move it to the left, below `for`.
coach: def score((?!\nfor q)[\s\S])*=\+ => `=+` only puts a new number there each time. `+=` adds.
coach: ^(?![\s\S]*def score((?!\nfor q)[\s\S])*\n {4}\w+\s*=\s*0)[\s\S]*def score((?!\nfor q)[\s\S])*\+= => The sum must begin at 0. Put `total = 0` above the loop.
coach: def score((?!\nfor q)[\s\S])*\n {8}\w+\s*\+\s*[(]?\s*(idf|part) => This works out a sum and forgets it. `+=` keeps it.
coach: ^(?![\s\S]*\+=)[\s\S]*def score((?!\nfor q)[\s\S])*\n {8,}\w+\s*=\s*[(]?\s*(idf|part)\( => Each word writes over the one before it. Add up with `+=`.
coach: \n {4,8}print\((?!\*best) => `print` only shows the number. `return` hands it to the line that asked.
coach: ^(?![\s\S]*def score((?!\nfor q)[\s\S])*return\b) => `score` hands nothing back yet. Put `return` in front of the sum.
coach: def score((?!\nfor q)[\s\S])*return\s*[\[(]\s*(idf|part)\( => This gives a list with one number for each word. `sum( )` adds them up.
coach: :\s*\n\s*score\(q => Without the minus in front of `score`, the smallest score comes first. Put it back.
miss: Three lines, each with three ids and the score of the first one. The first ids are P22, P29 and P34.
hint: `weight` on page 3.2 did the same with `text.count(w) * idf(w)`. Here `part( )` takes the place of the count.
hint: The length, where 1 is the average, is `len(t) / usual`.
```

# words.blind What words cannot see (320)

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
task: The set `mine` holds the words of a question. Finish the loop: `new` is the set of those that stand in no piece. If all words of a question are new, it is lost, for a search by words finds nothing.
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
reply: `new` still holds every word of the question. Keep only those that are not in `known`.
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
      new = {w for w in mine}
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `new` still holds every word of the question. Keep only those that are not in `known`.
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
      new = mine & known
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
reply: Turned round: this gives the words of the pieces that the question does not have. Write `mine - known`.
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
      new = {w for w in known if w not in mine}
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: Turned round: this gives the words of the pieces that the question does not have. Write `mine - known`.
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
      new = mine - known
      asked += len(mine)
      strange += len(new)
      if len(new) > 0:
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
reply: A list is never equal to a set, so no question can count as lost. Use `{ }`.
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
      new = []
      for w in mine:
          if w not in known:
              new.append(w)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: A list is never equal to a set, and the last lines compare the two. Start with `set()` in place of `[]`, and put each word in with `add`.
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
      new = sorted(mine - known)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: A list is never equal to a set, so no question can count as lost. Use `{ }`.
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
      new -= known
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `new` and `mine` are two names for one set here, so both lose the words. `mine - known` makes a set of its own.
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
      mine -= known
      new = mine
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: This takes the words out of `mine` itself, and `mine` is needed below. Leave it whole, and put the rest into `new`.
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
      new = mine | known
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `|` puts both sets together, and `^` takes the words that only one of them has. `-` takes one set away from the other.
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
      new = mine ^ known
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `|` puts both sets together, and `^` takes the words that only one of them has. `-` takes one set away from the other.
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
      new = len(mine - known)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `new` is the set of words itself. They are counted two lines further down.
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
      new = (w for w in mine if w not in known)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: Round brackets make no set here. Use `{ }`.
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
      new = {w for w in mine if w not in small}
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: The small words are out already. Compare with `known`.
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
      if mine not in known:
          new = mine
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `mine` is a whole set. Ask for each of its words, or take one set away from the other with `-`.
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
             if w not in known
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: The bracket `{` is still open. Close it with `}`.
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
      new = {w for w in known if w in mine}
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
      new = mine - small
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: The small words are out already. Compare with `known`.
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
      new = {w for w in mine if w != known}
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `w` is one word, and `known` is a whole set. Ask whether `w` is `not in known`.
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
      new = ''
      for w in sorted(mine):
          if w not in known:
              new = w
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `new` keeps a single word here. Start with an empty `set()`, and put each word in with `add`.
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
      new = mine not in known
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `mine` is a whole set. Ask for each of its words, or take one set away from the other with `-`.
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
      new = w for w in mine if (
          w not in known)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: A set needs `{ }` around it: `{w for w in mine if ...}`.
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
      new = {for w in mine
             if w not in known}
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: The word itself comes first: `{w for w in mine if ...}`.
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
             if w is not in known}
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: Write `not in`, without the `is`.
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
      new = set()
      for w in mine:
          if w not in known:
              new.add(w
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: The bracket behind `add` is still open. Close it at the end of the line.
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
             if w not in known)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: The bracket `{` is still open. Close it with `}`.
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
             if known not in w}
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: Ask for each word whether it is `not in known`, or take one set away from the other with `-`.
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
      new = mine and not known
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: Ask for each word whether it is `not in known`, or take one set away from the other with `-`.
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
      new = {w not in known
             for w in mine}
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: This collects True and False, not the words. Put the question behind the loop: `{w for w in mine if ...}`.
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
      new = {w for w in q
             if w not in known}
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `mine` holds the words of this question already. Go through `mine`.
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
      new = set()
      for w in q['question']:
          if w not in known:
              new.add(w)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `mine` holds the words of this question already. Go through `mine`.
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
             if w not in p}
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `p` is only the last piece. The words of all pieces are in `known`.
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
      new = known
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: These are the words of the pieces. Start from `mine`, the words of the question.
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
      new = {}
      for w in mine:
          if w not in known:
              new.append(w)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `{}` is an empty dict, not an empty set. An empty set is `set()`, and `add` puts a word in.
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
      new = {}
      for w in mine:
          if w not in known:
              new.add(w)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `{}` is an empty dict, not an empty set. An empty set is `set()`, and `add` puts a word in.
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
      new = {}
      for w in mine:
          if w not in known:
              new[w] = 1
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `{}` is an empty dict, not an empty set. An empty set is `set()`, and `add` puts a word in.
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
      new = set()
      for w in mine:
          if w not in known:
              new.append(w)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: A set has no `append`. It takes a word in with `add`.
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
      new = set()
      for w in mine:
          if w not in known:
              new += w
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: A set takes in a single word with `add`: `new.add(w)`.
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
      new = set()
      for w in mine:
          if w not in known:
              new |= set(w)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: A set takes in a single word with `add`: `new.add(w)`.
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
      new = set()
      for w in mine:
          if w not in known:
              new.add(mine)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: Put in the single word that the loop has in its hand: `new.add(w)`.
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
      new = ''
      for w in mine:
          if w not in known:
              new += w
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `new` must be a set of words. Start with an empty `set()`, and put each word in with `add`.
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
      new = 0
      for w in mine:
          if w not in known:
              new += 1
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `new` must be a set of words. Start with an empty `set()`, and put each word in with `add`.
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
      for w in mine:
          if w not in known:
              new.add(w)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `new` is not there yet. Make an empty `set()` above the loop.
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
      for w in sorted(mine):
          new = set()
          if w not in known:
              new.add(w)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `new` is made anew for each word. Make it once, above the loop.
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
      new = set()
      for w in mine:
          if w not in known:
              new = {w}
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `new` keeps a single word here. Start with an empty `set()`, and put each word in with `add`.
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
      new = set()
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `new` is empty and stays empty. Put in the words of `mine` that are not in `known`.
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
      new = mine - known()
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `known` is a set and no function. Write it without the round brackets.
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
      new = {mine - known}
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `mine - known` is a set already. The `{ }` would put a set into a set, and Python cannot do that.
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
      new = mine - list(known)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `-` works between two sets, not with a list. `mine` and `known` are sets already.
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
      new = w not in known
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: `w` is no word yet. Go through `mine` with a loop, or take one set away from the other with `-`.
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
      new = {w if w not in known
             for w in mine}
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: Inside the `{ }` the `if` stands at the end: `{w for w in mine if ...}`.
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
      new = set()
      for w in mine:
          if w not in known
              new.add(w)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: A line with `for` or `if` ends in a colon.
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
      new = set()
      for w in mine:
          if w not in known:
          new.add(w)
      asked += len(mine)
      strange += len(new)
      if new == mine:
          lost += 1
  print(strange, 'of', asked)
  print(lost, 'questions lost')
reply: The line below `for` or `if` must stand four places further in.
reject:
  print('45 of 109')
  print('5 questions lost')
reply: These lines were typed by hand. Let the loop count them.
needs: These lines were typed by hand. Let the loop count them.
  load('questions.csv')
expect:
  45 of 109
  5 questions lost
syntax: \{\w+ if [^}]*\bfor  => Inside the `{ }` the `if` stands at the end: `{w for w in mine if ...}`.
syntax: \{\w+ for w in mine[^}]*\n    asked => The bracket `{` is still open. Close it with `}`.
syntax: new\s*=\s*\w+ for  => A set needs `{ }` around it: `{w for w in mine if ...}`.
syntax: \{\s*for  => The word itself comes first: `{w for w in mine if ...}`.
syntax: \bis not in\b => Write `not in`, without the `is`.
syntax: add\([^()\n]*\n => The bracket behind `add` is still open. Close it at the end of the line.
syntax: \n +(for|if) \w+ (not )?in (mine|known)\s*\n => A line with `for` or `if` ends in a colon.
syntax: \n( *)(for|if) [^\n]*:\n\1\S => The line below `for` or `if` must stand four places further in.
coach: mine\s*-=|mine\.(difference_update|remove|discard) => This takes the words out of `mine` itself, and `mine` is needed below. Leave it whole, and put the rest into `new`.
coach: new\s*=\s*mine\s*\n[^=]*new(\s*-=|\.(difference_update|remove|discard)) => `new` and `mine` are two names for one set here, so both lose the words. `mine - known` makes a set of its own.
coach: \bmine\s*\)?\s*(not )?in\s*known => `mine` is a whole set. Ask for each of its words, or take one set away from the other with `-`.
coach: not in small\}[\s\S]*not in small|mine\s*-\s*small => The small words are out already. Compare with `known`.
coach: !=\s*known => `w` is one word, and `known` is a whole set. Ask whether `w` is `not in known`.
coach: \bknown\s*(not )?in\s+\w|\bnot known\b => Ask for each word whether it is `not in known`, or take one set away from the other with `-`.
coach: \{\w+ not in known\s+for => This collects True and False, not the words. Put the question behind the loop: `{w for w in mine if ...}`.
coach: for \w+ in (q\b|words\s*[:}]|question) => `mine` holds the words of this question already. Go through `mine`.
coach: \bin p\s*[}:] => `p` is only the last piece. The words of all pieces are in `known`.
coach: new\s*=\s*known\s*\n => These are the words of the pieces. Start from `mine`, the words of the question.
coach: \bknown\( => `known` is a set and no function. Write it without the round brackets.
coach: -\s*list\(|list\([^)]*\)\s*- => `-` works between two sets, not with a list. `mine` and `known` are sets already.
coach: \{\s*(mine\s*-\s*known|mine)\s*\} => `mine - known` is a set already. The `{ }` would put a set into a set, and Python cannot do that.
coach: in known if \w+ in mine => These are the words that our pieces do have. You want the others.
coach: known\s*-\s*mine|in known if|known\.difference => Turned round: this gives the words of the pieces that the question does not have. Write `mine - known`.
coach: mine\s*[|^]|\bknown\s*[|^](?!=) => `|` puts both sets together, and `^` takes the words that only one of them has. `-` takes one set away from the other.
coach: (if \w+ in known)|mine\s*&\s*known\s*\n|known\s*&\s*mine\s*\n => These are the words that our pieces do have. You want the others.
coach: new\s*=\s*(\{\}|dict\(\))\s*\n\s*for => `{}` is an empty dict, not an empty set. An empty set is `set()`, and `add` puts a word in.
coach: new\s*=\s*(\[\]|list\(\)) => A list is never equal to a set, and the last lines compare the two. Start with `set()` in place of `[]`, and put each word in with `add`.
coach: \n {8,}new\s*=\s*\{?w\}?\s*\n => `new` keeps a single word here. Start with an empty `set()`, and put each word in with `add`.
coach: new\s*=\s*(['"]|[\d.]) => `new` must be a set of words. Start with an empty `set()`, and put each word in with `add`.
coach: for w in (mine|sorted\(mine\)):\n {8}new\s*=\s*set\(\) => `new` is made anew for each word. Make it once, above the loop.
coach: new\.append\( => A set has no `append`. It takes a word in with `add`.
coach: new\.add\(\s*(mine|known|['"]w['"])\s*\) => Put in the single word that the loop has in its hand: `new.add(w)`.
coach: new\s*(\+|\|)=\s*(set\(\s*)?w\b => A set takes in a single word with `add`: `new.add(w)`.
coach: ^(?![\s\S]*\bnew\s*=(?!=))[\s\S]*new\.add => `new` is not there yet. Make an empty `set()` above the loop.
coach: new\s*=\s*w\s*(not )?in\b => `w` is no word yet. Go through `mine` with a loop, or take one set away from the other with `-`.
coach: new\s*=\s*len\( => `new` is the set of words itself. They are counted two lines further down.
coach: new\s*=\s*\(\w+ for => Round brackets make no set here. Use `{ }`.
coach: if (len\()?new(\)\s*>\s*0|\)\s*>=\s*1)?\s*: => One new word does not make a question lost. It is lost if `new` and `mine` are the same.
coach: new\s*=\s*(\[|list|sorted) => A list is never equal to a set, so no question can count as lost. Use `{ }`.
coach: new\s*=\s*set\(\)\s*\n\s*asked => `new` is empty and stays empty. Put in the words of `mine` that are not in `known`.
coach: new\s*=\s*(mine\s*\n|\{\w+ for \w+ in mine\s*\}) => `new` still holds every word of the question. Keep only those that are not in `known`.
miss: Two lines: how many words stand in no piece, and how many questions are lost.
hint: A set can take another one away: `mine - known`.
```

# words.hits Was the right one among them? (540)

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
task: `n` is how many right pieces are among the first three. Finish the two functions. Recall: which share of the right pieces was found? Precision: which share of the three places holds a right piece? An empty place counts as well, for a search by words sometimes finds fewer than three.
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
reply: `n` is a number of pieces. A share needs something to divide by, in both functions.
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
reply: `precision` still gives back the number `n`. Divide it by the number of places.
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
reply: `recall` still gives back the number `n`. Divide it by the number of right pieces.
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
      return n / 3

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
reply: Recall does not ask about the places. Divide by the number of right pieces, `len(right)`.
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
      return min(n, 1)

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
reply: Some tools divide precision by the pieces that came back, and sometimes that is none. Here divide by the 3 places.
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
      return n / len(top)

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
reply: Some tools divide precision by the pieces that came back, and sometimes that is none. Here divide by the 3 places.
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
      return n / max(len(top), 1)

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
reply: Some tools divide precision by the pieces that came back, and sometimes that is none. Here divide by the 3 places.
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
      return n // len(right)

  def precision(top, right):
      n = len(set(top) & set(right))
      return n // 3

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
reply: `//` drops all that stands behind the point, so a half becomes 0. Take a single `/`.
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
      return len(right) / n

  def precision(top, right):
      n = len(set(top) & set(right))
      return 3 / n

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
reply: Turned round: `n`, the number that was found, stands above the line.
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
      return n / right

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
reply: `right` and `top` are lists, and nobody can divide by a list. `len( )` gives the number of things in it.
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
      return n / top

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
reply: `right` and `top` are lists, and nobody can divide by a list. `len( )` gives the number of things in it.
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
      return n / len(asks)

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
reply: That is the number of questions. The mean is taken further down, and these two functions look at one question only.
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
      return n / k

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
reply: Nothing is called `k` in this program. The number of places is 3.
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
      print(n / len(right))

  def precision(top, right):
      n = len(set(top) & set(right))
      print(n / 3)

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
reply: `print` only shows the number. `return` hands it to the line that asked.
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
      return n / 10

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
reply: The search gave ten, but only the first three are looked at here.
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
      return round(n / len(right))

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
reply: Rounded too soon. The rounding comes at the end, after the mean.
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
      return n / len(top)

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
reply: Recall does not ask about the places. Divide by the number of right pieces, `len(right)`.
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
      return n / len(set(top))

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
reply: Some tools divide precision by the pieces that came back, and sometimes that is none. Here divide by the 3 places.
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
      return right / n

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
reply: Turned round: `n`, the number that was found, stands above the line.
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
      n / len(right)

  def precision(top, right):
      n = len(set(top) & set(right))
      n / 3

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
reply: One of the functions hands nothing back yet. Put `return` in front of the number.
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
      n / 3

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
reply: One of the functions hands nothing back yet. Put `return` in front of the number.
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
      return n / len(right) * 100

  def precision(top, right):
      n = len(set(top) & set(right))
      return n / 3 * 100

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
reply: Leave out the 100. A share lies between 0 and 1.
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
      return n : len(right)

  def precision(top, right):
      n = len(set(top) & set(right))
      return n : 3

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
reply: Python divides with `/`, not with `:`.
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
      return n /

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
reply: Something is missing behind the `/`: the number to divide by.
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
      return n / len[right]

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
reply: `len` wants round brackets: `len(right)`.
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
      return n / n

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
reply: `n` divided by itself is always 1. Divide it by the number of all right pieces, or of all places.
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
      return 1 / len(right)

  def precision(top, right):
      n = len(set(top) & set(right))
      return 1 / 3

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
reply: Above the line stands what was found, and that is `n`.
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
      return n / len(right[0])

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
reply: `right[0]` is a single id, and its length is the number of its signs. Take the whole list: `len(right)`.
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
      return n / (len(right)
                  + len(top))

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
reply: This divides by all ids of both lists. Recall asks only about the right pieces, precision only about the three places.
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
      if n:
          return 1
      return 0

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
      return n / len(top[:3])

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
reply: Some tools divide precision by the pieces that came back, and sometimes that is none. Here divide by the 3 places.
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
      return n * len(right)

  def precision(top, right):
      n = len(set(top) & set(right))
      return n * 3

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
reply: A share comes from a division: `n /`, and then the number of all.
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
      return n - 3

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
reply: A share comes from a division: `n /`, and then the number of all.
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
      return n / sum(right)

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
reply: `sum` adds numbers, and here are ids. `len( )` says how many there are.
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
      return n / len(ranks)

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
reply: That is the number of questions. The mean is taken further down, and these two functions look at one question only.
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
      return n / 2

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
reply: Some questions have one right piece, and others two. `len(right)` knows how many.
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
      return n / len('right')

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
reply: In quotes, `right` is a word of five letters. Without them it is the list.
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
      return n / len(
          set(top) | set(right))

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
reply: This divides by all ids of both lists. Recall asks only about the right pieces, precision only about the three places.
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
      return n / len right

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
reply: `len` needs brackets around the list: `len(right)`.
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
      return n / len(right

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
reply: A bracket is still open. Each `(` needs its `)`.
reject:
  print('words 0.62 0.21')
  print('meaning 0.83 0.3')
reply: These lines were typed by hand. Let the two functions work them out.
needs: These lines were typed by hand. Let the two functions work them out.
  load('questions.csv')
expect:
  words 0.62 0.21
  meaning 0.83 0.3
syntax: \blen +(right|top)\b => `len` needs brackets around the list: `len(right)`.
syntax: return n\s*: => Python divides with `/`, not with `:`.
syntax: return n\s*/\s*\n => Something is missing behind the `/`: the number to divide by.
syntax: return n [^\n]*\([^()\n]*\n => A bracket is still open. Each `(` needs its `)`.
coach: \n {4}print\((?!way) => `print` only shows the number. `return` hands it to the line that asked.
coach: n = len\(set\(top\) & set\(right\)\)\n((?!return)[\s\S])*(def precision|for way) => One of the functions hands nothing back yet. Put `return` in front of the number.
coach: \blen\[ => `len` wants round brackets: `len(right)`.
coach: \*\s*100 => Leave out the 100. A share lies between 0 and 1.
coach: // => `//` drops all that stands behind the point, so a half becomes 0. Take a single `/`.
coach: len\(\s*['"]right['"] => In quotes, `right` is a word of five letters. Without them it is the list.
coach: return n\s*[-+*%] => A share comes from a division: `n /`, and then the number of all.
coach: return n\s*/\s*n\b => `n` divided by itself is always 1. Divide it by the number of all right pieces, or of all places.
coach: return 1\s*/ => Above the line stands what was found, and that is `n`.
coach: right\[0\] => `right[0]` is a single id, and its length is the number of its signs. Take the whole list: `len(right)`.
coach: (len\(\s*right\s*\)|\b3|\bright|len\(\s*top\s*\))\s*/\s*n\b => Turned round: `n`, the number that was found, stands above the line.
coach: sum\(\s*(right|top)\s*\) => `sum` adds numbers, and here are ids. `len( )` says how many there are.
coach: /\s*(right|top)\b => `right` and `top` are lists, and nobody can divide by a list. `len( )` gives the number of things in it.
coach: return n\s*/\s*(len\(\s*(asks|ranks)\s*\)|36|40) => That is the number of questions. The mean is taken further down, and these two functions look at one question only.
coach: /\s*k\b => Nothing is called `k` in this program. The number of places is 3.
coach: if n\s*:|n\s*>\s*0|n\s*>=\s*1|bool\(|min\(\s*(n\s*,\s*1|1\s*,\s*n) => That is a hit: is at least one there? Recall is a share, for three of our questions need two pieces.
coach: round\(\s*n => Rounded too soon. The rounding comes at the end, after the mean.
coach: set\(\s*top\s*\)\s*\||len\(\s*(right|top)\s*\)\s*\+ => This divides by all ids of both lists. Recall asks only about the right pieces, precision only about the three places.
coach: def recall[\s\S]*?/\s*(3|len\(\s*top\s*\))[\s\S]*?def precision[\s\S]*?/\s*len\(\s*right\s*\) => The two are swapped. Recall divides by the right pieces, precision by the three places.
coach: def recall((?!def)[\s\S])*/\s*(3|len\(\s*top\b) => Recall does not ask about the places. Divide by the number of right pieces, `len(right)`.
coach: def recall((?!def)[\s\S])*/\s*[12]\b => Some questions have one right piece, and others two. `len(right)` knows how many.
coach: return n\s*\n[\s\S]*return n\s*\n => `n` is a number of pieces. A share needs something to divide by, in both functions.
coach: def precision[\s\S]*return n\s*\n => `precision` still gives back the number `n`. Divide it by the number of places.
coach: return n\s*\n => `recall` still gives back the number `n`. Divide it by the number of right pieces.
coach: def precision[\s\S]*?/\s*len\(\s*right\s*\) => Precision asks about the three places, so divide by 3.
coach: def precision[\s\S]*?/\s*(len\(\s*(set\(\s*)?top\b|max\() => Some tools divide precision by the pieces that came back, and sometimes that is none. Here divide by the 3 places.
coach: /\s*10\b => The search gave ten, but only the first three are looked at here.
miss: Two lines, each with the search, its recall and its precision. For both searches recall is the larger one.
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

def search(ask, bags):
    points = {}
    for w in sorted(words(ask)):
        hold = [c for c in bags
                if w in bags[c]]
        if not hold:
            continue
        rare = log(
            len(bags) / len(hold))
        for c in hold:
            points[c] = rare + (
                points.get(c, 0))
    return sorted(
        points, key=points.get,
        reverse=True)

text = ' '.join(
    p['text'] for p in
    load('pieces.csv')).split()
asks = [q for q
        in load('questions.csv')
        if q['proof']]

print('size alone together')
for size in (10, 20, 40, 80):
    bags = {}
    for i in range(
            0, len(text), size):
        cut = ' '.join(
            text[i:i + size])
        bags[cut] = words(cut)
    alone, together = 0, 0
    for q in asks:
        found = search(
            q['question'], bags)
        good = [q['proof'] in c
                for c in found]
        alone += any(good[:1])
        together += any(
            good[:160 // size])
    print(size, '  ', alone,
          '   ', together)
```

```output
size alone together
10    10     11
20    13     18
40    17     20
80    20     22
```

# words.place How far up? (320)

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
task: Finish `first`. It gives one over the place of the first right piece: 1 at place 1, a half at place 2, and so on through all of `top`. If no right piece is there, it gives 0. The program prints the mean of these numbers for both searches.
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
      for n, p in enumerate(top, 1):
          if p in right:
              return 1 / n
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
      return int(top[0] in right)

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reply: `top[0]` is only the first place, and for some questions the search finds nothing at all. Go through `top` in a loop.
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
reply: Python counts from 0, so the first place gets the number 0. Start at 1: `enumerate(top, 1)`.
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
reply: Python counts from 0, so the first place gets the number 0. Start at 1: `enumerate(top, 1)`.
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
reply: That is the place itself, so a piece further down would count more. Give back one over the place: `1 / place`.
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
reply: `return 0` stands in the loop, so the search ends at the first piece. Move it to the left, below `for`.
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
          else:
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
reply: `return 0` stands in the loop, so the search ends at the first piece. Move it to the left, below `for`.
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
      return sum(1 / k for k, p in enumerate(top, 1) if p in right)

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
reply: `right` is a list, because some questions need two pieces. One piece is never equal to it. Ask whether the piece is `in right`.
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
          if right in top:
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
reply: `right` is a list, because some questions need two pieces. One piece is never equal to it. Ask whether the piece is `in right`.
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
          if p == right[0]:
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
reply: `right[0]` is the right piece that stands first in our notes. Another one may stand higher among the found ones.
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
      if right[0] in top:
          return 1 / (top.index(right[0]) + 1)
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
reply: `right[0]` is the right piece that stands first in our notes. Another one may stand higher among the found ones.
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

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reply: For some questions no right piece is there, and then `first` hands nothing back. Put `return 0` behind the loop.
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
              return 1 / (place + 1)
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
reply: `enumerate(top, 1)` begins at 1 already, so this adds one too many.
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
          if p not in right:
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
reply: This looks for the first piece that is not right. Leave the `not` out.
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
      for place, p in enumerate(right, 1):
          if p in top:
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
reply: This goes through the right pieces. Go through `top`, the ones that the search found.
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
      for p in top:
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
reply: Nothing counts the places yet. `enumerate(top, 1)` gives you the place and the piece.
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
              return 1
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
reply: That gives 1 wherever the right piece stands. Divide 1 by its place.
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
              break
      return 1 / place

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reply: This line stands behind the loop and knows only the last place. Move it below the `if`.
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
              print(1 / place)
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
reply: `print` only shows the number. `return` hands it to the line that asked.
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
              return 1 // place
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
reply: `//` drops all that stands behind the point, so a half becomes 0. Take a single `/`.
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
      return 1 / top.index(right)

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reply: `index` counts from 0, and it stops with an error if the piece is not there. Go through `top` with `enumerate(top, 1)`.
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
      for p in right:
          return 1 / (top.index(p) + 1)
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
reply: This goes through the right pieces. Go through `top`, the ones that the search found.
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
      for place, p in enumerate(top, 1)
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
reply: A line with `for` or `if` ends in a colon.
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
          if p in right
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
reply: A line with `for` or `if` ends in a colon.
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
              n = 1 / place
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
          if p in right:
              1 / place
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
reply: This works the number out and forgets it. Put `return` in front.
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
      for place in enumerate(top, 1):
          if place in right:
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
reply: `enumerate` gives two things each time, so the loop needs two names: `for place, p in ...`.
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
      for p, place in enumerate(top, 1):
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
reply: `enumerate` gives the place first and the piece second: `for place, p in ...`.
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
              return p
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
reply: That is the id of the piece, not its place. Give back one over the place.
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
reply: This gives a number back before anybody asked whether the piece is right. Put `if p in right` in front of it.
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
      return 1

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reply: If the loop ends without a right piece, the number is 0.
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
              return round(1 / place)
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
reply: Rounded too soon. The rounding comes at the end, after the mean.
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
      for place, i in enumerate(top, 1):
          if i in right:
              return 1 : place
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
reply: Python divides with `/`, not with `:`.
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
      for place, i in enumerate(top, 1:
          if i in right:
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
reply: The bracket behind `enumerate` is still open. Close it in front of the colon.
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
      for place, i in enumerate(top, 1):
          if i in right:
              return (1 / place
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
reply: A bracket is still open. Each `(` needs its `)`.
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
      for place, i in enumerate(top, 1):
          if i in right:
              return 1 / place
          else return 0

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reply: `else` needs a colon behind it.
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
      for place in range(1, 11):
          if top[place - 1] in right:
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
reply: Sometimes fewer than ten pieces were found, or no right one is among them. Then Python looks for a piece that is not there. Go through `top` itself.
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
      i = 0
      while top[i] not in right:
          i += 1
      return 1 / (i + 1)

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reply: Sometimes fewer than ten pieces were found, or no right one is among them. Then Python looks for a piece that is not there. Go through `top` itself.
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
      for place, i in enumerate(top, 1):
          if set(top) & set(right):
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
reply: `&` gives what two sets share, and not the place. Go through `top` piece by piece, and ask whether the piece is `in right`.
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
      for place, i in enumerate(top, 1):
          if i in right:
              return 1 / len(top)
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
reply: That is the number of found pieces, not the place of the right one.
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
      for place, i in enumerate(top, 1):
          if i in right:
              return 1 - place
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
reply: One over the place is a division: `1 / place`.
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
      n = 1
      for p in top:
          if p in right:
              n += 1
              return 1 / n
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
reply: This adds 1 only at the right piece. Count every piece that you pass.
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
      return 1 / 1 + 1 / 2 + 1 / 3

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reply: Nobody goes through `top` yet. `enumerate(top, 1)` gives you each place with its piece.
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
      if top[:1] == right:
          return 1
      if top[1:2] == right:
          return 1 / 2
      if top[2:3] == right:
          return 1 / 3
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
reply: This looks at a few places only, and the right piece may stand further down. Go through all of `top` in a loop, and ask whether each piece is `in right`.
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
      for place, i in enumerate(top, 1):
          if i == right:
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
reply: `right` is a list, because some questions need two pieces. One piece is never equal to it. Ask whether the piece is `in right`.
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
      for place, i in enumerate(top, 1):
          if [i] == right:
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
reply: `right` is a list, because some questions need two pieces. One piece is never equal to it. Ask whether the piece is `in right`.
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
      for i, place in enumerate(top, 1):
          if i in right:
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
reply: `enumerate` gives the place first and the piece second: `for place, p in ...`.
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
      for place, i in enumerate(top, 1):
          if i in right:
              return int(1 / place)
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
reply: `int` drops all that stands behind the point, so a half becomes 0. Leave it out.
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
      for place, i in enumerate(top[:3], 1):
          if i in right:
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
reply: This cuts the list short, and a right piece may stand further down. Go through all of `top`.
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
      return 1 / (top.index(right[0])
                  + 1)

  for way in ('words', 'meaning'):
      total = 0
      for q in asks:
          top = ranks[q['id']][way]
          total += first(
              top.split(),
              q['right'].split())
      print(way, round(
          total / len(asks), 2))
reply: `index` counts from 0, and it stops with an error if the piece is not there. Go through `top` with `enumerate(top, 1)`.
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
      if right[0] in top:
          return 1 / top.index(right[0])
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
reply: `index` counts from 0, and it stops with an error if the piece is not there. Go through `top` with `enumerate(top, 1)`.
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
      if right[0] in top:
          return 1 / (1 +
              top.index(right[0]) + 1 - 1)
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
reply: `right[0]` is the right piece that stands first in our notes. Another one may stand higher among the found ones.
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
      for i in range(len(top)):
          if top[i] in right:
              return 1 / i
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
reply: `range` counts from 0, so the first place gets the number 0, and nobody can divide by 0. Take `1 / (i + 1)`.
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
      for i in range(1, len(top)):
          if top[i] in right:
              return 1 / i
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
reply: In a list the first piece has the number 0, so a count from 1 leaves it out. `enumerate(top, 1)` gives you the place and the piece.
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
      for i, p in enumerate(top):
          if p in right:
              return 1 / i + 1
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
reply: Python divides before it adds. Put the sum in brackets: `1 / (i + 1)`.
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
      for place, i in enumerate(top, 1):
          if i in right:
              return 1 / place + 1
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
reply: `enumerate(top, 1)` begins at 1 already, so this adds one too many.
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
      for place, i in top:
          if i in right:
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
reply: `top` alone gives one thing each time. `enumerate(top, 1)` gives two, the place and the piece.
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
      for place, i in enumerate(top, 1):
          if i in right:
              return 1 / i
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
reply: That is the id of the piece, not its place. Give back one over the place.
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
      for p in top:
          if p in right:
              return 1 / n
          n += 1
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
reply: Your count is still 0 at the first piece. Let it start at 1, and add 1 after each piece that is not right.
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
      n = 1
      for p in top:
          n += 1
          if p in right:
              return 1 / n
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
reply: Your count is at 2 already when you look at the first piece. Let it start at 0, or add 1 at the end of the loop.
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
      for place, i in enumerate(top, 1):
          if i in right:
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
reply: The line below `for` or `if` must stand four places further in.
reject:
  print('words 0.6')
  print('meaning 0.72')
reply: These lines were typed by hand. Let `first` work them out.
needs: These lines were typed by hand. Let `first` work them out.
  load('questions.csv')
expect:
  words 0.6
  meaning 0.72
syntax: return\s*1\s*: => Python divides with `/`, not with `:`.
syntax: enumerate\([^()\n]*:\s*\n => The bracket behind `enumerate` is still open. Close it in front of the colon.
syntax: return\s*\(\s*1\s*/[^)\n]*\n => A bracket is still open. Each `(` needs its `)`.
syntax: else\s+return => `else` needs a colon behind it.
syntax: \n +(for|if) [^\n:]*\n +(if|return) => A line with `for` or `if` ends in a colon.
syntax: \n( *)(for|if) [^\n]*:\n\1\S => The line below `for` or `if` must stand four places further in.
coach: for [^\n]* in (enumerate\(\s*)?right\b[^\n]*: => This goes through the right pieces. Go through `top`, the ones that the search found.
coach: ^(?=[\s\S]*\.index\()(?!(?=[\s\S]*(\bin top\b|except))(?=[\s\S]*\+\s*1\b)) => `index` counts from 0, and it stops with an error if the piece is not there. Go through `top` with `enumerate(top, 1)`.
coach: right\[0\] => `right[0]` is the right piece that stands first in our notes. Another one may stand higher among the found ones.
coach: top\[\s*[1-9]\s*[:\]] => This looks at a few places only, and the right piece may stand further down. Go through all of `top` in a loop, and ask whether each piece is `in right`.
coach: \bint\(\s*1\s*/ => `int` drops all that stands behind the point, so a half becomes 0. Leave it out.
coach: top\[:1\]\s*== => That is 1 for the first place and 0 for all others. A right piece at place 2 is worth a half.
coach: top\[0\] => `top[0]` is only the first place, and for some questions the search finds nothing at all. Go through `top` in a loop.
coach: top\[\s*:\s*[1-9]\s*\] => This cuts the list short, and a right piece may stand further down. Go through all of `top`.
coach: \bright in top\b|\bif\s+\[?\s*\w+\s*\]?\s*==\s*right\b|\bright\s*== => `right` is a list, because some questions need two pieces. One piece is never equal to it. Ask whether the piece is `in right`.
coach: for \w+, \w+ in top\s*: => `top` alone gives one thing each time. `enumerate(top, 1)` gives two, the place and the piece.
coach: for (\w+), \w+ in enumerate\([^\n]*:[\s\S]*\bif \1 (not )?in right => `enumerate` gives the place first and the piece second: `for place, p in ...`.
coach: \w+ not in right\s*:\s*\n\s*return => This looks for the first piece that is not right. Leave the `not` out.
coach: for \w+ in enumerate => `enumerate` gives two things each time, so the loop needs two names: `for place, p in ...`.
coach: enumerate\([^)]*\)\s*:\s*\n\s*return\s*1 => This gives a number back before anybody asked whether the piece is right. Put `if p in right` in front of it.
coach: for (\w+, )?(\w+) in (top|enumerate\([^\n]*\))\s*:[\s\S]*return\s*(1\s*/\s*)?\2\s*\n => That is the id of the piece, not its place. Give back one over the place.
coach: for (\w+) in range\(\s*(0\s*,\s*)?len\(\s*top\s*\)\s*\)[\s\S]*1\s*/\s*\1\b => `range` counts from 0, so the first place gets the number 0, and nobody can divide by 0. Take `1 / (i + 1)`.
coach: range\(\s*1\s*,\s*len\(\s*top\s*\) => In a list the first piece has the number 0, so a count from 1 leaves it out. `enumerate(top, 1)` gives you the place and the piece.
coach: range\(\s*(\d+\s*,\s*)?\d+\s*\)|while top\[ => Sometimes fewer than ten pieces were found, or no right one is among them. Then Python looks for a piece that is not there. Go through `top` itself.
coach: set\(\s*\w+\s*\)\s*& => `&` gives what two sets share, and not the place. Go through `top` piece by piece, and ask whether the piece is `in right`.
coach: 1\s*/\s*len\(\s*top => That is the number of found pieces, not the place of the right one.
coach: return\s*1\s*- => One over the place is a division: `1 / place`.
coach: in right\s*:\s*\n\s*\w+\s*(\+=\s*1\b(?!\s*/)|=\s*\w+\s*\+\s*1\b) => This adds 1 only at the right piece. Count every piece that you pass.
coach: round\(\s*1 => Rounded too soon. The rounding comes at the end, after the mean.
coach: \n {12}1\s*/\s*\w+ => This works the number out and forgets it. Put `return` in front.
coach: \n {12}\w+\s*=\s*1\s*/\s*\w+(?![\s\S]*break) => Only the first right piece counts here. Give the number back as soon as you meet it.
coach: 1\s*/\s*\w+[\s\S]*\n {4}return\s*1\s*\n => If the loop ends without a right piece, the number is 0.
coach: print\(\s*(1|place) => `print` only shows the number. `return` hands it to the line that asked.
coach: // => `//` drops all that stands behind the point, so a half becomes 0. Take a single `/`.
coach: for (\w+), \w+ in enumerate\([^\n]*:[\s\S]*return\s*\1\b|return\s*place => That is the place itself, so a piece further down would count more. Give back one over the place: `1 / place`.
coach: enumerate\([^)]*,\s*(start\s*=\s*)?1\s*\)[\s\S]*1\s*/\s*[(]?\s*(\w+\s*\+\s*1|1\s*\+\s*\w+) => `enumerate(top, 1)` begins at 1 already, so this adds one too many.
coach: 1\s*/\s*[a-z]\w*\s*\+\s*1 => Python divides before it adds. Put the sum in brackets: `1 / (i + 1)`.
coach: enumerate\(\s*top\s*\)(?![\s\S]*\+\s*1\b) => Python counts from 0, so the first place gets the number 0. Start at 1: `enumerate(top, 1)`.
coach: \n {4}(\w+)\s*=\s*0\s*\n(?!\s*for [^\n]*:\n\s*\1\s*(\+=|=))[\s\S]*1\s*/\s*\1\b => Your count is still 0 at the first piece. Let it start at 1, and add 1 after each piece that is not right.
coach: \n {4}(\w+)\s*=\s*1\s*\n\s*for [^\n]*:\n\s*\1\s*(\+=|=) => Your count is at 2 already when you look at the first piece. Let it start at 0, or add 1 at the end of the loop.
coach: for \w+ in top\s*:(?![\s\S]*(\+=\s*1\b(?!\s*/)|=\s*\w+\s*\+\s*1\b)) => Nothing counts the places yet. `enumerate(top, 1)` gives you the place and the piece.
coach: \n {8}return 0|\n {8}else\s*:\s*\n\s*return 0 => `return 0` stands in the loop, so the search ends at the first piece. Move it to the left, below `for`.
coach: \+=\s*1\s*/|sum\( => Only the first right piece counts here. Give the number back as soon as you meet it.
coach: ^(?![\s\S]*def first((?!\nfor way)[\s\S])*\b(for|while) ) => Nobody goes through `top` yet. `enumerate(top, 1)` gives you each place with its piece.
coach: \n {4}return\s*1\s*/\s*\w+ => This line stands behind the loop and knows only the last place. Move it below the `if`.
coach: return\s*1\s*\n => That gives 1 wherever the right piece stands. Divide 1 by its place.
coach: ^(?![\s\S]*(return\s*0|else\s*0|default))[\s\S]*1\s*/\s*[(]?\w+ => For some questions no right piece is there, and then `first` hands nothing back. Put `return 0` behind the loop.
miss: Two lines, each with a search and its mean, a number between 0 and 1.
hint: Go through `top` with `enumerate(top, 1)`, and give back `1 / place` at the first piece that is right.
```
