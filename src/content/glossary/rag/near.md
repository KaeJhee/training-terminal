id: embedding
term: embedding
also: embeddings, embedding vector
section: near.place
def: The row of numbers that an embedding model gives to a text: its place on a map of meanings. Texts that belong together get places close to each other. Close does not mean that they agree. In the course on testing: type `glossary evals embedding`.
lang: python
example:
  # invented numbers
  puppy, dog = [7, 2], [7, 3]
  print(puppy == dog)  # False
see: embedding-model, vector, cosine

id: embedding-model
term: embedding model
also: embedding models
section: near.place
def: A program that turns a text into a row of numbers. Its training moved texts that belong together closer, and others apart. Never compare rows of two models, unless their maker says that they share one map.
lang: python
example:
  row_a = ('model 1', [7, 2])
  row_b = ('model 2', [7, 2])
  print(row_a[0] == row_b[0])
see: embedding, vector

id: vector
term: vector
also: vectors
section: near.place
def: A row of numbers with a fixed length and a fixed order. Read it as a place on a map, or as an arrow that points there. An embedding is a vector, but a vector can also hold a mere count of letters.
lang: python
example:
  v = [3, 1]
  print(len(v))  # 2
see: embedding, hashing

id: cosine
term: cosine
also: cosines, cosine similarity
section: near.cosine
def: A number from -1 to 1 that says how much two vectors point the same way. How long they are does not matter. It is the dot product, divided by both lengths. It is no grade: compare it only within one model.
lang: python
example:
  dot, long = 24, 5 * 5
  print(dot / long)  # 0.96
see: dot-product, vector

id: dot-product
term: dot product
also: dot products
section: near.cosine
def: Multiply two rows of numbers in pairs, and add the results. It grows with the length of the rows. If both rows are 1 long, it is the same as the cosine.
lang: python
example:
  from math import sumprod
  print(sumprod([3, 1], [1, 3]))
see: cosine, vector

id: dense-retrieval
term: dense retrieval
also: search by meaning, semantic search
section: near.search
def: A search by meaning. The question and all pieces get a vector from the same model, and the nearest pieces come first, mostly by their cosine. It finds other words for the same thing, but often misses codes.
lang: python
example:
  score = {'P03': .63, 'P37': .45}
  print(max(score, key=score.get))
see: cosine, lexical-search, similar-not-true

id: numpy
term: NumPy
section: near.search
def: A Python package for rows and tables of numbers. It works out a million cosines in one go, where a loop takes them one after the other. This course does without it, so that you see each step.
lang: python
example:
  # NumPy does this for all rows
  a, b = [3, 1], [1, 3]
  print([x*y for x, y in zip(a, b)])
see: cosine, vector

id: similar-not-true
term: similar, not true
section: near.wrong
def: Two texts can lie close together and say opposite things. A high cosine shows at best that both speak of the same thing. It cannot tell true from false, allowed from forbidden, or a new rule from an old one.
lang: python
example:
  a = 'Dogs are allowed.'
  b = 'Dogs are not allowed.'
  print(a == b)  # False
see: cosine, dense-retrieval

id: vector-index
term: vector index
also: vector indexes
section: near.index
def: A shelf for vectors, built beforehand, so that a search need not compare with every row. IVF and HNSW are two kinds. A small store does not need one. If your store filters only after the index, too few rows can come back.
lang: python
example:
  shelf = {'P01': ['P02', 'P03']}
  print(shelf['P01'])
see: ivf, hnsw, ann

id: ann
term: ANN
also: approximate nearest neighbour, approximate search
section: near.index
def: Short for approximate nearest neighbour. Such a search looks at only a part of the rows. It is faster, and now and then it misses the nearest one. How often is measured against the exact search, not against the right piece.
lang: python
example:
  same, asked = 27, 40
  print(same / asked)  # 0.675
see: vector-index, ivf, hnsw

id: ivf
term: IVF
also: inverted file index
section: near.index
def: An index that sorts the vectors into groups. Each group has a guide, a row that stands for it. A search opens only the groups whose guides are nearest. More open groups mean more work and fewer misses.
lang: python
example:
  groups = {'P01': 9, 'P08': 10}
  print(sum(groups.values()))
see: vector-index, ann, hnsw

id: hnsw
term: HNSW
also: hierarchical navigable small world
section: near.index
def: An index that links each vector to some of its neighbours. A search jumps along the links and keeps a short list of the best rows. It stops when nothing left is nearer than the last of them. It needs more memory than IVF.
lang: python
example:
  links = {'P01': ['P03', 'P02']}
  print(links['P01'][0])  # P03
see: vector-index, ann, ivf

id: vector-database
term: vector database
also: vector databases, vector store
section: near.index
def: A store that keeps vectors together with their texts, an index, filters and updates. Many ordinary databases can hold vectors, too. For a few thousand pieces, a file and a loop will often do.
lang: python
example:
  row = {'id': 'P03', 'v': [7, 2]}
  print(row['id'])  # P03
see: vector-index, metadata

id: framework
term: framework
also: frameworks, LangChain, LlamaIndex
section: near.index
def: A package that joins the parts of a program for you. LlamaIndex does it for a RAG: reading papers, cutting, searching, asking a model. LangChain has such parts, too, and helps above all with [[agent|agents]]. You still have to know what each part does.
lang: python
example:
  parts = ['cut', 'search', 'ask']
  print(' > '.join(parts))
see: rag, vector-database

id: hashing
term: hashing
also: hashing trick, feature hashing
section: near.own
def: Here: a checksum decides which box of a vector counts a bit of text. No list of all bits is needed. Two bits can land in the same box by chance. The vector shows shared letters, and no meaning.
lang: python
example:
  from zlib import crc32
  box = crc32(b'tri') % 512
  print(0 <= box < 512)  # True
see: vector, embedding

id: kind-of-question
term: kind of question
also: kinds of question, kinds of questions
section: near.kinds
def: A drawer for questions that are hard for the same reason. Such reasons are a code, other words, or an old rule beside a new one. Count hits for each kind. A total can be a tie, although each search wins somewhere.
lang: python
example:
  hits = {'code': 8, 'meaning': 3}
  print(sum(hits.values()))  # 11
see: dense-retrieval, lexical-search
