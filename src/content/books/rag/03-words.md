## The list at the back of the book {#words.list}

"Where do I read about the roof?" asks Nilufar. She sits at the information desk of Quillwort Gardens, and visitors ask her everything. The answers stand in papers, and the papers are cut into 49 short [[chunk|pieces]], P01 to P49.

Before it: <<sec:rag:why.shut>> says who is who, what is invented, and how our files are read. In Python <<sec:python:int.sets|sets>>, <<sec:python:int.sort-key|sorting by one part>>, <<sec:python:int.lambdas|lambda>> and <<sec:python:exp.enumerate|enumerate>>. A star in front of a list hands over its things <<sec:python:mas.star-arguments|one by one>>.

```file name=pieces.csv ids=P15,P16 fields=head,text
```

A book has a list at the back: a word, then its pages. Here is one for our pieces: a word, then its ids. Two short sentences are enough to see it.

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

`words` makes all letters small. Then `re.findall(r'\w+', t)` collects each run of letters and digits, and dots and commas fall away. That is one way to cut a text into words. [[spacy|spaCy]], a Python package, knows finer ones.

`index.setdefault(word, [])` gives you the list of the word. If there is none yet, it puts an empty one there first.

Such a list is an [[inverted-index|inverted index]]. A search opens only the lists of the words in the question, and never reads the rest. Searching for the words themselves is called [[lexical-search|lexical search]].

```widget cell id=build-the-list
lang: python
title: Build the list
task: Finish the two loops: for each word of the texts, `index` holds the ids of the pieces in which it stands. A piece has its id once for each word, also if the word stands there three times.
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
reject:
  print('roof P15 P16')
  print('crowns P02 P08 P09 P10 P11 P31')
  print('orchid P38')
  print('puppy')
  print('431 words')
needs: These lines were typed by hand. Let the two loops fill `index`, and leave the prints as they are.
  index.get(word, [])
expect:
  roof P15 P16
  crowns P02 P08 P09 P10 P11 P31
  orchid P38
  puppy
  431 words
syntax: for \w+ in (set|words)\([^\n:]*\n => A line with `for` ends in a colon.
syntax: set\(\s*words\(\s*p\[[^\]]*\]\s*\)\s*: => Three brackets are opened in this line, and only two are closed.
syntax: for \w+ in [^\n]*:\n {0,4}index => The line below `for` must stand four places further in than `for` itself.
coach: \n +index\s*=\s*(\{\}|dict\(\)) => `index` is made anew for each piece. Make it once, above the loop.
coach: in (set\()?p\['text'\](\.lower\(\))?\)?\s*: => A loop over a text goes letter by letter. Give the text to `words` first.
coach: \.split\( => `split` leaves the dot at `roof.` and the capitals. Use `words`, which stands above.
coach: word\s*=\s*p\['head'\](?![\s\S]*for \w+ in (set|sorted|words|\{)) => `word` is still the heading. Go through the words of `p['text']` with a second loop.
coach: word\s*=\s*(set\()?(words\(|p\['text'\]) => This puts all words into `word` at once. Go through them with a second loop: `for word in ...`.
coach: words\([^)\n]*\['head'\] => The task asks for the words of the text. Leave `p['head']` out.
coach: in (set\()?words\(\s*(p|text|pieces)\s*\)|in (set\()?p\)?\s*: => `p` is the whole row. Its text is `p['text']`.
coach: append\(\s*(p|p\['text'\]|word|id|'id')\s*\) => The list needs the id of the piece, `p['id']`.
coach: \.add\(|=\s*list\(\s*set\( => A set keeps no order, so the ids may come in any order. Collect them in a list, with `[]` and `append`.
coach: extend\(\s*p\['id'\]|\+=\s*p\['id'\] => An id is a text, so this adds its letters one by one. `append` adds it in one piece.
coach: index\.append => `index` holds a list for each word. Add to the list of this word, not to `index` itself.
coach: for (?!word\b)\w+ in (set|words|sorted)[\s\S]*(index\[|setdefault\(\s*)word\b => The loop calls the word by another name than the line below it. Use one name in both.
coach: index\.get\([^)]*\)\.append => `get` lends you an empty list, but does not put it into `index`. `setdefault` does both.
coach: setdefault\(\s*word,\s*\[?p\['id'\]\]?\s*\) => `setdefault` puts something there only if the word is new, so all later ids are lost. Give it an empty list, and add the id with `append`.
coach: setdefault\([^)]*\)\s*\+ => `+` makes a new list, and nobody keeps it. `append` adds to the list that stands in `index`.
coach: setdefault\([^)]*\)\s*\n\s*\n => `setdefault` gives you the list of the word. Now add the id to it: `.append(p['id'])`.
coach: ^(?![\s\S]*append)[\s\S]*not in index\s*:\s*\n\s*index\[word\]\s*= => Only the first id of a word gets in. Later ones need a line of their own, with `append`.
coach: ^(?![\s\S]*append)[\s\S]*index\[word\]\s*=\s*\[p\['id'\]\] => This puts a new list there each time, and the ids before it are lost. Add to the list with `append`.
coach: ^(?![\s\S]*(setdefault|in index|= index\.get|defaultdict))[\s\S]*index\[word\](\.append|\s*\+=) => A new word has no list in `index` yet. `setdefault(word, [])` makes one.
coach: for \w+ in (set|words|sorted)[\s\S]*\n {4}index[.\[] => This line stands beside the second loop, so it runs once for each piece, with the last word. Move it into the loop.
coach: ^(?![\s\S]*(set\(|\{\*|fromkeys))[\s\S]*in words\( => The word `crowns` stands twice in some prices, so their ids come twice. Go through `set(words(...))`.
miss: Four lines with a word and its ids, and one with the number of words. `puppy` has no ids.
hint: Two loops: one over the pieces, and in it one over `set(words(p['text']))`.
```

Our 49 texts hold 431 different words, and `puppy` is none of them. The headings are not in yet. They come on <<sec:rag:words.enough|page 3.3>>.

What it cannot tell: how well a piece fits. A piece is in the list or it is not.

You can now build the list that a search by words stands on.

```checkpoint
choose: Why does `puppy` get no ids?
  lang: python
  (x) No text holds this word | Yes. The papers say `dogs`, and the list knows only what is written.
  ( ) Nothing is said about young dogs | P03 is about all dogs, so a puppy is meant, too. The list cannot know that.
choose: Why does the task put a `set` around the words?
  lang: python
  (x) So that a piece has its id once for each word | Yes. In a set, each word is there only once.
  ( ) So that the words are in order | A set keeps no order. It drops what is there twice.
```

## Rare words count more {#words.rare}

"Where is the orchid?" Four words, and three of them help nobody. How can a program know which one matters? It counts the pieces that hold the word.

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

`word in t` is True or False, and `sum` counts each True as 1. `the` stands in four pieces of five, so it tells you next to nothing. `orchid` stands in one. There you want to look.

### From a count to a weight

`N` pieces, and `n` of them hold the word. `N / n` is 49 for `orchid`, and a little over 1 for `the`. But then one rare word shouts down all others. So we take the logarithm, `log` in Python. It grows slowly: each time a word gets ten times rarer, its weight grows by the same step. And `log(1)` is 0, so a word that stands in every piece weighs nothing.

Multiply this weight by the number of times that the word stands in the piece, and you have [[tf-idf|TF-IDF]]. That is a family of formulas, not one. So write yours beside your numbers.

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
reject:
  print('the 0.23')
  print('palm 2.1')
  print('orchid 3.89')
  print('the ghost orchid stands behind')
needs: These lines were typed by hand. Let `idf` work the numbers out.
  round(idf(w), 2)
expect:
  the 0.23
  palm 2.1
  orchid 3.89
  the ghost orchid stands behind
syntax: log\([^)\n]*\n => The bracket behind `log` is still open. Close it at the end of the line.
syntax: \blog +N => `log` needs brackets around the number it works on: `log(N / n)`.
coach: return\s*log\(\s*N\s*\)\s*\n => This does not look at `n`, so all words weigh the same. Start from `N / n`.
coach: math\.log => `log` was fetched by its own name, so write it without `math.` in front.
coach: return\s*1\s*\n => `idf` still gives back 1 for every word, also for `the`. Let it use `N` and `n`.
coach: count\(word\) => Count pieces, not places: a word that stands three times in one piece is in one piece.
coach: import log(10|2)|log\([^()\n]*,\s*(2|10)\s*\)|/\s*log\(\s*10 => That is another logarithm. The order of the words stays, but the numbers differ. Here take `log` with one number in the brackets.
coach: log\(\s*N\s*, => With a comma, the second number tells Python which logarithm to take. Divide instead, so that one number is left: `N / n`.
coach: // => `//` drops all that stands behind the point. Take a single `/`.
coach: N\s*-\s*n => Divide, do not subtract: how many times more pieces are there than those with the word?
coach: /\s*word => `word` is a text, and a text cannot be divided. Its number of pieces is `n`.
coach: print\(\s*log => `print` only shows the number. `return` hands it to the line that asked.
coach: round\(\s*log => Rounded too soon: `weight` needs the whole number. The rounding comes at the end.
coach: log\(\s*1\s*\+|log\([^)\n]*\)\s*\+\s*1|n\s*\+\s*1 => That is another formula of the same family. Here leave the added 1 out.
coach: log\(\s*n\s*/\s*N => Turned round: this gives weights below 0. Divide all pieces by those that hold the word.
coach: log\(\s*N\s*\)\s*/|/\s*log\(\s*n => Divide first, then take the logarithm of what comes out.
coach: return\s*(n\s*/\s*N|n\s*\n|log\(\s*n\s*\)) => This grows when a word is common, and it should shrink. Divide the other way round, then take the logarithm.
coach: return\s*N\s*/\s*n\s*\n => Without the logarithm, one rare word shouts down all others. Put `log( )` around it.
coach: 1\s*/\s*n\s*\n => This does not know how many pieces there are. Start from `N / n`.
coach: for t in texts\)\n((?!return)[\s\S])*def weight => `idf` hands nothing back yet. Put `return` in front of the number.
miss: Four lines: three words with their weights, the rare one highest, and the first words of the piece about the orchid.
hint: `log(N / n)`: if a word stands in all pieces, `N / n` is 1, and its logarithm is 0.
```

Now the ghost orchid wins. If all words weighed the same, a piece with many a `the` would.

A word that stands in no piece has an `n` of 0, and this program would stop: nobody can divide by 0. The formula on the next page can take it.

Many programs leave out the smallest words altogether. They are called [[stop-word|stop words]], and our 38 stand in `small_words.csv`. Read such a list before you use it. Many ready ones throw away `not` as well. Then "Which glasshouse is heated?" and "Which glasshouse is not heated?" are the same question.

What it cannot tell: whether a rare word matters. A typing mistake in a paper is very rare, too.

You can now say how much a word is worth to a search.

```checkpoint
choose: A word stands in all 49 pieces. What does it weigh in our formula?
  lang: python
  (x) 0 | Yes. `N / n` is 1, and the logarithm of 1 is 0.
  ( ) 1 | `N / n` is 1. Then comes the logarithm.
choose: "Is the orchid open?" Which word decides where to look?
  lang: python
  ( ) `open` | It helps a little. But it stands in several pieces.
  (x) `orchid` | Yes. It is the rarest, so it weighs the most.
```

## Enough is enough: BM25 {#words.enough}

One piece says "roof" fifty times. Is it fifty times as good? "The second time tells me something about the roof," says Nilufar. "The fiftieth tells me something about the writer."

[[bm25|BM25]] is a formula that thinks like her. For each word of the question it multiplies two numbers, and then it adds up. The first number is the weight of the word, as on the page before. The second says how much the word counts in this piece, and it follows two ideas:

- Enough is enough. The second time counts less than the first, and the fiftieth hardly at all.
- A long piece must work harder. It holds many words, so it meets yours more often by luck.

Here is the second number. `f` is how often the word stands in the piece. `long` is the length of the piece, where 1 is the average. `room` grows with it.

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

Fifty times gives about two. However often the word comes, the number stays below `k1 + 1`. With the same single word, a short text gets more than a long one.

`k1` and `b` are two screws. `k1` sets how soon it is enough. `b` sets how much the length counts, and with `b = 0` it does not count at all. 1.2 and 0.75 are habits, and good ones to start with.

### The whole search

This program reads the headings, too, and leaves out the small words. `T` holds the words of each piece, and `usual` is the average length. The minus in front of `score` puts the highest score first. The `idf` differs a little from ours: it can take a word that stands in no piece.

```widget cell id=finish-bm25
lang: python
title: Finish BM25
task: Finish `part`. `f` is how often the word stands in the piece `t`, and `room` is worked out already. Above the line: `f` times `k1 + 1`. Below it: `f` plus `k1` times `room`. Leave the numbers of `k1` and `b` as they are.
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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return f * (k1 + 1) / f + k1 * room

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return (f + k1 * room) / (f * (k1 + 1))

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return (f * k1 + 1) / (f + k1 * room)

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return (k1 + 1) / (f + k1 * room)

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return f * (k1 + 1) / (f + k1)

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return f * (k1 + 1) / (f + room)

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return f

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return f * (k1 + 1)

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return f * (k1 + 1) / f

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return f * (k1 + 1) / (k1 * room)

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return f / (f + k1 * room)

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return f * (k1 + 1) / (f + k1) * room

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return f * (k1 + 1) // (f + k1 * room)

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      print(f * (k1 + 1) / (f + k1 * room))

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      p = f * (k1 + 1) / (f + k1 * room)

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return (f * (k1 + 1) / (f + k1 * room)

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return f * (k1 + 1) / (f + k1 * room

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      return f(k1 + 1) / (f + k1 * room)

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

  def part(f, t):
      k1, b = 1.2, 0.75
      room = (1 - b
              + b * len(t) / usual)
      k1 = 2
      return f * (k1 + 1) / (f + k1 * room)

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
reject:
  print('P22 P47 P48 8.41')
  print('P29 P26 P01 6.76')
  print('P34 P40 P14 3.17')
needs: These lines were typed by hand. Let `score` work them out.
  round(top, 2)
expect:
  P22 P47 P48 8.41
  P29 P26 P01 6.76
  P34 P40 P14 3.17
syntax: return [^\n]*(\n +/[^\n]*)?\n\ndef score => A bracket is still open. Each `(` needs its `)`.
coach: return\s*1\s*\n => `part` still gives 1 to every piece, whether it holds the word or not. Use `f`, `k1` and `room`.
coach: \n {4}print\(\s*[(]?f => `print` only shows the number. `return` hands it to the line that asked.
coach: usual\)\n((?!return)[\s\S])*def score => `part` hands nothing back yet. Put `return` in front of the number.
coach: // => `//` drops all that stands behind the point. Take a single `/`.
coach: ^(?![\s\S]*k1, b = 1\.2, 0\.75)|\n {4}(k1|b)\s*= => Leave `k1` at 1.2 and `b` at 0.75. Other numbers give other scores.
coach: \bf\s*\(\s*k1|k1\s*\(\s*room => Python wants a sign for every times: `f * (k1 + 1)`.
coach: /\s*\(\s*k1\s*\+\s*1\s*\)|/\s*\(\s*f\s*\*\s*\(\s*k1 => Turned round: `f * (k1 + 1)` stands above the line, and `f + k1 * room` below it.
coach: \(\s*f\s*\+\s*k1\s*\)\s*\*\s*room => The bracket closes too soon. `k1 * room` belongs inside it, below the line.
coach: /\s*f\s*\+ => The brackets are missing. Without them only `f` stands below the line: `/ (f + k1 * room)`.
coach: f\s*\*\s*k1\s*\+\s*1 => Above the line, `k1 + 1` needs brackets of its own. Without them `f` is multiplied by `k1` alone.
coach: ^(?![\s\S]*(/\s*\(\s*f\s*\+\s*k1\s*\*\s*room|/\s*\(\s*f\s*\+\s*room\s*\*\s*k1|/\s*\(\s*(k1\s*\*\s*room|room\s*\*\s*k1)\s*\+\s*f)) => Below the line goes `f` plus `k1` times `room`, all of it in brackets.
coach: return[\s(]*(k1\s*\+\s*1|1\s*\+\s*k1)[\s)]*/ => Above the line `f` is missing. A piece without the word has the `f` 0, and must get 0.
coach: ^(?![\s\S]*(k1\s*\+\s*1|1\s*\+\s*k1)) => Above the line, multiply `f` by `k1 + 1`. Without that the order stays, but the numbers are smaller.
coach: :\s*\n\s*score\(q => Without the minus in front of `score`, the smallest score comes first. Put it back.
miss: Three lines, each with three ids and the score of the first one. The first ids are P22, P29 and P34.
hint: Below the line stands a sum, so it needs brackets: `(f + k1 * room)`.
```

The first piece is right each time. But look at P01 behind the first aid. It is about dogs and has a score of 0. We asked for three, so we get three. And "Any wheelchairs?" brings Gerald the tortoise to place 2, for he may cross any path.

BM25 is decades old and hard to beat. In a study on 18 collections of texts, it did better on average than four models for meaning from 2020 and 2021. These had not been trained on such texts. Newer models are better, but try BM25 first. SQLite has it built in, under the name FTS5, though not in the SQL cells of this page.

What it cannot tell: whether a score is good. Here 8.41 and 3.17 both stand beside the piece with the answer. Compare scores only within one question.

You can now read BM25, and you know its two screws.

```checkpoint
choose: "Roof" stands 50 times in a piece of average length. What does this word count, before its weight?
  lang: python
  ( ) 50 | That is what counting alone would say. In BM25, enough is enough.
  (x) About twice as much as for a single time | Yes. It never gets past `k1 + 1`.
choose: What happens with `b = 0`?
  lang: python
  (x) Long and short pieces are treated alike | Yes. Then the length no longer counts.
  ( ) All scores become 0 | `b` is only about the length. The words still count.
```

## What words cannot see {#words.blind}

"Can I bring my puppy?" The answer stands in P03: dogs may no longer come. The search by words brings P05 instead, "You may eat what you bring". They share a word.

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

`known` holds all words of our pieces. `known |= words(...)` puts more words into the set. `dogs` is there and `dog` is not. To a program they are as different as `dog` and `teapot`. And `tripod` stands in the old rule for photos, `tripods` in the new one. So a question about a tripod finds the old rule and misses the new one.

What a search by words does not see:

- another word for the same thing, such as `puppy` for a young dog. Words that mean nearly the same are [[synonym|synonyms]]
- another form, such as `dog` and `dogs`. A [[stemming|stemmer]] cuts off endings, and helps a little. It makes mistakes, too, and each language needs its own
- another language, or a typing mistake
- the order: "dog bites man" and "man bites dog" hold the same words
- `not`: "Which glasshouse is heated?" brings the Alpine House first, the one that is not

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
reject:
  print('45 of 109')
  print('5 questions lost')
needs: These lines were typed by hand. Let the loop count them.
  load('questions.csv')
expect:
  45 of 109
  5 questions lost
syntax: \{w for w in mine[^}]*\n    asked => The bracket `{` is still open. Close it with `}`.
coach: mine\s*-=|mine\.(difference_update|remove|discard) => This takes the words out of `mine` itself, and `mine` is needed below. Leave it whole, and put the rest into `new`.
coach: new\s*=\s*mine\s*\n[^=]*new(\s*-=|\.(difference_update|remove|discard)) => `new` and `mine` are two names for one set here, so both lose the words. `mine - known` makes a set of its own.
coach: \bmine\s*\)?\s*(not )?in\s*known => `mine` is a whole set. Ask for each of its words, or take one set away from the other with `-`.
coach: not in small\}[\s\S]*not in small|mine\s*-\s*small => The small words are out already. Compare with `known`.
coach: !=\s*known => `w` is one word, and `known` is a whole set. Ask whether `w` is `not in known`.
coach: new\s*=\s*w\s*\n => `new` keeps a single word here. Start with an empty `set()`, and put each word in with `add`.
coach: in known if \w+ in mine => These are the words that our pieces do have. You want the others.
coach: known\s*-\s*mine|in known if|known\.difference => Turned round: this gives the words of the pieces that the question does not have. Write `mine - known`.
coach: mine\s*[|^]|\bknown\s*[|^](?!=) => `|` puts both sets together, and `^` takes the words that only one of them has. `-` takes one set away from the other.
coach: (if \w+ in known)|mine\s*&\s*known\s*\n|known\s*&\s*mine\s*\n => These are the words that our pieces do have. You want the others.
coach: new\s*=\s*len\( => `new` is the set of words itself. They are counted two lines further down.
coach: new\s*=\s*\(\w+ for => Round brackets make no set here. Use `{ }`.
coach: if (len\()?new(\)\s*>\s*0|\)\s*>=\s*1)?\s*: => One new word does not make a question lost. It is lost if `new` and `mine` are the same.
coach: new\s*=\s*(\[|list|sorted) => A list is never equal to a set, so no question can count as lost. Use `{ }`.
coach: new\s*=\s*(mine\s*\n|\{\w+ for \w+ in mine\s*\}) => `new` still holds every word of the question. Keep only those that are not in `known`.
miss: Two lines: how many words stand in no piece, and how many questions are lost.
hint: A set can take another one away: `mine - known`.
```

Two of the five lost questions ask for a swimming pool and for wifi. No paper names them, so finding nothing is right. The other three have an answer, in other words.

And one shared word proves little. "My mother cannot walk far. Is there something for her?" finds the tour of Mr Oduya, the head gardener. It lasts "as long as he has something to say".

The good side: names, codes and exact words are found. And you can always see why a piece came: look at the words that it shares.

What it cannot tell: that two texts mean the same. That is the subject of <<sec:rag:near.place|chapter 4>>.

You can now say beforehand which question must fail.

```checkpoint
choose: Which question will a search by words answer well?
  lang: python
  (x) Where is QG-1182? | Yes. The code stands in one piece, letter for letter.
  ( ) Something for my mother, who cannot walk far? | The piece with the answer speaks of flat paths and wheelchairs. It shares no word with her.
choose: Why not write a list of all other words by hand?
  lang: python
  ( ) Such a list never helps | A short one helps a little, and page 5.6 tries one.
  (x) Nobody can foresee what visitors will say | Yes. There is always one more word.
```

## Was the right one among them? {#words.hits}

"The search feels good," says Nilufar. How good? To count, somebody must know what is right. So she read all pieces, and wrote the ids of the [[right-piece|right pieces]] beside each of 40 questions.

```file name=questions.csv ids=Q23,Q28,Q16 fields=question,right
```

How to write such cases is on <<sec:evals:cases.case|page 2.1 of Testing AI Output>>, and how many you need on <<sec:evals:cases.size|page 2.6>>. Four of the 40 have no right piece, like the pool. We leave them out here, and count them on <<sec:rag:answer.know|page 6.3>>. That leaves 36.

`ranks.csv` holds the first ten ids for each question, or fewer if the search found fewer. The column `words` comes from the BM25 of page 3.3. The column `meaning` comes from a second search, which chapter 4 builds.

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

`set(top) & set(right)` keeps the ids that are in both. If at least one is there, that is a [[hit-rate|hit]]. Here ten pieces bring no more hits than three. For the other 13 questions, the right piece is not in the list at all.

### Which share?

- [[recall-at-k|Recall]] at 3: which share of the right pieces is among the first three?
- [[precision-at-k|Precision]] at 3: which share of the three places holds a right piece?

Q28 needs two pieces. If one of them is found, that is a hit, a recall of a half and a precision of a third.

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
reject:
  print('words 0.62 0.21')
  print('meaning 0.83 0.3')
needs: These lines were typed by hand. Let the two functions work them out.
  load('questions.csv')
expect:
  words 0.62 0.21
  meaning 0.83 0.3
coach: \n {4}print\((?!way) => `print` only shows the number. `return` hands it to the line that asked.
coach: set\(right\)\)\n((?!return)[\s\S])*(def precision|for way) => One of the functions hands nothing back yet. Put `return` in front of the number.
coach: \*\s*100 => Leave out the 100. A share lies between 0 and 1.
coach: // => `//` drops all that stands behind the point, so a half becomes 0. Take a single `/`.
coach: (len\(\s*right\s*\)|\b3|\bright|len\(\s*top\s*\))\s*/\s*n\b => Turned round: `n`, the number that was found, stands above the line.
coach: /\s*(right|top)\b => `right` and `top` are lists, and nobody can divide by a list. `len( )` gives the number of things in it.
coach: return n\s*/\s*(len\(\s*asks\s*\)|36) => That is the number of questions. The mean is taken further down, and these two functions look at one question only.
coach: /\s*k\b => Nothing is called `k` in this program. The number of places is 3.
coach: n\s*>\s*0|n\s*>=\s*1|bool\(|min\(\s*(n\s*,\s*1|1\s*,\s*n) => That is a hit: is at least one there? Recall is a share, for three of our questions need two pieces.
coach: round\(\s*n => Rounded too soon. The rounding comes at the end, after the mean.
coach: def recall[\s\S]*?/\s*(3|len\(\s*top\s*\))[\s\S]*?def precision[\s\S]*?/\s*len\(\s*right\s*\) => The two are swapped. Recall divides by the right pieces, precision by the three places.
coach: def recall((?!def)[\s\S])*/\s*(3|len\(\s*top\s*\)) => Recall does not ask about the places. Divide by the number of right pieces, `len(right)`.
coach: return n\s*\n[\s\S]*return n\s*\n => `n` is a number of pieces. A share needs something to divide by, in both functions.
coach: def precision[\s\S]*return n\s*\n => `precision` still gives back the number `n`. Divide it by the number of places.
coach: return n\s*\n => `recall` still gives back the number `n`. Divide it by the number of right pieces.
coach: def precision[\s\S]*?/\s*len\(\s*right\s*\) => Precision asks about the three places, so divide by 3.
coach: def precision[\s\S]*?/\s*(len\(\s*(set\(\s*)?top\s*\)|max\() => Some tools divide precision by the pieces that came back, and sometimes that is none. Here divide by the 3 places.
coach: /\s*10\b => The search gave ten, but only the first three are looked at here.
miss: Two lines, each with the search, its recall and its precision. For both searches recall is the larger one.
hint: Recall divides by the right pieces, precision by the three places.
```

A precision of 0.3 looks poor. But 33 of the questions have only one right piece, so even a perfect search gets no more than 0.36 here. For RAG, look at recall first: what is not found cannot be used. And ask what a tool means by its words. Many print hits and call them recall.

### Which size finds more?

<<sec:rag:cut.size|Page 2.3>> left a question open: how long should a piece be? Now we can measure it. This program makes one long text of our pieces and cuts it anew, every 10, 20, 40 or 80 words. It asks the 33 questions that have one right piece. A hit now needs the words that answer, whole, in one piece. They stand in the column `proof`.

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

You need not follow each line. It searches with the weights of page 3.2 alone. Read the table: the size, the number of pieces, the hits in the best piece alone, and the hits in the best 160 words. The third number is not a fair one, for a piece of 80 words hands over eight times as much as one of 10. The last one is fair. So here pieces of 10 words tear answers apart, and from 20 on there is hardly a difference. That holds for these small papers and this search. Run it on yours.

What it cannot tell: whether the answer will be right. And a miss may be a good piece that nobody marked.

You can now put a number on a search.

```checkpoint
choose: A question has two right pieces. One is among the first three. Hit and recall?
  lang: python
  (x) Hit 1, recall a half | Yes. One is enough for a hit. Recall asks for the share.
  ( ) Hit 1, recall 1 | The hit is right. But one of the two is missing.
choose: You cut the papers again. What breaks?
  lang: python
  ( ) Nothing, the papers are the same | The papers are. But the ids of the pieces now stand for other texts.
  (x) The ids of the right pieces | Yes. So note the place in the paper as well, as `proof` does.
```

## How far up? {#words.place}

Two searches find the right piece. One has it on top, the other at place 10. A hit at 10 calls them equal, and somebody who reads from the top does not.

So give one over the place: 1 for the first place, a half for the second, a third for the third. If the right piece is not there, give 0. The mean over all questions is the [[mrr|MRR]], short for mean reciprocal rank. "Reciprocal" means one over.

```widget cell id=one-over-the-place
lang: python
title: One over the place
task: Finish `first`. If the first right piece stands at place 1, it gives 1, at place 2 a half, at place 3 a third. If no right piece is there, it gives 0. The program prints the mean of these numbers for both searches.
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
reject:
  print('words 0.6')
  print('meaning 0.72')
needs: These lines were typed by hand. Let `first` work them out.
  load('questions.csv')
expect:
  words 0.6
  meaning 0.72
syntax: \n +(for|if) [^\n:]*\n +(if|return) => A line with `for` or `if` ends in a colon.
coach: right\[0\] => `right[0]` is the right piece that stands first in our notes. Another one may stand higher among the found ones.
coach: \bright in top\b|\bp\s*==\s*right|\bright\s*==\s*p\b => `right` is a list, because some questions need two pieces. Ask whether `p` is `in right`.
coach: top\[:1\]\s*== => That is 1 for the first place and 0 for all others. A right piece at place 2 is worth a half.
coach: top\[0\] => `top[0]` is only the first place, and for some questions the search finds nothing at all. Go through `top` in a loop.
coach: p not in right => This looks for the first piece that is not right. Leave the `not` out.
coach: for [^\n]* in (enumerate\(\s*)?right\b[^\n]*: => This goes through the right pieces. Go through `top`, the ones that the search found.
coach: \.index\( => `index` counts from 0, and it stops with an error if the piece is not there. Go through `top` with `enumerate(top, 1)`.
coach: for p, place => `enumerate` gives the place first and the piece second: `for place, p in ...`.
coach: for \w+ in enumerate => `enumerate` gives two things each time, so the loop needs two names: `for place, p in ...`.
coach: enumerate\([^)]*\)\s*:\s*\n\s*return\s*1 => This gives a number back before anybody asked whether the piece is right. Put `if p in right` in front of it.
coach: return\s*p\s*\n => `p` is the id of the piece. Give back `1 / place`.
coach: round\(\s*1 => Rounded too soon. The rounding comes at the end, after the mean.
coach: \n {12}1\s*/\s*place => This works the number out and forgets it. Put `return` in front.
coach: \n {12}\w+\s*=\s*1\s*/\s*place(?![\s\S]*break) => Only the first right piece counts here. Give the number back as soon as you meet it.
coach: 1\s*/\s*place[\s\S]*\n {4}return\s*1\s*\n => If the loop ends without a right piece, the number is 0.
coach: print\(\s*(1|place) => `print` only shows the number. `return` hands it to the line that asked.
coach: // => `//` drops all that stands behind the point, so a half becomes 0. Take a single `/`.
coach: return\s*place => That is the place itself, so a piece further down would count more. Give back `1 / place`.
coach: enumerate\([^)]*,\s*1\s*\)[\s\S]*1\s*/\s*\(\s*(place\s*\+\s*1|1\s*\+\s*place) => `enumerate(top, 1)` begins at 1 already, so this counts one place too many.
coach: enumerate\(\s*top\s*\) => Python counts from 0, so place 2 gets the number 1. Start at 1: `enumerate(top, 1)`.
coach: for \w+ in top\s*:(?![\s\S]*\+=\s*1\b(?!\s*/)) => Nothing counts the places yet. `enumerate(top, 1)` gives you the place and the piece.
coach: \n {8}return 0|\n {8}else\s*:\s*\n\s*return 0 => `return 0` stands in the loop, so the search ends at the first piece. Move it to the left, below `for`.
coach: \+=\s*1\s*/|sum\( => Only the first right piece counts here. Give the number back as soon as you meet it.
coach: \n {4}return\s*1\s*/\s*place => This line stands behind the loop and knows only the last place. Move it below the `if`.
coach: return\s*1\s*\n => That gives 1 wherever the right piece stands. Divide 1 by its place.
coach: ^(?![\s\S]*(return\s*0|else\s*0|default))[\s\S]*1\s*/\s*[(]?place => For some questions no right piece is there, and then `first` hands nothing back. Put `return 0` behind the loop.
miss: Two lines, each with a search and its mean, a number between 0 and 1.
hint: Go through `top` with `enumerate(top, 1)`, and give back `1 / place` at the first piece that is right.
```

Here meaning puts the right piece higher than words do. `ranks.csv` ends at place 10, so a right piece further down counts as 0 as well. Such a number is called MRR at 10.

### When some pieces are better than others

Sometimes right and wrong are not enough. Then somebody gives grades: 2 for the full answer, 1 for a hint, 0 for nothing. [[ndcg|nDCG]] asks whether the best grades stand on top. Each grade is divided by a number that grows with the place, `log2(place + 1)`. That is 1 at place 1, and 2 at place 3. Add up, and divide by the sum of the best possible order.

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

In the first list, only the hint stands one place too low. The second list is the wrong way round. The best order would get 1.

There are two versions of nDCG in use. The other one takes `2 ** grade - 1` in the place of the grade, so a full answer weighs even more. Say which one is yours.

What it cannot tell: MRR does not see the second right piece. And both look only at the search, not at the answer.

You can now measure whether the right piece stands high enough.

```checkpoint
choose: The first right piece stands at place 4. What does this question add to the sum?
  lang: python
  (x) A quarter | Yes. One over four.
  ( ) 4 | Then a piece further down would count more. Take one over the place.
choose: Five pieces go to the model in any case. Which measure do you look at first?
  lang: python
  ( ) MRR | It asks who stands on top. Here all five go along.
  (x) Recall at 5 | Yes. What is not among the five cannot be used. The order matters less.
```
