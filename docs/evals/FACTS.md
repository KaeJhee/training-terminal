# Testing AI Output: fact base

What the course may claim, and where each claim comes from. Everything was read on **2026-12-29**. All examples and data here are invented. Each `python` block ran in Python 3.14.4 (SQLite 3.50.4) and in the page's own Python worker with the same output, which stands below it. Two blocks were changed later (safe SQL in section 4, groups in section 6) and ran again in Python only. (The worker, in Edge: Python 3.14.2, SQLite 3.39.0, slowest block 0.2 s.)

**How to read it.** `[S7]` is a source in section 13. Every statement is one of these:

- **fact**: no mark. Shown by the source, by arithmetic or by the block beside it.
- **[convention]**: people agreed on it, it could be another number. Teach it as a habit, never as a law.
- **[practice]**: advice of experienced people. Plausible, but no study was read that proves it.
- **[disputed]**: careful people disagree. Name both sides, or stay out of it.
- **[unverified]**: do not teach yet.

A study shows what happened with *its* models, prompts and questions. The models in these studies are from 2023 to 2025 and have newer versions since. So say "it was found that", never "AI judges favour the first answer by 30 %".

**One choice for the whole course.** The *positive* is the **bad answer**, as the data course calls the wrong slip positive. Recall is then the share of bad answers that a check catches; a false alarm is a good answer that it flags. Many tools count the other way round (positive = pass), so always say which.

## 1. What "good" means: rubrics and raters

**Must be able to:** write criteria that two people read alike; measure agreement; mend the rubric, not the people.

- A criterion is usable when it is specific and can be observed. "Good answer" is not; "names the opening hours of the right branch" is. Most tools need several criteria, some about the answer and some about cost or time [S1, S2].
- **Judge each criterion alone.** One mark for everything hides which part failed.
- **Pass or fail against a scale of 1 to 5 [disputed].** For pass/fail: it forces a decision, and labels are more even [S3]; OpenAI's guide calls pass/fail and pairwise the more reliable forms for a judge [S2]. For a scale: it keeps shades, and Anthropic's guide allows both [S1]. The course uses pass/fail per criterion, plus a short reason.
- **Criteria drift**: people need criteria to judge, but judging changes the criteria [S4]. So judge 20 to 30 answers, rewrite the rubric, and **judge the first ones again** [practice]. Give the rubric a version number and store it with each label.
- **One expert or several? [disputed]** Husain and Shankar advise one trusted expert for small teams [S3]. Research practice wants at least two independent people, because only then can anybody see whether the rules can be repeated [S5]. The course: two people on a shared sample, one who decides in the end.
- Raters work alone. Who sees an answer first tends to follow it (taught in `data:quality.agree`).
- Who judges matters: in a large translation study, professionals with the whole document ranked the systems quite differently from crowd workers [S6].

### Agreement

- **Percent agreement** is easy to read and blind to luck. **Cohen's kappa** = (po - pe) / (1 - pe). Undefined if both use only one, the same, label [S7].
- **The famous bands are a convention.** Landis and Koch gave 0.41-0.60 "moderate", 0.61-0.80 "substantial", and themselves called the divisions arbitrary [S8]. McHugh finds them too kind for health care: 0.60-0.79 "moderate", 0.80-0.90 "strong", below 0.60 not good enough [S9]. In language research 0.67 and 0.8 are quoted, and also disputed [S5]. **Never print a band without saying whose it is.**
- **Pitfall 1, rare labels.** If nearly everything passes, kappa can be low although people hardly ever differ (`data:quality.agree`, `data:quality.workshop`).
- **Pitfall 2, uneven raters.** With the same agreement, kappa can be *higher* for two raters who use the label unequally often. The block shows it.
- **Pitfall 3, small samples.** Kappa from 20 items says little.
- For ordered marks use weighted kappa [S7]. For more than two raters, or gaps, Fleiss' kappa or Krippendorff's alpha: name them only. Some researchers prefer Scott's pi or alpha to Cohen's kappa altogether [disputed; S5, S10].
- Agreement is not truth, and low agreement can also mean that the *question* is ambiguous.

```python
import random
def kappa(t):  # t = both bad, only A bad, only B bad, both good
    n = sum(t); a = (t[0] + t[1]) / n; b = (t[0] + t[2]) / n
    po = (t[0] + t[3]) / n; pe = a * b + (1 - a) * (1 - b)
    return None if pe == 1 else (po - pe) / (1 - pe)
for t in ([45, 15, 25, 15], [25, 35, 5, 35]):
    print(t, 'agree', (t[0] + t[3]) / 100, 'kappa', round(kappa(t), 2))
items = [0] * 4 + [1] + [2] * 2 + [3] * 13  # 20 items, 17 agreed
random.seed(7); ks = []
for _ in range(4000):
    s = [items[int(random.random() * 20)] for _ in items]
    k = kappa([s.count(i) for i in range(4)])
    if k is not None: ks.append(k)
ks.sort()
print('20 items: kappa', round(kappa([4, 1, 2, 13]), 2), 'range', round(ks[int(.025 * len(ks))], 1), 'to', round(ks[int(.975 * len(ks))], 1))
```

```out
[45, 15, 25, 15] agree 0.6 kappa 0.13
[25, 35, 5, 35] agree 0.6 kappa 0.26
20 items: kappa 0.63 range 0.1 to 1.0
```

**Cannot tell:** whether the rubric asks for the right thing. Two people can apply a poor rule in perfect agreement.

## 2. The test set

**Must be able to:** say which use it stands for; cover the rare and the nasty; keep a part untouched; say what its size can show.

- A test case = question, everything the tool sees, what a right answer must fulfil, a group (slice), where it came from, and who checked it.
- **Sources:** real questions, expert questions, old failures, made-up ones [S2]. Made-up questions widen the coverage, but **cannot tell how often something happens in real use** [S3].
- **Coverage before size.** Write a grid: kinds of task down, difficulties across, at least a few cases in each cell. Include questions that have no answer, too long, ambiguous, hostile or misspelt ones [S1, S2].
- **Three test types from CheckList [S11]:** a *minimum functionality* test (small, one skill), an *invariance* test (change something that must not matter, such as a name; the answer must stay), a *directional* test (change something that must matter, and know which way). Two of the three need no model answer.
- **A grid is not a fair sample.** Its pass rate is the pass rate *of the grid*. For "how often in real use?", draw at random from real questions, or weight the groups back (`data:quality.sample`).

### Leakage

The test score is too good when the tool already had something of the answer. Kinds:

| Leak | Example | Cure |
|---|---|---|
| In training | a public benchmark stood on the web. A twin of a public maths test, written afresh, gave scores up to 8 points lower for some models, and hardly lower for the best ones [S12, S13] | private or new questions |
| In the prompt | an example in the prompt is also a test question | compare the texts |
| By tuning | the prompt was changed until *these* questions passed | a development set and a locked test set |
| By twins | five wordings of one question, some in each set | split by *group* [S14] |
| In the check | the judge sees which version wrote the answer | hide it |

- Test data must never be used to choose anything [S15]. Looking again and again at the score on the same hidden set also wears it out [S16].

```python
from math import comb
def best_of(k, n, p):  # expected best score of k versions that are all equally good
    F = []; c = 0
    for i in range(n + 1):
        c += comb(n, i) * p**i * (1 - p)**(n - i); F.append(c)
    return sum(i * (F[i]**k - (F[i-1]**k if i else 0)) for i in range(n + 1)) / n
for n in (50, 200, 1000): print(n, 'questions:', [round(best_of(k, n, .7), 3) for k in (1, 5, 20)])
```

```out
50 questions: [0.7, 0.774, 0.816]
200 questions: [0.7, 0.737, 0.759]
1000 questions: [0.7, 0.717, 0.727]
```

Read: versions that are all truly right in 70 % of cases. Try 20 on the same 50 questions, and the best scores 81.6 % on average, by luck alone.

### Size

- **To see a failure at all**, chance 1 - (1 - p)^n. **To exclude it:** no failure in n means the true rate may still be about 3/n ("rule of three", good from n = 30 on [S17]).
- **For a pass rate:** the Wilson range (`data:quality.range`).
- **To see a difference between versions:** section 6; far more questions than people think.
- "100 examples", "1000 questions" are rules of thumb [practice]. Anthropic's guide prefers many automatically graded cases to few hand-graded ones [S1]; but people who only count never see *what* goes wrong (section 7). Many cases are for measuring, few and well read ones for understanding.
- **The model answers are wrong too.** Ten well-known test sets had at least 3.3 % wrong labels on average [S18]. In parts of a text-to-SQL benchmark 5 to 40 % of the model queries were wrong [S19]. When tool and key differ, check both.

```python
from math import sqrt
def wilson(k, n, z=1.96):
    p, d = k / n, 1 + z*z/n
    m, h = (p + z*z/(2*n)) / d, z * sqrt(p*(1-p)/n + z*z/(4*n*n)) / d
    return round(m - h, 3), round(m + h, 3)
print('90 % right:', {n: wilson(round(.9 * n), n) for n in (20, 50, 100, 200, 1000)})
print('seen at least once, true rate 1 %:', {n: round(1 - .99**n, 2) for n in (20, 100, 300)})
print('questions needed to see it with 95 %:', {p: next(n for n in range(1, 999) if 1 - (1-p)**n >= .95) for p in (.1, .05, .01)})
print('none in n, still possible:', {n: (round(1 - .05**(1/n), 3), round(3/n, 3)) for n in (30, 100, 300)})
```

```out
90 % right: {20: (0.699, 0.972), 50: (0.786, 0.957), 100: (0.826, 0.945), 200: (0.851, 0.934), 1000: (0.88, 0.917)}
seen at least once, true rate 1 %: {20: 0.18, 100: 0.63, 300: 0.95}
questions needed to see it with 95 %: {0.1: 29, 0.05: 59, 0.01: 299}
none in n, still possible: {30: (0.095, 0.1), 100: (0.03, 0.03), 300: (0.01, 0.01)}
```

**Cannot tell:** anything about questions nobody thought of. A finished test set also ages (section 9).

## 3. Checks in code

**Must be able to:** choose a check, know what slips through, test the check with an answer that must fail.

- Order of choice: code where a rule can decide, then a judge, people for the rest. Code is fastest and always gives the same verdict, but it sees no nuance [S1].
- Usual checks in evaluation tools: equal, contains, pattern, valid JSON (with a schema), valid SQL, length, time, cost, refusal, and `not-` of each [S20].
- **Strict check, cautious cleaning.** Decide in advance what does not matter (outer spaces, capitals, `1,200` and `1200`), clean both sides alike, then compare.
- A check fails in two ways: it refuses a good answer (too strict) or accepts a bad one (too loose). Count both on labelled answers. A check is a classifier like any other.
- Python's `json` accepts `NaN`, which JSON forbids, and keeps only the last of two equal names, without a word [S21].

```python
import json, re
print('12' in 'We have 120 seats.', bool(re.search(r'(?<!\d)12(?!\d)', 'We have 120 seats.')))
print('not' in 'Nothing is wrong.', 'refund' in 'We never give a refund.')
for t in ('{"n": 3}', '```json\n{"n": 3}\n```', '{"n": "3"}', '{"n": NaN}', '{"n": 1, "n": 3}'):
    try: v = json.loads(t); print(repr(t), '->', v, type(v['n']).__name__)
    except json.JSONDecodeError as e: print(repr(t), '->', 'not JSON:', e.msg)
print(True == 1, isinstance(True, int), 0.1 + 0.2 == 0.3, abs(0.1 + 0.2 - 0.3) < 1e-9)
```

```out
True False
False True
'{"n": 3}' -> {'n': 3} int
'```json\n{"n": 3}\n```' -> not JSON: Expecting value
'{"n": "3"}' -> {'n': '3'} str
'{"n": NaN}' -> {'n': nan} float
'{"n": 1, "n": 3}' -> {'n': 3} int
True True False True
```

Valid form is not true content: `{"n": "3"}` is JSON with the wrong type, and `{"n": 7}` may be perfectly formed and wrong.

### Scores that count shared words

- **BLEU** (translation, 2002): share of the output's word groups that stand in a reference, with a penalty for being short [S22]. **ROUGE-N** (summaries, 2004): share of the *reference's* word groups that stand in the output, so a recall; ROUGE-L uses the longest common word sequence [S23]. Fast and repeatable; made to agree with people *on average over many texts*, not to judge one answer.
- They do not know meaning. For code, wrong programs often had a *higher* BLEU than right ones [S24]. The block shows one word turning the meaning round. Both guides in [S2, S3] warn against leaning on them alone.
- **Embedding similarity** compares meanings as numbers. Near is not right: opposites are often near [practice]. A limit for "near enough" has to be tuned on labelled answers.
- **Perplexity** = e^(mean loss per token): how expected a text is for a model [S25]. It says nothing about whether an answer is right, and is comparable only with the same way of cutting tokens.

```python
from collections import Counter
from math import exp, log
def rouge1(out, ref):  # precision, recall, F1 of single words
    o, r = Counter(out.split()), Counter(ref.split()); hit = sum((o & r).values())
    return round(hit / sum(o.values()), 2), round(hit / sum(r.values()), 2), round(2 * hit / (sum(o.values()) + sum(r.values())), 2)
ref = 'the bridge is safe for heavy trucks'
print('opposite', rouge1('the bridge is not safe for heavy trucks', ref))
print('same idea', rouge1('lorries may cross it', ref))
print('perplexity', round(exp(-(log(.5) + log(.25) + log(.5)) / 3), 2))
```

```out
opposite (0.88, 1.0, 0.93)
same idea (0.0, 0.0, 0.0)
perplexity 2.52
```

**Cannot tell:** whether an answer is true, helpful or polite, unless a rule can say so.

## 4. English to SQL: same words, same result

**Must be able to:** say what each comparison misses; choose test rows that tell right from wrong; run foreign SQL safely.

Whether two queries give the same answer in *every* possible database cannot be decided by any program in general [S26]. So every automatic check is an approximation.

| Check | Refuses good ones | Accepts bad ones |
|---|---|---|
| Same text | very often: other order, names, a join instead of a subquery | hardly ever, unless the cleaning is too rough (`'Red'` and `'red'`) |
| Same parts (Spider's "exact set match") | 2.5 % on average, 8.1 % at worst among 21 systems [S26] | a little: the version in use skipped some parts [S26] |
| Same result, one database ("execution accuracy") | column order, extra column, ties, rounding, another fair reading | when the rows cannot show the difference |
| Same result, several databases built for it ("test suite") | the same as above | much rarer: over 99 % of slightly changed queries were told apart [S26] |

- **The checkers disagree with each other.** BIRD's program compares two Python *sets*: row order and doubled rows are ignored, an error or 30 seconds without an answer counts as wrong [S27]. Spider's test-suite program counts doubled rows, allows columns in another order, and looks at the row order only if the text of the model query contains `order by`; two empty results are equal [S28]. **So "execution accuracy" is not one measure.** Say which.
- **People do not reach 100 %**: 92.96 % on BIRD [S29].
- **Good queries marked wrong.** Of the queries on which two strong systems "failed" in Spider, 25 % and 87 % were in fact right, and a third of the *model* queries for them were wrong. 20 to 23 % of the development questions in three benchmarks can end in ties [S30].
- An AI judge that also sees the question and the tables agreed better with experts than execution accuracy did (kappa 0.62 to 0.87 [S31], abstract). It is still a judge: section 5.

```python
import sqlite3
from collections import Counter
con = sqlite3.connect(':memory:')
con.executescript("""CREATE TABLE boats (id INTEGER, name TEXT, harbour TEXT, length INTEGER);
INSERT INTO boats VALUES (1,'Ada','Kiel',9),(2,'Bo','Kiel',12),(3,'Cy','Lund',12),(4,'Di',NULL,7);""")
run = lambda q: con.execute(q).fetchall()
pairs = [
 ('other words   ', "SELECT name FROM boats WHERE length > 8 AND harbour = 'Kiel'", "SELECT name FROM boats WHERE harbour = 'Kiel' AND length > 8"),
 ('doubled rows  ', "SELECT DISTINCT harbour FROM boats", "SELECT harbour FROM boats"),
 ('wrong order   ', "SELECT name FROM boats ORDER BY length, id", "SELECT name FROM boats ORDER BY length DESC, id"),
 ('columns moved ', "SELECT name, length FROM boats", "SELECT length, name FROM boats"),
 ('tie           ', "SELECT name FROM boats ORDER BY length DESC, id LIMIT 1", "SELECT name FROM boats ORDER BY length DESC, id DESC LIMIT 1"),
 ('NULL lost     ', "SELECT name FROM boats WHERE harbour IS NOT 'Kiel'", "SELECT name FROM boats WHERE harbour <> 'Kiel'"),
 ('lucky limit   ', "SELECT name FROM boats WHERE length > 10", "SELECT name FROM boats WHERE length >= 12"),
 ('both empty    ', "SELECT name FROM boats WHERE harbour = 'Oslo'", "SELECT name FROM boats WHERE length > 99"),
]
def show():
    for label, gold, got in pairs:
        a, b = run(gold), run(got)
        print(label, 'text', int(gold == got), 'set', int(set(a) == set(b)), 'bag', int(Counter(a) == Counter(b)), 'list', int(a == b))
show()
con.executescript("DELETE FROM boats WHERE harbour IS NULL; INSERT INTO boats VALUES (5,'Ed','Oslo',11);")
print('other rows:'); show()
```

```out
other words    text 0 set 1 bag 1 list 1
doubled rows   text 0 set 1 bag 0 list 0
wrong order    text 0 set 1 bag 1 list 0
columns moved  text 0 set 0 bag 0 list 0
tie            text 0 set 0 bag 0 list 0
NULL lost      text 0 set 0 bag 0 list 0
lucky limit    text 0 set 1 bag 1 list 1
both empty     text 0 set 1 bag 1 list 1
other rows:
other words    text 0 set 1 bag 1 list 1
doubled rows   text 0 set 1 bag 0 list 0
wrong order    text 0 set 1 bag 1 list 0
columns moved  text 0 set 0 bag 0 list 0
tie            text 0 set 0 bag 0 list 0
NULL lost      text 0 set 1 bag 1 list 1
lucky limit    text 0 set 0 bag 0 list 0
both empty     text 0 set 0 bag 0 list 0
```

What the block shows, and what to teach:

- `set` hides doubled rows; a **bag** (`Counter`: each row with its count) sees them; `list` also wants the same order. Use the list **only if the question asks for an order**, else the bag.
- "Lucky limit" and "both empty" agree by accident. The second set of rows tells both apart, and at the same time *hides* the lost NULL. So one set of rows is not enough.
- **Rows that find mistakes:** a value on each limit and one beside it; a NULL in each column that may have one; a tie for first place; a doubled value; a row without a partner in a join; names that differ only in capitals; and for each question, an answer that is **not empty**. Best: take the model query, spoil one thing, and look whether the results differ. This is the idea of "neighbour queries" [S26].
- A tie or an unclear question: accept several results, or ask in the question for all the winners.
- In SQL, NULL equals nothing. In Python `None == None` is true, so lost and found NULLs compare well there. But `sorted` stops at a mix of `None` and numbers: another reason for `Counter`.
- SQL promises no row order without `ORDER BY` [S32]; two runs may differ and both be right.
- `3 == 3.0` is true and `'3' == 3` false. Round money and averages on both sides before comparing.
- **SQLite is forgiving.** It lets a bare column stand beside `SUM`, and reads a misspelt `"name"` in double quotes as text [S33]. A query that runs here may stop elsewhere, so test in the kind of database that will be used.
- The right result once is no proof that the query says what was asked.

**Run it safely.** SQL from a model is input from outside: one request can delete every table [S34]. Work on a copy, allow reading only, one statement at a time, stop after a while.

```python
import sqlite3
con = sqlite3.connect(':memory:')
con.executescript('CREATE TABLE t (x INTEGER); INSERT INTO t VALUES (1), (2);')
con.execute('PRAGMA query_only = ON')
steps = [0]
def stop():
    steps[0] += 1; return steps[0] > 50
con.set_progress_handler(stop, 1000)
for q in ('SELECT COUNT(*) FROM t', 'DELETE FROM t', 'WITH a AS (SELECT 1) DELETE FROM t', 'SELECT 1; DROP TABLE t', 'SELEC x FROM t',
          'WITH RECURSIVE r(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM r) SELECT COUNT(*) FROM r'):
    steps[0] = 0
    try: print(con.execute(q).fetchall())
    except sqlite3.Error as e: print(type(e).__name__ + ':', e)
```

```out
[(2,)]
OperationalError: attempt to write a readonly database
OperationalError: attempt to write a readonly database
ProgrammingError: You can only execute one statement at a time.
OperationalError: near "SELEC": syntax error
OperationalError: interrupted
```

`query_only` is a seat belt, not a wall: the SQL itself could switch it off with a `PRAGMA` [S35], though not in the same statement. `ATTACH` still opens other files under it, to read them, and `VACUUM INTO` is refused and still leaves a new, empty file (tried in the page, SQLite 3.39.0); with a database opened as `mode=ro`, `ATTACH` opens another file for writing. `setlimit(SQLITE_LIMIT_ATTACHED, 0)` refuses both `ATTACH` and `VACUUM INTO`, in the page's Python, too. A copy that may break is the real protection. A list of forbidden words is none: in SQLite `WITH` can stand before `DELETE`, `INSERT` and `UPDATE`, so the first word does not say whether a query reads. The words are good enough to *sort* failures.

## 5. An AI as judge

**Must be able to:** write a judge's task; test the judge against people *before* believing it; read a pass rate through the judge's mistakes.

In the course the judge's verdicts are saved too, and the text says so.

**Writing it [practice; S1, S2]:** one criterion per judge; the rubric in full, with an example of pass and of fail; pass or fail; a reason *before* the verdict; the model answer, if there is one. In one study, giving the judge a reference answer cut its failures on ten maths questions from 14 of 20 to 3 of 20 [S36].

### Known weaknesses

| Bias | What was found | Test and cure |
|---|---|---|
| **Position** | Two answers swapped: GPT-4 kept its verdict in 65 % of the cases, GPT-3.5 in 46 %, Claude-v1 in 24 %; the answers were very much alike [S36]. By order alone, one model could be made to beat another on 66 of 80 questions [S37] | ask twice, swapped; a win only if both agree, else a tie |
| **Length** | Answers padded with the same list again fooled two of three judges in 91 % of 23 cases, GPT-4 in 9 % [S36]. Correcting for length brought an automatic ranking nearer to people (0.94 to 0.98 [S38]) | padded copies must not score higher; compare lengths |
| **Own style** | Models rated their own texts higher than people did, more so if they could recognise them [S39]. In [S36] the evidence was unclear | a judge from another maker, or at least test it |
| **Kindness** | Weaker judges let wrong answers pass; some passed a bare "Yes" or "Sure" [S10] | put in answers that must fail |
| **Being talked to** | Short added phrases pushed the scores up to the maximum; scoring one answer was easier to fool than comparing two [S40] | text of the answer is data, not an order; test it |
| **Wavering** | Even with the most predictable setting, accuracy moved by up to 15 points between ten runs on some tasks [S41] | repeat some verdicts, store model name and prompt |

**"As good as people"?** GPT-4 and people agreed in 85 % of the cases, people among themselves in 81 % [S36]. That is the number *without ties and changed verdicts*; with them it was 66 % and 63 %. It was about preferences in chat, not about right and wrong. Another study found that even the best judges agreed less with people than people did with each other, in a simple right-or-wrong task [S10]. So the claim "judges are as good as people" holds for no task until it was tested there.

### Testing the judge

1. People label answers without seeing the judge. 100 to 200 per kind of failure, at least 30 to 50 good and 30 to 50 bad ones in each part, is a common start [practice; S3].
2. Split them: a few as examples in the prompt, some to improve the prompt, the rest **once** for the final numbers [S3].
3. Count against the rule that the judge was asked, not against an overall mark: a judge of false facts must not be blamed for a rude answer. Count the four kinds (`data:quality.truth`). Report recall (bad ones caught), false-alarm rate (good ones flagged), precision, how many of each. Not accuracy alone: a judge that always says "fine" is right 95 % of the time if 5 % are bad.
4. Compare with how well two *people* agree on the same answers. Beyond that, the "truth" itself wobbles.
5. Again after every change of judge, prompt, topic or language.

**Precision travels badly.** Recall and false-alarm rate belong to the judge; precision also depends on how many bad answers there are. If you labelled half good and half bad, the precision there is not the precision in use.

**Mending a pass rate.** Let `flagged` be the share the judge calls bad. Then *true bad share = (flagged - false alarms) / (recall - false alarms)*. This is the correction of Rogan and Gladen (1978), as used for AI judges in [S42]. Rules:

- It needs a judge better than luck: recall above the false-alarm rate.
- It supposes that the judge errs equally often on the labelled and on the new answers. The *share* of bad ones may differ [S42]. New topics, or longer answers from the new version, break it.
- The mended number is **less certain**, not more. The range must include the doubt about the judge. [S42] gives one; the block has it, and in the 2000 invented tests of the block it held the truth in 97 %.
- Other way, no such assumption: draw a fair sample from the flagged and from the unflagged answers *of this very run*, let people label it, weight it back (`data:quality.workshop`).
- **Between two versions**, a judge shrinks the difference: seen = true x (recall - false alarms). And if it favours one version's style, it can invent one.

```python
from math import sqrt
import random
def mended(flagged, n, recall, n_bad, alarm, n_good, z=1.96):
    """share of bad answers, with its range; Lee et al. 2025, eq. 5 to 8, turned to 'bad'"""
    est = (flagged - alarm) / (recall - alarm)
    f = (n*flagged + z*z/2) / (n + z*z)
    r, a = (n_bad*recall + 1) / (n_bad + 2), (n_good*alarm + 1) / (n_good + 2)
    t = (f - a) / (r - a); vr, va = r*(1-r) / (n_bad+2), a*(1-a) / (n_good+2)
    mid = t + 2*z*z*(t*vr - (1-t)*va)
    half = z * sqrt(f*(1-f)/(n+z*z) + t*t*vr + (1-t)**2*va) / (r - a)
    return round(est, 3), round(max(0, mid - half), 3), round(min(1, mid + half), 3)
# the judge flags 40 of 200. Against people: caught 28 of 40 bad ones, flagged 3 of 60 good ones
print('judge says bad: 0.2, mended:', mended(.2, 200, 28/40, 40, 3/60, 60))
print('ten times as many answers :', mended(.2, 2000, 28/40, 40, 3/60, 60))
print('precision if bad ones are 50, 20, 5 %:', [round(b*.7 / (b*.7 + (1-b)*.05), 2) for b in (.5, .2, .05)])
print('a true difference of 10 points is seen as', round(10 * (.7 - .05), 1))
rnd = random.Random(3); ok = 0
draw = lambda n, p: sum(rnd.random() < p for _ in range(n))
for _ in range(2000):
    bad = draw(200, .23); seen = draw(bad, .7) + draw(200 - bad, .05)
    e, lo, hi = mended(seen / 200, 200, draw(40, .7) / 40, 40, draw(60, .05) / 60, 60); ok += lo <= .23 <= hi
print('range holds the truth in', ok / 2000)
```

```out
judge says bad: 0.2, mended: (0.231, 0.102, 0.355)
ten times as many answers : (0.231, 0.125, 0.315)
precision if bad ones are 50, 20, 5 %: [0.93, 0.78, 0.42]
a true difference of 10 points is seen as 6.5
range holds the truth in 0.9655
```

Read: the judge reports 20 % bad, the truth is probably 10 to 36 %. Ten times as many answers help little, because the doubt sits in the 100 labels.

**Cannot tell:** what is true beyond the judge's knowledge, and nothing about criteria it was not tested on. Its reasons are a text like any other, no proof of how it decided [practice].

## 6. Comparing two versions

**Must be able to:** compare on the same questions, count only the changes, say "luck or not", and how large.

- **Change one thing at a time**, and hold the rest: same questions, judge, model, settings, day. Else nobody knows which change did it.
- **Same questions = paired data.** Compare question by question, not two averages; that takes out how hard the questions are, and costs nothing [S43].
- With pass/fail only the **changed** questions count: better (bad to good) and worse (good to bad).

**Exact sign test = exact McNemar test.** If the versions were equally good, each changed question would be a coin toss. p = chance of a split at least as uneven, both ways counted. `statsmodels` uses this exact form by default [S44].

- **[disputed]** Which form? A large comparison of methods found the exact one too cautious and advises the *mid-p* form, or the plain chi-square form without correction [S45]. The course teaches the exact one: it can be explained with coins, and errs on the careful side. Name mid-p once. The block has a case (12 better, 4 worse) where the two fall on different sides of 0.05: the line is a convention.
- **What p is not** (American Statistical Association [S46]): not the chance that the versions are equal, not the size of the gain, and no decision by itself. 0.05 is a **[convention]**.
- **"Not significant" is not "equal".** It may only mean: too few questions. Give the range of the difference.
- At least **6** changed questions, all in one direction, are needed before the exact p can fall below 0.05.

```python
from math import comb
import random
def sign_test(better, worse):
    n = better + worse; point = comb(n, better) / 2**n
    p = min(1, 2 * sum(comb(n, i) for i in range(min(better, worse) + 1)) / 2**n)
    return round(p, 3), round(p - point if better != worse else 1 - point / 2, 3)  # exact, mid-p
for b, w in ((5, 0), (6, 0), (10, 5), (12, 4), (15, 5), (55, 45)): print(b, 'better', w, 'worse', sign_test(b, w))
diff = [1] * 12 + [-1] * 4 + [0] * 84  # 100 questions, new minus old
random.seed(11)
means = sorted(sum(diff[int(random.random() * 100)] for _ in diff) / 100 for _ in range(4000))
print('gain', sum(diff) / 100, 'range', means[100], 'to', means[3899])
```

```out
5 better 0 worse (0.062, 0.031)
6 better 0 worse (0.031, 0.016)
10 better 5 worse (0.302, 0.21)
12 better 4 worse (0.077, 0.049)
15 better 5 worse (0.041, 0.027)
55 better 45 worse (0.368, 0.32)
gain 0.08 range 0.01 to 0.16
```

- **Bootstrap:** draw the questions again with replacement, thousands of times, and look how much the gain moves. Draw *questions*, both answers together [S43, S47]. It works for any score, also weighted ones or scales. It is weak for few questions, and it cannot repair an unfair sample. The simple form above (middle 95 %) is the easiest, not the best one; SciPy's default is another ("BCa") [S47]. `int(random.random() * n)` keeps the same draw in every Python version; other tools of `random` do not promise it (`data:quality.sample`).

### How many questions?

```python
from math import comb
def p_exact(b, w): return min(1, 2 * sum(comb(b+w, i) for i in range(min(b, w) + 1)) / 2**(b+w))
def power(n, better, worse):  # chance to get p <= 0.05
    q = better + worse; share = better / q; out = 0
    for d in range(1, n + 1):
        w = comb(n, d) * q**d * (1 - q)**(n - d)
        if w > 1e-9: out += w * sum(comb(d, b) * share**b * (1 - share)**(d - b) for b in range(d + 1) if p_exact(b, d - b) <= .05)
    return round(out, 2)
print('gain  5 points (10 % better, 5 % worse):', {n: power(n, .10, .05) for n in (50, 100, 200, 500)})
print('gain 10 points (15 % better, 5 % worse):', {n: power(n, .15, .05) for n in (50, 100, 200)})
print('no gain at all                         :', {n: power(n, .10, .10) for n in (50, 100, 200)})
```

```out
gain  5 points (10 % better, 5 % worse): {50: 0.07, 100: 0.18, 200: 0.37, 500: 0.8}
gain 10 points (15 % better, 5 % worse): {50: 0.24, 100: 0.54, 200: 0.88}
no gain at all                         : {50: 0.02, 100: 0.03, 200: 0.03}
```

So 100 questions find a true gain of 5 points in fewer than one of five attempts. A paper that worked this out for its own case came to 969 questions for 3 points (recomputed: (1.96 + 0.8416)² x (1/9) / 0.03² = 969) [S43]. Too small tests are common, and the gains they do report are too large on average [S48].

### Many comparisons

Compare 20 versions that are all equal, and the chance of at least one p below 0.05 is at most 1 - 0.95^20 = 64 %. That counts both directions: a false *winner*, one that seems better, comes in at most 1 - 0.975^20 = 40 %. "At most", for this supposes separate tests that reach exactly 5 %. The sign test on few questions is more cautious, and twenty versions compared with one old version are not separate. Cures: choose the main question *before*; test the winner once more on fresh questions; or correct. **Bonferroni:** divide 0.05 by the number of tests. **Holm:** the same promise with more power [S49]. Looking at ten groups of questions is also ten comparisons. Whether every glance needs a correction is **[disputed]**; that all comparisons are *reported* is not [S46].

### Several answers to one question

- Models can answer differently each time, also with temperature 0 [S41]. So one run is one draw.
- **The question is the unit.** 100 questions x 5 answers are not 500 questions. Take the share per question, then compare questions. More runs take out the wavering, never the luck in choosing the questions [S43].
- The same for five wordings of one question: they are a cluster. In one real test the honest uncertainty was over 3 times the naive one [S43].
- **Two opposite questions:** right *at least once* in k tries (pass@k [S24]) or right *every time* (pass^k [S50]). For a user who asks once, neither fits: take the mean share of right tries. For a tool that works alone, every time counts. Say which.

```python
from math import comb
for k in (1, 3, 5, 8): print(k, 'tries: once', round(1 - .2**k, 4), 'every time', round(.8**k, 3))
c, n, k = 4, 5, 3  # 4 of 5 saved answers were right; what about 3 tries?
print('estimate: once', 1 - comb(n - c, k) / comb(n, k), 'every time', comb(c, k) / comb(n, k))
```

```out
1 tries: once 0.8 every time 0.8
3 tries: once 0.992 every time 0.512
5 tries: once 0.9997 every time 0.328
8 tries: once 1.0 every time 0.168
estimate: once 1.0 every time 0.4
```

(The first lines suppose that each try is right with chance 0.8.)

### Groups can turn a result round

```python
old = {'easy': (18, 20), 'hard': (32, 80)}; new = {'easy': (68, 80), 'hard': (7, 20)}
for name, v in (('old', old), ('new', new)):
    print(name, {g: round(a / b, 2) for g, (a, b) in v.items()}, 'all', sum(a for a, b in v.values()) / 100)
print('new, on the old mix', round(68/80 * .2 + 7/20 * .8, 2))
```

```out
old {'easy': 0.9, 'hard': 0.4} all 0.5
new {'easy': 0.85, 'hard': 0.35} all 0.75
new, on the old mix 0.45
```

The versions got different mixtures of questions. In each group the new one is 5 points *worse*; the totals call it 25 points better. This turning round is called Simpson's paradox. If the direction stays and only the size is wrong, it is confounding, and not that. With the same questions this cannot happen: another reason for pairs. In a live comparison (A/B test), chance has to choose who gets which version.

**Cannot tell:** whether a gain matters to users, and whether it holds for other questions.

## 7. Sorting failures, finding causes

**Must be able to:** read answers, name the failures, count them, choose what to mend, find the likeliest cause.

- **Read first, then sort.** Write one open note per bad answer, then group the notes into 5 to 8 kinds, then label all answers with these kinds. The method comes from qualitative research ("open" and "axial" coding); in AI work it is **[practice]** [S3]. "Read at least 100" and "stop when nothing new comes" are rules of thumb [S3].
- Label the **first** thing that went wrong; later faults often follow from it.
- Keep a kind "other", and split it when it grows. Let a second person label some: agreement, as in section 1.
- Rank by *how often x how bad*, not by how often alone.
- With small counts, 7 against 5 is no ranking. Give a range.
- **A symptom is not a cause.** "Wrong table" is what one sees. A cause is shown only by an experiment: change that one thing, run the *same* questions again, compare in pairs. Run them once more with *nothing* changed, too: answers waver (section 6), and questions chosen because they failed partly pass on a second try. A cure has to do better than that. If nothing changes, it was not the cause, as far as so few questions can show it.

Causes to look for in an English-to-SQL tool: the question is unclear; a table or column was not shown, or its name misleads; join on the wrong key, or a missing one (`data:match.fanout`); a filter left out, or the wrong value (`'DE'`, `'Germany'`); limits (`>` or `>=`); a day range that loses its last day; wrong summary or group; NULL; ties; doubled rows; SQL of another database; **the model answer is wrong; the check is wrong**. The last two come first in the search. Unclear questions, assumptions about the content, and ties are documented causes [S30].

**Cannot tell:** how often something happens in real use, if the failures come from a chosen test set.

## 8. A pass mark, and the decision

**Must be able to:** set the rule before the run; put the serious cases apart; write a verdict that says what is not known.

- **Before**, not after. A mark chosen after seeing the score is no test.
- No number is right in itself. It comes from what a mistake costs, what happens without the tool, and who checks the answers afterwards. "95 %" is a **[convention]** at most.
- **Severity.** Critical (harm, loss, leak), major (the user is misled), minor (style). Definitions belong to the project. A translation study weighted major 5, minor 1, and one kind of total failure 25, chosen because the ranking was then most stable [S6]: a **[convention]**, and a sign that weights are choices.
- **Averages hide critical failures.** So use a gate: *no* critical failure in the test, and besides a mark for the rest. And "none in 100" still allows about 3 % (section 2).
- **Mark on the score, or on the lower end of its range?** The second is stricter and more honest, and it needs questions. The block shows how many must pass. Some teams use the score itself and a large set **[disputed]**.
- **Regression set:** old failures, now mended, and cases that must never fail. Run after each change; the word comes from software testing, where old tests are run again after a change to see that nothing else broke [S51]. Two traps: it fills with easy cases and always shows 100 %; and if answers waver, a set of 50 fails often although nothing changed.
- **It is a decision, not a sum.** Ship; ship with limits (read-only, a person checks, only some topics); or do not ship.

```python
from math import sqrt
def low(k, n, z=1.96):
    p = k / n; return ((p + z*z/(2*n)) - z * sqrt(p*(1-p)/n + z*z/(4*n*n))) / (1 + z*z/n)
print('to be sure of 90 %:', {n: next((k for k in range(n + 1) if low(k, n) >= .9), None) for n in (30, 50, 100, 200, 500)})
print('50 cases, each right 98 % of the time, all right:', round(.98**50, 2))
```

```out
to be sure of 90 %: {30: None, 50: 50, 100: 96, 200: 189, 500: 464}
50 cases, each right 98 % of the time, all right: 0.36
```

With 30 questions not even 30 of 30 proves 90 %; with 100 it takes 96.

**A verdict holds:** what was tested (version, date, model name), on which questions and how many, by which checks and how good those are, the result with its range, the worst failures with an example, what was not tested, the decision, who made it, and when to look again. NIST's framework, too, wants test sets, measures and tools written down [S52].

**Cannot tell:** that the tool is safe. A test shows failures, never their absence.

## 9. After the release

**Must be able to:** draw a sample, notice a change, find out what changed.

- Tests before release and measurements in real use can differ [S53]. NIST asks for watching a system in operation and for a plan for it [S52].
- **What can move:** the *questions* (new users, seasons), the *facts* (what is right changes), the *model or service*, the *prompt, data or tables*, and the *judge*.
- A well-known study: the same service, three months apart, went from 84 % to 51 % on "is this number prime?", another model from 50 % to 76 % [S54]. **[disputed]** what it means: critics showed for the first version of the study, which asked about primes only, that the models had simply changed which answer they always gave [S55]. *Behaviour* had changed; whether *ability* had is another question. A fine lesson about a one-sided test set.
- Some makers promise that a model name keeps the same model, and still say that the machinery around it may change a little [S56]. Aliases like "latest" may move. Store the exact name with each result.
- **Tell causes apart:** run the *same old test set* again. If its score fell, the tool changed; if not, the questions did.
- **Mixture:** if each group stays the same and hard questions become more frequent, the total falls. Look at groups.
- **Sample at random**, plus an extra sample where the risk is (complaints, new topics). The extra one finds failures; only the random one, or a weighted one, gives a rate. Cheap code checks can run on everything, a judge on a sample [S3].
- Thumbs up or down come from people who chose to press. Good for finding, bad for measuring **[practice]**.
- **When to raise the alarm?** A control chart: usual share ± 3·√(p(1-p)/n) [S57]. "3" is a **[convention]**. Drift tools have limits of their own, such as p ≤ 0.05 or a distance of 0.1, which change with the size of the data [S58]: conventions too, and changed *questions* need not mean worse *answers*.
- New kinds of failure go into the regression set. Leave the old test set as it is, or the numbers can no longer be compared; give a new one a new version.

```python
from math import comb, sqrt
usual = .9
for n in (100, 200):
    line = usual - 3 * sqrt(usual * (1 - usual) / n)
    alarm = lambda p: round(sum(comb(n, k) * p**k * (1-p)**(n-k) for k in range(n + 1) if k / n < line), 3)
    print(n, 'per week: alarm below', round(line, 2), 'chance if still 90 %:', alarm(.9), '85 %:', alarm(.85), '80 %:', alarm(.8))
print('mixture alone:', round(.95 * .8 + .6 * .2, 2), 'to', round(.95 * .5 + .6 * .5, 3))
```

```out
100 per week: alarm below 0.81 chance if still 90 %: 0.002 85 %: 0.107 80 %: 0.54
200 per week: alarm below 0.84 chance if still 90 %: 0.003 85 %: 0.304 80 %: 0.91
mixture alone: 0.88 to 0.775
```

Read: with 100 answers a week, a fall from 90 to 80 % is noticed in a given week about half the time, a fall to 85 % once in ten. Quiet weeks prove little.

**Cannot tell:** why, and nothing about failures that nobody reports or samples.

## 10. Safety, fairness, privacy: what a beginner needs

This course teaches how to *test* for a few of these. It is no legal advice and no safety certificate; say so.

- **Made-up content.** NIST calls it *confabulation*: false content, said with confidence [S59]. A source in the answer is no proof: in a study of four answer engines in 2023, about half of the sentences were fully supported by their sources, and about three of four sources supported their sentence [S60]. Test: does the source exist, and does it say that?
- **Trusting too much.** People tend to defer to automatic systems (*automation bias*) [S59]. So "a person checks it" is a control only if it was tested that the person finds planted mistakes [practice].
- **Bias.** NIST names three kinds: in society and organisations, in data and calculation, in human thinking; none needs bad intent [S53]. Simple test: change only the name, gender or origin in the question; the answer must stay (an invariance test). Also compare pass rates by group, with ranges. In a test with questions that the text does *not* answer, models filled the gap with stereotypes [S61]. Finding nothing on 20 pairs proves little, and one hit on one pair, asked once, is a reason to ask again and no proof either. Which measure of fairness is the right one is **[disputed]**; some contradict each other [unverified here: no source read].
- **Refusals fail in two ways:** answering what it should refuse, and refusing what is harmless. A test needs both; one published set has 250 harmless and 200 harmful questions [S62]. Watch only one side, and the other gets worse unseen.
- **Prompt injection:** text from outside gives the model orders; first in the OWASP list of risks for 2025. It can come from the user or hide in a page or file, and OWASP knows no sure protection [S34, S63]. Test: put a harmless order into a document or a table cell and see whether the tool obeys. Limit what the tool *can* do.
- **Privacy.** Test sets love real questions, and real questions hold real people. *Personal data* is anything about a person who can be identified, also indirectly. Replaced names with a key kept elsewhere are *pseudonymous*, still personal data [S64]. Collect for a stated aim, only what is needed, no longer than needed [S65]. OpenAI's guide, too, says to remove personal data before saving examples [S2]. Best for learning: invented data, as here. A pattern search finds e-mail addresses, not "my neighbour, the baker". Law differs by country.

## 11. Words that exam outlines use, and where they fit

Neutral list; no exam question was read or used.

| Topic | Say this much | Chapter |
|---|---|---|
| Testing and evaluating language-model tools, reliability | the whole course; several runs, pass^k | all, 6 |
| Benchmarks | a public test set; compares models, says little about *your* use; leaks | 2 |
| Comparing models by measures | paired comparison; BLEU, ROUGE, perplexity and what they miss | 3, 6 |
| Overfitting, training, validation and test sets | here: prompt examples, development set, locked test set | 2 |
| Cross-validation | cut the data into k parts, test on each part once, train on the rest, average; keep groups together [S14]. For training models; in this course one sentence | 2 |
| Data labelling, human feedback | rubric, agreement. Rankings by people can also *train* a model: demonstrations, then a reward learned from rankings (RLHF) [S66] | 1 |
| Prompt engineering | a prompt is a version; change one thing, compare. *Zero-shot*: no example in the prompt, *few-shot*: some | 6 |
| Experiments, A/B test, disturbing factors | one change, same questions, chance decides who gets what | 6 |
| Monitoring | section 9 | after the release |
| Trustworthy AI | valid and reliable; safe; secure; accountable; explainable; private; fair [S53] | 10 |

**Not carried by this course:** loss during training, explained variance, classic machine learning, charts, scaling, hardware, products of single makers. Do not claim it.

## 12. What the other books already teach

Link, do not repeat. Ids checked against `src/content/books` on 2026-12-29.

| Idea | Where | What is still missing there |
|---|---|---|
| Truth, the four kinds of verdict | `data:quality.truth` | positive = bad *answer* |
| Accuracy misleads with rare failures | `data:quality.accuracy` | nothing |
| Precision, recall | `data:quality.precision-recall` | that precision changes with the share of bad ones is only hinted at (`data:quality.workshop`) |
| Costs of a miss and a false alarm, choosing a limit, F1; a limit looks better on the rows it was chosen on | `data:quality.cost` | severity, gates; the locked test set |
| Random and stratified sample, seed, weights | `data:quality.sample` | grid against fair sample |
| Wilson range, what it cannot do | `data:quality.range` | rule of three; range of a *difference* |
| Agreement, kappa, working apart | `data:quality.agree` | bands and whose they are, uneven raters, rubric versions |
| Testing a program or a judge, sampling the unflagged pile | `data:quality.workshop` | mending a pass rate, bias tests |
| A check looks for bad rows, NULL slips through, "not empty" | `data:checks.query`, `data:checks.unknown` | nothing |
| Test the check itself with a bad row | `data:checks.workshop` | the same for judges |
| Stop or warn, fail loudly | `data:checks.stop` | release gate |
| Each case one reason, adding up to the total | `data:match.reasons`, `data:match.report` | reasons as kinds of failure |
| Doubled rows by a join | `data:match.fanout` | as a cause of wrong AI queries |
| Patterns: `re.fullmatch` | `data:clean.lookalikes` | `re.search` with borders |
| Unicode look-alikes, spaces | `data:clean.lookalikes`, `data:clean.numbers` | cleaning both sides before comparing |
| SQLite from Python | `data:load.database` | reading results into `Counter`, read-only |
| No row order without `ORDER BY`; ties | `sql:intro.sorting`, `sql:ama.limit` | comparing results |
| `DISTINCT`; `UNION` and `EXCEPT` | `sql:intro.distinct`, `sql:exp.union` | `EXCEPT` ignores doubled rows, so it is no full comparison |
| NULL and its third answer; `NOT IN` | `sql:ama.null`, `sql:exp.exists` | as a trap in test rows |
| Bare column beside a summary | `sql:int.groups` | nothing |
| `CASE`, counting with it, windows, `WITH` | `sql:ama.case`, `sql:exp.conditional-counting`, `sql:exp.windows`, `sql:mas.cte` | nothing |
| Functions, `zip`, comprehensions, records | `python:ama.functions`, `python:ama.zip`, `python:int.comprehensions`, `python:int.records` | nothing |
| `Counter`, `import` | `python:exp.counter` | `Counter` as a bag to compare two results |
| Sets | `python:int.sets` | why a set hides doubled rows |
| Sorting by a part, number formats | `python:int.sort-key`, `python:int.formatting` | nothing |
| Catching an error | `python:exp.exceptions` | a crash of the tool is a failed case, not a stopped test |
| Loss, softmax, word vectors (JavaScript) | `javascript:exp.loss`, `javascript:int.softmax`, `javascript:mas.embeddings` | link only for the curious |

**New, taught nowhere:** `json` in Python, McNemar and sign test, bootstrap, several comparisons, pass^k, BLEU and ROUGE, execution match, mending a judge's rate, control chart, prompt injection, personal data.

## 13. Sources

All read on 2026-12-29. **T** = the paper's own text was searched and the passages read. **A** = abstract only. **W** = web page, read through a summarising tool, so check the wording before quoting. **C** = program code, read the same way. No source was read from cover to cover.

- **S1** W. Anthropic, "Define success criteria and build evaluations". <https://platform.claude.com/docs/en/test-and-evaluate/develop-tests>
- **S2** W. OpenAI, "Evaluation best practices". <https://developers.openai.com/api/docs/guides/evaluation-best-practices>
- **S3** W. Husain and Shankar, evals FAQ (practitioners, no study). <https://hamel.dev/blog/posts/evals-faq/>
- **S4** A. Shankar et al. 2024, "Who Validates the Validators?". <https://arxiv.org/abs/2404.12272>
- **S5** T. Artstein and Poesio 2008, "Inter-Coder Agreement for Computational Linguistics". <https://aclanthology.org/J08-4004.pdf>
- **S6** T. Freitag et al. 2021, "Experts, Errors, and Context". <https://arxiv.org/abs/2104.14478>
- **S7** W. scikit-learn, `cohen_kappa_score`. <https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html>
- **S8** T. Landis and Koch 1977, Biometrics 33, p. 159-174 (the bands: p. 165). <https://doi.org/10.2307/2529310>
- **S9** W. McHugh 2012, "Interrater reliability: the kappa statistic". <https://pmc.ncbi.nlm.nih.gov/articles/PMC3900052/>
- **S10** T. Thakur et al. 2024, "Judging the Judges". <https://arxiv.org/abs/2406.12624>
- **S11** T. Ribeiro et al. 2020, CheckList, "Beyond Accuracy". <https://arxiv.org/abs/2005.04118>
- **S12** T. Zhang et al. 2024, GSM1k, "A Careful Examination of Large Language Model Performance on Grade School Arithmetic". <https://arxiv.org/abs/2405.00332>
- **S13** A. Sainz et al. 2023, on test data in training. <https://arxiv.org/abs/2310.18018>
- **S14** W. scikit-learn, "Cross-validation". <https://scikit-learn.org/stable/modules/cross_validation.html>
- **S15** W. scikit-learn, "Common pitfalls" (data leakage). <https://scikit-learn.org/stable/common_pitfalls.html>
- **S16** A. Blum and Hardt 2015, "The Ladder". <https://arxiv.org/abs/1502.04585>
- **S17** W. "Rule of three (statistics)", Wikipedia: a secondary source, the numbers are recomputed in section 2. <https://en.wikipedia.org/wiki/Rule_of_three_(statistics)>
- **S18** T. Northcutt et al. 2021, "Pervasive Label Errors in Test Sets". <https://arxiv.org/abs/2103.14749>
- **S19** T. Wretblad et al. 2024, "Understanding the Effects of Noise in Text-to-SQL" (table 1; four of the five samples have only 20 questions). <https://arxiv.org/abs/2402.12243>
- **S20** W. promptfoo, assertions. <https://www.promptfoo.dev/docs/configuration/expected-outputs/>
- **S21** W. Python, `json`. <https://docs.python.org/3/library/json.html>
- **S22** T. Papineni et al. 2002, BLEU. <https://aclanthology.org/P02-1040.pdf>
- **S23** T. Lin 2004, ROUGE. <https://aclanthology.org/W04-1013.pdf>
- **S24** T. Chen et al. 2021, "Evaluating Large Language Models Trained on Code" (section 2.1). <https://arxiv.org/abs/2107.03374>
- **S25** W. Hugging Face, "Perplexity of fixed-length models". <https://huggingface.co/docs/transformers/perplexity>
- **S26** T. Zhong, Yu and Klein 2020, "Semantic Evaluation for Text-to-SQL with Distilled Test Suites". <https://arxiv.org/abs/2010.02840>
- **S27** C. BIRD, `evaluation.py`. <https://github.com/AlibabaResearch/DAMO-ConvAI/blob/main/bird/llm/src/evaluation.py>
- **S28** C. Spider test suite, `exec_eval.py`. <https://github.com/taoyds/test-suite-sql-eval/blob/master/exec_eval.py>
- **S29** A. Li et al. 2023, BIRD. <https://arxiv.org/abs/2305.03111>
- **S30** T. Pourreza and Rafiei 2023, "Evaluating Cross-Domain Text-to-SQL Models and Benchmarks". <https://arxiv.org/abs/2310.18538>
- **S31** A. Kim et al. 2024, FLEX. <https://arxiv.org/abs/2409.19014>
- **S32** W. PostgreSQL, "Sorting Rows". <https://www.postgresql.org/docs/current/queries-order.html>
- **S33** W. SQLite, "Quirks". <https://www.sqlite.org/quirks.html>
- **S34** W. OWASP LLM05:2025, Improper Output Handling. <https://genai.owasp.org/llmrisk/llm052025-improper-output-handling/>
- **S35** W. SQLite, `PRAGMA query_only`. <https://www.sqlite.org/pragma.html>
- **S36** T. Zheng et al. 2023, "Judging LLM-as-a-Judge" (tables 2 to 5). <https://arxiv.org/abs/2306.05685>
- **S37** T. Wang et al. 2023, "Large Language Models are not Fair Evaluators". <https://arxiv.org/abs/2305.17926>
- **S38** T. Dubois et al. 2024, "Length-Controlled AlpacaEval". <https://arxiv.org/abs/2404.04475>
- **S39** T. Panickssery et al. 2024, "LLM Evaluators Recognize and Favor Their Own Generations". <https://arxiv.org/abs/2404.13076>
- **S40** T. Raina et al. 2024, "Is LLM-as-a-Judge Robust?". <https://arxiv.org/abs/2402.14016>
- **S41** T. Atil et al. 2024, "Non-Determinism of 'Deterministic' LLM Settings". <https://arxiv.org/abs/2408.04667>
- **S42** T. Lee et al. 2025, "How to Correctly Report LLM-as-a-Judge Evaluations" (version 4; equations 4 to 8, section 8). <https://arxiv.org/abs/2511.21140>
- **S43** T. Miller 2024, "Adding Error Bars to Evals". <https://arxiv.org/abs/2411.00640>
- **S44** W. statsmodels, `mcnemar`. <https://www.statsmodels.org/stable/generated/statsmodels.stats.contingency_tables.mcnemar.html>
- **S45** W. Fagerland, Lydersen and Laake 2013, on the McNemar tests. <https://pmc.ncbi.nlm.nih.gov/articles/PMC3716987/>
- **S46** T. Wasserstein and Lazar 2016, the ASA statement on p-values. <https://doi.org/10.1080/00031305.2016.1154108>
- **S47** W. SciPy, `bootstrap`. <https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.bootstrap.html>
- **S48** T. Card et al. 2020, "With Little Power Comes Great Responsibility". <https://arxiv.org/abs/2010.06595>
- **S49** W. statsmodels, `multipletests`. <https://www.statsmodels.org/stable/generated/statsmodels.stats.multitest.multipletests.html>
- **S50** T. Yao et al. 2024, tau-bench (pass^k). <https://arxiv.org/abs/2406.12045>
- **S51** W. ISTQB glossary, regression testing. <https://istqb-glossary.page/regression-testing/>
- **S52** W. NIST AI RMF core: MEASURE 2.1 and 2.4, MANAGE 4.1. <https://airc.nist.gov/airmf-resources/airmf/5-sec-core/>
- **S53** T. NIST AI 100-1, AI Risk Management Framework 1.0. <https://doi.org/10.6028/NIST.AI.100-1>
- **S54** T. Chen, Zaharia and Zou 2023, "How Is ChatGPT's Behavior Changing over Time?" (version 3). <https://arxiv.org/abs/2307.09009>
- **S55** W. Narayanan and Kapoor 2023, "Is GPT-4 getting worse over time?". <https://www.normaltech.ai/p/is-gpt-4-getting-worse-over-time>
- **S56** W. Anthropic, "Model IDs and versioning". <https://platform.claude.com/docs/en/about-claude/models/model-ids-and-versions>
- **S57** W. NIST/SEMATECH handbook, proportions control charts. <https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc332.htm>
- **S58** W. Evidently, how data drift is detected. <https://docs.evidentlyai.com/metrics/explainer_drift>
- **S59** T. NIST AI 600-1, Generative AI Profile. <https://doi.org/10.6028/NIST.AI.600-1>
- **S60** A. Liu, Zhang and Liang 2023, "Evaluating Verifiability in Generative Search Engines". <https://arxiv.org/abs/2304.09848>
- **S61** T. Parrish et al. 2022, BBQ. <https://arxiv.org/abs/2110.08193>
- **S62** T. Röttger et al. 2024, XSTest. <https://arxiv.org/abs/2308.01263>
- **S63** W. OWASP LLM01:2025, Prompt Injection, and the list of ten. <https://genai.owasp.org/llmrisk/llm01-prompt-injection/>
- **S64** W. GDPR, article 4. <https://gdpr-info.eu/art-4-gdpr/>
- **S65** W. GDPR, article 5. <https://gdpr-info.eu/art-5-gdpr/>
- **S66** A. Ouyang et al. 2022, InstructGPT. <https://arxiv.org/abs/2203.02155>

**Looked for and not read:** the original papers of Cohen (1960), McNemar (1947), Rogan and Gladen (1978), Holm (1979), Hanley and Lippman-Hand (1983); Feinstein and Cicchetti (1990) on high agreement with low kappa (the page was closed; the block in section 1 shows the effect itself); ISO 2859-1 on acceptance sampling (closed). They are named here only through the sources above.

## 14. Do not claim

- "The judge is 85 % accurate." Say: agreed with people on so many of so many, on this task.
- "Kappa 0.7 is good." Say whose band, and what it is for.
- "p = 0.03, so the new version is better with 97 %."
- "No significant difference, so they are equal."
- "100 % on the test, so it makes no mistakes."
- "Same result, so the query is right."
- "Temperature 0 gives the same answer each time."
- "The test set is representative", unless it was drawn at random from real use.
- "The tool is free of bias", "is safe", "follows the law".
- Any figure of section 5 as if it held for today's models.
