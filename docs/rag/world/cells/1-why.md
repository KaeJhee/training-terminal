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
task: Ivy 1 answered eight questions without any paper of the gardens. `asked` holds their ids. Ivy 2 had our papers, and answered 40 questions. Finish `good`: it counts the right answers of one version, and only to those eight questions.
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
          v = r['version']
          ok = r['right'] == 'yes'
          if (ok and v == version
              and r['id'] in asked):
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
needs: The numbers fit, but nothing here reads the column `right`. Let `good` count in the file.
  right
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
reply: Two questions are still missing: is the answer from `version`, and is its id in `asked`?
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
                  and r['id'] in asked):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: Right and wrong answers are treated alike here. Look at the column `right`, too.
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
          if (r['id'] in asked
                  and r['right'] == 'yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: Nothing here asks which version gave the answer. Compare `r['version']` with `version`.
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
          if r['version'] == version:
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: Right and wrong answers are treated alike here. Look at the column `right`, too.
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
                  and r['right'] == yes):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: `yes` is a text here, so it needs quote marks: `'yes'`.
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
                  and r['right'] == 'Yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: Big and small letters are not the same. In the file it is written small: `'yes'`.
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
                  and r['right'] == 'no'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: That asks for the wrong answers. The right ones have `'yes'`.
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
          if (r['version'] == 'version'
                  and r['id'] in asked
                  and r['right'] == 'yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: In quote marks this is the word itself. Compare with the name `version`, without the marks.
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
                  and r['id'] == asked
                  and r['right'] == 'yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: `asked` holds eight ids, and one id is never the same as all of them. Ask with `in`.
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
                  and r['id'] not in asked
                  and r['right'] == 'yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: `not in` keeps the questions that Ivy 1 never got. Take the `not` out.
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
                  or r['id'] in asked
                  or r['right'] == 'yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: With `or`, one yes is enough. Here all three must hold: `and`.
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
reply: `return` stands inside the loop, so the loop ends too early. Move it to the left, below the `for`.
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
reply: `return` stands inside the loop, so the loop ends too early. Move it to the left, below the `for`.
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
      for r in rows:
          n = 0
          if (r['version'] == version
                  and r['id'] in asked
                  and r['right'] == 'yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: Here `n` goes back to 0 for each row. Set it once, above the loop.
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
                  and r['right'] = 'yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: One `=` stores a value. To compare, write two: `==`.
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
                  and r['right']):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: The column `right` holds a word, `yes` or `no`. Compare it with `'yes'`.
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
                  and r['right'] == 'right'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: The column `right` holds a word, `yes` or `no`. Compare it with `'yes'`.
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
          if (version == '1'
                  and r['id'] in asked
                  and r['right'] == 'yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: That compares the version you ask for with a fixed one, and never looks at the row. Compare it with `r['version']`.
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

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: `good` hands nothing back. It needs a `return n` at its end.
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
              n = 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: Here `n` becomes 1 each time. Add one to it: `n += 1`.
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
                  and r.right == 'yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: A row is a dict. Its values stand in square brackets: `r['right']`.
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
                  and r['Right'] == 'yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: The names of the columns are written small: `r['right']`, `r['version']`, `r['id']`.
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
                  and r[id] in asked
                  and r['right'] == 'yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: The name of a column is a text here, so it needs quote marks: `r['id']`.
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
                  and r in asked
                  and r['right'] == 'yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: `r` is the whole row. The set holds only ids: `r['id'] in asked`.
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
                  and r['id'] in 'asked'
                  and r['right'] == 'yes'):
              n += 1
      return n

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: In quote marks, `asked` is only a word. Take the marks away.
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
reply: This `return` stands outside of `good`. Move it to the right, below the `for`.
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
      if version == '1':
          return 2
      return 6

  for version in ('1', '2'):
      print(version, good(version),
            'of', len(asked))
reply: The numbers fit, but nothing here reads the column `right`. Let `good` count in the file.
expect:
  1 2 of 8
  2 6 of 8
syntax: \]\s*=(?!=) => One `=` stores a value. To compare, write two: `==`.
syntax: \nreturn\b => This `return` stands outside of `good`. Move it to the right, below the `for`.
coach: in\s*[(\[]\s*1\s*, => A file gives texts. So the version is `'1'`, and the number 1 is something else.
coach: \br\.(right|version|id)\b => A row is a dict. Its values stand in square brackets: `r['right']`.
coach: \[['\"](Right|Version|Id|ID|RIGHT)['\"]\] => The names of the columns are written small: `r['right']`, `r['version']`, `r['id']`.
coach: \br\[(right|version|id)\] => The name of a column is a text here, so it needs quote marks: `r['id']`.
coach: \br\s+in\s+asked\b => `r` is the whole row. The set holds only ids: `r['id'] in asked`.
coach: ['\"]asked['\"] => In quote marks, `asked` is only a word. Take the marks away.
coach: \bright['\"]\]\s*(==\s*True|is\s+True) => In the file stands the word `yes`, not True. Compare with `'yes'`.
coach: \[['\"]right['\"]\]\s*([):]|and\b)|==\s*['\"]right['\"] => The column `right` holds a word, `yes` or `no`. Compare it with `'yes'`.
coach: [\s(]version\s*==\s*['\"] => That compares the version you ask for with a fixed one, and never looks at the row. Compare it with `r['version']`.
coach: ==\s*yes\b => `yes` is a text here, so it needs quote marks: `'yes'`.
coach: ['\"](Yes|YES)['\"] => Big and small letters are not the same. In the file it is written small: `'yes'`.
coach: ^(?![\s\S]*\bcontinue\b)[\s\S]*(==\s*['\"]no['\"]|!=\s*['\"]yes['\"]) => That asks for the wrong answers. The right ones have `'yes'`.
coach: ==\s*['\"]version['\"] => In quote marks this is the word itself. Compare with the name `version`, without the marks.
coach: ==\s*asked\b => `asked` holds eight ids, and one id is never the same as all of them. Ask with `in`.
coach: ^(?![\s\S]*\bcontinue\b)[\s\S]*\bnot\s+in\s+asked\b => `not in` keeps the questions that Ivy 1 never got. Take the `not` out.
coach: ^(?![\s\S]*\bcontinue\b)[\s\S]*\bor\b => With `or`, one yes is enough. Here all three must hold: `and`.
coach: ^(?![\s\S]*def good[\s\S]*\breturn\b) => `good` hands nothing back. It needs a `return n` at its end.
coach: \n\s+n\s*=\s*1\b => Here `n` becomes 1 each time. Add one to it: `n += 1`.
coach: \n {8,}return\s+n\b => `return` stands inside the loop, so the loop ends too early. Move it to the left, below the `for`.
coach: for\s+\w+\s+in\s+rows:\s*\n\s*n\s*=\s*0\b => Here `n` goes back to 0 for each row. Set it once, above the loop.
coach: ^(?![\s\S]*([!=]=\s*version\b|\bversion\s*[!=]=))(?![\s\S]*(\bin\s+asked\b|&\s*asked|asked\s*[&.])) => Two questions are still missing: is the answer from `version`, and is its id in `asked`?
coach: ^(?![\s\S]*([!=]=\s*version\b|\bversion\s*[!=]=)) => Nothing here asks which version gave the answer. Compare `r['version']` with `version`.
coach: ^(?![\s\S]*\bright['\"]) => Right and wrong answers are treated alike here. Look at the column `right`, too.
coach: ^(?![\s\S]*(\bin\s+asked\b|&\s*asked|asked\s*[&.])) => Ivy 2 answered 40 questions. Count only those whose id is in `asked`.
miss: Each line names the version, its right answers to the eight questions, and 8.
hint: Take one answer. Which version gave it? Was the question one of the eight? Was it right?
hint: `r['id'] in asked` is True if the set holds that id. Join three such questions with `and`.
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
task: Finish `fetch`: it hands back the paper that shares the most words with the question. `best` is the best paper so far, and `most` is how many words it shares.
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

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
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

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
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

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
needs: Those lines were typed by hand. Finish `fetch`, and let the loop print.
  fetch(question)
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

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: Nothing here compares the papers yet. If a paper shares more words than the best one so far, take that paper and its number.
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

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: This takes a paper as soon as one word is shared. Compare the numbers: is `n` more than `most`?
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
          if n > 0:
              best = p
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: This takes a paper as soon as one word is shared. Compare the numbers: is `n` more than `most`?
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
          if n > 1:
              best = p
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: A fixed number does not fit every question. Compare `n` with `most`.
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

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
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
          if n < most:
              best, most = p, n
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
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

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: `most` stays 0 here, so every later paper with a shared word wins. Change `most`, too.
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
              most = n
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: `most` changes here, but `best` stays the first paper. Change `best`, too.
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
              best, most = n, p
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: Look at the order: the paper goes into `best`, and its number into `most`.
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

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: That hands back a number. Hand back the paper, `best`.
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
      return max(len(words(p) & asked) for p in papers)

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: That hands back a number. Hand back the paper, `best`.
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

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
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
      return max(papers, key=len)

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: `key=len` looks for the longest paper. The key must count the shared words.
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

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: `|` puts both sets together. `&` keeps the words that stand in both.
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
              return best
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: `return` stands inside the loop, so later papers have no turn. Move it to the left, below the `for`.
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
          return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: `return` stands inside the loop, so later papers have no turn. Move it to the left, below the `for`.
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
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: The `if` stands below the loop, so only the last paper is compared. Move it to the right, below `n`.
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
          if n == most:
              best, most = p, n
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: `==` asks for the same number. You want more: `>`.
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
          if p > best:
              best = p
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: That compares two texts by the alphabet. Compare the numbers, `n` and `most`.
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
              most += 1
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: Nothing is added up. `most` becomes `n`, the number of the best paper so far.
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
              most += n
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: Nothing is added up. `most` becomes `n`, the number of the best paper so far.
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
              p, n = best, most
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: Turned round: what stands left of the `=` gets the new value. `best` and `most` must change.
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
          if n > best:
              best, most = p, n
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: `best` is a paper. Compare `n` with a number: `most`.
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
              best, most = papers, n
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: The paper of this round is `p`. That goes into `best`.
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
              best, most = papers[n], n
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: The paper of this round is `p`. That goes into `best`.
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
      return p

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: `p` is only the last paper of the loop. Hand back `best`.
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
      return max(papers, key=words)

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: `words` gives a set. The key must count the shared words, with `&` and `len`.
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
      return sorted(papers, key=lambda p: len(words(p) & asked))[0]

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: `sorted` begins with the smallest number. The paper that shares the most stands last.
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
          if len(words(p)) > most:
              best, most = p, len(words(p))
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: That counts all words of the paper. Count only the shared ones: `n`.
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
              best = n
              most = p
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: Look at the order: the paper goes into `best`, and its number into `most`.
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
          if n > most
              best, most = p, n
      return best

  asks = [
      'May dogs eat on the grass?',
      'May guide dogs eat on mats?',
      'When does it close?',
      'Where do dogs go?']
  for question in asks:
      print(fetch(question))
reply: A line with `if` ends with a colon.
reject:
  print('Eat on the long meadow.')
  print('Only guide dogs may enter.')
  print('The gates close at 18:00.')
  print('Only guide dogs may enter.')
reply: Those lines were typed by hand. Finish `fetch`, and let the loop print.
expect:
  Eat on the long meadow.
  Only guide dogs may enter.
  The gates close at 18:00.
  Only guide dogs may enter.
syntax: \bif\b[^\n:]*(\n|$) => A line with `if` ends with a colon.
coach: ^(?![\s\S]*(\bif\b|\bmax\(|\bmin\(|sorted\(|\.sort\()) => Nothing here compares the papers yet. If a paper shares more words than the best one so far, take that paper and its number.
coach: \n {4}if\b[^\n]*\bmost\b => The `if` stands below the loop, so only the last paper is compared. Move it to the right, below `n`.
coach: \bn\s*=\s*most\b|\bp\s*=\s*best\b|\bp\s*,\s*n\s*= => Turned round: what stands left of the `=` gets the new value. `best` and `most` must change.
coach: \bn\s*[<>]=?\s*best\b|\bbest\s*[<>]=?\s*n\b => `best` is a paper. Compare `n` with a number: `most`.
coach: \bbest\b[^\n=]*=\s*papers\s*(\[n\]|,|\n) => The paper of this round is `p`. That goes into `best`.
coach: \n {4}return\s+p\b => `p` is only the last paper of the loop. Hand back `best`.
coach: \bmost\s*\+=|\bmost\s*=\s*most\s*\+ => Nothing is added up. `most` becomes `n`, the number of the best paper so far.
coach: \bkey\s*=\s*words\b => `words` gives a set. The key must count the shared words, with `&` and `len`.
coach: \bsorted\((?![\s\S]*(reverse|-\s*len|\[-1\])) => `sorted` begins with the smallest number. The paper that shares the most stands last.
coach: \blen\(words\(p\)\) => That counts all words of the paper. Count only the shared ones: `n`.
coach: \bif\s+(len\()?words\(p\)\s*&\s*asked\)?\s*:|\bif\s+n\s*:|\bn\s*>\s*0\b|\bn\s*>=\s*1\b|\bn\s*!=\s*0\b => This takes a paper as soon as one word is shared. Compare the numbers: is `n` more than `most`?
coach: \bn\s*>=?\s*\d => A fixed number does not fit every question. Compare `n` with `most`.
coach: \bp\s*[<>]\s*best\b|\bbest\s*[<>]\s*p\b => That compares two texts by the alphabet. Compare the numbers, `n` and `most`.
coach: \bn\s*==\s*most\b|\bmost\s*==\s*n\b => `==` asks for the same number. You want more: `>`.
coach: \bmin\(|\bn\s*<=?\s*most\b|\bmost\s*>=?\s*n\b => That looks for the paper that shares the fewest words. You want the most.
coach: \n {8,}return\b => `return` stands inside the loop, so later papers have no turn. Move it to the left, below the `for`.
coach: \bbest\s*,\s*most\s*=\s*n\s*,\s*p\b|\bmost\s*,\s*best\s*=\s*p\s*,\s*n\b|\bbest\s*=\s*n\b => Look at the order: the paper goes into `best`, and its number into `most`.
coach: ^(?![\s\S]*\bmost\s*=\s*(n|len|p)\b)[\s\S]*\bbest\s*=\s*p\b => `most` stays 0 here, so every later paper with a shared word wins. Change `most`, too.
coach: ^(?![\s\S]*\bbest\b[^\n=]*=\s*(p|n\s*,\s*p)\b)[\s\S]*\bmost\s*=\s*n\b => `most` changes here, but `best` stays the first paper. Change `best`, too.
coach: \breturn\s+(most|n|len)\b|\breturn\s+max\(\s*\[?\s*len\b => That hands back a number. Hand back the paper, `best`.
coach: \bmax\(\s*papers\s*\) => Without a `key`, `max` goes by the alphabet. Tell it to count shared words.
coach: \bkey\s*=\s*len\s*\) => `key=len` looks for the longest paper. The key must count the shared words.
coach: \|\s*(asked|words)|asked\s*\| => `|` puts both sets together. `&` keeps the words that stand in both.
miss: Each question gets the paper that shares the most words with it: the meadow, the dogs, the gates, and the dogs again.
hint: Below `n`, one question is missing: is this paper better than the best one so far?
hint: If `n` is more than `most`, then `best` becomes `p`, and `most` becomes `n`.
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
task: Nilufar asks: how many of our pieces name the Palm House in their text, and out of how many papers are they? A search brings its best three. Go through all pieces instead. A paper is the `doc` of a piece.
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
needs: The numbers fit, but nothing here looks into the text of a piece. Ask each one for the name.
  text
reject:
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
reply: This takes the first pieces of the file, whatever stands in them. Look into each piece.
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
reply: This takes the first pieces of the file, whatever stands in them. Look into each piece.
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
  papers = hits
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: One paper can hold several of these pieces, and it counts once. A set in `{ }` keeps each `doc` once.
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
reply: One paper can hold several of these pieces, and it counts once. A set in `{ }` keeps each `doc` once.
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
  papers = set(hits)
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: A piece is a dict, and a set takes no dict. Put only its `doc` into the set.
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
  papers = {p['id'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: Only `doc` says which paper a piece comes from.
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
  papers = {p['doc'] for p in pieces}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: Here the papers come from all pieces. Take those of `hits`.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: Nothing here looks into the text of a piece. Keep those that have the name in it.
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
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces
          if name in p]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: That asks whether the piece has a column of this name. Look into its text: `p['text']`.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces
          if 'name' in p['text']]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: In quote marks this is the word itself. Without them, Python looks for what `name` holds.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces
          if 'palm house' in p['text']]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: Big and small letters are not the same. The papers write `Palm House`.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces
          if name not in p['text']]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: `not in` keeps the pieces that do not name the house. Take the `not` out.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p if name in p['text']
          for p in pieces]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: In such a list the `if` stands at the end, behind `for p in pieces`.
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
  papers = {p['text'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: Only `doc` says which paper a piece comes from.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces
          if p['text'] in name]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: Turned round: first `name`, then `in`, then the text of the piece.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces
          if name in p['Text']]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: The names of the columns are written small: `p['text']` and `p['doc']`.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces
          if name in pieces['text']]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: `pieces` is the whole list. One piece of it is `p`.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p['text'] for p in pieces
          if name in p['text']]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: Keep the whole piece in `hits`, so `p` alone. Its `doc` is needed below.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces
          if name in p['text'].lower()]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: `lower` makes the text small. Then `Palm House`, with its capitals, is not in it any more.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = [p for p in pieces
          name in p['text']]
  papers = {p['doc'] for p in hits}
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: The word `if` is missing in front of the question.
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
  papers = len(hits)
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: The last lines count with `len`. So `hits` and `papers` must hold things, not a number.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = 0
  for p in pieces:
      if name in p['text']:
          hits += 1
  papers = set()
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: The last lines count with `len`. So `hits` and `papers` must hold things, not a number.
reject:
  print('the search brings', 3)
  print('pieces:', 6)
  print('papers:', 5)
reply: Those numbers were typed by hand. Let the program look through the file.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')
  name = 'Palm House'

  hits = pieces[:6]
  papers = hits[:5]
  print('the search brings', 3)
  print('pieces:', len(hits))
  print('papers:', len(papers))
reply: The numbers fit, but nothing here looks into the text of a piece. Ask each one for the name.
expect:
  the search brings 3
  pieces: 6
  papers: 5
syntax: \[\s*\w+\s+if\b => In such a list the `if` stands at the end, behind `for p in pieces`.
syntax: \bin\s+pieces\s+\w+\s+in\b => The word `if` is missing in front of the question.
coach: \bpieces\[\s*\d*\s*: => This takes the first pieces of the file, whatever stands in them. Look into each piece.
coach: \bpieces\[['\"] => `pieces` is the whole list. One piece of it is `p`.
coach: \[['\"](Text|Doc|TEXT|DOC)['\"]\] => The names of the columns are written small: `p['text']` and `p['doc']`.
coach: \[['\"]text['\"]\]\s+in\s+name\b => Turned round: first `name`, then `in`, then the text of the piece.
coach: \bhits\s*(\+=|=\s*(0|len)\b)|\bpapers\s*(\+=|=\s*(0|len)\b) => The last lines count with `len`. So `hits` and `papers` must hold things, not a number.
coach: \bhits\s*=\s*[\[{]\s*\w+\[ => Keep the whole piece in `hits`, so `p` alone. Its `doc` is needed below.
coach: \.lower\(\) => `lower` makes the text small. Then `Palm House`, with its capitals, is not in it any more.
coach: \bin\s+\w+\[['\"]head['\"]\] => That looks at the heading. The task asks for the text.
coach: \bname\s*==|==\s*name\b => No text is the name alone. Ask whether the name stands `in` it.
coach: ['\"]name['\"]\s+in\b => In quote marks this is the word itself. Without them, Python looks for what `name` holds.
coach: ['\"](palm house|Palm house|PALM HOUSE)['\"] => Big and small letters are not the same. The papers write `Palm House`.
coach: \bnot\s+in\s+\w+\[['\"]text['\"]\](?!\s*:\s*continue) => `not in` keeps the pieces that do not name the house. Take the `not` out.
coach: \bname\s+in\s+(?!pieces\b)\w+\s*[\]:)\n] => That asks whether the piece has a column of this name. Look into its text: `p['text']`.
coach: ^(?![\s\S]*\[['\"]text['\"]\]) => Nothing here looks into the text of a piece. Keep those that have the name in it.
coach: \bset\(\s*hits\s*\)|\{\s*\*\s*hits|\{\s*(\w+)\s+for\s+\1\s+in\s+hits => A piece is a dict, and a set takes no dict. Put only its `doc` into the set.
coach: \bpapers\b[^\n]*\[['\"](id|text|head)['\"]\] => Only `doc` says which paper a piece comes from.
coach: \[['\"]doc['\"]\]\s+for\s+\w+\s+in\s+pieces\s*[}\])] => Here the papers come from all pieces. Take those of `hits`.
coach: \bpapers\s*=\s*(\[|list\(|hits\b) => One paper can hold several of these pieces, and it counts once. A set in `{ }` keeps each `doc` once.
miss: Three lines: 3, then how many pieces name the house, then out of how many papers they are.
hint: `hits` needs every piece that names the house. `papers` needs each paper once.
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
task: Finish `tokens`: a rule of thumb says that three words are about four tokens. The program then compares all our pieces with three pieces of average length.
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
      n = len(text.split())
      return n * 4 / 3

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
needs: Those numbers were typed by hand. Finish `tokens`, and let the program count.
  tokens(p['text'])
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
      return text.split() * 4 / 3

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: `split` gives the words as a list. `len` counts them.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return text.split()

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: `split` gives the words as a list. `len` counts them.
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
reply: Turned round: there are more tokens than words, for some words are cut up.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return len(text.split()) * 0.75

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: Turned round: there are more tokens than words, for some words are cut up.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return len(text.split()) * 4

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: Times 4 is one half of the rule. Divide by 3, too.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return len(text.split()) / 3

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: Dividing by 3 is one half of the rule. Take it times 4, too.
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
reply: Nothing is added or taken away here. The number of words goes times 4, by 3.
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
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return len(text.split()) * 4 // 3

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
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return int(len(text.split()) * 4 / 3)

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: `int` throws away what is left over, and each piece loses a little. Take it out; the program rounds at the end.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return len(text.split()) * 1.3

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: That number is cut short. Write `4 / 3`, and Python keeps the rest.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      print(len(text.split()) * 4 / 3)

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: Nothing here hands the number back to the program. That takes `return`.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return len(split(text)) * 4 / 3

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: The text stands in front, then the point: `text.split()`.
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  pieces = load('pieces.csv')

  def tokens(text):
      return len(text.split) * 4 / 3

  each = [tokens(p['text'])
          for p in pieces]
  whole = round(sum(each))
  three = round(
      3 * sum(each) / len(each))
  print('all:', whole)
  print('three:', three)
  print('times:',
        round(whole / three))
reply: `split` needs its brackets, or it does not run: `text.split()`.
reject:
  print('all:', 1236)
  print('three:', 76)
  print('times:', 16)
reply: Those numbers were typed by hand. Finish `tokens`, and let the program count.
expect:
  all: 1236
  three: 76
  times: 16
coach: // => `//` throws away what is left over, and each piece loses a little. Divide with `/`; the program rounds at the end.
coach: (^|[^.\w])split\(\s*text => The text stands in front, then the point: `text.split()`.
coach: \.split\b(?!\() => `split` needs its brackets, or it does not run: `text.split()`.
coach: \blen\(\s*text\s*\) => `len(text)` counts letters. `text.split()` gives the words.
coach: ^(?![\s\S]*def tokens[\s\S]*\breturn\b) => Nothing here hands the number back to the program. That takes `return`.
coach: ^(?![\s\S]*\blen\(\s*text\.split)[\s\S]*\btext\.split\(\) => `split` gives the words as a list. `len` counts them.
coach: \bint\( => `int` throws away what is left over, and each piece loses a little. Take it out; the program rounds at the end.
coach: \*\s*[(]?\s*3\s*/\s*4|/\s*4\s*\*\s*3|\*\s*0?\.75|/\s*[(]\s*4\s*/\s*3 => Turned round: there are more tokens than words, for some words are cut up.
coach: [+-]\s*[(]?\s*4 => Nothing is added or taken away here. The number of words goes times 4, by 3.
coach: \b1\.3\d* => That number is cut short. Write `4 / 3`, and Python keeps the rest.
coach: ^(?![\s\S]*/\s*[(]?\s*3\b)[\s\S]*(\*\s*4\b|\b4\s*\*) => Times 4 is one half of the rule. Divide by 3, too.
coach: ^(?![\s\S]*(\*\s*[(]?\s*4\b|\b4\s*\*))[\s\S]*/\s*3\s*\n => Dividing by 3 is one half of the rule. Take it times 4, too.
coach: \breturn\s+len\(\s*text\.split\(\)\s*\)\s*\n => That is the number of words. Four tokens for three words: times 4, by 3.
miss: Three lines: the tokens of all pieces, those of three, and how many times more.
hint: First count the words: `text.split()` cuts a text at its spaces.
hint: Count the words with `len` and `split`, then take them times 4 and divide by 3.
```
