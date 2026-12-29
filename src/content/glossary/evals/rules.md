id: code-check
term: check in code
also: code-based check, rule-based check, deterministic check, assertion
section: rules.see
def: A test of an answer that a few lines of code can do. Is this word there, is this number right? It costs nothing and says the same each time. It sees signs, and no meaning.
lang: python
example:
  answer = 'We open at 10:00.'
  print('10:00' in answer)  # True
see: normalising, loose-strict

id: normalising
term: normalising
also: normalizing, normalisation, normalization, clean both sides
section: rules.see
def: To take away differences that do not matter before you compare, such as capitals and double spaces. Do it on both sides, with one function. Clean too much, and different things look the same.
lang: python
example:
  a, b = 'No Lift', 'no  lift'
  a = ' '.join(a.lower().split())
  b = ' '.join(b.lower().split())
  print(a == b)  # True
see: code-check

id: json
term: JSON
also: JavaScript Object Notation
section: rules.shape
def: A way to write records as text, which nearly every program can read. Names stand in double quote marks. A whole text is JSON, or it is not: one friendly word in front breaks it. Python reads it with `json.loads`.
lang: python
example:
  import json
  got = json.loads('{"people": 26}')
  print(got['people'])  # 26
see: structured-output

id: structured-output
term: structured output
also: structured outputs
section: rules.shape
def: An answer of an AI in a fixed form, so that a program can read it. A schema says what the form is. JSON mode promises good JSON, but not the right names. The content may still be wrong.
lang: python
example:
  import json
  got = json.loads('{"people": 26}')
  print(type(got) is dict)  # True
see: json

id: refusal
term: refusal
also: abstention
section: rules.refuse
def: An answer that says "I do not know", or "I may not". It is right if the tool cannot know. If it could, the tool is too careful, which is called over-refusal. Count both.
lang: python
example:
  said = 'I do not know.'
  print('not know' in said)  # True
see: code-check, made-up-answer

id: word-overlap
term: word overlap
also: overlap, shared words, token overlap
section: rules.words
def: A score that counts how many words two texts share. It finds answers worth reading. It cannot say whether an answer is right: one more "not" costs little or nothing.
lang: python
example:
  from collections import Counter
  a = Counter('it is open'.split())
  b = Counter('is it shut'.split())
  print(sum((a & b).values()))  # 2
see: bleu, rouge

id: bleu
term: BLEU
also: BLEU score
section: rules.words
def: A score from 0 to 1, made for translations. It asks how many words, and groups of words, of an answer stand in a model answer, each only as often as it stands there. Very short answers lose points. It is meant for many texts.
lang: python
example:
  from collections import Counter
  a = Counter(['it', 'shut'])
  b = Counter(['it', 'is', 'open'])
  print((a & b).total() / 2)  # 0.5
see: word-overlap, rouge

id: rouge
term: ROUGE
also: ROUGE score
section: rules.words
def: A score from 0 to 1, made for summaries. In its first form it asks how much of a model answer comes back. Some kinds also count what is extra. It compares words, pairs, or the longest list of words in order, gaps allowed.
lang: python
example:
  from collections import Counter
  a = Counter(['it', 'is', 'shut'])
  b = Counter(['it', 'open'])
  print((a & b).total() / 2)  # 0.5
see: word-overlap, bleu

id: perplexity
term: perplexity
section: rules.words
def: A number that says how surprised a language model is by a text. Low means that the text is what the model expects. It says nothing about whether the text is true.
lang: python
example:
  # each word had a chance of 1 in 4
  chance = 0.25
  print(1 / chance)  # 4.0
see: language-model

id: embedding
term: embedding
also: embeddings, embedding vector
section: rules.words
def: A row of numbers that a model makes from a text. Texts with a like meaning get numbers that lie close together. Close is not the same: "open" and "closed" often lie close, too.
lang: python
example:
  # invented numbers
  opened, closed = [7, 2], [7, 3]
  print(opened == closed)  # False
see: word-overlap, language-model

id: result-match
term: comparison of results
also: execution match, compare results
section: rules.result
def: To test a query, run it and the key, and compare the rows that come back, not the words. Equal rows prove nothing about other rows. The share of queries that pass is often called execution accuracy.
lang: python
example:
  from collections import Counter
  a = Counter([('Ann',), (None,)])
  b = Counter([(None,), ('Ann',)])
  print(a == b)  # True
see: bag, trap-row

id: bag
term: bag
also: multiset
section: rules.result
def: A heap of things in which the number of each counts, but not the order. A set forgets doubles, and a list keeps the order. In Python, a `Counter` is a bag.
lang: python
example:
  from collections import Counter
  a = Counter(['Ann', 'Bo'])
  b = Counter(['Bo', 'Ann', 'Ann'])
  print(a == b)  # False
see: result-match

id: trap-row
term: trap row
section: rules.rows
def: A row of test data for one kind of mistake. On it, a wrong query gives another result than the right one. A value exactly on the limit is one, a `NULL` is another.
lang: python
example:
  guests = [18, 20, 25]
  a = [g for g in guests if g > 20]
  b = [g for g in guests if g >= 20]
  print(a == b)  # False
see: lucky-answer, result-match

id: lucky-answer
term: lucky answer
also: right by luck
section: rules.rows
def: A wrong query or program that gives the right result on your data, because no row shows its mistake. More rows of the right kind find it out.
lang: python
example:
  guests = [18, 25]
  a = [g for g in guests if g > 20]
  b = [g for g in guests if g >= 20]
  print(a == b)  # True
see: trap-row

id: loose-strict
term: too loose, too strict
also: false pass, false fail
section: rules.test
def: The two ways in which a check can be wrong. A loose check lets a bad answer through. A strict check refuses a good one. The totals can hide both, so compare answer by answer.
lang: python
example:
  # half past four was right
  said = 'at half past four'
  print('16:30' in said)  # False
see: code-check, rater
