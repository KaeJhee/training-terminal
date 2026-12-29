id: index
term: index
also: list of words, all words
section: good.sure
def: The list of all words of this course. Each one names the page that explains it. Words about data, such as kappa and precision, are in the first course: type `glossary data kappa`.
lang: python
example:
  words = ['rubric', 'prompt']
  print(sorted(words)[0])  # prompt
see: prompt, rubric

id: language-model
term: language model
also: language models, LLM
section: good.sure
def: A program that writes by putting one likely word behind the other. It learned from a very large amount of text what is likely. Likely is not the same as true, so its answers have to be tested.
lang: python
example:
  likely = {'noon': 5, 'dawn': 1}
  print(max(likely,
            key=likely.get))  # noon
see: prompt, made-up-answer

id: prompt
term: prompt
also: prompts
section: good.sure
def: The text that an AI tool is given: what to do, what to go by, and the question. Another prompt can give other answers, so a changed prompt is a new version of the tool.
lang: python
example:
  sheet = 'Closed on Mondays.'
  ask = 'Open on Monday?'
  print(sheet, ask)
see: language-model

id: made-up-answer
term: made-up answer
also: made-up answers, hallucination, hallucinations
section: good.sure
def: An answer that says something nobody told the tool. It often sounds as sure as a true one. Many people call it a hallucination. You find it by laying the answer beside what the tool had to go by.
lang: python
example:
  sheet = 'An adult pays 12.'
  said = 'Students pay 8.'
  print('Students' in sheet)  # False
see: language-model, criterion

id: criterion
term: criterion
also: criteria
section: good.criteria
def: One rule that an answer keeps or breaks, such as: all that it says stands in the sheet. One question at a time shows which part of "good" is broken.
lang: python
example:
  marks = {'true': 'fail',
           'polite': 'pass'}
  print(marks['true'])  # fail
see: rubric, exact-criterion

id: rubric
term: rubric
also: rubrics
section: good.criteria
def: The list of the rules by which answers are judged. Beside each rule stand an example that passes and one that fails. It sees only what it asks for.
lang: python
example:
  rubric = ['true', 'whole',
            'polite']
  print(len(rubric), 'rules')
see: criterion, rubric-version

id: exact-criterion
term: exact criterion
also: exact criteria
section: good.rules
def: A rule that needs no taste. You can point at what it asks for: a time, a price, or yes or no. It can still be too strict, and it does not say whether the time is the right one.
lang: python
example:
  answer = 'At 18:00.'
  print(':' in answer)  # True
see: criterion

id: pass-fail
term: pass or fail
section: good.passfail
def: A mark with two values, given for one rule at a time, with a few words why. There is no middle to hide in. It does not say how bad a fail is.
lang: python
example:
  marks = ['pass', 'fail', 'pass']
  print(marks.count('fail'))  # 1
see: rating-scale, criterion

id: rating-scale
term: rating scale
also: rating scales
section: good.passfail
def: Marks in steps, such as 1 to 5. It keeps shades, and it fits things that differ by degrees. But people rarely mean the same by a 3, and an average of such marks can hide a disaster.
lang: python
example:
  marks = [5, 5, 5, 1]
  print(sum(marks) / 4)  # 4.0
  print(min(marks))      # 1
see: pass-fail

id: rater
term: rater
also: raters
section: good.agree
def: A person who judges answers by a rule. Two raters work alone, and compare their marks at the end. How often they agree beyond luck shows how clear the rule is, not who is right.
lang: python
example:
  yusra = ['pass', 'fail']
  edmund = ['pass', 'pass']
  print(yusra == edmund)  # False
see: rubric, rubric-version

id: feedback-from-people
term: feedback from people
also: human feedback, RLHF
section: good.agree
def: Marks from people, or their choice of the better of two answers. It can test a tool. It can also train a model: a second model learns what people prefer, and the first is trained to please it. That is called RLHF.
lang: python
example:
  better = ['A', 'B', 'A']
  print(better.count('A'))  # 2
see: rater, language-model

id: rubric-version
term: version of the rubric
also: versions of the rubric, rubric version, rubric versions
section: good.mend
def: A number for the wording of the rules. If a rule changes, all answers are judged again, and the number stands beside each mark. Marks of two versions are never mixed.
lang: python
example:
  mark = ('Q05', 'pass', 2)
  print('rule', mark[2])  # rule 2
see: rubric, rater
