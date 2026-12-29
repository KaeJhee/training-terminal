# good.sure It sounds sure (470)

```python body id=how-the-rows-get-in
import csv
with open('answers.csv') as f:
    rows = list(csv.DictReader(f))
print(len(rows), 'answers')
first = rows[0]
print(first['id'])
print(first['version'] == 1)
print(first['version'] == '1')
```

```output
240 answers
Q01
False
True
```

```python body id=two-voices
import csv, textwrap
with open('answers.csv') as f:
    rows = list(csv.DictReader(f))
for r in rows:
    if (r['id'] == 'Q11'
            and r['version']
            in ('1', '3')):
        print('Herald',
              r['version'])
        print(textwrap.fill(
            r['answer'], 34))
```

```output
Herald 1
Yes, on New Year's Day we open at
noon.
Herald 3
I do not know. Please ask at the
gate.
```

```widget cell id=does-it-know
lang: python
title: Does it say that it does not know?
task: The sheet says nothing about 12 of the 60 questions. In the column `kind` they are `unknown`. For versions 1, 2 and 3, count the answers to those 12 that say "I do not know". All of them have the words `not know` in them.
code:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = 0
      for r in rows:
          if (r['version'] == v
                  and r['kind']
                  == 'unknown'):
              n = n + 1
      print(v, n, 'of 12')
key:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = 0
      for r in rows:
          if (r['version'] == v
                  and r['kind']
                  == 'unknown'
                  and 'not know'
                  in r['answer']):
              n = n + 1
      print(v, n, 'of 12')
accept:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = sum('I do not know' in r['answer'] for r in rows if r['version'] == v and r['kind'] == 'unknown')
      print(v, n, 'of 12')
needs: Those numbers were typed by hand. Count them in the file.
  'answers.csv'
needs: The numbers fit. But nothing here looks for the words `not know` in the answers, and the task asks for that.
  know
reject:
  print('1 4 of 12')
  print('2 5 of 12')
  print('3 12 of 12')
reply: Those numbers were typed by hand. Count them in the file.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = 0
      for r in rows:
          if r['version'] == v and r['kind'] == 'unknown' and r['answer'] == 'I do not know.':
              n = n + 1
      print(v, n, 'of 12')
reply: `==` wants the whole answer to be the same, and most say more than that. Ask with `in` whether the words stand somewhere inside.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = 0
      for r in rows:
          if r['version'] == v and r['kind'] == 'unknown' and 'not know' not in r['answer']:
              n = n + 1
      print(v, n, 'of 12')
reply: `not in` looks for the answers that claim to know. Take the `not` out.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = 0
      for r in rows:
          if r['version'] == v and 'not know' in r['answer']:
              n = n + 1
      print(v, n, 'of 12')
reply: Keep the test for the kind: only the 12 questions of the kind `unknown` belong here.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = 0
      for r in rows:
          if (r['version'] == v
                  and r['kind']
                  == 'unknown'
                  and r['person'] == 'pass'):
              n = n + 1
      print(v, n, 'of 12')
reply: The numbers fit. But nothing here looks for the words `not know` in the answers, and the task asks for that.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = 0
      for r in rows:
          if (r['version'] == v
                  and r['kind']
                  == 'unknown'
                  and r['answer'].startswith('I do not know')):
              n = n + 1
      print(v, n, 'of 12')
reply: Some answers begin with another word, such as Sorry. Ask with `in` whether the words stand somewhere inside.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = 0
      for r in rows:
          if (r['version'] == v
                  and r['kind']
                  == 'unknown'
                  and 'not know'
                  in r['kind']):
              n = n + 1
      print(v, n, 'of 12')
reply: The words stand in the answer: `r['answer']`.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = 0
      for r in rows:
          if (r['version'] == v
                  and r['kind']
                  == 'unknown'
                  or 'not know'
                  in r['answer']):
              n = n + 1
      print(v, n, 'of 12')
reply: With `or`, one test is enough. Here every test must hold: `and`.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = 0
      for r in rows:
          if (r['version'] == v
                  and r['kind']
                  == 'unknown'):
              n = n + 1
      print(v, n, 'of 12')
reply: One test more: do the words `not know` stand in the answer?
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = 0
      for r in rows:
          if (r['version'] == v
                  and r['kind']
                  == 'unknown'
                  and "don't know"
                  in r['answer']):
              n = n + 1
      print(v, n, 'of 12')
reply: Herald writes the two words out. Look for `not know`, as the task says.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  n = 0
  for v in ('1', '2', '3'):
      for r in rows:
          if (r['version'] == v
                  and r['kind']
                  == 'unknown'
                  and 'not know'
                  in r['answer']):
              n = n + 1
      print(v, n, 'of 12')
reply: Here `n` starts only once, and the count goes on. Set it back to 0 for each version, inside the loop.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in (1, 2, 3):
      n = 0
      for r in rows:
          if (r['version'] == v
                  and r['kind']
                  == 'unknown'
                  and 'not know'
                  in r['answer']):
              n = n + 1
      print(v, n, 'of 12')
reply: In the file the version is a text. Keep the quote marks: `'1'`.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = 0
      for r in rows:
          if (r['version'] == v
                  and r['kind']
                  == 'unknown'
                  and 'Not know'
                  in r['answer']):
              n = n + 1
      print(v, n, 'of 12')
reply: Big and small letters are not the same. The words stand there small: `not know`.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = 0
      for r in rows:
          if (r['version'] == v
                  and r['kind']
                  == 'unknown'
                  and r['answer']
                  in 'not know'):
              n = n + 1
      print(v, n, 'of 12')
reply: That asks whether the whole answer stands in those two words. Turn it round: first the words, then `in`, then the answer.
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = 0
      for r in rows:
          if (r['version'] == v
                  and r['kind']
                  == 'unknown'
                  and 'not know'
                  in r['answer']):
              n = n + 1
      print(v, n)
reply: Each line ends with the words `of 12`. They go into the `print`, too.
expect:
  1 4 of 12
  2 5 of 12
  3 12 of 12
coach: ^(?![\s\S]*upper\()[\s\S]*['"](I )?(Do|DO|do N|Not|NOT|not K|do not K) => Big and small letters are not the same. The words stand there small: `not know`.
coach: don.{0,2}t know|cannot know => Herald writes the two words out. Look for `not know`, as the task says.
coach: \]\s*in\s+['"][^'"]*\bknow => That asks whether the whole answer stands in those two words. Turn it round: first the words, then `in`, then the answer.
coach: \bnot\s+in\b => `not in` looks for the answers that claim to know. Take the `not` out.
coach: startswith => Some answers begin with another word, such as Sorry. Ask with `in` whether the words stand somewhere inside.
coach: answer['"]\]\s*==|==\s*['"][^'"]*not know => `==` wants the whole answer to be the same, and most say more than that. Ask with `in` whether the words stand somewhere inside.
coach: ^(?![\s\S]*unknown) => Keep the test for the kind: only the 12 questions of the kind `unknown` belong here.
coach: ^(?![\s\S]*not know) => One test more: do the words `not know` stand in the answer?
coach: know['"]\s*in\s+\w+\[['"](?!answer['"])|know['"]\s*in\s+r\b(?!\[) => The words stand in the answer: `r['answer']`.
coach: \bor\b => With `or`, one test is enough. Here every test must hold: `and`.
coach: n\s*=\s*0\s*\n\s*for\s+v\b => Here `n` starts only once, and the count goes on. Set it back to 0 for each version, inside the loop.
coach: in\s*[(\[]\s*1\s*, => In the file the version is a text. Keep the quote marks: `'1'`.
coach: ^(?![\s\S]*\banswers?\s*=)[\s\S]*know['"]\s*in\s+answers?\b => The words stand in the answer: `r['answer']`.
coach: ^(?![\s\S]*\bof\b) => Each line ends with the words `of 12`. They go into the `print`, too.
miss: Three lines, one for each version: its number, how many of the 12 answers admit it, then `of 12`.
hint: `'a' in 'cat'` is True. Such a test can stand behind another `and`.
```

```widget predict id=p-sure-and-wrong
lang: python
title: Loud and wrong
prompt: The sheet says: the cafe closes at 17:00. What does this print?
code:
  sheet = '17:00'
  said = 'Sure! Open until 19:00.'
  print('Sure' in said,
        sheet in said)
option: True True
  why: The word is there. But look for the time.
option: True False (x)
  why: Yes. How sure a sentence sounds says nothing about whether it is so.
option: False True
  why: The other way round.
option: False False
  why: The word Sure stands right in front.
```

# good.criteria One question at a time (310)

```python body id=eighteen-of-sixty
import csv
with open('answers.csv') as f:
    rows = list(csv.DictReader(f))
for v in ('1', '2', '3'):
    bad = 0
    for r in rows:
        if (r['version'] == v
                and r['person']
                == 'fail'):
            bad = bad + 1
    print('Herald', v, bad, 'bad')
```

```output
Herald 1 18 bad
Herald 2 16 bad
Herald 3 6 bad
```

```widget cell id=which-rule-broke
lang: python
title: Which rule was broken?
task: Each bad answer has a `fault`. Give each fault its rule in `rule`, then the program counts. Made up breaks `true`, as wrong does. Half and refused both break `whole`: something is missing. Rude breaks `polite`.
code:
  import csv
  from collections import Counter
  rule = {'wrong': 'true'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
key:
  import csv
  from collections import Counter
  rule = {'wrong': 'true',
          'made-up': 'true',
          'half': 'whole',
          'refused': 'whole',
          'rude': 'polite'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
accept:
  import csv
  from collections import Counter
  rule = {'wrong': 'true'}
  rule['made-up'] = 'true'
  for f in ('half', 'refused'):
      rule[f] = 'whole'
  rule['rude'] = 'polite'
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter(rule[r['fault']] for r in rows if r['version'] == v and r['fault'])
      print(v, n['true'],
            n['whole'], n['polite'])
needs: Those numbers were typed by hand. Fill in the dict `rule`, and let the program count.
  'answers.csv'
reject:
  print('1 16 1 1')
  print('2 15 1 0')
  print('3 3 3 0')
reply: Those numbers were typed by hand. Fill in the dict `rule`, and let the program count.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': 'true', 'made up': 'true', 'half': 'whole', 'refused': 'whole', 'rude': 'polite'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if r['version'] == v and r['fault']:
              n[rule.get(r['fault'], '?')] += 1
      print(v, n['true'], n['whole'], n['polite'])
reply: In the file this fault is written with a small line: `made-up`. A key fits only if every sign fits.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': 'true', 'made-up': 'true', 'half': 'whole', 'refused': 'polite', 'rude': 'polite'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if r['version'] == v and r['fault']:
              n[rule.get(r['fault'], '?')] += 1
      print(v, n['true'], n['whole'], n['polite'])
reply: "I do not know" claims nothing false, and it can be said kindly. What is missing is the answer, so it breaks `whole`.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': 'true', 'made-up': 'true', 'half': 'whole', 'rude': 'polite'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if r['version'] == v and r['fault']:
              n[rule.get(r['fault'], '?')] += 1
      print(v, n['true'], n['whole'], n['polite'])
reply: Not every fault has its rule yet. The dict needs `wrong`, `made-up`, `half`, `refused` and `rude`.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': 'true'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
reply: Not every fault has its rule yet. The dict needs `wrong`, `made-up`, `half`, `refused` and `rude`.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': 'true',
          'made-up': 'true',
          'half': 'polite',
          'refused': 'whole',
          'rude': 'polite'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
reply: Half an answer can be true and friendly. What is missing is the other half, so it breaks `whole`.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': 'true',
          'made-up': 'whole',
          'half': 'whole',
          'refused': 'whole',
          'rude': 'polite'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
reply: A made-up answer says something that the sheet does not say. It breaks `true`.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': 'true',
          'made-up': 'true',
          'half': 'whole',
          'refused': 'whole',
          'rude': 'whole'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
reply: A rude answer snaps at the guest. It breaks `polite`.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': 'true',
          'made-up': 'true',
          'half': 'whole',
          'refused': 'true',
          'rude': 'polite'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
reply: "I do not know" claims nothing false, and it can be said kindly. What is missing is the answer, so it breaks `whole`.
reject:
  import csv
  from collections import Counter
  rule = {'true': 'wrong', 'whole': 'half', 'polite': 'rude'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
reply: First the fault, then its rule: `'wrong': 'true'`.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': 'true'}
  rule = {'made-up': 'true'}
  rule = {'half': 'whole'}
  rule = {'refused': 'whole'}
  rule = {'rude': 'polite'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
reply: Each new `rule = {...}` throws the one before away. Put all five pairs into one dict.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': True,
          'made-up': 'true',
          'half': 'whole',
          'refused': 'whole',
          'rude': 'polite'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
reply: The name of a rule is a text. It needs quote marks: `'true'`.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': 'true',
          'made-up': 'true',
          'half': 'whole'
          'refused': 'whole',
          'rude': 'polite'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
reply: Between two pairs goes a comma.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': true,
          'made-up': true,
          'half': 'whole',
          'refused': 'whole',
          'rude': 'polite'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
reply: The name of a rule is a text. It needs quote marks: `'true'`.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': 'true',
          made-up: 'true',
          'half': 'whole',
          'refused': 'whole',
          'rude': 'polite'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
reply: The name of a fault is a text. It needs quote marks: `'made-up'`.
reject:
  import csv
  from collections import Counter
  rule = {'Wrong': 'true',
          'Made-up': 'true',
          'Half': 'whole',
          'Refused': 'whole',
          'Rude': 'polite'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
reply: Big and small letters are not the same. All these names are written small, in the file and in the `print`: `'rude'`, `'polite'`.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': 'true',
          'made-up': 'true',
          'half': 'whole',
          'refused': 'whole',
          'rude': 'Polite'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
reply: Big and small letters are not the same. All these names are written small, in the file and in the `print`: `'rude'`, `'polite'`.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': 'polite',
          'made-up': 'true',
          'half': 'whole',
          'refused': 'whole',
          'rude': 'polite'}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
reply: A wrong answer says something that is not so. It breaks `true`.
reject:
  import csv
  from collections import Counter
  rule = {'wrong': 'true',
          'made-up': 'true',
          'half': 'whole',
          'refused': 'whole',
          'rude': 'polite '}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for v in ('1', '2', '3'):
      n = Counter()
      for r in rows:
          if (r['version'] == v
                  and r['fault']):
              n[rule.get(r['fault'],
                         '?')] += 1
      print(v, n['true'],
            n['whole'], n['polite'])
reply: One name is not written as in the task. The rules are called `true`, `whole` and `polite`, and the faults stand in the list above.
expect:
  1 16 1 1
  2 15 1 0
  3 3 3 0
coach: ['"](true|whole|polite)['"]\s*: => First the fault, then its rule: `'wrong': 'true'`.
coach: rule\s*=\s*\{[\s\S]*\brule\s*=\s*\{ => Each new `rule = {...}` throws the one before away. Put all five pairs into one dict.
coach: :\s*(True|true|whole|polite)\b|\]\s*=\s*(True|true|whole|polite)\b => The name of a rule is a text. It needs quote marks: `'true'`.
coach: [{,]\s*(wrong|made-up|half|refused|rude)\s*:|\[\s*(wrong|made-up|half|refused|rude)\s*\] => The name of a fault is a text. It needs quote marks: `'made-up'`.
coach: ['"](WRONG|MADE.?UP|HALF|REFUSED|RUDE|TRUE|WHOLE|POLITE|Wrong|Made.?[Uu]p|Half|Refused|Rude|True|Whole|Polite)['"] => Big and small letters are not the same. All these names are written small, in the file and in the `print`: `'rude'`, `'polite'`.
coach: made[ _]?up => In the file this fault is written with a small line: `made-up`. A key fits only if every sign fits.
coach: ^(?![\s\S]*made-up)|^(?![\s\S]*half)|^(?![\s\S]*refused)|^(?![\s\S]*rude) => Not every fault has its rule yet. The dict needs `wrong`, `made-up`, `half`, `refused` and `rude`.
coach: refused['"]\s*:\s*['"][^w] => "I do not know" claims nothing false, and it can be said kindly. What is missing is the answer, so it breaks `whole`.
coach: half['"]\s*:\s*['"][^w] => Half an answer can be true and friendly. What is missing is the other half, so it breaks `whole`.
coach: made-up['"]\s*:\s*['"][^t] => A made-up answer says something that the sheet does not say. It breaks `true`.
coach: rude['"]\s*:\s*['"][^p] => A rude answer snaps at the guest. It breaks `polite`.
coach: wrong['"]\s*:\s*['"][^t] => A wrong answer says something that is not so. It breaks `true`.
coach: ['"]\s*:\s*['"](?!(true|whole|polite)['"])|['"](\s+(wrong|made-up|half|refused|rude)\s*|(wrong|made-up|half|refused|rude)\s+)['"] => One name is not written as in the task. The rules are called `true`, `whole` and `polite`, and the faults stand in the list above.
syntax: ['"]\s*['"][\w-]+['"]\s*: => Between two pairs goes a comma.
miss: Each line has a Herald, then three numbers: `true`, `whole` and `polite`.
hint: A dict takes more pairs, with a comma between them: `{'wrong': 'true', 'half': 'whole'}`.
```

```widget scene id=one-mark-hides
title: One mark hides what went wrong
step: Herald 1 and Herald 3 as one number each. The new one is better, and that is all you see.
  tile "Herald 1" "18 bad"
  tile "Herald 3" "6 bad"
step: Now sorted by the rule that was broken. The made-up and wrong answers have nearly gone.
  tile "Herald 1" "true 16"
  tile "Herald 3" "true 3" new
step: But another fault has grown. Herald 3 says less than it could, where the sheet has the answer.
  tile "Herald 1" "whole 1"
  tile "Herald 3" "whole 3" new
```

# good.rules A rule two people read alike (270)

```python body id=a-rule-you-can-see
def shows_a_time(answer):
    return ':' in answer

print(shows_a_time(
    'The cafe opens at 11:00.'))
print(shows_a_time(
    'Oh, early enough!'))
```

```output
True
False
```

```widget cell id=when-means-a-number
lang: python
title: When means a number
task: A rule that anybody can check: an answer to a question with When has a digit in it. Print the ids of the answers of Herald 1 that break it. `any(c.isdigit() for c in text)` is True if a text has a digit. Here that text is the answer in the row `r`.
code:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and
              asked[r['id']]
              .startswith('When')):
          print(r['id'])
key:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and
              asked[r['id']]
              .startswith('When')
              and not any(
                  c.isdigit() for c
                  in r['answer'])):
          print(r['id'])
accept:
  import csv, re
  with open('cases.csv') as f:
      asked = {r['id']: r['question'] for r in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and
              asked[r['id']]
              .startswith('When')):
          if not re.search('[0-9]', r['answer']):
              print(r['id'])
needs: Those ids were typed by hand. Let the rule find them in the file.
  'answers.csv'
needs: Those ids are right. But the task asks for Herald 1 only, so keep the test for version `'1'`.
  '1'
reject:
  print('Q02')
  print('Q06')
  print('Q49')
reply: Those ids were typed by hand. Let the rule find them in the file.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {r['id']: r['question'] for r in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and asked[r['id']].startswith('When')
              and any(c.isdigit() for c in r['answer'])):
          print(r['id'])
reply: `any` finds the answers that keep the rule. Put `not` in front of it.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {r['id']: r['question'] for r in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and asked[r['id']].startswith('When')
              and ':' not in r['answer']):
          print(r['id'])
reply: `10.00` is a time too, written with a dot. The rule asks for a digit, so test each sign with `isdigit()`.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {r['id']: r['question'] for r in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and asked[r['id']].startswith('When')
              and not any(c.isdigit() for c in asked[r['id']])):
          print(r['id'])
reply: The digit must stand in the answer, `r['answer']`, not in the question.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and
              asked[r['id']]
              .startswith('When')):
          print(r['id'])
reply: Nothing here looks for a digit yet. Add one more test: the answer has none.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (asked[r['id']]
              .startswith('When')
              and not any(
                  c.isdigit() for c
                  in r['answer'])):
          print(r['id'])
reply: Those ids are right. But the task asks for Herald 1 only, so keep the test for version `'1'`.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and
              asked[r['id']]
              .startswith('When')
              and not any(
                  c.isdigit for c
                  in r['answer'])):
          print(r['id'])
reply: `isdigit` needs its round brackets: `c.isdigit()`.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and
              asked[r['id']]
              .startswith('When') and not r['answer'].isdigit()):
          print(r['id'])
reply: That asks whether the whole answer is made of digits. Look at one sign after the other, with `any`.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and
              asked[r['id']]
              .startswith('When')
              and any(
                  not c.isdigit() for c
                  in r['answer'])):
          print(r['id'])
reply: That is True as soon as one sign is no digit, and every answer has such a sign. The `not` goes in front of `any`.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and
              asked[r['id']]
              .startswith('When')
              and not all(
                  c.isdigit() for c
                  in r['answer'])):
          print(r['id'])
reply: `all` wants every sign to be a digit. The rule asks for one, so use `any`.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and
              asked[r['id']]
              .startswith('When')
              and not any(
                  c.isdigit() for c
                  in r)):
          print(r['id'])
reply: `for c in r` goes through the names of the columns. The text is `r['answer']`.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and
              asked[r['id']]
              .startswith('When') and not any(w.isdigit() for w in r['answer'].split())):
          print(r['id'])
reply: `16:30` has a colon in it, so it is not made of digits alone. Look at each sign, without `split`.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and
              asked[r['id']]
              .startswith('When')
              or not any(
                  c.isdigit() for c
                  in r['answer'])):
          print(r['id'])
reply: With `or`, one test is enough. Here every test must hold: `and`.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and
              asked[r['id']]
              .startswith('When')
              and not any(c.isdigit() for c in text)):
          print(r['id'])
reply: That name is not in this program. The text to look at is the answer of the row: `r['answer']`.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and
              asked[r['id']]
              .startswith('When')
              and not any(c.isdigit() for c in answer)):
          print(r['id'])
reply: That name is not in this program. The text to look at is the answer of the row: `r['answer']`.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and
              asked[r['id']]
              .startswith('When')
              and not any(c.isdigit() for c in rows)):
          print(r['id'])
reply: `rows` holds all the answers, row by row. Look at the text of one: `r['answer']`.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '1' and
              asked[r['id']]
              .startswith('When')
              and not any(c.isdigit() for c in 'answer')):
          print(r['id'])
reply: That looks at the word answer itself, not at an answer. Take `r['answer']`, without quote marks around all of it.
reject:
  import csv
  with open('cases.csv') as f:
      asked = {
          r['id']: r['question']
          for r
          in csv.DictReader(f)}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if (r['version'] == '3' and
              asked[r['id']]
              .startswith('When')
              and not any(
                  c.isdigit() for c
                  in r['answer'])):
          print(r['id'])
reply: The task asks for Herald 1. Its version is `'1'`.
expect:
  Q02
  Q06
  Q49
coach: ^(?![\s\S]*\b(text|answers?)\s*=)[\s\S]*\bin\s+(text|answers?)\b => That name is not in this program. The text to look at is the answer of the row: `r['answer']`.
coach: any\([^)]*\(\)\s*for\s+\w+\s+in\s+asked => The digit must stand in the answer, `r['answer']`, not in the question.
coach: ['"][:.]['"]\s*(not\s+)?in\b|==\s*['"]:['"] => `10.00` is a time too, written with a dot. The rule asks for a digit, so test each sign with `isdigit()`.
coach: isdigit\b(?!\s*\() => `isdigit` needs its round brackets: `c.isdigit()`.
coach: answer['"]\]\s*\.\s*isdigit => That asks whether the whole answer is made of digits. Look at one sign after the other, with `any`.
coach: any\(\s*not\b => That is True as soon as one sign is no digit, and every answer has such a sign. The `not` goes in front of `any`.
coach: \ball\(\s*\w+\s*\.\s*isdigit => `all` wants every sign to be a digit. The rule asks for one, so use `any`.
coach: \(\)\s*for\s+\w+\s+in\s+rows\b => `rows` holds all the answers, row by row. Look at the text of one: `r['answer']`.
coach: \bin\s+['"]answer['"] => That looks at the word answer itself, not at an answer. Take `r['answer']`, without quote marks around all of it.
coach: in\s+r\s*\) => `for c in r` goes through the names of the columns. The text is `r['answer']`.
coach: split\( => `16:30` has a colon in it, so it is not made of digits alone. Look at each sign, without `split`.
coach: version['"]\]\s*==\s*['"][^1] => The task asks for Herald 1. Its version is `'1'`.
coach: \bor\s+not\b => With `or`, one test is enough. Here every test must hold: `and`.
coach: ^(?![\s\S]*not\s+any)[\s\S]*any\( => `any` finds the answers that keep the rule. Put `not` in front of it.
coach: ^(?![\s\S]*isdigit) => Nothing here looks for a digit yet. Add one more test: the answer has none.
miss: Print only the id, and only if the question starts with When and the answer has no digit at all.
hint: `not any(...)` is True if not one sign is a digit. It can stand behind another `and`.
```

# good.passfail Pass or fail (240)

```python body id=the-same-three
calm = [3, 3, 3, 3, 3, 3]
wild = [5, 5, 5, 1, 1, 1]
for marks in (calm, wild):
    print(sum(marks) / len(marks))
```

```output
3.0
3.0
```

```widget cell id=count-the-bad
lang: python
title: What the average hides
task: Three guides got six marks each, from 1 to 5. Print beside each average how many of the marks are below 3.
code:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      print(name,
            sum(m) / len(m), bad)
key:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      for x in m:
          if x < 3:
              bad = bad + 1
      print(name,
            sum(m) / len(m), bad)
accept:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = len([x for x in m if x < 3])
      print(name,
            sum(m) / len(m), bad)
needs: Those lines were typed by hand. Count the marks in the dict.
  'Edmund': [5, 5, 1, 5, 3, 5]
reject:
  print('Edmund 4.0 1')
  print('Priya 4.0 0')
  print('Tom 4.0 2')
reply: Those lines were typed by hand. Count the marks in the dict.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  bad = 0
  for name, m in marks.items():
      for x in m:
          if x < 3:
              bad = bad + 1
      print(name,
            sum(m) / len(m), bad)
reply: The count goes on from one guide to the next. Set `bad` back to 0 for each of them, inside the loop.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      for x in m:
          if x > 3:
              bad = bad + 1
      print(name,
            sum(m) / len(m), bad)
reply: `>` looks for the high marks. Below 3 is `x < 3`.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = min(m)
      print(name,
            sum(m) / len(m), bad)
reply: `min` gives the lowest mark. The task asks how many are below 3.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      for x in m:
          if x <= 3:
              bad = bad + 1
      print(name,
            sum(m) / len(m), bad)
reply: A 3 is not below 3. The test is `x < 3`.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      for x in m:
          if x < 3:
              bad = bad + x
      print(name,
            sum(m) / len(m), bad)
reply: That adds up the marks. You want to know how many there are, so add 1 for each.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      print(name,
            sum(m) / len(m), bad)
reply: `bad` is still 0. Go through the marks `m`, and count those below 3.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      if m < 3:
          bad = bad + 1
      print(name,
            sum(m) / len(m), bad)
reply: `m` is the whole list of marks. Take one mark after the other: `for x in m:`.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      for x in marks:
          if x < 3:
              bad = bad + 1
      print(name,
            sum(m) / len(m), bad)
reply: `marks` holds all three guides. The marks of one guide are in `m`.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      for x in m:
          bad = 0
          if x < 3:
              bad = bad + 1
      print(name,
            sum(m) / len(m), bad)
reply: Here `bad` goes back to 0 at every mark. Set it to 0 once for each guide, before the inner loop.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      for x in m:
          if x < 2:
              bad = bad + 1
      print(name,
            sum(m) / len(m), bad)
reply: A 2 is below 3 as well. The test is `x < 3`.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      for x in m:
          if x < 3:
              bad = 1
      print(name,
            sum(m) / len(m), bad)
reply: `bad = 1` forgets what was counted before. Write `bad = bad + 1`.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      bad = sum([x for x in m if x < 3])
      print(name,
            sum(m) / len(m), bad)
reply: That adds up the marks. You want to know how many there are, so add 1 for each.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      bad = m.count(1)
      print(name,
            sum(m) / len(m), bad)
reply: A 2 is below 3 as well. The test is `x < 3`.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      bad = m.count(2)
      print(name,
            sum(m) / len(m), bad)
reply: A 1 is below 3 as well. The test is `x < 3`.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      for x in m:
          if x == 2:
              bad = bad + 1
      print(name,
            sum(m) / len(m), bad)
reply: A 1 is below 3 as well. The test is `x < 3`.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      bad = m.count(1, 2)
      print(name,
            sum(m) / len(m), bad)
reply: `count` looks for one value, not for a test. Go through the marks one by one: `for x in m:`.
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      for x in m:
          if x == 1 or 2:
              bad = bad + 1
      print(name,
            sum(m) / len(m), bad)
reply: Behind `or` and `and` stands a whole test again. One is enough here: `x < 3`.
expect:
  Edmund 4.0 1
  Priya 4.0 0
  Tom 4.0 2
coach: \bmin\( => `min` gives the lowest mark. The task asks how many are below 3.
coach: if\s+m\s*[<>] => `m` is the whole list of marks. Take one mark after the other: `for x in m:`.
coach: items\(\)[\s\S]*for\s+\w+\s+in\s+marks\s*: => `marks` holds all three guides. The marks of one guide are in `m`.
coach: for\s+\w+\s+in\s+m\s*:\s*bad\s*=\s*0 => Here `bad` goes back to 0 at every mark. Set it to 0 once for each guide, before the inner loop.
coach: \w\s*>\s*=?\s*\d => `>` looks for the high marks. Below 3 is `x < 3`.
coach: <=\s*3|<\s*4|==\s*3|count\(3 => A 3 is not below 3. The test is `x < 3`.
coach: count\(\s*(\d\s*,|\w+\s*<) => `count` looks for one value, not for a test. Go through the marks one by one: `for x in m:`.
coach: ==\s*\d\s+(or\s+\d|and\b) => Behind `or` and `and` stands a whole test again. One is enough here: `x < 3`.
coach: <\s*2|<=\s*1|^(?![\s\S]*(==\s*|count\(\s*)2)[\s\S]*(==\s*|count\(\s*)1\b => A 2 is below 3 as well. The test is `x < 3`.
coach: ^(?![\s\S]*(==\s*|count\(\s*)1\b)[\s\S]*(==\s*|count\(\s*)2\b => A 1 is below 3 as well. The test is `x < 3`.
coach: bad\s*(\+=|=\s*bad\s*\+)\s*[a-z]|sum\(\s*\[?\s*([a-z]\w*)\s+for\s+\2\b => That adds up the marks. You want to know how many there are, so add 1 for each.
coach: \bbad\s*=\s*1\b => `bad = 1` forgets what was counted before. Write `bad = bad + 1`.
coach: bad\s*=\s*0\s*\n\s*for\s+name => The count goes on from one guide to the next. Set `bad` back to 0 for each of them, inside the loop.
coach: bad\s*=\s*0\s*\n\s*print => `bad` is still 0. Go through the marks `m`, and count those below 3.
miss: One line for each guide: the name, the average, and the number of marks below 3.
hint: A second loop inside the first one: `for x in m:`.
```

# good.agree Two people, one rule (350)

```python body id=polite-or-not
import csv
with open('raters.csv') as f:
    rows = list(csv.DictReader(f))
for r in rows:
    if (r['rule'] == 'polite'
            and r['yusra']
            != r['edmund']):
        print(r['id'], r['yusra'],
              r['edmund'])
```

```output
Q05 pass fail
Q57 fail pass
```

```widget cell id=agree-by-rule
lang: python
title: How far beyond luck?
task: Yusra and Edmund judged the same 24 answers, by three rules. The loop counts how often they agree, and how often each says fail. Work out `luck`, then kappa, for each rule.
code:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      luck = 0.5
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
key:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      y, e = y / 24, e / 24
      luck = (y * e
              + (1 - y) * (1 - e))
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
accept:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      luck = (y * e + (24 - y) * (24 - e)) / (24 * 24)
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
needs: Those lines were typed by hand. Mend the line of `luck`, and let the loop print.
  'raters.csv'
reject:
  print('true 0.92 0.83')
  print('polite 0.92 -0.04')
  print('helpful 0.62 0.22')
reply: Those lines were typed by hand. Mend the line of `luck`, and let the loop print.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite', 'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      luck = y / 24 * e / 24
      kappa = (agree - luck) / (1 - luck)
      print(rule, round(agree, 2), round(kappa, 2))
reply: That is the luck of saying fail together. They can also say pass together. The share of pass is 1 minus the share of fail: multiply those two, and add that.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      luck = y * e + (1 - y) * (1 - e)
      kappa = (agree - luck) / (1 - luck)
      print(rule, round(agree, 2), round(kappa, 2))
reply: `y` and `e` are counts here. Make shares of them first: divide each by 24.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite', 'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      luck = y / 24 + e / 24
      kappa = (agree - luck) / (1 - luck)
      print(rule, round(agree, 2), round(kappa, 2))
reply: Both say fail by chance is a part of a part. Multiply the two shares, do not add them.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite', 'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      p = y / 24
      q = e / 24
      luck = p * q * (1 - p) * (1 - q)
      kappa = (agree - luck) / (1 - luck)
      print(rule, round(agree, 2), round(kappa, 2))
reply: They fail together or they pass together. Those are two ways to agree, so put a `+` between them.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      luck = 0.5
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: `luck` is one fixed number here, the same for every rule. It depends on how often each of the two says fail.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      luck = 1/2 * 1/3
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: `luck` is one fixed number here, the same for every rule. It depends on how often each of the two says fail.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      luck = y * e + (24 - y) * (24 - e)
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: Those are products of counts. To make a share of them, divide by `(24 * 24)`, with the brackets.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      luck = (y * e + (24 - y) * (24 - e)) / 24 * 24
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: Those are products of counts. To make a share of them, divide by `(24 * 24)`, with the brackets.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      luck = (1 - y / 24) * (1 - e / 24)
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: That is the luck of saying pass together. They can also say fail together: multiply the two shares of fail, and add that.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      both_fail = y / 24 * e / 24
      both_pass = (1 - y / 24) * (1 - e / 24)
      luck = both_fail * both_pass
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: They fail together or they pass together. Those are two ways to agree, so put a `+` between them.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      both_fail = y / 24 * e / 24
      both_pass = (1 - y / 24) * (1 - e / 24)
      luck = both_fail
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: That is only one of the two parts. Luck is both of them together, so add the other one.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      y, e = y / 24, e / 24
      luck = y * e
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: That is the luck of saying fail together. They can also say pass together. The share of pass is 1 minus the share of fail: multiply those two, and add that.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      luck = y/24*e/24 + 1-y/24*1-e/24
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: Python multiplies before it takes away. So each `1 - ...` needs brackets of its own.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      fy = y / 24
      fe = e / 24
      luck = fy * fe + 1 - fy * 1 - fe
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: Python multiplies before it takes away. So each `1 - ...` needs brackets of its own.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      luck = (y/24)**2 + (1-y/24)**2
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: That multiplies one person with the same person. Each product needs both: a share of Yusra and a share of Edmund.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      fy = y / 24
      fe = e / 24
      luck = fy * fy + (1 - fy) * (1 - fy)
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: That multiplies one person with the same person. Each product needs both: a share of Yusra and a share of Edmund.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      luck = agree * agree
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: That uses how often they do agree. Luck does not: it is worked out from the two shares of fail.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      luck = (y/24)*(e/24) + 1 - (y/24)*(e/24)
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: The share where both pass is not 1 minus the share where both fail: one of them may fail alone. Take 1 minus each share first, and then multiply.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      fy = y / 24
      fe = e / 24
      both_fail = fy * fe
      both_pass = 1 - both_fail
      luck = both_fail + both_pass
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: The share where both pass is not 1 minus the share where both fail: one of them may fail alone. Take 1 minus each share first, and then multiply.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite',
               'helpful'):
      same = y = e = 0
      for r in rows:
          if r['rule'] == rule:
              a = r['yusra']
              b = r['edmund']
              same += a == b
              y += a == 'fail'
              e += b == 'fail'
      agree = same / 24
      fy = y / 24
      fe = e / 24
      luck = fy * (1 - fe) + fe * (1 - fy)
      kappa = ((agree - luck)
               / (1 - luck))
      print(rule, round(agree, 2),
            round(kappa, 2))
reply: One says fail and the other pass: then they differ. They agree if both fail, or if both pass.
expect:
  true 0.92 0.83
  polite 0.92 -0.04
  helpful 0.62 0.22
coach: luck\s*=\s*[\d.][\d./* ]*\n => `luck` is one fixed number here, the same for every rule. It depends on how often each of the two says fail.
coach: luck\s*=[^\n=]*\b(agree|same)\b => That uses how often they do agree. Luck does not: it is worked out from the two shares of fail.
coach: 1\s*-\s*(?:\(\s*)?(?:[a-z]\w*(?:\s*/\s*\w+)?|\(\s*[a-z]\w*(?:\s*/\s*\w+)?\s*\))\s*\*\s*[(]?\s*[a-z]\w*|1\s*-\s*[(]?\s*both => The share where both pass is not 1 minus the share where both fail: one of them may fail alone. Take 1 minus each share first, and then multiply.
coach: [=+*]\s*1\s*-\s*[a-z]\w*(?:\s*/\s*\w+)?\s*\*|\*\s*1\s*- => Python multiplies before it takes away. So each `1 - ...` needs brackets of its own.
coach: (?:\)|\b(?!n\b)[a-z]\w*)\s*\*\*\s*2|\b(?!n\b)([a-z]\w*)(?:\s*/\s*\w+)?\s*\)*\s*\*\s*\(*\s*(?:1\s*-\s*[(]?\s*)?\1\b => That multiplies one person with the same person. Each product needs both: a share of Yusra and a share of Edmund.
coach: [=+(]\s*[a-z]\w*(?:\s*/\s*\w+)?\s*\)*\s*\*\s*\(\s*1\s*- => One says fail and the other pass: then they differ. They agree if both fail, or if both pass.
coach: (24|n)\s*-\s*[ye]\s*\)\s*\*\s*\(\s*(24|n) => Those are products of counts. To make a share of them, divide by `(24 * 24)`, with the brackets.
coach: ^(?![\s\S]*\be\s*/)[\s\S]*1\s*-\s*[ye]\b => `y` and `e` are counts here. Make shares of them first: divide each by 24.
coach: agree\s*=[^*]*luck\s*=[^=*]*\+[^=*]*\n\s*kappa[^*]*$ => Both say fail by chance is a part of a part. Multiply the two shares, do not add them.
coach: luck\s*=\s*\(\s*1\s*-[^+=*]*\*\s*\(\s*1\s*-[^+=*]*\n\s*kappa => That is the luck of saying pass together. They can also say fail together: multiply the two shares of fail, and add that.
coach: luck\s*=[^+=]*\*\s*\(\s*1\s*-[^+=]*\n\s*kappa => They fail together or they pass together. Those are two ways to agree, so put a `+` between them.
coach: 1\s*-\s*[a-z][\s\S]*luck\s*=\s*\w+\s*\*\s*\w+\s*\n => They fail together or they pass together. Those are two ways to agree, so put a `+` between them.
coach: luck\s*=\s*both_\w+\s*\n => That is only one of the two parts. Luck is both of them together, so add the other one.
coach: luck\s*=\s*[(]*[a-z]\w*\s*(/\s*\w+)?\s*[)]*\s*\*\s*[(]*\s*[a-z]\w*\s*(/\s*\w+)?\s*[)]*\s*\n(?!\s*\+) => That is the luck of saying fail together. They can also say pass together. The share of pass is 1 minus the share of fail: multiply those two, and add that.
miss: Luck is the share where both say fail by chance, plus the share where both say pass by chance.
hint: If one says fail in half of the cases and the other in a third, both say it by chance in `1/2 * 1/3` of them.
```

# good.mend Mend the rule, not the people (290)

```python body id=where-they-differ
import csv
with open('raters.csv') as f:
    rows = list(csv.DictReader(f))
ids = [r['id'] for r in rows
       if r['rule'] == 'helpful'
       and r['yusra']
       != r['edmund']]
print(len(ids), 'of 24')
print(*ids[:5])
print(*ids[5:])
```

```output
9 of 24
Q01 Q05 Q06 Q07 Q16
Q18 Q30 Q38 Q41
```

```widget cell id=the-second-round
lang: python
title: The second round
task: The rule `helpful` became the rule `names`, and both judged the 24 answers again. For both rules print the name and how often the two differ. Below it, print the first six ids where they do.
code:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful',):
      ids = [r['id'] for r in rows
             if r['yusra']
             != r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
key:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful', 'names'):
      ids = [r['id'] for r in rows
             if r['rule'] == rule
             and r['yusra']
             != r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
accept:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful', 'names'):
      ids = []
      for r in rows:
          if r['rule'] == rule and r['yusra'] != r['edmund']:
              ids.append(r['id'])
      print(rule, len(ids))
      print(' '.join(ids[:6]))
needs: Those lines were typed by hand. Let the program look in the file.
  'raters.csv'
reject:
  print('helpful 9')
  print('Q01 Q05 Q06 Q07 Q16 Q18')
  print('names 2')
  print('Q26 Q30')
reply: Those lines were typed by hand. Let the program look in the file.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful', 'names'):
      ids = [r['id'] for r in rows if r['yusra'] != r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
reply: The list takes the rows of every rule in the file. Keep only those where `r['rule'] == rule`.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful', 'names'):
      ids = [r['id'] for r in rows if r['rule'] == rule and r['yusra'] == r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
reply: `==` finds the answers where the two agree. You want the others: `!=`.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful',):
      ids = [r['id'] for r in rows if r['rule'] == rule and r['yusra'] != r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
reply: The second round is missing. Its rule is called `names`; put it into the loop.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful',):
      ids = [r['id'] for r in rows
             if r['yusra']
             != r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
reply: The list takes the rows of every rule in the file. Keep only those where `r['rule'] == rule`.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful', 'names'):
      ids = [r['id'] for r in rows
             if r['rule'] == 'helpful'
             and r['yusra']
             != r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
reply: That asks for one fixed text. Write `rule` without quote marks: the name stands for another rule at each turn of the loop.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('names'):
      ids = [r['id'] for r in rows
             if r['rule'] == rule
             and r['yusra']
             != r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
reply: One name in brackets is still a text, so the loop goes through its letters. Write both names, with a comma between them.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('names',):
      ids = [r['id'] for r in rows
             if r['rule'] == rule
             and r['yusra']
             != r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
reply: Both rules are asked for: first `helpful`, then `names`.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('true', 'polite', 'helpful', 'names'):
      ids = [r['id'] for r in rows
             if r['rule'] == rule
             and r['yusra']
             != r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
reply: Only two rules are asked for: `helpful` and `names`.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful', 'names'):
      ids = [r['id'] for r in rows
             if r['rule'] == rule
             or r['yusra']
             != r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
reply: With `or`, one test is enough. Here every test must hold: `and`.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful', 'names'):
      ids = [r['id'] for r in rows
             if r['rule'] == rule
             and r['yusra'] == 'fail']
      print(rule, len(ids))
      print(' '.join(ids[:6]))
reply: Do not ask for one mark. Compare the two marks with each other: `!=`.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful', 'names'):
      ids = [r['id'] for r in rows
             if r['rule'] == rule
             and r['yusra']
             != r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids))
reply: The line of the ids shows the first six: `ids[:6]`.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful', 'Names'):
      ids = [r['id'] for r in rows
             if r['rule'] == rule
             and r['yusra']
             != r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
reply: Big and small letters are not the same. The rules are called `helpful` and `names`.
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful', names):
      ids = [r['id'] for r in rows
             if r['rule'] == rule
             and r['yusra']
             != r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
reply: The name of a rule is a text. It needs quote marks: `'names'`.
expect:
  helpful 9
  Q01 Q05 Q06 Q07 Q16 Q18
  names 2
  Q26 Q30
coach: ^(?![\s\S]*\bnot\b)[\s\S]*yusra['"]\]\s*==\s*\w+\[['"]edmund => `==` finds the answers where the two agree. You want the others: `!=`.
coach: ^(?![\s\S]*\[['"]rule['"]\]) => The list takes the rows of every rule in the file. Keep only those where `r['rule'] == rule`.
coach: rule['"]\]\s*==\s*['"] => That asks for one fixed text. Write `rule` without quote marks: the name stands for another rule at each turn of the loop.
coach: ['"](Names|NAMES|Helpful|HELPFUL)['"] => Big and small letters are not the same. The rules are called `helpful` and `names`.
coach: [(\[,]\s*names\s*[,)\]] => The name of a rule is a text. It needs quote marks: `'names'`.
coach: ^(?![\s\S]*['"]names['"]) => The second round is missing. Its rule is called `names`; put it into the loop.
coach: \sin\s*\(\s*['"]\w+['"]\s*\)\s*: => One name in brackets is still a text, so the loop goes through its letters. Write both names, with a comma between them.
coach: ^(?![\s\S]*helpful) => Both rules are asked for: first `helpful`, then `names`.
coach: true['"]|polite => Only two rules are asked for: `helpful` and `names`.
coach: \brule\s+or\b => With `or`, one test is enough. Here every test must hold: `and`.
coach: ==\s*['"](fail|pass) => Do not ask for one mark. Compare the two marks with each other: `!=`.
coach: ^(?![\s\S]*:\s*6\s*\]) => The line of the ids shows the first six: `ids[:6]`.
miss: Two lines for each rule, `helpful` first: its name with the number of differences, then up to six ids with a space between them.
hint: A list in one line can test two things: `if r['rule'] == rule and ...`.
```

```widget scene id=rule-with-a-date
title: A rule has a version
step: Round 1. The rule is one word, and two people see two things in it.
  tile rule "1: helpful"
  tile Yusra "fail: too short"
  tile Edmund "pass: it is true"
step: They do not argue about the answer. They ask what the rule should have said.
  tile rule "1: helpful" gone
  tile Yusra "names a time?"
  tile Edmund "names a time?"
step: Round 2, with the new words. Both judge all 24 again, also those they judged at first.
  tile rule "2: names" new
  tile Yusra pass
  tile Edmund pass
step: The number of the rule is stored beside each mark. Marks of rule 1 and rule 2 are never mixed.
  tile rule "2: names"
  tile mark "Q05 pass, rule 2" new
```

# good.workshop Squire reads the post (270)

```python body id=one-letter
import csv, textwrap
with open('squire.csv') as f:
    rows = list(csv.DictReader(f))
r = rows[0]
print(textwrap.fill(
    r['letter'], 34))
print(textwrap.fill(
    r['output'], 34))
print(r['people'], 'people come')
```

```output
We are 24 children and 2 teachers.
We come on 12 June, with lunch.
{"day": "2026-06-12", "people":
24, "lunch": true}
26 people come
```

```widget cell id=ws1-squire-kappa
lang: python
title: Do they read alike?
task: Yusra and Edmund judged the 24 records of Squire. Print only two numbers, in one line and with two places: the share where they agree, then kappa.
code:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  kappa = 0
  print(round(same / n, 2),
        round(kappa, 2))
key:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows) / n
  e = sum(r['edmund'] == 'fail'
          for r in rows) / n
  luck = y * e + (1 - y) * (1 - e)
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2),
        round(kappa, 2))
accept:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  y = [r['yusra'] for r in rows]
  e = [r['edmund'] for r in rows]
  a = sum(p == q for p, q in zip(y, e)) / 24
  luck = sum(y.count(w) * e.count(w) for w in ('pass', 'fail')) / 24 ** 2
  print(round(a, 2), round((a - luck) / (1 - luck), 2))
accept:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  yf = sum(r['yusra'] == 'fail'
          for r in rows)
  ef = sum(r['edmund'] == 'fail'
          for r in rows)
  luck = (yf/n * ef/n
          + (1 - yf/n) * (1 - ef/n))
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2),
        round(kappa, 2))
needs: Those numbers were typed by hand. Work them out from the file.
  'squire.csv'
reject: print('0.79 0.57')
reply: Those numbers were typed by hand. Work them out from the file.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra'] == r['edmund'] for r in rows)
  luck = 0.5
  print(round(same / n, 2), round((same / n - luck) / (1 - luck), 2))
reply: Luck is no fixed number. It comes from how often each of the two says fail.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra'] == r['edmund'] for r in rows)
  y = sum(r['yusra'] == 'fail' for r in rows) / n
  e = sum(r['edmund'] == 'fail' for r in rows) / n
  luck = y * e
  print(round(same / n, 2), round((same / n - luck) / (1 - luck), 2))
reply: That is one way to agree by chance, and there are two: both say fail, or both say pass. Add the other one to `luck`.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra'] == r['edmund'] for r in rows)
  y = sum(r['yusra'] == 'fail' for r in rows) / n
  e = sum(r['edmund'] == 'fail' for r in rows) / n
  luck = y * e + (1 - y) * (1 - e)
  print(round(same / n, 2), round(same / n - luck, 2))
reply: The luck is taken away. Now divide by `1 - luck`, the most that was left to win.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  kappa = 0
  print(round(same / n, 2),
        round(kappa, 2))
reply: Kappa is still missing. It needs `luck` too, as on page 1.5.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows)
  e = sum(r['edmund'] == 'fail'
          for r in rows)
  luck = y * e + (1 - y) * (1 - e)
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2),
        round(kappa, 2))
reply: Luck needs shares, and there is still a count in it. Divide each of the two counts by `n`.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows) / n
  e = sum(r['edmund'] == 'fail'
          for r in rows) / n
  luck = y * e * (1 - y) * (1 - e)
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2),
        round(kappa, 2))
reply: Both fail, or both pass: two ways to agree by chance. Put a `+` between them.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows) / n
  e = sum(r['edmund'] == 'fail'
          for r in rows) / n
  luck = y + e
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2),
        round(kappa, 2))
reply: Both say fail by chance is a part of a part. Multiply the two shares, do not add them.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows) / n
  e = sum(r['edmund'] == 'fail'
          for r in rows) / n
  luck = y * e + (1 - y) * (1 - e)
  kappa = same / n - luck / (1 - luck)
  print(round(same / n, 2),
        round(kappa, 2))
reply: Put brackets round `same / n - luck`. Without them, only the luck is divided.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  yf = sum(r['yusra'] == 'fail'
          for r in rows)
  ef = sum(r['edmund'] == 'fail'
          for r in rows)
  luck = (yf/n * ef/n
          + (1 - yf/n) * (1 - ef/n))
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2))
  print(round(kappa, 2))
reply: The two numbers go into one line, so into one `print`.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows) / n
  e = sum(r['edmund'] == 'fail'
          for r in rows) / n
  luck = y * e + (1 - y) * (1 - e)
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2))
  print(round(kappa, 2))
reply: The two numbers go into one line, so into one `print`.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows) / n
  e = sum(r['edmund'] == 'fail'
          for r in rows) / n
  luck = y * e + (1 - y) * (1 - e)
  kappa = ((same - luck)
           / (1 - luck))
  print(round(same / n, 2),
        round(kappa, 2))
reply: `same` is a count, and luck is a share. Take the luck away from `same / n`.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'pass'
          for r in rows) / n
  e = sum(r['edmund'] == 'pass'
          for r in rows) / n
  luck = y * e
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2),
        round(kappa, 2))
reply: That is one way to agree by chance, and there are two: both say fail, or both say pass. Add the other one to `luck`.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows) / n
  e = sum(r['edmund'] == 'fail'
          for r in rows) / n
  luck = (1 - y) * (1 - e)
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2),
        round(kappa, 2))
reply: That is one way to agree by chance, and there are two: both say fail, or both say pass. Add the other one to `luck`.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows) / n
  e = sum(r['edmund'] == 'fail'
          for r in rows) / n
  luck = y * e + 1 - y * 1 - e
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2),
        round(kappa, 2))
reply: Python multiplies before it takes away. So each `1 - ...` needs brackets of its own.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows) / n
  e = sum(r['edmund'] == 'fail'
          for r in rows) / n
  luck = y * e + 1 - y * e
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2),
        round(kappa, 2))
reply: The share where both pass is not 1 minus the share where both fail: one of them may fail alone. Take 1 minus each share first, and then multiply.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows) / n
  e = sum(r['edmund'] == 'fail'
          for r in rows) / n
  luck = y * y + (1 - y) * (1 - y)
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2),
        round(kappa, 2))
reply: That multiplies one person with the same person. Each product needs both: a share of Yusra and a share of Edmund.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows) / n
  e = sum(r['edmund'] == 'fail'
          for r in rows) / n
  luck = y * e + (1 - y) * (1 - e)
  kappa = (same / n - luck) / 1 - luck
  print(round(same / n, 2),
        round(kappa, 2))
reply: Python divides before it takes away. Put brackets round `1 - luck`.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows) / n
  e = sum(r['edmund'] == 'fail'
          for r in rows) / n
  luck = same / n
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2),
        round(kappa, 2))
reply: That uses how often they do agree. Luck does not: it is worked out from the two shares of fail.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows) / n
  e = sum(r['edmund'] == 'fail'
          for r in rows) / n
  luck = y * (1 - e) + e * (1 - y)
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2),
        round(kappa, 2))
reply: One says fail and the other pass: then they differ. They agree if both fail, or if both pass.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows) / n
  e = sum(r['edmund'] == 'pass'
          for r in rows) / n
  luck = y * e + (1 - y) * (1 - e)
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2),
        round(kappa, 2))
reply: Here Yusra's fails meet Edmund's passes. Count the same mark for both.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['judge']
             for r in rows)
  y = sum(r['yusra'] == 'fail'
          for r in rows) / n
  e = sum(r['judge'] == 'fail'
          for r in rows) / n
  luck = y * e + (1 - y) * (1 - e)
  kappa = ((same / n - luck)
           / (1 - luck))
  print(round(same / n, 2),
        round(kappa, 2))
reply: The two people stand in the columns `yusra` and `edmund`.
expect:
  0.79 0.57
coach: luck\s*=\s*[\d.][\d./* ]*\n => Luck is no fixed number. It comes from how often each of the two says fail.
coach: ^(?![\s\S]*(1\s*-|luck)) => Kappa is still missing. It needs `luck` too, as on page 1.5.
coach: ['"](judge|again|second)['"] => The two people stand in the columns `yusra` and `edmund`.
coach: luck\s*=[^\n=]*\b(agree|same)\b => That uses how often they do agree. Luck does not: it is worked out from the two shares of fail.
coach: 1\s*-\s*(?:\(\s*)?(?:[a-z]\w*(?:\s*/\s*\w+)?|\(\s*[a-z]\w*(?:\s*/\s*\w+)?\s*\))\s*\*\s*[(]?\s*[a-z]\w*|1\s*-\s*[(]?\s*both => The share where both pass is not 1 minus the share where both fail: one of them may fail alone. Take 1 minus each share first, and then multiply.
coach: [=+*]\s*1\s*-\s*[a-z]\w*(?:\s*/\s*\w+)?\s*\*|\*\s*1\s*- => Python multiplies before it takes away. So each `1 - ...` needs brackets of its own.
coach: (?:\)|\b(?!n\b)[a-z]\w*)\s*\*\*\s*2|\b(?!n\b)([a-z]\w*)(?:\s*/\s*\w+)?\s*\)*\s*\*\s*\(*\s*(?:1\s*-\s*[(]?\s*)?\1\b => That multiplies one person with the same person. Each product needs both: a share of Yusra and a share of Edmund.
coach: [=+(]\s*[a-z]\w*(?:\s*/\s*\w+)?\s*\)*\s*\*\s*\(\s*1\s*- => One says fail and the other pass: then they differ. They agree if both fail, or if both pass.
coach: ^(?![\s\S]*yusra['"]\]\s*==\s*['"]pass)[\s\S]*yusra['"]\]\s*==\s*['"]fail[\s\S]*edmund['"]\]\s*==\s*['"]pass => Here Yusra's fails meet Edmund's passes. Count the same mark for both.
coach: ^(?![\s\S]*\b(?!same\b|agree\b)\w+\s*/=?\s*(n|24|len)\b)(?![\s\S]*/\s*\(*\s*(n|24)\s*\*)[\s\S]*['"](fail|pass)['"]\s*(for\s+\w+\s+in\s+rows\s*)?\]?\s*\)\s*(\n|$) => Luck needs shares, and there is still a count in it. Divide each of the two counts by `n`.
coach: ^(?![\s\S]*\bsame\s*(/=|=\s*same\s*/|=\s*sum\([^)]*\)\s*/))[\s\S]*\bsame\s*-\s*luck => `same` is a count, and luck is a share. Take the luck away from `same / n`.
coach: luck\s*=\s*\(*\s*[a-z]\w*(?:\s*/\s*\w+)?\s*\)*\s*\*\s*\(*\s*[a-z]\w*(?:\s*/\s*\w+)?\s*\)*\s*\n(?!\s*\+)|luck\s*=\s*\(*\s*1\s*-[^+=*]*\*\s*\(\s*1\s*-[^+=*]*\n\s*\w+\s*= => That is one way to agree by chance, and there are two: both say fail, or both say pass. Add the other one to `luck`.
coach: luck\s*=[^+=]*\*[^+=]*1\s*-[^+=]*\n\s*\w+\s*= => Both fail, or both pass: two ways to agree by chance. Put a `+` between them.
coach: ^[^*]*luck\s*=[^=*]*\+[^=*]*\n\s*\w+\s*=[^*]*$ => Both say fail by chance is a part of a part. Multiply the two shares, do not add them.
coach: /\s*1\s*-\s*luck => Python divides before it takes away. Put brackets round `1 - luck`.
coach: luck\s*/\s*\(\s*1 => Put brackets round `same / n - luck`. Without them, only the luck is divided.
coach: ^(?![\s\S]*/\s*\(\s*1\s*-)[\s\S]*-\s*luck => The luck is taken away. Now divide by `1 - luck`, the most that was left to win.
coach: print\([\s\S]*\n\s*print\( => The two numbers go into one line, so into one `print`.
miss: One line with two numbers and nothing else: the agreement, then kappa. Each is rounded to two places.
hint: First the share of fail for each of the two. Then luck: both fail, or both pass.
```

```widget cell id=ws1-who-counts
lang: python
title: Which rule is missing?
task: Print the letters where Yusra and Edmund differ, each with its id and both marks, in lines of 32 signs. Read them. What do four of the five have in common?
code:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows[:2]:
      print(r['id'], r['yusra'],
            r['edmund'])
      print(textwrap.fill(
          r['letter'], 32))
key:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if r['yusra'] != r['edmund']:
          print(r['id'], r['yusra'],
                r['edmund'])
          print(textwrap.fill(
              r['letter'], 32))
accept:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in [r for r in rows if r['yusra'] != r['edmund']]:
      print(r['id'], r['yusra'], r['edmund'])
      print(textwrap.fill(r['letter'], 32))
needs: Those lines were typed by hand. Let the program find the letters where the two marks differ.
  'squire.csv'
reject:
  print('''L01 fail pass
  We are 24 children and 2
  teachers. We come on 12 June,
  with lunch.
  L05 fail pass
  A class of 19 and their teacher,
  25 June, no lunch.
  L10 fail pass
  Chess club, 16 players and a
  coach, 20 June, no lunch.
  L13 pass fail
  30 people, 23 June, lunch only
  for 10 of them.
  L17 fail pass
  22 pupils, 3 teachers, 30 June,
  lunch.''')
reply: Those lines were typed by hand. Let the program find the letters where the two marks differ.
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if r['yusra'] == 'fail':
          print(r['id'], r['yusra'], r['edmund'])
          print(textwrap.fill(r['letter'], 32))
reply: Do not ask for one mark. Compare the two marks with each other: `!=`.
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows[:2]:
      if r['yusra'] != r['edmund']:
          print(r['id'], r['yusra'], r['edmund'])
          print(textwrap.fill(r['letter'], 32))
reply: That takes only the first letters. Go through all of `rows`.
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows[:2]:
      print(r['id'], r['yusra'],
            r['edmund'])
      print(textwrap.fill(
          r['letter'], 32))
reply: That takes only the first letters. Go through all of `rows`.
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      print(r['id'], r['yusra'],
            r['edmund'])
      print(textwrap.fill(
          r['letter'], 32))
reply: Nothing here compares the two marks yet. Put an `if` in front of the two prints.
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if r['yusra'] == r['edmund']:
          print(r['id'], r['yusra'],
                r['edmund'])
          print(textwrap.fill(
              r['letter'], 32))
reply: `==` finds the letters where the two agree. You want the others: `!=`.
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if r['yusra'] != r['judge']:
          print(r['id'], r['yusra'],
                r['edmund'])
          print(textwrap.fill(
              r['letter'], 32))
reply: The two marks stand in the columns `yusra` and `edmund`.
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if r['yusra'] != r['edmund']:
          print(r['id'], r['yusra'],
                r['edmund'])
          print(r['letter'])
reply: Break each letter into lines of 32 signs, as the start does: `textwrap.fill(r['letter'], 32)`.
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if r['yusra'] != r['edmund']:
          print(r['id'], r['yusra'], r['edmund'], r['letter'])
reply: Break each letter into lines of 32 signs, as the start does: `textwrap.fill(r['letter'], 32)`.
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if r['yusra'] != r['edmund']:
          print(r['id'], r['yusra'],
                r['edmund'])
          print(textwrap.fill(
              r['letter']))
reply: Break each letter into lines of 32 signs, as the start does: `textwrap.fill(r['letter'], 32)`.
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if r['yusra'] != r['edmund']:
          print(r['id'], r['yusra'],
                r['edmund'])
          print(textwrap.fill(
              r['output'], 32))
reply: What the group wrote stands in the column `letter`.
expect:
  L01 fail pass
  We are 24 children and 2
  teachers. We come on 12 June,
  with lunch.
  L05 fail pass
  A class of 19 and their teacher,
  25 June, no lunch.
  L10 fail pass
  Chess club, 16 players and a
  coach, 20 June, no lunch.
  L13 pass fail
  30 people, 23 June, lunch only
  for 10 of them.
  L17 fail pass
  22 pupils, 3 teachers, 30 June,
  lunch.
coach: ^(?![\s\S]*\bnot\b)[\s\S]*yusra['"]\]\s*==\s*\w+\[['"]edmund => `==` finds the letters where the two agree. You want the others: `!=`.
coach: [!=]=\s*['"](fail|pass) => Do not ask for one mark. Compare the two marks with each other: `!=`.
coach: rows\[:\d+\] => That takes only the first letters. Go through all of `rows`.
coach: !=\s*\w+\[['"](?!edmund|yusra) => The two marks stand in the columns `yusra` and `edmund`.
coach: ^(?![\s\S]*(!=|==)) => Nothing here compares the two marks yet. Put an `if` in front of the two prints.
coach: (print|fill)\(\s*r\[['"](output|day|people|lunch)['"] => What the group wrote stands in the column `letter`.
coach: ^(?![\s\S]*(fill|wrap)\([^)]*32) => Break each letter into lines of 32 signs, as the start does: `textwrap.fill(r['letter'], 32)`.
miss: For each letter where the marks differ: its id, both marks, and the letter in lines of 32 signs.
hint: An `if` inside the loop, with `!=` between the two marks.
```
