id: recipe
term: recipe
also: recipes
section: compare.one
def: All that makes one version of an AI tool: the prompt, the examples, the model, the settings and the sheet. Change one part, and it is another version. Write it beside each score, with the date and the exact versions of model, questions and rules.
lang: python
example:
  a = {'prompt': 1, 'model': 'x'}
  b = {'prompt': 2, 'model': 'x'}
  print(a == b)  # False
see: disturbing-factor, prompt

id: zero-shot
term: zero-shot
section: compare.one
def: A prompt that says what to do, but shows no example of a good answer. It is short and cheap. If the answers have the wrong form, a few examples often help.
lang: python
example:
  examples = []
  print(len(examples))  # 0
see: few-shot, prompt

id: few-shot
term: few-shot
section: compare.one
def: A prompt with a few examples of a good answer in it. They travel with every question, so they cost time and money each time. An example must not be one of the test questions.
lang: python
example:
  examples = ['Deep? No idea.',
              'Gloves? The gate.']
  print(len(examples))  # 2
see: zero-shot, leak

id: disturbing-factor
term: disturbing factor
also: disturbing factors, confounder, confounding factor
section: compare.one
def: Something that changes along with the thing you compare, such as a new model beside a new prompt. Then nobody can say which of the two made the difference. Books call it a confounder.
lang: python
example:
  a = {'prompt': 1, 'model': 'x'}
  b = {'prompt': 2, 'model': 'y'}
  for part in a:
      print(a[part] != b[part])
see: recipe, mixture

id: paired-comparison
term: paired comparison
also: paired comparisons
section: compare.pairs
def: Both versions get the same questions, and you compare the two marks of each. Only the questions that changed count: how many got better, and how many got worse. Two totals alone do not show that.
lang: python
example:
  old = ['fail', 'pass', 'pass']
  new = ['pass', 'fail', 'pass']
  for a, b in zip(old, new):
      print(a != b)
see: sign-test, bootstrap

id: p-value
term: p-value
also: p-values
section: compare.coin
def: It is not the chance that the new version is no better. It says how often luck alone would give a difference at least as large as yours, if there were none. Many people draw a line at 0.05. That is a custom.
lang: python
example:
  # Five changes, all better.
  print(2 / 2 ** 5)  # 0.0625
see: sign-test, many-comparisons

id: sign-test
term: sign test
also: exact sign test, McNemar test
section: compare.coin
def: It treats each changed question as a coin: better or worse. It works out how often fair coins split at least as unevenly. For pass and fail it is the exact McNemar test. It is careful, so some prefer a milder form, mid-p.
lang: python
example:
  # Six changes, all better.
  print(2 / 2 ** 6)  # 0.03125
see: p-value, paired-comparison

id: bootstrap
term: bootstrap
also: bootstrapping
section: compare.range
def: A way to get a range from the data you have. Draw as many rows as there are, putting each back, and take the average. Do so thousands of times, and keep the middle 95 of 100. It is a range for the true number.
lang: python
example:
  from random import random, seed
  seed(1)
  gain = [1, 0, 0, -1, 1]
  print(gain[int(random() * 5)])
see: paired-comparison, p-value

id: many-comparisons
term: many comparisons
also: multiple comparisons, Bonferroni correction
section: compare.many
def: Whoever tries many versions finds a lucky winner. Divide the limit for the p-value by the number of tries, which is called the Bonferroni correction. Or test the one winner on enough questions that nobody has used. Always say how many you tried.
lang: python
example:
  tries = 20
  print(0.05 / tries)  # 0.0025
see: p-value, locked-set

id: wavering
term: wavering
also: wavers, waver
section: compare.again
def: A tool that wavers gives different answers to the same question. Language models mostly do. So one try is one draw. Ask several times, and say what you count.
lang: python
example:
  tries = 'PPFPP'
  print(tries.count('P') / 5)  # 0.8
see: temperature, pass-every-time

id: temperature
term: temperature
section: compare.again
def: A setting of many language models. A high one lets less likely words through, so the answers differ more. A low one makes the tool waver less. Even the lowest does not promise the same answer each time.
lang: python
example:
  recipe = {'temperature': 0}
  print(recipe['temperature'])
see: wavering, recipe

id: pass-every-time
term: pass every time
also: passes every time
section: compare.again
def: A question counts as good only if each of its tries was good. It is the right number for a tool that works alone all day. Its opposite is right at least once, which always sounds better.
lang: python
example:
  for t in ('PPPPP', 'PPFPP'):
      print('F' not in t)
see: wavering

id: mixture
term: mixture
also: mixtures, Simpson's paradox
section: compare.groups
def: How many questions of each kind a version got. If two versions got different mixtures, their totals do not compare the versions. The total can even say the opposite of every group. That is called Simpson's paradox.
lang: python
example:
  # good, asked: plain, tricky
  print((68 + 7) / (80 + 20))
  print((18 + 32) / (20 + 80))
see: ab-test, disturbing-factor

id: ab-test
term: A/B test
also: A/B tests
section: compare.groups
def: Two versions work at the same time, and chance decides which guest gets which. So both meet nearly the same mixture, also of things that nobody thought of. It needs many guests, and some of them get the worse version.
lang: python
example:
  from random import random, seed
  seed(3)
  heads = random() < 0.5
  print('A' if heads else 'B')
see: mixture, paired-comparison
