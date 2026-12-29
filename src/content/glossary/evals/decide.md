id: failure-kind
term: kind of failure
also: kinds of failure, failure kind
section: decide.read
def: A name for bad answers that went wrong in the same way, such as refused or half. Read the answers first, and make the names afterwards. Then count, and look at the largest heap first.
lang: python
example:
  notes = ['half', 'wrong', 'wrong']
  print(notes.count('wrong'))  # 2
see: symptom-cause, severity

id: symptom-cause
term: symptom and cause
also: symptom, symptoms
section: decide.cause
def: The symptom is what you see, such as a wrong price. The cause is why it happens. One symptom can have many causes. First read the sheet, the prompt and the check. If nothing is wrong there, try your guesses.
lang: python
example:
  seen = 'refuses the cafe'
  guess = 'the prompt is strict'
  print(seen, '-', guess)
see: experiment, failure-kind

id: experiment
term: experiment
also: experiments
section: decide.cause
def: One thing is changed, everything else stays, and the same questions are asked again. Do it once with no change at all, too. Then you see how much the answers turn round by themselves.
lang: python
example:
  before, after = 'FFP', 'PFP'
  print(before.count('P'))  # 1
  print(after.count('P'))   # 2
see: symptom-cause, disturbing-factor

id: severity
term: severity
section: decide.harm
def: How much harm a mistake does. A rude answer annoys, and a wrong word about nuts can kill. People who know the matter decide it, and before the test. A total of good answers does not show it.
lang: python
example:
  harm = {'rude': 1, 'nuts': 9}
  print(max(harm, key=harm.get))
see: release-gate, failure-kind

id: release-gate
term: release gate
also: release gates
section: decide.harm
def: A rule that a version must pass before it goes out. It is written down before the test. For dangerous mistakes the rule is: not one. A good total does not open such a gate.
lang: python
example:
  dangerous = ['Q08']
  print('go' if not dangerous
        else 'not yet')  # not yet
see: severity, pass-mark

id: pass-mark
term: pass mark
also: pass marks
section: decide.mark
def: How good a version must be, written down before anybody sees its result. It comes from what a mistake costs, and what happens without the tool. Say whether the share itself must reach it, or its low end.
lang: python
example:
  mark, low_end = 0.8, 0.799
  print(low_end >= mark)  # False
see: release-gate, verdict

id: regression-set
term: regression set
also: regression sets, regression test, regression tests
section: decide.again
def: Questions that an older version could answer, and mistakes that were mended. They are asked again after each change. The set finds what broke in these questions, and says nothing about others.
lang: python
example:
  old, new = {'Q01', 'Q05'}, {'Q01'}
  print(old - new)  # {'Q05'}
see: continuous-integration

id: continuous-integration
term: continuous integration
also: CI
section: decide.again
def: Everybody puts their changes together often, and the tests run by themselves each time. Here a change is one of the prompt, the model or the sheet. What fails is mended first. Many people say CI.
lang: python
example:
  passed, total = 53, 54
  if passed < total:
      print('mend it first')
see: regression-set, release-gate

id: read-only
term: read-only
section: decide.safe
def: Somebody may look at the data and change nothing. A prompt that forbids changes is only a request. Take the right to write away. And let the tool work on a copy, from where it cannot reach the real file.
lang: python
example:
  import sqlite3
  db = sqlite3.connect(':memory:')
  db.execute('PRAGMA query_only=1')
see: prompt-injection

id: personal-data
term: personal data
section: decide.safe
def: What is said about a person who is known or can be found, also by several facts together. Name, address and illness belong to it. Take only what the test needs, hide the rest, and delete it in time. A pattern never finds it all.
lang: python
example:
  line = 'Ann, two tickets'
  print(line.replace('Ann',
                     '[name]'))
see: read-only

id: monitoring
term: monitoring
section: decide.watch
def: Watching a tool after its release. In each week some answers are drawn by lot and marked, and the share of bad ones is compared with the usual one. Complaints show what to read, not how often it happens.
lang: python
example:
  bad, marked = 12, 100
  print(bad / marked)  # 0.12
see: control-line, drift

id: control-line
term: control line
also: control lines, control limit, control chart
section: decide.watch
def: The share above which the alarm rings. It lies three steps above the usual share, and luck rarely reaches it. A step is what luck does to such a sample. With few weeks the usual share is a guess.
lang: python
example:
  usual, step = 0.105, 0.0307
  print(round(usual
              + 3 * step, 3))
see: monitoring, drift

id: drift
term: drift
section: decide.moved
def: Something moves away from what you tested: the questions, the right answers, the model, the sheet or the marks. Look at each kind of question by itself, and ask the old test questions again.
lang: sql
example:
  SELECT kind, asked, bad
  FROM weeks
  WHERE week = 8;
see: monitoring, mixture

id: verdict
term: verdict
also: verdicts
section: decide.workshop
def: What the tester hands to the person who decides. It says what was tested, the result with its range, the worst mistake, what was not tested, and yes, no or not yet.
lang: python
example:
  low_end, mark = 0.6, 0.7
  print('go' if low_end >= mark
        else 'not yet')  # not yet
see: pass-mark, release-gate
