id: index
term: index
also: list of words, all words
section: why.shut
def: The list of all words of this course. Each one names the page that explains it. Words about tests and marks, such as rubric and judge, are in the course on testing: type `glossary evals rubric`.
lang: python
example:
  words = ['rag', 'prompt']
  print(sorted(words)[0])  # prompt
see: rag, inverted-index

id: rag
term: RAG
also: retrieval-augmented generation
section: why.shut
def: Search first, then write. Before a model answers, a search fetches pieces of your papers, and they go to the model with the question. A new price then needs a new paper, not a new model. Wrong answers get rarer, and do not end.
lang: python
example:
  piece = 'An adult pays 9.'
  ask = 'What does an adult pay?'
  print(piece, ask)
see: retrieval, generation, prompt

id: language-model
term: language model
also: language models, LLM
section: why.shut
def: A program that writes by putting one likely word behind the other. It learned from very many texts what is likely. Likely is not the same as true, and your own papers were probably not among those texts.
lang: python
example:
  likely = {'12': 5, '9': 1}
  top = max(likely, key=likely.get)
  print(top)  # 12
see: made-up-answer, prompt

id: made-up-answer
term: made-up answer
also: made-up answers, hallucination, hallucinations
section: why.shut
def: An answer that no paper backs, and that often sounds sure. Many people call it a hallucination. RAG makes it rarer and does not end it. How to test for it: type `glossary evals made-up-answer`.
lang: python
example:
  paper = 'The gardens have a pond.'
  said = 'The pool opens at noon.'
  print('pool' in paper)  # False
see: language-model, rag

id: prompt
term: prompt
also: prompts
section: why.open
def: The text that a model is given. In RAG it holds a rule, the pieces that were fetched, and the question. More about prompts as something to test: type `glossary evals prompt`.
lang: python
example:
  rule = 'Use only this paper:'
  piece = 'Dogs stay outside.'
  print(rule, piece, 'Dogs?')
see: retrieval, generation

id: retrieval
term: retrieval
section: why.open
def: The first half of RAG: a search fetches the pieces that seem to fit the question. You can test it before any answer is written. A search that ranks all pieces always brings something, unless you set a limit. By words, it may find nothing.
lang: python
example:
  papers = ['Open at 9.', 'Eat here.']
  fetched = [p for p in papers
             if 'Eat' in p]
  print(fetched)  # ['Eat here.']
see: rag, generation

id: generation
term: generation
section: why.open
def: The second half of RAG: a language model writes the answer from the prompt. It can still leave something out, or add something that no piece says. In this course no model runs, and the answers are saved.
lang: python
example:
  piece = 'Eat on the meadow.'
  said = 'On the meadow, with a fire.'
  print('fire' in piece)  # False
see: rag, retrieval, prompt

id: aggregation
term: aggregation
also: aggregations
section: why.cure
def: Making one number or one short result out of many things: how many, how much, the average. It has to look at everything, so a few fetched pieces are not enough. To count, take a loop, or SQL if the facts stand in a table.
lang: python
example:
  names_pond = [1, 0, 1, 1]
  print(sum(names_pond))  # 3
see: retrieval

id: token
term: token
also: tokens, tokenisation, tokenization
section: why.which
def: A short word, a sign, or a bit of a long word. A model reads and writes tokens, and many makers charge by them. In English, three words are about four tokens, and with some newer models five. Each model cuts in its own way.
lang: python
example:
  words = 'The gates close at six'
  n = len(words.split())
  print(round(n * 4 / 3))  # 7
see: context-window

id: context-window
term: context window
also: context windows
section: why.which
def: How many tokens a model can take in at once. At the end of 2026, new large models take about a million, smaller ones often 128,000 to 256,000. With many, the answer must fit in, too. A text that fits is not always read well.
lang: python
example:
  window = 8000
  prompt, answer = 7500, 900
  room = window - prompt
  print(answer <= room)  # False
see: token, long-context

id: long-context
term: long context
section: why.which
def: Putting whole papers into the prompt, without a search. That is good for few papers and for questions about the whole. You pay for every token with each question, and somebody must still see to it who may read what.
lang: python
example:
  all_papers = 1236
  window = 8000
  print(all_papers < window)  # True
see: context-window, rag

id: fine-tuning
term: fine-tuning
also: fine-tune, fine-tuned
section: why.which
def: Training a finished model further, on examples of your own. It can teach a tone or a form, if examples in the prompt are not enough. For facts it is usually poor: no source, and an old fact may stay.
lang: python
example:
  example = ('Open on Monday?',
             'Yes, dear guest!')
  print(example[1])
see: language-model, rag
