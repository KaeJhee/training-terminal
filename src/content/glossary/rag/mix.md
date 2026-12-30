id: hybrid-search
term: hybrid search
also: hybrid searches
section: mix.two
def: A search that uses words and meaning together. The two miss different questions, so a mix often finds more. Often is not always: count the hits on your own questions before you keep it.
lang: python
example:
  words = {'P48', 'P47'}
  near = {'P23', 'P47'}
  print(words & near)  # {'P47'}
see: rank-fusion, lexical-search, dense-retrieval

id: rank-fusion
term: rank fusion
also: reciprocal rank fusion, RRF
section: mix.two
def: A way to make one list out of several. It looks at places, not at scores. A piece gets 1 / (60 + place) from each list that holds it, and the largest sum wins. The 60 is a habit, not a law.
lang: python
example:
  # first in one, second in two
  print(1 / 61, 1 / 62 + 1 / 62)
see: hybrid-search

id: baseline
term: baseline
section: mix.pays
def: The simple thing that every change must beat. For a search it is often the plainest one you have, asked the same questions. Without a baseline, a number such as 22 of 36 says little.
lang: python
example:
  baseline, new = 20, 22
  print(new - baseline)  # 2
see: hit-rate, sign-test

id: metadata-filter
term: metadata filter
also: metadata filters
section: mix.today
def: It leaves out pieces by what stands beside them, such as the date or the readers. Filter before you take the best three. Afterwards, fewer than three may be left. It is only as good as the dates that somebody wrote down.
lang: python
example:
  today = '2026-04-12'
  until = '2026-03-01'
  print(today < until)  # False
see: metadata, access-rights

id: reranker
term: reranker
also: re-ranker, second ranking, reranking
section: mix.again
def: It takes a short list that a fast search has found, and puts it into a better order. It can be a model or a plain rule. It cannot bring in a piece that the first search has missed.
lang: python
example:
  found = ['P22', 'P47', 'P23']
  found.sort(key=lambda i:
             i != 'P47')
  print(found[0])  # P47
see: cross-encoder, bi-encoder

id: bi-encoder
term: bi-encoder
also: bi-encoders
section: mix.again
def: A model that gives the question and the piece their numbers apart from each other. The pieces can have theirs long before anybody asks, so the search is fast. But the numbers of a piece cannot know the question.
lang: python
example:
  piece = [3, 1]  # made before
  ask = [2, 1]    # made now
  print(3 * 2 + 1 * 1)  # 7
see: cross-encoder, embedding-model

id: cross-encoder
term: cross-encoder
also: cross-encoders
section: mix.again
def: A model that reads the question and one piece together, and says how well they fit. That is mostly better than comparing vectors, and much slower. So it looks only at a short list, say the first 50 pieces.
lang: python
example:
  pieces, found = 100000, 50
  print(pieces // found)  # 2000
see: bi-encoder, reranker

id: sign-test
term: sign test
section: mix.luck
def: It treats each question that changed as a coin: better or worse. It says how often fair coins split at least as unevenly. It takes for granted that no question hangs on another. The course on testing builds it: type `glossary evals sign-test`.
lang: python
example:
  # Eight changes, all better.
  print(2 / 2 ** 8)  # 0.0078125
see: baseline

id: query-rewriting
term: query rewriting
also: rewriting the question
section: mix.ask
def: The question is put into better words before the search. "And is it free?" becomes "Is the tour free?" Often a language model does it, which costs one more call. Keep the first question too, for the new one can be wrong.
lang: python
example:
  ask = 'And is it free?'
  print(ask.replace('it',
                    'the tour'))
see: hyde, synonym

id: hyde
term: HyDE
section: mix.ask
def: A model writes an imaginary answer to the question, and the search looks for pieces that are near this answer. The answer may be wrong, for no guest reads it. The name is short for hypothetical document embeddings. It costs one more call.
lang: python
example:
  made_up = 'The tour is free.'
  asked = 'And is it free?'
  look_for = made_up
  print(look_for)
see: query-rewriting, embedding
