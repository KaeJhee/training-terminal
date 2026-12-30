id: inverted-index
term: inverted index
also: inverted indexes
section: words.list
def: A list like the one at the back of a book: for each word, the pieces that hold it. A search opens only the lists of the words in the question. The simplest one says only where a word stands. Most also note how often.
lang: python
example:
  index = {'roof': ['P15', 'P16']}
  print(index['roof'])
see: lexical-search, tf-idf

id: lexical-search
term: lexical search
also: search by words, keyword search
section: words.list
def: A search that looks for the words of the question themselves. It is good at names, codes and exact words. It does not know that a puppy is a dog.
lang: python
example:
  text = 'dogs may no longer come'
  print('puppy' in text)  # False
see: inverted-index, bm25, synonym

id: spacy
term: spaCy
section: words.list
def: A Python package that takes texts apart: into words, sentences, names and forms of words. It does so with more care than one line of `re.findall`. This page does not load it.
lang: python
example:
  import re
  text = "Don't go."
  print(re.findall(r'\w+', text))
  # ['Don', 't', 'go']
see: stemming, lexical-search

id: tf-idf
term: TF-IDF
also: tf-idf, idf, inverse document frequency
section: words.rare
def: A weight for a word in a piece. Take how often it stands there, times how rare it is. The rarity is a logarithm: all pieces divided by those that hold the word. There are many forms of it, so print yours.
lang: python
example:
  from math import log
  N, n, times = 100, 1, 2
  print(round(times * log(N / n), 1))
see: bm25, stop-word

id: stop-word
term: stop word
also: stop words
section: words.rare
def: A very common word, such as `the` or `is`, that some searches leave out. Many keep it, for it weighs close to 0 anyway. Read a ready list first: many also throw away `not`, and that word can turn an answer round.
lang: python
example:
  small = {'the', 'is'}
  text = 'the roof is open'
  print([w for w in text.split()
         if w not in small])
see: tf-idf, lexical-search

id: bm25
term: BM25
also: Okapi BM25
section: words.enough
def: A formula for search by words. A rare word counts more, each repeat counts less than the one before, and a long piece has to work harder. The score has no fixed upper end, so compare scores only within one question.
lang: python
example:
  # A word that stands f times.
  for f in (1, 2, 50):
      n = f * 2.2 / (f + 1.2)
      print(round(n, 2))
see: tf-idf, lexical-search

id: stemming
term: stemming
also: stemmer, stemmers
section: words.blind
def: Cutting endings off, so that `dog` and `dogs` become the same word. In English this helps a search by words a little, and in languages with many endings, such as Finnish, a lot. It makes mistakes, and each language needs rules of its own.
lang: python
example:
  for w in ('dogs', 'bus'):
      print(w.removesuffix('s'))
  # dog
  # bu
see: synonym, lexical-search

id: synonym
term: synonym
also: synonyms
section: words.blind
def: Another word that means nearly the same, such as `permit` and `licence`. A search by words does not see it. A list of such words helps a little, but nobody can foresee them all.
lang: python
example:
  same = {'licence': 'permit'}
  print(same.get('licence'))
see: stemming, lexical-search

id: right-piece
term: right piece
also: right pieces
section: words.hits
def: A piece that holds the answer to a question, marked by somebody who has read the papers. A question can have one, several or none. Without such marks, nobody can measure a search. Cut the papers anew, and the ids no longer fit.
lang: python
example:
  right = {'Q28': ['P13', 'P17']}
  print(len(right['Q28']))  # 2
see: hit-rate, recall-at-k

id: hit-rate
term: hit rate
also: hit, hits, hit at k
section: words.hits
def: The share of the questions that have at least one right piece among the first few found. How many you look at stands beside it: hit at 3. Many tools print this number and call it recall.
lang: python
example:
  found = ['P08', 'P09', 'P07']
  print('P09' in found[:3])  # True
  print('P09' in found[:1])  # False
see: recall-at-k, right-piece

id: recall-at-k
term: recall at k
also: recall
section: words.hits
def: Which share of the right pieces is among the first k found? `k` is the number of places that you look at. For RAG it comes first: what is not found cannot be used. Some tools speak of context recall, and count in another way.
lang: python
example:
  found = {'P13', 'P29', 'P36'}
  right = {'P13', 'P17'}
  both = found & right
  print(len(both) / len(right))
see: precision-at-k, hit-rate

id: precision-at-k
term: precision at k
also: precision
section: words.hits
def: Which share of the first k places holds a right piece? With one right piece and three places it is a third at best. Here an empty place counts, too. Other tools count otherwise, above all those that say "context precision".
lang: python
example:
  found = {'P13', 'P29', 'P36'}
  right = {'P13', 'P17'}
  both = found & right
  print(round(len(both) / 3, 2))
see: recall-at-k, right-piece

id: mrr
term: MRR
also: mean reciprocal rank
section: words.place
def: Take one over the place of the first right piece, or 0 if none is there. MRR is the mean of that over all questions. It says how high the first right piece stands. It does not see a second one.
lang: python
example:
  places = [1, 2, 4]
  total = sum(1 / p for p in places)
  print(round(total / 3, 2))
see: ndcg, hit-rate

id: ndcg
term: nDCG
also: normalised discounted cumulative gain
section: words.place
def: A measure for pieces with grades: do the best stand on top? Each grade is divided by a number that grows with the place, and the sum is divided by the best possible one. The best order gets 1. Two versions are in use.
lang: python
example:
  from math import log2
  # What a place divides by.
  for place in (1, 3, 7):
      print(log2(place + 1))
see: mrr, right-piece
