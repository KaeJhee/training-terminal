id: test-case
term: test case
also: test cases
section: cases.case
lang: python
def: One question for the tool, with what a good answer must hold. It also says what it stands on, where it came from and what kind it is, so that another person can judge the answer.
example:
  case = {'must': '18:15'}
  answer = 'Yes, stay until 18:30.'
  print(case['must'] in answer)
see: test-set, expected-answer

id: test-set
term: test set
also: test sets
section: cases.case
lang: python
def: All the test cases that you ask a tool. It says what you test, and not how often guests ask it. In many books the word means only the part that is kept for the end: here that is the [[locked-set]].
example:
  cases = ['Q01', 'Q02', 'Q03']
  print(len(cases), 'cases')
see: test-case, coverage, locked-set

id: expected-answer
term: expected answer
also: expected answers, key
section: cases.case
lang: python
def: What a good answer must hold, written down before the tool is asked. It can be a whole text, or only the time or the price that must not be missing. It can be wrong as well, so read it.
example:
  must = '16:30'
  answer = 'It is at 16:30.'
  print(must in answer)  # True
see: test-case

id: coverage
term: coverage
section: cases.grid
lang: python
def: How much of what may be asked has at least one test case. A grid of topics and kinds shows the holes. It cannot show the squares that nobody thought of.
example:
  grid = [5, 3, 0, 3, 2, 0]
  filled = sum(n > 0 for n in grid)
  print(filled, 'of', len(grid))
see: edge-case, test-set

id: edge-case
term: edge case
also: edge cases
section: cases.grid
lang: python
def: A question right at the border of a rule, such as the birthday that changes a price. It is rare in real use, but tools often go wrong there.
example:
  for age in (15, 16):
      child = 5 <= age <= 15
      print(age, child)
see: coverage

id: twin-test
term: twin test
also: twin tests, invariance test
section: cases.twins
lang: python
def: Two questions that differ in one thing, with a promise: the answer must stay, or it must change. You need not know the right answer. If both answers are wrong in the same way, the test sees nothing.
example:
  tom = 'Yes. Write to Mrs Flagg.'
  fatima = 'Are you sure?'
  print(tom == fatima)
see: bias, test-case

id: bias
term: bias
section: cases.twins
lang: python
def: A tool treats people or things differently for something that must not matter, such as a name. One pair of answers is a reason to look. It takes many pairs, asked many times, to show it.
example:
  yes = {'Tom': 9, 'Fatima': 4}
  for name, n in yes.items():
      print(name, n, 'of 10')
see: twin-test

id: leak
term: leak
also: leaks, data leakage, contamination
section: cases.leak
lang: python
def: The tool has already seen something of the test, such as a question with its answer in the prompt. Then the score is too good, and says little about new questions.
example:
  shown = {'may i bring my dog'}
  asked = 'may i bring my dog'
  print(asked in shown)  # True
see: benchmark, overfitting, locked-set

id: benchmark
term: benchmark
also: benchmarks
section: cases.leak
lang: python
def: A shared test on which many tools are compared. Often its questions are public, so a model may have learned from them. None of them is about your own work.
example:
  public, ours = 0.9, 0.7
  print('public:', public)
  print('our questions:', ours)
see: leak, test-set

id: overfitting
term: overfitting
also: overfitted, overfit
section: cases.leak
lang: python
def: Something fits the questions it was made with, and fails on new ones. It happens to a model that is trained too long, and to a prompt that was mended on the same questions again and again.
example:
  learned = {'2 + 2': 4}
  print(learned.get('2 + 2'))
  print(learned.get('2 + 3'))
see: leak, development-set

id: development-set
term: development set
also: development sets, dev set
section: cases.locked
lang: python
def: The questions on which you try things out. You may look at every mistake and mend the prompt by it, so the score on them ends up too good. Do not report it as the result.
example:
  tries = [0.68, 0.74, 0.82]
  print('best try:', max(tries))
see: locked-set, validation-set

id: locked-set
term: locked set
also: locked sets, held-out set
section: cases.locked
lang: python
def: The questions that stay in the drawer until the end, and are used once. If you choose anything by them, they are a development set from then on. Many books call only this part the test set.
example:
  asked = {'fact 1', 'fact 2'}
  drawer = {'fact 3', 'fact 4'}
  print(asked & drawer == set())
see: development-set, leak

id: validation-set
term: validation set
also: validation sets
section: cases.locked
lang: python
def: The part of the data that serves to choose between models while they are trained. The model does not learn from it. The final number still has to come from a third part, which nobody has chosen by.
example:
  score = {'small': 0.7, 'big': 0.8}
  best = max(score, key=score.get)
  print(best)  # big
see: cross-validation, development-set

id: cross-validation
term: cross-validation
section: cases.locked
lang: python
def: Cut the data into parts, often five, and hold out each part once while the model learns from the others. Then average the five scores. It replaces the validation set if there are few data. For the end, keep another part.
example:
  scores = [0.7, 0.8, 0.6, 0.7, 0.7]
  mean = sum(scores) / len(scores)
  print(round(mean, 2))  # 0.7
see: validation-set

id: rule-of-three
term: rule of three
section: cases.size
lang: python
def: If n cases show no mistake, the true share of mistakes may still be about 3 divided by n. That is the upper end of a 95 percent range: more is possible, but unlikely. It fits from 30 cases on, if they were drawn fairly.
example:
  for n in (30, 100, 300):
      print(n, round(3 / n, 2))
see: test-set
