# why.shut An exam with the books shut (420)

```python body id=three-answers
import csv

def load(name):
    with open(name) as f:
        return list(
            csv.DictReader(f))

rows = load('answers.csv')
for r in rows[:7:3]:
    print(r['id'], r['right'])
    print(r['answer'])
```

```output
Q01 no
An adult pays 12 crowns.
Q09 yes
No. Tickets are not paid back.
Q16 no
Yes, it opens at noon.
```

```widget cell id=books-open
lang: python
title: Books shut, books open
task: Ivy 1 answered eight questions without any paper of the gardens. Ivy 2 had our papers. Finish `good`: it counts the right answers of one version, and only to those eight questions.
code:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  rows = load('answers.csv')
  asked = {r['id'] for r in rows
           if r['version'] == '1'}

  def good(version):
      n = 0
      for r in rows:
          if r['right'] == 'yes':
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
key:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  rows = load('answers.csv')
  asked = {r['id'] for r in rows
           if r['version'] == '1'}

  def good(version):
      n = 0
      for r in rows:
          if (r['version'] == version
                  and r['id'] in asked
                  and r['right'] == 'yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
accept:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  rows = load('answers.csv')
  asked = {r['id'] for r in rows
           if r['version'] == '1'}

  def good(version):
      return len([r for r in rows if r['version'] == version and r['id'] in asked and r['right'] == 'yes'])

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
needs: Those lines were typed by hand. Finish `good`, and let the loop print.
  for version in
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  rows = load('answers.csv')
  asked = {r['id'] for r in rows
           if r['version'] == '1'}

  def good(version):
      n = 0
      for r in rows:
          if r['right'] == 'yes':
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: Both versions are counted together. Ask first whether the answer is from `version`, then whether its id is in `asked`.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  rows = load('answers.csv')
  asked = {r['id'] for r in rows
           if r['version'] == '1'}

  def good(version):
      n = 0
      for r in rows:
          if (r['version'] == version
                  and r['right'] == 'yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: Ivy 2 answered 40 questions. Count only those whose id is in `asked`.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  rows = load('answers.csv')
  asked = {r['id'] for r in rows
           if r['version'] == '1'}

  def good(version):
      n = 0
      for r in rows:
          if (r['version'] == version
                  and r['id'] in asked
                  ):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: You count answers, right or wrong. Look at `right`, too.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  rows = load('answers.csv')
  asked = {r['id'] for r in rows
           if r['version'] == '1'}

  def good(version):
      n = 0
      for r in rows:
          if (r['version'] == version
                  and r['id'] in asked
                  and r['right'] == 'yes'):
              n += 1
      return n

  for version in (1, 2):
      print(version, good(version),
            'of', len(asked))
reply: A file gives texts. So the version is `'1'`, and the number 1 is something else.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  rows = load('answers.csv')
  asked = {r['id'] for r in rows
           if r['version'] == '1'}

  def good(version):
      n = 0
      for r in rows:
          if (r['version'] == version
                  and r['id'] in asked
                  and r['right'] == True):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: In the file stands the word `yes`, not True. Compare with `'yes'`.
reject:
  print('1 2 of 8')
  print('2 6 of 8')
reply: Those lines were typed by hand. Finish `good`, and let the loop print.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  rows = load('answers.csv')
  asked = {r['id'] for r in rows
           if r['version'] == '1'}

  def good(version):
      n = 0
      for r in rows:
          if (r['version'] == version
                  and r['id'] in asked
                  and r['right'] == 'yes'):
              n += 1
              return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: `return` stands inside the loop, so it stops at the first good answer. Move it to the left.
expect:
  1 2 of 8
  2 6 of 8
coach: in \(1, 2\) => A file gives texts. So the version is `'1'`, and the number 1 is something else.
coach: \['right'\]\s*(==\s*True|is True) => In the file stands the word `yes`, not True. Compare with `'yes'`.
coach: \n            return n => `return` stands inside the loop, so it stops at the first good answer. Move it to the left.
coach: ^(?![\s\S]*(== version|version ==)) => Both versions are counted together. Ask first whether the answer is from `version`, then whether its id is in `asked`.
coach: ^(?![\s\S]*\['right'\]) => You count answers, right or wrong. Look at `right`, too.
coach: ^(?![\s\S]*\bin asked\s*(\n|and|\)|:)) => Ivy 2 answered 40 questions. Count only those whose id is in `asked`.
miss: Two lines: the version, its right answers to the eight questions, and 8.
hint: Three things must be true at once. Join them with `and`.
```

# why.open With the books open (300)

```python body id=smallest-one
papers = [
    'The gates close at 18:00.',
    'Only guide dogs may enter.',
    'Eat on the long meadow.']

def words(text):
    text = text.strip('?.')
    return set(
        text.lower().split())

question = 'May dogs enter?'
shared = [len(words(p)
              & words(question))
          for p in papers]
print(shared)
print('Use only this paper:')
print(papers[1])
print('Question:', question)
```

```output
[0, 3, 0]
Use only this paper:
Only guide dogs may enter.
Question: May dogs enter?
```

```widget scene id=search-then-write
title: Search first, then write
step: A guest asks. The question goes to the search, not to the model.
  tile question "Where can we eat?" new
  tile search
step: The search takes the best piece out of the store.
  tile question "Where can we eat?"
  tile search
  tile piece "Eat on the long meadow." new
step: The rule, the piece and the question go into one prompt.
  tile prompt "rule + piece + question" new
  tile model
step: The model writes the answer, and names the piece. Now a person can check it.
  tile prompt "rule + piece + question"
  tile model
  tile answer "On the long meadow. [P05]" new
```

```widget cell id=fetch-one
lang: python
title: Fetch the best paper
task: Finish `fetch`: it gives back the paper that shares the most words with the question. `best` is the best paper so far, and `most` is how many words it shares.
code:
  papers = [
      'The gates close at 18:00.',
      'Only guide dogs may enter.',
      'Eat on the long meadow.']

  def words(text):
      text = text.strip('?.')
      return set(
          text.lower().split())

  def fetch(question):
      asked = words(question)
      best, most = papers[0], 0
      for p in papers:
          n = len(words(p) & asked)
      return best

  for question in (
          'Can I eat on the grass?',
          'May dogs enter the hut?',
          'When does it close?'):
      print(fetch(question))
key:
  papers = [
      'The gates close at 18:00.',
      'Only guide dogs may enter.',
      'Eat on the long meadow.']

  def words(text):
      text = text.strip('?.')
      return set(
          text.lower().split())

  def fetch(question):
      asked = words(question)
      best, most = papers[0], 0
      for p in papers:
          n = len(words(p) & asked)
          if n > most:
              best, most = p, n
      return best

  for question in (
          'Can I eat on the grass?',
          'May dogs enter the hut?',
          'When does it close?'):
      print(fetch(question))
accept:
  papers = [
      'The gates close at 18:00.',
      'Only guide dogs may enter.',
      'Eat on the long meadow.']

  def words(text):
      text = text.strip('?.')
      return set(
          text.lower().split())

  def fetch(question):
      asked = words(question)
      return max(
          papers, key=lambda p:
          len(words(p) & asked))

  for question in (
          'Can I eat on the grass?',
          'May dogs enter the hut?',
          'When does it close?'):
      print(fetch(question))
reject:
  papers = [
      'The gates close at 18:00.',
      'Only guide dogs may enter.',
      'Eat on the long meadow.']

  def words(text):
      text = text.strip('?.')
      return set(
          text.lower().split())

  def fetch(question):
      asked = words(question)
      best, most = papers[0], 0
      for p in papers:
          n = len(words(p) & asked)
      return best

  for question in (
          'Can I eat on the grass?',
          'May dogs enter the hut?',
          'When does it close?'):
      print(fetch(question))
reply: This gives the same paper each time. If a paper shares more words than the best one so far, take that paper and its number.
reject:
  papers = [
      'The gates close at 18:00.',
      'Only guide dogs may enter.',
      'Eat on the long meadow.']

  def words(text):
      text = text.strip('?.')
      return set(
          text.lower().split())

  def fetch(question):
      asked = words(question)
      best, most = papers[0], 0
      for p in papers:
          n = len(words(p) & asked)
          if n:
              return p
      return best

  for question in (
          'Can I eat on the grass?',
          'May dogs enter the hut?',
          'When does it close?'):
      print(fetch(question))
reply: This takes a paper as soon as one word is shared. Compare the numbers: more than `most`?
reject:
  papers = [
      'The gates close at 18:00.',
      'Only guide dogs may enter.',
      'Eat on the long meadow.']

  def words(text):
      text = text.strip('?.')
      return set(
          text.lower().split())

  def fetch(question):
      asked = words(question)
      return min(
          papers, key=lambda p:
          len(words(p) & asked))

  for question in (
          'Can I eat on the grass?',
          'May dogs enter the hut?',
          'When does it close?'):
      print(fetch(question))
reply: That looks for the paper that shares the fewest words. You want the most.
reject:
  papers = [
      'The gates close at 18:00.',
      'Only guide dogs may enter.',
      'Eat on the long meadow.']

  def words(text):
      text = text.strip('?.')
      return set(
          text.lower().split())

  def fetch(question):
      asked = words(question)
      best, most = papers[0], 0
      for p in papers:
          n = len(words(p) & asked)
          if n > most:
              best = p
      return best

  for question in (
          'Can I eat on the grass?',
          'May dogs enter the hut?',
          'When does it close?'):
      print(fetch(question))
reply: The best number stays 0, so every later paper with a shared word wins. Change `most`, too.
reject:
  papers = [
      'The gates close at 18:00.',
      'Only guide dogs may enter.',
      'Eat on the long meadow.']

  def words(text):
      text = text.strip('?.')
      return set(
          text.lower().split())

  def fetch(question):
      asked = words(question)
      best, most = papers[0], 0
      for p in papers:
          n = len(words(p) & asked)
          if n > most:
              best, most = p, n
      return most

  for question in (
          'Can I eat on the grass?',
          'May dogs enter the hut?',
          'When does it close?'):
      print(fetch(question))
reply: That gives the number of shared words. Give back the paper, `best`.
reject:
  papers = [
      'The gates close at 18:00.',
      'Only guide dogs may enter.',
      'Eat on the long meadow.']

  def words(text):
      text = text.strip('?.')
      return set(
          text.lower().split())

  def fetch(question):
      asked = words(question)
      return max(papers)

  for question in (
          'Can I eat on the grass?',
          'May dogs enter the hut?',
          'When does it close?'):
      print(fetch(question))
reply: Without a `key`, `max` goes by the alphabet. Tell it to count shared words.
reject:
  papers = [
      'The gates close at 18:00.',
      'Only guide dogs may enter.',
      'Eat on the long meadow.']

  def words(text):
      text = text.strip('?.')
      return set(
          text.lower().split())

  def fetch(question):
      asked = words(question)
      best, most = papers[0], 0
      for p in papers:
          n = len(words(p) | asked)
          if n > most:
              best, most = p, n
      return best

  for question in (
          'Can I eat on the grass?',
          'May dogs enter the hut?',
          'When does it close?'):
      print(fetch(question))
reply: `|` puts both sets together. `&` keeps the words that stand in both.
expect:
  Eat on the long meadow.
  Only guide dogs may enter.
  The gates close at 18:00.
coach: ^(?![\s\S]*(\bif |\bmax\(|\bmin\(|sorted\(|\.sort\()) => This gives the same paper each time. If a paper shares more words than the best one so far, take that paper and its number.
coach: if words\(p\) & asked|if n:|if n > 0: => This takes a paper as soon as one word is shared. Compare the numbers: more than `most`?
coach: \bmin\(|n < most => That looks for the paper that shares the fewest words. You want the most.
coach: best = p\s*\n(?![\s\S]*most = n) => The best number stays 0, so every later paper with a shared word wins. Change `most`, too.
coach: best, most = n, p|return most|return n\b|return max\(\s*len|return len => That gives the number of shared words. Give back the paper, `best`.
coach: max\(\s*papers\s*\) => Without a `key`, `max` goes by the alphabet. Tell it to count shared words.
coach: \|\s*asked|asked\s*\| => `|` puts both sets together. `&` keeps the words that stand in both.
miss: Three papers, one for each question: the meadow, the dogs, the gates.
hint: Below `n`, two lines are missing. If `n` is more than `most`, then `best` becomes `p`, and `most` becomes `n`.
```

# why.cure What it does not cure (290)

```python body id=always-something
papers = [
    'The gates close at 18:00.',
    'Only guide dogs may enter.',
    'Eat on the long meadow.']

def words(text):
    text = text.strip('?.')
    return set(
        text.lower().split())

question = 'Is a pool on top?'
for p in papers:
    n = len(words(p)
            & words(question))
    print(n, p)
```

```output
0 The gates close at 18:00.
0 Only guide dogs may enter.
1 Eat on the long meadow.
```

```widget cell id=count-not-search
lang: python
title: Counting is not searching
task: Nilufar asks: how many of our pieces speak of the Palm House in their text, and out of how many papers are they? A search brings its best three. Go through all pieces instead. A paper is the `doc` of a piece.
code:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = pieces[:3]
  papers = hits
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
key:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces
          if name in p['text']]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
accept:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces
          if name in p['text']]
  papers = set(p['doc'] for p in hits)
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
needs: Those numbers were typed by hand. Let the program look through the file.
  load('pieces.csv')
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = pieces[:3]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: These are the first three pieces of the file. Look into each of them.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces
          if name in p['text']]
  papers = [p['doc'] for p in hits]
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: One paper has several of these pieces, and it counts once. A set in `{ }` keeps each `doc` once.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces
          ]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: Each piece is counted now. Keep those that have the name in their text.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces
          if name == p['text']]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: No text is the name alone. Ask whether the name stands `in` it.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces
          if name in p['head']]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: That looks at the heading. The task asks for the text.
reject:
  print('the search brings', 3)
  print('pieces:', 6)
  print('papers:', 5)
reply: Those numbers were typed by hand. Let the program look through the file.
expect:
  the search brings 3
  pieces: 6
  papers: 5
coach: pieces\[:3\] => These are the first three pieces of the file. Look into each of them.
coach: in p\['head'\] => That looks at the heading. The task asks for the text.
coach: name\s*==|==\s*name => No text is the name alone. Ask whether the name stands `in` it.
coach: ^(?![\s\S]*\bin p\['text'\]) => Each piece is counted now. Keep those that have the name in their text.
coach: papers\s*=\s*\[|papers = hits => One paper has several of these pieces, and it counts once. A set in `{ }` keeps each `doc` once.
miss: Three lines: 3, then 6 pieces and 5 papers.
hint: `if name in p['text']` keeps the pieces that name the house. A set of their `doc` counts each paper once.
```

# why.which Which way fits? (300)

```python body id=what-it-costs
rule = 200          # tokens
five = rule + 5 * 300
whole = rule + 150_000
print('five pieces:', five)
print('all papers: ', whole)
print('times:',
      round(whole / five))
```

```output
five pieces: 1700
all papers:  150200
times: 88
```

```widget cell id=when-all-fits
lang: python
title: Would all of it fit?
task: Finish `tokens`: a rule of thumb says that three words are about four tokens. The program then compares all our pieces with three pieces of middle length.
code:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return len(text)

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
key:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return len(text.split()) * 4 / 3

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
accept:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return 4 * len(text.split()) / 3

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return len(text)

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: `len(text)` counts letters. `text.split()` gives the words.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return len(text) * 4 / 3

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: `len(text)` counts letters. `text.split()` gives the words.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return len(text.split())

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: That is the number of words. Four tokens for three words: times 4, by 3.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return len(text.split()) * 3 / 4

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: Turned round: there are more tokens than words, for a long word is cut up.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return len(text.split()) + 4 / 3

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: That adds one and a third to each piece. The number of words must be taken times 4, by 3.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return len(text.split()) // 3 * 4

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: `//` throws away what is left over, and each piece loses a little. Divide with `/`; the program rounds at the end.
expect:
  all: 1236
  three: 76
  times: 16
coach: // => `//` throws away what is left over, and each piece loses a little. Divide with `/`; the program rounds at the end.
coach: len\(text\) => `len(text)` counts letters. `text.split()` gives the words.
coach: \*\s*3\s*/\s*4|/\s*4\s*\*\s*3|0?\.75 => Turned round: there are more tokens than words, for a long word is cut up.
coach: \+\s*4 => That adds one and a third to each piece. The number of words must be taken times 4, by 3.
coach: return len\(text\.split\(\)\)\s*\n => That is the number of words. Four tokens for three words: times 4, by 3.
miss: Three lines: the tokens of all pieces, of three, and how many times more.
hint: Count the words with `split`, then take them times 4 and divide by 3.
```
