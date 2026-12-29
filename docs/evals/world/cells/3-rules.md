# rules.see What a rule can see (240)

```python body id=is-the-word-there
import csv
with open('cases.csv') as f:
    cases = list(
        csv.DictReader(f))
must = {c['id']: c['must']
        for c in cases}
with open('answers.csv') as f:
    rows = list(csv.DictReader(f))
n = 0
for r in rows:
    if r['version'] == '1':
        n += (must[r['id']]
              in r['answer'])
print(n, 'of 60 hold the word')
```

```output
41 of 60 hold the word
```

```widget cell id=clean-both
lang: python
title: What does not matter
task: Capitals, double spaces, and a dot in place of a colon must not matter. Finish `clean`, and use it on both sides. The last pair must stay False: 1000 guests are no opening time.
code:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00')]

  def clean(text):
      return text

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
key:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', ':')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
accept:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00')]

  def clean(text):
      words = text.casefold().replace('.', ':').split()
      return ' '.join(words)

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
needs: Those four words were typed by hand. Mend `clean`, and let the loop print.
  for answer, must in pairs:
reject:
  print('True')
  print('True')
  print('True')
  print('False')
reply: Those four words were typed by hand. Mend `clean`, and let the loop print.
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', '')
      text = text.replace(':', '')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reply: Without any dot or colon, `10:00` and `1000` are the same. So you let a wrong answer in. Turn the dot into a colon.
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00')]

  def clean(text):
      text = text.replace('.', ':')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reply: `CLOSED` and `closed` still differ. Make all letters small.
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', ':')
      return text

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reply: The two spaces in `no  lift` still make a difference. `' '.join(text.split())` leaves one.
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'Closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', ':')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(must
            in clean(answer))
reply: Clean both sides. A clean answer and a word as it was typed may still differ.
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00')]

  def clean(text):
      text.lower()
      text.replace('.', ':')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reply: A text does not change itself. Put the new one back: `text = text.lower()`.
expect:
  True
  True
  True
  False
coach: replace\(\s*':'\s*,\s*'' => Without any dot or colon, `10:00` and `1000` are the same. So you let a wrong answer in. Turn the dot into a colon.
coach: print\(must|in\s+answer\) => Clean both sides. A clean answer and a word as it was typed may still differ.
coach: def clean\(text\):\s*\n\s*return text\s*\n => `clean` gives the text back as it is. It has three things to do.
coach: \n\s*text\.(lower|casefold|replace|split)\( => A text does not change itself. Put the new one back: `text = text.lower()`.
coach: ^(?![\s\S]*(lower|casefold)\() => `CLOSED` and `closed` still differ. Make all letters small.
coach: ^(?![\s\S]*split\(\)) => The two spaces in `no  lift` still make a difference. `' '.join(text.split())` leaves one.
coach: ^(?![\s\S]*'\.') => `10.00` and `10:00` still differ. `text.replace('.', ':')` makes them alike.
miss: Four lines: True for the first three pairs, False for the last.
hint: Each step makes a new text. Put it into `text` again, then go on with the next step.
```

# rules.numbers 12 is not in 120 (240)

```python body id=numbers-in-a-text
import re
text = 'Bus 17 leaves at 16:30.'
print('7' in text)
numbers = re.findall(
    r'\d+(?:[:.]\d+)*', text)
print(numbers)
print('7' in numbers)
```

```output
True
['17', '16:30']
False
```

```widget cell id=the-whole-number
lang: python
title: The whole number, or nothing
task: Finish `has`: it is True if the number stands in the text as a whole. A 7 is not in 17, and a 30 is not in 16:30.
code:
  import re

  def has(number, text):
      return number in text

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Take bus 7.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('30', '30 shillings'),
      ('16:30', 'At 16:30, then.')]
  for number, text in tests:
      print(has(number, text), text)
key:
  import re

  def has(number, text):
      found = re.findall(
          r'\d+(?:[:.]\d+)*', text)
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Take bus 7.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('30', '30 shillings'),
      ('16:30', 'At 16:30, then.')]
  for number, text in tests:
      print(has(number, text), text)
accept:
  import re

  def has(number, text):
      return bool(re.search(r'(?<![\d:.])' + re.escape(number) + r'(?![\d]|[:.]\d)', text))

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Take bus 7.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('30', '30 shillings'),
      ('16:30', 'At 16:30, then.')]
  for number, text in tests:
      print(has(number, text), text)
needs: Those lines were typed by hand. Mend `has`, and let the loop print.
  for number, text in tests:
      print(has(number, text), text)
reject:
  print('False Take bus 17.')
  print('True Take bus 7.')
  print('False That makes 800.')
  print('False Not after 16:30.')
  print('True 30 shillings')
  print('True At 16:30, then.')
reply: Those lines were typed by hand. Mend `has`, and let the loop print.
reject:
  import re

  def has(number, text):
      found = re.findall(
          r'\d+', text)
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Take bus 7.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('30', '30 shillings'),
      ('16:30', 'At 16:30, then.')]
  for number, text in tests:
      print(has(number, text), text)
reply: `\d+` cuts 16:30 into 16 and 30. So 30 is found, and the time is not. A number may go on behind a colon or a dot.
reject:
  import re

  def has(number, text):
      return number in text.split()

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Take bus 7.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('30', '30 shillings'),
      ('16:30', 'At 16:30, then.')]
  for number, text in tests:
      print(has(number, text), text)
reply: Splitting at spaces leaves the dot at the word: `7.` is not `7`. Let `re.findall` take the numbers out.
reject:
  import re

  def has(number, text):
      return ' ' + number in text

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Take bus 7.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('30', '30 shillings'),
      ('16:30', 'At 16:30, then.')]
  for number, text in tests:
      print(has(number, text), text)
reply: A space in front keeps 17 out, but 800 still begins with 80. The end of the number counts too.
expect:
  False Take bus 17.
  True Take bus 7.
  False That makes 800.
  False Not after 16:30.
  True 30 shillings
  True At 16:30, then.
coach: findall\([^)]*r'\\d\+' => `\d+` cuts 16:30 into 16 and 30. So 30 is found, and the time is not. A number may go on behind a colon or a dot.
coach: text\.split\( => Splitting at spaces leaves the dot at the word: `7.` is not `7`. Let `re.findall` take the numbers out.
coach: return\s+'\s'\s*\+\s*number\s+in => A space in front keeps 17 out, but 800 still begins with 80. The end of the number counts too.
coach: return number in text\s*\n => `in` finds the signs anywhere, so 7 is found in 17. First take the whole numbers out of the text.
miss: Six lines. Three are True: the second, and the last two.
hint: The example above makes a list of whole numbers. Then ask whether yours stands in that list.
```

# rules.shape The right shape (340)

```python body id=a-good-start-is-not-json
import json
good = '{"people": 26}'
print(json.loads(good))
talk = 'Here it is: ' + good
try:
    json.loads(talk)
except ValueError:
    print('no JSON')
print(type(True) is int,
      isinstance(True, int))
```

```output
{'people': 26}
no JSON
False True
```

```widget cell id=shape-of-a-record
lang: python
title: Check the shape
task: Squire must give JSON with three names: `day` a text, `people` a whole number, `lunch` yes or no. Finish `shape`. For a name that is not there it says `no lunch`, and for a value of another kind `lunch: kind`.
code:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  print(shape('''{"people": true,
    "day": "2026-06-05",
    "lunch": true}'''))
  print(shape('26'))
key:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no ' + name
          if type(got[name]) != kind:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  print(shape('''{"people": true,
    "day": "2026-06-05",
    "lunch": true}'''))
  print(shape('26'))
accept:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name in want:
          if name not in got:
              return f'no {name}'
          if not type(got[name]) is want[name]:
              return f'{name}: kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  print(shape('''{"people": true,
    "day": "2026-06-05",
    "lunch": true}'''))
  print(shape('26'))
needs: Those lines were typed by hand. Finish `shape`, and let the loop print.
  said = shape(r['output'])
reject:
  print('L14 no JSON')
  print('L15 lunch: kind')
  print('L20 no lunch')
  print('people: kind')
  print('no record')
reply: Those lines were typed by hand. Finish `shape`, and let the loop print.
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no ' + name
          if not isinstance(got[name], kind):
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  print(shape('''{"people": true,
    "day": "2026-06-05",
    "lunch": true}'''))
  print(shape('26'))
reply: For Python, True is also a whole number, so 'people: true' got through. Compare the type itself: `type(x) != kind`.
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if type(got.get(name)) != kind:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  print(shape('''{"people": true,
    "day": "2026-06-05",
    "lunch": true}'''))
  print(shape('26'))
reply: A name that is not there gets the same words as a wrong value. Ask first whether the name is in `got`.
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no ' + name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  print(shape('''{"people": true,
    "day": "2026-06-05",
    "lunch": true}'''))
  print(shape('26'))
reply: The names are tested, but not the values. `"yes"` is a text, and `lunch` wants True or False.
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no ' + name
          if type(got[name]) != kind:
              return name + ': kind'
          return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  print(shape('''{"people": true,
    "day": "2026-06-05",
    "lunch": true}'''))
  print(shape('26'))
reply: The answer `ok` comes after the first name already. It must wait until the loop is done.
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no ' + name
          if got[name] != kind:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  print(shape('''{"people": true,
    "day": "2026-06-05",
    "lunch": true}'''))
  print(shape('26'))
reply: No value is equal to its kind: 26 is not `int`. Compare the type of the value: `type(got[name])`.
expect:
  L14 no JSON
  L15 lunch: kind
  L20 no lunch
  people: kind
  no record
coach: isinstance\( => For Python, True is also a whole number, so 'people: true' got through. Compare the type itself: `type(x) != kind`.
coach: got\.get\(name\) => A name that is not there gets the same words as a wrong value. Ask first whether the name is in `got`.
coach: \n        return 'ok' => The answer `ok` comes after the first name already. It must wait until the loop is done.
coach: got\[name\]\s*[!=]=\s*(kind|want\[name\]) => No value is equal to its kind: 26 is not `int`. Compare the type of the value: `type(got[name])`.
coach: ^(?![\s\S]*in\s+got\b) => `shape` only asks whether it is JSON. Go through `want`: is the name there, and is its value of that kind?
coach: ^(?![\s\S]*type\(\s*got\[) => The names are tested, but not the values. `"yes"` is a text, and `lunch` wants True or False.
miss: Three letters of the file have another shape. The last two lines are about the tests at the end.
hint: `for name, kind in want.items():` goes through the three names with their kinds.
hint: A `return` ends the function. So the first thing that is wrong gives the answer.
```

```widget anatomy id=a-record
title: What Squire should send
because: fragment
code:
  {"day": "2026-06-12",
   "people": 26,
   "lunch": true}
piece: { | the start | A record in JSON stands in braces, as a dict does.
piece: "day" | a name | Each name stands in double quote marks, never in single ones.
piece: : | the colon | Behind it comes the value.
piece: "2026-06-12" | a text | JSON has no days, so a day is a text of a fixed form.
piece: , | a comma | It goes between two pairs.
piece: "people": | the next name | Order does not matter. The spelling does.
piece: 26 | a number | Without quote marks. With them it would be a text.
piece: , | a comma | One more pair follows, so there is one here.
piece: "lunch": | the last name | No comma may follow behind the last value.
piece: true | yes | JSON writes it small. Python makes True of it.
piece: } | the end | Behind it nothing may follow, no thanks and no greeting.
```

# rules.refuse Too silent, too loud (240)

```python body id=does-it-refuse
def refuses(answer):
    return 'not know' in answer

print(refuses(
    'I do not know. Ask Edmund.'))
print(refuses(
    'Not on Mondays, you know.'))
```

```output
True
False
```

```widget cell id=two-ways-to-fail
lang: python
title: Count both sides
task: Herald should refuse if the sheet does not know, and only then. For each version print two numbers: how often it refused the 12 questions of the kind `unknown`, and how often one of the other 48.
code:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3', '4'):
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              right = right + 1
      print(v, right, wrong)
key:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3', '4'):
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] == 'unknown':
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
accept:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3', '4'):
      kinds = [r['kind'] for r in rows if r['version'] == v and 'I do not know' in r['answer']]
      print(v, kinds.count('unknown'), len(kinds) - kinds.count('unknown'))
needs: Those numbers were typed by hand. Count them in the file.
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
reject:
  print('1 4 0')
  print('2 5 0')
  print('3 12 2')
  print('4 12 0')
reply: Those numbers were typed by hand. Count them in the file.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3', '4'):
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['mild'] == 'pass':
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
reply: This asks for a mark that somebody gave. New answers have none. Ask for the kind of the question.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3', '4'):
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] == 'unknown':
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, 12 - right)
reply: `12 - right` counts the questions where it should have refused, and did not. The second number is about the other 48.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3', '4'):
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] == 'unknown':
                  right = right + 1
              if r['kind'] == 'plain':
                  wrong = wrong + 1
      print(v, right, wrong)
reply: The other 48 are of two kinds, `plain` and `tricky`. An `else` takes both.
expect:
  1 4 0
  2 5 0
  3 12 2
  4 12 0
coach: '(person|mild|strict)' => This asks for a mark that somebody gave. New answers have none. Ask for the kind of the question.
coach: 12\s*- => `12 - right` counts the questions where it should have refused, and did not. The second number is about the other 48.
coach: ==\s*'(plain|tricky)' => The other 48 are of two kinds, `plain` and `tricky`. An `else` takes both.
coach: ^(?![\s\S]*(unknown|else)) => All refusals land in the first number. Ask for the kind, `r['kind'] == 'unknown'`.
miss: Four lines: the version, the right refusals, the wrong ones.
hint: Inside the test stands another one: is the kind `unknown`, or `else`?
```

# rules.words Counting shared words (270)

```python body id=nearly-all-the-words
from collections import Counter
sheet = 'the tower is open'
said = 'the tower is not open'
a = Counter(sheet.split())
b = Counter(said.split())
print(sum((a & b).values()),
      'of', sum(a.values()))
```

```output
4 of 4
```

```widget cell id=share-of-words
lang: python
title: How much is shared?
task: Finish `share`: how many words of the sheet stand in the answer too, as a share with two places. A word counts as often as it stands in both.
code:
  from collections import Counter
  sheet = 'the hall and the cafe'
  answers = [
      'the hall and not the cafe',
      'the hall is closed',
      'the the the the']

  def share(sheet, said):
      both = 0
      for word in said.split():
          if word in sheet.split():
              both = both + 1
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
key:
  from collections import Counter
  sheet = 'the hall and the cafe'
  answers = [
      'the hall and not the cafe',
      'the hall is closed',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a & b).values())
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
accept:
  from collections import Counter
  sheet = 'the hall and the cafe'
  answers = [
      'the hall and not the cafe',
      'the hall is closed',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a & b).values())
      return round(both / sum(a.values()), 2)

  for said in answers:
      print(share(sheet, said),
            said)
accept:
  from collections import Counter
  sheet = 'the hall and the cafe'
  answers = [
      'the hall and not the cafe',
      'the hall is closed',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum(min(a[w], b[w]) for w in a)
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
needs: Those lines were typed by hand. Finish `share`, and let the loop print.
  for said in answers:
      print(share(sheet, said),
            said)
reject:
  print('1.0 the hall and not the cafe')
  print('0.4 the hall is closed')
  print('0.4 the the the the')
reply: Those lines were typed by hand. Finish `share`, and let the loop print.
reject:
  from collections import Counter
  sheet = 'the hall and the cafe'
  answers = [
      'the hall and not the cafe',
      'the hall is closed',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a | b).values())
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reply: `|` takes the larger count of each word, so it also counts what stands on one side only. `&` takes the smaller one.
reject:
  from collections import Counter
  sheet = 'the hall and the cafe'
  answers = [
      'the hall and not the cafe',
      'the hall is closed',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a & b).values())
      return round(both / len(said.split()), 2)

  for said in answers:
      print(share(sheet, said),
            said)
reply: That is the share of the answer. Here you want the share of the sheet: divide by its number of words.
reject:
  from collections import Counter
  sheet = 'the hall and the cafe'
  answers = [
      'the hall and not the cafe',
      'the hall is closed',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a & b).values())
      return round(both, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reply: That is a number of words. For a share, divide by the number of words of the sheet.
reject:
  from collections import Counter
  sheet = 'the hall and the cafe'
  answers = [
      'the hall and not the cafe',
      'the hall is closed',
      'the the the the']

  def share(sheet, said):
      both = 0
      for word in set(said.split()):
          if word in sheet.split():
              both = both + 1
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reply: That counts each word once. But the sheet says `the` twice, and the first answer does, too.
reject:
  from collections import Counter
  sheet = 'the hall and the cafe'
  answers = [
      'the hall and not the cafe',
      'the hall is closed',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = len(a & b)
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reply: That counts each word once. But the sheet says `the` twice, and the first answer does, too.
reject:
  from collections import Counter
  sheet = 'the hall and the cafe'
  answers = [
      'the hall and not the cafe',
      'the hall is closed',
      'the the the the']

  def share(sheet, said):
      both = 0
      for word in sheet.split():
          if word in said.split():
              both = both + 1
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reply: The second answer says `the` once, and here it counts twice. Take the smaller of the two counts.
expect:
  1.0 the hall and not the cafe
  0.4 the hall is closed
  0.4 the the the the
coach: a\s*\|\s*b => `|` takes the larger count of each word, so it also counts what stands on one side only. `&` takes the smaller one.
coach: len\(\s*a\s*&|in\s+set\(|set\(\w+(\.split\(\))?\)\s*& => That counts each word once. But the sheet says `the` twice, and the first answer does, too.
coach: for\s+\w+\s+in\s+sheet => The second answer says `the` once, and here it counts twice. Take the smaller of the two counts.
coach: /\s*len\(said => That is the share of the answer. Here you want the share of the sheet: divide by its number of words.
coach: for\s+\w+\s+in\s+said => The third answer says `the` four times, and the sheet only twice. A word may count only as often as both have it.
coach: ^(?![\s\S]*/\s*\w) => That is a number of words. For a share, divide by the number of words of the sheet.
miss: Three lines: the share, then the answer. The third one is 0.4.
hint: `a & b` of two Counters keeps, for each word, the smaller of the two counts.
```

# rules.result Same words, same result (280)

```python body id=two-ways-to-ask
from csv import DictReader
from sqlite3 import connect

def castle(which):
    db = connect(':memory:')
    with open('tables.csv') as f:
        for r in DictReader(f):
            use = ('both', which)
            if r['rows'] in use:
                db.execute(
                    r['sql'])
    return db

one = '''SELECT name FROM bookings
         WHERE people > 10'''
two = '''select name from bookings
         where people >= 11'''
db = castle('first')
a = db.execute(one).fetchall()
b = db.execute(two).fetchall()
print(one == two, a == b)
for row in a:
    print(row)
```

```output
False True
('Bell school',)
('Chess club',)
('Choir',)
```

```widget cell id=bag-or-list
lang: python
title: The same rows
task: Finish `same`. Rows may come in any order, but a row that comes twice counts twice. If the question asks for an order (`ordered` is True), the order counts as well.
code:
  from collections import Counter

  def same(want, got, ordered):
      return want == got

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([x, a], [a, x], False))
  print(same([a, a, b],
             [a, b, b], False))
key:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return Counter(want) == Counter(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([x, a], [a, x], False))
  print(same([a, a, b],
             [a, b, b], False))
accept:
  from collections import Counter

  def same(want, got, ordered):
      if not ordered:
          return Counter(want) == Counter(got)
      return want == got

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([x, a], [a, x], False))
  print(same([a, a, b],
             [a, b, b], False))
needs: Those six words were typed by hand. Finish `same`, and let the program print.
  print(same([a, b], [a, a, b],
             False))
reject:
  print('True')
  print('False')
  print('True')
  print('False')
  print('True')
  print('False')
reply: Those six words were typed by hand. Finish `same`, and let the program print.
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return set(want) == set(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([x, a], [a, x], False))
  print(same([a, a, b],
             [a, b, b], False))
reply: A set holds each row once, so it does not see that Ann came twice. A `Counter` keeps the number.
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return sorted(want) == sorted(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([x, a], [a, x], False))
  print(same([a, a, b],
             [a, b, b], False))
reply: TypeError: '<' not supported between instances of 'str' and 'NoneType'
reject:
  from collections import Counter

  def same(want, got, ordered):
      return Counter(want) == Counter(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([x, a], [a, x], False))
  print(same([a, a, b],
             [a, b, b], False))
reply: The second line must be False: here the order counts, and it is another one. Look at `ordered` first.
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return len(want) == len(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([x, a], [a, x], False))
  print(same([a, a, b],
             [a, b, b], False))
reply: Two lists can have the same length and hold other rows.
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return len(want) == len(got) and set(want) == set(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([x, a], [a, x], False))
  print(same([a, a, b],
             [a, b, b], False))
reply: Set and length together still miss a case: Ann twice and Bo once, against Ann once and Bo twice.
expect:
  True
  False
  True
  False
  True
  False
coach: set\([^\n]*len\(|len\([^\n]*set\( => Set and length together still miss a case: Ann twice and Bo once, against Ann once and Bo twice.
coach: set\( => A set holds each row once, so it does not see that Ann came twice. A `Counter` keeps the number.
coach: len\( => Two lists can have the same length and hold other rows.
coach: ^(?![\s\S]*(if|and|or|else)\s+(not\s+)?ordered) => The second line must be False: here the order counts, and it is another one. Look at `ordered` first.
miss: Six lines: True, False, True, False, True, False.
hint: Two Counters are equal if each row stands in both equally often.
```

```widget scene id=set-bag-list
title: Three ways to compare
step: The key gives Ann and Bo. Scribe gives Bo, Ann, and Ann once more.
  row key Ann Bo
  row Scribe Bo Ann Ann
step: As a set, each name counts once. The double is gone, and the two look the same.
  row key Ann Bo
  row Scribe Bo Ann
  tile set same
step: As a bag, each row keeps its number. Now the double shows.
  row key "Ann 1" "Bo 1"
  row Scribe "Bo 1" "Ann 2"
  tile bag "not the same" new
```

# rules.rows Rows that catch a mistake (260)

```python body id=right-by-luck
from csv import DictReader
from sqlite3 import connect

def castle(which):
    db = connect(':memory:')
    with open('tables.csv') as f:
        for r in DictReader(f):
            use = ('both', which)
            if r['rows'] in use:
                db.execute(
                    r['sql'])
    return db

key = '''SELECT id FROM tours
         WHERE guests > 20'''
said = key.replace('>', '>=')
for which in ('first', 'second'):
    db = castle(which)
    a, b = [
        db.execute(q).fetchall()
        for q in (key, said)]
    print(which, a == b)
```

```output
first True
second False
```

```widget cell id=build-a-trap
lang: python
title: Build the trap
task: Each pair holds a right test and a wrong one. With the two rows of `tours` they give the same. Add one or more rows (id, guests, guide), so that every pair is told apart. Leave the pairs as they are.
code:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
key:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, None),
           (4, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
accept:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, 1), (4, 40, 1), (5, 7, None)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
needs: Leave the pairs and the end of the program as they are. Only `tours` gets new rows.
  ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
reject:
  print('caught')
  print('caught')
  print('caught')
reply: Leave the pairs and the end of the program as they are. Only `tours` gets new rows.
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, 2),
           (4, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reply: The second pair still agrees. The two tests differ only for a tour without a guide: `None`.
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, None),
           (4, 60, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reply: The third pair still agrees. Take a number of guests that is more than 30, and not more than 40.
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 21, None),
           (4, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reply: The first pair still agrees. Its two tests differ at one number of guests only.
expect:
  caught
  caught
  caught
coach: ^(?![\s\S]*tours\s*=\s*\[[^\]]*None) => The second pair still agrees. The two tests differ only for a tour without a guide: `None`.
coach: ^(?![\s\S]*tours\s*=\s*\[[^\]]*,\s*20\s*,) => The first pair still agrees. Its two tests differ at one number of guests only.
coach: ^(?![\s\S]*tours\s*=\s*\[[^\]]*,\s*(3[1-9]|40)\s*,) => The third pair still agrees. Take a number of guests that is more than 30, and not more than 40.
miss: Three times the word `caught`. Look at the line that still says `same`.
hint: Ask of each pair: for which number do the two tests say something else?
```

# rules.test Test the check (250)

```python body id=nearly-the-same-number
import csv
with open('answers.csv') as f:
    rows = list(csv.DictReader(f))
n = 0
for r in rows:
    if (r['version'] == '1'
            and r['person']
            == 'pass'):
        n = n + 1
print(n, 'pass, says Yusra')
```

```output
42 pass, says Yusra
```

```widget cell id=too-loose-too-strict
lang: python
title: Where are the two apart?
task: The check passes 41 answers of Herald 1, and Yusra 42. Are they the same answers? Print the ids of the bad ones that the check lets through, then those of the good ones that it refuses.
code:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check:
              loose.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
key:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
accept:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check > good:
              loose.append(r['id'])
          elif check < good:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
needs: Those ids were typed by hand. Let the program compare the check with Yusra.
  check = (must[r['id']]
           in r['answer'])
reject:
  print('lets through Q07 Q08 Q22 Q30 Q36')
  print('refuses Q01 Q02 Q06 Q16 Q26 Q49')
reply: Those ids were typed by hand. Let the program compare the check with Yusra.
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              strict.append(r['id'])
          if good and not check:
              loose.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reply: The two lists have changed places. To let through means: the check says yes, and Yusra says no.
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check != good:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reply: That collects all that differ, in both directions. Tell the two kinds apart.
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
          if not good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reply: Those are bad, and the check refuses them: that is right. You want the good ones that it refuses.
expect:
  lets through Q07 Q08 Q22 Q30 Q36
  refuses Q01 Q02 Q06 Q16 Q26 Q49
coach: if\s+check\s*: => The first list holds all that the check passes. Only the bad ones belong in it.
coach: check\s*!=\s*good => That collects all that differ, in both directions. Tell the two kinds apart.
coach: \belse\s*: => An `else` takes all the rest, also the answers where the two agree. The second list needs a test of its own.
coach: not\s+good\s+and\s+not\s+check|not\s+check\s+and\s+not\s+good => Those are bad, and the check refuses them: that is right. You want the good ones that it refuses.
coach: if\s+check\s+and\s+not\s+good\s*:\s*\n\s*strict => The two lists have changed places. To let through means: the check says yes, and Yusra says no.
miss: Two lines of ids: five answers get through, and six are refused.
hint: `check and not good` is one of the two mistakes. What is the other one?
```

# rules.workshop Check the records of Squire (280)

```python body id=letter-and-record
import csv, json
with open('squire.csv') as f:
    rows = list(csv.DictReader(f))
r = rows[7]
got = json.loads(r['output'])
print(got['day'], r['day'])
print(got['people'], r['people'])
print(got['lunch'], r['lunch'])
```

```output
2026-06-05 2026-06-06
8 8
True yes
```

```widget cell id=ws3-first-fault
lang: python
title: What is wrong first?
task: Finish `fault`: it gives the first thing that is not as in the letter, in the order day, people, lunch, or `ok`. In the file `people` is a text such as 26, and `lunch` is yes or no.
code:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': r['people'],
          'lunch': r['lunch']}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
key:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': r['lunch'] == 'yes'}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
accept:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': r['lunch'] == 'yes'}
      wrong = [k for k, v in want.items() if got.get(k) != v]
      return (wrong + ['ok'])[0]

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
needs: Those numbers were typed by hand. Mend `fault`, and let the program count.
  n = Counter(fault(r)
              for r in rows)
reject:
  print('ok 13')
  print('no JSON 1')
  print('day 3')
  print('people 4')
  print('lunch 3')
reply: Those numbers were typed by hand. Mend `fault`, and let the program count.
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': r['lunch']}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reply: Squire gives True or False, and the file says yes or no. Those are never equal. Make True or False of the word.
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': r['people'],
          'lunch': r['lunch'] == 'yes'}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reply: 26 is a number, and '26' a text, so they are never equal. `int` makes a number of the text.
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': bool(r['lunch'])}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reply: For Python each text that is not empty is True, also `no`. Compare it with `'yes'`.
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': r['people'],
          'lunch': r['lunch']}
      for name in want:
          said = got.get(name)
          if str(said) != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reply: As a text, True is `True` and never `yes`. Leave the record as it is, and make `want` fit the JSON.
expect:
  ok 13
  no JSON 1
  day 3
  people 4
  lunch 3
coach: bool\(r\['lunch => For Python each text that is not empty is True, also `no`. Compare it with `'yes'`.
coach: str\(\s*(said|got) => As a text, True is `True` and never `yes`. Leave the record as it is, and make `want` fit the JSON.
coach: 'people':\s*r\['people => 26 is a number, and '26' a text, so they are never equal. `int` makes a number of the text.
coach: 'lunch':\s*r\['lunch'\]\s*\} => Squire gives True or False, and the file says yes or no. Those are never equal. Make True or False of the word.
miss: Five lines. 13 records are ok, and the other numbers add up to 11.
hint: `want` must hold values of the same kind as the JSON: a text, a whole number, True or False.
```

```widget cell id=ws3-loose-check
lang: python
title: A lazy check
task: Somebody checks quicker: day and number must stand somewhere in the output, as texts. Print the ids that this check passes, and Yusra does not.
code:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy:
          print(r['id'])
key:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r['yusra'] == 'fail':
          print(r['id'])
accept:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if r['yusra'] != 'pass':
          if lazy:
              print(r['id'])
needs: Those ids were typed by hand. Let the program find them.
  lazy = (r['day'] in out
          and n in out)
reject:
  print('L01')
  print('L05')
  print('L11')
  print('L14')
  print('L15')
  print('L20')
reply: Those ids were typed by hand. Let the program find them.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r['yusra'] == 'pass':
          print(r['id'])
reply: On those the two agree. You want the ones that Yusra fails.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if not lazy and r['yusra'] == 'fail':
          print(r['id'])
reply: Those are caught by both. You want the ones that slip through the lazy check.
expect:
  L01
  L05
  L11
  L14
  L15
  L20
coach: not\s+lazy => Those are caught by both. You want the ones that slip through the lazy check.
coach: yusra'\]\s*(==\s*'pass|!=\s*'fail) => On those the two agree. You want the ones that Yusra fails.
coach: ^(?![\s\S]*yusra) => Those are all that the lazy check passes. Which of them does Yusra fail?
miss: Only ids, one in each line: the lazy check says yes, and Yusra says no.
hint: Add to the `if`: and Yusra's mark is `fail`.
```
