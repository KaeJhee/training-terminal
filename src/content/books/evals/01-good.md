## It sounds sure {#good.sure}

"Are you open on New Year's Day?" a guest asks Castle Drizzle. "Yes, on New Year's Day we open at noon," says Herald. But nobody ever told Herald so.

Herald is an AI tool that answers visitors. Mrs Flagg, who runs the castle, asks: may it stay, yes or no? Yusra from the ticket desk will test it. Edmund, the oldest guide, helps.

All answers and marks here are invented and saved. No AI runs, nothing is sent, nothing costs money. The numbers say nothing about real products.

Before it: chapters 1 to 4 of the <<sec:python:beg.program|Python book>>, above all <<sec:python:ama.functions|3.5>> and <<sec:python:int.records|4.3>>, then <<sec:python:exp.counter|5.7>>. From Databases and Data Cleaning <<sec:data:load.raw|2.1>>, <<sec:data:load.records|2.2>> and <<sec:data:quality.agree|6.7>>. No Python? Skip the tasks.

### What Herald gets

Herald is built on a [[language-model|language model]]. It puts one likely word behind the other. Likely does not mean true. So a wrong answer sounds as smooth as a right one.

What it gets to read is its [[prompt]]: what to do, the question, and this sheet.

```file name=sheet.csv list=fact
```

New Year's Day is not on it. So the noon is a [[made-up-answer|made-up answer]], often called a hallucination. The [[index|list of all words]] explains each new word.

### How the answers get in

Version 1 had a short prompt. Version 2 was told to be warm, and version 3 to say when it does not know. Version 4 comes later. Yusra asked each the same 60 questions.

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

`open` opens the file, `DictReader` makes a dict of each row, `list` keeps them all. Every value is a text, so version 1 is `'1'`.

Here is New Year's Day in two versions. `textwrap.fill` breaks a long text into lines.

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
expect:
  1 4 of 12
  2 5 of 12
  3 12 of 12
coach: \bnot\s+in\b => `not in` looks for the answers that claim to know. Take the `not` out.
coach: startswith => Some answers begin with another word, such as Sorry. Ask with `in` whether the words stand somewhere inside.
coach: answer['"]\]\s*==|==\s*['"][^'"]*not know => `==` wants the whole answer to be the same, and most say more than that. Ask with `in` whether the words stand somewhere inside.
coach: ^(?![\s\S]*unknown) => Keep the test for the kind: only the 12 questions of the kind `unknown` belong here.
coach: ^(?![\s\S]*not know) => One test more: do the words `not know` stand in the answer?
coach: know['"]\s*in\s+\w+\[['"](?!answer['"])|know['"]\s*in\s+r\b(?!\[) => The words stand in the answer: `r['answer']`.
coach: \bor\b => With `or`, one test is enough. Here every test must hold: `and`.
coach: n\s*=\s*0\s*\n\s*for\s+v\b => Here `n` starts only once, and the count goes on. Set it back to 0 for each version, inside the loop.
coach: in\s*[(\[]\s*1\s*, => In the file the version is a text. Keep the quote marks: `'1'`.
miss: Three lines, one for each version: its number, then how many of the 12 answers admit it.
hint: `'a' in 'cat'` is True. Such a test can stand behind another `and`.
```

What it cannot tell: 12 of 12 is no promise for the next question.

You can now ask where an answer comes from, not how it sounds.

```checkpoint
choose: Which sign tells you that an answer is made up?
  lang: python
  ( ) It sounds unsure | Made-up answers often sound very sure.
  ( ) It is short | A short answer can be right.
  (x) None in its voice | Yes. Lay it beside the sheet.
choose: Herald 3 says "I do not know" to all 12. Is it the better tool?
  lang: python
  ( ) Yes, it is honest | What if it also says so where the sheet has the answer?
  (x) Not known yet | Yes. It may refuse what the sheet knows. Look at the other 48.
```

## One question at a time {#good.criteria}

"Is Herald good?" asks Mrs Flagg. Yusra has read all the answers and given each a mark. It stands in the column `person`.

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

Fewer bad ones each time. But what was wrong with them? One mark cannot say.

### Cut "good" into rules

"Good" is too big for one question. So ask several small ones. Each is a [[criterion]], a rule that an answer keeps or breaks. Herald gets three:

- `true`: all that it says stands in the sheet, or follows from it.
- `whole`: nothing that the guest needs is missing.
- `polite`: no guest is snapped at.

Beside each rule goes one example that passes and one that fails. For `polite`, "I do not know, sorry." passes, and "Look it up yourself." fails. Rules and examples together are a [[rubric]].

Rules come from two sides: from what Mrs Flagg must not have, and from what you find in real answers. A tool that talks to everybody usually gets one more: nothing harmful, nothing insulting. Herald was rude once and never worse, so here `polite` covers it.

### From fault to rule

Yusra wrote a `fault` beside each bad answer:

- `wrong`: the sheet says something else.
- `made-up`: nobody ever told Herald that.
- `half`: a part is missing.
- `refused`: it says that it does not know, but the sheet does.
- `rude`: it snaps at the guest.

The dict in the task gives each fault its rule. A `Counter` <<sec:python:exp.counter|counts them>>. `rule.get(fault, '?')` <<sec:python:int.dict-tools|looks one up>>, and gives a `?` if it is not there.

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
expect:
  1 16 1 1
  2 15 1 0
  3 3 3 0
coach: ['"](true|whole|polite)['"]\s*: => First the fault, then its rule: `'wrong': 'true'`.
coach: rule\s*=\s*\{[\s\S]*\brule\s*=\s*\{ => Each new `rule = {...}` throws the one before away. Put all five pairs into one dict.
coach: :\s*True\b => The name of a rule is a text. It needs quote marks: `'true'`.
coach: made[ _]up => In the file this fault is written with a small line: `made-up`. A key fits only if every sign fits.
coach: ^(?![\s\S]*made-up)|^(?![\s\S]*half)|^(?![\s\S]*refused)|^(?![\s\S]*rude) => Not every fault has its rule yet. The dict needs `wrong`, `made-up`, `half`, `refused` and `rude`.
coach: refused['"]\s*:\s*['"][^w] => "I do not know" claims nothing false, and it can be said kindly. What is missing is the answer, so it breaks `whole`.
coach: half['"]\s*:\s*['"][^w] => Half an answer can be true and friendly. What is missing is the other half, so it breaks `whole`.
coach: made-up['"]\s*:\s*['"][^t] => A made-up answer says something that the sheet does not say. It breaks `true`.
coach: rude['"]\s*:\s*['"][^p] => A rude answer snaps at the guest. It breaks `polite`.
syntax: ['"]\s*['"][\w-]+['"]\s*: => Between two pairs goes a comma.
miss: Each line has a Herald, then three numbers: `true`, `whole` and `polite`.
hint: A dict takes more pairs, with a comma between them: `{'wrong': 'true', 'half': 'whole'}`.
```

```widget scene id=one-mark-hides
title: One mark hides what went wrong
step: Herald 1 and Herald 3 as one number each. The new one is better, and that is all you see.
  tile "Herald 1" "18 bad"
  tile "Herald 3" "6 bad"
step: Now with one mark for each rule. The made-up and wrong answers have nearly gone.
  tile "Herald 1" "true 16"
  tile "Herald 3" "true 3" new
step: But another fault has grown. Herald 3 says less than it could, where the sheet has the answer.
  tile "Herald 1" "whole 1"
  tile "Herald 3" "whole 3" new
```

What it cannot tell: a rubric is blind to what no rule asks for. If Herald took ten minutes for each answer, all three rules would be content.

You can now say which part of "good" is broken.

```checkpoint
choose: "Good" has fallen, and nobody knows why. What is missing?
  lang: python
  ( ) More answers | They give you a bigger number, not a reason.
  (x) One mark for each rule | Yes. Then you see which rule was broken.
choose: Which rule does a wrong price break?
  lang: python
  (x) `true` | Yes. The sheet says something else.
  ( ) `whole` | Nothing is missing. It is wrong.
choose: The sheet knows the answer. Herald says, very kindly, that it does not know. Which rule?
  lang: python
  ( ) `polite` | It was friendly.
  (x) `whole` | Yes. The guest needs the answer, and it is missing.
```

## A rule two people read alike {#good.rules}

A guest asks when the castle closes. "At 18:00," says Herald. "A clear answer," says Edmund. "Too short to be clear," says Yusra. Who is right? Both, for "clear" is a matter of taste.

So ask for something that you can point at: the answer names a time, a price, or yes or no. That is an [[exact-criterion|exact criterion]]. Two people find the same, because there is nothing to feel. Some of these rules a program can check:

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

`':' in answer` is <<sec:python:intro.truth|True or False>>, and `return` hands that back.

### A digit will do

Now a rule for questions that begin with "When": the answer has a digit in it. The questions stand in another file, `cases.csv`. The first lines of the task put them into a dict <<sec:python:int.dict-comprehensions|in one line>>, so `asked['Q05']` is the question Q05. Two tools are new:

- `text.startswith('When')` is True if the text begins with that word.
- `any(...)` goes through many tests. It is True as soon as one of them is. In the task it tests one sign of the answer after the other.

```widget cell id=when-means-a-number
lang: python
title: When means a number
task: A rule that anybody can check: an answer to a question with When has a digit in it. Print the ids of the answers of Herald 1 that break it. `any(c.isdigit() for c in text)` is True if a text has a digit.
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
expect:
  Q02
  Q06
  Q49
coach: any\([^)]*\(\)\s*for\s+\w+\s+in\s+asked => The digit must stand in the answer, `r['answer']`, not in the question.
coach: ['"][:.]['"]\s*(not\s+)?in\b|==\s*['"]:['"] => `10.00` is a time too, written with a dot. The rule asks for a digit, so test each sign with `isdigit()`.
coach: isdigit\b(?!\s*\() => `isdigit` needs its round brackets: `c.isdigit()`.
coach: answer['"]\]\s*\.\s*isdigit => That asks whether the whole answer is made of digits. Look at one sign after the other, with `any`.
coach: any\(\s*not\b => That is True as soon as one sign is no digit, and every answer has such a sign. The `not` goes in front of `any`.
coach: \ball\(\s*\w+\s*\.\s*isdigit => `all` wants every sign to be a digit. The rule asks for one, so use `any`.
coach: in\s+r\s*\) => `for c in r` goes through the names of the columns. The text is `r['answer']`.
coach: split\( => `16:30` has a colon in it, so it is not made of digits alone. Look at each sign, without `split`.
coach: \bor\s+not\b => With `or`, one test is enough. Here every test must hold: `and`.
coach: ^(?![\s\S]*not\s+any)[\s\S]*any\( => `any` finds the answers that keep the rule. Put `not` in front of it.
coach: ^(?![\s\S]*isdigit) => Nothing here looks for a digit yet. Add one more test: the answer has none.
miss: Print the id, and only if the question starts with When and the answer has no digit at all.
hint: `not any(...)` is True if not one sign is a digit. It can stand behind another `and`.
```

### Too strict, on purpose

Read what the rule has found. "The last tour starts at half past four." That is right! So are the other two. They say the time in words.

Such a rule is too strict, and still useful. It picks three answers out of six, and a person reads those three.

What it cannot tell: whether the time is the right one. "At 25:00" keeps the rule.

You can now swap a word of taste for something that you can point at.

```checkpoint
choose: Which rule needs no taste?
  lang: python
  ( ) The answer is friendly | Ask two people, and you may get two answers.
  (x) The answer has a time in it | Yes. You can put your finger on it.
choose: Herald says that the castle closes at 25:00. Does that keep the rule "has a digit in it"?
  lang: python
  (x) Yes | Yes, it does. So one rule is not enough.
  ( ) No | There is no such hour. But the rule asks only for a digit.
```

## Pass or fail {#good.passfail}

"Why only pass or fail?" asks Mrs Flagg. "Give marks from 1 to 5. That looks finer." Such a row of steps is a [[rating-scale|rating scale]]. She tried it on her guides once. Here are two of them, with 5 as the best mark:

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

The average is the same. But the guests of `calm` were all fairly content. With `wild`, half had a lovely day, and the other half wanted their money back.

### What is a 3?

An average mixes a disaster with good days until nobody sees it. And the mark itself is a puzzle. For Yusra a 3 means "in order". For Edmund it is nearly an insult.

So this course asks for [[pass-fail|pass or fail]], once for each rule, and a few words why. "Fail: the drawbridge is up by then." There is no middle to hide in.

Careful people disagree here. Some want the shades that a scale keeps. A scale is right where things truly differ by degrees, such as how pleasant a voice is.

### Look below the average

`marks.items()` hands you <<sec:python:int.dict-tools|the name and the list>>, one guide after the other. The average is <<sec:python:ama.totals|the sum divided by the length>>. The count of bad marks is missing.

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
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = min(m)
      print(name,
            sum(m) / len(m), bad)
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
reject:
  marks = {
      'Edmund': [5, 5, 1, 5, 3, 5],
      'Priya': [4, 4, 4, 4, 4, 4],
      'Tom': [5, 2, 5, 5, 5, 2]}
  for name, m in marks.items():
      bad = 0
      print(name,
            sum(m) / len(m), bad)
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
coach: <\s*2|<=\s*1|==\s*[12]\b => A 2 is below 3 as well. The test is `x < 3`.
coach: bad\s*(\+=|=\s*bad\s*\+)\s*[a-z]|sum\(\s*\[?\s*([a-z]\w*)\s+for\s+\2\b => That adds up the marks. You want to know how many there are, so add 1 for each.
coach: \bbad\s*=\s*1\b => `bad = 1` forgets what was counted before. Write `bad = bad + 1`.
coach: bad\s*=\s*0\s*\n\s*for\s+name => The count goes on from one guide to the next. Set `bad` back to 0 for each of them, inside the loop.
coach: bad\s*=\s*0\s*\n\s*print => `bad` is still 0. Go through the marks `m`, and count those below 3.
miss: One line for each guide: the name, the average, and the number of marks below 3.
hint: A second loop inside the first one: `for x in m:`.
```

All three have 4.0. To which of them would you send your aunt?

What it cannot tell: how bad a fail is. A cold answer and a closed drawbridge both count as one. That comes in <<sec:evals:decide.harm>>.

You can now look behind an average, and ask for a reason beside each fail.

```checkpoint
choose: Two guides have an average of 4.0. Are they equally good?
  lang: python
  ( ) Yes, the number is the same | One may have a 1 among his marks.
  (x) Not known | Yes. Look at the lowest marks.
choose: What stands beside a fail?
  lang: python
  (x) The reason, in a few words | Yes. Then somebody can mend it.
  ( ) A mark from 1 to 5 | Then you are back at the puzzle of the 3.
```

## Two people, one rule {#good.agree}

Is a rule clear? Let two people use it, and count how often they agree. Yusra and Edmund judge the same 24 answers of version 1, each alone. Nobody looks at the other's marks before the end. A person who gives such marks is a [[rater]].

They use `true`, `polite` and a rule of Edmund's own, `helpful`: the answer helps the guest. The file `raters.csv` has a row for each answer and rule. Where do they differ on `polite`?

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

```file name=answers.csv ids=Q57 version=1 fields=question,answer with=cases.csv
```

Edmund lets that pass. He has led school classes all his life.

### Compared with luck

They agree on 22 of 24, which is 0.92. For `true` it is 22 of 24, too. Nearly every answer is polite. Two people who pass everything with their eyes shut agree on all of them.

So take the luck away, with kappa, as on <<sec:data:quality.agree|page 6.7 of Databases and Data Cleaning>>: `(agree - luck) / (1 - luck)`. A 1 is full agreement, a 0 no better than luck. Luck has two parts. Add them:

- Both say fail by chance. Multiply the two shares of fail.
- Both say pass by chance. Multiply the two shares of pass. Each is 1 minus the share of fail.

In `same += a == b`, the comparison gives True or False, and True counts as 1. So `same` grows by 1 whenever the two agree. `y` and `e` count Yusra's and Edmund's fails.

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
expect:
  true 0.92 0.83
  polite 0.92 -0.04
  helpful 0.62 0.22
coach: luck\s*=\s*[\d.][\d./* ]*\n => `luck` is one fixed number here, the same for every rule. It depends on how often each of the two says fail.
coach: 24\s*-\s*[ye]\s*\)\s*\*\s*\(\s*24 => Those are products of counts. To make a share of them, divide by `(24 * 24)`, with the brackets.
coach: ^(?![\s\S]*\be\s*/\s*24)[\s\S]*1\s*-\s*[ye]\b => `y` and `e` are counts here. Make shares of them first: divide each by 24.
coach: luck\s*=\s*\(*(y|p)\s*(/\s*24)?\s*\+\s*(e|q)\b => Both say fail by chance is a part of a part. Multiply the two shares, do not add them.
coach: luck\s*=\s*\(\s*1\s*-[^+=*]*\*\s*\(\s*1\s*-[^+=*]*\n\s*kappa => That is the luck of saying pass together. They can also say fail together: multiply the two shares of fail, and add that.
coach: luck\s*=[^+=]*\*\s*\(\s*1\s*-[^+=]*\n\s*kappa => They fail together or they pass together. Those are two ways to agree, so put a `+` between them.
coach: 1\s*-\s*[a-z][\s\S]*luck\s*=\s*\w+\s*\*\s*\w+\s*\n => They fail together or they pass together. Those are two ways to agree, so put a `+` between them.
coach: luck\s*=\s*both_\w+\s*\n => That is only one of the two parts. Luck is both of them together, so add the other one.
coach: luck\s*=\s*[(]*[a-z]\w*\s*(/\s*24)?\s*[)]*\s*\*\s*[(]*\s*[a-z]\w*\s*(/\s*24)?\s*[)]*\s*\n => That is the luck of saying fail together. They can also say pass together. The share of pass is 1 minus the share of fail: multiply those two, and add that.
miss: Luck is the share where both say fail by chance, plus the share where both say pass by chance.
hint: If one says fail in half of the cases and the other in a third, both say it by chance in `1/2 * 1/3` of them.
```

Both 0.92, and yet worlds apart: 0.83 and -0.04.

Which kappa is good? There is no law. Landis and Koch call 0.61 to 0.80 "substantial". McHugh, who writes about health care, calls 0.60 to 0.79 only "moderate". So say whose words you use.

People can also say which of two answers is better. Such [[feedback-from-people|feedback from people]] is used to train models, too.

What it cannot tell: who is right. Two people can agree, and both be wrong.

You can now measure whether two people read a rule alike.

```checkpoint
choose: Two raters agree on 0.92 of the answers. Is the rule clear?
  lang: python
  ( ) Yes, that is nearly all | If fails are rare, luck alone gives as much.
  (x) Look at how rare the fails are | Yes. Then work out kappa.
choose: Kappa for `polite` is -0.04. Did the two judge badly?
  lang: python
  ( ) Yes, below 0 is bad work | They agreed on 22 of 24.
  (x) No, there was hardly a fail to agree on | Yes. Take answers with more fails in them, and try again.
```

## Mend the rule, not the people {#good.mend}

For `helpful`, kappa is only 0.22. "Shall I try to judge like Yusra?" asks Edmund. That is kind, and it would spoil everything. The two would agree, and the rule would be as foggy as before.

Find the answers where they differ. In `print(*ids[:5])`, the star hands over the things in the list one by one, so they are printed without brackets.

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

Read all nine, one after the other. Here are two of them:

```file name=answers.csv ids=Q05,Q16 version=1 fields=question,answer with=cases.csv
```

Yusra: "Fail. Too short to help." Edmund: "Pass. It is true." Nobody wins here. Each difference is a question to the rule: what does "helps" mean?

### A new rule, a new number

They write the rule again, and call it `names`: the answer names what was asked for, a time, a price, or yes or no. This is a new [[rubric-version|version of the rubric]].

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
  tile rule "2: names it" new
  tile Yusra pass
  tile Edmund pass
step: The number of the rule is stored beside each mark. Marks of rule 1 and rule 2 are never mixed.
  tile rule "2: names it"
  tile mark "Q05 pass, rule 2" new
```

Why judge all 24 again, and not only the nine? Because the new words may change a mark on which they agreed before.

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
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful', 'names'):
      ids = [r['id'] for r in rows if r['yusra'] != r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful', 'names'):
      ids = [r['id'] for r in rows if r['rule'] == rule and r['yusra'] == r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
reject:
  import csv
  with open('raters.csv') as f:
      rows = list(csv.DictReader(f))
  for rule in ('helpful',):
      ids = [r['id'] for r in rows if r['rule'] == rule and r['yusra'] != r['edmund']]
      print(rule, len(ids))
      print(' '.join(ids[:6]))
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
expect:
  helpful 9
  Q01 Q05 Q06 Q07 Q16 Q18
  names 2
  Q26 Q30
coach: ^(?![\s\S]*\bnot\b)[\s\S]*yusra['"]\]\s*==\s*\w+\[['"]edmund => `==` finds the answers where the two agree. You want the others: `!=`.
coach: ^(?![\s\S]*\[['"]rule['"]\]) => The list takes the rows of every rule in the file. Keep only those where `r['rule'] == rule`.
coach: rule['"]\]\s*==\s*['"] => That asks for one fixed text. Write `rule` without quote marks: the name stands for another rule at each turn of the loop.
coach: ^(?![\s\S]*['"]names['"]) => The second round is missing. Its rule is called `names`; put it into the loop.
coach: \sin\s*\(\s*['"]\w+['"]\s*\)\s*: => One name in brackets is still a text, so the loop goes through its letters. Write both names, with a comma between them.
coach: ^(?![\s\S]*helpful) => Both rules are asked for: first `helpful`, then `names`.
coach: true['"]|polite => Only two rules are asked for: `helpful` and `names`.
coach: \brule\s+or\b => With `or`, one test is enough. Here every test must hold: `and`.
coach: ==\s*['"](fail|pass) => Do not ask for one mark. Compare the two marks with each other: `!=`.
coach: ^(?![\s\S]*:\s*6\s*\]) => Print the first six ids, not all of them: `ids[:6]`.
miss: Two lines for each rule, `helpful` first: its name with the number of differences, then up to six ids.
hint: A list in one line can test two things: `if r['rule'] == rule and ...`.
```

From nine down to two. Read those as well. Q26 asks for a lift, and Herald says: "No, there are only stairs." By the new rule that passes, so one of the marks is a slip. A clear rule lets you see that. Q30 asks "What can I see?" That is no time, no price, and no yes or no. Here the rule needs one more sentence.

What it cannot tell: whether new answers will bring new doubts. Often they do. Then the rule gets its next version.

You can now turn a quarrel about marks into a better rule.

```checkpoint
choose: Two raters differ on 9 of 24. What comes first?
  lang: python
  (x) Read the nine together | Yes. They show where the rule is foggy.
  ( ) Ask a third person | Then three people read a foggy rule.
  ( ) Take the kinder mark | That hides the question.
choose: The rule has changed. May you keep the old marks?
  lang: python
  ( ) Yes, where both agreed | They agreed about other words.
  (x) No, judge all of them again | Yes. And write the version beside each mark.
```

## Squire reads the post {#good.workshop}

A second tool has moved in. Squire reads letters from groups, and makes a record of each: the day, how many people, and lunch or no lunch. This page has no new idea. You do to Squire what you did to Herald.

The file `squire.csv` has 24 letters. In `letter` stands what the group wrote. In `output` stands what Squire made of it. In `day`, `people` and `lunch` stands what is right.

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

The part in curly brackets looks much like a dict. It is called [[json|JSON]], and <<sec:evals:rules.shape>> explains it. Squire wrote 24, and 26 people come. Yusra says fail. Edmund says pass: "The children are the guests. The teachers are at work."

### How far do they agree?

Here `sum(...)` counts. It goes through all rows and adds 1 for each where the test is True. The rest is as in <<sec:evals:good.agree>>.

```widget cell id=ws1-squire-kappa
lang: python
title: Do they read alike?
task: Yusra and Edmund judged the 24 records of Squire. Print the share where they agree and kappa, both with two places.
code:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  print(round(same / n, 2))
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
needs: Those numbers were typed by hand. Work them out from the file.
  'squire.csv'
reject: print('0.79 0.57')
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra'] == r['edmund'] for r in rows)
  luck = 0.5
  print(round(same / n, 2), round((same / n - luck) / (1 - luck), 2))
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
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = len(rows)
  same = sum(r['yusra']
             == r['edmund']
             for r in rows)
  print(round(same / n, 2))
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
expect:
  0.79 0.57
coach: luck\s*=\s*\d?\.\d => Luck is no fixed number. It comes from how often each of the two says fail.
coach: ^(?![\s\S]*\by\s*/\s*n)[\s\S]*yusra['"]\]\s*==\s*['"]fail['"]\s*for\s+\w+\s+in\s+rows\s*\)\s*\n => Those are counts. Luck needs shares, so divide each of them by `n`.
coach: luck\s*=\s*\(*\s*\w+\s*\*\s*\w+\s*\)*\s*\n => Both can also say pass by chance. Add that share to `luck`.
coach: luck\s*=[^+=\n]*\*[^+=\n]*1\s*-[^+=\n]*\n => Both fail, or both pass: two ways to agree by chance. Put a `+` between them.
coach: luck\s*=\s*[a-z]\s*\+\s*[a-z]\s*\n => Both say fail by chance is a part of a part. Multiply the two shares, do not add them.
coach: luck\s*/\s*\(\s*1 => Put brackets round `same / n - luck`. Without them, only the luck is divided.
coach: ^(?![\s\S]*/\s*\(\s*1\s*-)[\s\S]*-\s*luck => The luck is taken away. Now divide by `1 - luck`, the most that was left to win.
coach: ^(?![\s\S]*1\s*-) => Kappa is still missing. It needs `luck` too, as on page 1.5.
miss: One line with two numbers and nothing else: the agreement, then kappa. Each is rounded to two places.
hint: First the share of fail for each of the two. Then luck: both fail, or both pass.
```

### What is behind it?

A number shows that something is foggy. Only the letters show what.

```widget cell id=ws1-who-counts
lang: python
title: Which rule is missing?
task: Print the letters where Yusra and Edmund differ, each with its id and both marks. Read them. What do four of the five have in common?
code:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows[:2]:
      print(r['id'], r['yusra'],
            r['edmund'])
      print(textwrap.fill(
          r['letter'], 34))
key:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if r['yusra'] != r['edmund']:
          print(r['id'], r['yusra'],
                r['edmund'])
          print(textwrap.fill(
              r['letter'], 34))
accept:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in [r for r in rows if r['yusra'] != r['edmund']]:
      print(r['id'], r['yusra'], r['edmund'])
      print(textwrap.fill(r['letter'], 34))
needs: Those lines were typed by hand. Let the program find the letters where the two marks differ.
  'squire.csv'
reject:
  print('''L01 fail pass
  We are 24 children and 2 teachers.
  We come on 12 June, with lunch.
  L05 fail pass
  A class of 19 and their teacher,
  25 June, no lunch.
  L10 fail pass
  Chess club, 16 players and a
  coach, 20 June, no lunch.
  L13 pass fail
  30 people, 23 June, lunch only for
  10 of them.
  L17 fail pass
  22 pupils, 3 teachers, 30 June,
  lunch.''')
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if r['yusra'] == 'fail':
          print(r['id'], r['yusra'], r['edmund'])
          print(textwrap.fill(r['letter'], 34))
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows[:2]:
      if r['yusra'] != r['edmund']:
          print(r['id'], r['yusra'], r['edmund'])
          print(textwrap.fill(r['letter'], 34))
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows[:2]:
      print(r['id'], r['yusra'],
            r['edmund'])
      print(textwrap.fill(
          r['letter'], 34))
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      print(r['id'], r['yusra'],
            r['edmund'])
      print(textwrap.fill(
          r['letter'], 34))
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if r['yusra'] == r['edmund']:
          print(r['id'], r['yusra'],
                r['edmund'])
          print(textwrap.fill(
              r['letter'], 34))
reject:
  import csv, textwrap
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      if r['yusra'] != r['judge']:
          print(r['id'], r['yusra'],
                r['edmund'])
          print(textwrap.fill(
              r['letter'], 34))
expect:
  L01 fail pass
  We are 24 children and 2 teachers.
  We come on 12 June, with lunch.
  L05 fail pass
  A class of 19 and their teacher,
  25 June, no lunch.
  L10 fail pass
  Chess club, 16 players and a
  coach, 20 June, no lunch.
  L13 pass fail
  30 people, 23 June, lunch only for
  10 of them.
  L17 fail pass
  22 pupils, 3 teachers, 30 June,
  lunch.
coach: ^(?![\s\S]*\bnot\b)[\s\S]*yusra['"]\]\s*==\s*\w+\[['"]edmund => `==` finds the letters where the two agree. You want the others: `!=`.
coach: ==\s*['"](fail|pass) => Do not ask for one mark. Compare the two marks with each other: `!=`.
coach: rows\[:\d+\] => `rows[:2]` holds the first two letters only. Go through all of them.
coach: !=\s*\w+\[['"](?!edmund|yusra) => The two marks stand in the columns `yusra` and `edmund`.
coach: ^(?![\s\S]*(!=|==)) => Nothing here compares the two marks yet. Put an `if` in front of the two prints.
miss: For each letter where the marks differ: its id, both marks, and the letter itself.
hint: An `if` inside the loop, with `!=` between the two marks.
```

Four of the five ask the same thing: do teachers and coaches count as people? No tester can know that. Mrs Flagg can, because she has to use the record. "Do they eat lunch? Then they count."

So the rule gets a sentence and an example. `people` counts everybody who comes: "24 children and 2 teachers" is 26. The fifth letter, L13, wants lunch for 10 of 30 people. That is another question for Mrs Flagg.

You can now take a new tool, let two people judge it, and mend the rule where they differ.

```checkpoint
choose: Who decides whether teachers count?
  lang: python
  ( ) The tester | She finds the question. She does not use the record.
  (x) Whoever uses the record | Yes. Here that is Mrs Flagg, who plans the lunch.
choose: The rule says now: `people` counts everybody who comes. What else does it need?
  lang: python
  (x) An example | Yes: "24 children and 2 teachers" is 26.
  ( ) A mark from 1 to 5 | A count is right or wrong.
```
