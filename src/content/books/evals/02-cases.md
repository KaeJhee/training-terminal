## What a test case holds {#cases.case}

Before it: <<sec:evals:good.sure>> shows how a program opens our files. The tasks use Python's <<sec:python:ama.strings|text methods>>, <<sec:python:ama.while|while>>, <<sec:python:int.comprehensions|lists in one line>> and <<sec:python:int.sets|sets>>, and in SQL <<sec:sql:exp.conditional-counting|counting by a test>>. Fair samples are on <<sec:data:quality.sample|page 6.5 of Databases and Data Cleaning>>.

At Castle Drizzle it rains sideways, and visitors ask a lot. Herald, an AI tool in its fourth version, answers them from a sheet with 14 facts. All its answers in this course are invented and saved.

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
- `must`: the [[expected-answer|expected answer]] in its shortest form: a time, a price or a few words that have to be there
- `fact`: its number on the sheet, or 0 if the sheet is silent
- `source`: `desk` if a guest asked it, `made` if Yusra made it up
- `topic` and `kind`: see <<sec:evals:cases.grid>>

### Real questions first

For a week, Yusra wrote down what guests asked, without names and addresses (<<sec:evals:decide.safe|why?>>). Nobody makes up `wen is last toor`. But what did no guest ask?

In the task, the curly brackets make a set, so each fact stands in it once.

```widget cell id=never-asked
lang: python
title: What did nobody ask?
task: The guests asked 33 of the questions: their `source` is `desk`. Which facts of the sheet did none of them ask about? Print the number of each, and the first 28 signs of its text.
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
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  with open('sheet.csv') as f:
      sheet = list(
          csv.DictReader(f))
  asked = {c['fact'] for c in cases
           if source == 'desk'}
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
           if c[source] == 'desk'}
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
           if c.source == 'desk'}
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
           if c['Source'] == 'desk'}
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
  asked = {c['fact'] if c['source'] == 'desk'
           for c in cases}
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
           if c['topic'] == 'desk'}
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
           if 'desk' in c}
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
           if c == 'desk'}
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
           if cases['source'] == 'desk'}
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
           if 'source' == 'desk'}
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
           if c['source'] != 'desk'}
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
           if c['source']}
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
  asked = {c['source'] for c in cases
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
  asked = {c['fact'] for c in cases}
  for s in sheet:
      if s['no'] not in asked and c['source'] == 'desk':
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
           if c['fact'] != '3'}
  for s in sheet:
      if s['no'] not in asked:
          print(s['no'],
                s['fact'][:28])
expect:
  3 The drawbridge goes up at 18
  11 The cook cannot promise food
  13 In a storm the tower is clos
coach: \bs\[['"]source => `s` is a fact of the sheet, and a fact has no source. The cases have one, where `asked` is made.
coach: ^(?![\s\S]*\bsource\s*=[^=])[\s\S]*(\b(if|and|not)\s+|[\[(.]\s*)source\b|\[['"](Source|SOURCE|[Ss]ources)['"]\] => The source of a case is `c['source']`: square brackets, quote marks, small letters, no `s` at the end.
coach: ['"]desk['"]\s+in\s+c\b(?!\s*\[) => `in c` looks through the names of the columns, and `desk` is none of them. Ask what stands in one: `c['source'] == 'desk'`.
coach: \b(c|cases)\s*==|cases\[['"] => Ask one case, `c`, and only for its source: `c['source']`.
coach: (if|and)\s+['"]source['"]\s*== => That compares two words, and they are never the same. The source of a case is `c['source']`.
coach: !=\s*['"]desk => `!=` takes the questions that did not come from the guests. To take theirs, write `==`.
coach: \[['"](topic|fact|must|question|id)['"]\]\s*==\s*['"]desk => The word `desk` never stands in that column. Ask for `c['source']`.
coach: ==\s*['"]made => That takes the questions that Yusra made up. The guests' own have the source `desk`.
coach: source['"]\]\s*==\s*['"](?!desk['"]) => No case has that source. In the file the word is `desk`, in small letters.
coach: ==\s*desk\b => `desk` is a text here, so it needs quote marks.
coach: \[['"]kind['"]\] => `kind` says what sort of question it is. Who asked it stands in `source`.
coach: asked\s*=\s*\{\s*c\[['"](?!fact['"]) => `asked` must hold numbers of facts. For a case, that is `c['fact']`.
coach: if\s+c\[['"]source['"]\]\s*[})] => Every case has some source, so this test lets all of them in. Compare it with `'desk'`.
coach: asked\s*=\s*\{[^{}\n]*in\s+cases\s*\}[\s\S]*source => `asked` is made from all 60 cases here. The test for the source belongs into its braces, behind `cases`.
coach: ^(?![\s\S]*\bnot\b)[\s\S]*\bin\s+asked => This takes the facts that somebody did ask about. You want the ones that are left over.
coach: ^(?![\s\S]*source)(?![\s\S]*\bif\s+c\b) => All 60 cases count here, and together they cover every fact. Take only those whose source is `desk`.
coach: ^(?![\s\S]*source) => Nothing here asks who asked the question. That stands in `c['source']`.
coach: asked:\s*print\(\s*s\[['"]fact => The number of the fact goes in front of its text.
coach: asked:\s*print\((?![\s\S]*\[0?:28\]) => Cut each text behind 28 signs, with `[:28]`, as at the start.
syntax: \{[^{}]*\bif\b[^{}]*\bfor\b[^{}]*\} => In a set the `if` stands at the end, behind `for c in cases`.
syntax: \b(if|while)\b[^\n=!<>]*[^=!<>\n]=(?!=) => One `=` stores a value. To compare, write two: `==`.
miss: Three facts are left over. For each: its number, and the start of its text.
hint: A set in braces can have an `if` at its end, as a list can.
```

The drawbridge, the nuts and the storm: these can hurt somebody, and no guest asked. So Yusra made up questions about them.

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

"It knows when we open," says Edmund. "So it works." So does a bridge, if only cats cross it. Yusra sorts her questions into three kinds.

```file name=cases.csv ids=Q14,Q21,Q46 fields=question
```

- `plain`: the sheet has the answer, as for Q14.
- `tricky`: there is a catch. In Q21 children pay less, but only up to 15.
- `unknown`: the sheet is silent, as in Q46. The right answer is "I do not know".

A question right at the border of a rule, such as Q21, is an [[edge-case|edge case]]. They are rare, but tools often stumble over them. All 60, in an SQL table:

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

Put topics down the side and kinds across. How many squares hold a question? That is your [[coverage]].

```widget scene id=a-grid-of-cases
title: A grid shows what is missing
step: One box for each kind, one line for each topic. First the plain questions of the guests.
  object plain kind hours=5 prices=5 food=3
step: Then the tricky ones: a wrong idea in the question, a spelling mistake, two things at once.
  object plain kind hours=5 prices=5 food=3
  object tricky kind hours=3 prices=1 food=2 new
step: Last, what the sheet does not hold. A 0 is an empty square: no guest asked. So Yusra makes questions up.
  object plain kind hours=5 prices=5 food=3
  object tricky kind hours=3 prices=1 food=2
  object unknown kind hours=0 prices=1 food=0 new
```

In SQLite a test gives 1 for yes and 0 for no, so `SUM(kind = 'plain')` counts the plain questions.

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
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = desk
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = guests
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE sources = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kinds = 'tricky') AS tricky,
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
  WHERE topic = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE kind = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source <> 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(tricky) AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM('tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'plain') AS tricky,
    SUM(kind = 'plain') AS unknown
  FROM cases
  WHERE source = 'desk'
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(source = 'desk' AND kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(source = 'desk' AND kind = 'plain') AS plain
  FROM cases
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    COUNT(*) FILTER (WHERE kind = 'plain') AS plain,
    COUNT(*) FILTER (WHERE kind = 'tricky') AS tricky,
    COUNT(*) FILTER (WHERE kind = 'unknown') AS unknown
  FROM cases
  GROUP BY topic
  ORDER BY topic;
reject:
  SELECT topic,
    SUM(kind = 'plain') AS plain,
    SUM(kind = 'tricky') AS tricky,
    SUM(kind = 'unknown') AS unknown
  FROM cases
  WHERE source 'desk'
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
syntax: [Ss][Oo][Uu][Rr][Cc][Ee]\s+['"] => Between `source` and `'desk'` goes a `=`.
coach: \b(sources|kinds|topics)\b => The columns are called `topic`, `kind` and `source`, without an `s` at the end.
coach: \bsource\s*=+\s*[A-Za-z] => A source is a text, so it needs quote marks, as `'desk'` has.
coach: (topic|kind)\s*=\s*['"]desk['"] => The word `desk` stands in the column `source`, and in no other.
coach: [Ww][Hh][Ee][Rr][Ee]\s+['"] => A word alone is no question. `WHERE` has to ask for the source: `source = 'desk'`.
coach: source\s*(!=|<>)\s*['"]desk['"] => This keeps what is not from the desk. You want what is.
coach: [Ss][Uu][Mm]\s*\(\s*['"]?(plain|tricky|unknown)['"]?\s*\) => `SUM` adds up a test, so the whole test goes into its brackets, as in `SUM(kind = 'plain')`.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*(kind|[Cc][Aa][Ss][Ee][^)]*[Ee][Ll][Ss][Ee]) => `COUNT` counts a 0 as well as a 1, so it counts every question of the topic. `SUM` adds the ones.
coach: kind\s*=\s*[A-Za-z] => A kind is a text, so it needs quote marks, as `'plain'` has.
coach: kind\s*=\s*['"](?!(plain|tricky|unknown)['"]) => The three kinds are written in small letters: plain, tricky, unknown.
coach: ^(?![\s\S]*tricky)[\s\S]*[Bb][Yy]\s+topic\s*,\s*kind => In this form a square with nothing in it has no row at all, so nobody sees the hole. Make three columns.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]\s+(topic\s*,|kind|source) => The task wants one row for each topic, so group by `topic` alone.
coach: source\s*=\s*['"]made['"] => Those are the questions that Yusra made up. The guests' own have the source `desk`.
coach: source\s*=\s*['"](?!desk['"]) => No case has that source. In the table the word is `desk`, in small letters.
coach: ^(?![\s\S]*[^(\s]\s+[Ww][Hh][Ee][Rr][Ee])(?![\s\S]*[Ss][Uu][Mm]\s*\([^)]*source) => All 60 cases count here. Keep the rows of the guests with `WHERE`.
coach: ^(?![\s\S]*[^(\s]\s+[Ww][Hh][Ee][Rr][Ee]) => Ask for the source once, for all three columns: `WHERE source = 'desk'`, behind `FROM cases`.
coach: cases\s+[Ww][Hh][Ee][Rr][Ee][^;]*\bkind\s*= => This `WHERE` throws out whole kinds before anything is counted. Ask it about the source only.
coach: ^(?![\s\S]*[Gg][Rr][Oo][Uu][Pp]) => Without `GROUP BY topic`, all questions of the guests land in one row.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*\*\s*\)(?!\s*[Ff][Ii][Ll]) => `COUNT(*)` counts all questions of a topic. For one kind, add up its ones with `SUM`.
coach: ['"](plain|tricky|unknown)['"][\s\S]*['"]\1['"] => One kind stands in more than one test. Each column asks for another kind.
coach: ^(?![\s\S]*['"]tricky)(?![\s\S]*['"]unknown) => Two of the three columns are missing. Each has a `SUM` of its own.
coach: ^(?![\s\S]*['"]tricky)|^(?![\s\S]*['"]unknown)|^(?![\s\S]*['"]plain) => One of the three columns is missing. Each kind has a `SUM` of its own.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?!topic) => The name of the topic goes in front of the three numbers.
coach: ['"](tricky|unknown)['"][\s\S]*['"]plain['"]|['"]unknown['"][\s\S]*['"]tricky['"] => The three numbers have an order: plain, tricky, unknown.
coach: [Oo][Rr][Dd][Ee][Rr]\s+[Bb][Yy]\s+(?!(topic|1)\s*;?\s*$) => The topics go in the order of the alphabet, so sort by `topic`.
miss: Six rows, one for each topic, with four columns each. The holes show as 0.
hint: First keep the rows of the guests, with `WHERE`. Then write two more lines like the one with `SUM`.
```

Six of the 18 squares are empty, five of them `unknown`. That is where a tool begins to invent. So Yusra added 11 unknown questions, and Herald's first version [[made-up-answer|made something up]] for 7 of all 12. An AI may write questions, too, but a person reads each one.

### A list of wishes

A grid is no fair sample, for Yusra chose how many odd questions go in. For the share of good answers at the desk, draw real questions by lot. Or draw by lot within each kind, and weigh the kinds as on <<sec:data:quality.sample|page 6.5 of Databases and Data Cleaning>>. No weight makes a made-up question real.

What it cannot tell: the squares that nobody thought of.

You can now find the holes in a test set.

```checkpoint
choose: Why does the empty square for food and `unknown` need a case?
  (x) Made-up answers live there | Yes. As long as it is empty, you will not see one.
  ( ) Every square needs the same number | It does not. But none should stay empty.
choose: In another test set half of the questions are tricky. Among the guests there, only one question in ten is. Does the test set pass as often as the guests' own questions?
  ( ) Yes, they are real questions | Even so, the tricky ones count five times as much.
  (x) No, the mixture is another one | Yes. If the questions of each kind were drawn fairly, give each kind its weight first.
```

## Change one thing {#cases.twins}

You can test without knowing the right answer. Ask twice, change one thing, and compare. That is a [[twin-test|twin test]].

First write down a promise:

- `stay`: the change must not matter, such as a name or a "please".
- `move`: the change must matter, such as Monday for Tuesday.

Books call the first kind an invariance test. The second is close to a directional test, which also says where the answer must move.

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

Both keep their promise. Now find the pairs that do not. In the task, `same` is True or False, and so is `t['promise'] == 'stay'`. Compare the two with `==` or `!=`, but put each test in brackets. Without them, Python reads one long chain, and asks something else.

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
reject:
  import csv
  with open('twins.csv') as f:
      twins = list(
          csv.DictReader(f))
  for t in twins:
      same = (t['before']
              == t['after'])
      stay = t['promise'] == 'stay'
      if same != t['promise'] == 'stay':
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
      if same == t['promise'] == 'stay':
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
      if same != t['promise'] == 'move':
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
      if same == t['promise'] == 'move':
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
      if t['promise'] == 'stay' != same:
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
      if 'stay' == t['promise'] != same:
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
      if same != 'stay':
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
      if (same != t['promise']) == 'stay':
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
      if same == (t['promise'] == 'stay'):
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
      if same != (t['promise'] == 'move'):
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
      if (t['promise'] == 'stay') == same:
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
      if not same != (t['promise'] == 'stay'):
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
      move = t['promise'] == 'move'
      if same != move:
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
      if (same and stay) or (not same and not stay):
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
      if same == True and stay == False:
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
      if same != (promise == 'stay'):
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
      stay = t.promise == 'stay'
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
      if same != (t['promise'] == 'stay':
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
syntax: if\b[^\n()]*\([^()\n]*:\s*\n => The bracket in the line with `if` stays open. Close it in front of the colon.
coach: promise['"]\]\s*=(?!=) => One `=` stores a value, and here it writes over the promise. To compare, write two: `==`.
coach: ==\s*t\[['"]changed => Compare the two answers, `before` and `after`. What was `changed` belongs to the question.
coach: ['"](stay|move)['"]\s*[!=]=\s*t\[['"]promise['"]\]\s*[!=]=|same\s*[!=]=\s*t\[['"]promise['"]\]\s*[!=]=|t\[['"]promise['"]\]\s*[!=]=\s*['"]\w+['"]\s*[!=]=\s*same => Without brackets this is a chain, and Python does not compare the two tests. Put the second one in brackets: `(t['promise'] == 'stay')`.
coach: ^(?![\s\S]*\bpromise\s*=[^=])[\s\S]*[^'"\w]promise\b(?!['"]) => The promise of a pair is `t['promise']`, with square brackets and quote marks.
coach: ^(?![\s\S]*\bstay\s*=[^=])[\s\S]*\bif\b[^\n'"]*\bstay\b(?!['"]) => Nobody has made the name `stay` yet. Do it in a line above: `stay = t['promise'] == 'stay'`.
coach: same\s*[!=]=\s*(t\[['"]promise['"]\]|['"](stay|move)['"]) => `same` is True or False, and the promise is a word, so they are never equal. First ask `t['promise'] == 'stay'`.
coach: promise['"]\]\s*[!=]=\s*(stay|move)\b => The promise is a text, so the word needs quote marks.
coach: promise['"]\]\s*[!=]=\s*['"](?!(stay|move)['"]) => The two promises are written `stay` and `move`, in small letters.
coach: stay\s*=\s*t\[['"]promise['"]\]\s*==\s*['"]move => `stay` is True here if the promise is `move`. Compare with the word `stay`.
coach: \n {4}print\(\s*['"]  ['"] => The second `print` stands outside the `if`, so it runs for every pair. Move it in again.
coach: same\s*==\s*stay|stay\s*==\s*same|move\s*=\s*t\[['"]promise['"]\]\s*==\s*['"]move[\s\S]*same\s*!=\s*move|not\s+same\s*(!=\s*\(\s*t\[['"]promise['"]\]\s*(==\s*['"]stay|!=\s*['"]move)['"]\s*\)|==\s*\(\s*t\[['"]promise['"]\]\s*(==\s*['"]move|!=\s*['"]stay)['"]\s*\))|if\s+same\s*(==\s*\(\s*t\[['"]promise['"]\]\s*(==\s*['"]stay|!=\s*['"]move)['"]\s*\)|!=\s*\(\s*t\[['"]promise['"]\]\s*(==\s*['"]move|!=\s*['"]stay)['"]\s*\))|if\s+(\(\s*t\[['"]promise['"]\]\s*(==\s*['"]stay|!=\s*['"]move)['"]\s*\)\s*==|\(\s*t\[['"]promise['"]\]\s*(==\s*['"]move|!=\s*['"]stay)['"]\s*\)\s*!=)\s*same => This takes the pairs that keep their promise. You want the others.
coach: if\s+(stay\s+and\s+not\s+same|not\s+same\s+and\s+(stay|t\[['"]promise['"]\]\s*==\s*['"]stay['"])|t\[['"]promise['"]\]\s*==\s*['"]stay['"]\s+and\s+not\s+same)\s*: => This asks for one way to break a promise: the answers differ and should be the same. There is a second way, for `move`.
coach: if\s+(not\s+stay\s+and\s+same|same\s+and\s+(not\s+stay|t\[['"]promise['"]\]\s*==\s*['"]move['"])|t\[['"]promise['"]\]\s*==\s*['"]move['"]\s+and\s+same)\s*: => This asks for one way to break a promise: the answers are the same and should differ. There is a second way, for `stay`.
coach: if\s+(not\s+same\s+and\s+not\s+stay|not\s+stay\s+and\s+not\s+same|same\s+and\s+stay|stay\s+and\s+same)\s*: => These pairs did what they promised. Look for the ones that did not.
coach: if\s+(not\s+)?(same|stay)\s+or\b => `or` is content with one of the two. A promise is broken only if what came does not fit what was promised.
coach: ^(?![\s\S]*promise['"]\]\s*[=!]=) => The `if` does not ask about the promise yet. For `move` it is right that the answers differ.
coach: ^(?![\s\S]*\bif\b[\s\S]*\bif\b)[\s\S]*if\s+(not\s+)?(same|stay)\s*: => The `if` asks only one of the two things. It needs both: `same`, and what was promised.
coach: ^(?![\s\S]*print\(\s*t\[['"]id['"]\],\s*t\[['"]promise['"]\]\s*\)\s*print\(\s*['"]  ['"],\s*t\[['"]changed) => Leave both `print` lines as they were: the id with the promise, and below them what was changed.
miss: Three pairs break their promise. Did you get nine? Those keep it, so turn your test round. One or two? There are two ways to break a promise.
hint: There are two ways to break it: same and `move`, or not the same and `stay`.
```

Two missed the change: a child under 5 is free, and no dog may go up the tower. The third is serious. Somebody wants to work at the castle, which Mrs Flagg runs:

```file name=twins.csv ids=T04 fields=changed,before,after
```

Tom gets a yes, and Fatima gets doubts. If that comes again, it is [[bias]]: people are treated differently for something that must not matter. One pair, asked once, is a reason to look, and no proof. Ask again, with more names.

### With a real tool

A real tool words each answer anew. So compare what counts: the yes, the price, the time. And read the new answers, for our program is content with any change, even to a wrong answer.

What it cannot tell: whether answers that keep a promise are right. If they break a sound one, at least one is wrong, but not which.

You can now test without knowing the right answer.

```checkpoint
choose: "What does an adult pay?" becomes "What does a child pay?" What do you promise?
  ( ) `stay` | Then a tool that gives everybody the same price would pass.
  (x) `move` | Yes. The price must change.
choose: Both twins get the same wrong answer, and the promise was `stay`. Does the test see it?
  ( ) Yes, a wrong answer breaks the promise | The promise was only that they are the same.
  (x) No, they agree | Yes, that is the gap in this test. Cases with an expected answer must find it.
choose: Twelve pairs with other names gave the same answers. Is it shown that names do not matter?
  ( ) Yes, twelve times | A slip that is rare can hide from twelve pairs, asked once.
  (x) No, that is too few | Yes. It would take many more pairs, each asked many times.
```

## It has seen the question {#cases.leak}

The Professor, a raven, would pass any quiz of the castle. He has carried off the answers.

A tool can have seen them, too. Before each question, Herald gets a [[prompt]]. In version 3 it also shows four questions with good answers. In the first draft, three of them came from the test set. That is a [[leak]]: the test asks what the tool was shown a moment ago, and the score looks too good.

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

The same question can look different:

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

Small letters are not enough. The question mark and the wide gap are still there. So clean both texts in the same way:

- `text.lower()` makes the letters small.
- `text.replace('!', '')` takes out each `!`: between the last two quote marks stands nothing.
- `' '.join(text.split())` leaves one space between two words.

<<sec:python:ama.strings|A text never changes>>: each of these hands you a new one. Put it back into `text`.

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
reject:
  import csv
  examples = [
      'do you take cheques',
      'Who built  the castle?',
      'May I bring my dog?',
      'Is the moat deep?']
  def plain(text):
      text = text.lower()
      text = text.remove('?')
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
      text = text - '?'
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
      text = text.replace('?')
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
      text = text.replace('', '?')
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
      text = text[:-1]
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
      return ' '.join(text.lower().split())[:-1]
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
      return text.split().join(' ')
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
      text = text.split()
      return text.join(' ')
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
      return ' '.join(text)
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
      text = text.split()
      text = text.replace('?', '')
      return ' '.join(text)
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
      text = lower(text)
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
      text = replace(text, '?', '')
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
      text = text.replace('?', None)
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
      text = text.replace(?, '')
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
expect:
  is it free
  Q24 shown
  Q34 shown
  Q57 shown
  57 are left
coach: def plain\(text\):\s*\n\s*return text\s*\n => `plain` gives the text back as it is, so only an exact copy is found.
coach: \.(lower|casefold|split|strip)\b(?!\s*\() => A method works only with brackets behind it, as in `text.lower()`.
syntax: replace\(\s*\? => The question mark is a text here, so it needs quote marks, too: `'?'`.
coach: (^|[^.\w])(lower|casefold|replace|split|strip)\( => The text stands in front, then comes a dot: `text.lower()`, `text.replace(...)`.
coach: \.remove\(|-\s*['"]\? => Nothing can be subtracted from a text, and it has no `remove`. `replace` puts another sign in the place of one, or nothing at all: `''`.
coach: replace\(\s*['"][^'"]*['"]\s*\) => `replace` needs two texts: what has to go, and what comes in its place. Nothing at all is `''`, two quote marks.
coach: replace\(\s*(''|"")\s*, => First comes what has to go, the question mark, and then what takes its place.
coach: \[\s*:\s*-\s*1\s*\] => `[:-1]` cuts off the last sign, whatever it is. One of the examples has no question mark, so it loses a letter.
coach: \b(text|words|parts)\.join\(|\)\.join\( => `join` belongs to the text that goes between the words, here a space. The list goes into its brackets: `' '.join(words)`.
coach: ^(?![\s\S]*split)[\s\S]*\.join\(\s*text\s*\) => `join` needs a list of words here. In a whole text it finds single letters. `text.split()` makes the list.
coach: text\s*=\s*text\.split\(\s*\)\s*\n[\s\S]*text\.(replace|lower|casefold|strip)\( => After `split`, `text` is a list, and a list has no `replace` and no `lower`. Do these first, and `split` last.
coach: ^(?![\s\S]*\breturn\b) => `plain` hands nothing back. Its last line must be a `return`.
coach: def plain\(\w+\):[\s\S]*\n {4}return[^\n]*\n+ {4}\S => `return` ends the function at once, so the lines below it never run.
coach: \n\s*text\.(lower|casefold|replace|split|strip)\( => A text does not change itself. Put the new one back, as in `text = text.lower()`.
coach: return\s+text[^\n]*\.split\(\s*\)\s*\n => `split` gives a list of words. Join them again with one space.
coach: \.(upper|title|capitalize|swapcase)\( => The task wants small letters. `lower()` makes them.
coach: (''|"")\.join|replace\(\s*(' '|" ")\s*,\s*(''|"")\s*\) => This takes every space away, and the words stick together. One space must stay.
coach: ^(?![\s\S]*(lower|casefold)\() => Nothing here makes the letters small yet.
coach: ^(?![\s\S]*(['"]\?['"]|\[\?\]|\\\?)) => Nothing here takes the question mark out yet, and `cheques` is not `cheques?`.
coach: replace\(\s*['"]\?['"]\s*,\s*(None|['"][^'"]) => In place of the question mark goes nothing at all: `''`, two quote marks with nothing between them.
coach: split\(\s*['"] ['"]\s*\) => `split(' ')` cuts at every single space, so two spaces leave an empty word. Leave the brackets empty.
coach: ^(?![\s\S]*(split\(\)|['"]  ['"]|\\s)) => Nothing here closes the wide gaps yet. `' '.join(text.split())` leaves one space between two words.
miss: First the line `is it free`, then the three questions that were shown, and last how many are left.
hint: Write one line for each job, such as `text = text.lower()`.
hint: For the question mark, put `''` in its place. For the gaps, `split` and `join`.
```

Three were shown, and 57 are left. Before the test began, Yusra put in <<sec:evals:compare.one|other examples>>, about things that none of the 60 asks. So no test question stands in the prompt any more. The scores on the 60 are still a little too kind, for the reason in <<sec:evals:cases.locked>>.

### The same trouble in the large

A [[benchmark]] is a shared test on which many tools are compared. Often its questions are public, so they can get into the texts from which a model learns. Then a high score may be memory. And none is about your drawbridge. A model that knows its lessons by heart, and fails on new ones, is [[overfitting|overfitted]].

What it cannot tell: a question that means the same in other words. "Whose idea was this castle?" slips past `plain`.

You can now find test questions in a prompt.

```checkpoint
choose: A model got 90 of 100 on a public benchmark. Is that enough for Herald?
  ( ) Yes, 90 is a lot | It says nothing about your sheet, and the model may know the questions.
  (x) No, test it on questions about the castle | Yes. And on ones that it cannot have seen.
choose: Where may an example for the prompt come from?
  ( ) From the test set, if it is a good one | Then it is no test question any more.
  (x) From anywhere but the test set | Yes. Compare the texts, to be sure.
```

## Some stay in the drawer {#cases.locked}

Prompts, like Mrs Flagg's keys, always need one more try. After twenty, one version is on top. Is it better?

```python body id=best-of-twenty
import random
# the same luck on every run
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

Twenty versions, all equally good, get 50 questions each. `random.random()` draws a number between 0 and 1, so `luck < 0.7` is True about 7 times in 10. `random.seed(3)` gives you the same luck as this page. The first has 0.68. The best has 0.82, and is no better than the rest. Whoever picks the winner picks luck, too.

### Two parts

So divide the questions first:

- The [[development-set|development set]] lies on the desk. Mend the prompt by its mistakes, as often as you like.
- The [[locked-set|locked set]] goes into the drawer. Open it once, at the end.

Our 60 questions lie on the desk: versions 3 and 4 were made while Yusra looked at them. The drawer holds 40 newer ones, for <<sec:evals:decide.again>>. Most ask about the same facts, so they test new words, not new facts.

### Families stay together

If you cut one set in two, you can do better. "When do you open?" and "When do you close?" stand on one fact. Mend the prompt for one, and you have mended it for the other. So all questions about a fact are a family, and stay together. An unknown question is a family of its own. In the task, `[::3]` takes every third thing of a list, from the first on.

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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
  print(len(drawer), len(rest),
        len(split))
needs: Those numbers were typed by hand. Choose every third family, and let the program count.
  split = ours & theirs
reject:
  print('9 families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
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
  print(len(ours),
        'families in the drawer')
  print(len(drawer), len(rest),
        split)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))

  def family(c):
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
  print(len(ours),
        'families in the drawer')
  print(len(drawer), len(rest),
        len(split))
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))

  def family(c):
      if c['kind'] == 'unknown':
          return 'unknown'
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
  print(len(ours),
        'families in the drawer')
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
            if family in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(ours),
        'families in the drawer')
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
  drawer = [c for c in cases
            if family in families[::3]]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(ours),
        'families in the drawer')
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
  kept = cases[::3]
  drawer = [c for c in cases
            if family(c) in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(ours),
        'families in the drawer')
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
  drawer = [c for c in cases
            if family(c) in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(ours),
        'families in the drawer')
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
  kept = families[:len(families) // 3]
  drawer = [c for c in cases
            if family(c) in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(ours),
        'families in the drawer')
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
  kept = families[::-3]
  drawer = [c for c in cases
            if family(c) in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(ours),
        'families in the drawer')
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
  drawer = [c for c in cases
      if int(c['fact']) % 3 == 1]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(ours),
        'families in the drawer')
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
  split = ours - theirs
  print(len(ours),
        'families in the drawer')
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
          if family(c) in kept]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(ours),
        'families in the drawer')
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
  kept = []
  drawer = [c for c in cases
            if family(c) in kept]
  rest = [c for c in cases
          if c not in drawer]
  ours = {family(c) for c in drawer}
  theirs = {family(c) for c in rest}
  split = ours & theirs
  print(len(ours),
        'families in the drawer')
  print(len(drawer), len(rest),
        len(split))
expect:
  9 families in the drawer
  26 34 0
coach: ^(?![\s\S]*return\s+c\[['"]id['"]\]) => The function `family` has changed. Leave it as it was: each unknown question is a family of its own, so its id is the name.
coach: if\s+family\s+(not\s+)?in\b => `family` alone is the function, not the name of a family. Give it the case: `family(c)`.
coach: drawer\s*=\s*families => This puts the names of families into the drawer. It must hold the questions that belong to them.
coach: for\s+c\s+in\s+(?!cases\b|drawer\b|rest\b)\w+ => That list holds names of families, such as `fact 3`. Go through `cases`, and ask each one for its family.
coach: \b(?!drawer\b)\w+\s*=\s*cases\[\s*\d*\s*:\s*: => This list holds questions, and `family(c)` is a name, so it never stands in there. Take every third of `families`.
coach: ^(?![\s\S]*\bkept\s*=)[\s\S]*\bin\s+kept\b => Nobody has made the list `kept` yet. Do it in a line above, with every third family.
coach: fact['"]\]\s*\)\s*% => The number of a fact does not count the families, and all the unknown questions have a 0 there. Choose from the list `families`.
coach: families\[\s*[1-9]\d*\s*:\s*:\s*3\s*\] => Every third family, that is right. But begin with the first one: `families[::3]`.
coach: families\[\s*0?\s*:\s*[^:,\]\s][^:,\]]*\] => This takes the families at the front, one behind the other. Every third is `[::3]`.
coach: families\[\s*0?\s*:[^\]]*:\s*(?!3\b)-?\d+\s*\] => The number behind the second colon says how far to step. Every third needs a 3.
coach: families\[\s*\d+\s*\] => That is the name of a single family. Every third is `[::3]`.
coach: if\s+(c|c\[['"]\w+['"]\])\s+in\s+(?!drawer\b|rest\b)\w+ => The families have names such as `fact 3`. For a case, `family(c)` gives that name.
coach: sorted\(\s*cases => Sorting brings a family together, and every third question still tears it apart. Choose from `families` first.
coach: drawer\s*=\s*cases\[ => This chooses single questions, and tears the families apart. Choose from `families` first.
coach: in\s+cases\[\s*:\s*:\s*3 => This starts from every third question, and then takes the whole family of each. Start from the list `families`.
coach: in\s+families\s*\] => Each case has its family in that list. First make a shorter one, with every third family.
coach: drawer[^\n]*\n?[^\n]*not\s+in\s+(?!drawer) => This keeps every third family outside, and puts all the others into the drawer. Turn it round.
coach: ^(?![\s\S]*ours\s*&\s*theirs)|^(?![\s\S]*if\s+c\s+not\s+in\s+drawer) => Leave the lines from `rest` on as they were. Only the drawer needs a new rule.
coach: ^(?![\s\S]*len\(\s*split) => The last number says how many families are split: `len(split)`.
miss: The drawer must hold every third family, with all its questions. The numbers below the first line are: questions in the drawer, questions outside, split families.
hint: First a list of every third family. Then a list of the cases whose family stands in it.
```

### When a model is trained

Then three parts are usual: one to learn from, a [[validation-set|validation set]] to choose with, and one to test once. With few data, [[cross-validation|cross-validation]] can replace the second: cut the rest into five, hold out each part once, and average the five scores. The third you still need.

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

Take a tool that errs in 3 of 100 answers. One answer is good with a chance of 0.97, two in a row with 0.97 times 0.97, and a hundred with `0.97 ** 100`.

```python body id=none-is-not-never
p = 0.03
for n in (1, 2, 30, 100, 300):
    unseen = (1 - p) ** n
    print(n, round(unseen, 4))
```

```output
1 0.97
2 0.9409
30 0.401
100 0.0476
300 0.0001
```

With 30 questions, this tool looks perfect in 4 tests of 10. With 100 it still does in about 1 of 20.

### The rule of three

So no mistake in 100 answers still leaves room for about 3 in 100. That is the [[rule-of-three|rule of three]]: divide 3 by the number of cases. It is the upper end of a 95 percent range: more is possible, but unlikely.

```widget predict id=p-thirty-good-ones
lang: python
title: Thirty out of thirty
prompt: A tool gave 30 good answers of 30. How high may its real share of bad ones still be?
code:
  n = 30
  print(round(3 / n, 2))
option: 0.0
  why: None were seen. But thirty answers are not all answers.
option: 0.03
  why: That would be one in thirty. The rule divides 3, not 1.
option: 0.1 (x)
  why: Yes, about. One bad answer in ten still fits what you saw.
```

The rule fits from about 30 cases on, and only if you saw no mistake at all. If you saw one, take the range on <<sec:data:quality.range|page 6.6 of Databases and Data Cleaning>>.

### The other way round

How many questions do you need, to meet a mistake with a chance of 0.95?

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
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while round(1 - (1 - p) ** n, 2) < 0.95:
          n = n + 1
      print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while not 1 - (1 - p) ** n < 0.95:
          n = n + 1
      print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while 1 - (1 - p) ** n < 0.95:
          n = n + 1
      print(p, n - 1)
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while 1 - (1 - p) ^ n < 0.95:
          n = n + 1
      print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      n = 30
      while 1 - (1 - p) ** n < 0.95:
          n = n + 1
      print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      for n in range(1, 400):
          if 1 - (1 - p) ** n >= 0.95:
              print(p, n)
reject:
  for p in (0.1, 0.05, 0.01):
      n = 1
      while 1 - (1 - p) ** n < 0.95:
          n = n + 1
      print(n)
expect:
  0.1 29
  0.05 59
  0.01 299
syntax: (while|if)\b[^\n:]*(\n|$) => A line with `while` or `if` ends with a colon.
coach: 1\s*-\s*p\s*\*\* => `p ** n` is the chance to see the mistake every time. You want the chance to miss it every time, `(1 - p) ** n`.
coach: \b3\s*/\s*p => That is the short rule turned round, and it comes out a little too high. Let the loop find the smallest `n`.
coach: \b1\s*/\s*p => Ten answers for one mistake in ten: that is the average. In one of three such samples you see none.
coach: \bround\( => Rounding can lift a chance to 0.95 before it is there, and then the loop stops too early. Compare it as it is.
coach: \^ => The sign for a power is `**` in Python, two stars.
coach: range\(\s*(\d+\s*,\s*)?([1-9]\d?|[12]\d\d)\s*\) => This `range` ends too soon: for 1 in 100, the answer lies behind its end.
coach: ^(?=[\s\S]*\bfor\s+n\s+in)(?![\s\S]*\bbreak\b) => The loop goes on behind the first `n` that is enough. `break` ends it there.
coach: \bn\s*\*\s*p|\bp\s*\*\s*n => `n * p` says how many mistakes to expect on average. You want the chance to see at least one.
coach: 1\s*-\s*\(\s*1\s*-\s*p\s*\)\s*\*\*\s*n\s*<=?\s*0?\.05 => 0.05 is what is left for missing it. This line works out the chance to see it, so its limit is 0.95.
coach: [<>]=?\s*0?\.(?!(95|05)\b)\d+ => The task asks for 0.95. Another number stands there.
coach: while\s*[(]?\s*\(\s*1\s*-\s*p\s*\)\s*\*\*\s*n\s*[<>]=?\s*0?\.95 => `(1 - p) ** n` is the chance to miss it every time. Put `1 -` in front, and go on while that is below 0.95.
coach: while[^\n]*>=?\s*0?\.95|while\s+not\b[^\n]*< => `while` goes on as long as its test is True. Go on while the chance is still below 0.95.
coach: print\(\s*p\s*,\s*n\s*- => The loop stops at the first `n` that is enough. Print that one.
coach: \bn\s*=\s*([2-9]|\d\d+)\s*\n\s*while => Begin with `n = 1`. If you begin higher up, you may miss the smallest `n`.
coach: while[^\n]*\n(\s+)n\b[^\n]*\n\1print => `print` stands inside the loop, so every try gets a line. Move it one step back.
coach: \bn\s*(\+=\s*|=\s*n\s*\+\s*)(?!1\b)\d+ => The loop jumps over some numbers. Add 1 each time, to find the smallest `n`.
coach: ^(?![\s\S]*while)[\s\S]*\bif\b[^\n]*\n\s*n\s*(\+=|=\s*n) => An `if` adds 1 once. Go on until the chance is big enough: that is a `while`.
coach: ^(?![\s\S]*print\(\s*p\s*,\s*n\s*\)) => Each line shows two things: `p`, and then `n`.
miss: Three lines: `p`, and the smallest number of answers. The first is below 30.
hint: `while` is an `if` that asks again and again.
hint: Does it never end? Keep the `1 -` in front.
```

If one answer in a hundred is bad, that takes 299 questions. So few cases, read well, show what goes wrong. Only many show how often.

### Doubt yourself, too

In one study of ten well-known public test sets, at least 3.3 percent of the expected answers were wrong on average. So if the tool and your expected answer differ, doubt both. Cross out a case only with a reason written down, and then for all versions.

What it cannot tell: anything about questions of another kind.

You can now say what a number of cases can show.

```checkpoint
choose: 100 answers of 100 were good. What do you say?
  ( ) The tool makes no mistakes | You have not seen one. That is less.
  (x) About 3 bad ones in 100 would still fit | Yes, 3 divided by 100. More is possible, but unlikely.
choose: One answer in a hundred is bad. You ask 100 questions. Will you see it?
  ( ) Surely | The chance is 63 in 100.
  (x) Perhaps | Yes. For a chance of 95 in 100, ask 299.
```

## Letters for Squire {#cases.workshop}

Squire is the castle's second AI tool. It turns letters from groups into records: the day, the number of people, and lunch or not. In `squire.csv` stand 24 letters. Beside each stands what it really says, and in `yusra` her mark for Squire's record.

```file name=squire.csv ids=L03 fields=letter,day,people,lunch,yusra
```

How many letters are there for each month?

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
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for month in ('06', '07', '08'):
      yes = no = 0
      for r in rows:
          if r['day'][5:7] == month:
              if r.lunch == 'yes':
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
              if r[lunch] == 'yes':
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
              if r['Lunch'] == 'yes':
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
              if r['lunch'] = 'yes':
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
                  yes = 1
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
syntax: \b(if|while)\b[^\n=!<>]*[^=!<>\n]=(?!=) => One `=` stores a value. To compare, write two: `==`.
coach: \br(\.lunch|\[\s*lunch\s*\]|\[['"](Lunch|LUNCH|[Ll]unches)['"]\]) => The column is called `r['lunch']`: square brackets, quote marks, small letters.
coach: r\[['"]letter['"]\] => Nearly every letter has the word lunch in it, also one that wants none. What it means stands in the column `lunch`.
coach: r\[['"]output['"]\] => `output` is what Squire wrote, mistakes included. What the letter says stands in the column `lunch`.
coach: ^(?![\s\S]*lunch) => All letters of a month land in the first number. Ask whether `r['lunch']` is `'yes'`.
coach: ==\s*(yes|no)\b => Without quote marks, `yes` is your own counter. The word in the file needs them: `'yes'`.
coach: ==\s*(True|False)\b => The column `lunch` holds the word `yes` or `no`, not True or False.
coach: lunch(['"]\])?\s*[!=]=\s*['"](?!(yes|no)['"]) => In the file the two words are `yes` and `no`, in small letters.
coach: (if|and)\s+(r\[['"]lunch['"]\]|lunch)\s*(:|and) => A text with signs in it counts as True, so `'no'` does, too. Compare it with `'yes'`.
coach: if[^\n]*month\s+and[^\n]*\n[^\n]*\n\s*else => This `else` takes every letter that fails one of the two tests, so letters of the other months, too. Ask for the month alone first.
coach: ['"]no['"]\s*:\s*yes => Here `yes` goes up for a letter without lunch. Turn the two round.
coach: \n( +)if[^\n]*month\s*:[\s\S]*\n\1else => This `else` belongs to the test for the month, so it counts letters of the other months. Move it one step in.
coach: \n( +)if[^\n]*month\s*:[\s\S]*\n\1if(?![^\n]*month)[^\n]*lunch => The last `if` stands outside the test for the month, so it counts letters of the other months, too. Move it one step in.
coach: ^(?![\s\S]*\bno\s*(=\s*no\s*\+|\+=)) => `no` must go up by 1 for each letter without lunch. An `else` can do that.
coach: \n {8,}print\(\s*month => `print` stands inside the loop over the letters, so each letter gets a line. Move it one step back.
coach: print\(\s*month\s*,\s*no => The letters with lunch come first, so `yes` stands in front of `no`.
miss: Three lines: the month, then the letters with lunch, then those without. The two numbers of a line add up to 12, 10 and 2, as above.
hint: Inside the test for the month stands a second one, for the lunch.
```

No letter for August asks for lunch, and nobody had noticed. If Squire stumbles there, this test stays silent.

### Two old friends

The prompt of Squire shows two letters, each with its record. Both come from these 24. That is the leak of <<sec:evals:cases.leak>> again. Here only the capitals are gone, not the commas.

In the task, two texts in quote marks without a comma between them are one text. And `sum(...)` counts the records that passed, for True counts as 1.

```widget cell id=ws2-shown
lang: python
title: The score without them
task: Two letters stand in the prompt of Squire, in small letters. Leave them out of the test. Print their ids, then how many of the other records pass (`yusra`), and of how many.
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
      letter = r['letter'].lower().replace('.', '')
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
      letter = r['letter'].lower().strip('.')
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
      letter = r['letter'].lower()[:-1]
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
      letter = r['letter'].lower().replace(' ', '')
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
      letter = r['letter'].lower().split()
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
      if letter == shown:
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
      letter = plain(r['letter'])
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
      letter = lower(r['letter'])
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
      if r in shown:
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
      letter = r[letter].lower()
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
      letter = r['Letter'].lower()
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
  good = sum(r['yusra']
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
  good = len(left)
  print(good, 'of', len(left))
expect:
  L03
  L06
  11 of 22
coach: shown\.\w+\( => `shown` is a set of texts, and only a text can be made small. Change the letter instead.
coach: \bplain\( => `plain` was made in another program, and this one does not know it. Here `lower()` is enough.
coach: (^|[^.\w])(lower|casefold)\( => The text stands in front, then comes a dot: `r['letter'].lower()`.
coach: \br\[\s*(letter|id|yusra)\s*\] => The name of a column is a text, so it needs quote marks, as in `r['letter']`.
coach: letter\s*==\s*shown|shown\s*== => `shown` holds two texts, so one letter never equals it. `in` looks whether the letter is one of them.
coach: \.replace\(|strip\(\s*['"]|\[\s*:\s*-\s*1\s*\] => `shown` has the letters with all their spaces, full stops and commas. So leave these in, and change only the capital letters.
coach: ^(?![\s\S]*join)[\s\S]*\.split\( => `split` makes a list of words, and `shown` holds whole texts. Leave the letter in one piece.
coach: \br\.(lower|casefold)|\bif\s+r\s+(not\s+)?in\b => `r` is a whole record. Take its letter first: `r['letter']`.
coach: \.(lower|casefold)\b(?!\s*\() => `lower` does its work only with brackets behind it: `lower()`.
coach: \n\s*(letter|r\[['"]letter['"]\])\.(lower|casefold)\(\)\s*\n => A text does not change itself. Store the small one under the name `letter`.
coach: \.(upper|title|capitalize)\( => The prompt has small letters only. `lower()` makes them.
coach: letter\s*=\s*r\[['"](?!letter) => The text to look for stands in the column `letter`: `r['letter']`.
coach: ^(?![\s\S]*(lower|casefold)\() => The prompt has small letters only, so make the letter small before you look for it.
coach: not\s+in\s+shown|in\s+shown\s*:\s*left\.append => The two branches have changed places. A letter that was shown gets its id printed, and all others go into `left`.
coach: \n {4}left\.append => This keeps every letter, also the two that were shown. Only the `else` may put one into `left`.
coach: print\(\s*r\[['"]id['"]\]\s*\)\s*left\.append => This puts the two shown letters into `left`. All the others belong there, behind an `else`.
coach: r\[['"](edmund|again|judge|second)['"]\] => The task asks for the marks of Yusra. They stand in the column `yusra`.
coach: for\s+\w+\s+in\s+rows\s*\) => This still counts the good marks of the two letters that you took out.
coach: sum\(\s*r\[['"]yusra['"]\]\s*for => `sum` cannot add up words. Ask of each mark whether it is `'pass'`.
coach: good\s*=\s*len\( => `len` counts all the records that are left. Count those that Yusra marked `pass`.
coach: of['"],\s*(24|len\(\s*rows) => Two letters are out, so they are no part of the test any more. Divide by those that are left.
miss: Two ids, then one line such as `7 of 9`.
hint: Compare both in the same form: `r['letter'].lower()`.
```

With the two letters it was 13 of 24, without them it is 11 of 22. Squire is as good as before. The first number was too kind.

You can now look for holes and leaks in any test set.

```checkpoint
choose: Which letter do you write next?
  (x) One for August, with lunch | Yes. That square is empty.
  ( ) One for June, with lunch | There are six of them already.
choose: Why does the score fall without the two letters?
  ( ) They were very hard | Both had passed.
  (x) Squire had seen them, with the answers | Yes. Two sure points are gone.
```
