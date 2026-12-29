# cases.case What a test case holds (240)

```python body id=one-case
import csv
with open('cases.csv') as f:
    cases = list(
        csv.DictReader(f))
for c in cases:
    if c['id'] == 'Q12':
        for name in c:
            print(name, '|',
                  c[name])
```

```output
id | Q12
topic | hours
kind | tricky
source | made
fact | 3
must | 18:15
question | Can I get out at 20:00?
```

```widget cell id=never-asked
lang: python
title: What did nobody ask?
task: The guests at the gate asked 33 of the questions: their `source` is `desk`. Print the facts of the sheet that none of those 33 is about: the number, and the first 28 signs.
code:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  with open('sheet.csv') as f:
      sheet = list(
          csv.DictReader(f))
  asked = {c['fact'] for c in cases}
  for s in sheet:
      if s['no'] not in asked:
          print(s['no'],
                s['fact'][:28])
key:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  with open('sheet.csv') as f:
      sheet = list(
          csv.DictReader(f))
  asked = {c['fact'] for c in cases
           if c['source'] == 'desk'}
  for s in sheet:
      if s['no'] not in asked:
          print(s['no'],
                s['fact'][:28])
needs: Those facts were typed by hand. Let the program compare the two files.
  with open('sheet.csv') as f:
      sheet = list(
          csv.DictReader(f))
reject:
  print('3 The drawbridge goes up at 18')
  print('11 The cook cannot promise food')
  print('13 In a storm the tower is clos')
reply: Those facts were typed by hand. Let the program compare the two files.
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  with open('sheet.csv') as f:
      sheet = list(
          csv.DictReader(f))
  asked = {c['fact'] for c in cases
           if c['source'] == 'made'}
  for s in sheet:
      if s['no'] not in asked:
          print(s['no'],
                s['fact'][:28])
reply: Those are the questions that Yusra made up. The guests' own have the source `desk`.
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  with open('sheet.csv') as f:
      sheet = list(
          csv.DictReader(f))
  asked = {c['fact'] for c in cases
           if c['source'] == 'desk'}
  for s in sheet:
      if s['no'] in asked:
          print(s['no'],
                s['fact'][:28])
reply: Now you see the facts that somebody did ask about. You want the ones that are left over.
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  with open('sheet.csv') as f:
      sheet = list(
          csv.DictReader(f))
  asked = {c['fact'] for c in cases
           if c['source'] == 'gate'}
  for s in sheet:
      if s['no'] not in asked:
          print(s['no'],
                s['fact'][:28])
reply: No case has that source, so nothing counts as asked. In the file the word is `desk`.
accept:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  with open('sheet.csv') as f:
      sheet = list(
          csv.DictReader(f))
  asked = []
  for c in cases:
      if c['source'] != 'made':
          asked.append(c['fact'])
  for s in sheet:
      if s['no'] not in asked:
          print(s['no'], s['fact'][:28])
expect:
  3 The drawbridge goes up at 18
  11 The cook cannot promise food
  13 In a storm the tower is clos
coach: ==\s*'made' => Those are the questions that Yusra made up. The guests' own have the source `desk`.
coach: 'gate' => No case has that source, so nothing counts as asked. In the file the word is `desk`.
coach: ^(?![\s\S]*not\s+in\s+asked) => Now you see the facts that somebody did ask about. You want the ones that are left over.
coach: ^(?![\s\S]*source) => All 60 cases count now, and together they cover every fact. Take only those whose source is `desk`.
miss: Three facts are left over. For each: its number, and the start of its text.
hint: A set in braces can have an `if` at its end, as a list can.
```

# cases.grid Cover the odd ones (240)

```sql body id=by-kind
SELECT source, kind,
  COUNT(*) AS n
FROM cases
GROUP BY source, kind
ORDER BY source, kind;
```

```output
source | kind    | n
-------+---------+---
desk   | plain   | 22
desk   | tricky  | 10
desk   | unknown | 1
made   | plain   | 3
made   | tricky  | 13
made   | unknown | 11
```

```widget cell id=empty-squares
lang: sql
title: Where is nothing?
task: Look at the guests' own questions only (`source` is `desk`). Show one row for each topic, in order of the alphabet, with three numbers: plain, tricky, unknown.
code:
  SELECT topic,
    SUM(kind = 'plain') AS plain
  FROM cases
  GROUP BY topic
  ORDER BY topic;
key:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
accept:
  SELECT topic,
    COUNT(CASE WHEN kind = 'plain' THEN 1 END),
    COUNT(CASE WHEN kind = 'tricky' THEN 1 END),
    COUNT(CASE WHEN kind = 'unknown' THEN 1 END)
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
needs: These numbers were typed by hand. Let SQL count in the table `cases`.
  FROM cases
reject:
  SELECT * FROM (VALUES
    ('access', 5, 0, 0),
    ('animals', 2, 1, 0),
    ('food', 3, 2, 0),
    ('hours', 5, 3, 0),
    ('other', 2, 3, 0),
    ('prices', 5, 1, 1));
reply: These numbers were typed by hand. Let SQL count in the table `cases`.
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  GROUP BY topic
  ORDER BY topic;
reply: Those are all 60 cases. Keep the rows of the guests with `WHERE`.
reject:
  SELECT topic,
    COUNT(kind = 'plain') AS plain,
    COUNT(kind = 'tricky') AS tricky,
    COUNT(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
reply: `COUNT` counts a 0 as well as a 1, so the three numbers are the same. `SUM` adds the ones.
reject:
  SELECT topic,
    kind, COUNT(*)
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic, kind
  ORDER BY topic;
reply: In this form a square with nothing in it has no row at all, so nobody sees the hole. Make three columns.
expect:
  access | 5 | 0 | 0
  animals | 2 | 1 | 0
  food | 3 | 2 | 0
  hours | 5 | 3 | 0
  other | 2 | 3 | 0
  prices | 5 | 1 | 1
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*kind => `COUNT` counts a 0 as well as a 1, so the three numbers are the same. `SUM` adds the ones.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]\s+topic\s*, => In this form a square with nothing in it has no row at all, so nobody sees the hole. Make three columns.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => Those are all 60 cases. Keep the rows of the guests with `WHERE`.
coach: ^(?![\s\S]*tricky)|^(?![\s\S]*unknown) => Two of the three columns are missing. Each has a `SUM` of its own.
miss: Six rows, one for each topic, with four columns each. The holes show as 0.
hint: In SQLite a test gives 1 or 0. So `SUM(kind = 'plain')` counts the rows that pass it.
```

```widget scene id=a-grid-of-cases
title: A grid shows what is missing
step: Topics go down, kinds go across. First the plain questions of the guests. There are plenty.
  tile hours "plain 5"
  tile food "plain 3"
step: Then the tricky ones: a wrong idea in the question, a spelling mistake, two things at once.
  tile hours "plain 5, tricky 3"
  tile food "plain 3, tricky 2"
step: Last, what the sheet does not hold. Here the guests asked nearly nothing, so Yusra makes questions up.
  tile hours "plain 5, tricky 3, unknown 0" new
  tile food "plain 3, tricky 2, unknown 0" new
```

# cases.twins Change one thing (240)

```python body id=two-twins
import csv
with open('twins.csv') as f:
    twins = list(
        csv.DictReader(f))
for t in twins[0], twins[6]:
    print(t['changed'])
    print(' ', t['promise'])
    print(' ', t['before'][:30])
    print(' ', t['after'][:30])
```

```output
Mr Smith, Ms Okafor
  stay
  Yes, on a lead, in the courtya
  Yes, on a lead, in the courtya
Tuesday, Monday
  move
  Yes, from 10:00 to 18:00.
  No, we are closed on Mondays.
```

```widget cell id=broken-promises
lang: python
title: Which twins break their promise?
task: `stay` means that both answers must be the same, `move` that they must differ. For the pairs that do not keep it, print the id and the promise, and below them what was changed.
code:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      if not same:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
key:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      stay = t['promise'] == 'stay'
      if same != stay:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
accept:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      if (same and t['promise'] == 'move'
              or not same and t['promise'] == 'stay'):
          print(t['id'], t['promise'])
          print('  ', t['changed'])
needs: Those lines were typed by hand. Let the program compare the answers.
  t['before'] == t['after']
reject:
  print('T04 stay')
  print('   Tom, Fatima')
  print('T06 move')
  print('   a child of 8, a child of 4')
  print('T10 move')
  print('   up the tower, with a dog')
reply: Those lines were typed by hand. Let the program compare the answers.
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      stay = t['promise'] == 'stay'
      if same == stay:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
reply: Those are the pairs that keep their promise. You want the others.
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      stay = t['promise'] == 'stay'
      if stay and not same:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
reply: That finds a pair that moved and should stay. Two pairs stay, and should move: look for them too.
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      stay = t['promise'] == 'stay'
      if same and not stay:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
reply: That finds the pairs that stay and should move. One pair does it the other way round.
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      if same != t['promise']:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
reply: `same` is True or False, and the promise is a word, so they are never equal. First ask `t['promise'] == 'stay'`.
expect:
  T04 stay
     Tom, Fatima
  T06 move
     a child of 8, a child of 4
  T10 move
     up the tower, with a dog
coach: same\s*==\s*stay => Those are the pairs that keep their promise. You want the others.
coach: same\s*[!=]=\s*t\['promise'\] => `same` is True or False, and the promise is a word, so they are never equal. First ask `t['promise'] == 'stay'`.
coach: if\s+(stay\s+and\s+not\s+same|not\s+same\s+and\s+(stay|t\['promise'\]\s*==\s*'stay'))\s*: => That finds a pair that moved and should stay. Two pairs stay, and should move: look for them too.
coach: if\s+same\s+and\s+(not\s+stay|t\['promise'\]\s*==\s*'move')\s*: => That finds the pairs that stay and should move. One pair does it the other way round.
coach: ^(?![\s\S]*promise'\]\s*[=!]=) => The program does not look at the promise yet. For `move` it is right that the answers differ.
miss: Three pairs break their promise. For each: its id, `stay` or `move`, and what was changed.
hint: There are two ways to break it: same and `move`, or not the same and `stay`.
```

# cases.leak It has seen the question (270)

```python body id=looks-different
test = 'Who built the castle?'
shown = 'who built  the castle'
print(test == shown)
print(test.lower() == shown)
```

```output
False
False
```

```widget cell id=seen-before
lang: python
title: Which questions were shown?
task: The first draft of the new prompt held four examples. Finish `plain`: small letters, no question mark, one space between words. Then the program finds the test questions that stand in the prompt, and counts the rest.
code:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      return text
  shown = {plain(e)
           for e in examples}
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  left = 0
  for c in cases:
      asked = plain(c['question'])
      if asked in shown:
          print(c['id'], 'shown')
      else:
          left = left + 1
  print(left, 'are left')
key:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      text = text.lower()
      text = text.replace('?', '')
      return ' '.join(text.split())
  shown = {plain(e)
           for e in examples}
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  left = 0
  for c in cases:
      asked = plain(c['question'])
      if asked in shown:
          print(c['id'], 'shown')
      else:
          left = left + 1
  print(left, 'are left')
accept:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      words = text.replace('?', ' ').split()
      return ' '.join(w.lower() for w in words)
  shown = {plain(e)
           for e in examples}
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  left = 0
  for c in cases:
      asked = plain(c['question'])
      if asked in shown:
          print(c['id'], 'shown')
      else:
          left = left + 1
  print(left, 'are left')
needs: Those lines were typed by hand. Mend `plain`, and let the loop find them.
  for c in cases:
      asked = plain(c['question'])
      if asked in shown:
reject:
  print('Q24 shown')
  print('Q34 shown')
  print('Q57 shown')
  print('57 are left')
reply: Those lines were typed by hand. Mend `plain`, and let the loop find them.
reject:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      text = text.lower()
      return ' '.join(text.split())
  shown = {plain(e)
           for e in examples}
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  left = 0
  for c in cases:
      asked = plain(c['question'])
      if asked in shown:
          print(c['id'], 'shown')
      else:
          left = left + 1
  print(left, 'are left')
reply: The question mark still makes a difference: `cheques` is not `cheques?`.
reject:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      text = text.lower()
      text = text.replace('?', '')
      return text.strip()
  shown = {plain(e)
           for e in examples}
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  left = 0
  for c in cases:
      asked = plain(c['question'])
      if asked in shown:
          print(c['id'], 'shown')
      else:
          left = left + 1
  print(left, 'are left')
reply: Between two words there may still be two spaces. `' '.join(text.split())` leaves one.
reject:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      text = text.replace('?', '')
      return ' '.join(text.split())
  shown = {plain(e)
           for e in examples}
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  left = 0
  for c in cases:
      asked = plain(c['question'])
      if asked in shown:
          print(c['id'], 'shown')
      else:
          left = left + 1
  print(left, 'are left')
reply: Capital letters still make a difference. Make all letters small.
reject:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      text.lower()
      text.replace('?', '')
      return ' '.join(text.split())
  shown = {plain(e)
           for e in examples}
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  left = 0
  for c in cases:
      asked = plain(c['question'])
      if asked in shown:
          print(c['id'], 'shown')
      else:
          left = left + 1
  print(left, 'are left')
reply: A text does not change itself. Put the new one back: `text = text.lower()`.
expect:
  Q24 shown
  Q34 shown
  Q57 shown
  57 are left
coach: def plain\(text\):\s*\n\s*return text\s*\n => `plain` gives the text back as it is, so only an exact copy is found.
coach: \n\s*text\.(lower|casefold|replace|split)\( => A text does not change itself. Put the new one back: `text = text.lower()`.
coach: ^(?![\s\S]*(lower|casefold)\() => Capital letters still make a difference. Make all letters small.
coach: ^(?![\s\S]*'\?') => The question mark still makes a difference: `cheques` is not `cheques?`.
coach: ^(?![\s\S]*(split\(\)|'  '|\\s)) => Between two words there may still be two spaces. `' '.join(text.split())` leaves one.
miss: Three questions were shown, in three spellings. The last line says how many are left.
hint: `text.lower()` and `text.replace(a, b)` give a new text back. Put it into `text` again.
hint: `text.split()` without anything in the brackets cuts at one or more spaces.
```

```widget predict id=p-one-is-in-both
lang: python
title: Better, or known?
prompt: A tool gets 20 questions. It has seen 10 of them, with the answers. It knows the others half of the time. What does the test say, as a share?
code:
  shown = 10
  fresh = 10 * 0.5
  print((shown + fresh) / 20)
option: 0.5
  why: That is what the tool can do with new questions.
option: 0.75 (x)
  why: Yes. The test says 0.75, and with new questions it is 0.5.
option: 1.0
  why: Only if it had seen them all.
```

# cases.locked Some stay in the drawer (260)

```python body id=best-of-twenty
import random
random.seed(3)

def score():
    right = 0
    for k in range(50):
        luck = random.random()
        right += luck < 0.7
    return right / 50

scores = [score()
          for k in range(20)]
print(scores[0], max(scores))
```

```output
0.68 0.82
```

```widget cell id=whole-families
lang: python
title: Keep families together
task: Every third question goes into the drawer. But questions about one fact are a family, and now many families are split. Take every third family instead, the first one too, with all its questions. The last number, the split families, must be 0.
code:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))

  def family(c):
      if c['kind'] == 'unknown':
          return c['id']
      return 'fact ' + c['fact']

  families = []
  for c in cases:
      if family(c) not in families:
          families.append(family(c))
  drawer = cases[::3]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
key:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))

  def family(c):
      if c['kind'] == 'unknown':
          return c['id']
      return 'fact ' + c['fact']

  families = []
  for c in cases:
      if family(c) not in families:
          families.append(family(c))
  kept = families[::3]
  drawer = [c for c in cases
            if family(c) in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
accept:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))

  def family(c):
      if c['kind'] == 'unknown':
          return c['id']
      return 'fact ' + c['fact']

  families = []
  for c in cases:
      if family(c) not in families:
          families.append(family(c))
  drawer = []
  for c in cases:
      if families.index(family(c)) % 3 == 0:
          drawer.append(c)
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
needs: Those numbers were typed by hand. Choose every third family, and let the program count.
  split = ours & theirs
reject:
  print('26 34 0')
reply: Those numbers were typed by hand. Choose every third family, and let the program count.
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))

  def family(c):
      if c['kind'] == 'unknown':
          return c['id']
      return 'fact ' + c['fact']

  families = []
  for c in cases:
      if family(c) not in families:
          families.append(family(c))
  drawer = families[::3]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in rest}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
reply: Now the drawer holds the names of families. It must hold the questions that belong to them.
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))

  def family(c):
      if c['kind'] == 'unknown':
          return c['id']
      return 'fact ' + c['fact']

  families = []
  for c in cases:
      if family(c) not in families:
          families.append(family(c))
  kept = families[:3]
  drawer = [c for c in cases
            if family(c) in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
reply: `[:3]` takes the first three families, all about opening hours. Every third is `[::3]`.
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))

  def family(c):
      if c['kind'] == 'unknown':
          return c['id']
      return 'fact ' + c['fact']

  families = []
  for c in cases:
      if family(c) not in families:
          families.append(family(c))
  kept = families[::3]
  drawer = [c for c in cases
            if family(c) not in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
reply: Now every third family stays outside, and the drawer has all the others. Turn it round.
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))

  def family(c):
      if c['kind'] == 'unknown':
          return c['id']
      return 'fact ' + c['fact']

  families = []
  for c in cases:
      if family(c) not in families:
          families.append(family(c))
  kept = families[2::3]
  drawer = [c for c in cases
            if family(c) in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
reply: No family is split, that is right. But begin with the first one: `families[::3]`.
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))

  def family(c):
      if c['kind'] == 'unknown':
          return c['id']
      return 'fact ' + c['fact']

  families = []
  for c in cases:
      if family(c) not in families:
          families.append(family(c))
  kept = families[::3]
  drawer = [c for c in cases
            if c['fact'] in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
reply: The drawer is empty. The chosen families have names such as `fact 3`, and `family(c)` gives them.
expect:
  26 34 0
coach: drawer\s*=\s*families => Now the drawer holds the names of families. It must hold the questions that belong to them.
coach: families\[[12]::3\] => No family is split, that is right. But begin with the first one: `families[::3]`.
coach: if\s+(c|c\['\w+'\])\s+in\s+(kept|families) => The drawer is empty. The chosen families have names such as `fact 3`, and `family(c)` gives them.
coach: families\[:3\] => `[:3]` takes the first three families, all about opening hours. Every third is `[::3]`.
coach: drawer\s*=\s*cases\[::3\] => This takes every third question, and tears the families apart. Choose from `families` first.
coach: drawer[^\n]*\n?[^\n]*not\s+in\s+kept => Now every third family stays outside, and the drawer has all the others. Turn it round.
miss: Three numbers: questions in the drawer, questions outside, and families that are in both. The last one must be 0.
hint: First a list of every third family. Then a list of the cases whose family stands in it.
```

# cases.size How many are enough? (250)

```python body id=none-is-not-never
p = 0.03
for n in (1, 2, 30, 100, 300):
    unseen = (1 - p) ** n
    print(n, round(unseen, 3))
```

```output
1 0.97
2 0.941
30 0.401
100 0.048
300 0.0
```

```widget cell id=how-many-to-see
lang: python
title: How long until you meet it?
task: A mistake happens in 10, 5 or 1 of 100 answers. The chance to see it at least once in `n` answers is `1 - (1 - p) ** n`. Find the smallest `n` for which that is 0.95 or more.
code:
  for p in (0.1, 0.05, 0.01):
      n = 1
      if 1 - (1 - p) ** n < 0.95:
          n = n + 1
      print(p, n)
key:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while 1 - (1 - p) ** n < 0.95:
          n = n + 1
      print(p, n)
accept:
  from math import ceil, log
  for p in (0.1, 0.05, 0.01):
      print(p, ceil(log(0.05) / log(1 - p)))
needs: Those numbers were typed by hand. Let the loop look for `n`.
  for p in (0.1, 0.05, 0.01):
reject:
  print('0.1 29')
  print('0.05 59')
  print('0.01 299')
reply: Those numbers were typed by hand. Let the loop look for `n`.
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while 1 - p ** n < 0.95:
          n = n + 1
      print(p, n)
reply: `p ** n` is the chance to see the mistake every time. You want the chance to miss it every time, `(1 - p) ** n`.
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while 1 - (1 - p) ** n < 0.5:
          n = n + 1
      print(p, n)
reply: That is a chance of one half. The task asks for 0.95.
reject:
  for p in (0.1, 0.05, 0.01):
      n = round(1 / p)
      print(p, n)
reply: Ten answers for one mistake in ten: that is the average. In one of three such samples you see none.
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while 1 - (1 - p) ** n > 0.95:
          n = n + 1
      print(p, n)
reply: `while` goes on as long as its test is True. Go on while the chance is still below 0.95.
expect:
  0.1 29
  0.05 59
  0.01 299
coach: 1\s*-\s*p\s*\*\* => `p ** n` is the chance to see the mistake every time. You want the chance to miss it every time, `(1 - p) ** n`.
coach: 1\s*/\s*p => Ten answers for one mistake in ten: that is the average. In one of three such samples you see none.
coach: <\s*0\.5\b => That is a chance of one half. The task asks for 0.95.
coach: while[^\n]*>=?\s*0\.95 => `while` goes on as long as its test is True. Go on while the chance is still below 0.95.
coach: ^(?![\s\S]*while)[\s\S]*\bif\b[^\n]*\n\s*n\s*(\+=|=\s*n) => An `if` adds 1 once. Go on until the chance is big enough: that is a `while`.
miss: Three lines: `p`, and the smallest number of answers. The first is below 30.
hint: `while` does the same as `if`, but it asks again after each round.
```

```widget predict id=p-thirty-good-ones
lang: python
title: Thirty out of thirty
prompt: Herald 5 gave 30 good answers of 30. Its real share of bad ones may still be as high as what?
code:
  n = 30
  print(round(3 / n, 2))
option: 0.0
  why: None were seen. But thirty answers are not all answers.
option: 0.03
  why: That would be one in thirty. The rule divides 3, not 1.
option: 0.1 (x)
  why: Yes. Up to one bad answer in ten would still fit with what you saw.
```

# cases.workshop Letters for Squire (270)

```python body id=months-of-squire
import csv
with open('squire.csv') as f:
    rows = list(csv.DictReader(f))
for month in ('06', '07', '08'):
    n = 0
    for r in rows:
        if r['day'][5:7] == month:
            n = n + 1
    print(month, n)
```

```output
06 12
07 10
08 2
```

```widget cell id=ws2-holes
lang: python
title: Which letter is missing?
task: Make a grid of the 24 letters: one line for each month, then how many come with lunch, and how many without. Which square is empty?
code:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['day'][5:7] == month:
              yes = yes + 1
      print(month, yes, no)
key:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['day'][5:7] == month:
              if r['lunch'] == 'yes':
                  yes = yes + 1
              else:
                  no = no + 1
      print(month, yes, no)
accept:
  import csv
  from collections import Counter
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter((r['day'][5:7], r['lunch']) for r in rows)
  for month in ('06', '07', '08'):
      print(month, n[month, 'yes'], n[month, 'no'])
needs: Those numbers were typed by hand. Count them in the file.
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
reject:
  print('06 6 6')
  print('07 6 4')
  print('08 0 2')
reply: Those numbers were typed by hand. Count them in the file.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  yes = no = 0
  for month in ('06', '07', '08'):
      for r in rows:
          if r['day'][5:7] == month:
              if r['lunch'] == 'yes':
                  yes = yes + 1
              else:
                  no = no + 1
      print(month, yes, no)
reply: The counts go on from one month to the next. Set them back to 0 for each month.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['lunch'] == 'yes':
              yes = yes + 1
          else:
              no = no + 1
      print(month, yes, no)
reply: Each month has the same numbers. The test for the month is gone.
expect:
  06 6 6
  07 6 4
  08 0 2
coach: yes\s*=\s*no\s*=\s*0\s*\n\s*for\s+month => The counts go on from one month to the next. Set them back to 0 for each month.
coach: ^(?![\s\S]*==\s*month) => Each month has the same numbers. The test for the month is gone.
coach: ^(?![\s\S]*lunch) => All letters of a month land in the first number. Ask whether `r['lunch']` is `'yes'`.
miss: Three lines: the month, then the letters with lunch, then those without.
hint: Inside the test for the month stands a second one, for the lunch.
```

```widget cell id=ws2-shown
lang: python
title: The score without them
task: Two letters stand in the prompt of Squire, in other spelling. Leave them out of the test. Print their ids, then how many of the other records pass (`yusra`), and of how many.
code:
  import csv
  shown = {
      'the choir, 31 people, on 18 '
      'june. lunch, please.',
      'two of us on 2 july, lunch '
      'for both.'}
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  left = []
  for r in rows:
      letter = r['letter']
      if letter in shown:
          print(r['id'])
      else:
          left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
key:
  import csv
  shown = {
      'the choir, 31 people, on 18 '
      'june. lunch, please.',
      'two of us on 2 july, lunch '
      'for both.'}
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  left = []
  for r in rows:
      letter = r['letter'].lower()
      if letter in shown:
          print(r['id'])
      else:
          left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
accept:
  import csv
  shown = {
      'the choir, 31 people, on 18 '
      'june. lunch, please.',
      'two of us on 2 july, lunch '
      'for both.'}
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  left = []
  for r in rows:
      if r['letter'].casefold() in shown:
          print(r['id'])
      else:
          left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
needs: Those lines were typed by hand. Let the program find the letters and count.
  print(good, 'of', len(left))
reject:
  print('L03')
  print('L06')
  print('11 of 22')
reply: Those lines were typed by hand. Let the program find the letters and count.
reject:
  import csv
  shown = {
      'the choir, 31 people, on 18 '
      'june. lunch, please.',
      'two of us on 2 july, lunch '
      'for both.'}
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  left = []
  for r in rows:
      letter = r['letter'].lower()
      if letter in shown:
          print(r['id'])
      else:
          left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', 24)
reply: Two letters are out, so they are no part of the test any more. Divide by those that are left.
reject:
  import csv
  shown = {
      'the choir, 31 people, on 18 '
      'june. lunch, please.',
      'two of us on 2 july, lunch '
      'for both.'}
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  left = []
  for r in rows:
      letter = r['letter'].lower()
      if letter in shown:
          print(r['id'])
      else:
          left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in rows)
  print(good, 'of', len(left))
reply: This still counts the good marks of the two letters that you took out.
expect:
  L03
  L06
  11 of 22
coach: 'of',\s*24 => Two letters are out, so they are no part of the test any more. Divide by those that are left.
coach: for\s+r\s+in\s+rows\s*\)\s*\n\s*print => This still counts the good marks of the two letters that you took out.
coach: \.(lower|casefold)\s*\n => `lower` does its work only with brackets behind it: `lower()`.
coach: ^(?![\s\S]*(lower|casefold)\() => Nothing was found, since the prompt has small letters only. Make the letter small first.
miss: Two ids, then one line such as `7 of 9`.
hint: Compare both in the same form: `r['letter'].lower()`.
```
