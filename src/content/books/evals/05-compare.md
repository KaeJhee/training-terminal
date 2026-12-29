## Change one thing {#compare.one}

Version 3 of Herald gives twelve more good answers than version 1. "What did you change?" asks Mrs Flagg. "Nearly everything," says Yusra. "That is the trouble."

Herald is an AI tool that answers the visitors of Castle Drizzle from a sheet of 14 facts. Mrs Flagg runs the castle and decides whether it may stay. Yusra tests it: she asked each version the same 60 questions, and marked each answer pass or fail. All answers, marks and prices are invented and saved.

Before it: <<sec:evals:good.sure>> shows how a program opens our files. In Python you need <<sec:python:ama.functions|functions>>, <<sec:python:ama.zip|zip>> and <<sec:python:int.comprehensions|lists in one line>>, in SQL <<sec:sql:ama.case|CASE>> and <<sec:sql:int.groups|GROUP BY>>. Chance and ranges come from the first course, <<sec:data:quality.sample|6.5>> and <<sec:data:quality.range|6.6>>.

### The recipe

A version is more than its prompt, the text that says what to do. The examples in it, the model, the settings and the sheet belong to it. All of that is the [[recipe]].

Here are two prompts. The second shows two good answers.

```python body id=few-and-many
bare = 'Answer from the sheet.'
shown = bare + '''
Is the moat deep? I do not know.
My gloves? Ask at the gate.'''
for prompt in (bare, shown):
    words = len(prompt.split())
    print(words, words * 60)
```

```output
4 240
18 1080
```

`split()` cuts a text into words, and `len` counts them. Without an example, a prompt is called [[zero-shot|zero-shot]]. With a few it is [[few-shot|few-shot]]. Examples travel with every question, so 60 questions cost 1080 words, not 240. None of our 60 is about a moat or gloves, or the prompt would <<sec:evals:cases.leak|give answers away>>.

So put price and time beside the score: shillings for 100 answers, and seconds for one.

```text
version  good      price  time
1        42 of 60      1     1
2        44 of 60      1     1
3        54 of 60      6     3
```

Are twelve good answers worth 5 shillings and 2 seconds more? No test can say. Mrs Flagg must.

```widget cell id=what-was-changed
lang: python
title: What was changed?
task: Each version of Herald has a recipe. Print, for each step from one version to the next, the names of the parts that changed. Keep the loop. Which step cannot tell why the score moved?
code:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             ])
key:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             if a[part] != b[part]])
accept:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      out = []
      for part in a:
          if not a[part] == b[part]:
              out.append(part)
      print(out)
needs: Those are the right names. Now let the loop find them, with each version beside the one before it: `v2, v3`.
  v2, v3
reject:
  print(['prompt'])
  print(['prompt', 'examples', 'model'])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v1, v3):
      print([part for part in a
             if a[part] != b[part]])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             if a[part] == b[part]])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([b[part] for part in a
             if a[part] != b[part]])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([a[part] for part in a
             if a[part] != b[part]])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             ])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             if a != b])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             if a[part] != b])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             if part not in b])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             if a[part] not in b])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             if part != b[part]])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             if v1[part] != v2[part]])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             if a[part] > b[part]])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print(set(a) - set(b))
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             if a['part'] != b['part']])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print(len([part for part in a
             if a[part] != b[part]]))
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             if a[part] = b[part]])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             if a[part] =! b[part]])
reject:
  v1 = {'prompt': 'short',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v2 = {'prompt': 'warm',
        'examples': 0,
        'model': 'small',
        'sheet': '14 facts'}
  v3 = {'prompt': 'say if unsure',
        'examples': 4,
        'model': 'large',
        'sheet': '14 facts'}
  for a, b in (v1, v2), (v2, v3):
      print([part for part in a
             if a[part] != b[part] and part != 'model'])
expect:
  ['prompt']
  ['prompt', 'examples', 'model']
coach: \blen\( => This counts the parts. The task wants their names.
coach: \[['"]part['"]\] => `part` is a name of the program, not a text. Leave out the quote marks: `a[part]`.
coach: if\s+(not\s+)?v\d\[ => This asks about the same version in each round. In the loop, the two versions are called `a` and `b`.
coach: (!=|==)\s*([ab]\b|part\b)(?!\s*\[)|if\s+(not\s+)?([ab]|part)\s*(!=|==) => One side of the sign is not a value of a part. Compare `a[part]` with `b[part]`.
coach: (\bpart|\])\s+(not\s+)?in\s+b\b|set\(\s*[ab]\s*\) => All recipes have the same names, so looking for a name in `b` tells you nothing. Compare the values: `a[part]` with `b[part]`.
coach: \]\s*[<>]=?\s*b\[ => This asks which value is larger. You ask whether the two differ: `!=`.
coach: (\[|append\()\s*[ab]\[part\]\s*(\)|for\b) => This collects what stands behind the name, such as `large`. Collect the name itself, `part`.
coach: ^(?![\s\S]*(!=|\bnot\b))[\s\S]*== => This test keeps the parts that stayed the same. You want the others.
coach: ^(?![\s\S]*(!=|==|\bis\b|\s-\s|\]\s*[<>])) => Nothing here compares the two recipes yet, so every part is kept. Keep a part only if its value in `a` is not the one in `b`.
syntax: =! => The sign for not the same is `!=`, with the `!` in front.
syntax: \]\s*=\s*b\[ => One `=` puts a value away. To compare, Python wants two signs: `==` or `!=`.
miss: Two lists: one name in the first, three names in the second.
hint: A list like this can end with an `if`.
hint: The value of a part is `a[part]` in one version, and `b[part]` in the next.
```

From 1 to 2, one thing changed. From 2 to 3 there were three at once. Whatever changes along with the thing you look at is a [[disturbing-factor|disturbing factor]].

What it cannot tell: which of the three did it. For that, change them one by one.

You can now tell when a comparison has a clear cause.

```checkpoint
choose: A new prompt and a new model bring 12 more right answers. Thanks to the prompt?
  lang: python
  ( ) Yes, the prompt was better | Perhaps. But the model changed on the same day.
  (x) Not known | Yes. Two things changed, so either may have done it.
choose: What do you write down beside each score?
  lang: python
  ( ) The prompt | It is one part. The same prompt with another model is another version.
  (x) The whole recipe, and the date | Yes. Then somebody can cook it again.
```

## Question by question {#compare.pairs}

Version 1 gave 42 good answers, version 2 gave 44. "Two more!" says Edmund, the oldest guide. "Which two?" asks Yusra.

The table `cases` has a row for each question. The columns `v1`, `v2` and `v3` hold the mark of each version, `pass` or `fail`. In SQLite, a test is worth 1 if it is true and 0 if not. So `SUM` counts the rows where it is true.

```sql body id=three-scores
SELECT SUM(v1 = 'pass') AS v1,
  SUM(v2 = 'pass') AS v2,
  SUM(v3 = 'pass') AS v3
FROM cases;
```

```output
v1 | v2 | v3
---+----+---
42 | 44 | 54
```

Now look at one question instead of the total. Version 2 was told to be warm.

```file name=answers.csv ids=Q04 version=1,2 fields=question,answer with=cases.csv
```

The sheet says 50 minutes. So this answer became warmer, and wrong. The total does not show it, for some other answer got better.

Put the two marks of each question side by side, and count what changed. That is a [[paired-comparison|paired comparison]]. It is fair because both versions got the same questions. A question that anybody can answer helps both.

```widget cell id=better-and-worse
lang: sql
title: Better, worse, the same
task: Version 2 passes two questions more than version 1. Show one row with three numbers, in this order: how many questions got better, how many got worse, and how many have the same mark as before.
code:
  SELECT
    SUM(v2 = 'pass')
      - SUM(v1 = 'pass') AS better
  FROM cases;
key:
  SELECT
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
accept:
  SELECT
    COUNT(CASE WHEN v1 = 'fail' AND v2 = 'pass' THEN 1 END),
    COUNT(CASE WHEN v1 = 'pass' AND v2 = 'fail' THEN 1 END),
    COUNT(CASE WHEN v1 = v2 THEN 1 END)
  FROM cases;
needs: The numbers fit. Now let SQL count them in the table `cases`.
  FROM cases
reject:
  SELECT 7, 5, 48;
reject:
  SELECT
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS better,
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reject:
  SELECT
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = 'pass'
      AND v2 = 'pass') AS same
  FROM cases;
reject:
  SELECT
    SUM(v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reject:
  SELECT
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS better,
    SUM(v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reject:
  SELECT
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse
  FROM cases;
reject:
  SELECT SUM(v1 = 'fail' AND v2 = 'pass') AS better FROM cases;
reject:
  SELECT SUM(v1 <> v2) AS changed, SUM(v1 = v2) AS same FROM cases;
reject:
  SELECT
    COUNT(v1 = 'fail'
        AND v2 = 'pass') AS better,
    COUNT(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    COUNT(v1 = v2) AS same
  FROM cases;
reject:
  SELECT
    SUM(v1 = 'fail'
        OR v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reject:
  SELECT v1, v2, COUNT(*) AS n
  FROM cases
  GROUP BY v1, v2;
reject:
  SELECT
    SUM(v1 = 'fail'
        AND v3 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reject:
  SELECT
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases
  WHERE v1 <> v2;
reject:
  SELECT
    SUM(v1 = fail
        AND v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reject:
  SELECT
    SUM(v1 = 'failed'
        AND v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reject:
  SELECT
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    COUNT(*) AS same
  FROM cases;
reject:
  SELECT COUNT(*) FROM cases WHERE v1 = 'fail' AND v2 = 'pass';
reject:
  SELECT SUM(v1 = 'fail' AND v2 = 'pass') FROM cases
  UNION ALL
  SELECT SUM(v1 = 'pass' AND v2 = 'fail') FROM cases
  UNION ALL
  SELECT SUM(v1 = v2) FROM cases;
reject:
  SELECT SUM(v1 = v2) AS same, SUM(v1 = 'fail' AND v2 = 'pass') AS better, SUM(v1 = 'pass' AND v2 = 'fail') AS worse FROM cases;
reject:
  SELECT
    SUM(v2 = 'pass')
      - SUM(v1 = 'pass') AS better
  FROM cases;
expect:
  7 | 5 | 48
coach: [Uu][Nn][Ii][Oo][Nn]|;\s*[Ss][Ee][Ll] => The task wants one row. Put all three behind one SELECT, with commas between them.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy] => GROUP BY makes a row for each group. The task wants one row, so leave it out and write three sums.
coach: \bv[34]\b => Leave versions 3 and 4 out of it. The task asks about `v1` and `v2`.
coach: \)\s*-\s*[Ss][Uu][Mm] => This takes one total from the other, so better and worse cancel out. Give each direction a sum of its own.
coach: =\s*(pass|fail)\b => A mark is a text, so it needs quote marks: `'pass'`.
coach: '(?!(pass|fail)')\w+' => The table knows two marks, `pass` and `fail`, in small letters.
coach: \b[Oo][Rr]\b => `OR` is content with one of the two. A change needs both marks: `AND`.
coach: [Cc][Oo][Uu][Nn][Tt]\s*[(]\s*[(]?\s*v[12] => COUNT counts a 0 as well as a 1, so it counts every question. SUM adds up the ones.
coach: [Ss][Uu][Mm]\(\s*v[12]\s*(<>|!=)\s*v[12]\s*\) => This counts every change, whichever way it went. Better and worse need a sum each.
coach: ^(?![\s\S]*\(\s*[Ss][Ee][Ll])[\s\S]*[Ww][Hh][Ee][Rr][Ee] => WHERE drops questions, and the third number needs them all. Put the tests into the sums.
coach: [Ss][Uu][Mm]\(\s*v[12]\s*=\s*'\w+'\s*\) => One mark alone shows no change. Ask for both: the mark in `v1` and the mark in `v2`.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+[Ss][Uu][Mm]\(\s*(v1\s*=\s*'pass'\s+[Aa][Nn][Dd]\s+v2\s*=\s*'fail'|v2\s*=\s*'fail'\s+[Aa][Nn][Dd]\s+v1\s*=\s*'pass') => Your first sum counts a pass that became a fail. That is worse. Better comes first: a fail that became a pass.
coach: v1\s*=\s*'(\w+)'\s+[Aa][Nn][Dd]\s+v2\s*=\s*'\1' => The same mark can be two passes or two fails. Compare the two columns with each other: `v1 = v2`.
coach: ^(?![\s\S]*(v1\s*=\s*v2|v2\s*=\s*v1|v1\s*(<>|!=)\s*v2|60)) => No sum here asks where the two versions have the same mark. That is the third number: `v1 = v2`.
miss: One row with three numbers. Together they are the 60 questions.
hint: Better is `v1 = 'fail' AND v2 = 'pass'`. In SQLite, SUM can add up such tests.
```

Seven better, five worse. Twelve answers changed, and two more are good.

What it cannot tell: whether 7 against 5 is more than luck. That comes next. And from the totals alone nobody can see any of this: two better and none worse is plus 2 as well.

You can now look behind a total and count both directions.

```checkpoint
choose: One version has 42 good answers, the other 44. How many questions changed?
  lang: sql
  ( ) Two | That is the least. There may be more, in both directions.
  (x) The totals do not say | Yes. Here it was twelve.
choose: Version 2 got 60 other questions. May you compare the two in pairs?
  lang: sql
  ( ) Yes, both had 60 | Then no question has two marks, so there are no pairs.
  (x) No | Yes. And its questions may have been easier.
```

## Ask a coin {#compare.coin}

Version 2 made 7 answers better and 5 worse. Did it get better, or was it lucky?

Suppose for a moment that it is neither better nor worse. Then each of the 12 changed questions could have gone either way, like a coin: heads is better, tails is worse. The 48 others say nothing here. So toss 12 coins, many times. How often do they split 7 to 5, or more unevenly?

```python body id=twelve-coins
from random import random, seed
seed(1)
far = 0
for k in range(2000):
    heads = 0
    for toss in range(12):
        heads += random() < 0.5
    if heads >= 7 or heads <= 5:
        far = far + 1
print(far / 2000)
```

```output
0.762
```

`random()` gives a number from 0 up to 1, and in half of all cases it is below 0.5. That is our heads. `seed(1)` starts chance at the same place each time, so you get the same number as this page.

In about 0.76 of the games, fair coins look at least as uneven. This share is the chance of luck. Its usual name is [[p-value|p-value]]. Here it is large: luck does such a thing all the time.

### Without tossing

You can work it out, too. `comb(12, 7)` is the number of ways in which 7 of 12 coins show heads. All ways together are `2 ** 12`, for each coin doubles them. This is the exact [[sign-test|sign test]]. For pass and fail, books also call it the exact McNemar test.

```widget cell id=sign-test
lang: python
title: Work it out without tossing
task: `better` and `worse` count the questions that changed. How often would fair coins split at least as unevenly? Add up the ways for `k`, the larger number, and for all beyond it, up to `n`. Double that, divide by `2 ** n`, and never go over 1. Then the last line prints True.
code:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = comb(n, k)
      p = ways / 2 ** n
      return round(p, 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
key:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
accept:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = 0
      for i in range(k, n + 1):
          ways = ways + comb(n, i)
      return round(min(1, 2 * ways / 2 ** n), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
needs: The four lines fit. Now finish the function `luck`, and let it work them out.
  def luck(better, worse):
reject:
  print('0.774')
  print('0.004')
  print('0.031')
  print('True')
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = comb(n, k)
      p = ways / 2 ** n
      return round(p, 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(p, 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = comb(n, k)
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, k) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(i, n) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / (2 * n)
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(max(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = better
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = min(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k + 1, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ^ n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return min(p, 1)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      for i in range(k, n + 1):
          ways = comb(n, i)
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = ways ** 2 / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1)) - 1
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = ways / 2 ** n
      return round(p, 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
expect:
  0.774
  0.004
  0.031
  True
coach: \b2\s*\*\s*n\b => `2 * n` is twice `n`. Each coin doubles the number of ways, so it takes two stars: `2 ** n`.
coach: \b2\s*\^\s*n\b => In Python the sign `^` does something else. A power has two stars: `2 ** n`.
coach: ^(?=[\s\S]*k\s*=\s*min\()[\s\S]*range\(\s*k\s*, => Here `k` is the smaller number, so nearly all splits are added up. Take the larger one: `max(better, worse)`.
coach: k\s*=\s*(better|worse)\b => Either of the two can be the larger one. Let Python choose: `max(better, worse)`.
coach: range\(\s*k\s*\+\s*1\s*, => This range begins too late. Your own split counts, too, so begin at `k`.
coach: for\s+i\s+in[^\n]*:\s*\n\s*ways\s*=\s*comb => With `=`, each round pushes the one before out. Add them up: `ways += comb(n, i)`.
coach: sum\(\s*range|sum\(\s*i\s+for => This adds up the numbers from `k` on. Add up the ways for each of them: `comb(n, i)`.
coach: comb\(\s*[ik]\s*, => First all coins, then how many of them agree: `comb(n, i)`.
coach: comb\(n,\s*k\)\s*\n?\s*for\b => `k` does not move, so each round adds the same ways. Use `i`: `comb(n, i)`.
coach: ^(?=[\s\S]*max\(better)[\s\S]*range\(\s*(0\s*,|1\s*,|n\b|k\s*\)|k\s*\+\s*1\s*\)) => This range starts too low. Begin at `k`, for only splits as uneven as yours count.
coach: range\(\s*k\s*,\s*n\s*\) => `range` stops before its end, so the case where all coins agree is missing. Go up to `n + 1`.
coach: ^(?![\s\S]*(range\(|while\b)) => This takes one split only, exactly `k`. More uneven ones count too: add up from `k` to `n`.
coach: max\(\s*(p\s*,\s*1|1\s*,\s*p)\s*\) => `max` takes the larger of the two. A chance ends at 1, so take the smaller: `min(p, 1)`.
coach: ^(?![\s\S]*\bround\() => Keep `round(..., 3)`, so that each chance has three places.
coach: ^(?![\s\S]*(\b2\s*\*(?!\*)|[^*\s]\s*\*=?\s*2\b|n\s*-\s*1)) => This asks for luck in one direction only. Luck could also have made the new version that much worse: double it.
coach: ^(?![\s\S]*(min\([^()]*\b1\b|min\(\s*1\s*,|>\s*1)) => Nothing here stops `p` at 1. With 3 and 3 the middle is counted twice, so write `min(p, 1)`.
miss: Four lines. The first is 0.774, the next two are below 0.05, and the last is True.
hint: `comb(12, 7)` is the number of ways to get 7 heads from 12 coins.
hint: `sum(comb(n, i) for i in range(k, n + 1))` adds up the ways from `k` to `n`.
```

From version 1 to 2, `p` is 0.774. The tossed coins came close. From 1 to 3, with 14 better and 2 worse, it is 0.004: luck does that in 4 of 1000 games. Many people draw the line at 0.05. That is a custom, not a law.

The third line is six changes, all for the worse: 0.031. With five it would be 0.062. So fewer than six changed questions never get below that line.

What it cannot tell: `p` is not the chance that the new version is no better. It says how often luck alone would look like this. And a large `p` does not show that two versions are the same. Perhaps you asked too few questions.

You can now say how often luck would do the same.

```checkpoint
choose: From version 1 to 2, `p` is 0.77. Are they equally good?
  lang: python
  ( ) Yes, that is shown now | Not seeing a difference is not the same as seeing that there is none.
  (x) Not shown | Yes. This test could not tell them apart.
choose: From version 1 to 3, `p` is 0.004. How much better is version 3?
  lang: python
  ( ) A great deal, since `p` is so small | A small `p` speaks against luck. It does not measure the gain.
  (x) `p` does not say | Yes. The next page does.
```

## How big is the gain? {#compare.range}

"So version 3 is better," says Mrs Flagg. "How much?" It gained 12 of 60, or 0.2. With 60 other questions it would be a little more or less. How much is a little?

Lay the marks of both versions side by side. In a sum, True counts as 1 and False as 0. So `b - a` is 1 for better, -1 for worse, and 0 for no change.

```python body id=from-1-to-3
import csv
with open('answers.csv') as f:
    rows = list(csv.DictReader(f))

def good(v):
    return [r['person'] == 'pass'
            for r in rows
            if r['version'] == v]

pairs = zip(good('1'), good('3'))
change = [b - a for a, b in pairs]
print(change[6:16])
print(sum(change) / len(change))
```

```output
[1, 0, 0, 0, 1, 1, 0, 0, 0, 0]
0.2
```

`good` gives a list of True and False, one for each question. The questions stand in the same order for each version, so `zip` puts the right ones together. The ten changes shown are those of questions 7 to 16.

### Draw from what you have

We have no other questions. So we draw from these 60. Write each change on a slip, and put the slips into Edmund's hat. Draw one, note it, and put it back. Do that 60 times and take the average. Some slips came twice, some never, so the average is a little different.

Do it 2000 times, sort the averages, and leave out 50 at either end. The middle 95 of 100 are the range of the gain. This is called the [[bootstrap]].

```widget cell id=draw-again
lang: python
title: Draw the questions again
task: From version 1 to 3 the test gains 12 of 60. In each of the 2000 rounds, draw 60 changes at random, with putting back, and note their average. Then the program sorts the averages and prints those at places 50 and 1949. Only the drawing is missing.
code:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          total += change[i]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
key:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * n)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
accept:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      drawn = [change[int(random() * n)] for i in range(n)]
      means.append(sum(drawn) / n)
  means = sorted(means)
  print(round(means[50], 2),
        round(means[1949], 2))
needs: The numbers fit. Now draw 2000 times, and read them from the list.
  range(2000)
reject:
  print('0.08 0.32')
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          total += change[i]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * n)
          total += change[at]
      means.append(total / n)
  print(round(means[50], 2),
        round(means[1949], 2))
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * n)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[0], 2),
        round(means[-1], 2))
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * n)
          total += change[at]
      means.append(total)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      at = int(random() * n)
      for i in range(n):
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random()) * n
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random())
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = round(random() * n)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = random() * n
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * n)
          total += at
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * n)
          total = change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      seed(4)
      total = 0
      for i in range(n):
          at = int(random() * n)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = random(0, n)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * n) + 1
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reject:
  from random import random, seed
  seed(1)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * n)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reject:
  from random import sample, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = sum(sample(change, n))
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reject:
  from random import random, seed
  seed(4)
  change = ([1] * 14 + [-1] * 2
            + [0] * 44)
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(10):
          at = int(random() * n)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
expect:
  0.08 0.32
coach: change\[i\] => Each round takes the same 60 changes, so nothing varies. Take one at a random place: `int(random() * n)`.
coach: int\(\s*random\(\)\s*\) => `int(random())` is always 0. Multiply first: `int(random() * n)`.
coach: \brandom\(\s*[^)\s] => Nothing goes into the brackets of `random()`. Multiply behind them: `int(random() * n)`.
coach: \*\s*(n|60)\s*\)\s*\+\s*1 => This gives places from 1 to 60. The list has the places 0 to 59, so leave out the `+ 1`.
coach: round\(\s*random\(\) => `round` can go up to 60, and there is no place 60. `int` cuts the rest off, so it ends at 59.
coach: change\[\s*random\(\)|at\s*=\s*random\(\) => A place must be a whole number. Put `int(...)` around it.
coach: \b(sample|shuffle)\( => This puts nothing back, so each change comes once. Draw each of the 60 anew: `int(random() * n)`.
coach: \n[ ]+seed\( => `seed` inside the loop starts chance at the same place each time. Leave it in the second line only.
coach: ^(?![\s\S]*\bseed\(\s*4\s*\)) => Keep `seed(4)`, so that chance starts where it does on this page.
coach: (\+=|=\s*total\s*\+)\s*(at|int\() => This adds up the places. Add the change that stands there: `change[at]`.
coach: total\s*=\s*change => With `=`, each change pushes the one before out. Add them up: `total += ...`
coach: random\(\)[^\n]*\n\s*for\s+i\s+in => Each round draws one place and takes it 60 times. Draw anew inside the inner loop.
coach: ^(?![\s\S]*(\.sort\(|sorted\()) => Nothing here sorts the list, so place 50 could hold any value. Sort the averages first.
coach: means\[(0|-1|1999)\]|(min|max)\(means => These are the two ends of all rounds, and they move out with each round. Leave 50 out at either end.
coach: append\(\s*total\s*\) => These are sums of 60 changes. Divide by `n` for the average.
miss: Two numbers, and 0.2 lies between them. Both are above 0.
hint: `int(random() * n)` is a random place from 0 to `n - 1`.
hint: The change at that place is `change[at]`.
```

The gain is 0.2, and its range goes from 0.08 to 0.32. On 60 questions that is 5 to 19 more good answers. Zero is not in it.

Try 7 better, 5 worse and 48 the same in the first lines, as from 1 to 2. The page says "Not yet", for that is not its task. But look at the range: it goes from below zero to above it.

What it cannot tell: whether these questions are like the real ones. Drawing them again makes no new questions. And with few questions, such a range is only rough.

You can now give a gain together with its range.

```checkpoint
choose: The range of a gain goes from -0.08 to 0.13. What do you report?
  lang: python
  ( ) A small gain | It may be one. It may also be a loss.
  (x) Perhaps worse, perhaps better | Yes. This test cannot tell.
choose: A gain of 0.02 has a `p` of 0.01. Is it worth its price?
  lang: python
  ( ) Yes, `p` is small | So it is hardly luck. That does not make it large.
  (x) That is not a question for a test | Yes. Somebody must weigh the gain against what it costs.
```

## Twenty versions, one winner {#compare.many}

Yusra writes twenty new prompts in one evening, and compares each with the old one. Prompt 14 wins, with a `p` of 0.03, its chance of luck from <<sec:evals:compare.coin|5.3>>. Edmund, the oldest guide, goes to fetch the good biscuits.

Too early. Suppose that all twenty are exactly as good as the old one. In one comparison, luck gets below 0.05 in at most 5 of 100 cases, and stays above in the others. How often does it stay above in all of them? Multiply 0.95 by itself, once for each try: `0.95 ** tries`. The rest is the chance that luck shows up at least once.

```python body id=one-of-twenty
for tries in (5, 20, 100):
    some = 1 - 0.95 ** tries
    up = 1 - 0.975 ** tries
    print(tries, round(some, 2),
          round(up, 2))
```

```output
5 0.23 0.12
20 0.64 0.4
100 0.99 0.92
```

The second number counts every `p` below 0.05. About half of these lucky versions look worse, not better. So the last number counts only the false winners. With twenty tries, that is up to 0.4.

"Up to", because this counts twenty separate tests. Here all are compared with the same old version, and then it is somewhat less. It is bad enough. This is the trouble with [[many-comparisons|many comparisons]].

### Two cures

- Share the luck: divide 0.05 by the number of tries. This rule is named after the mathematician Bonferroni.
- Better: take the one winner to the [[locked-set|locked set]], the questions in the drawer of <<sec:evals:cases.locked|2.5>>, once. That is one new test with one try.

```widget cell id=share-the-luck
lang: python
title: Share the luck
task: Five new versions each did better than the old one, and here are their chances of luck. The cautious rule: with five tries, `p` must be below 0.05 / 5. Print the names that pass, and then how many would pass without the rule.
code:
  p = {'A': 0.03, 'B': 0.009,
       'C': 0.6, 'D': 0.045,
       'E': 0.01}
  limit = 0.05
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
key:
  p = {'A': 0.03, 'B': 0.009,
       'C': 0.6, 'D': 0.045,
       'E': 0.01}
  limit = 0.05 / len(p)
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
accept:
  p = {'A': 0.03, 'B': 0.009,
       'C': 0.6, 'D': 0.045,
       'E': 0.01}
  limit = 0.05
  for name in p:
      if p[name] * 5 < limit:
          print(name, 'passes')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
needs: The lines fit. Now keep the loop, and let `limit` decide which names it prints.
  for name in p
reject:
  print('B passes')
  print('4 without it')
reject:
  p = {'A': 0.03, 'B': 0.009,
       'C': 0.6, 'D': 0.045,
       'E': 0.01}
  limit = 0.05
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
reject:
  p = {'A': 0.03, 'B': 0.009,
       'C': 0.6, 'D': 0.045,
       'E': 0.01}
  limit = 0.05 * len(p)
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
reject:
  p = {'A': 0.03, 'B': 0.009,
       'C': 0.6, 'D': 0.045,
       'E': 0.01}
  limit = len(p) / 0.05
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
reject:
  p = {'A': 0.03, 'B': 0.009,
       'C': 0.6, 'D': 0.045,
       'E': 0.01}
  limit = 0.05 / 6
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
reject:
  p = {'A': 0.03, 'B': 0.009,
       'C': 0.6, 'D': 0.045,
       'E': 0.01}
  limit = 0.05 / 4
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
reject:
  p = {'A': 0.03, 'B': 0.009,
       'C': 0.6, 'D': 0.045,
       'E': 0.01}
  limit = 0.05
  for name in p:
      if p[name] / 5 < limit:
          print(name, 'passes')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
reject:
  p = {'A': 0.03, 'B': 0.009,
       'C': 0.6, 'D': 0.045,
       'E': 0.01}
  limit = 0.05 / len(p)
  for name in p:
      if p[name] * 5 < limit:
          print(name, 'passes')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
reject:
  p = {'A': 0.03, 'B': 0.009,
       'C': 0.6, 'D': 0.045,
       'E': 0.01}
  limit = 0.05 / len(p)
  for name in p:
      if p[name] <= limit:
          print(name, 'passes')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
reject:
  p = {'A': 0.03, 'B': 0.009,
       'C': 0.6, 'D': 0.045,
       'E': 0.01}
  limit = 0.05 / len(p)
  for name in p:
      if p[name] > limit:
          print(name, 'passes')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
reject:
  p = {'A': 0.03, 'B': 0.009,
       'C': 0.6, 'D': 0.045,
       'E': 0.01}
  limit = 0.05 / len(p)
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [name for name in p
           if p[name] < limit]
  print(len(loose), 'without it')
reject:
  p = {'A': 0.03, 'B': 0.009,
       'C': 0.6, 'D': 0.045,
       'E': 0.01}
  limit = 0.05 / 2
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
reject:
  p = {'A': 0.03, 'B': 0.009,
       'C': 0.6, 'D': 0.045,
       'E': 0.01}
  limit = 0,05 / 5
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [name for name in p
           if p[name] < 0.05]
  print(len(loose), 'without it')
expect:
  B passes
  4 without it
coach: 0\.05\s*\*|\*\s*0\.05 => That makes the limit larger, so more would get through. Five tries must share the 0.05: divide.
coach: (len\(p\)|\b5)\s*/\s*0\.05 => The division is upside down. The 0.05 is shared among the tries, so it stands in front.
coach: 0\.05\s*/\s*(6|\(\s*len\(p\)\s*\+\s*1\s*\)) => With the old one there are six versions, but only five comparisons. Divide by 5.
coach: 0\.05\s*/\s*(4|[(]?\s*len\((p\)\s*-|loose)) => Divide by all the tries, also by those that did not come near the limit. There were five.
coach: p\[name\]\s*/ => A smaller `p` gets through more often. Divide the limit instead.
coach: ^(?=[\s\S]*limit\s*=\s*0\.05\s*/)[\s\S]*p\[name\]\s*\* => Here the five tries count twice: once in the limit, and once in `p`. Once is enough.
coach: <=\s*limit => The rule says below the limit. A `p` of 0.01 lies on it, not below: `<`.
coach: >=?\s*limit => This picks the versions above the limit, where luck may explain the gain. You want those below it.
coach: if\s+p\[name\]\s*<\s*limit\s*\] => The last line counts without the rule. So its list keeps the 0.05.
coach: limit\s*=\s*0?\.05\s*\n => Here each version has the full 0.05 to itself. Divide the limit by the number of tries.
syntax: \b0,0?5 => Python writes a point where you may write a comma: `0.05`.
miss: Two lines: one name with `passes`, then `4 without it`.
hint: `len(p)` is the number of tries.
```

Four would have won, and one is left. The rule is strict, so it can also stop a version that is truly better.

What it cannot tell: anything, if nobody says how many tries there were. So write them all down, also those that lost.

You can now ask the winner how many others there were.

```checkpoint
choose: "Prompt 14 won, with `p` 0.03." What do you ask first?
  lang: python
  ( ) What prompt 14 says | Later. First find out whether it won at all.
  (x) How many prompts there were | Yes. One winner of twenty is what luck does.
choose: What is the drawer with the locked questions good for here?
  lang: python
  (x) A fresh test for the one winner | Yes. There it has only one try.
  ( ) A test for all twenty | Then luck has twenty tries again, and the drawer is used up.
```

## Ask five times {#compare.again}

"Can I get out at 20:00?" Yusra asked Herald 3 this five times. Four answers were good, and one was not. The question was the same, and so was the recipe.

A language model picks among likely words, and chance has a hand in it. So the tool is [[wavering]]. A low [[temperature]], one of its settings, makes it waver less. Even the lowest does not promise the same answer each time.

Yusra asked 20 of the 60 questions five times each. `tries` has a letter for each answer, `P` for pass and `F` for fail. `count('P')` counts the passes.

```python body id=five-tries
import csv
with open('tries.csv') as f:
    rows = list(csv.DictReader(f))
for r in rows[:4]:
    print(r['id'], r['tries'],
          r['tries'].count('P'))
```

```output
Q01 PPPPP 5
Q03 PPPPP 5
Q07 PPFPP 4
Q08 FPFFF 1
```

How good is Herald 3 on these questions? That depends on what you count.

```widget cell id=once-always-usually
lang: python
title: Which number do you report?
task: Herald 3 was asked 20 questions, five times each. `P` is a pass. Print four numbers of 20: how many pass the first time, how many every time, how many at least once, and how many in the mean of the five tries. For the last one, count every single `P` in `p`.
code:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
  print(first, always, once,
        p / 5)
key:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t == 'PPPPP'
      once += 'P' in t
      p += t.count('P')
  print(first, always, once,
        p / 5)
accept:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  t = [r['tries'] for r in rows]
  print(sum(x[0] == 'P' for x in t), sum('F' not in x for x in t), sum(x != 'FFFFF' for x in t),
        ''.join(t).count('P') / 5)
needs: The numbers fit. Now let the program count them in the file.
  'tries.csv'
reject:
  print('15 11 19 16.0')
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
  print(first, always, once,
        p / 5)
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += 'P' in t
      once += t == 'PPPPP'
      p += t.count('P')
  print(first, always, once,
        p / 5)
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t.count('P') >= 3
      once += 'P' in t
      p += t.count('P')
  print(first, always, once,
        p / 5)
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t == 'PPPPP'
      once += 'P' in t
  print(first, always, once,
        p / 5)
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t == 'P'
      once += 'P' in t
      p += t.count('P')
  print(first, always, once,
        p / 5)
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t.count('P') >= 4
      once += 'P' in t
      p += t.count('P')
  print(first, always, once,
        p / 5)
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t == 'PPPPP'
      once += t.count('P') > 1
      p += t.count('P')
  print(first, always, once,
        p / 5)
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t == 'PPPPP'
      once += 'P' in t
      p += t.count('P')
  print(first, always, once,
        p / 20)
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t == 'PPPPP'
      p += t.count('P')
  print(first, always, once,
        p / 5)
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t == 'PPPPP'
  print(first, always, once,
        p / 5)
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t == 'PPPPP'
      once += t.count('P') == 1
      p += t.count('P')
  print(first, always, once,
        p / 5)
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t == 'PPPPP'
      once += 'F' in t
      p += t.count('P')
  print(first, always, once,
        p / 5)
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t == 'PPPPP'
      once += 'P' in t
      p += 'P' in t
  print(first, always, once,
        p / 5)
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always = t == 'PPPPP'
      once = 'P' in t
      p = t.count('P')
  print(first, always, once,
        p / 5)
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      always += t == 'PPPPP'
      once += 'P' in t
      p += t.count('F')
  print(first, always, once,
        p / 5)
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[1] == 'P'
      always += t == 'PPPPP'
      once += 'P' in t
      p += t.count('P')
  print(first, always, once,
        p / 5)
expect:
  15 11 19 16.0
coach: \b(always|once|p)\s*=\s*(t\b|\'P\') => With `=`, each question pushes the one before out. Add them up with `+=`.
coach: always\s*\+=\s*['\"]P['\"]\s+in => `always` asks for one `P` here, and that is at least once. Every time means `PPPPP`.
coach: (always|once)\s*\+=\s*t\s*==\s*['\"]P['\"] => `t` holds five signs, so it is never the same as a single `P`.
coach: always\s*\+=\s*t\.count\(['\"]P['\"]\)\s*>=?\s*[1-4]\b => Most of the time is not every time. That is all five.
coach: once\s*\+=\s*t\.count\(['\"]P['\"]\)\s*(>\s*1|>=\s*[2-5])\b => At least once begins with a single `P`. Is there one in `t`?
coach: \bp\s*/\s*(20|100)\b => All four numbers are out of 20. Each question had five tries, so divide by 5.
coach: once\s*\+=\s*t\.count\(['\"]P['\"]\)\s*==\s*1 => `== 1` is exactly once. At least once is one `P` or more.
coach: once\s*\+=\s*['\"]F['\"] => `once` asks for a fail here. At least one pass means that a `P` stands in `t`.
coach: \bp\s*\+=\s*(['\"]P['\"]\s+in|t\b(?!\.)) => This adds 1 for a question at most. `t.count('P')` counts every single pass in it.
coach: ^(?![\s\S]*\b(always|sum)\b\s*(\+=|=\s*(always|sum|len)|\()) => `always` is never counted. Look at all five signs of `t`: are they `PPPPP`?
coach: ^(?![\s\S]*\b(once|sum)\b\s*(\+=|=\s*(once|sum|len)|\()) => `once` is never counted. It asks whether a `P` stands anywhere in `t`.
coach: ^(?![\s\S]*(\bp\s*(\+=|=\s*(p|sum))|\.count\()) => `p` is never counted. Add up every single pass: `t.count('P')`.
miss: One line with four numbers. The second is the smallest, and the third the largest.
hint: `t == 'PPPPP'` is every time. `'P' in t` is at least once.
hint: `t.count('P')` says how many of the five tries passed.
```

15, 11, 19 and 16.0, for the same tool and the same questions. So always say which one you mean.

- A guest asks once. For guests the mean fits best, 16.0 of 20. The first try is one draw of the same thing, and it throws four answers away.
- A tool that works alone all day needs a [[pass-every-time|pass every time]]: 11.
- "At least once" gives 19. It sounds best, and helps nobody who asks once.

The question stays the unit. These are 100 answers, but still only 20 questions. More tries show how much the tool wavers. Only more questions show what else it gets wrong.

What it cannot tell: what the sixth try gives. Five passes are no promise.

You can now test a tool that does not always say the same.

```checkpoint
choose: "Right in 0.95 of all cases, at least once in five tries." Who should not write that?
  lang: python
  (x) Somebody whose guests ask once | Yes. They need the mean.
  ( ) Nobody, for it is true | True, but it answers a question that no guest has.
choose: 20 questions were asked five times each. How large is the test?
  lang: python
  ( ) 100 questions | There are 100 answers. The same question five times is still one.
  (x) 20 questions | Yes. For what guests ask, only new questions count.
```

## A total that lies {#compare.groups}

For a day, two versions of Herald answered real guests. The table `live` has a row for each version and kind of question. `asked` is the number of questions, and `good` the number of good answers.

```sql body id=old-against-new
SELECT version,
  SUM(asked) AS asked,
  ROUND(1.0 * SUM(good)
        / SUM(asked), 2) AS good
FROM live
GROUP BY version
ORDER BY version;
```

```output
version | asked | good
--------+-------+-----
new     | 100   | 0.75
old     | 100   | 0.5
```

"Half against three quarters!" says Edmund. "The new one it is." Yusra wants to see the two kinds of question apart: `plain` ones and `tricky` ones.

```widget cell id=same-mixture
lang: sql
title: Look at the groups
task: The new version seems far better on real guests. Show one row for each version and kind, in that order, with its share of good answers. Two places.
code:
  SELECT version,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version
  ORDER BY version;
key:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
accept:
  SELECT version, kind,
    ROUND(good * 1.0 / asked, 2)
  FROM live
  ORDER BY version, kind;
needs: The shares fit. Now let SQL work them out from the table `live`.
  FROM live
reject:
  SELECT * FROM (VALUES
    ('new', 'plain', 0.85),
    ('new', 'tricky', 0.35),
    ('old', 'plain', 0.9),
    ('old', 'tricky', 0.4));
reject:
  SELECT version,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version
  ORDER BY version;
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version
  ORDER BY version;
reject:
  SELECT version, kind,
    ROUND(SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reject:
  SELECT version, kind,
    ROUND(SUM(good)
          / SUM(asked) * 1.0, 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reject:
  SELECT kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY kind
  ORDER BY kind;
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / 100, 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / COUNT(*), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  ORDER BY version, kind;
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good / asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reject:
  SELECT version, kind,
    ROUND(100.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reject:
  SELECT version,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY kind, version;
reject:
  SELECT kind, version,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  WHERE kind = 'plain'
  GROUP BY version, kind
  ORDER BY version, kind;
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(asked)
          / SUM(good), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
expect:
  new | plain | 0.85
  new | tricky | 0.35
  old | plain | 0.9
  old | tricky | 0.4
coach: \b100(\.0)?\s*\*|\*\s*100\b => Leave out the 100. This page shows shares, such as 0.85.
coach: /\s*100\b => Each group was asked another number of questions. Divide by its own `SUM(asked)`.
coach: [Cc][Oo][Uu][Nn][Tt]\( => COUNT counts the rows of the table, not the questions. `SUM(asked)` adds those up.
coach: ^(?=[\s\S]*[Ss][Uu][Mm]\()(?![\s\S]*[Gg][Rr][Oo][Uu][Pp]) => Without GROUP BY, SUM puts all rows into one. Group by `version, kind`.
coach: \(\s*good\s*/\s*asked => Here a whole number is divided by a whole number, and the rest is dropped. Write `1.0 *` in front of `good`.
coach: \)\s*/\s*[Ss][Uu][Mm]\([^)]*\)\s*\*\s*1\.0 => The 1.0 comes too late: the division has dropped the rest already. Put it in front of the `/`.
coach: ^(?![\s\S]*(1\.0|\b1\.|[Cc][Aa][Ss][Tt]|[Tt][Oo][Tt][Aa][Ll]))[\s\S]*/ => A whole number divided by a whole number drops the rest. Write `1.0 *` in front.
coach: [Ww][Hh][Ee][Rr][Ee] => WHERE leaves out some of the guests. The task wants all four groups.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]\s+kind\s*(;|$|[Oo][Rr][Dd]) => This puts the two versions into one group. Group by both: `version, kind`.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]\s+version\s*(;|$|[Oo][Rr][Dd]) => This makes one row for each version. The task wants one for each version and kind: `GROUP BY version, kind`.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+version\s*,(?!\s*kind) => Nobody can see which group a row is. Show the kind behind the version.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+kind|[Oo][Rr][Dd][Ee][Rr]\s+[Bb][Yy]\s+kind => The task names the version first, then the kind. Keep that order in the columns and in ORDER BY.
miss: Four rows: version, kind, share. Then compare plain with plain, and tricky with tricky.
hint: `GROUP BY version, kind` makes a group of each pair.
```

In each kind, the new version is 0.05 worse. And yet its total is far better. How can that be?

```widget scene id=who-got-which-guests
title: Who got which guests
step: The new version answered in the morning, when school classes ask plain things. The old one had the evenings.
  tile new "80 plain, 20 tricky"
  tile old "20 plain, 80 tricky"
step: So the totals compare mornings with evenings, not one version with another.
  tile new "75 of 100"
  tile old "50 of 100"
step: Let a coin decide for each guest who answers. Then both versions meet nearly the same mixture.
  tile coin "new or old" new
  tile new "51 plain, 49 tricky"
  tile old "49 plain, 51 tricky"
```

The new version got 80 plain questions, and 68 of its answers to them were good. With 7 good ones of 20 tricky ones, that makes 75 of 100. The old one had to live mostly on tricky questions. So each version met another [[mixture]]. If every group says the opposite of the total, it is called Simpson's paradox. The hour of the day was the disturbing factor.

Is the new one worse, then? That is not shown either. Two of the groups have only 20 questions, and there 0.05 is one answer. What is shown: this total misleads.

The cure is an [[ab-test|A/B test]]: a coin decides which guest gets which version. Or ask both versions the same questions, as in <<sec:evals:compare.pairs>>.

What it cannot tell: which group you forgot to look at. The coin helps there, too, for it also mixes what nobody thought of.

You can now look into the groups before you believe a total.

```checkpoint
choose: Why did the new version look so much better?
  lang: sql
  ( ) It was better at tricky questions | Its share there is lower, not higher.
  (x) It got most of the plain questions | Yes. Plain ones are easier for both.
choose: Is it worse, then?
  lang: sql
  ( ) Yes, in both kinds | With 20 questions in a group, that is one answer.
  (x) Perhaps. Ask both the same questions | Yes. Then the mixture is the same.
choose: What does the coin do in an A/B test?
  lang: sql
  ( ) It picks the better version | It knows nothing about versions.
  (x) It gives both nearly the same mixture | Yes, give or take luck.
```

## Squire, second try {#compare.workshop}

This page has no new idea. You do to Squire what you did to Herald. Squire is the second AI tool: it reads letters from groups and makes a record of each, with the day, the people and lunch. In <<sec:evals:good.workshop>>, Yusra judged 24 of its records.

Now Squire has a new prompt, and has read the same 24 letters again. Her old marks stand in the column `yusra`, the new ones in `second`.

```python body id=thirteen-to-nineteen
import csv
with open('squire.csv') as f:
    rows = list(csv.DictReader(f))
for who in ('yusra', 'second'):
    n = 0
    for r in rows:
        n += r[who] == 'pass'
    print(who, n, 'of', len(rows))
```

```output
yusra 13 of 24
second 19 of 24
```

```widget cell id=ws5-which-letters
lang: python
title: Which letters changed?
task: Squire got a new prompt, and Yusra judged again, in the column `second`. Print two lines: the ids of the letters that became good, then those that became bad.
code:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['second'] == 'pass':
          better.append(r['id'])
  print(*better)
  print(*worse)
key:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['yusra'] != r['second']:
          if r['second'] == 'pass':
              better.append(r['id'])
          else:
              worse.append(r['id'])
  print(*better)
  print(*worse)
accept:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      pair = r['yusra'], r['second']
      if pair == ('fail', 'pass'):
          better.append(r['id'])
      if pair == ('pass', 'fail'):
          worse.append(r['id'])
  print(*better)
  print(*worse)
needs: Those are the right letters. Now let the program find them in the file.
  'squire.csv'
reject:
  print('L01 L05 L10 L11 L14 L15 L17 L20')
  print('L09 L13')
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['second'] == 'pass':
          better.append(r['id'])
  print(*better)
  print(*worse)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['second'] == 'pass':
          better.append(r['id'])
      else:
          worse.append(r['id'])
  print(*better)
  print(*worse)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['yusra'] != r['second']:
          if r['yusra'] == 'pass':
              better.append(r['id'])
          else:
              worse.append(r['id'])
  print(*better)
  print(*worse)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['yusra'] == 'fail' and r['second'] == 'pass':
          better.append(r['id'])
      else:
          worse.append(r['id'])
  print(*better)
  print(*worse)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['yusra'] == 'fail' and r['second'] == 'pass':
          better.append(r['id'])
  print(*better)
  print(*worse)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['yusra'] == r['second']:
          if r['second'] == 'pass':
              better.append(r['id'])
          else:
              worse.append(r['id'])
  print(*better)
  print(*worse)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['judge'] != r['second']:
          if r['second'] == 'pass':
              better.append(r['id'])
          else:
              worse.append(r['id'])
  print(*better)
  print(*worse)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['yusra'] != r['second']:
          if r['second'] == 'pass':
              better.append(r['id'])
          else:
              worse.append(r['id'])
  print(better)
  print(worse)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['yusra'] != r['second']:
          if r['second'] == 'pass':
              better.append(r['id'])
          else:
              worse.append(r['id'])
  print(*worse)
  print(*better)
expect:
  L01 L05 L10 L11 L14 L15 L17 L20
  L09 L13
coach: r\[['\"](edmund|again|judge)['\"]\] => That column holds other marks. The old marks of Yusra are in `yusra`, and the new ones in `second`.
coach: ^(?![\s\S]*yusra) => This looks at the new mark only, so letters that were good before get in as well. Ask for the old mark, too.
coach: if r\[['\"]yusra['\"]\] == ['\"]pass['\"]:\s*\n\s*better => A letter with a pass in `yusra` was good before, so it cannot become good. The new mark is `second`.
coach: \band\b[^\n]*:\s*\n[^\n]*append[^\n]*\n\s*else: => `else` takes all the others, also the letters that did not change. Give the worse ones a test of their own.
coach: print\(\s*(better|worse)\s*\) => Keep the star in `print(*better)`. It hands over the ids one by one, without brackets.
coach: ^(?![\s\S]*worse(\.append|\s*=\s*\[\s*r)) => Nothing goes into `worse` yet. A letter belongs there if a pass became a fail.
coach: r\['yusra'\] == r\['second'\]:(?!\s*\n\s*continue) => This picks the letters whose mark stayed the same. You want those where the two marks differ: `!=`.
miss: Two lines of ids: eight letters got better, and two worse.
hint: A letter that got better: `yusra` is `fail`, and `second` is `pass`.
```

Eight better, two worse. Read those two first:

```file name=squire.csv ids=L09,L13 fields=letter
```

In both, a number takes some thought: how many come, and how many want lunch. That is a guess to follow up, and no more.

Now ask the coin of <<sec:evals:compare.coin|5.3>>. `luck(8, 2)` gives 0.109. So luck can do this, in about one game of nine. That does not mean that nothing was gained. The test is small.

How large would it have to be? Suppose that a larger test has the same mixture: 8 better and 2 worse in every 24 letters.

```widget cell id=ws5-how-many-letters
lang: python
title: How many letters would do?
task: 8 better and 2 worse could be luck. Let the test grow to twice and to three times as many letters, with the same mixture of better and worse. Print the number of letters and `p` for each size. From which of the three on is `p` below 0.05?
code:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            luck(8, 2))
key:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            luck(8 * times,
                 2 * times))
accept:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            luck(times * 8, times * 2))
needs: The lines fit. Now let `luck` work them out.
  def luck(better, worse):
reject:
  print('24 0.109')
  print('48 0.012')
  print('72 0.001')
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            luck(8, 2))
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            luck(8 * times,
                 2))
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            luck(8,
                 2 * times))
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            round(luck(8, 2) / times, 3))
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            luck(8 + times,
                 2 + times))
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            luck(8 ** times,
                 2 ** times))
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            luck(24 * times,
                 2 * times))
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            luck(10 * times,
                 2 * times))
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in (1, 2, 3):
      print(24 * times,
            luck(16, 4))
expect:
  24 0.109
  48 0.012
  72 0.001
coach: luck\(8,\s*2\)\s*[/*] => You cannot go on from a finished chance. Work it out anew, with more letters on both sides.
coach: luck\(8,\s*2\) => `luck` gets 8 and 2 in each round. Let both numbers grow with `times`.
coach: (8\s*\*\s*times|times\s*\*\s*8),\s*2\)|luck\(8, => More letters bring more of both kinds. The better and the worse ones grow by the same factor.
coach: \+\s*times => Twice as many letters means times 2, not plus 2. Multiply with `*`.
coach: luck\([^\n]*\*\* => Two stars make a power: `8 ** 2` is 64. Twice as many is `8 * 2`, with one star.
coach: luck\(\s*(24|19|13|10)\b => `luck` wants the letters that changed: first the 8 that got better, then the 2 that got worse.
miss: Three lines: 24, 48 and 72 letters, each with its `p`.
hint: Twice as many letters: 16 better and 4 worse.
```

With 48 letters `p` would be 0.012. But luck changes the mixture, too. Suppose that the gain is truly this large. Then 48 new letters get below 0.05 in about seven tests of ten, and 72 in nine of ten. So plan for more than the least.

Fix the number before you start, and take new letters. Do not add them to the 24 that gave you the idea.

What it cannot tell: whether the next letters are like these. In August people may write other letters than in June.

You can now say what a small test shows, and plan the next one.

```checkpoint
choose: "Is the new Squire better?" asks Mrs Flagg. What do you say?
  lang: python
  ( ) Yes, 19 instead of 13 | It looks so. But luck can do that.
  ( ) No, `p` is above 0.05 | A small test is no proof that nothing is there.
  (x) Probably, but it is not shown | Yes. Say also how many new letters you want.
choose: May you add a few letters to these 24, look at `p`, and go on until it is small?
  lang: python
  ( ) Yes, more letters are always better | More are better if you fix the number first.
  (x) No | Yes. Whoever looks again and again gives luck a new try each time.
```
