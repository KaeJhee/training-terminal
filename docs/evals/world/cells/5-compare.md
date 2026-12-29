# compare.one Change one thing (290)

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

```widget cell id=what-was-changed
lang: python
title: What was changed?
task: Each version of Herald has a recipe. Print a list for each step from one version to the next: the names of the parts that changed. Keep the loop, and print only the two lists. Then look at them: which step cannot tell why the score moved?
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
needs: Those are the right names. Now let the loop find them: compare the values of `a` with those of `b`, such as `b[part]`.
  b[
reject:
  print(['prompt'])
  print(['prompt', 'examples', 'model'])
reply: Those are the right names. Now let the loop find them, with each version beside the one before it: `v2, v3`.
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
reply: Those are the right names. Now let the loop find them, with each version beside the one before it: `v2, v3`.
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
reply: This test keeps the parts that stayed the same. You want the others.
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
reply: This collects what stands behind the name, such as `large`. Collect the name itself, `part`.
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
reply: This collects what stands behind the name, such as `large`. Collect the name itself, `part`.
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
reply: Nothing here compares the two recipes yet, so every part is kept. Keep a part only if its value in `a` is not the one in `b`.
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
reply: One side of the sign is not a value of a part. Compare `a[part]` with `b[part]`.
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
reply: One side of the sign is not a value of a part. Compare `a[part]` with `b[part]`.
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
reply: All recipes have the same names, so looking for a name in `b` tells you nothing. Compare the values: `a[part]` with `b[part]`.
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
reply: All recipes have the same names, so looking for a name in `b` tells you nothing. Compare the values: `a[part]` with `b[part]`.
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
reply: One side of the sign is not a value of a part. Compare `a[part]` with `b[part]`.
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
reply: This asks about the same version in each round. In the loop, the two versions are called `a` and `b`.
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
reply: This asks which value is larger. You ask whether the two differ: `!=`.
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
reply: All recipes have the same names, so looking for a name in `b` tells you nothing. Compare the values: `a[part]` with `b[part]`.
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
reply: `part` is a name of the program, not a text. Leave out the quote marks: `a[part]`.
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
reply: This counts the parts. The task wants their names.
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
reply: One `=` puts a value away. To compare, Python wants two signs: `==` or `!=`.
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
reply: The sign for not the same is `!=`, with the `!` in front.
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
reply: Two lists of names such as `prompt`, and nothing else: one name in the first, three in the second.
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
      for part in a:
          if a[part] != b[part]:
              print(part)
reply: This prints the names one below the other. Collect the names of a step in one list, and print the list.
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
             if a[part] != b[part]])
  print('the step from 2 to 3')
reply: Print only the two lists. The question at the end of the task is for you to answer, not for the program.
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
      pass
  print(['prompt'])
  print(['prompt', 'examples', 'model'])
reply: Those are the right names. Now let the loop find them: compare the values of `a` with those of `b`, such as `b[part]`.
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
coach: print\(\s*part\s*\) => This prints the names one below the other. Collect the names of a step in one list, and print the list.
coach: print\(\s*f?['"][^'"\n]*['"]\s*\) => Print only the two lists. The question at the end of the task is for you to answer, not for the program.
syntax: =! => The sign for not the same is `!=`, with the `!` in front.
syntax: \]\s*=\s*b\[ => One `=` puts a value away. To compare, Python wants two signs: `==` or `!=`.
miss: Two lists of names such as `prompt`, and nothing else: one name in the first, three in the second.
hint: A list like this can end with an `if`.
hint: The value of a part is `a[part]` in one version, and `b[part]` in the next.
```

# compare.pairs Question by question (220)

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
needs: The numbers fit. Now let SQL count them in the table `cases`, from the columns `v1` and `v2`.
  v1
reject:
  SELECT 7, 5, 48;
reply: The numbers fit. Now let SQL count them in the table `cases`, from the columns `v1` and `v2`.
reject:
  SELECT
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS better,
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reply: Your first sum counts a pass that became a fail. That is worse. Better comes first: a fail that became a pass.
reject:
  SELECT
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = 'pass'
      AND v2 = 'pass') AS same
  FROM cases;
reply: The same mark can be two passes or two fails. Compare the two columns with each other: `v1 = v2`.
reject:
  SELECT
    SUM(v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reply: One mark alone shows no change. Ask for both: the mark in `v1` and the mark in `v2`.
reject:
  SELECT
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS better,
    SUM(v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reply: One mark alone shows no change. Ask for both: the mark in `v1` and the mark in `v2`.
reject:
  SELECT
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse
  FROM cases;
reply: No sum here asks where the two versions have the same mark. That is the third number: `v1 = v2`.
reject:
  SELECT SUM(v1 = 'fail' AND v2 = 'pass') AS better FROM cases;
reply: No sum here asks where the two versions have the same mark. That is the third number: `v1 = v2`.
reject:
  SELECT SUM(v1 <> v2) AS changed, SUM(v1 = v2) AS same FROM cases;
reply: This counts every change, whichever way it went. Better and worse need a sum each.
reject:
  SELECT
    COUNT(v1 = 'fail'
        AND v2 = 'pass') AS better,
    COUNT(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    COUNT(v1 = v2) AS same
  FROM cases;
reply: COUNT counts a 0 as well as a 1, so it counts every question. SUM adds up the ones.
reject:
  SELECT
    SUM(v1 = 'fail'
        OR v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reply: `OR` is content with one of the two. A change needs both marks: `AND`.
reject:
  SELECT v1, v2, COUNT(*) AS n
  FROM cases
  GROUP BY v1, v2;
reply: GROUP BY makes a row for each group. The task wants one row, so leave it out and write three sums.
reject:
  SELECT
    SUM(v1 = 'fail'
        AND v3 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reply: Only versions 1 and 2 count here. Take the columns `v1` and `v2`.
reject:
  SELECT
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases
  WHERE v1 <> v2;
reply: WHERE drops questions, and the third number needs them all. Put the tests into the sums.
reject:
  SELECT
    SUM(v1 = fail
        AND v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reply: A mark is a text, so it needs quote marks: `'pass'`.
reject:
  SELECT
    SUM(v1 = 'failed'
        AND v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    SUM(v1 = v2) AS same
  FROM cases;
reply: The table knows two marks, `pass` and `fail`, in small letters.
reject:
  SELECT
    SUM(v1 = 'fail'
        AND v2 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v2 = 'fail') AS worse,
    COUNT(*) AS same
  FROM cases;
reply: No sum here asks where the two versions have the same mark. That is the third number: `v1 = v2`.
reject:
  SELECT COUNT(*) FROM cases WHERE v1 = 'fail' AND v2 = 'pass';
reply: WHERE drops questions, and the third number needs them all. Put the tests into the sums.
reject:
  SELECT SUM(v1 = 'fail' AND v2 = 'pass') FROM cases
  UNION ALL
  SELECT SUM(v1 = 'pass' AND v2 = 'fail') FROM cases
  UNION ALL
  SELECT SUM(v1 = v2) FROM cases;
reply: The task wants one row. Put all three behind one SELECT, with commas between them.
reject:
  SELECT SUM(v1 = v2) AS same, SUM(v1 = 'fail' AND v2 = 'pass') AS better, SUM(v1 = 'pass' AND v2 = 'fail') AS worse FROM cases;
reply: The questions with the same mark come last. The order is: better, worse, the same.
reject:
  SELECT
    SUM(v2 = 'pass')
      - SUM(v1 = 'pass') AS better
  FROM cases;
reply: This takes one total from the other, so better and worse cancel out. Give each direction a sum of its own.
reject:
  SELECT 7, 5, 48
  FROM cases
  LIMIT 1;
reply: The numbers fit. Now let SQL count them in the table `cases`, from the columns `v1` and `v2`.
reject:
  SELECT
    SUM(v1 = 'fail'
        AND v3 = 'pass') AS better,
    SUM(v1 = 'pass'
        AND v3 = 'fail') AS worse,
    SUM(v1 = v3) AS same
  FROM cases;
reply: Only versions 1 and 2 count here. Take the columns `v1` and `v2`.
expect:
  7 | 5 | 48
coach: [Uu][Nn][Ii][Oo][Nn]|;\s*[Ss][Ee][Ll] => The task wants one row. Put all three behind one SELECT, with commas between them.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy] => GROUP BY makes a row for each group. The task wants one row, so leave it out and write three sums.
coach: \bv[34]\b => Only versions 1 and 2 count here. Take the columns `v1` and `v2`.
coach: \)\s*-\s*[Ss][Uu][Mm] => This takes one total from the other, so better and worse cancel out. Give each direction a sum of its own.
coach: =\s*(pass|fail)\b => A mark is a text, so it needs quote marks: `'pass'`.
coach: ['"](?!(pass|fail)['"])\w+['"] => The table knows two marks, `pass` and `fail`, in small letters.
coach: \b[Oo][Rr]\b => `OR` is content with one of the two. A change needs both marks: `AND`.
coach: [Cc][Oo][Uu][Nn][Tt]\s*[(]\s*[(]?\s*v[12] => COUNT counts a 0 as well as a 1, so it counts every question. SUM adds up the ones.
coach: [Ss][Uu][Mm]\(\s*v[12]\s*(<>|!=)\s*v[12]\s*\) => This counts every change, whichever way it went. Better and worse need a sum each.
coach: ^(?![\s\S]*\(\s*[Ss][Ee][Ll])[\s\S]*[Ww][Hh][Ee][Rr][Ee] => WHERE drops questions, and the third number needs them all. Put the tests into the sums.
coach: [Ss][Uu][Mm]\(\s*v[12]\s*=\s*['"]\w+['"]\s*\) => One mark alone shows no change. Ask for both: the mark in `v1` and the mark in `v2`.
coach: v1\s*=\s*v2\b[\s\S]*,[\s\S]*v[12]\s*=\s*['"] => The questions with the same mark come last. The order is: better, worse, the same.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+[Ss][Uu][Mm]\(\s*(v1\s*=\s*['"]pass['"]\s+[Aa][Nn][Dd]\s+v2\s*=\s*['"]fail['"]|v2\s*=\s*['"]fail['"]\s+[Aa][Nn][Dd]\s+v1\s*=\s*['"]pass['"]) => Your first sum counts a pass that became a fail. That is worse. Better comes first: a fail that became a pass.
coach: v1\s*=\s*['"](\w+)['"]\s+[Aa][Nn][Dd]\s+v2\s*=\s*['"]\1['"] => The same mark can be two passes or two fails. Compare the two columns with each other: `v1 = v2`.
coach: ^(?![\s\S]*(v1\s*=\s*v2|v2\s*=\s*v1|v1\s*(<>|!=)\s*v2|60)) => No sum here asks where the two versions have the same mark. That is the third number: `v1 = v2`.
miss: One row with three numbers, in this order: better, worse, the same. Together they are the 60 questions.
hint: Better is `v1 = 'fail' AND v2 = 'pass'`. In SQLite, SUM can add up such tests.
```

# compare.coin Ask a coin (320)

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
needs: The four lines fit. Now finish the function `luck`, and let it work out each `p`.
  7, 5
reject:
  print('0.774')
  print('0.004')
  print('0.031')
  print('True')
reply: The four lines fit. Now finish the function `luck`, and let it work them out.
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
reply: This takes one split only, exactly `k`. More uneven ones count too: add up from `k` to `n`.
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
reply: This asks for luck in one direction only. Luck could also have made the new version that much worse: double it.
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
reply: `range` stops before its end, so the case where all coins agree is missing. Go up to `n + 1`.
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
reply: Nothing here stops `p` at 1. With 3 and 3 the middle is counted twice, so write `min(p, 1)`.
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
reply: This takes one split only, exactly `k`. More uneven ones count too: add up from `k` to `n`.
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
reply: This range starts too low. Begin at `k`, for only splits as uneven as yours count.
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
reply: This range starts too low. Begin at `k`, for only splits as uneven as yours count.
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
reply: `k` does not move, so each round adds the same ways. Use `i`: `comb(n, i)`.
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
reply: First all coins, then how many of them agree: `comb(n, i)`.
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
reply: This adds up the numbers from `k` on. Add up the ways for each of them: `comb(n, i)`.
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
reply: `2 * n` is twice `n`. Each coin doubles the number of ways, so it takes two stars: `2 ** n`.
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
reply: `max` takes the larger of the two. A `p` ends at 1, so take the smaller: `min(p, 1)`.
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
reply: Either of the two can be the larger one. Let Python choose: `max(better, worse)`.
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
reply: Here `k` is the smaller number, so nearly all splits are added up. Take the larger one: `max(better, worse)`.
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
reply: This range begins too late. Your own split counts, too, so begin at `k`.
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
reply: In Python the sign `^` does something else. A power has two stars: `2 ** n`.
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
reply: Keep `round(..., 3)`, so that each `p` has three places.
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
reply: With `=`, each round pushes the one before out. Add them up: `ways += comb(n, i)`.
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
reply: This asks for luck in one direction only. Luck could also have made the new version that much worse: double it.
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
reply: Four lines. The first is 0.774, the next two are below 0.05, and the last is True.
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
reply: This asks for luck in one direction only. Luck could also have made the new version that much worse: double it.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      for i in range(k, n + 1):
          ways += comb(n, i)
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reply: `+=` adds to a number that must be there already. Before the loop, start with `ways = 0`.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      for i in range(k, n + 1):
          ways = ways + comb(n, i)
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reply: `+=` adds to a number that must be there already. Before the loop, start with `ways = 0`.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(0.774)
  print(0.004)
  print(0.031)
  print(True)
reply: The four lines fit. Now finish the function `luck`, and let it work out each `p`.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      print(round(min(p, 1), 3))

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reply: Nothing comes back from `luck`. Its last line gives the answer back with `return`.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      for i in range(k, n + 1):
          ways = 0
          ways += comb(n, i)
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reply: This line stands in the loop, so each round starts at 0 again. Put `ways = 0` in front of the loop.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = 0
      for i in range(k, n + 1):
          ways += comb(n, i)
          p = 2 * ways / 2 ** n
          return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reply: This `return` stands in the loop, so the function ends after the first round. Move it out to the left.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = (comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print(luck(7, 5))
  print(luck(14, 2))
  print(luck(0, 6))
  print(luck(3, 3) == 1)
reply: Brackets alone do not add up. Write `sum` in front of them: `sum(comb(n, i) for i in ...)`.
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
coach: ^(?![\s\S]*\bways\s*=(?!=|\s*ways\b))[\s\S]*\bways\s*(\+=|=\s*ways\s*\+) => `+=` adds to a number that must be there already. Before the loop, start with `ways = 0`.
coach: ^(?![\s\S]*\breturn\b) => Nothing comes back from `luck`. Its last line gives the answer back with `return`.
coach: for\s+\w+\s+in[^\n]*:\s*\n\s*ways\s*=\s*0 => This line stands in the loop, so each round starts at 0 again. Put `ways = 0` in front of the loop.
coach: \bfor\s+\w+\s+in[^\n]*:\s*\n[\s\S]*\n[ ]{8}return => This `return` stands in the loop, so the function ends after the first round. Move it out to the left.
coach: =\s*[(\[]\s*comb\([^)]*\)\s*for\b => Brackets alone do not add up. Write `sum` in front of them: `sum(comb(n, i) for i in ...)`.
coach: for\s+i\s+in[^\n]*:\s*\n\s*ways\s*=\s*comb => With `=`, each round pushes the one before out. Add them up: `ways += comb(n, i)`.
coach: sum\(\s*range|sum\(\s*i\s+for => This adds up the numbers from `k` on. Add up the ways for each of them: `comb(n, i)`.
coach: comb\(\s*[ik]\s*, => First all coins, then how many of them agree: `comb(n, i)`.
coach: comb\(n,\s*k\)\s*\n?\s*for\b => `k` does not move, so each round adds the same ways. Use `i`: `comb(n, i)`.
coach: ^(?=[\s\S]*max\(better)[\s\S]*range\(\s*(0\s*,|1\s*,|n\b|k\s*\)|k\s*\+\s*1\s*\)) => This range starts too low. Begin at `k`, for only splits as uneven as yours count.
coach: range\(\s*k\s*,\s*n\s*\) => `range` stops before its end, so the case where all coins agree is missing. Go up to `n + 1`.
coach: ^(?![\s\S]*(range\(|while\b)) => This takes one split only, exactly `k`. More uneven ones count too: add up from `k` to `n`.
coach: max\(\s*(p\s*,\s*1|1\s*,\s*p)\s*\) => `max` takes the larger of the two. A `p` ends at 1, so take the smaller: `min(p, 1)`.
coach: ^(?![\s\S]*\bround\() => Keep `round(..., 3)`, so that each `p` has three places.
coach: ^(?![\s\S]*(\b2\s*\*(?!\*)|[^*\s]\s*\*=?\s*2\b|n\s*-\s*1)) => This asks for luck in one direction only. Luck could also have made the new version that much worse: double it.
coach: ^(?![\s\S]*(min\([^()]*\b1\b|min\(\s*1\s*,|>\s*1)) => Nothing here stops `p` at 1. With 3 and 3 the middle is counted twice, so write `min(p, 1)`.
miss: Four lines. The first is 0.774, the next two are below 0.05, and the last is True.
hint: `comb(12, 7)` is the number of ways to get 7 heads from 12 coins.
hint: `sum(comb(n, i) for i in range(k, n + 1))` adds up the ways from `k` to `n`.
```

# compare.range How big is the gain? (310)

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

```widget cell id=draw-again
lang: python
title: Draw the questions again
task: From version 1 to 3 the test gains 12 of 60. In each of the 2000 rounds, draw 60 changes at random, with putting back, and note their average. Then the program sorts the averages and prints those at places 50 and 1949. Only the drawing is missing.
code:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
needs: The numbers fit. Now read them from the sorted list, at the places 50 and 1949.
  means[1949]
reject:
  print('0.08 0.32')
reply: The numbers fit. Now draw 2000 times, and read them from the list.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: Each round takes the same 60 changes, so nothing varies. Take one at a random place: `int(random() * n)`.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: Nothing here sorts the list, so place 50 could hold any value. Sort the averages first.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: These are the two ends of all rounds, and they move out with each round. Leave 50 out at either end.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: These are sums of 60 changes. Divide by `n` for the average.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: Each round draws one place and takes it 60 times. Draw anew inside the inner loop.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: `int(random())` is always 0. Multiply first: `int(random() * n)`.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: `int(random())` is always 0. Multiply first: `int(random() * n)`.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: `round` can go up to 60, and there is no place 60. `int` cuts the rest off, so it ends at 59.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: A place must be a whole number. Put `int(...)` around it.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: This adds up the places. Add the change that stands there: `change[at]`.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: With `=`, each change pushes the one before out. Add them up: `total += ...`
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: `seed` inside the loop starts chance at the same place each time. Leave it in the second line only.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: Nothing goes into the brackets of `random()`. Multiply behind them: `int(random() * n)`.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: This gives places from 1 to 60. The list has the places 0 to 59, so leave out the `+ 1`.
reject:
  from random import random, seed
  seed(1)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: Keep `seed(4)`, so that chance starts where it does on this page.
reject:
  from random import sample, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
  n = len(change)
  means = []
  for k in range(2000):
      total = sum(sample(change, n))
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reply: This puts nothing back, so each change comes once. Draw each of the 60 anew: `int(random() * n)`.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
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
reply: Each round makes 60 draws, each from all 60 places, 0 to 59, and every draw counts. The lines below the loop stay as they are.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * n)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(0.08, 0.32)
reply: The numbers fit. Now read them from the sorted list, at the places 50 and 1949.
reject:
  from random import randint, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = randint(0, n)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reply: `randint` can give its last number, too, and there is no place 60. The last place is `n - 1`.
reject:
  from random import randint, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = randint(1, n - 1)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reply: The first place in a list is 0, not 1. So the first change is never drawn here.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * (n - 1))
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reply: This never draws the last change. `int` cuts the rest off, so `int(random() * n)` ends at 59 already.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * n)
          if random() < 0.2:
              total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reply: Draw in every round. With an `if` in front, some of the 60 draws are lost, and the average is too small.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random.random() * n)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reply: Here `random` is the function itself. Write `random()`, without a second `random` in front.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * (n + 1))
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reply: That can give place 60 or more, and the last place is 59. `int(random() * n)` is enough.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random() * n)
          total += change(at)
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reply: The place in a list stands in square brackets: `change[at]`.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = int(random * n)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reply: Without its brackets, `random` is only the name of the function. Write `random()`.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
  n = len(change)
  means = []
  total = 0
  for k in range(2000):
      for i in range(n):
          at = int(random() * n)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reply: `total` must begin at 0 in each round. So `total = 0` belongs into the loop.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
  n = len(change)
  means = []
  for k in range(2000):
      total = 0
      for i in range(n):
          at = randint(0, n - 1)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reply: This tool is not imported in the first line. `int(random() * n)` draws a place without it.
reject:
  from random import random, seed
  seed(4)
  change = ([-1] + [1] * 14
            + [0] * 44 + [-1])
  n = len(change)
  means = []
  for k in range(100):
      total = 0
      for i in range(n):
          at = int(random() * n)
          total += change[at]
      means.append(total / n)
  means.sort()
  print(round(means[50], 2),
        round(means[1949], 2))
reply: Keep the 2000 rounds. The last line reads the list at place 1949.
expect:
  0.08 0.32
coach: random\.\w => Here `random` is the function itself. Write `random()`, without a second `random` in front.
coach: \bchange\( => The place in a list stands in square brackets: `change[at]`.
coach: \brandom\s*\*|\*\s*random\b(?!\() => Without its brackets, `random` is only the name of the function. Write `random()`.
coach: \ntotal\s*=\s*0 => `total` must begin at 0 in each round. So `total = 0` belongs into the loop.
coach: ^(?![\s\S]*import[^\n]*(randint|randrange|choice))[\s\S]*\b(randint|randrange|choice|choices)\( => This tool is not imported in the first line. `int(random() * n)` draws a place without it.
coach: for\s+k\s+in\s+range\((?!2000\)) => Keep the 2000 rounds. The last line reads the list at place 1949.
coach: change\[i\] => Each round takes the same 60 changes, so nothing varies. Take one at a random place: `int(random() * n)`.
coach: int\(\s*random\(\)\s*\) => `int(random())` is always 0. Multiply first: `int(random() * n)`.
coach: \brandom\(\s*[^)\s] => Nothing goes into the brackets of `random()`. Multiply behind them: `int(random() * n)`.
coach: \*\s*(n|60)\s*\)\s*\+\s*1 => This gives places from 1 to 60. The list has the places 0 to 59, so leave out the `+ 1`.
coach: round\(\s*random\(\) => `round` can go up to 60, and there is no place 60. `int` cuts the rest off, so it ends at 59.
coach: change\[\s*random\(\)|at\s*=\s*random\(\) => A place must be a whole number. Put `int(...)` around it.
coach: \b(sample|shuffle|pop)\( => This puts nothing back, so each change comes once. Draw each of the 60 anew: `int(random() * n)`.
coach: \n[ ]+seed\( => `seed` inside the loop starts chance at the same place each time. Leave it in the second line only.
coach: ^(?![\s\S]*\bseed\(\s*4\s*\)) => Keep `seed(4)`, so that chance starts where it does on this page.
coach: (\+=|=\s*total\s*\+)\s*(at|int\() => This adds up the places. Add the change that stands there: `change[at]`.
coach: total\s*=\s*change => With `=`, each change pushes the one before out. Add them up: `total += ...`
coach: randint\(\s*\w+\s*,\s*(n|60|len\(\w+\))\s*\) => `randint` can give its last number, too, and there is no place 60. The last place is `n - 1`.
coach: (randint|randrange)\(\s*1\s*, => The first place in a list is 0, not 1. So the first change is never drawn here.
coach: random\(\)\s*\*\s*(59\b|\(\s*(n|60)\s*-\s*1)|(59|\(\s*(n|60)\s*-\s*1\s*\))\s*\*\s*random\(\) => This never draws the last change. `int` cuts the rest off, so `int(random() * n)` ends at 59 already.
coach: \n[ ]+if\b => Draw in every round. With an `if` in front, some of the 60 draws are lost, and the average is too small.
coach: random\(\)\s*\*\s*(\(\s*(n|60)\s*\+|2000|61) => That can give place 60 or more, and the last place is 59. `int(random() * n)` is enough.
coach: random\(\)[^\n]*\n\s*for\s+i\s+in => Each round draws one place and takes it 60 times. Draw anew inside the inner loop.
coach: ^(?![\s\S]*(\.sort\(|sorted\()) => Nothing here sorts the list, so place 50 could hold any value. Sort the averages first.
coach: means\[(0|-1|1999)\]|(min|max)\(means => These are the two ends of all rounds, and they move out with each round. Leave 50 out at either end.
coach: append\(\s*total\s*\) => These are sums of 60 changes. Divide by `n` for the average.
miss: Each round makes 60 draws, each from all 60 places, 0 to 59, and every draw counts. The lines below the loop stay as they are.
hint: `int(random() * n)` is a random place from 0 to `n - 1`.
hint: The change at that place is `change[at]`.
```

# compare.many Twenty versions, one winner (260)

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

```widget cell id=share-the-luck
lang: python
title: Share the luck
task: Five new versions each did better than the old one, and here are their p-values. The cautious rule: with five tries, `p` must be below 0.05 / 5. Print the names that pass, and then how many would pass without the rule.
code:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
key:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 / len(p)
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
accept:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05
  for name in p:
      if p[name] * 5 < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
accept:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 / len(p)
  for name in p:
      if p[name] <= limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
needs: The lines fit. Now keep the loop, and let it compare each `p[name]` with the limit.
  p[name]
needs: The lines fit. Now keep the last lines as they were, so that the program counts.
  len(loose)
reject:
  print('B passes')
  print('E passes')
  print('4 without it')
reply: The lines fit. Now keep the loop, and let it compare each `p[name]` with the limit.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: Here each version has the full 0.05 to itself. Divide the limit by the number of tries.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 * len(p)
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: That makes the limit larger, so more would get through. Five tries must share the 0.05: divide.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = len(p) / 0.05
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: The division is upside down. The 0.05 is shared among the tries, so it stands in front.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 / 6
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: With the old one there are six versions, but only five comparisons. Divide by 5.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 / 4
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: Divide by all the tries, also by those that did not come near the limit. There were five.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05
  for name in p:
      if p[name] / 5 < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: A smaller `p` gets through more often. Divide the limit instead.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 / len(p)
  for name in p:
      if p[name] * 5 < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: Here the five tries count twice: once in the limit, and once in `p`. Once is enough.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 / len(p)
  for name in p:
      if p[name] > limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: This picks the versions above the limit, where luck may explain the gain. You want those below it.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 / len(p)
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < limit]
  print(len(loose), 'without it')
reply: The last list counts without the rule. So it compares `p[n]` itself with 0.05.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 / 2
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: Three lines: two names with `passes`, then `4 without it`.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0,05 / 5
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: Python writes a point where you may write a comma: `0.05`.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 / 20
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: Twenty tries were in the story above. Here five versions were tried, so divide by `len(p)`.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 / p
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: `p` holds all the names and numbers, and Python cannot divide by that. Divide by how many there are: `len(p)`.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 / len(p)
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] / 5 < 0.05]
  print(len(loose), 'without it')
reply: The last list counts without the rule. So it compares `p[n]` itself with 0.05.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 / len(p)
  for name in p:
      if name in ('B', 'E'):
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: The lines fit. Now keep the loop, and let it compare each `p[name]` with the limit.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 / len(p)
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  print(4, 'without it')
reply: The lines fit. Now keep the last lines as they were, so that the program counts.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.5 / len(p)
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: The limit is 0.05, not 0.5.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05
  for name in p:
      limit = limit / 5
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: This line stands in the loop, so the limit shrinks with each name. Set it once, before the loop.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 / len(p)
  for name in p:
      if name < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: `name` is only the letter of a version. Its p-value is `p[name]`.
reject:
  p = {'A': 0.012, 'B': 0.009,
       'C': 0.2, 'D': 0.045,
       'E': 0.004}
  limit = 0.05 // len(p)
  for name in p:
      if p[name] < limit:
          print(name, 'passes')
  loose = [n for n in p
           if p[n] < 0.05]
  print(len(loose), 'without it')
reply: Two slashes cut off all that stands behind the point. Take one: `/`.
expect:
  B passes
  E passes
  4 without it
coach: 0\.05\s*/\s*(1\d|20)\b => Twenty tries were in the story above. Here five versions were tried, so divide by `len(p)`.
coach: /\s*p\s*\n => `p` holds all the names and numbers, and Python cannot divide by that. Divide by how many there are: `len(p)`.
coach: \b0?\.5\b => The limit is 0.05, not 0.5.
coach: \n[ ]+limit\s*(=|/=) => This line stands in the loop, so the limit shrinks with each name. Set it once, before the loop.
coach: \bname\s*[<>] => `name` is only the letter of a version. Its p-value is `p[name]`.
coach: // => Two slashes cut off all that stands behind the point. Take one: `/`.
coach: 0\.05\s*\*|\*\s*0\.05 => That makes the limit larger, so more would get through. Five tries must share the 0.05: divide.
coach: (len\(p\)|\b5)\s*/\s*0\.05 => The division is upside down. The 0.05 is shared among the tries, so it stands in front.
coach: 0\.05\s*/\s*(6|\(\s*len\(p\)\s*\+\s*1\s*\)) => With the old one there are six versions, but only five comparisons. Divide by 5.
coach: 0\.05\s*/\s*(4|[(]?\s*len\((p\)\s*-|loose)) => Divide by all the tries, also by those that did not come near the limit. There were five.
coach: p\[name\]\s*/ => A smaller `p` gets through more often. Divide the limit instead.
coach: ^(?=[\s\S]*limit\s*=\s*0\.05\s*/)[\s\S]*p\[name\]\s*\* => Here the five tries count twice: once in the limit, and once in `p`. Once is enough.
coach: >=?\s*limit => This picks the versions above the limit, where luck may explain the gain. You want those below it.
coach: p\[n\]\s*(<=?\s*limit|[*/])|<=?\s*0\.05\s*/[^\n]*\] => The last list counts without the rule. So it compares `p[n]` itself with 0.05.
coach: limit\s*=\s*0?\.05\s*\n => Here each version has the full 0.05 to itself. Divide the limit by the number of tries.
syntax: \b0,0?5 => Python writes a point where you may write a comma: `0.05`.
miss: Three lines: two names with `passes`, then `4 without it`.
hint: `len(p)` is the number of tries.
```

# compare.again Ask five times (260)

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

```widget cell id=once-always-usually
lang: python
title: Which number do you report?
task: Herald 3 was asked 20 questions, five times each. `P` is a pass. Print four numbers, each out of 20: how many questions pass the first time, how many every time, how many at least once, and the mean of the five tries. For the mean, count every single `P` in `p`.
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
needs: The numbers fit. Now let the program work out the last one, too: every single `P`, divided by 5.
  / 5
reject:
  print('15 11 19 16.0')
reply: The numbers fit. Now let the program count them in the file.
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
reply: `always` is never counted. Look at all five signs of `t`: are they `PPPPP`?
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
reply: `always` asks for one `P` here, and that is at least once. Every time means `PPPPP`.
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
reply: Most of the time is not every time. That is all five.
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
reply: `p` is never counted. Add up every single pass: `t.count('P')`.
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
reply: `t` holds five signs, so it is never the same as a single `P`.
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
reply: Most of the time is not every time. That is all five.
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
reply: At least once begins with a single `P`. Is there one in `t`?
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
reply: All four numbers are out of 20. Each question had five tries, so divide by 5.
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
reply: `once` is never counted. It asks whether a `P` stands anywhere in `t`.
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
reply: `once` is never counted. It asks whether a `P` stands anywhere in `t`.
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
reply: `== 1` is exactly once. At least once is one `P` or more.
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
reply: `once` asks for a fail here. At least one pass means that a `P` stands in `t`.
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
reply: This adds 1 for a question at most. `t.count('P')` counts every single pass in it.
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
reply: With `=`, each question pushes the one before out. Add them up with `+=`.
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
reply: Look at each number again: `t[0]` is the first try. Every time means five times `P`, at least once means one `P` or more, and the mean needs every single `P`.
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
reply: Look at each number again: `t[0]` is the first try. Every time means five times `P`, at least once means one `P` or more, and the mean needs every single `P`.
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
        p / 5)
reply: This line stands outside the loop, so it runs only once, for the last question. Give it four spaces in front.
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
            p / 5)
reply: `print` stands in the loop, so there is a line for each question. Move it to the left edge.
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
      if t == 'PPPPP':
          always += 1
      elif 'P' in t:
          once += 1
      p += t.count('P')
  print(first, always, once,
        p / 5)
reply: After an `else` or `elif`, only the questions that failed the test before are left. But a question that passes every time also passes at least once. Give `once` an `if` of its own.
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
      p += t.count('P') / 5
  print(first, always, once,
        p / 5)
reply: This divides by 5 twice: in the loop, and in the last line. Once is enough.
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
      p += len(t)
  print(first, always, once,
        p / 5)
reply: `len(t)` counts all five tries, also those that failed. `t.count('P')` counts the passes.
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['Tries']
      first += t[0] == 'P'
      always += t == 'PPPPP'
      once += 'P' in t
      p += t.count('P')
  print(first, always, once,
        p / 5)
reply: The file has two columns, `id` and `tries`, both in small letters.
reject:
  import csv
  with open('tries.csv') as f:
      rows = list(csv.DictReader(f))
  first = always = once = p = 0
  for r in rows:
      t = r['tries']
      first += t[0] == 'P'
  print(first, 11, 19, 16.0)
reply: The numbers fit. Now let the program work out the last one, too: every single `P`, divided by 5.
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
      p += t.count('p')
  print(first, always, once,
        p / 5)
reply: In the file, a pass is a capital `P`.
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
        p // 5)
reply: Two slashes cut off all that stands behind the point. Take one: `/`.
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
  print(first, once, always,
        p / 5)
reply: The task wants another order: the first try, every time, at least once, the mean.
expect:
  15 11 19 16.0
coach: \br\[\s*['"](?!(id|tries)['"]) => The file has two columns, `id` and `tries`, both in small letters.
coach: ['"]p+['"] => In the file, a pass is a capital `P`.
coach: // => Two slashes cut off all that stands behind the point. Take one: `/`.
coach: \n(always|once|p)\s*(\+=|=\s*(always|once|p)\s*\+) => This line stands outside the loop, so it runs only once, for the last question. Give it four spaces in front.
coach: \n[ ]+print\( => `print` stands in the loop, so there is a line for each question. Move it to the left edge.
coach: \n[ ]*(elif\b[^\n]*|else\s*):\s*once => After an `else` or `elif`, only the questions that failed the test before are left. But a question that passes every time also passes at least once. Give `once` an `if` of its own.
coach: ^(?=[\s\S]*\bp\s*/\s*5)[\s\S]*\n[ ]+p\s*(\+=|=\s*p\s*\+)[^\n]*/\s*(5|len\() => This divides by 5 twice: in the loop, and in the last line. Once is enough.
coach: \bp\s*(\+=|=\s*p\s*\+)\s*len\(\s*t\s*\) => `len(t)` counts all five tries, also those that failed. `t.count('P')` counts the passes.
coach: \b(always|once|p)\s*=\s*(t\b|['"]P['"]) => With `=`, each question pushes the one before out. Add them up with `+=`.
coach: always\s*\+=\s*['\"]P['\"]\s+in => `always` asks for one `P` here, and that is at least once. Every time means `PPPPP`.
coach: (always|once)\s*\+=\s*t\s*==\s*['\"]P['\"](?!\s*\*) => `t` holds five signs, so it is never the same as a single `P`.
coach: always\s*\+=\s*t\.count\(['\"]P['\"]\)\s*>=?\s*[1-4]\b => Most of the time is not every time. That is all five.
coach: once\s*\+=\s*t\.count\(['\"]P['\"]\)\s*(>\s*1|>=\s*[2-5])\b => At least once begins with a single `P`. Is there one in `t`?
coach: \bp\s*/\s*(20|100)\b => All four numbers are out of 20. Each question had five tries, so divide by 5.
coach: once\s*\+=\s*t\.count\(['\"]P['\"]\)\s*==\s*1 => `== 1` is exactly once. At least once is one `P` or more.
coach: once\s*\+=\s*['\"]F['\"] => `once` asks for a fail here. At least one pass means that a `P` stands in `t`.
coach: \bp\s*\+=\s*(['\"]P['\"]\s+in|t\b(?!\.)) => This adds 1 for a question at most. `t.count('P')` counts every single pass in it.
coach: ^(?![\s\S]*\b(always|sum)\b\s*(\+=|=\s*(always|sum|len)|\()) => `always` is never counted. Look at all five signs of `t`: are they `PPPPP`?
coach: ^(?![\s\S]*\b(once|sum)\b\s*(\+=|=\s*(once|sum|len)|\()) => `once` is never counted. It asks whether a `P` stands anywhere in `t`.
coach: ^(?![\s\S]*(\bp\s*(\+=|=\s*(p|sum))|\.count\()) => `p` is never counted. Add up every single pass: `t.count('P')`.
coach: print\(\s*(first\s*,\s*once|always|once|p\b) => The task wants another order: the first try, every time, at least once, the mean.
miss: Look at each number again: `t[0]` is the first try. Every time means five times `P`, at least once means one `P` or more, and the mean needs every single `P`.
hint: `t == 'PPPPP'` is every time. `'P' in t` is at least once.
hint: `t.count('P')` says how many of the five tries passed.
```

# compare.groups A total that lies (240)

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
needs: The shares fit. Now let SQL work them out from the table `live`: `good` through `asked`.
  asked
reject:
  SELECT * FROM (VALUES
    ('new', 'plain', 0.85),
    ('new', 'tricky', 0.35),
    ('old', 'plain', 0.9),
    ('old', 'tricky', 0.4));
reply: The shares fit. Now let SQL work them out from the table `live`: `good` through `asked`.
reject:
  SELECT version,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version
  ORDER BY version;
reply: This makes one row for each version. The task wants one for each version and kind: `GROUP BY version, kind`.
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version
  ORDER BY version;
reply: This makes one row for each version. The task wants one for each version and kind: `GROUP BY version, kind`.
reject:
  SELECT version, kind,
    ROUND(SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reply: A whole number divided by a whole number drops the rest. Write `1.0 *` in front.
reject:
  SELECT version, kind,
    ROUND(SUM(good)
          / SUM(asked) * 1.0, 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reply: The 1.0 comes too late: the division has dropped the rest already. Put it in front of the `/`.
reject:
  SELECT kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY kind
  ORDER BY kind;
reply: This puts the two versions into one group. Group by both: `version, kind`.
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / 100, 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reply: Each group was asked another number of questions. Divide by its own `SUM(asked)`.
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / COUNT(*), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reply: COUNT counts the rows of the table, not the questions. `SUM(asked)` adds those up.
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  ORDER BY version, kind;
reply: Without GROUP BY, SUM puts all rows into one. Group by `version, kind`.
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good / asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reply: Here a whole number is divided by a whole number, and the rest is dropped. Write `1.0 *` in front of `good`.
reject:
  SELECT version, kind,
    ROUND(100.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reply: Leave out the 100. This page shows shares, such as 0.85.
reject:
  SELECT version,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reply: Nobody can see which group a row is. Show the kind behind the version.
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY kind, version;
reply: The task names the version first, then the kind. Keep that order in the columns and in ORDER BY.
reject:
  SELECT kind, version,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reply: The task names the version first, then the kind. Keep that order in the columns and in ORDER BY.
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  WHERE kind = 'plain'
  GROUP BY version, kind
  ORDER BY version, kind;
reply: WHERE leaves out some of the guests. The task wants all four groups.
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(asked)
          / SUM(good), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reply: Four rows: version, kind, share. Then compare plain with plain, and tricky with tricky.
reject:
  SELECT 'new', 'plain', 0.85 FROM live
  UNION SELECT 'new', 'tricky', 0.35
  UNION SELECT 'old', 'plain', 0.9
  UNION SELECT 'old', 'tricky', 0.4
  ORDER BY 1, 2;
reply: The shares fit. Now let SQL work them out from the table `live`: `good` through `asked`.
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(asked)
          / SUM(good), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reply: The division is upside down. The good answers stand in front, and how many were asked behind the `/`.
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY good;
reply: The task wants the rows sorted by version, then by kind: `ORDER BY version, kind`.
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 2) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind DESC;
reply: The task wants the rows sorted by version, then by kind: `ORDER BY version, kind`.
reject:
  SELECT version, kind,
    ROUND(1.0 * SUM(good)
          / SUM(asked), 1) AS good
  FROM live
  GROUP BY version, kind
  ORDER BY version, kind;
reply: The task wants two places behind the point: `ROUND(..., 2)`.
expect:
  new | plain | 0.85
  new | tricky | 0.35
  old | plain | 0.9
  old | tricky | 0.4
coach: \basked\s*\)?\s*/ => The division is upside down. The good answers stand in front, and how many were asked behind the `/`.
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
coach: [Oo][Rr][Dd][Ee][Rr]\s+[Bb][Yy]\s+([Rr][Oo][Uu][Nn][Dd]|good|asked|3)\b|\b[Dd][Ee][Ss][Cc]\b => The task wants the rows sorted by version, then by kind: `ORDER BY version, kind`.
coach: ,\s*[013-9]\s*\) => The task wants two places behind the point: `ROUND(..., 2)`.
miss: Four rows: version, kind, share. Then compare plain with plain, and tricky with tricky.
hint: `GROUP BY version, kind` makes a group of each pair.
```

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

# compare.workshop Squire, second try (300)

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
needs: Those are the right letters. Now let the program find them: in each row, compare `yusra` with `second`.
  'yusra'
reject:
  print('L01 L05 L10 L11 L14 L15 L17 L20')
  print('L09 L13')
reply: Those are the right letters. Now let the program find them: in each row, compare `yusra` with `second`.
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
reply: This looks at the new mark only, so letters that were good before get in as well. Ask for the old mark, too.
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
reply: This looks at the new mark only, so letters that were good before get in as well. Ask for the old mark, too.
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
reply: A letter with a pass in `yusra` was good before, so it cannot become good. The new mark is `second`.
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
reply: `else` takes all the others, also the letters that did not change. Give the worse ones a test of their own.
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
reply: Nothing goes into `worse` yet. A letter belongs there if a pass became a fail.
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
reply: This picks the letters whose mark stayed the same. You want those where the two marks differ: `!=`.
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
reply: That column holds other marks. The old marks of Yusra are in `yusra`, and the new ones in `second`.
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
reply: Keep the star in `print(*better)`. It hands over the ids one by one, without brackets.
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
reply: Two lines of ids. In the first stand the eight that got better, in the second the two that got worse.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['Yusra'] != r['second']:
          if r['second'] == 'pass':
              better.append(r['id'])
          else:
              worse.append(r['id'])
  print(*better)
  print(*worse)
reply: The file has no such column. The old marks are in `yusra`, the new ones in `second`, all in small letters.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['first'] != r['second']:
          if r['second'] == 'pass':
              better.append(r['id'])
          else:
              worse.append(r['id'])
  print(*better)
  print(*worse)
reply: The file has no such column. The old marks are in `yusra`, the new ones in `second`, all in small letters.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better = ['L01', 'L05', 'L10',
            'L11', 'L14', 'L15',
            'L17', 'L20']
  worse = ['L09', 'L13']
  print(*better)
  print(*worse)
reply: Those are the right letters. Now let the program find them: in each row, compare `yusra` with `second`.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['yusra'] != r['second']:
          if r['second'] == 'pass':
              better.append(r)
          else:
              worse.append(r)
  print(*better)
  print(*worse)
reply: `r` is the whole row. The id of the letter is `r['id']`.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['yusra'] != r['second']:
          if r['second'] == 'Pass':
              better.append(r['id'])
          else:
              worse.append(r['id'])
  print(*better)
  print(*worse)
reply: The marks are written in small letters: `pass` and `fail`.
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
      print(*better)
      print(*worse)
reply: `print` stands in the loop, so there are lines for each row. Move both to the left edge.
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  better, worse = [], []
  for r in rows:
      if r['yusra'] != r.second:
          if r.second == 'pass':
              better.append(r['id'])
          else:
              worse.append(r['id'])
  print(*better)
  print(*worse)
reply: A row is a dictionary. Ask for a column with square brackets: `r['second']`.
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
  print(len(better))
  print(len(worse))
reply: The task wants the ids of the letters, not how many there are.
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
  print(*better)
  print(*worse)
reply: This `else` belongs to the first `if`, so it takes all letters that did not change. Move it under the second `if`.
expect:
  L01 L05 L10 L11 L14 L15 L17 L20
  L09 L13
coach: \br\[\s*['"](?!(id|letter|day|people|lunch|yusra|edmund|again|judge|second|output)['"]) => The file has no such column. The old marks are in `yusra`, the new ones in `second`, all in small letters.
coach: append\(\s*r\s*\) => `r` is the whole row. The id of the letter is `r['id']`.
coach: ['"](Pass|PASS|Fail|FAIL)['"] => The marks are written in small letters: `pass` and `fail`.
coach: \n[ ]+print\( => `print` stands in the loop, so there are lines for each row. Move both to the left edge.
coach: \br\.(id|yusra|second)\b => A row is a dictionary. Ask for a column with square brackets: `r['second']`.
coach: r\[['\"](edmund|again|judge)['\"]\] => That column holds other marks. The old marks of Yusra are in `yusra`, and the new ones in `second`.
coach: ^(?![\s\S]*yusra) => This looks at the new mark only, so letters that were good before get in as well. Ask for the old mark, too.
coach: if r\[['\"]yusra['\"]\] == ['\"]pass['\"]:\s*\n\s*better => A letter with a pass in `yusra` was good before, so it cannot become good. The new mark is `second`.
coach: \band\b[^\n]*:\s*\n[^\n]*append[^\n]*\n\s*else: => `else` takes all the others, also the letters that did not change. Give the worse ones a test of their own.
coach: print\(\s*(better|worse)\s*\) => Keep the star in `print(*better)`. It hands over the ids one by one, without brackets.
coach: ^(?![\s\S]*worse(\.append|\s*=\s*\[\s*r)) => Nothing goes into `worse` yet. A letter belongs there if a pass became a fail.
coach: r\[['"]yusra['"]\] == r\[['"]second['"]\]:(?!\s*\n\s*continue) => This picks the letters whose mark stayed the same. You want those where the two marks differ: `!=`.
coach: print\(\s*len\( => The task wants the ids of the letters, not how many there are.
coach: \n    if[^\n]*!=[^\n]*:\s*\n\s*if[\s\S]*\n    else: => This `else` belongs to the first `if`, so it takes all letters that did not change. Move it under the second `if`.
miss: Two lines of ids. In the first stand the eight that got better, in the second the two that got worse.
hint: A letter that got better: `yusra` is `fail`, and `second` is `pass`.
```

```widget cell id=ws5-how-many-letters
lang: python
title: How many letters would do?
task: 8 better and 2 worse could be luck. Let the test grow to twice and to three times as many letters, with the same mixture of better and worse. Print the number of letters and `p` for each size, and nothing else. Then look: from which size on is `p` below 0.05?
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
needs: The lines fit. Now let `luck` work out each `p`, inside `print` as at the start.
  , luck(
reject:
  print('24 0.109')
  print('48 0.012')
  print('72 0.001')
reply: The lines fit. Now let `luck` work out each `p`, inside `print` as at the start.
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
reply: `luck` gets 8 and 2 in each round. Let both numbers grow with `times`.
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
reply: More letters bring more of both kinds. The better and the worse ones grow by the same factor.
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
reply: More letters bring more of both kinds. The better and the worse ones grow by the same factor.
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
reply: You cannot go on from a finished `p`. Work it out anew, with more letters on both sides.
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
reply: Twice as many letters means times 2, not plus 2. Multiply with `*`.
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
reply: Two stars make a power: `8 ** 2` is 64. Twice as many is `8 * 2`, with one star.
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
reply: `luck` wants the letters that changed: first the 8 that got better, then the 2 that got worse.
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
reply: `luck` wants the letters that changed: first the 8 that got better, then the 2 that got worse.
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
reply: Three lines and nothing else: 24, 48 and 72 letters, each with its `p`.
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
                 2 * times))
  print('from 48')
reply: Print only the three lines. The question at the end of the task is for you to answer, not for the program.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  print('24 0.109')
  print('48 0.012')
  print('72 0.001')
reply: The lines fit. Now let `luck` work out each `p`, inside `print` as at the start.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in range(3):
      print(24 * times,
            luck(8 * times,
                 2 * times))
reply: `range` begins at 0 or at its first number, and stops before the last. Keep `(1, 2, 3)`.
reject:
  from math import comb

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return round(min(p, 1), 3)

  for times in range(1, 3):
      print(24 * times,
            luck(8 * times,
                 2 * times))
reply: `range` begins at 0 or at its first number, and stops before the last. Keep `(1, 2, 3)`.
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
reply: These numbers are the same in each round. Let both grow with `times`.
expect:
  24 0.109
  48 0.012
  72 0.001
coach: luck\(8,\s*2\)\s*[/*] => You cannot go on from a finished `p`. Work it out anew, with more letters on both sides.
coach: luck\(8,\s*2\) => `luck` gets 8 and 2 in each round. Let both numbers grow with `times`.
coach: (8\s*\*\s*times|times\s*\*\s*8),\s*2\)|luck\(8, => More letters bring more of both kinds. The better and the worse ones grow by the same factor.
coach: \+\s*times => Twice as many letters means times 2, not plus 2. Multiply with `*`.
coach: luck\([^\n]*\*\* => Two stars make a power: `8 ** 2` is 64. Twice as many is `8 * 2`, with one star.
coach: luck\(\s*(24|19|13|10)\b => `luck` wants the letters that changed: first the 8 that got better, then the 2 that got worse.
coach: print\(\s*f?['"] => Print only the three lines. The question at the end of the task is for you to answer, not for the program.
coach: \bin\s+range\((?!k\b) => `range` begins at 0 or at its first number, and stops before the last. Keep `(1, 2, 3)`.
coach: \(24\s*\*\s*times\s*,\s*luck\(\s*\d+\s*,\s*\d+\s*\) => These numbers are the same in each round. Let both grow with `times`.
miss: Three lines and nothing else: 24, 48 and 72 letters, each with its `p`.
hint: Twice as many letters: 16 better and 4 worse.
```
