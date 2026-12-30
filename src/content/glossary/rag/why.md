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
def: The first half of RAG: a search fetches the pieces that seem to fit the question. You can test it without a model: it fetched the piece you wanted, or it did not. It always brings something, unless you set a limit.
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
def: Making one number or one short result out of many things: how many, how much, the average. It has to look at everything, so a few fetched pieces are not enough. A loop or a query in SQL does it.
lang: python
example:
  names_pond = [1, 0, 1, 1]
  print(sum(names_pond))  # 3
see: retrieval

id: token
term: token
also: tokens, tokenisation, tokenization
section: why.which
def: A short word, a sign, or a bit of a long word. A model reads and writes tokens, and many makers charge by them. In English, three words are about four tokens. Each model cuts in its own way.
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
def: How many tokens a model can take in at once. The prompt and the answer share this room. A text that fits is not always read well: more text can also mean more to confuse the model.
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
def: Training a finished model further, on examples of your own. It suits a tone or a fixed form. For facts it is usually a poor way: the model names no source, and nobody can be sure that an old fact is gone.
lang: python
example:
  example = ('Open on Monday?',
             'Yes, dear guest!')
  print(example[1])
see: language-model, rag
