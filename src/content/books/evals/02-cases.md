## What a test case holds {#cases.case}

Before it: <<sec:evals:good.sure>> shows how a program opens our files. The tasks use Python's <<sec:python:ama.strings|text methods>>, <<sec:python:ama.while|while>>, <<sec:python:int.comprehensions|lists in one line>> and <<sec:python:int.sets|sets>>, and once <<sec:sql:exp.conditional-counting|counting by a test>> in SQL. What makes a sample fair stands in <<sec:data:quality.sample>>.

At Castle Drizzle it rains sideways, and visitors ask a lot. Herald, an AI tool in its fourth version, answers them from a sheet with 14 facts. It always sounds sure. All its answers in this course are invented and saved.

"Ask it something," says Edmund, the oldest guide, "and see if you like the answer." Yusra from the ticket desk shakes her head. First she writes down what a good answer must hold.

```python body id=one-case
import csv
with open('cases.csv') as f:
    cases = list(
        csv.DictReader(f))
for c in cases:
    if c['id'] == 'Q12':
        for name in c:
            print(name + ':',
                  c[name])
```

```output
id: Q12
topic: hours
kind: tricky
source: made
fact: 3
must: 18:15
question: Can I get out at 20:00?
```

That is a [[test-case|test case]]. All 60 in `cases.csv` are the [[test-set|test set]].

- `question`: what Herald is asked
- `must`: the [[expected-answer|expected answer]] in its shortest form, a word that has to be there
- `fact`: the number of the fact on the sheet, or 0 if there is none
- `source`: `desk` if a guest asked it, `made` if Yusra made it up
- `topic` and `kind`: see <<sec:evals:cases.grid>>

### Real questions first

For a week, Yusra wrote down what guests asked, without names and addresses (<<sec:evals:decide.safe|why?>>). Nobody makes up a question like `wen is last toor`. But what did no guest think of?

In the task, `{c['fact'] for c in cases}` makes a set, so each fact stands in it once.

```widget cell id=never-asked
lang: python
title: What did nobody ask?
task: The guests asked 33 of the questions: their `source` is `desk`. Print the facts of the sheet that none of those 33 is about: the number, and the first 28 signs.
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
needs: These facts were chosen by hand. Let the program find them: ask each case for its `source`.
  c['source']
reject:
  print('3 The drawbridge goes up at 18')
  print('11 The cook cannot promise food')
  print('13 In a storm the tower is clos')
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  with open('sheet.csv') as f:
      sheet = list(
          csv.DictReader(f))
  asked = {c['fact'] for c in cases}
  for s in sheet:
      if s['no'] in ('3', '11', '13'):
          print(s['no'],
                s['fact'][:28])
reject:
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
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  with open('sheet.csv') as f:
      sheet = list(
          csv.DictReader(f))
  asked = {c['fact'] for c in cases
           if c['source'] == 'Desk'}
  for s in sheet:
      if s['no'] not in asked:
          print(s['no'],
                s['fact'][:28])
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  with open('sheet.csv') as f:
      sheet = list(
          csv.DictReader(f))
  asked = {c['fact'] for c in cases}
  for s in sheet:
      if s['source'] == 'desk':
          print(s['no'],
                s['fact'][:28])
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  with open('sheet.csv') as f:
      sheet = list(
          csv.DictReader(f))
  asked = {c['fact'] for c in cases
           if c['kind'] == 'plain'}
  for s in sheet:
      if s['no'] not in asked:
          print(s['no'],
                s['fact'][:28])
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  with open('sheet.csv') as f:
      sheet = list(
          csv.DictReader(f))
  asked = {c['id'] for c in cases
           if c['source'] == 'desk'}
  for s in sheet:
      if s['no'] not in asked:
          print(s['no'],
                s['fact'][:28])
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  with open('sheet.csv') as f:
      sheet = list(
          csv.DictReader(f))
  asked = {c['fact'] for c in cases
           if c['source'] == desk}
  for s in sheet:
      if s['no'] not in asked:
          print(s['no'],
                s['fact'][:28])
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
      if s['no'] not in asked:
          print(s['no'],
                s['fact'])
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
      if s['no'] not in asked:
          print(s['no'],
                s['fact'][:27])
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
      if s['no'] not in asked:
          print(s['fact'][:28])
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  with open('sheet.csv') as f:
      sheet = list(
          csv.DictReader(f))
  asked = {c['fact'] for c in cases
           if c['source'] = 'desk'}
  for s in sheet:
      if s['no'] not in asked:
          print(s['no'],
                s['fact'][:28])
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
  for c in cases:
      if c['source'] == 'desk':
          print(c['id'],
                c['question'][:28])
expect:
  3 The drawbridge goes up at 18
  11 The cook cannot promise food
  13 In a storm the tower is clos
coach: \bs\[['"]source => `s` is a fact of the sheet, and a fact has no source. The cases have one, where `asked` is made.
coach: ==\s*['"]made => That takes the questions that Yusra made up. The guests' own have the source `desk`.
coach: source['"]\]\s*==\s*['"](?!desk['"]) => No case has that source. In the file the word is `desk`, in small letters.
coach: ==\s*desk\b => `desk` is a text here, so it needs quote marks.
coach: \[['"]kind['"]\] => `kind` says what sort of question it is. Who asked it stands in `source`.
coach: asked\s*=\s*\{\s*c\[['"]id => This collects the ids of the questions. The number of the fact stands in `c['fact']`.
coach: ^(?![\s\S]*\bnot\b)[\s\S]*\bin\s+asked => This takes the facts that somebody did ask about. You want the ones that are left over.
coach: ^(?![\s\S]*source) => All 60 cases count here, and together they cover every fact. Take only those whose source is `desk`.
coach: asked:\s*print\(\s*s\[['"]fact => The number of the fact goes in front of its text.
coach: asked:\s*print\((?![\s\S]*\[0?:28\]) => Cut each text behind 28 signs, with `[:28]`, as at the start.
syntax: \b(if|while)\b[^\n=!<>]*[^=!<>\n]=(?!=) => One `=` stores a value. To compare, write two: `==`.
miss: Three facts are left over. For each: its number, and the start of its text.
hint: A set in braces can have an `if` at its end, as a list can.
```

The drawbridge, the nuts and the storm: these facts can hurt somebody, and no guest asked. So Yusra made up questions about them.

What it cannot tell: how often a question is really asked.

You can now write a case that another person can judge.

```checkpoint
choose: What does a case need beside its question?
  ( ) The answer that Herald gave | That comes later, and changes with each version.
  (x) What a good answer must hold | Yes. Without it you would nod at anything that sounds nice.
choose: No guest ever asked about the storm. Do you leave it out?
  ( ) Yes, a test should be like the desk | Then nobody notices when Herald sends a guest up the tower in a storm.
  (x) No, a wrong answer there can hurt somebody | Yes. Make a question up, and mark it as made up.
```

## Cover the odd ones {#cases.grid}

"It knows when we open," says Edmund. "So it works." So does a bridge, as long as only the cat crosses it. Yusra sorts her questions into three kinds.

```file name=cases.csv ids=Q14,Q21,Q46 fields=question
```

- `plain`: the sheet has the answer, as for Q14.
- `tricky`: there is a catch, such as a wrong idea, two things at once, a spelling mistake or a limit. In Q21 children pay less, but only up to 15.
- `unknown`: the sheet is silent, as in Q46. The right answer is "I do not know".

A question right at the border, such as Q21, is an [[edge-case|edge case]]. They are rare at the desk, and tools stumble over them. The 60 cases stand in an SQL table, too:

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

### Draw a grid

Put the topics down the side and the kinds across. How many of the squares hold a question? That is the [[coverage]] of your set.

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
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain
  FROM cases
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  GROUP BY topic
  HAVING source = 'desk'
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    COUNT(kind = 'plain') AS plain,
    COUNT(kind = 'tricky') AS tricky,
    COUNT(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    COUNT(CASE WHEN kind = 'plain' THEN 1 ELSE 0 END) AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    COUNT(*) AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    kind, COUNT(*)
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic, kind
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic, kind
  ORDER BY topic;
reject:
  SELECT source, kind,
    COUNT(*) AS n
  FROM cases
  WHERE source = 'desk'
  GROUP BY source, kind
  ORDER BY source, kind;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'made'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'Desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'desk' AND kind = 'plain'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = tricky) AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'Unknown') AS unknown
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY plain;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'desk'
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  GROUP BY topic
  WHERE source = 'desk'
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown,
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
expect:
  access | 5 | 0 | 0
  animals | 2 | 1 | 0
  food | 3 | 2 | 0
  hours | 5 | 3 | 0
  other | 2 | 3 | 0
  prices | 5 | 1 | 1
syntax: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy][\s\S]*[Ww][Hh][Ee][Rr][Ee] => `WHERE` stands in front of `GROUP BY`: first choose the rows, then make the groups.
syntax: ,\s*[Ff][Rr][Oo][Mm]\b => No comma goes behind the last column, in front of `FROM`.
syntax: [\w)]\s+[Ss][Uu][Mm]\s*\( => Between two columns goes a comma.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*(kind|[Cc][Aa][Ss][Ee][^)]*[Ee][Ll][Ss][Ee]) => `COUNT` counts a 0 as well as a 1, so it counts every question of the topic. `SUM` adds the ones.
coach: kind\s*=\s*[A-Za-z] => A kind is a text, so it needs quote marks, as `'plain'` has.
coach: kind\s*=\s*'(?!(plain|tricky|unknown)') => The three kinds are written in small letters: plain, tricky, unknown.
coach: ^(?![\s\S]*tricky)[\s\S]*[Bb][Yy]\s+topic\s*,\s*kind => In this form a square with nothing in it has no row at all, so nobody sees the hole. Make three columns.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]\s+(topic\s*,|kind|source) => The task wants one row for each topic, so group by `topic` alone.
coach: source\s*=\s*'made' => Those are the questions that Yusra made up. The guests' own have the source `desk`.
coach: source\s*=\s*'(?!desk') => No case has that source. In the table the word is `desk`, in small letters.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => All 60 cases count here. Keep the rows of the guests with `WHERE`.
coach: cases\s+[Ww][Hh][Ee][Rr][Ee][^;]*\bkind\s*= => This `WHERE` throws out whole kinds before anything is counted. Ask it about the source only.
coach: ^(?![\s\S]*[Gg][Rr][Oo][Uu][Pp]) => Without `GROUP BY topic`, all questions of the guests land in one row.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*\*\s*\)(?!\s*[Ff][Ii][Ll]) => `COUNT(*)` counts all questions of a topic. For one kind, add up its ones with `SUM`.
coach: ^(?![\s\S]*tricky)(?![\s\S]*unknown) => Two of the three columns are missing. Each has a `SUM` of its own.
coach: ^(?![\s\S]*tricky)|^(?![\s\S]*unknown)|^(?![\s\S]*plain) => One of the three columns is missing. Each kind has a `SUM` of its own.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?!topic) => The name of the topic goes in front of the three numbers.
coach: '(tricky|unknown)'[\s\S]*'plain'|'unknown'[\s\S]*'tricky' => The three numbers have an order: plain, tricky, unknown.
coach: [Oo][Rr][Dd][Ee][Rr]\s+[Bb][Yy]\s+(?!(topic|1)\s*;?\s*$) => The topics go in the order of the alphabet, so sort by `topic`.
miss: Six rows, one for each topic, with four columns each. The holes show as 0.
hint: In SQLite a test gives 1 or 0. So `SUM(kind = 'plain')` counts the rows that pass it.
```

Six of the 18 squares are empty, five of them `unknown`. That is where a tool begins to invent. So Yusra added 11 unknown questions, and Herald's first version [[made-up-answer|made something up]] for 7 of all 12. An AI may write questions, too, but a person still reads each one.

### A list of wishes

A grid is no fair sample, for Yusra chose how many odd questions go in. So its share of good answers is not the share at the desk. For that, draw real questions by lot, or give each kind its weight, as in <<sec:data:quality.sample>>.

What it cannot tell: the squares that nobody thought of.

You can now find the holes in a test set.

```checkpoint
choose: Why does the empty square for food and `unknown` need a case?
  (x) Made-up answers live there | Yes. As long as it is empty, you will not see one.
  ( ) Every square needs the same number | It does not. But none should stay empty.
choose: In your grid half of the questions are tricky, at the desk one in ten. Is the pass rate of the grid the one of the desk?
  ( ) Yes, they are real questions | Even so, the tricky ones count five times as much.
  (x) No, the mixture is another one | Yes. Give each kind its weight first.
```

## Change one thing {#cases.twins}

Sometimes nobody can tell you the right answer. You can test all the same. Ask twice, change one thing, and compare. That is a [[twin-test|twin test]].

Before you ask, write down a promise:

- `stay`: the change must not matter, such as a name or a "please".
- `move`: the change must matter, such as Monday for Tuesday.

Books call the first kind an invariance test, and the second a directional test.

```python body id=two-twins
import csv
with open('twins.csv') as f:
    twins = list(
        csv.DictReader(f))
for t in [twins[0], twins[6]]:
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

Both pairs keep their promise. Now find the ones that do not. In the task, `same` is True or False, and so is `t['promise'] == 'stay'`. Two such values can be compared, too, with `==` and `!=`.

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
  ['before']
reject:
  print('T04 stay')
  print('   Tom, Fatima')
  print('T06 move')
  print('   a child of 8, a child of 4')
  print('T10 move')
  print('   up the tower, with a dog')
reject:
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
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      if same:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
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
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      if not same and t['promise'] == 'stay':
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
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
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      stay = t['promise'] == 'stay'
      if same != t['promise']:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      stay = t['promise'] == 'stay'
      if not same and not stay:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      stay = t['promise'] == 'stay'
      if stay and same:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      stay = t['promise'] == 'stay'
      if same or stay:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      stay = t['promise'] == 'stay'
      if same:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      stay = t['promise'] == 'move'
      if same != stay:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      stay = t['promise'] == 'Stay'
      if same != stay:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      stay = t['promise'] == stay
      if same != stay:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      stay = t['promise'] = 'stay'
      if same != stay:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['changed'])
      stay = t['promise'] == 'stay'
      if same != stay:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
reject:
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
reject:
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
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      stay = t['promise'] == 'stay'
      if same != stay:
          print(t['id'])
          print('  ', t['changed'])
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              = t['after'])
      stay = t['promise'] == 'stay'
      if same != stay:
          print(t['id'],
                t['promise'])
          print('  ', t['changed'])
expect:
  T04 stay
     Tom, Fatima
  T06 move
     a child of 8, a child of 4
  T10 move
     up the tower, with a dog
syntax: before['"]\]\s*=(?!=)|\b(if|while)\b[^\n=!<>]*[^=!<>\n]=(?!=) => One `=` stores a value. To compare, write two: `==`.
coach: promise['"]\]\s*=(?!=) => One `=` stores a value, and here it writes over the promise. To compare, write two: `==`.
coach: ==\s*t\[['"]changed => Compare the two answers, `before` and `after`. What was `changed` belongs to the question.
coach: same\s*[!=]=\s*t\[['"]promise['"]\] => `same` is True or False, and the promise is a word, so they are never equal. First ask `t['promise'] == 'stay'`.
coach: promise['"]\]\s*[!=]=\s*(stay|move)\b => The promise is a text, so the word needs quote marks.
coach: promise['"]\]\s*[!=]=\s*['"](?!(stay|move)['"]) => The two promises are written `stay` and `move`, in small letters.
coach: stay\s*=\s*t\[['"]promise['"]\]\s*==\s*['"]move => `stay` is True here if the promise is `move`. Compare with the word `stay`.
coach: \n {4}print\(\s*['"]  ['"] => The second `print` stands outside the `if`, so it runs for every pair. Move it in again.
coach: same\s*==\s*stay|stay\s*==\s*same => This takes the pairs that keep their promise. You want the others.
coach: if\s+(stay\s+and\s+not\s+same|not\s+same\s+and\s+(stay|t\[['"]promise['"]\]\s*==\s*['"]stay['"])|t\[['"]promise['"]\]\s*==\s*['"]stay['"]\s+and\s+not\s+same)\s*: => This asks for one way to break a promise: the answers differ and should be the same. There is a second way, for `move`.
coach: if\s+(not\s+stay\s+and\s+same|same\s+and\s+(not\s+stay|t\[['"]promise['"]\]\s*==\s*['"]move['"])|t\[['"]promise['"]\]\s*==\s*['"]move['"]\s+and\s+same)\s*: => This asks for one way to break a promise: the answers are the same and should differ. There is a second way, for `stay`.
coach: if\s+(not\s+same\s+and\s+not\s+stay|not\s+stay\s+and\s+not\s+same|same\s+and\s+stay|stay\s+and\s+same)\s*: => These pairs did what they promised. Look for the ones that did not.
coach: if\s+(not\s+)?(same|stay)\s+or\b => `or` is content with one of the two. A promise is broken only if what came does not fit what was promised.
coach: ^(?![\s\S]*promise['"]\]\s*[=!]=) => The `if` does not ask about the promise yet. For `move` it is right that the answers differ.
coach: ^(?![\s\S]*\bif\b[\s\S]*\bif\b)[\s\S]*if\s+(not\s+)?(same|stay)\s*: => The `if` asks only one of the two things. It needs both: `same`, and what was promised.
coach: ^(?![\s\S]*print\(\s*t\[['"]id['"]\],\s*t\[['"]promise['"]\]\s*\)\s*print\(\s*['"]  ['"],\s*t\[['"]changed) => Leave both `print` lines as they were: the id with the promise, and below them what was changed.
miss: Three pairs break their promise. For each: its id, `stay` or `move`, and what was changed.
hint: There are two ways to break it: same and `move`, or not the same and `stay`.
```

Two of the three did not notice the change. A child under 5 comes in for free, and a dog may not go up the tower. The third is the serious one. Somebody wants to work at the castle, which Mrs Flagg runs:

```file name=twins.csv ids=T04 fields=changed,before,after
```

Tom gets a yes, and Fatima gets doubts. If that comes again, it is [[bias]] in its simplest form: people are treated differently for something that must not matter. One pair, asked once, is a reason to look, and no proof. Ask it ten times, and with more names. Twelve pairs without a difference would prove little, too.

### With a real tool

A real tool words each answer anew. So compare what counts: the yes or no, the price or the time. And for `move`, any other text passes here, so look whether the new answer is right.

What it cannot tell: whether either answer is right.

You can now test a tool without knowing the right answer.

```checkpoint
choose: "What does an adult pay?" becomes "What does a child pay?" What do you promise?
  ( ) `stay` | Then a tool that gives everybody the same price would pass.
  (x) `move` | Yes. The price must change.
choose: Both twins get the same wrong answer, and the promise was `stay`. Does the test see it?
  ( ) Yes, a wrong answer breaks the promise | The promise was only that they are the same.
  (x) No, they agree | Yes, that is the gap in this test. Cases with an expected answer must find it.
```

## It has seen the question {#cases.leak}

The Professor, a raven, would pass any quiz of the castle. He has carried off the answers.

A tool can have seen the answers, too. In front of each question, Herald gets a [[prompt]], the text that says what it has to do. For version 3 it also shows four questions with good answers. In the first draft, three of the four came from the test set. That is a [[leak]]: the test asks what the tool was shown a moment ago, and the score looks too good.

```widget predict id=p-one-is-in-both
lang: python
title: Better, or known?
prompt: A tool gets 20 questions. It has seen 10 of them with their answers, and gets those right. It gets half of the others right. What does the test say, as a share?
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

### Look for copies

Two texts can be the same question and still not be equal:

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

Small letters alone are not enough. The question mark is still there, and so is the wide gap. So clean both texts in the same way first. And remember that <<sec:python:ama.strings|a text never changes>>: `text.lower()` hands you a new one, so put that back into `text`.

```widget cell id=seen-before
lang: python
title: Which questions were shown?
task: The first draft of the new prompt held four examples. Finish `plain`: small letters, no question mark, one space between words. The program tries it on one question. Then it finds the test questions that stand in the prompt, and counts the rest.
code:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      return text
  print(plain('Is  it FREE?'))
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
  print(plain('Is  it FREE?'))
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
  print(plain('Is  it FREE?'))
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
  plain(c['question'])
reject:
  print('is it free')
  print('Q24 shown')
  print('Q34 shown')
  print('Q57 shown')
  print('57 are left')
reject:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      return text
  print(plain('Is  it FREE?'))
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
reject:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      return text
  print(plain('Is  it FREE?'))
  shown = {plain(e)
           for e in examples}
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  left = 0
  for c in cases:
      asked = c['question'].lower()
      if asked in shown:
          print(c['id'], 'shown')
      else:
          left = left + 1
  print(left, 'are left')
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
  print(plain('Is  it FREE?'))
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
  print(plain('Is  it FREE?'))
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
      return ' '.join(text.split(' '))
  print(plain('Is  it FREE?'))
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
  print(plain('Is  it FREE?'))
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
  print(plain('Is  it FREE?'))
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
reject:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      text = text.lower()
      text.replace('?', '')
      return ' '.join(text.split())
  print(plain('Is  it FREE?'))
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
reject:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      text = text.upper()
      text = text.replace('?', '')
      return ' '.join(text.split())
  print(plain('Is  it FREE?'))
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
reject:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      text = text.title()
      text = text.replace('?', '')
      return ' '.join(text.split())
  print(plain('Is  it FREE?'))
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
      return ''.join(text.split())
  print(plain('Is  it FREE?'))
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
      return text.replace(' ', '')
  print(plain('Is  it FREE?'))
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
      text = ' '.join(text.split())
  print(plain('Is  it FREE?'))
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
      print(' '.join(text.split()))
  print(plain('Is  it FREE?'))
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
reject:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      return text.lower()
      text = text.replace('?', '')
      return ' '.join(text.split())
  print(plain('Is  it FREE?'))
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
      return text.split()
  print(plain('Is  it FREE?'))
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
reject:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      text = text.lower
      text = text.replace('?', '')
      return ' '.join(text.split())
  print(plain('Is  it FREE?'))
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
reject:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      text = text.lower()
      text = ' '.join(text.split())
      return text.replace('?', '!')
  print(plain('Is  it FREE?'))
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
expect:
  is it free
  Q24 shown
  Q34 shown
  Q57 shown
  57 are left
coach: def plain\(text\):\s*\n\s*return text\s*\n => `plain` gives the text back as it is, so only an exact copy is found.
coach: \.(lower|casefold|split|strip)\b(?!\s*\() => A method works only with brackets behind it, as in `text.lower()`.
coach: ^(?![\s\S]*\breturn\b) => `plain` hands nothing back. Its last line must be a `return`.
coach: def plain\(\w+\):[\s\S]*\n {4}return[^\n]*\n+ {4}\S => `return` ends the function at once, so the lines below it never run.
coach: \n\s*text\.(lower|casefold|replace|split|strip)\( => A text does not change itself. Put the new one back, as in `text = text.lower()`.
coach: return\s+text[^\n]*\.split\(\s*\)\s*\n => `split` gives a list of words. Join them again with one space.
coach: \.(upper|title|capitalize|swapcase)\( => The task wants small letters. `lower()` makes them.
coach: (''|"")\.join|replace\(\s*(' '|" ")\s*,\s*(''|"")\s*\) => This takes every space away, and the words stick together. One space must stay.
coach: ^(?![\s\S]*(lower|casefold)\() => Capital letters still make a difference. Make all letters small.
coach: ^(?![\s\S]*(['"]\?['"]|\[\?\]|\\\?)) => The question mark still makes a difference: `cheques` is not `cheques?`.
coach: replace\(\s*['"]\?['"]\s*,\s*['"][^'"] => In place of the question mark goes nothing at all: `''`, two quote marks with nothing between them.
coach: split\(\s*['"] ['"]\s*\) => `split(' ')` cuts at every single space, so two spaces leave an empty word. Leave the brackets empty.
coach: ^(?![\s\S]*(split\(\)|['"]  ['"]|\\s)) => Between two words there may still be two spaces. `' '.join(text.split())` leaves one.
miss: First the line `is it free`, then the three questions that were shown, and last how many are left.
hint: `text.lower()` and `text.replace(a, b)` give a new text back. Put it into `text` again.
hint: `text.split()` without anything in the brackets cuts at one or more spaces.
```

Three were shown, and 57 are left. Yusra put other examples into the prompt before the test began, about things that none of the 60 asks. So the scores in this course are clean. The new examples are in <<sec:evals:compare.one>>.

### The same trouble in the large

A [[benchmark]] is a public test set, on which everybody can measure a tool. But what is public can also get into the texts from which a model learns. Then a high score may be memory. And it never asks about your drawbridge. A model that knows its lessons by heart, and fails on new ones, is [[overfitting|overfitted]].

What it cannot tell: a question that means the same in other words. "Whose idea was this castle?" slips past `plain`.

You can now find test questions in a prompt, even in another spelling.

```checkpoint
choose: A model got 90 of 100 on a public benchmark. Is that enough for Herald?
  ( ) Yes, 90 is a lot | It says nothing about your sheet, and the model may know the questions.
  (x) No, test it on questions about the castle | Yes. And on ones that it cannot have seen.
choose: Where may an example for the prompt come from?
  ( ) From the test set, if it is a good one | Then it is no test question any more.
  (x) From anywhere but the test set | Yes. Compare the texts, to be sure.
```

## Some stay in the drawer {#cases.locked}

Mrs Flagg's keys always need one more try, and so do prompts. After twenty tries, one version is on top. Is it better?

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

Here twenty versions, all equally good, get 50 questions each. `random.random()` draws a number between 0 and 1. So `luck < 0.7` is True about 7 times in 10, and True counts as 1. The first version has 0.68. The best has 0.82, and is no better than the rest. Whoever picks the winner picks luck, too, as in <<sec:data:quality.cost|choosing a limit>>.

### Two parts

So divide the questions before you begin:

- The [[development-set|development set]] lies on the desk. Look at the mistakes and mend the prompt, as often as you like.
- The [[locked-set|locked set]] goes into the drawer. Open it once, at the end. Many books call only this part the test set.

Our 60 questions lie on the desk: versions 3 and 4 were made while Yusra looked at them. The drawer holds 40 newer ones, and is opened in <<sec:evals:decide.again>>.

### Families stay together

"When do you open?" and "When do you close?" stand on one fact. Mend the prompt for one, and you have mended it for the other. So all questions about a fact are a family, and go into one part. An unknown question is a family of its own. Practise the cut on the 60: `[::3]` takes every third thing of a list, from the first on.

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
  drawer = cases[::3]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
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
  drawer = cases[::3]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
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
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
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
  kept = families[:20]
  drawer = [c for c in cases
            if family(c) in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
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
  kept = families[::2]
  drawer = [c for c in cases
            if family(c) in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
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
  kept = families[3]
  drawer = [c for c in cases
            if family(c) in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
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
  kept = families[3::3]
  drawer = [c for c in cases
            if family(c) in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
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
            if c in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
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
  drawer = [c for c in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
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
            if family(c) in families]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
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
  kept = {family(c)
          for c in cases[::3]}
  drawer = [c for c in cases
            if family(c) in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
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
  drawer = sorted(cases,
      key=family)[::3]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        len(split))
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
            if family(c) in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(drawer), len(rest),
        split)
expect:
  26 34 0
coach: drawer\s*=\s*families => This puts the names of families into the drawer. It must hold the questions that belong to them.
coach: for\s+c\s+in\s+(?!cases\b|drawer\b|rest\b)\w+ => That list holds names of families, such as `fact 3`. Go through `cases`, and ask each one for its family.
coach: families\[\s*[1-9]\d*\s*:\s*:\s*3\s*\] => Every third family, that is right. But begin with the first one: `families[::3]`.
coach: families\[\s*0?\s*:\s*\d+\s*\] => This takes the families at the front, one behind the other. Every third is `[::3]`.
coach: families\[\s*0?\s*:[^\]]*:\s*(?!3\b)\d+\s*\] => The number behind the second colon says how far to step. Every third needs a 3.
coach: families\[\s*\d+\s*\] => That is the name of a single family. Every third is `[::3]`.
coach: if\s+(c|c\[['"]\w+['"]\])\s+in\s+(?!drawer\b|rest\b)\w+ => The families have names such as `fact 3`. For a case, `family(c)` gives that name.
coach: sorted\(\s*cases => Sorting brings a family together, and every third question still tears it apart. Choose from `families` first.
coach: drawer\s*=\s*cases\[ => This chooses single questions, and tears the families apart. Choose from `families` first.
coach: in\s+cases\[\s*:\s*:\s*3 => This starts from every third question, and then takes the whole family of each. Start from the list `families`.
coach: in\s+families\s*\] => Each case has its family in that list. First make a shorter one, with every third family.
coach: drawer[^\n]*\n?[^\n]*not\s+in\s+(?!drawer) => This keeps every third family outside, and puts all the others into the drawer. Turn it round.
coach: ^(?![\s\S]*len\(\s*split) => The last number says how many families are split: `len(split)`.
miss: Three numbers: questions in the drawer, questions outside, and families that are in both. The last one must be 0.
hint: First a list of every third family. Then a list of the cases whose family stands in it.
```

The drawer holds 26 and not 20, for families differ in size.

### When a model is trained

Then three parts are usual: one to learn from, a [[validation-set|validation set]] to choose with, and one to test once. With few data, [[cross-validation|cross-validation]] helps: cut them into five parts, hold out each part once, and average the five scores.

What it cannot tell: anything any more, once you have used the drawer to choose.

You can now keep a part of the test for the end.

```checkpoint
choose: You opened the drawer, changed the prompt, and opened the drawer again. What is it now?
  ( ) Still a locked set | You have looked at it, and chosen by it.
  (x) A part of the development set | Yes. For a clean number you need new questions.
choose: Why does a whole family go into one part?
  (x) Two questions about one fact are nearly one question | Yes. Else the drawer holds what you have mended already.
  ( ) So that both parts are equally large | They hardly ever are.
```

## How many are enough? {#cases.size}

"Thirty questions, thirty good answers," says Edmund. "It never makes a mistake." Does it?

Take a tool that errs in 3 of 100 answers. The chance that one answer is good is 0.97. For two in a row it is 0.97 times 0.97. For a hundred in a row it is `0.97 ** 100`.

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

With 30 questions, this tool looks perfect in 4 tests of 10. With 100 it still does in about 1 of 20. (The last 0.0 is rounded: it is tiny, and not nothing.)

### The rule of three

So no mistake in 100 answers still leaves room for 3 in 100. That is the [[rule-of-three|rule of three]]: divide 3 by the number of cases.

```widget predict id=p-thirty-good-ones
lang: python
title: Thirty out of thirty
prompt: A tool gave 30 good answers of 30. Its real share of bad ones may still be as high as what?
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

The rule fits from about 30 cases on, and only if you saw no mistake at all. If you saw one, take <<sec:data:quality.range|the range>>. And it speaks only about questions like the ones you asked.

### The other way round

How many questions do you need, to be nearly sure to meet a mistake? "Nearly sure" means a chance of 0.95 here.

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
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      if 1 - (1 - p) ** n < 0.95:
          n = n + 1
      print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while 1 - p ** n < 0.95:
          n = n + 1
      print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while 1 - (1 - p) ** n < 0.5:
          n = n + 1
      print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while 1 - (1 - p) ** n < 0.99:
          n = n + 1
      print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while 1 - (1 - p) ** n < 0.05:
          n = n + 1
      print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while 1 - (1 - p) ** n > 0.95:
          n = n + 1
      print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while (1 - p) ** n > 0.95:
          n = n + 1
      print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      n = round(3 / p)
      print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      n = round(1 / p)
      print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while n * p < 0.95:
          n = n + 1
      print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while 1 - (1 - p) ** n < 0.95:
          n = n + 10
      print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while 1 - (1 - p) ** n < 0.95:
          n = n + 1
          print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      for n in range(1, 100):
          if 1 - (1 - p) ** n >= 0.95:
              print(p, n)
              break
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while 1 - (1 - p) ** n < 0.95
          n = n + 1
      print(p, n)
expect:
  0.1 29
  0.05 59
  0.01 299
syntax: (while|if)\b[^\n:]*(\n|$) => A line with `while` or `if` ends with a colon.
coach: 1\s*-\s*p\s*\*\* => `p ** n` is the chance to see the mistake every time. You want the chance to miss it every time, `(1 - p) ** n`.
coach: \b3\s*/\s*p => That is the short rule turned round, and it comes out a little too high. Let the loop find the smallest `n`.
coach: \b1\s*/\s*p => Ten answers for one mistake in ten: that is the average. In one of three such samples you see none.
coach: \bn\s*\*\s*p|\bp\s*\*\s*n => `n * p` says how many mistakes to expect on average. You want the chance to see at least one.
coach: 1\s*-\s*\(\s*1\s*-\s*p\s*\)\s*\*\*\s*n\s*<=?\s*0?\.05 => 0.05 is what is left for missing it. This line works out the chance to see it, so its limit is 0.95.
coach: [<>]=?\s*0?\.(?!(95|05)\b)\d+ => The task asks for 0.95. Another number stands there.
coach: while\s*[(]?\s*\(\s*1\s*-\s*p\s*\)\s*\*\*\s*n\s*[<>]=?\s*0?\.95 => `(1 - p) ** n` is the chance to miss it every time. Put `1 -` in front, and go on while that is below 0.95.
coach: while[^\n]*>=?\s*0?\.95 => `while` goes on as long as its test is True. Go on while the chance is still below 0.95.
coach: while[^\n]*\n(\s+)n\b[^\n]*\n\1print => `print` stands inside the loop, so every try gets a line. Move it one step back.
coach: \bn\s*(\+=\s*|=\s*n\s*\+\s*)(?!1\b)\d+ => The loop jumps over some numbers. Add 1 each time, to find the smallest `n`.
coach: ^(?![\s\S]*while)[\s\S]*\bif\b[^\n]*\n\s*n\s*(\+=|=\s*n) => An `if` adds 1 once. Go on until the chance is big enough: that is a `while`.
miss: Three lines: `p`, and the smallest number of answers. The first is below 30.
hint: `while` does the same as `if`, but it asks again after each round.
```

If one answer in a hundred is bad, that takes 299 questions. So few cases, read well, show what goes wrong. Only many show how often.

### Doubt yourself, too

In one study of ten well-known public test sets, at least 3.3 percent of the expected answers were wrong on average. So if the tool and your expected answer differ, doubt both. Cross out a case only with a reason written down, and then for all versions.

What it cannot tell: anything about questions of another kind.

You can now say what a number of cases can show.

```checkpoint
choose: 100 answers of 100 were good. What do you say?
  ( ) The tool makes no mistakes | You have not seen one. That is less.
  (x) Up to 3 bad ones in 100 would still fit | Yes. That is 3 divided by 100.
choose: One answer in a hundred is bad. You ask 100 questions. Will you see it?
  ( ) Surely | The chance is 63 in 100.
  (x) Perhaps | Yes. To be nearly sure, ask 299.
```

## Letters for Squire {#cases.workshop}

Squire is the castle's second AI tool. It turns letters from groups into records: the day, the number of people, and lunch or not. In `squire.csv` stand 24 letters. Beside each stands what it really says, and in `yusra` her mark for Squire's record.

```file name=squire.csv ids=L03 fields=letter,day,people,lunch,yusra
```

The groups come in three months. How many letters are there for each?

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

A day such as `2026-06-18` is a text. Places 5 and 6 hold the month, and `[5:7]` cuts it out.

August has only two. Draw the grid of <<sec:evals:cases.grid>>, with the months down the side and lunch across. In the task, `yes = no = 0` sets two counters to 0 in one line.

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
              lunch = r['lunch']
              if lunch == 'yes':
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
  ['lunch']
reject:
  print('06 6 6')
  print('07 6 4')
  print('08 0 2')
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['day'][5:7] == month:
              yes = yes + 1
      print(month, yes, no)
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
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['day'][5:7] == month:
              if r['lunch'] == 'yes':
                  yes = yes + 1
      print(month, yes, no)
reject:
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
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['day'][5:7] == month:
              if r['lunch'] == 'yes':
                  yes = yes + 1
          if r['lunch'] == 'no':
              no = no + 1
      print(month, yes, no)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['day'][5:7] == month and r['lunch'] == 'yes':
              yes = yes + 1
          else:
              no = no + 1
      print(month, yes, no)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['day'][5:7] == month:
              if r['lunch'] == 'no':
                  yes = yes + 1
              else:
                  no = no + 1
      print(month, yes, no)
reject:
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
      print(month, no, yes)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['day'][5:7] == month:
              if r['lunch'] == 'Yes':
                  yes = yes + 1
              else:
                  no = no + 1
      print(month, yes, no)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['day'][5:7] == month:
              if r['lunch'] == True:
                  yes = yes + 1
              else:
                  no = no + 1
      print(month, yes, no)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['day'][5:7] == month:
              if r['lunch']:
                  yes = yes + 1
              else:
                  no = no + 1
      print(month, yes, no)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['day'][5:7] == month:
              if r['lunch'] == yes:
                  yes = yes + 1
              else:
                  no = no + 1
      print(month, yes, no)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['day'][6:8] == month:
              if r['lunch'] == 'yes':
                  yes = yes + 1
              else:
                  no = no + 1
      print(month, yes, no)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['day'][5:7] == month:
              if 'lunch' in r['letter']:
                  yes = yes + 1
              else:
                  no = no + 1
      print(month, yes, no)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['day'][5:7] == month:
              if 'true' in r['output']:
                  yes = yes + 1
              else:
                  no = no + 1
      print(month, yes, no)
reject:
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
expect:
  06 6 6
  07 6 4
  08 0 2
coach: yes\s*=\s*no\s*=\s*0\s*\n\s*for\s+month => The counts go on from one month to the next. Set them back to 0 for each month.
coach: ^(?![\s\S]*==\s*month) => The test for the month is gone, so every month counts all 24 letters.
coach: \[(?!5:7\])\d*:\d*\] => The month stands in places 5 and 6 of the day, so take `[5:7]`.
coach: r\[['"]letter['"]\] => Nearly every letter has the word lunch in it, also one that wants none. What it means stands in the column `lunch`.
coach: r\[['"]output['"]\] => `output` is what Squire wrote, mistakes included. What the letter says stands in the column `lunch`.
coach: ^(?![\s\S]*lunch) => All letters of a month land in the first number. Ask whether `r['lunch']` is `'yes'`.
coach: ==\s*(yes|no)\b => Without quote marks, `yes` is your own counter. The word in the file needs them: `'yes'`.
coach: ==\s*(True|False)\b => The column `lunch` holds the word `yes` or `no`, not True or False.
coach: lunch['"]\]\s*[!=]=\s*['"](?!(yes|no)['"]) => In the file the two words are `yes` and `no`, in small letters.
coach: (if|and)\s+r\[['"]lunch['"]\]\s*(:|and) => A text with signs in it counts as True, so `'no'` does, too. Compare it with `'yes'`.
coach: if[^\n]*month\s+and[^\n]*\n[^\n]*\n\s*else => This `else` takes every letter that fails one of the two tests, so letters of the other months, too. Ask for the month alone first.
coach: ['"]no['"]\s*:\s*yes => Here `yes` goes up for a letter without lunch. Turn the two round.
coach: \n( +)if[^\n]*month\s*:[\s\S]*\n\1else => This `else` belongs to the test for the month, so it counts letters of the other months. Move it one step in.
coach: \n( +)if[^\n]*month\s*:[\s\S]*\n\1if(?![^\n]*month)[^\n]*lunch => The last `if` stands outside the test for the month, so it counts letters of the other months, too. Move it one step in.
coach: ^(?![\s\S]*\bno\s*(=\s*no\s*\+|\+=)) => `no` must go up by 1 for each letter without lunch. An `else` can do that.
coach: \n {8,}print\(\s*month => `print` stands inside the loop over the letters, so each letter gets a line. Move it one step back.
coach: print\(\s*month\s*,\s*no => The letters with lunch come first, so `yes` stands in front of `no`.
miss: Three lines: the month, then the letters with lunch, then those without.
hint: Inside the test for the month stands a second one, for the lunch.
```

No letter for August asks for lunch, and nobody had noticed. If Squire stumbles there, this test stays silent.

### Two old friends

The prompt of Squire shows two letters, each with its record. Both come from these 24. That is the leak of <<sec:evals:cases.leak>> again.

In the task, two texts in quote marks without a comma between them are one text. And `sum(...)` counts the records that passed, for True counts as 1.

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
needs: The ids were typed by hand. Let the program look for each letter in `shown`.
  in shown
needs: In this file as many records fail as pass, so the number alone proves nothing. Count those that have a `'pass'`.
  'pass'
reject:
  print('L03')
  print('L06')
  print('11 of 22')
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
      letter = r['letter']
      if r['id'] in ('L03', 'L06'):
          print(r['id'])
      else:
          left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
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
  good = sum(r['yusra'] == 'fail'
             for r in left)
  print(good, 'of', len(left))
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
      letter = r['letter']
      if letter in shown:
          print(r['id'])
      else:
          left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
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
      letter = r['letter'].lower
      if letter in shown:
          print(r['id'])
      else:
          left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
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
      letter = r['letter']
      letter.lower()
      if letter in shown:
          print(r['id'])
      else:
          left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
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
      letter = r['letter'].upper()
      if letter in shown:
          print(r['id'])
      else:
          left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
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
  print(good, 'of', len(rows))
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
      left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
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
          left.append(r)
      else:
          print(r['id'])
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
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
      if letter not in shown:
          print(r['id'])
      else:
          left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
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
          left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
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
      letter = r['id'].lower()
      if letter in shown:
          print(r['id'])
      else:
          left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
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
  good = sum(r['edmund'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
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
      letter = r['letter']
      if letter in shown.lower():
          print(r['id'])
      else:
          left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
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
      letter = r.lower()['letter']
      if letter in shown:
          print(r['id'])
      else:
          left.append(r)
  good = sum(r['yusra'] == 'pass'
             for r in left)
  print(good, 'of', len(left))
expect:
  L03
  L06
  11 of 22
coach: shown\.\w+\( => `shown` is a set of texts, and only a text can be made small. Change the letter instead.
coach: \br\.(lower|casefold) => `r` is a whole record. Take its letter first: `r['letter']`.
coach: \.(lower|casefold)\b(?!\s*\() => `lower` does its work only with brackets behind it: `lower()`.
coach: \n\s*(letter|r\[['"]letter['"]\])\.(lower|casefold)\(\)\s*\n => A text does not change itself. Store the small one under the name `letter`.
coach: \.(upper|title|capitalize)\( => The prompt has small letters only. `lower()` makes them.
coach: letter\s*=\s*r\[['"](?!letter) => That is another column. The text to look for stands in `r['letter']`.
coach: ^(?![\s\S]*(lower|casefold)\() => The prompt has small letters only, so make the letter small before you look for it.
coach: not\s+in\s+shown|in\s+shown\s*:\s*left\.append => The two branches have changed places. A letter that was shown gets its id printed, and all others go into `left`.
coach: \n {4}left\.append => This keeps every letter, also the two that were shown. Only the `else` may put one into `left`.
coach: print\(\s*r\[['"]id['"]\]\s*\)\s*left\.append => This puts the two shown letters into `left`. All the others belong there, behind an `else`.
coach: r\[['"](edmund|again|judge|second)['"]\] => The task asks for the marks of Yusra. They stand in the column `yusra`.
coach: for\s+\w+\s+in\s+rows\s*\) => This still counts the good marks of the two letters that you took out.
coach: of['"],\s*(24|len\(\s*rows) => Two letters are out, so they are no part of the test any more. Divide by those that are left.
miss: Two ids, then one line such as `7 of 9`.
hint: Compare both in the same form: `r['letter'].lower()`.
```

With the two letters it was 13 of 24, and without them it is 11 of 22. The score fell, and Squire is as good as before. The first number was too kind.

You can now look for holes and leaks in a test set for another kind of tool.

```checkpoint
choose: Which letter do you write next?
  (x) One for August, with lunch | Yes. That square is empty.
  ( ) One for June, with lunch | There are six of them already.
choose: Why does the score fall without the two letters?
  ( ) They were very hard | Both had passed.
  (x) Squire had seen them, with the answers | Yes. Two sure points are gone.
```
