id: ingestion
term: ingestion
also: ingest, ingesting
section: cut.out
lang: python
def: All that happens to a paper before anybody can search it. Get the text out, mend it, cut it, make the index for the search, and store the pieces with their source. What goes wrong here, no later step can mend.
example:
  steps = ['get out', 'mend',
           'cut', 'store']
  print(' > '.join(steps))
see: etl, chunk, metadata

id: etl
term: ETL
also: extract transform load
section: cut.out
lang: python
def: Extract, transform, load: take data out of its source, put it in order, and put it in its place. The words come from work with tables. For papers it is the same work with other trouble.
example:
  raw = ' 9 crowns '
  price = int(raw.split()[0])
  store = [price]
  print(store)  # [9]
see: ingestion, data-quality

id: html-tag
term: tag
also: tags, HTML tag
section: cut.out
lang: python
def: A mark in angle brackets that tells the browser what a piece of a page is, such as a heading. Most tags have a start and an end. Visitors do not see tags, and a search should not see them either.
example:
  page = '<h2>Gates</h2>'
  print('<h2>' in page)  # True
see: ingestion

id: ocr
term: OCR
also: optical character recognition
section: cut.clean
lang: python
def: A program looks at a picture of a page and recognises the letters. Photographed and scanned papers need it, unless a scanner has done it already and put the text behind the picture. It makes mistakes, so read some of its text beside the picture.
example:
  paper = '10 crowns'
  read = '1O crowns'
  print(paper == read)  # False
see: data-quality, normalising

id: normalising
term: normalising
also: normalise, normalised, normalisation
section: cut.clean
lang: python
def: Writing the same thing in the same way everywhere, so that a program finds it. It can also throw away a real difference, so keep the original file.
example:
  import unicodedata as u
  one = '\ufb03'  # a joined ffi
  print(u.normalize('NFKC', one))
see: data-quality, ocr

id: data-quality
term: data quality
section: cut.clean
lang: python
def: How well the data fits what you want to do with it. For papers: is the text whole, in the right order, up to date, and there only once? A search cannot be better than the text that it searches.
example:
  text = 'too little wa- ter'
  print('water' in text)  # False
see: normalising, metadata

id: chunk
term: chunk
also: chunks, chunking
section: cut.size
lang: python
def: A piece of a paper, cut so that it can be found and handed over alone. In this course it is called a piece. A good one can be understood without the rest of the paper.
example:
  words = 'one two three four'.split()
  print(words[:2], words[2:])
see: chunk-size, overlap, heading-in-front

id: chunk-size
term: chunk size
also: chunk sizes
section: cut.size
lang: python
def: How many words or tokens a piece may have. Short pieces tear answers apart, and long ones mix subjects. No size is best for all papers, so try some with your own questions.
example:
  words = 1000
  for size in (50, 200):
      print(size, words // size)
see: chunk, overlap

id: overlap
term: overlap
section: cut.overlap
lang: python
def: The words that stand at the end of one piece and again at the beginning of the next. They can save a sentence from the cut. What they surely do is make the store larger.
example:
  a = ['no', 'dogs', 'in']
  b = ['dogs', 'in', 'here']
  print(a[1:] == b[:2])  # True
see: chunk, chunk-size

id: heading-in-front
term: heading in front
section: cut.heads
lang: python
def: Each piece begins with the heading, and perhaps the title, of the place that it comes from. So a sentence such as "It is 650" keeps its subject. If the heading is wrong, it leads the search astray.
example:
  head = 'Weddings'
  text = 'In July it is 650.'
  print(head + '. ' + text)
see: chunk, table-row

id: table-row
term: row as a sentence
section: cut.heads
lang: python
def: A row of a table, written with the names of its columns, so that it can stand alone. Without them only numbers are left.
example:
  head = ('day', 'night')
  row = ('24', '22')
  for h, x in zip(head, row):
      print(h, x)
see: heading-in-front, chunk

id: metadata
term: metadata
section: cut.beside
lang: sql
def: Data about the data. Beside a piece: its paper and heading, from when to when it counts, who may read it, and a checksum of the text. A search can filter by it. It is only as right as the person who wrote it down.
example:
  SELECT title, start, readers
  FROM docs
  WHERE id = 'rules26';
see: chunk, data-quality
