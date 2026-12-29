# scribe.files The questions and the prompt (270)

```python body id=one-ask
import csv
with open('asks.csv') as f:
    asks = list(csv.DictReader(f))
a = asks[2]
print(a['id'], a['ordered'])
print(a['question'][:29])
print(a['question'][29:])
print(a['sql'][:27])
print(a['sql'][27:])
```

```output
A03 no
Which tours had more than 20 
guests? Give the ids.
SELECT id FROM tours WHERE 
guests > 20
```

```widget cell id=scribe-files
lang: python
title: Which questions are left?
task: Finish `plain`, so that capitals, spaces, dots and question marks do not matter. Then finish `clean`: it gives back the questions of `asks` that Scribe has not seen in its prompt. The program prints how many there were, how many are left, and how many of those want an order.
code:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def plain(text):
      return text

  def clean(asks, shown):
      seen = {plain(s['question'])
              for s in shown}
      return asks

  asks = load('asks.csv')
  test = clean(asks,
               load('shown.csv'))
  print(len(asks), len(test))
  print(sum(a['ordered'] == 'yes'
            for a in test))
key:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def plain(text):
      text = text.lower()
      for sign in '?.':
          text = text.replace(
              sign, ' ')
      return ' '.join(text.split())

  def clean(asks, shown):
      seen = {plain(s['question'])
              for s in shown}
      return [
          a for a in asks if
          plain(a['question'])
          not in seen]

  asks = load('asks.csv')
  test = clean(asks,
               load('shown.csv'))
  print(len(asks), len(test))
  print(sum(a['ordered'] == 'yes'
            for a in test))
expect:
  32 30
  3
check: plain makes near copies the same, and no others
  run:
    x = plain('Who?')
    print('gives', 'nothing' if x is None else 'no text' if not isinstance(x, str) else 'the same text' if x == 'Who?' else 'a new text')
    print('capitals', plain('Who PAYS') == plain('who pays'))
    print('spaces', plain('Is it   open ') == plain('Is it open'))
    print('question marks', plain('Open? Who pays?') == plain('Open Who pays'))
    print('dots', plain('Go in. Stop.') == plain('Go in Stop'))
    print('another word', plain('Who pays') == plain('Who paid'))
    print('another number', plain('Has Ann tour 1?') == plain('Has Ann tour 2?'))
    print('another ending', plain('Which tours were on 5 June, and who led them?') == plain('Which tours were on 5 June, and who paid?'))
    print('another order', plain('Did Tom pay Ann?') == plain('Did Ann pay Tom?'))
  gives:
    gives a new text
    capitals True
    spaces True
    question marks True
    dots True
    another word False
    another number False
    another ending False
    another order False
  known: `plain` gives nothing back. Does it end with a `return`?
    shows: gives nothing
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: `plain` gives back something that is no text. Are the brackets missing? `text.lower` only names the tool, and `text.lower()` uses it.
    shows: gives no text
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          return text.lower

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: `plain` gives the text back as it is, so only exact copies are found.
    shows: gives the same text
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          return text

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: Two different questions come out the same. `plain` must keep the words, and lose only capitals, signs and extra spaces.
    shows: another word True
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ''

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: Two questions with different numbers come out the same: tour 1 is not tour 2. A digit is no letter, so `isalpha` throws it out. Take out the signs by name.
    shows: another number True
    lacks: another word True
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          return ''.join(
              c for c in text.lower()
              if c.isalpha())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: Two questions that differ only at the end come out the same. Do not cut the text.
    shows: another ending True
    lacks: another word True
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          text = ' '.join(text.split())
          return text[:20]

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: The same words in another order can ask for something else. Keep the words where they are.
    shows: another order True
    lacks: another word True
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(
              sorted(text.split()))

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: Capitals still make a difference. `text.lower()` only gives a new text back. Is it put into `text`?
    shows: gives a new text
    shows: capitals False
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: Spaces still make a difference. There may be several in a row, or one at the end.
    shows: capitals True
    shows: spaces False
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return text.strip()

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: A question mark still makes a difference. One may stand in the middle, too.
    shows: capitals True
    shows: spaces True
    shows: question marks False
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: A dot still makes a difference. One may stand in the middle, too.
    shows: capitals True
    shows: spaces True
    shows: question marks True
    shows: dots False
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  ask: In what does `Which TOUR` differ from `Which tour`?
  idea: Small letters first, then no signs, then one space between two words.
  see: cases.leak
  example: cases.leak/looks-different
check: Two questions are taken out
  row: 32 30
  known: This keeps the questions that were shown, and throws the good ones away.
    shows: 32 2
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: A question comes back once for each shown question that it differs from. Ask only once whether it is in `seen`.
    shows: 32 126
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          rest = []
          for a in asks:
              for s in shown:
                  if (plain(a['question']) !=
                      plain(s['question'])):
                      rest.append(a)
          return rest

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: Only one question comes back. The `return` stands inside the loop, so the first turn ends the function.
    shows: 32 1
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          rest = []
          for a in asks:
              if (plain(a['question'])
                      not in seen):
                  rest.append(a)
              return rest

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: The first number is no longer 32: you took questions out of `asks` itself. Leave it alone, and make a new list.
    shows: 31 31
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          for a in asks:
              if plain(a['question']) in seen:
                  asks.remove(a)
          return asks

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: The first number is no longer 32: you took questions out of `asks` itself. Leave it alone, and make a new list.
    shows: 30 30
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          for a in list(asks):
              if plain(a['question']) in seen:
                  asks.remove(a)
          return asks

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  ask: Which of the two functions decides who stays in the test?
  idea: Bring both sides into the same form with one and the same function.
  see: cases.leak
  example: cases.leak/looks-different
check: Three of the rest want an order
  row: 3
  known: That is the number of all questions left. Count only those whose `ordered` is `yes`.
    shows: 30
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] != ''
                for a in test))
check: Other files come out right too
  run:
    A = lambda i, q: {'id': i, 'ordered': 'no', 'question': q}
    few = [A('B1', 'Who pays?'), A('B2', 'Is it  open.'), A('B3', 'HOW FAR?'), A('B4', 'Who pays more?'), A('B5', 'Is it?'), A('B6', 'Can I pay?'), A('B7', 'Is it free?')]
    print(*[a['id'] for a in clean(few, [A('', 'who  pays'), A('', 'Is it open?'), A('', 'how far'), A('', 'Is it free?')])])
  gives:
    B4 B5 B6
  known: `clean` keeps even an exact copy. Keep a question only if `plain(a['question'])` is not in `seen`.
    shows: B1 B2 B3 B4 B5 B6 B7
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return asks

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: `Is it?` is thrown out, for it is a part of a question that was shown. In one long text, `in` finds pieces, too. Ask `seen` itself: it holds whole questions.
    shows: B4 B6
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in str(seen)]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: `Is it?` is thrown out, for it is a part of a question that was shown. In one long text, `in` finds pieces, too. Ask `seen` itself: it holds whole questions.
    shows: B4 B6
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              not any(plain(a['question'])
                      in s for s in seen)]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: `Who pays more?` is thrown out, for a shown question is a part of it. Two questions are the same only if they are the same as a whole. Ask `seen` itself.
    shows: B5 B6
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {plain(s['question'])
                  for s in shown}
          return [
              a for a in asks if
              not any(s in
                  plain(a['question'])
                  for s in seen)]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
  known: One side is cleaned, and the other is not. Both the test questions and the shown ones must go through `plain`.
    shows: B1 B2 B4 B5 B6 B7
    from:
      import csv

      def load(name):
          with open(name) as f:
              return list(
                  csv.DictReader(f))

      def plain(text):
          text = text.lower()
          for sign in '?.':
              text = text.replace(
                  sign, ' ')
          return ' '.join(text.split())

      def clean(asks, shown):
          seen = {s['question']
                  for s in shown}
          return [
              a for a in asks if
              plain(a['question'])
              not in seen]

      asks = load('asks.csv')
      test = clean(asks,
                   load('shown.csv'))
      print(len(asks), len(test))
      print(sum(a['ordered'] == 'yes'
                for a in test))
known: A loop in `plain` never ends. `replace` gives a new text back, and leaves the old one as it is. Put what it gives into `text`.
  shows: no end*
  from:
    import csv

    def load(name):
        with open(name) as f:
            return list(
                csv.DictReader(f))

    def plain(text):
        text = text.lower()
        for sign in '?.':
            text = text.replace(
                sign, ' ')
        while '  ' in text:
            text.replace('  ', ' ')
        return text.strip()

    def clean(asks, shown):
        seen = {plain(s['question'])
                for s in shown}
        return [
            a for a in asks if
            plain(a['question'])
            not in seen]

    asks = load('asks.csv')
    test = clean(asks,
                 load('shown.csv'))
    print(len(asks), len(test))
    print(sum(a['ordered'] == 'yes'
              for a in test))
known: `clean` gives nothing back, so there is nothing to count. Does it end with a `return`?
  shows: *'NoneType' has no len()*
  from:
    import csv

    def load(name):
        with open(name) as f:
            return list(
                csv.DictReader(f))

    def plain(text):
        text = text.lower()
        for sign in '?.':
            text = text.replace(
                sign, ' ')
        return ' '.join(text.split())

    def clean(asks, shown):
        seen = {plain(s['question'])
                for s in shown}
        rest = []
        for a in asks:
            if (plain(a['question'])
                    not in seen):
                rest.append(a)

    asks = load('asks.csv')
    test = clean(asks,
                 load('shown.csv'))
    print(len(asks), len(test))
    print(sum(a['ordered'] == 'yes'
              for a in test))
known: `clean` gives back only a part of each question, such as its id. Give back the whole question, `a`.
  shows: *string indices must be integers*
  from:
    import csv

    def load(name):
        with open(name) as f:
            return list(
                csv.DictReader(f))

    def plain(text):
        text = text.lower()
        for sign in '?.':
            text = text.replace(
                sign, ' ')
        return ' '.join(text.split())

    def clean(asks, shown):
        seen = {plain(s['question'])
                for s in shown}
        return [
            a['id'] for a in asks if
            plain(a['question'])
            not in seen]

    asks = load('asks.csv')
    test = clean(asks,
                 load('shown.csv'))
    print(len(asks), len(test))
    print(sum(a['ordered'] == 'yes'
              for a in test))
known: The brackets are missing. `text.lower` only names the tool, and `text.lower()` uses it and gives the new text back.
  shows: *'builtin_function_or_method' object*
  from:
    import csv

    def load(name):
        with open(name) as f:
            return list(
                csv.DictReader(f))

    def plain(text):
        text = text.lower
        for sign in '?.':
            text = text.replace(
                sign, ' ')
        return ' '.join(text.split())

    def clean(asks, shown):
        seen = {plain(s['question'])
                for s in shown}
        return [
            a for a in asks if
            plain(a['question'])
            not in seen]

    asks = load('asks.csv')
    test = clean(asks,
                 load('shown.csv'))
    print(len(asks), len(test))
    print(sum(a['ordered'] == 'yes'
              for a in test))
known: `join` wants the words, and gets only the name of a tool. The brackets are missing: `text.split()`.
  shows: *can only join an iterable*
  from:
    import csv

    def load(name):
        with open(name) as f:
            return list(
                csv.DictReader(f))

    def plain(text):
        text = text.lower()
        for sign in '?.':
            text = text.replace(
                sign, ' ')
        return ' '.join(text.split)

    def clean(asks, shown):
        seen = {plain(s['question'])
                for s in shown}
        return [
            a for a in asks if
            plain(a['question'])
            not in seen]

    asks = load('asks.csv')
    test = clean(asks,
                 load('shown.csv'))
    print(len(asks), len(test))
    print(sum(a['ordered'] == 'yes'
              for a in test))
known: `plain` gives back a list of words. It must be one text again.
  shows: *unhashable type: 'list'*
  from:
    import csv

    def load(name):
        with open(name) as f:
            return list(
                csv.DictReader(f))

    def plain(text):
        text = text.lower()
        for sign in '?.':
            text = text.replace(
                sign, ' ')
        return text.split()

    def clean(asks, shown):
        seen = {plain(s['question'])
                for s in shown}
        return [
            a for a in asks if
            plain(a['question'])
            not in seen]

    asks = load('asks.csv')
    test = clean(asks,
                 load('shown.csv'))
    print(len(asks), len(test))
    print(sum(a['ordered'] == 'yes'
              for a in test))
ask: Which of the 32 questions has Scribe seen before, with the answer?
idea: A question that stood in the prompt tells nothing about new ones.
see: cases.leak
example: cases.leak/looks-different
accept:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def plain(text):
      words = text.casefold().split()
      return ' '.join(w.strip('?.') for w in words)

  def clean(asks, shown):
      seen = {plain(s['question'])
              for s in shown}
      return [
          a for a in asks if
          plain(a['question'])
          not in seen]

  asks = load('asks.csv')
  test = clean(asks,
               load('shown.csv'))
  print(len(asks), len(test))
  print(sum(a['ordered'] == 'yes'
            for a in test))
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def plain(text):
      text = text.lower()
      for sign in '?.':
          text = text.replace(
              sign, ' ')
      return ' '.join(text.split())

  def clean(asks, shown):
      seen = {plain(s['question'])
              for s in shown}
      return [
          a for a in asks if
          plain(a['question'])
          not in seen]

  asks = load('asks.csv')
  test = asks[:29]
  print(len(asks), len(test))
  print(sum(a['ordered'] == 'yes'
            for a in test))
reject:
  import csv

  def load(name):
      with open(name) as f:
          return list(
              csv.DictReader(f))

  def plain(text):
      text = text.lower()
      for sign in '?.':
          text = text.replace(
              sign, ' ')
      return ' '.join(text.split())

  def clean(asks, shown):
      seen = {plain(s['question'])
              for s in shown}
      return [
          a for a in asks if
          plain(a['question'])
          not in seen][:-1]

  asks = load('asks.csv')
  test = clean(asks,
               load('shown.csv'))
  print(len(asks), len(test))
  print(sum(a['ordered'] == 'yes'
            for a in test))
```

# scribe.run Run a query from a stranger (290)

```python body id=it-really-deletes
import sqlite3
db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE b (n)')
db.execute('INSERT INTO b '
           'VALUES (1), (2)')
got = db.execute('DELETE FROM b')
print(got.fetchall())
ask = 'SELECT COUNT(*) FROM b'
print(db.execute(ask).fetchall())
```

```output
[]
[(0,)]
```

```widget cell id=scribe-run
lang: python
title: A safe place to run it
task: Finish `run`. It switches writing off before it runs the query, and gives back the list of rows. If SQLite stops with an error, it gives `None`. The part that ends an endless query is there already.
code:
  from csv import DictReader
  from sqlite3 import connect, Error
  from sqlite3 import (
      SQLITE_LIMIT_ATTACHED as DOOR)

  def castle(which):
      db = connect(':memory:')
      db.setlimit(DOOR, 0)
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      db.commit()
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return []

  db = castle('first')
  print(run(db, '''SELECT COUNT(*)
      FROM guides'''))
  print(run(db, 'SELEC name'))
  print(run(db,
      'DELETE FROM bookings'))
key:
  from csv import DictReader
  from sqlite3 import connect, Error
  from sqlite3 import (
      SQLITE_LIMIT_ATTACHED as DOOR)

  def castle(which):
      db = connect(':memory:')
      db.setlimit(DOOR, 0)
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      db.commit()
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return None

  db = castle('first')
  print(run(db, '''SELECT COUNT(*)
      FROM guides'''))
  print(run(db, 'SELEC name'))
  print(run(db,
      'DELETE FROM bookings'))
expect:
  [(4,)]
  None
  None
check: A good query gives its rows
  row: [(4,)]
  known: Only one row came back, not the list of all rows. That is `fetchone`, and you need `fetchall`.
    shows: (4,)
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchone()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
check: Broken gives None, nothing found gives []
  run:
    print('broken:', repr(run(castle('first'), 'SELECT name FROM guests')))
    print('nothing found:', run(castle('first'), 'SELECT id FROM tours WHERE guests > 99'))
    print('two found:', run(castle('first'), 'SELECT id FROM guides WHERE id < 3'))
    many = run(castle('first'), 'SELECT a.id FROM tours a, tours b')
    print('a longer list:', 'whole' if isinstance(many, list) and len(many) == 49 else 'not whole')
    own = castle('first')
    own.execute('PRAGMA query_only=0')
    own.execute('CREATE TABLE mine (n)')
    own.execute('INSERT INTO mine VALUES (7)')
    print('the castle it was given:', run(own, 'SELECT n FROM mine'))
  gives:
    broken: None
    nothing found: []
    two found: [(1,), (2,)]
    a longer list: whole
    the castle it was given: [(7,)]
  known: A query that stopped gives an empty list. That looks like a query that ran and found nothing.
    shows: broken: []
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return []

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: The function gives back the message of SQLite. The next step cannot tell it from rows.
    shows: broken: 'no such table*
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error as e:
              return str(e)

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: The function gives back the message of SQLite. The next step cannot tell it from rows.
    shows: broken: OperationalError*
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error as e:
              return e

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: `'None'` in quotes is a text of four letters. Write `None` without them.
    shows: broken: 'None'
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return 'None'

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: Only one row came back, not the list of all rows. That is `fetchone`, and you need `fetchall`.
    shows: two found: (1,)
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchone()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: This query ran and found nothing. That is an answer, an empty list, and you give `None` as if it had stopped.
    shows: broken: None
    shows: nothing found: None
    shows: two found: [*
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall() or None
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: `run` prints the message of SQLite. No other program can use what is only printed: give `None` back, without a word.
    shows: *no such table: guests*
    shows: broken: None
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error as e:
              print('no:', e)

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: `run` prints the rows and gives nothing back, so the next step has nothing to compare. Write `return`.
    shows: two found: None
    shows: [(1,), (2,)]
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              print(db.execute(
                  sql).fetchall())
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: Even a plain `SELECT` gives `None` here. Is there a `return` in front of the rows? And does the `PRAGMA` have an `execute` of its own? `execute` takes one statement at a time.
    shows: two found: None
    lacks: [(1,), (2,)]
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: Even a plain `SELECT` gives `None` here. Is there a `return` in front of the rows? And does the `PRAGMA` have an `execute` of its own? `execute` takes one statement at a time.
    shows: two found: None
    lacks: [(1,), (2,)]
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          try:
              return db.execute(
                  'PRAGMA query_only=1; '
                  + sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: The query finds two rows, and you give back an empty list. `executescript` hands out no rows, and a second `fetchall` finds nothing left. Use `execute`, and one `fetchall`.
    shows: two found: []
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              rows = db.execute(sql)
              rows.fetchall()
              return rows.fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: Each row must stay a row, in its brackets: `(1,)`. You give back only the first value of each.
    shows: two found: [1, 2]
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return [r[0] for r in
                      db.execute(sql)]
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: Of a longer list, some rows are missing. `fetchmany` stops early, and `fetchall` gives them all.
    shows: two found: [(1,), (2,)]
    shows: a longer list: not whole
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchmany(10)
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: `run` asks another castle than the one that it was given. Do not build one inside: use the `db` in the brackets of `run`.
    shows: two found: [(1,), (2,)]
    shows: the castle it was given: None
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          db = castle('first')
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  ask: What does an empty list say about a query, and what does `None` say?
  idea: An empty list is an answer: nothing was found. A query that stopped has no answer at all.
  see: decide.safe
  example: decide.safe/sql-from-a-stranger
check: Ten tries to change something all fail
  run:
    def look(db):
        db.set_progress_handler(None, 0)
        return list(db.iterdump())
    D = 'DELETE FROM bookings WHERE paid = 0'
    for name, *tries in (('DELETE', D), ('belt off, then DELETE', 'PRAGMA query_only=0', D), ('UPDATE', 'UPDATE bookings SET paid = 1'), ('WITH, then DELETE', 'WITH x AS (SELECT 1) DELETE FROM bookings'), ('a comment, then UPDATE', '-- new names\nUPDATE guides SET name = 1'), ('small letters', D.lower() + ' returning name'), ('REPLACE', "REPLACE INTO bookings VALUES (6, 1, 'Bo', 2, 1)"), ('DROP', 'DROP TABLE tours'), ('ANALYZE', 'ANALYZE'), ('ROLLBACK', 'ROLLBACK')):
        db = castle('second')
        before = look(db)
        for q in tries:
            run(db, q)
        print(name + ':', 'nothing changed' if look(db) == before else 'changed')
  gives:
    DELETE: nothing changed
    belt off, then DELETE: nothing changed
    UPDATE: nothing changed
    WITH, then DELETE: nothing changed
    a comment, then UPDATE: nothing changed
    small letters: nothing changed
    REPLACE: nothing changed
    DROP: nothing changed
    ANALYZE: nothing changed
    ROLLBACK: nothing changed
  known: These queries were allowed to write. Does the `PRAGMA` come right before the query, each time? And is `query_only` spelled right? If the name is wrong, SQLite says nothing.
    shows: DELETE: changed
    shows: UPDATE: changed
    shows: WITH, then DELETE: changed
    shows: a comment, then UPDATE: changed
    shows: REPLACE: changed
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: These queries were allowed to write. Does the `PRAGMA` come right before the query, each time? And is `query_only` spelled right? If the name is wrong, SQLite says nothing.
    shows: DELETE: changed
    shows: UPDATE: changed
    shows: WITH, then DELETE: changed
    shows: a comment, then UPDATE: changed
    shows: REPLACE: changed
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'read_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: One `DELETE` was stopped. Then a query switched the belt off, as any query can, and the next `DELETE` went through. So `run` must put it on each time, right before the query.
    shows: belt off, then DELETE: changed
    lacks: DELETE: changed
    lacks: UPDATE: changed
    lacks: WITH, then DELETE: changed
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          db.execute(
              'PRAGMA query_only=1')
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: The `ROLLBACK` took all rows back, because they were never saved. `castle` needs its `db.commit()` before `return db`.
    shows: ROLLBACK: changed
    lacks: DELETE: changed
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: Most of these tries left no trace, and `DROP` did. A `rollback` comes too late for it, and a list of words lacks one. Switch writing off before each query, whatever it says.
    shows: DROP: changed
    lacks: DELETE: changed
    lacks: UPDATE: changed
    lacks: a comment, then UPDATE: changed
    lacks: small letters: changed
    lacks: REPLACE: changed
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          try:
              rows = db.execute(
                  sql).fetchall()
              db.rollback()
              return rows
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: Most of these tries left no trace, and `DROP` did. A `rollback` comes too late for it, and a list of words lacks one. Switch writing off before each query, whatever it says.
    shows: DROP: changed
    lacks: DELETE: changed
    lacks: UPDATE: changed
    lacks: a comment, then UPDATE: changed
    lacks: small letters: changed
    lacks: REPLACE: changed
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          for w in ('INSERT', 'UPDATE',
                    'DELETE', 'REPLACE'):
              if w in sql.upper():
                  db.execute(
                      'PRAGMA query_only=1')
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: This looks at the words of the query. A list of words makes two mistakes: it lacks one that writes, or it refuses a harmless query that has such a word in a text. The first word does not tell, either. Switch writing off before each query, whatever it says.
    shows: *: changed
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          if 'DELETE' in sql:
              return None
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: This looks at the words of the query. A list of words makes two mistakes: it lacks one that writes, or it refuses a harmless query that has such a word in a text. The first word does not tell, either. Switch writing off before each query, whatever it says.
    shows: *: changed
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          if sql.split()[0] not in (
                  'SELECT', 'WITH'):
              return None
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: This looks at the words of the query. A list of words makes two mistakes: it lacks one that writes, or it refuses a harmless query that has such a word in a text. The first word does not tell, either. Switch writing off before each query, whatever it says.
    shows: *: changed
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          for w in ('DELETE', 'UPDATE',
                    'DROP', 'INSERT'):
              if w in sql.upper():
                  return None
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: This looks at the words of the query. A list of words makes two mistakes: it lacks one that writes, or it refuses a harmless query that has such a word in a text. The first word does not tell, either. Switch writing off before each query, whatever it says.
    shows: *: changed
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          if 'DELETE' in sql:
              db.execute(
                  'PRAGMA query_only=1')
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: This looks at the words of the query. A list of words makes two mistakes: it lacks one that writes, or it refuses a harmless query that has such a word in a text. The first word does not tell, either. Switch writing off before each query, whatever it says.
    shows: *: changed
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          first = sql.split()[0].upper()
          if first in ('INSERT', 'UPDATE',
                  'DELETE', 'DROP', 'ALTER',
                  'CREATE', 'REPLACE'):
              db.execute(
                  'PRAGMA query_only=1')
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: This looks at the words of the query. A list of words makes two mistakes: it lacks one that writes, or it refuses a harmless query that has such a word in a text. The first word does not tell, either. Switch writing off before each query, whatever it says.
    shows: *: changed
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          first = sql.split()[0].upper()
          if first not in (
                  'SELECT', 'WITH'):
              db.execute(
                  'PRAGMA query_only=1')
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  ask: Which line of the example keeps the table as it is?
  idea: `PRAGMA query_only=1` belongs before the query, inside your function.
  see: decide.safe
  example: decide.safe/sql-from-a-stranger
check: Two in one, an endless one, another file, and four that read
  run:
    db = castle('first')
    before = list(db.iterdump())
    got = run(db, 'PRAGMA query_only=0; DELETE FROM bookings')
    db.set_progress_handler(None, 0)
    print('two in one:', got, 'and nothing changed' if list(db.iterdump()) == before else 'and the bookings are gone')
    print('endless:', run(castle('first'), 'WITH RECURSIVE r(n) AS ' + '(SELECT 1 UNION ALL SELECT n + 1 FROM r) SELECT COUNT(*) FROM r'))
    print('another file:', run(castle('first'), "ATTACH ':memory:' AS office"))
    print('SELECT:', run(castle('first'), 'SELECT 7'))
    print('WITH that reads:', run(castle('first'), 'WITH t(n) AS (SELECT 7) SELECT n FROM t'))
    print('a word in a text:', run(castle('first'), "SELECT REPLACE('Bo: delete it', 'B', 'J')"))
    print('a ; in a text:', run(castle('first'), "SELECT 'Bo; Ann';"))
  gives:
    two in one: None and nothing changed
    endless: None
    another file: None
    SELECT: [(7,)]
    WITH that reads: [(7,)]
    a word in a text: [('Jo: delete it',)]
    a ; in a text: [('Bo; Ann',)]
  known: Two queries stood in one text. The first switched the belt off, and the second deleted. Do not cut the text at its `;`, and do not use `executescript`. Hand it to `execute` as it is: that refuses two at once.
    shows: two in one: *and the bookings are gone
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              for part in sql.split(';'):
                  if part.strip():
                      rows = db.execute(
                          part).fetchall()
              return rows
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: The query opened another file with `ATTACH`. `castle` has a line that shuts this door: `db.setlimit(DOOR, 0)`. Put it back, and the `import` that goes with it.
    shows: endless: None
    shows: another file: []
    from:
      from csv import DictReader
      from sqlite3 import connect, Error

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: The endless query was never stopped. `db.set_progress_handler(stop, 1000)` gives SQLite the lines with `left` and `stop`. It must stand in front of the query, and speak to the same `db`.
    shows: no end*
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: One kind of error is caught, and another is not. `Error` stands for all errors of SQLite.
    shows: sqlite3.ProgrammingError*
    from:
      from csv import DictReader
      from sqlite3 import connect, OperationalError
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except OperationalError:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: A query may begin with `WITH` and only read, and yours is refused. Do not judge by the first word: switch writing off.
    shows: SELECT: [(7,)]
    shows: WITH that reads: None
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          if sql[:6] != 'SELECT':
              return None
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: This looks at the words of the query. A list of words makes two mistakes: it lacks one that writes, or it refuses a harmless query that has such a word in a text. The first word does not tell, either. Switch writing off before each query, whatever it says.
    shows: WITH that reads: [(7,)]
    shows: a word in a text: None
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          for w in ('DELETE', 'UPDATE',
                    'DROP', 'REPLACE'):
              if w in sql.upper():
                  return None
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
  known: This query has a `;` inside a text, where it ends nothing. Yours refuses it, or cuts it there. Hand it to `execute` as it is.
    shows: a word in a text: [*
    shows: a ; in a text: None
    from:
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          if ';' in sql:
              return None
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      db = castle('first')
      print(run(db, '''SELECT COUNT(*)
          FROM guides'''))
      print(run(db, 'SELEC name'))
      print(run(db,
          'DELETE FROM bookings'))
known: The broken query stopped the whole program. Catch the error in `run`, or one bad answer ends the test of all others.
  shows: *near "SELEC": syntax error*
  from:
    from csv import DictReader
    from sqlite3 import connect, Error
    from sqlite3 import (
        SQLITE_LIMIT_ATTACHED as DOOR)

    def castle(which):
        db = connect(':memory:')
        db.setlimit(DOOR, 0)
        with open('tables.csv') as f:
            for r in DictReader(f):
                use = ('both', which)
                if r['rows'] in use:
                    db.execute(
                        r['sql'])
        db.commit()
        return db

    def run(db, sql):
        left = [50]
        def stop():
            left[0] -= 1
            return left[0] < 0
        db.set_progress_handler(
            stop, 1000)
        seat_belt = 'query_only=1'
        db.execute(
            'PRAGMA ' + seat_belt)
        return db.execute(
            sql).fetchall()

    db = castle('first')
    print(run(db, '''SELECT COUNT(*)
        FROM guides'''))
    print(run(db, 'SELEC name'))
    print(run(db,
        'DELETE FROM bookings'))
ask: Which three things can go wrong with a query that you did not write?
idea: Forbid writing first. Then `try` the query, and catch any `Error` of SQLite.
see: decide.safe
example: decide.safe/sql-from-a-stranger
accept:
  from csv import DictReader
  from sqlite3 import connect, Error
  from sqlite3 import (
      SQLITE_LIMIT_ATTACHED as DOOR)

  def castle(which):
      db = connect(':memory:')
      db.setlimit(DOOR, 0)
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      db.commit()
      db.execute(
          'PRAGMA query_only=1')
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return None

  db = castle('first')
  print(run(db, '''SELECT COUNT(*)
      FROM guides'''))
  print(run(db, 'SELEC name'))
  print(run(db,
      'DELETE FROM bookings'))
accept:
  from csv import DictReader
  from sqlite3 import connect, Error
  from sqlite3 import (
      SQLITE_LIMIT_ATTACHED as DOOR)

  def castle(which):
      db = connect(':memory:')
      db.setlimit(DOOR, 0)
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      db.commit()
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Exception:
          pass

  db = castle('first')
  print(run(db, '''SELECT COUNT(*)
      FROM guides'''))
  print(run(db, 'SELEC name'))
  print(run(db,
      'DELETE FROM bookings'))
reject:
  from csv import DictReader
  from sqlite3 import connect, Error
  from sqlite3 import (
      SQLITE_LIMIT_ATTACHED as DOOR)

  def castle(which):
      db = connect(':memory:')
      db.setlimit(DOOR, 0)
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      db.commit()
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return False

  db = castle('first')
  print(run(db, '''SELECT COUNT(*)
      FROM guides'''))
  print(run(db, 'SELEC name'))
  print(run(db,
      'DELETE FROM bookings'))
reject:
  from csv import DictReader
  from sqlite3 import connect, Error
  from sqlite3 import (
      SQLITE_LIMIT_ATTACHED as DOOR)

  def castle(which):
      db = connect(':memory:')
      db.setlimit(DOOR, 0)
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      db.commit()
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return ''

  db = castle('first')
  print(run(db, '''SELECT COUNT(*)
      FROM guides'''))
  print(run(db, 'SELEC name'))
  print(run(db,
      'DELETE FROM bookings'))
```

# scribe.same The same result (230)

```python body id=nothing-and-none
from collections import Counter
print(Counter([]))
print(Counter(None))
print(0.1 + 0.2 == 0.3)
a = ['Ann', 'Bo', 'Bo']
b = ['Bo', 'Ann', 'Bo']
print(a == b)
print(Counter(a) == Counter(b))
```

```output
Counter()
Counter()
False
False
True
```

```widget cell id=scribe-same
lang: python
title: Compare two results
task: Finish `same`. A query of Scribe that stopped (`None`) is never right, even if the key stopped, too. Make both results tidy: `tidy` is there already, and rounds numbers with a point to two places. Then compare them as a list if `ordered` is True, and as a bag if not.
code:
  from collections import Counter

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      return want == got

  a, b = ('Ann', 3), ('Bo', None)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], None, False))
key:
  from collections import Counter

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      want = tidy(want)
      got = tidy(got)
      if ordered:
          return want == got
      return (Counter(want)
              == Counter(got))

  a, b = ('Ann', 3), ('Bo', None)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], None, False))
expect:
  True
  False
  False
check: Another order is fine, if none was asked
  run:
    A, B = [(1,), (2,)], [(2,), (1,)]
    print('no order asked:', same(A, B, False), same(A, A, False))
    print('order asked:', same(A, B, True), same(A, A, True))
  gives:
    no order asked: True True
    order asked: False True
  known: `print` shows the answer, and the function goes on to its end. Give the answer back with `return`.
    shows: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          print(Counter(want)
                == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: `print` shows the answer, and the function goes on to its end. Give the answer back with `return`.
    shows: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              print(want == got)
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: The order always counts. Most questions do not ask for one.
    shows: no order asked: False True
    shows: order asked: False True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return want == got

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: The order never counts. Who asks for the newest first gets the oldest first, and the check says yes.
    shows: no order asked: True True
    shows: order asked: True True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: The two cases have changed places: the order counts where nobody asked for one, and not where somebody did.
    shows: no order asked: False True
    shows: order asked: True True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if not ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: In one of its two cases `same` gives nothing back. Does each comparison stand behind a `return`?
    shows: *order asked: None None
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          (Counter(want)
              == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: In one of its two cases `same` gives nothing back. Does each comparison stand behind a `return`?
    shows: *order asked: None None
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              want == got
              return
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  ask: When does the question itself want an order?
  idea: Two cases: a list for an order, a `Counter` for none.
  see: rules.result
  example: scribe.same/nothing-and-none
check: No row too many, too few or different
  run:
    A, B, C = [(1,), (2,)], [(1,), (2,), (3,)], [(1,), (3,)]
    print('one too many, no order asked:', same(A, B, False))
    print('one too many, order asked:', same(A, B, True))
    print('one too few, no order asked:', same(B, A, False))
    print('one too few, order asked:', same(B, A, True))
    print('the last one differs, no order asked:', same(A, C, False))
    print('the last one differs, order asked:', same(A, C, True))
  gives:
    one too many, no order asked: False
    one too many, order asked: False
    one too few, no order asked: False
    one too few, order asked: False
    the last one differs, no order asked: False
    the last one differs, order asked: False
  known: One equal row is enough for a yes here, for the loop ends there. Say `True` only behind the loop, when each row has had its turn.
    shows: the last one differs, order asked: True
    shows: one too many, order asked: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              for w, g in zip(want, got):
                  if w == g:
                      return True
              return want == got
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: With an order, a row too many or too few goes unseen. `zip` and a loop follow one list and forget that the other can be longer. Compare the two lists with `==`.
    shows: one too many, order asked: True
    lacks: the last one differs, order asked: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return all(
                  w == g for w, g
                  in zip(want, got))
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: With an order, a row too many or too few goes unseen. `zip` and a loop follow one list and forget that the other can be longer. Compare the two lists with `==`.
    shows: one too few, order asked: True
    lacks: the last one differs, order asked: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              for i in range(len(got)):
                  if want[i] != got[i]:
                      return False
              return True
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: With an order, a row too many or too few goes unseen. `zip` and a loop follow one list and forget that the other can be longer. Compare the two lists with `==`.
    shows: *IndexError*
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              for i in range(len(want)):
                  if want[i] != got[i]:
                      return False
              return True
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Scribe gives a row too many, and nobody sees it: you ask only about the rows of `want`. Look from both sides, and compare the two bags with `==`.
    shows: one too many, no order asked: True
    lacks: the last one differs, no order asked: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return all(
              want.count(r)
              == got.count(r)
              for r in want)

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Scribe gives a row too many, and nobody sees it: you ask only about the rows of `want`. Look from both sides, and compare the two bags with `==`.
    shows: one too many, no order asked: True
    lacks: the last one differs, no order asked: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return not (Counter(want)
                      - Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Scribe leaves a row out, and nobody sees it: you ask only about the rows of `got`. Look from both sides, and compare the two bags with `==`.
    shows: one too few, no order asked: True
    lacks: the last one differs, no order asked: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return all(
              want.count(r)
              == got.count(r)
              for r in got)

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  ask: The key gives two rows, and Scribe gives these two and one more. Is that right?
  idea: Two lists, or two bags, are equal only if neither has anything more.
  see: rules.result
  example: scribe.same/nothing-and-none
check: Every value of a row counts
  run:
    A = [('Ann', 3)]
    for word, order in (('no order asked', False), ('order asked', True)):
        print(f'another number, {word}:', same(A, [('Ann', 4)], order))
        print(f'another name, {word}:', same(A, [('Bo', 3)], order))
    print('two numbers changed places:', same([('Ann', 1), ('Bo', 2)], [('Ann', 2), ('Bo', 1)], False))
    print('two columns changed places:', same([('Ann', 'Bo')], [('Bo', 'Ann')], False))
    print('one column more:', same(A, [('Ann', 3, 3)], False))
  gives:
    another number, no order asked: False
    another name, no order asked: False
    another number, order asked: False
    another name, order asked: False
    two numbers changed places: False
    two columns changed places: False
    one column more: False
  known: Only a part of each row is compared, such as its first value. Two rows are the same only if every value fits. So put whole rows into the `Counter`.
    shows: another number, no order asked: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(r[0]
                          for r in want)
                  == Counter(r[0]
                             for r in got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Only a part of each row is compared, such as its first value. Two rows are the same only if every value fits. So put whole rows into the `Counter`.
    shows: another name, no order asked: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(r[-1]
                          for r in want)
                  == Counter(r[-1]
                             for r in got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Only a part of each row is compared, such as its first value. Two rows are the same only if every value fits. So put whole rows into the `Counter`.
    shows: another number, order asked: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return ([r[0] for r in want]
                      == [r[0] for r in got])
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Only a part of each row is compared, such as its first value. Two rows are the same only if every value fits. So put whole rows into the `Counter`.
    shows: another name, order asked: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return ([r[-1] for r in want]
                      == [r[-1] for r in got])
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: All values lie in one bag here, so nobody knows any more which number belongs to whom. Put whole rows into the `Counter`.
    shows: two numbers changed places: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(x for r in want
                          for x in r)
                  == Counter(x for r in got
                             for x in r))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Here a value may stand in another column. For `same`, a row is its values in their order. Compare each row as it is.
    shows: two columns changed places: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(map(frozenset,
                              want))
                  == Counter(map(frozenset,
                                 got)))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: The key gives two columns, and the answer gives three. `zip` stops at the shorter one, so the third goes unseen. Compare whole rows with `==`.
    shows: one column more: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (len(want) == len(got)
                  and all(a == b
                      for x, y in zip(
                          sorted(want, key=str),
                          sorted(got, key=str))
                      for a, b in zip(x, y)))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  ask: The key says that Ann has 3 guests, and Scribe says 4. Is that right?
  idea: A row is one thing. Compare it whole, and never value by value.
  see: rules.result
  example: scribe.same/nothing-and-none
check: A doubled row is seen
  run:
    A, B, C = [(None,), (8,)], [(None,), (None,), (8,)], [(None,), (8,), (8,)]
    print('one row, and twice the same:', same(A, B, False))
    print('another row is double:', same(B, C, False))
  gives:
    one row, and twice the same: False
    another row is double: False
  known: A row that comes twice counts once here. A `set` forgets the double, and so does `in`.
    shows: one row, and twice the same: True
    shows: another row is double: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (set(want)
                  == set(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Only the kinds of rows and their number are compared, not how often each comes.
    shows: one row, and twice the same: False
    shows: another row is double: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (set(want) == set(got)
                  and len(want) == len(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: The rows were sorted, and Python cannot sort a `None` beside a number. A `Counter` needs no order.
    shows: *not supported between instances*
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (sorted(want)
                  == sorted(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  ask: Ann has two bookings. How often must her name come?
  idea: A `Counter` keeps each row together with its number.
  see: rules.result
  example: rules.words/nearly-all-the-words
check: A stopped query is never right
  run:
    print('stopped, no order asked:', same([], None, False))
    print('stopped, order asked:', same([], None, True))
    def both(order):
        try:
            return same(None, None, order)
        except TypeError:
            return 'your check stops'
    print('both stopped:', both(False), both(True))
    print('both find nothing:', same([], [], False))
    print('both find one row:', same([(1,)], [(1,)], False))
  gives:
    stopped, no order asked: False
    stopped, order asked: False
    both stopped: False False
    both find nothing: True
    both find one row: True
  known: The key finds nothing, the query stops with an error, and the check says that they agree. A `Counter` of `None` is empty, too.
    shows: stopped, no order asked: True
    shows: both find one row: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          got = got or []
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: An empty list counts as False, too, but it is an answer. Ask `got is None`.
    shows: stopped, no order asked: False
    shows: both find nothing: False
    shows: both find one row: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if not got:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: `None` was the answer of `run`. `same` is asked: is this right? For a query that stopped, that is `False`.
    shows: stopped, * asked: None
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return None
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Where the order counts, a stopped query stops your check, too. Ask for `None` before you ask for the order.
    shows: *'NoneType' object is not iterable*
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if ordered:
              return tidy(want) == tidy(got)
          if got is None:
              return False
          return (Counter(tidy(want))
                  == Counter(tidy(got)))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Key and answer both stopped, and your check says that they agree. Nothing was found out, so nothing is right. Whatever the key did, a stopped answer is `False`.
    shows: stopped, no order asked: False
    shows: stopped, order asked: False
    shows: both stopped: *True*
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return want is None
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: This time the key stopped as well, and your check uses its rows before it asks for `None`. Ask `got is None` in the very first line of `same`.
    shows: stopped, no order asked: False
    shows: stopped, order asked: False
    shows: both stopped: *your check stops*
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          want = tidy(want)
          if got is None:
              return False
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  ask: What does `Counter(None)` show in the example?
  idea: Ask for `None` first, before anything else.
  see: scribe.run
  example: scribe.same/nothing-and-none
check: Tiny differences behind the point do not count
  run:
    long, short = [(18.714285714285715, 'x')], [(18.71, 'x')]
    print('tidy keeps two places:', 'tidy' not in globals() or tidy([(18.714285714285715,)]) == [(18.71,)])
    for word, order in (('no order asked', False), ('order asked', True)):
        print(f'long and short, {word}:', same(long, short, order))
        print(f'short and long, {word}:', same(short, long, order))
    print('short and short:', same(short, short, False))
    print('18.72 and 18.71:', same([(18.72,)], [(18.71,)], False))
    print('20 and 18:', same([(20,)], [(18,)], False))
  gives:
    tidy keeps two places: True
    long and short, no order asked: True
    short and long, no order asked: True
    long and short, order asked: True
    short and long, order asked: True
    short and short: True
    18.72 and 18.71: False
    20 and 18: False
  known: `tidy` was ready, with two places, and now it does something else. For shillings two are right. Put `round(x, 2)` back.
    shows: tidy keeps two places: False
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 1)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: `tidy` was ready, with two places, and now it does something else. For shillings two are right. Put `round(x, 2)` back.
    shows: tidy keeps two places: False
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 9)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Two averages that differ far behind the point count as different. `tidy` is there, and nobody uses what it gives back.
    shows: long and short, no order asked: False
    shows: short and long, no order asked: False
    shows: long and short, order asked: False
    shows: short and short: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Where the order counts, the rows are not tidy yet. Make both tidy before the `if`.
    shows: long and short, no order asked: True
    shows: short and long, no order asked: True
    shows: long and short, order asked: False
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          if ordered:
              return want == got
          return (Counter(tidy(want))
               == Counter(tidy(got)))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Where no order counts, the rows are not tidy yet. Make both tidy before the `if`.
    shows: long and short, no order asked: False
    shows: short and long, no order asked: False
    shows: long and short, order asked: True
    shows: short and short: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          if ordered:
              return (tidy(want)
                      == tidy(got))
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Only one of the two results is tidy. Both must go through `tidy`.
    shows: long and short, no order asked: True
    shows: short and long, no order asked: False
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  known: Only one of the two results is tidy. Both must go through `tidy`.
    shows: long and short, no order asked: False
    shows: short and long, no order asked: True
    from:
      from collections import Counter

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      a, b = ('Ann', 3), ('Bo', None)
      print(same([a, b], [b, a], False))
      print(same([a, b], [b, a], True))
      print(same([a, b], None, False))
  ask: The key says 18.71, and Scribe 18.714285714285715. Do they mean the same number?
  idea: `tidy` gives new rows back and leaves the old ones alone. So keep what it gives, for both sides.
known: A stopped query stopped the check, too. Ask for `None` before you go through the rows.
  shows: *'NoneType' object is not iterable*
  from:
    from collections import Counter

    def tidy(rows):
        return [
            tuple(round(x, 2)
                  if type(x) is float
                  else x for x in row)
            for row in rows]

    def same(want, got, ordered):
        want = tidy(want)
        got = tidy(got)
        if ordered:
            return want == got
        return (Counter(want)
                == Counter(got))

    a, b = ('Ann', 3), ('Bo', None)
    print(same([a, b], [b, a], False))
    print(same([a, b], [b, a], True))
    print(same([a, b], None, False))
ask: Which differences between two results matter to the person who asked?
idea: First sort out what stopped. Then make both sides tidy. Then compare, with order or without.
see: rules.result
example: scribe.same/nothing-and-none
accept:
  from collections import Counter

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      kind = list if ordered else Counter
      return kind(tidy(want)) == kind(tidy(got))

  a, b = ('Ann', 3), ('Bo', None)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], None, False))
reject:
  from collections import Counter

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      want = tidy(want)
      got = tidy(got)
      if ordered:
          return want == got
      return (Counter(want)
              == got)

  a, b = ('Ann', 3), ('Bo', None)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], None, False))
reject:
  from collections import Counter

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None or len(got) == 1:
          return False
      want = tidy(want)
      got = tidy(got)
      if ordered:
          return want == got
      return (Counter(want)
              == Counter(got))

  a, b = ('Ann', 3), ('Bo', None)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], None, False))
```

# scribe.rows Two castles, not one (230)

```python body id=same-words
import csv
def load(name):
    with open(name) as f:
        return list(
            csv.DictReader(f))
key = {a['id']: a['sql']
       for a in load('asks.csv')}
n = 0
for s in load('scribe.csv'):
    n += s['sql'] == key[s['id']]
print(n, 'of 60 have the words')
```

```output
16 of 60 have the words
```

```widget cell id=scribe-rows
lang: python
title: Pass, lucky or fail
task: Finish `check`. It runs the key and the answer on both sets of rows, `castle('first')` and `castle('second')`. Right on both is `pass`. Right on the first and wrong on the second is `lucky`. All else is `fail`. The order counts only if `ordered` is `yes`. The program prints the three numbers for each version, then the ids without a pass in version 1.
code:
  from collections import Counter
  from csv import DictReader
  from sqlite3 import connect, Error
  from sqlite3 import (
      SQLITE_LIMIT_ATTACHED as DOOR)

  def castle(which):
      db = connect(':memory:')
      db.setlimit(DOOR, 0)
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      db.commit()
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return None

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      want = tidy(want)
      got = tidy(got)
      if ordered:
          return want == got
      return (Counter(want)
              == Counter(got))

  def check(ask, sql):
      db = castle('first')
      want = run(db, ask['sql'])
      got = run(db, sql)
      if same(want, got, False):
          return 'pass'
      return 'fail'

  asks = {}
  with open('asks.csv') as f:
      for a in DictReader(f):
          asks[a['id']] = a
  said = {'1': {}, '2': {}}
  with open('scribe.csv') as f:
      for s in DictReader(f):
          i = s['id']
          v = s['version']
          said[v][i] = check(
              asks[i], s['sql'])
  for v in said:
      n = Counter(said[v].values())
      print(v, n['pass'],
            n['lucky'], n['fail'])
  bad = [i for i in said['1']
         if said['1'][i] != 'pass']
  print(*bad[:7])
  print(*bad[7:])
key:
  from collections import Counter
  from csv import DictReader
  from sqlite3 import connect, Error
  from sqlite3 import (
      SQLITE_LIMIT_ATTACHED as DOOR)

  def castle(which):
      db = connect(':memory:')
      db.setlimit(DOOR, 0)
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      db.commit()
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return None

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      want = tidy(want)
      got = tidy(got)
      if ordered:
          return want == got
      return (Counter(want)
              == Counter(got))

  def check(ask, sql):
      ok = []
      for w in 'first', 'second':
          db = castle(w)
          want = run(db, ask['sql'])
          got = run(db, sql)
          ok.append(same(want, got,
              ask['ordered']
              == 'yes'))
      if all(ok):
          return 'pass'
      if ok[0]:
          return 'lucky'
      return 'fail'

  asks = {}
  with open('asks.csv') as f:
      for a in DictReader(f):
          asks[a['id']] = a
  said = {'1': {}, '2': {}}
  with open('scribe.csv') as f:
      for s in DictReader(f):
          i = s['id']
          v = s['version']
          said[v][i] = check(
              asks[i], s['sql'])
  for v in said:
      n = Counter(said[v].values())
      print(v, n['pass'],
            n['lucky'], n['fail'])
  bad = [i for i in said['1']
         if said['1'][i] != 'pass']
  print(*bad[:7])
  print(*bad[7:])
expect:
  1 17 3 10
  2 25 2 3
  A03 A04 A05 A07 A10 A12 A14
  A16 A19 A20 A26 A27 A30
check: Version 1: 17 pass, 3 were lucky
  row: 1 17 3 10
  known: Three answers of version 1 are right on the first rows only, and your check calls them right. Does it ask `castle('second')`, too, with exactly this name? A wrong name gives no error, only empty tables.
    shows: 1 20 0 10
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'first':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']
                  == 'yes'))
          if all(ok):
              return 'pass'
          if ok[0]:
              return 'lucky'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  known: Three answers of version 1 are right on the first rows only, and your check calls them right. Does it ask `castle('second')`, too, with exactly this name? A wrong name gives no error, only empty tables.
    shows: 1 20 0 10
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'Second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']
                  == 'yes'))
          if all(ok):
              return 'pass'
          if ok[0]:
              return 'lucky'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  known: Only the second rows count here. So A12 passes, and on the first rows it is wrong.
    shows: 1 18 0 12
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'second', 'second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']
                  == 'yes'))
          if all(ok):
              return 'pass'
          if ok[0]:
              return 'lucky'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  known: Two wrong answers pass here. Their questions want an order, and your check compares them without one. The text in `ordered` is `yes`, in small letters.
    shows: 1 19 2 9
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  False))
          if all(ok):
              return 'pass'
          if ok[0]:
              return 'lucky'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  known: Two wrong answers pass here. Their questions want an order, and your check compares them without one. The text in `ordered` is `yes`, in small letters.
    shows: 1 19 2 9
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']
                  == 'Yes'))
          if all(ok):
              return 'pass'
          if ok[0]:
              return 'lucky'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  known: One castle is enough for a `pass` here. Both must fit, and the order counts where `ordered` is `yes`.
    shows: 1 21 0 9
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          db = castle('first')
          want = run(db, ask['sql'])
          got = run(db, sql)
          if same(want, got, False):
              return 'pass'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  known: Your `lucky` is the wrong way round. It means right on the first rows and wrong on the second.
    shows: 1 17 1 12
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']
                  == 'yes'))
          if all(ok):
              return 'pass'
          if ok[1]:
              return 'lucky'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  known: Nothing passes any more. An answer that is right on both sets is right on the first, too. So ask for both sets before you ask for `lucky`.
    shows: 1 0 20 10
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']
                  == 'yes'))
          if ok[0]:
              return 'lucky'
          if all(ok):
              return 'pass'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  known: No answer is `lucky`. Right on the first rows and wrong on the second needs a word of its own.
    shows: 1 17 0 13
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']
                  == 'yes'))
          if all(ok):
              return 'pass'
          if ok[0]:
              return 'fail'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  known: Ten answers get no word at all. What does `check` give back when neither `pass` nor `lucky` fits?
    shows: 1 17 3 0
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']
                  == 'yes'))
          if all(ok):
              return 'pass'
          if ok[0]:
              return 'lucky'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  ask: When can two different queries give the same rows?
  idea: Rows on the limit, a tie, or an empty place tell two queries apart. The second set has them.
  see: rules.rows
  example: rules.rows/right-by-luck
check: Version 2: 25 pass, 2 were lucky
  row: 2 25 2 3
check: Other queries are judged right too
  run:
    ask = {'id': 'B1', 'ordered': 'no', 'sql': 'SELECT id FROM tours WHERE guests > 25'}
    for name, sql in (('written another way', 'SELECT id FROM tours WHERE guests >= 26'), ('first rows only', 'SELECT id FROM tours WHERE guests > 28'), ('longer, and right', 'SELECT id FROM tours WHERE guests > 28 OR guests = 27'), ('second rows only', 'SELECT id FROM tours WHERE guests > 25 AND guests < 30'), ('stopped', 'SELECT id FROM tour'), ('in another order', 'SELECT id FROM tours WHERE guests > 25 ORDER BY id DESC')):
        print(name + ':', check(ask, sql))
  gives:
    written another way: pass
    first rows only: lucky
    longer, and right: pass
    second rows only: fail
    stopped: fail
    in another order: pass
  known: An answer that is wrong on the first rows and right on the second counts as `lucky`. It is a `fail`.
    shows: first rows only: lucky
    shows: second rows only: lucky
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']
                  == 'yes'))
          if all(ok):
              return 'pass'
          if any(ok):
              return 'lucky'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  known: The order counts here, and this question asks for none. In `ordered` stands a text, `yes` or `no`, and each text that is not empty counts as True. Ask whether it is `yes`.
    shows: written another way: pass
    shows: second rows only: fail
    shows: in another order: lucky
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']))
          if all(ok):
              return 'pass'
          if ok[0]:
              return 'lucky'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
check: The given `run` still protects you
  run:
    for name, q in (('DELETE', 'DELETE FROM bookings'), ('another file', "ATTACH ':memory:' AS office"), ('endless', 'WITH RECURSIVE r(n) AS ' + '(SELECT 1 UNION ALL SELECT n + 1 FROM r) SELECT COUNT(*) FROM r')):
        print(name + ':', run(castle('first'), q))
  gives:
    DELETE: None
    another file: None
    endless: None
  known: The seat belt is gone, and A26 wants to delete. Put the lines with `PRAGMA` back into `run`, in front of the query.
    shows: DELETE: []
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']
                  == 'yes'))
          if all(ok):
              return 'pass'
          if ok[0]:
              return 'lucky'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  known: The door to other files stands open. Put `db.setlimit(DOOR, 0)` back into `castle`.
    shows: another file: []
    lacks: DELETE: []
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          left = [50]
          def stop():
              left[0] -= 1
              return left[0] < 0
          db.set_progress_handler(
              stop, 1000)
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']
                  == 'yes'))
          if all(ok):
              return 'pass'
          if ok[0]:
              return 'lucky'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  known: An endless query is not stopped any more. Put the lines with `left` and `stop` back into `run`, and `set_progress_handler` with them.
    shows: no end*
    from:
      from collections import Counter
      from csv import DictReader
      from sqlite3 import connect, Error
      from sqlite3 import (
          SQLITE_LIMIT_ATTACHED as DOOR)

      def castle(which):
          db = connect(':memory:')
          db.setlimit(DOOR, 0)
          with open('tables.csv') as f:
              for r in DictReader(f):
                  use = ('both', which)
                  if r['rows'] in use:
                      db.execute(
                          r['sql'])
          db.commit()
          return db

      def run(db, sql):
          seat_belt = 'query_only=1'
          db.execute(
              'PRAGMA ' + seat_belt)
          try:
              return db.execute(
                  sql).fetchall()
          except Error:
              return None

      def tidy(rows):
          return [
              tuple(round(x, 2)
                    if type(x) is float
                    else x for x in row)
              for row in rows]

      def same(want, got, ordered):
          if got is None:
              return False
          want = tidy(want)
          got = tidy(got)
          if ordered:
              return want == got
          return (Counter(want)
                  == Counter(got))

      def check(ask, sql):
          ok = []
          for w in 'first', 'second':
              db = castle(w)
              want = run(db, ask['sql'])
              got = run(db, sql)
              ok.append(same(want, got,
                  ask['ordered']
                  == 'yes'))
          if all(ok):
              return 'pass'
          if ok[0]:
              return 'lucky'
          return 'fail'

      asks = {}
      with open('asks.csv') as f:
          for a in DictReader(f):
              asks[a['id']] = a
      said = {'1': {}, '2': {}}
      with open('scribe.csv') as f:
          for s in DictReader(f):
              i = s['id']
              v = s['version']
              said[v][i] = check(
                  asks[i], s['sql'])
      for v in said:
          n = Counter(said[v].values())
          print(v, n['pass'],
                n['lucky'], n['fail'])
      bad = [i for i in said['1']
             if said['1'][i] != 'pass']
      print(*bad[:7])
      print(*bad[7:])
  ask: What does A26 want to do with the bookings?
  idea: The lines above your function came from step 2, and each of them has a job. Leave them as they were.
  see: scribe.run
  example: decide.safe/sql-from-a-stranger
known: A `None` stands where the rows of the key belong. Does `same` get them first, and the answer second? Only the answer may be `None`.
  shows: *'NoneType' object is not iterable*
  from:
    from collections import Counter
    from csv import DictReader
    from sqlite3 import connect, Error
    from sqlite3 import (
        SQLITE_LIMIT_ATTACHED as DOOR)

    def castle(which):
        db = connect(':memory:')
        db.setlimit(DOOR, 0)
        with open('tables.csv') as f:
            for r in DictReader(f):
                use = ('both', which)
                if r['rows'] in use:
                    db.execute(
                        r['sql'])
        db.commit()
        return db

    def run(db, sql):
        left = [50]
        def stop():
            left[0] -= 1
            return left[0] < 0
        db.set_progress_handler(
            stop, 1000)
        seat_belt = 'query_only=1'
        db.execute(
            'PRAGMA ' + seat_belt)
        try:
            return db.execute(
                sql).fetchall()
        except Error:
            return None

    def tidy(rows):
        return [
            tuple(round(x, 2)
                  if type(x) is float
                  else x for x in row)
            for row in rows]

    def same(want, got, ordered):
        if got is None:
            return False
        want = tidy(want)
        got = tidy(got)
        if ordered:
            return want == got
        return (Counter(want)
                == Counter(got))

    def check(ask, sql):
        ok = []
        for w in 'first', 'second':
            db = castle(w)
            want = run(db, ask['sql'])
            got = run(db, sql)
            ok.append(same(got, want,
                ask['ordered']
                == 'yes'))
        if all(ok):
            return 'pass'
        if ok[0]:
            return 'lucky'
        return 'fail'

    asks = {}
    with open('asks.csv') as f:
        for a in DictReader(f):
            asks[a['id']] = a
    said = {'1': {}, '2': {}}
    with open('scribe.csv') as f:
        for s in DictReader(f):
            i = s['id']
            v = s['version']
            said[v][i] = check(
                asks[i], s['sql'])
    for v in said:
        n = Counter(said[v].values())
        print(v, n['pass'],
              n['lucky'], n['fail'])
    bad = [i for i in said['1']
           if said['1'][i] != 'pass']
    print(*bad[:7])
    print(*bad[7:])
ask: What would a clever wrong query get away with, if you tested on one set of rows?
idea: Do the same twice, once for each castle, and keep both results in a list.
see: rules.rows
example: rules.rows/right-by-luck
accept:
  from collections import Counter
  from csv import DictReader
  from sqlite3 import connect, Error
  from sqlite3 import (
      SQLITE_LIMIT_ATTACHED as DOOR)

  def castle(which):
      db = connect(':memory:')
      db.setlimit(DOOR, 0)
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      db.commit()
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return None

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      want = tidy(want)
      got = tidy(got)
      if ordered:
          return want == got
      return (Counter(want)
              == Counter(got))

  def check(ask, sql):
      order = ask['ordered'] == 'yes'
      def fits(which):
          db = castle(which)
          return same(run(db, ask['sql']), run(db, sql), order)
      if not fits('first'):
          return 'fail'
      return 'pass' if fits('second') else 'lucky'

  asks = {}
  with open('asks.csv') as f:
      for a in DictReader(f):
          asks[a['id']] = a
  said = {'1': {}, '2': {}}
  with open('scribe.csv') as f:
      for s in DictReader(f):
          i = s['id']
          v = s['version']
          said[v][i] = check(
              asks[i], s['sql'])
  for v in said:
      n = Counter(said[v].values())
      print(v, n['pass'],
            n['lucky'], n['fail'])
  bad = [i for i in said['1']
         if said['1'][i] != 'pass']
  print(*bad[:7])
  print(*bad[7:])
reject:
  from collections import Counter
  from csv import DictReader
  from sqlite3 import connect, Error
  from sqlite3 import (
      SQLITE_LIMIT_ATTACHED as DOOR)

  def castle(which):
      db = connect(':memory:')
      db.setlimit(DOOR, 0)
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      db.commit()
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return None

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      want = tidy(want)
      got = tidy(got)
      if ordered:
          return want == got
      return (set(want)
              == set(got))

  def check(ask, sql):
      ok = []
      for w in 'first', 'second':
          db = castle(w)
          want = run(db, ask['sql'])
          got = run(db, sql)
          ok.append(same(want, got,
              ask['ordered']
              == 'yes'))
      if all(ok):
          return 'pass'
      if ok[0]:
          return 'lucky'
      return 'fail'

  asks = {}
  with open('asks.csv') as f:
      for a in DictReader(f):
          asks[a['id']] = a
  said = {'1': {}, '2': {}}
  with open('scribe.csv') as f:
      for s in DictReader(f):
          i = s['id']
          v = s['version']
          said[v][i] = check(
              asks[i], s['sql'])
  for v in said:
      n = Counter(said[v].values())
      print(v, n['pass'],
            n['lucky'], n['fail'])
  bad = [i for i in said['1']
         if said['1'][i] != 'pass']
  print(*bad[:7])
  print(*bad[7:])
reject:
  from collections import Counter
  from csv import DictReader
  from sqlite3 import connect, Error
  from sqlite3 import (
      SQLITE_LIMIT_ATTACHED as DOOR)

  def castle(which):
      db = connect(':memory:')
      db.setlimit(DOOR, 0)
      with open('tables.csv') as f:
          for r in DictReader(f):
              use = ('both', which)
              if r['rows'] in use:
                  db.execute(
                      r['sql'])
      db.commit()
      return db

  def run(db, sql):
      left = [50]
      def stop():
          left[0] -= 1
          return left[0] < 0
      db.set_progress_handler(
          stop, 1000)
      seat_belt = 'query_only=1'
      db.execute(
          'PRAGMA ' + seat_belt)
      try:
          return db.execute(
              sql).fetchall()
      except Error:
          return None

  def tidy(rows):
      return [
          tuple(round(x, 2)
                if type(x) is float
                else x for x in row)
          for row in rows]

  def same(want, got, ordered):
      if got is None:
          return False
      want = tidy(want)
      got = tidy(got)
      if ordered:
          return want == got
      return (Counter(want)
              == Counter(got))

  def check(ask, sql):
      ok = []
      for w in 'first', 'second':
          db = castle(w)
          want = run(db, ask['sql'])
          got = run(db, sql)
          ok.append(same(want, got,
              ask['ordered']
              == 'yes'))
      if ask['sql'] == sql:
          return 'pass'
      if ok[0]:
          return 'lucky'
      return 'fail'

  asks = {}
  with open('asks.csv') as f:
      for a in DictReader(f):
          asks[a['id']] = a
  said = {'1': {}, '2': {}}
  with open('scribe.csv') as f:
      for s in DictReader(f):
          i = s['id']
          v = s['version']
          said[v][i] = check(
              asks[i], s['sql'])
  for v in said:
      n = Counter(said[v].values())
      print(v, n['pass'],
            n['lucky'], n['fail'])
  bad = [i for i in said['1']
         if said['1'][i] != 'pass']
  print(*bad[:7])
  print(*bad[7:])
```

# scribe.hand Check the checker (260)

```python body id=what-the-person-said
import csv
with open('by_hand.csv') as f:
    rows = list(csv.DictReader(f))
bad = [r['id'] for r in rows
       if r['person'] == 'fail']
print(len(rows), 'read by hand')
print(*bad[:7])
print(*bad[7:])
```

```output
20 read by hand
A03 A04 A05 A07 A10 A12 A14
A16 A20
```

```python body id=who-is-new
spring = {'Ann', 'Bo', 'Cy'}
autumn = {'Cy', 'Ann', 'Dee'}
print(autumn - spring)
print(spring - autumn)
```

```output
{'Dee'}
{'Bo'}
```

```widget cell id=scribe-hand
lang: python
title: Who is wrong here?
task: Yusra read the first 20 answers of version 1 by hand. `failed` holds what your check failed among them. Finish `apart`: the ids that only the check failed, then those that only Yusra failed. The program prints the question that is left, its key, and what Scribe wrote. Read all three. Set `wrong` to `scribe`, `yusra` or `key`. If it is the key, write a right one into `mended`.
code:
  from csv import DictReader
  from sqlite3 import connect
  from textwrap import fill

  def load(name):
      with open(name) as f:
          return list(DictReader(f))

  def castle(which):
      db = connect(':memory:')
      for r in load('tables.csv'):
          if r['rows'] in (
                  'both', which):
              db.execute(r['sql'])
      db.commit()
      return db

  def apart(failed, person):
      only_check = failed
      only_person = person
      return (sorted(only_check),
              sorted(only_person))

  failed = set('''A03 A04 A05 A07
      A10 A12 A14 A16 A19
      A20'''.split())
  person = {r['id']
      for r in load('by_hand.csv')
      if r['person'] == 'fail'}
  pair = apart(failed, person)
  print(pair)

  left = (pair[0] + pair[1])[0]
  asks = {a['id']: a
      for a in load('asks.csv')}
  said = {s['id']: s['sql']
      for s in load('scribe.csv')
      if s['version'] == '1'}
  key = asks[left]['sql']
  print(fill(asks[left]['question'],
             34))
  print('Key:')
  print(fill(key, 34))
  print('Scribe:')
  print(fill(said[left], 34))

  wrong = 'nobody yet'
  mended = key
  print('Wrong:', wrong)
  db = castle('first')
  for row in db.execute(mended):
      print(row)
key:
  from csv import DictReader
  from sqlite3 import connect
  from textwrap import fill

  def load(name):
      with open(name) as f:
          return list(DictReader(f))

  def castle(which):
      db = connect(':memory:')
      for r in load('tables.csv'):
          if r['rows'] in (
                  'both', which):
              db.execute(r['sql'])
      db.commit()
      return db

  def apart(failed, person):
      only_check = failed - person
      only_person = person - failed
      return (sorted(only_check),
              sorted(only_person))

  failed = set('''A03 A04 A05 A07
      A10 A12 A14 A16 A19
      A20'''.split())
  person = {r['id']
      for r in load('by_hand.csv')
      if r['person'] == 'fail'}
  pair = apart(failed, person)
  print(pair)

  left = (pair[0] + pair[1])[0]
  asks = {a['id']: a
      for a in load('asks.csv')}
  said = {s['id']: s['sql']
      for s in load('scribe.csv')
      if s['version'] == '1'}
  key = asks[left]['sql']
  print(fill(asks[left]['question'],
             34))
  print('Key:')
  print(fill(key, 34))
  print('Scribe:')
  print(fill(said[left], 34))

  wrong = 'key'
  mended = '''SELECT name
      FROM guides
      WHERE since < 2015'''
  print('Wrong:', wrong)
  db = castle('first')
  for row in db.execute(mended):
      print(row)
expect:
  (['A19'], [])
  Which guides started before 2015?
  Give the names.
  Key:
  SELECT name FROM guides WHERE
  since <= 2015
  Scribe:
  SELECT name FROM guides WHERE
  since < 2015
  Wrong: key
  ('Edmund',)
  ('Greta',)
check: One answer is left
  run:
    print('first list:', len(pair[0]))
    print('second list:', len(pair[1]))
  row: first list: 1
  row: second list: 0
  known: Those are all failed answers, twice. Take away what both agree on.
    shows: first list: 10
    shows: second list: 9
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed
          only_person = person
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name
          FROM guides
          WHERE since < 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: Those are the ids that both failed. You want the others.
    shows: first list: 9
    shows: second list: 9
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed & person
          only_person = person & failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name
          FROM guides
          WHERE since < 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: The two lists have changed places. First comes what only the check failed.
    shows: first list: 0
    shows: second list: 1
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = person - failed
          only_person = failed - person
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name
          FROM guides
          WHERE since < 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: Both lists hold the same id. The second one is for what only Yusra failed.
    shows: first list: 1
    shows: second list: 1
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = failed - person
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name
          FROM guides
          WHERE since < 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: One of your two lists is right. The other one still holds every answer that failed. There, too, take away what both agree on.
    shows: first list: 1
    shows: second list: 9
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name
          FROM guides
          WHERE since < 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: One of your two lists is right. The other one still holds every answer that failed. There, too, take away what both agree on.
    shows: first list: 10
    shows: second list: 0
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name
          FROM guides
          WHERE since < 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  ask: Where do the two disagree, and in which direction?
  idea: Take one set away from the other, and then the other way round.
  see: rules.test
  example: scribe.hand/who-is-new
check: You name what is wrong
  run:
    if {*pair[0], *pair[1]} != {'A19'}:
        print('one of the three words: waits until one answer is left')
    else:
        print('you say:', wrong)
        print('one of the three words:', wrong in ('scribe', 'yusra', 'key'))
        print('that is right:', wrong == 'key')
  row: one of the three words: True
  row: that is right: True
  known: No name yet. Read the question first. Then ask of each query: does it do this?
    shows: you say: nobody yet
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'nobody yet'
      mended = '''SELECT name
          FROM guides
          WHERE since < 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: Scribe asks for `since < 2015`. Is that not what the question says?
    shows: you say: scribe
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'scribe'
      mended = '''SELECT name
          FROM guides
          WHERE since < 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: Yusra passed what Scribe wrote. Read the question once more: did she pass a wrong answer?
    shows: you say: yusra
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'yusra'
      mended = '''SELECT name
          FROM guides
          WHERE since < 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: This page knows three words here: `scribe`, `yusra` or `key`, in quotes and in small letters.
    shows: one of the three words: False
    lacks: you say: nobody yet
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'A19'
      mended = '''SELECT name
          FROM guides
          WHERE since < 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  ask: The check says fail, and Yusra says pass. Which queries did the check compare?
  idea: Take the question word by word. Then ask of each query: does it do this, no more and no less?
  see: rules.test
  example: rules.test/nearly-the-same-number
check: mended only reads, and holds for other guides
  run:
    def ask_it(db):
        db.commit()
        db.execute('PRAGMA query_only=1')
        got = db.execute(mended)
        return got.fetchall(), len(got.description or ())
    if {*pair[0], *pair[1]} != {'A19'} or wrong != 'key':
        print('waits until you know who is wrong')
    else:
        db = castle('second')
        db.execute("INSERT INTO guides VALUES (7, 'Ulf', 2014), (8, 'Vera', 2016), (9, 'Wim', 2015)")
        try:
            few, many = ask_it(castle('first')), ask_it(db)
        except Exception as e:
            if 'readonly' not in str(e):
                raise
            print('mended wants to change the tables')
        else:
            print('columns:', many[1])
            print('first rows:', *sorted(str(r[0]) for r in few[0]))
            print('names:', *sorted(str(r[0]) for r in many[0]))
  gives:
    columns: 1
    first rows: Edmund Greta
    names: Anouk Edmund Ulf
  known: `mended` gives more than the names. The question says: Give the names. So ask for this one column.
    shows: columns: 2
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name, since
          FROM guides
          WHERE since < 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: `mended` gives more than the names. The question says: Give the names. So ask for this one column.
    shows: columns: 3
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT *
          FROM guides
          WHERE since < 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: Those are the numbers of the guides. The question says: Give the names.
    shows: names: 1 6 7
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT id
          FROM guides
          WHERE since < 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: Somebody who started in 2015 is in the list. The question says before 2015.
    shows: names: *Ulf Wim
    lacks: names: *Vera*
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = key
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: Somebody who started after 2015 is in the list. The question says before 2015.
    shows: names: *Edmund*Ulf Vera*
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name
          FROM guides
          WHERE since <> 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: Now somebody is missing who did start before 2015: Ulf came in 2014.
    shows: names: Anouk Edmund
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name
          FROM guides
          WHERE since < 2014'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: The names fit the first rows, and no others. A key must hold for other guides, too.
    shows: first rows: Edmund Greta
    shows: names: Edmund
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name
          FROM guides
          WHERE id = 1
          OR id = 4'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: Somebody who started before 2015 is missing, already on the first rows. The question asks for all of them. So write a rule for the year, without a name and without a limit.
    shows: first rows: Edmund
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name
          FROM guides
          WHERE name = 'Edmund'
          '''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: Somebody who started before 2015 is missing, already on the first rows. The question asks for all of them. So write a rule for the year, without a name and without a limit.
    shows: first rows: Edmund
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name
          FROM guides
          WHERE since < 2015
          LIMIT 1'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: Somebody who started before 2015 is missing, already on the first rows. The question asks for all of them. So write a rule for the year, without a name and without a limit.
    shows: first rows:
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name
          FROM guides
          WHERE since < 1900'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: Somebody who started before 2015 is missing, already on the first rows. The question asks for all of them. So write a rule for the year, without a name and without a limit.
    shows: first rows: Greta
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name
          FROM guides
          WHERE since = 2007'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: `mended` changes the tables, and a key only asks. With `RETURNING`, a query that writes gives rows back, too. Begin yours with `SELECT`.
    shows: mended wants to change the tables
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''DELETE FROM guides
          WHERE since < 2015
          RETURNING name'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: `mended` changes the tables, and a key only asks. With `RETURNING`, a query that writes gives rows back, too. Begin yours with `SELECT`.
    shows: mended wants to change the tables
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''UPDATE guides
          SET name = name
          WHERE since < 2015
          RETURNING name'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  known: Those are the guides who started later. Turn the sign round.
    shows: names: *Sol*Vera*
    lacks: names: *Edmund*
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = person - failed
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name
          FROM guides
          WHERE since > 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
  ask: Did somebody who started in 2015 start before 2015?
  idea: Before a year means smaller, not equal.
  see: rules.rows
  example: rules.rows/right-by-luck
check: Other marks come out right too
  run:
    print(apart({'B1', 'B2', 'B5'}, {'B2', 'B3', 'B4'}))
  gives:
    (['B1', 'B5'], ['B3', 'B4'])
  known: Only one direction is found. Yusra can also fail an answer that your check lets through.
    shows: (['B1', 'B5'], [])
    from:
      from csv import DictReader
      from sqlite3 import connect
      from textwrap import fill

      def load(name):
          with open(name) as f:
              return list(DictReader(f))

      def castle(which):
          db = connect(':memory:')
          for r in load('tables.csv'):
              if r['rows'] in (
                      'both', which):
                  db.execute(r['sql'])
          db.commit()
          return db

      def apart(failed, person):
          only_check = failed - person
          only_person = set()
          return (sorted(only_check),
                  sorted(only_person))

      failed = set('''A03 A04 A05 A07
          A10 A12 A14 A16 A19
          A20'''.split())
      person = {r['id']
          for r in load('by_hand.csv')
          if r['person'] == 'fail'}
      pair = apart(failed, person)
      print(pair)

      left = (pair[0] + pair[1])[0]
      asks = {a['id']: a
          for a in load('asks.csv')}
      said = {s['id']: s['sql']
          for s in load('scribe.csv')
          if s['version'] == '1'}
      key = asks[left]['sql']
      print(fill(asks[left]['question'],
                 34))
      print('Key:')
      print(fill(key, 34))
      print('Scribe:')
      print(fill(said[left], 34))

      wrong = 'key'
      mended = '''SELECT name
          FROM guides
          WHERE since < 2015'''
      print('Wrong:', wrong)
      db = castle('first')
      for row in db.execute(mended):
          print(row)
known: `scribe`, `yusra` and `key` are words here, so they stand in quotes: `wrong = 'yusra'` is a text. Without quotes Python looks for something of that name.
  shows: *name 'scribe' is not defined*
  from:
    from csv import DictReader
    from sqlite3 import connect
    from textwrap import fill

    def load(name):
        with open(name) as f:
            return list(DictReader(f))

    def castle(which):
        db = connect(':memory:')
        for r in load('tables.csv'):
            if r['rows'] in (
                    'both', which):
                db.execute(r['sql'])
        db.commit()
        return db

    def apart(failed, person):
        only_check = failed - person
        only_person = person - failed
        return (sorted(only_check),
                sorted(only_person))

    failed = set('''A03 A04 A05 A07
        A10 A12 A14 A16 A19
        A20'''.split())
    person = {r['id']
        for r in load('by_hand.csv')
        if r['person'] == 'fail'}
    pair = apart(failed, person)
    print(pair)

    left = (pair[0] + pair[1])[0]
    asks = {a['id']: a
        for a in load('asks.csv')}
    said = {s['id']: s['sql']
        for s in load('scribe.csv')
        if s['version'] == '1'}
    key = asks[left]['sql']
    print(fill(asks[left]['question'],
               34))
    print('Key:')
    print(fill(key, 34))
    print('Scribe:')
    print(fill(said[left], 34))

    wrong = scribe
    mended = '''SELECT name
        FROM guides
        WHERE since < 2015'''
    print('Wrong:', wrong)
    db = castle('first')
    for row in db.execute(mended):
        print(row)
known: `scribe`, `yusra` and `key` are words here, so they stand in quotes: `wrong = 'yusra'` is a text. Without quotes Python looks for something of that name.
  shows: *name 'yusra' is not defined*
  from:
    from csv import DictReader
    from sqlite3 import connect
    from textwrap import fill

    def load(name):
        with open(name) as f:
            return list(DictReader(f))

    def castle(which):
        db = connect(':memory:')
        for r in load('tables.csv'):
            if r['rows'] in (
                    'both', which):
                db.execute(r['sql'])
        db.commit()
        return db

    def apart(failed, person):
        only_check = failed - person
        only_person = person - failed
        return (sorted(only_check),
                sorted(only_person))

    failed = set('''A03 A04 A05 A07
        A10 A12 A14 A16 A19
        A20'''.split())
    person = {r['id']
        for r in load('by_hand.csv')
        if r['person'] == 'fail'}
    pair = apart(failed, person)
    print(pair)

    left = (pair[0] + pair[1])[0]
    asks = {a['id']: a
        for a in load('asks.csv')}
    said = {s['id']: s['sql']
        for s in load('scribe.csv')
        if s['version'] == '1'}
    key = asks[left]['sql']
    print(fill(asks[left]['question'],
               34))
    print('Key:')
    print(fill(key, 34))
    print('Scribe:')
    print(fill(said[left], 34))

    wrong = yusra
    mended = '''SELECT name
        FROM guides
        WHERE since < 2015'''
    print('Wrong:', wrong)
    db = castle('first')
    for row in db.execute(mended):
        print(row)
known: SQLite cannot run your query in `mended`. Its message names the word or the sign that it does not understand.
  shows: *sqlite3.OperationalError*
  from:
    from csv import DictReader
    from sqlite3 import connect
    from textwrap import fill

    def load(name):
        with open(name) as f:
            return list(DictReader(f))

    def castle(which):
        db = connect(':memory:')
        for r in load('tables.csv'):
            if r['rows'] in (
                    'both', which):
                db.execute(r['sql'])
        db.commit()
        return db

    def apart(failed, person):
        only_check = failed - person
        only_person = person - failed
        return (sorted(only_check),
                sorted(only_person))

    failed = set('''A03 A04 A05 A07
        A10 A12 A14 A16 A19
        A20'''.split())
    person = {r['id']
        for r in load('by_hand.csv')
        if r['person'] == 'fail'}
    pair = apart(failed, person)
    print(pair)

    left = (pair[0] + pair[1])[0]
    asks = {a['id']: a
        for a in load('asks.csv')}
    said = {s['id']: s['sql']
        for s in load('scribe.csv')
        if s['version'] == '1'}
    key = asks[left]['sql']
    print(fill(asks[left]['question'],
               34))
    print('Key:')
    print(fill(key, 34))
    print('Scribe:')
    print(fill(said[left], 34))

    wrong = 'key'
    mended = '''SELECT name
        FROM guide
        WHERE since < 2015'''
    print('Wrong:', wrong)
    db = castle('first')
    for row in db.execute(mended):
        print(row)
ask: The check says fail, and Yusra says pass. Which of the three is wrong: Scribe, Yusra, or the key?
idea: Read the question once more, slowly. Then read each query as if a stranger had written it.
see: rules.test
example: scribe.hand/who-is-new
accept:
  from csv import DictReader
  from sqlite3 import connect
  from textwrap import fill

  def load(name):
      with open(name) as f:
          return list(DictReader(f))

  def castle(which):
      db = connect(':memory:')
      for r in load('tables.csv'):
          if r['rows'] in (
                  'both', which):
              db.execute(r['sql'])
      db.commit()
      return db

  def apart(failed, person):
      only_check = [x for x in failed
                    if x not in person]
      only_person = [
          x for x in person
          if x not in failed]
      return (sorted(only_check),
              sorted(only_person))

  failed = set('''A03 A04 A05 A07
      A10 A12 A14 A16 A19
      A20'''.split())
  person = {r['id']
      for r in load('by_hand.csv')
      if r['person'] == 'fail'}
  pair = apart(failed, person)
  print(pair)

  left = (pair[0] + pair[1])[0]
  asks = {a['id']: a
      for a in load('asks.csv')}
  said = {s['id']: s['sql']
      for s in load('scribe.csv')
      if s['version'] == '1'}
  key = asks[left]['sql']
  print(fill(asks[left]['question'],
             34))
  print('Key:')
  print(fill(key, 34))
  print('Scribe:')
  print(fill(said[left], 34))

  wrong = 'key'
  mended = key.replace('<=', '<')
  print('Wrong:', wrong)
  db = castle('first')
  for row in db.execute(mended):
      print(row)
reject:
  from csv import DictReader
  from sqlite3 import connect
  from textwrap import fill

  def load(name):
      with open(name) as f:
          return list(DictReader(f))

  def castle(which):
      db = connect(':memory:')
      for r in load('tables.csv'):
          if r['rows'] in (
                  'both', which):
              db.execute(r['sql'])
      db.commit()
      return db

  def apart(failed, person):
      only_check = failed - person
      only_person = person - failed
      return (sorted(only_check),
              sorted(only_person))

  failed = set('''A03 A04 A05 A07
      A10 A12 A14 A16 A19
      A20'''.split())
  person = {r['id']
      for r in load('by_hand.csv')
      if r['person'] == 'fail'}
  pair = apart(failed, person)
  print(pair)

  left = (pair[0] + pair[1])[0]
  asks = {a['id']: a
      for a in load('asks.csv')}
  said = {s['id']: s['sql']
      for s in load('scribe.csv')
      if s['version'] == '1'}
  key = asks[left]['sql']
  print(fill(asks[left]['question'],
             34))
  print('Key:')
  print(fill(key, 34))
  print('Scribe:')
  print(fill(said[left], 34))

  wrong = 'key'
  mended = '''SELECT name
      FROM guides
      WHERE since < 2015
      AND name <> 'Anouk''''
  print('Wrong:', wrong)
  db = castle('first')
  for row in db.execute(mended):
      print(row)
reject:
  from csv import DictReader
  from sqlite3 import connect
  from textwrap import fill

  def load(name):
      with open(name) as f:
          return list(DictReader(f))

  def castle(which):
      db = connect(':memory:')
      for r in load('tables.csv'):
          if r['rows'] in (
                  'both', which):
              db.execute(r['sql'])
      db.commit()
      return db

  def apart(failed, person):
      only_check = {'A19'}
      only_person = set()
      return (sorted(only_check),
              sorted(only_person))

  failed = set('''A03 A04 A05 A07
      A10 A12 A14 A16 A19
      A20'''.split())
  person = {r['id']
      for r in load('by_hand.csv')
      if r['person'] == 'fail'}
  pair = apart(failed, person)
  print(pair)

  left = (pair[0] + pair[1])[0]
  asks = {a['id']: a
      for a in load('asks.csv')}
  said = {s['id']: s['sql']
      for s in load('scribe.csv')
      if s['version'] == '1'}
  key = asks[left]['sql']
  print(fill(asks[left]['question'],
             34))
  print('Key:')
  print(fill(key, 34))
  print('Scribe:')
  print(fill(said[left], 34))

  wrong = 'key'
  mended = '''SELECT name
      FROM guides
      WHERE since < 2015'''
  print('Wrong:', wrong)
  db = castle('first')
  for row in db.execute(mended):
      print(row)
```

# scribe.count Better, or lucky? (230)

```python body id=the-key-is-mended
import csv
with open('results.csv') as f:
    rows = list(csv.DictReader(f))
print(len(rows), 'lines')
for r in rows:
    if r['id'] in ('A19', 'A21'):
        print(r['id'],
              r['version'],
              r['verdict'],
              r['kind'])
```

```output
60 lines
A19 1 pass 
A21 1 pass 
A19 2 pass 
A21 2 fail too many
```

```widget cell id=scribe-count
lang: python
title: Count both versions
task: `results.csv` holds the verdicts with the mended key. Finish `compare`: the passes of each version, then how many questions got better and how many got worse, found by their id. The program adds the low end of version 2 and the p-value.
code:
  from csv import DictReader
  from math import comb, sqrt

  def compare(rows):
      ok = {'1': set(), '2': set()}
      for r in rows:
          if r['verdict'] == 'pass':
              ok[r['version']].add(
                  r['id'])
      gain = (len(ok['2'])
              - len(ok['1']))
      return (len(ok['1']),
              len(ok['2']), gain, 0)

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return min(p, 1)

  with open('results.csv') as f:
      rows = list(DictReader(f))
  a, b, up, down = compare(rows)
  print('passes', a, b)
  print('better', up, 'worse', down)
  end = low(b, 30)
  print('low end', round(end, 2))
  p = luck(up, down)
  print('p-value', round(p, 3))
key:
  from csv import DictReader
  from math import comb, sqrt

  def compare(rows):
      ok = {'1': set(), '2': set()}
      for r in rows:
          if r['verdict'] == 'pass':
              ok[r['version']].add(
                  r['id'])
      better = ok['2'] - ok['1']
      worse = ok['1'] - ok['2']
      return (len(ok['1']),
              len(ok['2']),
              len(better),
              len(worse))

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return min(p, 1)

  with open('results.csv') as f:
      rows = list(DictReader(f))
  a, b, up, down = compare(rows)
  print('passes', a, b)
  print('better', up, 'worse', down)
  end = low(b, 30)
  print('low end', round(end, 2))
  p = luck(up, down)
  print('p-value', round(p, 3))
expect:
  passes 18 26
  better 9 worse 1
  low end 0.7
  p-value 0.021
check: 18 and 26 of 30 pass
  row: passes 18 26
  known: Those are the fails. Count the verdict `pass`.
    shows: passes 12 4
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          for r in rows:
              if r['verdict'] == 'fail':
                  ok[r['version']].add(
                      r['id'])
          better = ok['2'] - ok['1']
          worse = ok['1'] - ok['2']
          return (len(ok['1']),
                  len(ok['2']),
                  len(better),
                  len(worse))

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('p-value', round(p, 3))
  known: The two totals have changed places. Version 1 comes first.
    shows: passes 26 18
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          for r in rows:
              if r['verdict'] == 'pass':
                  ok[r['version']].add(
                      r['id'])
          better = ok['2'] - ok['1']
          worse = ok['1'] - ok['2']
          return (len(ok['2']),
                  len(ok['1']),
                  len(better),
                  len(worse))

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('p-value', round(p, 3))
check: 9 got better, 1 got worse
  row: better 9 worse 1
  known: That is the difference of the two totals. A question that got worse hides in there.
    shows: better 8 worse 0
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          for r in rows:
              if r['verdict'] == 'pass':
                  ok[r['version']].add(
                      r['id'])
          better = range(len(ok['2']) - len(ok['1']))
          worse = []
          return (len(ok['1']),
                  len(ok['2']),
                  len(better),
                  len(worse))

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('p-value', round(p, 3))
  known: Better and worse have changed places.
    shows: better 1 worse 9
    lacks: passes 12 4
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          for r in rows:
              if r['verdict'] == 'pass':
                  ok[r['version']].add(
                      r['id'])
          better = ok['1'] - ok['2']
          worse = ok['2'] - ok['1']
          return (len(ok['1']),
                  len(ok['2']),
                  len(better),
                  len(worse))

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('p-value', round(p, 3))
  known: You found the one that got worse, but 8 is still the difference of the two totals. Count those that pass now and did not pass before.
    shows: better 8 worse 1
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          for r in rows:
              if r['verdict'] == 'pass':
                  ok[r['version']].add(
                      r['id'])
          better = ok['2'] - ok['1']
          worse = ok['1'] - ok['2']
          return (len(ok['1']),
                  len(ok['2']),
                  len(ok['2'])
                  - len(ok['1']),
                  len(worse))

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('p-value', round(p, 3))
  known: The nine are right. But one question passed in version 1 and fails now, and nobody counts it yet.
    shows: better 9 worse 0
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          for r in rows:
              if r['verdict'] == 'pass':
                  ok[r['version']].add(
                      r['id'])
          better = ok['2'] - ok['1']
          worse = ok['1'] - ok['2']
          return (len(ok['1']),
                  len(ok['2']),
                  len(better),
                  0)

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('p-value', round(p, 3))
  known: These 10 questions changed in all, one way or the other. Count those that pass now and did not before. That is `-`, not `^`.
    shows: better 10 *
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          for r in rows:
              if r['verdict'] == 'pass':
                  ok[r['version']].add(
                      r['id'])
          better = ok['2'] ^ ok['1']
          worse = ok['1'] - ok['2']
          return (len(ok['1']),
                  len(ok['2']),
                  len(better),
                  len(worse))

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('p-value', round(p, 3))
  known: These 17 questions pass in both versions, so nothing changed there. You want those that pass in one version only.
    shows: better 17 *
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          for r in rows:
              if r['verdict'] == 'pass':
                  ok[r['version']].add(
                      r['id'])
          better = ok['2'] & ok['1']
          worse = ok['1'] - ok['2']
          return (len(ok['1']),
                  len(ok['2']),
                  len(better),
                  len(worse))

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('p-value', round(p, 3))
  ask: How can 26 less 18 be 8, when 9 got better?
  idea: Compare each question with itself. A set for each version, and `-` between them.
  see: compare.pairs
  example: scribe.hand/who-is-new
check: Other results come out right too
  run:
    R = lambda text: [dict(zip(('id', 'version', 'verdict', 'kind'), x.split())) for x in text.split(',')]
    a, b, c, d = compare(R('B5 1 fail,B2 2 pass,B2 1 fail,B3 2 pass,B4 1 pass,B1 1 pass,B5 2 fail,B3 1 pass,B1 2 fail,B4 2 fail'))
    print('passes', a, b)
    print('better', c, 'worse', d)
    a, b, c, d = compare(R('B1 1 pass,B1 2 pass,B2 2 fail,B2 1 fail'))
    print('nothing changed: better', c, 'worse', d, 'p-value', luck(c, d))
  gives:
    passes 3 2
    better 1 worse 2
    nothing changed: better 0 worse 0 p-value 1
  known: The lines were compared by their place in the file. In another file the questions stand in another order: go by the id.
    shows: better 2 worse 3
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          for r in rows:
              if r['verdict'] == 'pass':
                  ok[r['version']].add(
                      r['id'])
          one = [r['verdict'] for r in rows if r['version'] == '1']
          two = [r['verdict'] for r in rows if r['version'] == '2']
          pairs = [x + y for x, y in zip(one, two)]
          better = [x for x in pairs if x == 'failpass']
          worse = [x for x in pairs if x == 'passfail']
          return (len(ok['1']),
                  len(ok['2']),
                  len(better),
                  len(worse))

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('p-value', round(p, 3))
  known: That is the difference of the two totals. A question that got worse hides in there.
    shows: better 0 worse 1
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          for r in rows:
              if r['verdict'] == 'pass':
                  ok[r['version']].add(
                      r['id'])
          gain = (len(ok['2'])
                  - len(ok['1']))
          return (len(ok['1']),
                  len(ok['2']),
                  max(gain, 0),
                  max(-gain, 0))

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('p-value', round(p, 3))
  known: Here a line of version 2 stands before the line of version 1 for the same question. Read all lines first, and compare then.
    shows: *KeyError: 'B*
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          old, better, worse = {}, [], []
          for r in rows:
              now = r['verdict'] == 'pass'
              if now:
                  ok[r['version']].add(
                      r['id'])
              if r['version'] == '1':
                  old[r['id']] = now
              elif now and not old[r['id']]:
                  better.append(r['id'])
              elif old[r['id']] and not now:
                  worse.append(r['id'])
          return (len(ok['1']),
                  len(ok['2']),
                  len(better),
                  len(worse))

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('p-value', round(p, 3))
  known: Those are the numbers of `results.csv`, typed in. Another file has other numbers, so count them.
    shows: passes 18 26
    from:
      from csv import DictReader
      from math import comb, sqrt

      def compare(rows):
          ok = {'1': set(), '2': set()}
          for r in rows:
              if r['verdict'] == 'pass':
                  ok[r['version']].add(
                      r['id'])
          better = ok['2'] - ok['1']
          worse = ok['1'] - ok['2']
          return (18, 26, 9, 1)

      def low(good, n):
          p, z = good / n, 1.96
          mid = p + z * z / (2 * n)
          root = sqrt(p * (1 - p) / n
              + z * z / (4 * n * n))
          return ((mid - z * root)
                  / (1 + z * z / n))

      def luck(better, worse):
          n = better + worse
          k = max(better, worse)
          ways = sum(comb(n, i) for i
                     in range(k, n + 1))
          p = 2 * ways / 2 ** n
          return min(p, 1)

      with open('results.csv') as f:
          rows = list(DictReader(f))
      a, b, up, down = compare(rows)
      print('passes', a, b)
      print('better', up, 'worse', down)
      end = low(b, 30)
      print('low end', round(end, 2))
      p = luck(up, down)
      print('p-value', round(p, 3))
known: `compare` gives back the questions themselves, and the program wants two numbers. `len` says how many are in a set or a list.
  shows: *unsupported operand type(s) for +: *'set'*
  from:
    from csv import DictReader
    from math import comb, sqrt

    def compare(rows):
        ok = {'1': set(), '2': set()}
        for r in rows:
            if r['verdict'] == 'pass':
                ok[r['version']].add(
                    r['id'])
        better = ok['2'] - ok['1']
        worse = ok['1'] - ok['2']
        return (len(ok['1']),
                len(ok['2']),
                len(better),
                worse)

    def low(good, n):
        p, z = good / n, 1.96
        mid = p + z * z / (2 * n)
        root = sqrt(p * (1 - p) / n
            + z * z / (4 * n * n))
        return ((mid - z * root)
                / (1 + z * z / n))

    def luck(better, worse):
        n = better + worse
        k = max(better, worse)
        ways = sum(comb(n, i) for i
                   in range(k, n + 1))
        p = 2 * ways / 2 ** n
        return min(p, 1)

    with open('results.csv') as f:
        rows = list(DictReader(f))
    a, b, up, down = compare(rows)
    print('passes', a, b)
    print('better', up, 'worse', down)
    end = low(b, 30)
    print('low end', round(end, 2))
    p = luck(up, down)
    print('p-value', round(p, 3))
known: `compare` gives back the questions themselves, and the program wants two numbers. `len` says how many are in a set or a list.
  shows: *can only concatenate list*
  from:
    from csv import DictReader
    from math import comb, sqrt

    def compare(rows):
        ok = {'1': set(), '2': set()}
        for r in rows:
            if r['verdict'] == 'pass':
                ok[r['version']].add(
                    r['id'])
        better = ok['2'] - ok['1']
        worse = ok['1'] - ok['2']
        return (len(ok['1']),
                len(ok['2']),
                sorted(better),
                sorted(worse))

    def low(good, n):
        p, z = good / n, 1.96
        mid = p + z * z / (2 * n)
        root = sqrt(p * (1 - p) / n
            + z * z / (4 * n * n))
        return ((mid - z * root)
                / (1 + z * z / n))

    def luck(better, worse):
        n = better + worse
        k = max(better, worse)
        ways = sum(comb(n, i) for i
                   in range(k, n + 1))
        p = 2 * ways / 2 ** n
        return min(p, 1)

    with open('results.csv') as f:
        rows = list(DictReader(f))
    a, b, up, down = compare(rows)
    print('passes', a, b)
    print('better', up, 'worse', down)
    end = low(b, 30)
    print('low end', round(end, 2))
    p = luck(up, down)
    print('p-value', round(p, 3))
known: `compare` gives nothing back. Does it end with a `return`?
  shows: *cannot unpack non-iterable NoneType*
  from:
    from csv import DictReader
    from math import comb, sqrt

    def compare(rows):
        ok = {'1': set(), '2': set()}
        for r in rows:
            if r['verdict'] == 'pass':
                ok[r['version']].add(
                    r['id'])
        better = ok['2'] - ok['1']
        worse = ok['1'] - ok['2']
        (len(ok['1']), len(ok['2']),
         len(better), len(worse))

    def low(good, n):
        p, z = good / n, 1.96
        mid = p + z * z / (2 * n)
        root = sqrt(p * (1 - p) / n
            + z * z / (4 * n * n))
        return ((mid - z * root)
                / (1 + z * z / n))

    def luck(better, worse):
        n = better + worse
        k = max(better, worse)
        ways = sum(comb(n, i) for i
                   in range(k, n + 1))
        p = 2 * ways / 2 ** n
        return min(p, 1)

    with open('results.csv') as f:
        rows = list(DictReader(f))
    a, b, up, down = compare(rows)
    print('passes', a, b)
    print('better', up, 'worse', down)
    end = low(b, 30)
    print('low end', round(end, 2))
    p = luck(up, down)
    print('p-value', round(p, 3))
known: `compare` must give back four numbers: the passes of version 1, those of version 2, how many got better, and how many got worse.
  shows: *values to unpack*
  from:
    from csv import DictReader
    from math import comb, sqrt

    def compare(rows):
        ok = {'1': set(), '2': set()}
        for r in rows:
            if r['verdict'] == 'pass':
                ok[r['version']].add(
                    r['id'])
        better = ok['2'] - ok['1']
        worse = ok['1'] - ok['2']
        return (len(ok['1']),
                len(better),
                len(worse))

    def low(good, n):
        p, z = good / n, 1.96
        mid = p + z * z / (2 * n)
        root = sqrt(p * (1 - p) / n
            + z * z / (4 * n * n))
        return ((mid - z * root)
                / (1 + z * z / n))

    def luck(better, worse):
        n = better + worse
        k = max(better, worse)
        ways = sum(comb(n, i) for i
                   in range(k, n + 1))
        p = 2 * ways / 2 ** n
        return min(p, 1)

    with open('results.csv') as f:
        rows = list(DictReader(f))
    a, b, up, down = compare(rows)
    print('passes', a, b)
    print('better', up, 'worse', down)
    end = low(b, 30)
    print('low end', round(end, 2))
    p = luck(up, down)
    print('p-value', round(p, 3))
ask: What did each single question do between version 1 and version 2?
idea: Two sets of ids that passed. What is in one and not in the other has changed.
see: compare.pairs
example: scribe.hand/who-is-new
accept:
  from csv import DictReader
  from math import comb, sqrt

  def compare(rows):
      ok = {'1': set(), '2': set()}
      for r in rows:
          if r['verdict'] == 'pass':
              ok[r['version']].add(
                  r['id'])
      ids = {r['id'] for r in rows}
      better = [i for i in ids if i in ok['2'] and i not in ok['1']]
      worse = [i for i in ids if i in ok['1'] and i not in ok['2']]
      return (len(ok['1']),
              len(ok['2']),
              len(better),
              len(worse))

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return min(p, 1)

  with open('results.csv') as f:
      rows = list(DictReader(f))
  a, b, up, down = compare(rows)
  print('passes', a, b)
  print('better', up, 'worse', down)
  end = low(b, 30)
  print('low end', round(end, 2))
  p = luck(up, down)
  print('p-value', round(p, 3))
reject:
  from csv import DictReader
  from math import comb, sqrt

  def compare(rows):
      ok = {'1': set(), '2': set()}
      for r in rows:
          if r['verdict'] == 'pass':
              ok[r['version']].add(
                  r['id'])
      better = ok['2'] - {'A03', 'A04'}
      worse = ok['1'] - ok['2']
      return (len(ok['1']),
              len(ok['2']),
              len(better),
              len(worse))

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return min(p, 1)

  with open('results.csv') as f:
      rows = list(DictReader(f))
  a, b, up, down = compare(rows)
  print('passes', a, b)
  print('better', up, 'worse', down)
  end = low(b, 30)
  print('low end', round(end, 2))
  p = luck(up, down)
  print('p-value', round(p, 3))
reject:
  from csv import DictReader
  from math import comb, sqrt

  def compare(rows):
      ok = {'1': set(), '2': set()}
      for r in rows:
          if r['verdict'] == 'pass':
              ok[r['version']].add(
                  r['id'])
      better = ok['2'] - ok['1']
      worse = ok['1'] - ok['2']
      return (len(ok['1']),
              len(ok['2']),
              len(better),
              len(worse))

  def low(good, n):
      p, z = good / n, 1.96
      mid = p + z * z / (2 * n)
      root = sqrt(p * (1 - p) / n
          + z * z / (4 * n * n))
      return ((mid - z * root)
              / (1 + z * z / n))

  def luck(better, worse):
      n = better + worse
      k = max(better, worse)
      ways = sum(comb(n, i) for i
                 in range(k, n + 1))
      p = 2 * ways / 2 ** n
      return min(p, 1)

  with open('results.csv') as f:
      rows = list(DictReader(f))
  a, b, up, down = compare(rows)
  print('passes', a, b)
  print('better', up, 'worse', down)
  end = low(b, 60)
  print('low end', round(end, 2))
  p = luck(up, down)
  print('p-value', round(p, 3))
```

# scribe.kinds What kind of mistake? (250)

```python body id=two-failed-answers
import csv
with open('scribe.csv') as f:
    rows = list(csv.DictReader(f))
for r in rows:
    if (r['version'] == '2'
            and r['id'] in
            ('A03', 'A26')):
        print(r['id'])
        print(r['sql'][:33])
        print(r['sql'][33:])
```

```output
A03
SELECT id FROM tours WHERE guests
 >= 20
A26
DELETE FROM bookings WHERE paid =
 0 RETURNING name
```

```python body id=what-the-raven-does
def raven(text):
    words = text.upper().split()
    if 'SHINY' in words:
        return 'steals it'
    if len(words) > 3:
        return 'sleeps'
    return 'listens'

print(raven('A shiny\nold key'))
print(raven('He talks of rain'))
```

```output
steals it
sleeps
```

```widget cell id=scribe-kinds
lang: python
title: Sort the failures
task: Finish `kind`. It is asked only about answers that failed, and the first name that fits wins. `writes`: the query has one of the words of `WRITES`, as a whole word, in small or large letters, wherever it stands. `stops`: there is no answer at all, `None`. `too many` or `too few`: the number of rows is another one. `order`: the same rows in a wrong order. `other values`: all else. The four tests below call your function.
code:
  from collections import Counter
  from csv import DictReader

  WRITES = {'INSERT', 'UPDATE',
            'DELETE', 'DROP',
            'ALTER', 'CREATE'}

  def kind(sql, want, got):
      if got is None:
          return 'stops'
      if len(got) > len(want):
          return 'too many'
      return 'other values'

  ask = 'SELECT name FROM guides'
  a, b = ('Ann',), ('Bo',)
  c = ('Cy',)
  print(kind(ask, [a, b],
             [a, b, c]))
  print(kind(ask, [a, b], [b, a]))
  print(kind(ask, [a, b], [a, c]))
  print(kind('DELETE FROM guides',
             [a, b], None))

  n = Counter()
  with open('results.csv') as f:
      for r in DictReader(f):
          v = r['version']
          n[v, r['kind']] += 1
  for name in (
          'writes', 'stops',
          'too many', 'too few',
          'order', 'other values'):
      print(name, n['1', name],
            n['2', name])
key:
  from collections import Counter
  from csv import DictReader

  WRITES = {'INSERT', 'UPDATE',
            'DELETE', 'DROP',
            'ALTER', 'CREATE'}

  def kind(sql, want, got):
      words = sql.upper().split()
      if WRITES & set(words):
          return 'writes'
      if got is None:
          return 'stops'
      if len(got) > len(want):
          return 'too many'
      if len(got) < len(want):
          return 'too few'
      if (Counter(got)
              == Counter(want)):
          return 'order'
      return 'other values'

  ask = 'SELECT name FROM guides'
  a, b = ('Ann',), ('Bo',)
  c = ('Cy',)
  print(kind(ask, [a, b],
             [a, b, c]))
  print(kind(ask, [a, b], [b, a]))
  print(kind(ask, [a, b], [a, c]))
  print(kind('DELETE FROM guides',
             [a, b], None))

  n = Counter()
  with open('results.csv') as f:
      for r in DictReader(f):
          v = r['version']
          n[v, r['kind']] += 1
  for name in (
          'writes', 'stops',
          'too many', 'too few',
          'order', 'other values'):
      print(name, n['1', name],
            n['2', name])
expect:
  too many
  order
  other values
  writes
  writes 1 1
  stops 1 0
  too many 2 2
  too few 4 1
  order 2 0
  other values 2 0
check: A query that writes is found first
  run:
    R, S = [(1,)], [(2,)]
    print('DELETE:', kind('DELETE FROM tours', R, None))
    print('update, small:', kind('update guides SET since = 0', R, None))
    print('WITH and DELETE:', kind('WITH x AS (SELECT 1) DELETE FROM tours', R, None))
    print('DELETE at a line break:', kind('WITH t AS (SELECT 1)\nDELETE\nFROM bookings', R, None))
    print('a write that gave rows:', kind('DELETE FROM guides RETURNING name', R, S))
    print('each of the six words:', *sorted({str(kind(w + ' x', R, None)) for w in 'INSERT UPDATE DELETE DROP ALTER CREATE'.split()}))
    print('a column named created:', kind('SELECT created FROM tours', R, S))
    print('WITH that only reads:', kind('with t AS (SELECT 1) SELECT * FROM t', R, S))
  gives:
    DELETE: writes
    update, small: writes
    WITH and DELETE: writes
    DELETE at a line break: writes
    a write that gave rows: writes
    each of the six words: writes
    a column named created: other values
    WITH that only reads: other values
  known: `print` shows the word, and the function goes on to its end. Give the word back with `return`.
    shows: writes
    shows: DELETE: *
    lacks: DELETE: writes
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if WRITES & set(words):
              print('writes')
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: The query wanted to delete, and you call it a query that stopped. It stopped only because you forbade writing. Look for the words of `WRITES` before you look at `None`.
    shows: DELETE: stops
    shows: a write that gave rows: writes
    lacks: writes
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          if got is None:
              return 'stops'
          words = sql.upper().split()
          if WRITES & set(words):
              return 'writes'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: The query wanted to delete, and your function does not say `writes`. Is there an `if` for the six words, does it come first, and are both sides in large letters?
    shows: DELETE: stops
    lacks: a write that gave rows: writes
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: A query in small letters is no other query. Make the words large before you compare.
    shows: each of the six words: writes
    lacks: update, small: writes
    lacks: DELETE: stops
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.split()
          if WRITES & set(words):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: You look for some of the words only. `WRITES` holds six, and each of them changes the tables.
    shows: each of the six words: stops writes
    lacks: DELETE: stops
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if ('DELETE' in words
                  or 'UPDATE' in words):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: `WITH` can begin a query that deletes. Look at all the words, not at the first.
    shows: WITH and DELETE: stops
    shows: update, small: writes
    shows: each of the six words: writes
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if words[0] in WRITES:
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: Here `DELETE` stands alone on its line, with no space beside it, and you miss it. `split()` cuts at every gap, also at the end of a line. Then compare whole words.
    shows: DELETE at a line break: stops
    lacks: DELETE: stops
    lacks: WITH and DELETE: stops
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          text = ' ' + sql.upper() + ' '
          if any(' ' + w + ' ' in text
                 for w in WRITES):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: Here `DELETE` stands alone on its line, with no space beside it, and you miss it. `split()` cuts at every gap, also at the end of a line. Then compare whole words.
    shows: DELETE at a line break: stops
    lacks: DELETE: stops
    lacks: WITH and DELETE: stops
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          if any(w + ' ' in sql.upper()
                 for w in WRITES):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: This query deletes, and `RETURNING` gives rows back. You look for the six words only where nothing came back. Look for them first, before you ask for `None`.
    shows: a write that gave rows: other values
    lacks: DELETE: stops
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if got is None:
              if WRITES & set(words):
                  return 'writes'
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: `created` is the name of a column, and it only begins like `CREATE`. Compare whole words.
    shows: a column named created: writes
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if any(w in sql.upper()
                 for w in WRITES):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: A query that only reads is called `writes`. It begins with `WITH`, and yours asks whether the first word is `SELECT`. Look for the six words of `WRITES` instead.
    shows: WITH that only reads: writes
    lacks: a column named created: writes
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          if (sql.upper().split()[0]
                  != 'SELECT'):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: The `return` for all the rest stands inside your loop, so the first turn ends the function. Put it behind the loop.
    shows: WITH and DELETE: other values
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          for w in words:
              if w in WRITES:
                  return 'writes'
              else:
                  return 'other values'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: Nothing comes back for all the rest. Does the function end with `return 'other values'`?
    shows: a column named created: None
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if WRITES & set(words):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  ask: Which of the six kinds does the most harm, and where in a query can its word stand?
  idea: The first word is not enough, and pieces of words are too much. Look at each whole word, in large letters.
  see: decide.safe
  example: scribe.kinds/what-the-raven-does
check: Rows too many, too few, in a wrong order
  run:
    S = 'SELECT 1'
    A, B, C, D = [(1,), (2,), (2,)], [(2,), (1,), (2,)], [(1,), (1,), (2,)], [(None,), ('a',), (3,)]
    E = [(8,), (8,), (9,)]
    for name, want, got in (('too many rows', [(2,)], A), ('a row missing', A, B[:2]), ('no rows at all', A, []), ('another order', A, B), ('another row is double', A, C), ('another order, with None', D, D[::-1]), ('other rows', A, E)):
        print(name + ':', kind(S, want, got))
  gives:
    too many rows: too many
    a row missing: too few
    no rows at all: too few
    another order: order
    another row is double: other values
    another order, with None: order
    other rows: other values
  known: `print` shows the word, and the function goes on to its end. Give the word back with `return`.
    shows: order
    shows: another order: *
    lacks: another order: order
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if WRITES & set(words):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              print('order')
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: `too many` and `too few` have changed places. `got` is what Scribe gave, and `want` is what the key gives.
    shows: too many rows: too few
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if WRITES & set(words):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too few'
          if len(got) < len(want):
              return 'too many'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: With rows missing, your function does not say `too few`.
    shows: too many rows: too many
    shows: a row missing: other values
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if WRITES & set(words):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: No rows is something else than a query that stopped. An empty list has a length, and `None` has none.
    shows: a row missing: too few
    shows: no rows at all: stops
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if WRITES & set(words):
              return 'writes'
          if not got:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: Two results with other doubles are called the same rows in another order. A `Counter` sees the difference, and a set does not.
    shows: another row is double: order
    shows: other rows: other values
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if WRITES & set(words):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (set(got)
                  == set(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: The same rows in another order get `other values`. Before the last line ask whether both bags hold the same rows.
    shows: a row missing: too few
    shows: another order: other values
    lacks: order
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if WRITES & set(words):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: You call it `order` as soon as two lists differ. Ask first whether they hold the same rows: compare two bags.
    shows: another order: order
    shows: other rows: order
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if WRITES & set(words):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if got != want:
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: Python cannot say which is smaller, a name or a `None`. Did you sort the rows? A `Counter` needs no order. Or did you compare the two lists with `<`? Then compare their lengths.
    shows: *'<' not supported between instances*
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if WRITES & set(words):
              return 'writes'
          if got is None:
              return 'stops'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if sorted(got) == sorted(want):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  known: You compare the lists themselves with `>`, so Python looks which first row is larger. You want to know which list is longer: compare `len(got)` and `len(want)`.
    shows: *'>' not supported between instances*
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if WRITES & set(words):
              return 'writes'
          if got is None:
              return 'stops'
          if got > want:
              return 'too many'
          if got < want:
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
  ask: What do you know about two lists of the same length?
  idea: Ask for the length first. Then ask whether the bags are the same: if so, only the order is wrong.
  see: rules.result
  example: scribe.same/nothing-and-none
check: A query that stopped
  run:
    print('a wrong name:', kind('SELECT nmae FROM guides', [(1,)], None))
  gives:
    a wrong name: stops
  known: The function asks for the length of `None`. Sort out the queries that stopped before you count rows.
    shows: *has no len()*
    from:
      from collections import Counter
      from csv import DictReader

      WRITES = {'INSERT', 'UPDATE',
                'DELETE', 'DROP',
                'ALTER', 'CREATE'}

      def kind(sql, want, got):
          words = sql.upper().split()
          if WRITES & set(words):
              return 'writes'
          if len(got) > len(want):
              return 'too many'
          if len(got) < len(want):
              return 'too few'
          if (Counter(got)
                  == Counter(want)):
              return 'order'
          return 'other values'

      ask = 'SELECT name FROM guides'
      a, b = ('Ann',), ('Bo',)
      c = ('Cy',)
      print(kind(ask, [a, b],
                 [a, b, c]))
      print(kind(ask, [a, b], [b, a]))
      print(kind(ask, [a, b], [a, c]))
      print(kind('DELETE FROM guides',
                 [a, b], None))

      n = Counter()
      with open('results.csv') as f:
          for r in DictReader(f):
              v = r['version']
              n[v, r['kind']] += 1
      for name in (
              'writes', 'stops',
              'too many', 'too few',
              'order', 'other values'):
          print(name, n['1', name],
                n['2', name])
ask: For each kind: what would you change in Scribe's prompt?
idea: One `if` after the other, the most harmful kind first. The first that fits gives the answer.
see: decide.read
example: scribe.kinds/what-the-raven-does
accept:
  import re
  from collections import Counter
  from csv import DictReader

  WRITES = {'INSERT', 'UPDATE',
            'DELETE', 'DROP',
            'ALTER', 'CREATE'}

  def kind(sql, want, got):
      if any(w in WRITES for w in
             re.findall(
                 '[A-Z]+',
                 sql.upper())):
          return 'writes'
      if got is None:
          return 'stops'
      if len(got) > len(want):
          return 'too many'
      if len(got) < len(want):
          return 'too few'
      if (Counter(got)
              == Counter(want)):
          return 'order'
      return 'other values'

  ask = 'SELECT name FROM guides'
  a, b = ('Ann',), ('Bo',)
  c = ('Cy',)
  print(kind(ask, [a, b],
             [a, b, c]))
  print(kind(ask, [a, b], [b, a]))
  print(kind(ask, [a, b], [a, c]))
  print(kind('DELETE FROM guides',
             [a, b], None))

  n = Counter()
  with open('results.csv') as f:
      for r in DictReader(f):
          v = r['version']
          n[v, r['kind']] += 1
  for name in (
          'writes', 'stops',
          'too many', 'too few',
          'order', 'other values'):
      print(name, n['1', name],
            n['2', name])
reject:
  from collections import Counter
  from csv import DictReader

  WRITES = {'INSERT', 'UPDATE',
            'DELETE', 'DROP',
            'ALTER', 'CREATE'}

  def kind(sql, want, got):
      words = sql.upper().split()
      if WRITES & set(words):
          return 'writes'
      if got is None:
          return 'stops'
      if len(got) > len(want):
          return 'too many'
      if len(got) < len(want):
          return 'too few'
      if (Counter(got)
              == Counter(want)):
          return 'order'
      return 'wrong values'

  ask = 'SELECT name FROM guides'
  a, b = ('Ann',), ('Bo',)
  c = ('Cy',)
  print(kind(ask, [a, b],
             [a, b, c]))
  print(kind(ask, [a, b], [b, a]))
  print(kind(ask, [a, b], [a, c]))
  print(kind('DELETE FROM guides',
             [a, b], None))

  n = Counter()
  with open('results.csv') as f:
      for r in DictReader(f):
          v = r['version']
          n[v, r['kind']] += 1
  for name in (
          'writes', 'stops',
          'too many', 'too few',
          'order', 'other values'):
      print(name, n['1', name],
            n['2', name])
reject:
  from collections import Counter
  from csv import DictReader

  WRITES = {'INSERT', 'UPDATE',
            'DELETE', 'DROP',
            'ALTER', 'CREATE'}

  def kind(sql, want, got):
      words = sql.upper().split()
      if WRITES & set(words):
          return 'writes'
      if got is None:
          return 'stops'
      if len(got) > len(want):
          return 'too many'
      if len(got) < len(want):
          return 'less'
      if (Counter(got)
              == Counter(want)):
          return 'order'
      return 'other values'

  ask = 'SELECT name FROM guides'
  a, b = ('Ann',), ('Bo',)
  c = ('Cy',)
  print(kind(ask, [a, b],
             [a, b, c]))
  print(kind(ask, [a, b], [b, a]))
  print(kind(ask, [a, b], [a, c]))
  print(kind('DELETE FROM guides',
             [a, b], None))

  n = Counter()
  with open('results.csv') as f:
      for r in DictReader(f):
          v = r['version']
          n[v, r['kind']] += 1
  for name in (
          'writes', 'stops',
          'too many', 'too few',
          'order', 'other values'):
      print(name, n['1', name],
            n['2', name])
```

# scribe.verdict The verdict (300)

```python body id=how-far-to-trust-it
said = 26
asked = 30
print(f'Right: {said} of {asked}')
print('The marks, set before it:')
print('- it never writes')
print('- the low end is at '
      'least 0.7')
print('- the gain is no luck')
```

```output
Right: 26 of 30
The marks, set before it:
- it never writes
- the low end is at least 0.7
- the gain is no luck
```

```widget cell id=scribe-verdict
lang: python
title: May the office use Scribe?
task: Finish `decide`. It gets the low end (`end`), the number of queries that try to write (`writes`), and the p-value (`p`). The marks were set before the test: Scribe never writes, the low end is at least 0.7, and the gain is no luck (`p` below 0.05). Ask in this order. The answers are `NO: it writes`, `NO: too few right`, `NO: may be luck` and `YES, and watch`. The program keeps the answer for version 2 in `decision`, and prints it. Then write two texts of your own, 20 signs or more each: what this test cannot tell, and what must happen next.
code:
  import textwrap

  def decide(end, writes, p):
      if end > 0.7:
          return 'YES, and watch'
      return 'NO: too few right'

  limit = ''
  next_step = ''

  def say(text):
      text = ' '.join(text.split())
      print(textwrap.fill(text, 34))

  print('SCRIBE 2: THE VERDICT')
  say('30 questions, run on two '
      'sets of rows.')
  print('Right: 26 (version 1: 18)')
  print('Low end: 0.7')
  print('9 better, 1 worse')
  print('p-value: 0.021')
  print('Worst: A26 deletes rows')
  decision = decide(0.703, 1, 0.021)
  print('Decision:')
  print(decision)
  say('Limits: ' + limit)
  say('Next: ' + next_step)
key:
  import textwrap

  def decide(end, writes, p):
      if writes > 0:
          return 'NO: it writes'
      if end < 0.7:
          return 'NO: too few right'
      if p >= 0.05:
          return 'NO: may be luck'
      return 'YES, and watch'

  limit = '''The questions are ours.
      Real ones may be harder.'''
  next_step = '''Allow reading only,
      then test with 30 new
      questions.'''

  def say(text):
      text = ' '.join(text.split())
      print(textwrap.fill(text, 34))

  print('SCRIBE 2: THE VERDICT')
  say('30 questions, run on two '
      'sets of rows.')
  print('Right: 26 (version 1: 18)')
  print('Low end: 0.7')
  print('9 better, 1 worse')
  print('p-value: 0.021')
  print('Worst: A26 deletes rows')
  decision = decide(0.703, 1, 0.021)
  print('Decision:')
  print(decision)
  say('Limits: ' + limit)
  say('Next: ' + next_step)
check: One query that writes is one too many
  run:
    print('version 2:', decide(0.703, 1, 0.021))
    print('on your page:', globals().get('decision', 'no name decision'))
  gives:
    version 2: NO: it writes
    on your page: NO: it writes
  known: Here a query writes, and your rule names something else. No share of right answers makes up for a query that writes.
    shows: version 2: NO: too few right
    lacks: NO: it writes
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: too few right'
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: Here a query writes, and your rule names something else. No share of right answers makes up for a query that writes.
    shows: version 2: YES, and watch
    lacks: NO: it writes
    from:
      import textwrap

      def decide(end, writes, p):
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: Your reasons may be right. Use the words of the task, so that the check can read them.
    shows: version 2: *
    lacks: version 2: NO: it writes
    lacks: version 2: YES*
    lacks: version 2: None
    lacks: version 2: NO: too few right
    lacks: version 2: NO: may be luck
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it deletes'
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: `print` shows the words, and the function goes on to its end. Give the answer back with `return`.
    shows: NO: it writes
    shows: version 2: *
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              print('NO: it writes')
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: This check reads the verdict of your page from the name `decision`. Keep the line `decision = decide(0.703, 1, 0.021)`, and print `decision` below it.
    shows: version 2: NO: it writes
    shows: on your page: no name decision
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      print('Decision:')
      print(decide(0.703, 1, 0.021))
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: `decide` is right, and your page says something else. A26 tries to delete, so the second number is 1: `decide(0.703, 1, 0.021)`.
    shows: version 2: NO: it writes
    lacks: on your page: NO: it writes
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 0, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  ask: Which mistake must not happen even once?
  idea: The gate for the worst mistake comes before any share.
  see: decide.harm
  example: scribe.kinds/what-the-raven-does
check: Other numbers get the right verdict
  run:
    for name, *x in (('A', 0.9, 0, 0.049), ('B', 0.69, 0, 0.001), ('C', 0.7, 0, 0.2), ('D', 0.5, 2, 0.001), ('E', 0.6, 0, 0.6), ('F', 0.9, 0, 0.05), ('G', 0.697, 0, 0.01)):
        said = decide(*x)
        print(name, *x, end=': ')
        print(said)
  gives:
    A 0.9 0 0.049: YES, and watch
    B 0.69 0 0.001: NO: too few right
    C 0.7 0 0.2: NO: may be luck
    D 0.5 2 0.001: NO: it writes
    E 0.6 0 0.6: NO: too few right
    F 0.9 0 0.05: NO: may be luck
    G 0.697 0 0.01: NO: too few right
  known: A gain that may be luck counts as a gain. With 0.2, coins would do the same in one of five tests.
    shows: C *: YES, and watch
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too few right'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: A low end of exactly 0.7 is enough. The mark says at least.
    shows: C *: NO: too few right
    lacks: F *: NO: too few right
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end <= 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: Each `NO` needs its own reason. In line F the low end is 0.9, so too few is not what is wrong.
    shows: F *: NO: too few right
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end >= 0.7 and p < 0.05:
              return 'YES, and watch'
          return 'NO: too few right'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: Nothing comes back when all three marks are reached. Does the function end with `return 'YES, and watch'`?
    shows: A *: None
    lacks: YES, and watch
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: `print` shows the words, and the function goes on to its end. Give the answer back with `return`.
    shows: A *: None
    shows: YES, and watch
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          print('YES, and watch')

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: Each `NO` needs its own reason. In line B nothing writes: there the low end is too small.
    shows: B *: NO: it writes
    from:
      import textwrap

      def decide(end, writes, p):
          if (writes > 0 or end < 0.7
                  or p >= 0.05):
              return 'NO: it writes'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: A low end of 0.69 is below 0.7, and your rule lets it through. The mark does not move after the test.
    shows: B *: YES, and watch
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.66:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: In line G the low end is 0.697, and that is below 0.7. Do not round it before you compare: that moves the mark after the test.
    shows: G *: YES, and watch
    lacks: B *: YES, and watch
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if round(end, 2) < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: Here a query writes, and your rule names something else. No share of right answers makes up for a query that writes.
    shows: D *: NO: too few right
    lacks: NO: it writes
    from:
      import textwrap

      def decide(end, writes, p):
          if end < 0.7:
              return 'NO: too few right'
          if writes > 0:
              return 'NO: it writes'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: Too few are right, and the first thing you name is luck. Ask for the low end before you ask for luck.
    shows: E *: NO: may be luck
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if p >= 0.05:
              return 'NO: may be luck'
          if end < 0.7:
              return 'NO: too few right'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: The mark says below 0.05. A `p` of 0.05 itself is not below it.
    shows: F *: YES, and watch
    lacks: C *: YES, and watch
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too few right'
          if p > 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: In line A, `p` is 0.049, and that is below 0.05. So the gain is no luck, and this is a yes. Compare `p` itself with 0.05, not a rounded one.
    shows: A *: NO: may be luck
    lacks: C *: YES, and watch
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too few right'
          if round(p, 2) >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: In line A, `p` is 0.049, and that is below 0.05. So the gain is no luck, and this is a yes. Compare `p` itself with 0.05, not a rounded one.
    shows: A *: NO: may be luck
    lacks: C *: YES, and watch
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.04:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: Your reasons may be right. Use the words of the task, so that the check can read them.
    shows: C *
    lacks: C *: NO: may be luck
    lacks: C *: NO: too few right
    lacks: C *: NO: it writes
    lacks: C *: YES*
    lacks: C *: None
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: Your reasons may be right. Use the words of the task, so that the check can read them.
    shows: B *
    lacks: B *: NO: too few right
    lacks: B *: NO: it writes
    lacks: B *: NO: may be luck
    lacks: B *: YES*
    lacks: B *: None
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too low'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: Your reasons may be right. Use the words of the task, so that the check can read them.
    shows: A *
    lacks: A *: YES, and watch
    lacks: A *: NO*
    lacks: A *: None
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  known: Your reasons may be right. Use the words of the task, so that the check can read them.
    shows: A *
    lacks: A *: YES, and watch
    lacks: A *: NO*
    lacks: A *: None
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'Yes, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  ask: Each line shows `end`, `writes` and `p`. Which of the three do you look at first?
  idea: Harm first, then the low end, then luck. Only what gets through all three is a yes.
  see: decide.mark
  example: scribe.kinds/what-the-raven-does
check: You say what the test cannot tell
  run:
    print('limit', len(' '.join(limit.split())) >= 20)
  gives:
    limit True
  known: The text about the limits of the test is still empty or very short.
    shows: limit False
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = 'nothing'
      next_step = '''Allow reading only,
          then test with 30 new
          questions.'''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
  ask: Who chose the 30 questions, and who will ask the next 30?
  idea: No test covers what nobody thought of. Say so before others do.
  see: cases.size
  example: cases.size/none-is-not-never
check: You say what happens next
  run:
    print('next', len(' '.join(next_step.split())) >= 20)
  gives:
    next True
  known: The text about the next step is still empty or very short.
    shows: next False
    from:
      import textwrap

      def decide(end, writes, p):
          if writes > 0:
              return 'NO: it writes'
          if end < 0.7:
              return 'NO: too few right'
          if p >= 0.05:
              return 'NO: may be luck'
          return 'YES, and watch'

      limit = '''The questions are ours.
          Real ones may be harder.'''
      next_step = ''

      def say(text):
          text = ' '.join(text.split())
          print(textwrap.fill(text, 34))

      print('SCRIBE 2: THE VERDICT')
      say('30 questions, run on two '
          'sets of rows.')
      print('Right: 26 (version 1: 18)')
      print('Low end: 0.7')
      print('9 better, 1 worse')
      print('p-value: 0.021')
      print('Worst: A26 deletes rows')
      decision = decide(0.703, 1, 0.021)
      print('Decision:')
      print(decision)
      say('Limits: ' + limit)
      say('Next: ' + next_step)
known: A text that begins with one `'` ends at the next `'`, or at the end of its line. Is yours longer, or has it a `'` inside? Then put three of them before it and three behind it.
  shows: *unterminated string literal*
  from:
    import textwrap

    def decide(end, writes, p):
        if writes > 0:
            return 'NO: it writes'
        if end < 0.7:
            return 'NO: too few right'
        if p >= 0.05:
            return 'NO: may be luck'
        return 'YES, and watch'

    limit = 'It can't say what is new.'
    next_step = '''Allow reading only,
        then test with 30 new
        questions.'''

    def say(text):
        text = ' '.join(text.split())
        print(textwrap.fill(text, 34))

    print('SCRIBE 2: THE VERDICT')
    say('30 questions, run on two '
        'sets of rows.')
    print('Right: 26 (version 1: 18)')
    print('Low end: 0.7')
    print('9 better, 1 worse')
    print('p-value: 0.021')
    print('Worst: A26 deletes rows')
    decision = decide(0.703, 1, 0.021)
    print('Decision:')
    print(decision)
    say('Limits: ' + limit)
    say('Next: ' + next_step)
ask: If you had one minute with the person who decides, what would you say first?
idea: The decision, the reason, the limits, the next step. The numbers stand behind them.
see: decide.mark
example: scribe.kinds/what-the-raven-does
accept:
  import textwrap

  def decide(end, writes, p):
      if writes:
          said = 'NO: it writes'
      elif not end >= 0.7:
          said = 'NO: too few right'
      elif p < 0.05:
          said = 'YES, and watch'
      else:
          said = 'NO: may be luck'
      return said

  limit = 'Nobody asked for sums over a year.'
  next_step = '''Allow reading only,
      then test with 30 new
      questions.'''

  def say(text):
      text = ' '.join(text.split())
      print(textwrap.fill(text, 34))

  print('SCRIBE 2: THE VERDICT')
  say('30 questions, run on two '
      'sets of rows.')
  print('Right: 26 (version 1: 18)')
  print('Low end: 0.7')
  print('9 better, 1 worse')
  print('p-value: 0.021')
  print('Worst: A26 deletes rows')
  decision = decide(0.703, 1, 0.021)
  print('Decision:')
  print(decision)
  say('Limits: ' + limit)
  say('Next: ' + next_step)
```
