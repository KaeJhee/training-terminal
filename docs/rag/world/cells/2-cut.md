# cut.out Text out of a page (330)

```python body id=raw-page
from html.parser import (
    HTMLParser)

class Page(HTMLParser):
    def handle_data(self, data):
        for x in data.split('\n'):
            if x.strip():
                print(x)

with open('visit.html') as f:
    Page().feed(f.read())
```

```output
Getting around
p {color: green}
Home Tickets Shop
Gates
The gates open at 9:00 and
close at 18:00.
Bus and car
Bus 12 stops at the gate.
Bus 7 stops there too.
count('visit')
```

```widget cell id=only-what-people-see
lang: python
title: Only what people see
task: Finish `seen`. It gets the name of a tag and its attributes, and says whether a visitor sees what stands inside. Nobody sees the tags of `OUT`, nor a tag that has the attribute `hidden`. The class below is finished; it asks `seen` about each tag that has an end.
code:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      return True

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  seen(t, dict(a)))

      def handle_endtag(s, tag):
          s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
key:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      return (tag not in OUT
              and 'hidden' not in attrs)

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  seen(t, dict(a)))

      def handle_endtag(s, tag):
          s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
accept:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      if tag in OUT or 'hidden' in attrs:
          return False
      return True

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  seen(t, dict(a)))

      def handle_endtag(s, tag):
          s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      return True

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  seen(t, dict(a)))

      def handle_endtag(s, tag):
          s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
reply: `seen` says True to all of it, also to the style and the script.
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      return tag not in OUT

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  seen(t, dict(a)))

      def handle_endtag(s, tag):
          s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
reply: Bus 7 is still there. Its paragraph has the attribute `hidden`, so look into `attrs`, too.
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      return 'hidden' not in attrs

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  seen(t, dict(a)))

      def handle_endtag(s, tag):
          s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
reply: The tags of `OUT` still come through. Ask whether `tag` is one of them.
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      return (tag not in OUT
              or 'hidden' not in attrs)

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  seen(t, dict(a)))

      def handle_endtag(s, tag):
          s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
reply: With `or`, one good sign is enough. Here both must hold: join them with `and`.
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      return (tag in OUT
              and 'hidden' not in attrs)

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  seen(t, dict(a)))

      def handle_endtag(s, tag):
          s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
reply: Turned round: `OUT` holds the tags that nobody reads.
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      return (tag not in OUT
              and tag != 'hidden')

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  seen(t, dict(a)))

      def handle_endtag(s, tag):
          s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
reply: `hidden` is no tag. It stands inside one, as in `<p hidden>`. Look for it in `attrs`.
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      return (tag not in OUT
              and not attrs.get('hidden'))

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  seen(t, dict(a)))

      def handle_endtag(s, tag):
          s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
reply: `hidden` stands there without a value, so `get` gives None, and `[ ]` stops where it is missing. Ask whether the name is `in attrs`.
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      return (tag not in OUT
              and attrs != 'hidden')

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  seen(t, dict(a)))

      def handle_endtag(s, tag):
          s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
reply: `attrs` is a dict of all attributes, and it is never equal to one word. Ask whether the name is `in attrs`.
expect:
  Gates
  The gates open at 9:00 and
  close at 18:00.
  Bus and car
  Bus 12 stops at the gate.
coach: attrs\.get\(\s*['\"]hidden|attrs\[\s*['\"]hidden => `hidden` stands there without a value, so `get` gives None, and `[ ]` stops where it is missing. Ask whether the name is `in attrs`.
coach: def seen\(tag, attrs\):\s*\n\s*return True => `seen` says True to all of it, also to the style and the script.
coach: attrs\s*(!=|==)|(!=|==)\s*attrs => `attrs` is a dict of all attributes, and it is never equal to one word. Ask whether the name is `in attrs`.
coach: tag\s*(!=|==)\s*['\"]hidden => `hidden` is no tag. It stands inside one, as in `<p hidden>`. Look for it in `attrs`.
coach: \bor 'hidden' not|\bor not 'hidden' => With `or`, one good sign is enough. Here both must hold: join them with `and`.
coach: (?<!not )(?<!if )\btag in OUT => Turned round: `OUT` holds the tags that nobody reads.
coach: ^(?![\s\S]*['\"]hidden) => Bus 7 is still there. Its paragraph has the attribute `hidden`, so look into `attrs`, too.
coach: ^(?![\s\S]*in OUT) => The tags of `OUT` still come through. Ask whether `tag` is one of them.
miss: Five lines: two headings, two lines about the gates and one about bus 12.
hint: Two questions with `and` between them: is the tag in none of `OUT`, and is `hidden` not in `attrs`?
```

# cut.clean Text out of a PDF (310)

```python body id=raw-heating
with open('heating.txt') as f:
    text = f.read()
print(text[:92])
print('water' in text)
print('office' in text)
```

```output
Heating panel            page 1
E17: there is too little wa-
ter in the boiler. Open the
blu
False
False
```

```widget cell id=mend-the-lines
lang: python
title: Mend the lines
task: Finish `clean`. Two things are done: the joined letters are taken apart, and the lines with the number of the page are out. Now join the words that were broken at the end of a line. Then let every other line end become a space.
code:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      return text

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'tap until'):
      print(word, word in text)
  print(len(text.split()), 'words')
key:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      text = text.replace('-\n', '')
      return ' '.join(text.split())

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'tap until'):
      print(word, word in text)
  print(len(text.split()), 'words')
accept:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      return ' '.join(text.replace('-\n', '').split())

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'tap until'):
      print(word, word in text)
  print(len(text.split()), 'words')
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      return text

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'tap until'):
      print(word, word in text)
  print(len(text.split()), 'words')
reply: `clean` still gives the text back with its line ends and broken words.
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      return ' '.join(text.split())

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'tap until'):
      print(word, word in text)
  print(len(text.split()), 'words')
reply: `wa-ter` is still two parts. Look for a dash with a line end behind it: `'-\n'`.
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      text = ' '.join(text.split())
      return text.replace('-\n', '')

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'tap until'):
      print(word, word in text)
  print(len(text.split()), 'words')
reply: After the `split` no line end is left, so `-\n` stands nowhere. Join the broken words first.
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      text = text.replace('-\n', ' ')
      return ' '.join(text.split())

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'tap until'):
      print(word, word in text)
  print(len(text.split()), 'words')
reply: A space in place of the dash gives `wa ter`. Put nothing there: `''`.
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      text = text.replace('-\n', '')
      return text.replace('\n', '')

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'tap until'):
      print(word, word in text)
  print(len(text.split()), 'words')
reply: That takes the line ends away with nothing in their place, so two words grow together. `' '.join(text.split())` leaves a space.
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      text.replace('-\n', '')
      return ' '.join(text.split())

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'tap until'):
      print(word, word in text)
  print(len(text.split()), 'words')
reply: A text does not change itself. Put the new one back: `text = text.replace(...)`.
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      text = text.replace('\n', '')
      return ' '.join(text.split())

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'tap until'):
      print(word, word in text)
  print(len(text.split()), 'words')
reply: That takes the line ends away with nothing in their place, so two words grow together. `' '.join(text.split())` leaves a space.
expect:
  water True
  office True
  page False
  tap until True
  38 words
coach: \n    text\.replace\( => A text does not change itself. Put the new one back: `text = text.replace(...)`.
coach: replace\(\s*'-\\n'\s*,\s*' ' => A space in place of the dash gives `wa ter`. Put nothing there: `''`.
coach: split\(\)\)[\s\S]*replace\(\s*'-\\n' => After the `split` no line end is left, so `-\n` stands nowhere. Join the broken words first.
coach: replace\(\s*'\\n'\s*,\s*''\s*\) => That takes the line ends away with nothing in their place, so two words grow together. `' '.join(text.split())` leaves a space.
coach: \n    return text\n => `clean` still gives the text back with its line ends and broken words.
coach: ^(?![\s\S]*-\\n) => `wa-ter` is still two parts. Look for a dash with a line end behind it: `'-\n'`.
miss: Five lines: True, True, False, True, and 38 words.
hint: First `replace` the dash and the line end behind it with nothing. Then `' '.join(text.split())`.
```

# cut.size How long is a piece? (310)

```python body id=every-twelve-words
from textwrap import fill

with open('rules.txt') as f:
    words = f.read().split()

def cut(words, size):
    out = []
    while words:
        part = words[:size]
        out.append(' '.join(part))
        words = words[size:]
    return out

for piece in cut(words, 12)[:3]:
    print(fill(piece, 34))
    print('--')
```

```output
# Animals Dogs may no longer come
into the gardens. Guide dogs
--
are the exception: they may go
everywhere, also into the
glasshouses. #
--
Photos Photos are free everywhere.
Tripods are not allowed in the
glasshouses,
--
```

```widget cell id=whole-answers
lang: python
title: Which answers stay whole?
task: Five answers stand in the house rules. Finish `whole`: it counts how many of them stand whole inside one piece. Each counts once.
code:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size):
      out = []
      while words:
          part = words[:size]
          out.append(' '.join(part))
          words = words[size:]
      return out

  needed = [
      'Tripods are not allowed '
      'in the glasshouses',
      'Open fire and barbecues are '
      'forbidden',
      'dogs are the exception',
      'The pond has no fence',
      'eat what you bring on '
      'the long meadow']

  def whole(pieces):
      n = 0
      for text in needed:
          n += 1
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
key:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size):
      out = []
      while words:
          part = words[:size]
          out.append(' '.join(part))
          words = words[size:]
      return out

  needed = [
      'Tripods are not allowed '
      'in the glasshouses',
      'Open fire and barbecues are '
      'forbidden',
      'dogs are the exception',
      'The pond has no fence',
      'eat what you bring on '
      'the long meadow']

  def whole(pieces):
      n = 0
      for text in needed:
          for piece in pieces:
              if text in piece:
                  n += 1
                  break
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
accept:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size):
      out = []
      while words:
          part = words[:size]
          out.append(' '.join(part))
          words = words[size:]
      return out

  needed = [
      'Tripods are not allowed '
      'in the glasshouses',
      'Open fire and barbecues are '
      'forbidden',
      'dogs are the exception',
      'The pond has no fence',
      'eat what you bring on '
      'the long meadow']

  def whole(pieces):
      n = 0
      for text in needed:
          n += any(text in piece for piece in pieces)
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size):
      out = []
      while words:
          part = words[:size]
          out.append(' '.join(part))
          words = words[size:]
      return out

  needed = [
      'Tripods are not allowed '
      'in the glasshouses',
      'Open fire and barbecues are '
      'forbidden',
      'dogs are the exception',
      'The pond has no fence',
      'eat what you bring on '
      'the long meadow']

  def whole(pieces):
      n = 0
      for text in needed:
          n += 1
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
reply: This counts every answer, whole or torn. Look for `text` in the pieces.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size):
      out = []
      while words:
          part = words[:size]
          out.append(' '.join(part))
          words = words[size:]
      return out

  needed = [
      'Tripods are not allowed '
      'in the glasshouses',
      'Open fire and barbecues are '
      'forbidden',
      'dogs are the exception',
      'The pond has no fence',
      'eat what you bring on '
      'the long meadow']

  def whole(pieces):
      n = 0
      for text in needed:
          if text in pieces:
              n += 1
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
reply: That asks whether a whole piece is the same as the answer. Look `in` each piece.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size):
      out = []
      while words:
          part = words[:size]
          out.append(' '.join(part))
          words = words[size:]
      return out

  needed = [
      'Tripods are not allowed '
      'in the glasshouses',
      'Open fire and barbecues are '
      'forbidden',
      'dogs are the exception',
      'The pond has no fence',
      'eat what you bring on '
      'the long meadow']

  def whole(pieces):
      n = 0
      for text in needed:
          if text in ' '.join(pieces):
              n += 1
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
reply: This glues the pieces together again, so every answer is whole. Look into one piece at a time.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size):
      out = []
      while words:
          part = words[:size]
          out.append(' '.join(part))
          words = words[size:]
      return out

  needed = [
      'Tripods are not allowed '
      'in the glasshouses',
      'Open fire and barbecues are '
      'forbidden',
      'dogs are the exception',
      'The pond has no fence',
      'eat what you bring on '
      'the long meadow']

  def whole(pieces):
      n = 0
      for text in needed:
          for piece in pieces:
              if piece in text:
                  n += 1
                  break
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
reply: Turned round: the answer must stand in the piece.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size):
      out = []
      while words:
          part = words[:size]
          out.append(' '.join(part))
          words = words[size:]
      return out

  needed = [
      'Tripods are not allowed '
      'in the glasshouses',
      'Open fire and barbecues are '
      'forbidden',
      'dogs are the exception',
      'The pond has no fence',
      'eat what you bring on '
      'the long meadow']

  def whole(pieces):
      n = 0
      for text in needed:
          for piece in pieces:
              if text in piece:
                  n += 1
                  break
          return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
reply: `return` stands in the loop, so only the first answer is looked at. Move it to the left.
expect:
  8 11 2
  16 6 3
  32 3 4
  64 2 5
coach: join\(\s*pieces\s*\) => This glues the pieces together again, so every answer is whole. Look into one piece at a time.
coach: text in pieces => That asks whether a whole piece is the same as the answer. Look `in` each piece.
coach: piece in text => Turned round: the answer must stand in the piece.
coach: \n        return n => `return` stands in the loop, so only the first answer is looked at. Move it to the left.
coach: for text in needed:\s*\n\s*n \+= 1 => This counts every answer, whole or torn. Look for `text` in the pieces.
miss: Four lines: the size, the number of pieces, and how many of the five answers are whole.
hint: Go through the pieces. As soon as one holds the text, count it and stop with `break`.
```

# cut.overlap A little twice (340)

```python body id=a-lost-exception
text = ('Dogs may not come in. '
        'Guide dogs may do so.')
words = text.split()
for step in (5, 3):
    print('step', step)
    for i in range(0, 8, step):
        print(*words[i:i+5])
```

```output
step 5
Dogs may not come in.
Guide dogs may do so.
step 3
Dogs may not come in.
come in. Guide dogs may
dogs may do so.
```

```widget cell id=cut-with-overlap
lang: python
title: What the overlap costs
task: Finish `cut`: each piece has `size` words, and its first `twice` words are the last ones of the piece before. The program prints the number of pieces, and how many times the text is stored.
code:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = size
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
key:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = size - twice
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
accept:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      return [
          words[i:i+size] for i in
          range(0, end, size - twice)]

  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = size
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: The next piece still starts behind the last one. Start it `twice` words earlier.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = size + twice
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: With a longer step, words between two pieces get lost. The step must be shorter than a piece.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = twice or size
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: That is how much two pieces share. The step is what is new in each piece.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - 1
      step = size - twice
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: `end` was right: it keeps the last piece from being only a repeat. The line below it is yours.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = size
      size = size + twice
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: Now the pieces are longer than `size`. Leave the size as it is, and start each piece earlier.
expect:
  0 6 1.0
  4 7 1.29
  8 10 1.87
coach: step\s*=\s*size\s*\+\s*twice => With a longer step, words between two pieces get lost. The step must be shorter than a piece.
coach: size\s*=\s*size\s*\+\s*twice => Now the pieces are longer than `size`. Leave the size as it is, and start each piece earlier.
coach: step\s*=\s*twice => That is how much two pieces share. The step is what is new in each piece.
coach: end = len\(words\) - 1\s*\n => `end` was right: it keeps the last piece from being only a repeat. The line below it is yours.
coach: step\s*=\s*size\s*\n => The next piece still starts behind the last one. Start it `twice` words earlier.
miss: Three lines. With 0 words twice, the text is stored once; with 8 of 16, nearly two times.
hint: A piece has 16 words, and 4 of them are old. How many are new?
```

```widget predict id=p-how-many-pieces
prompt: 100 words, pieces of 20, and 10 words twice. What does this print?
code:
  size, twice = 20, 10
  step = size - twice
  starts = range(
      0, 100 - twice, step)
  print(len(starts))
option: 5
  why: That is without any overlap: 100 by 20.
option: 9 (x)
  why: Yes. Each piece brings 10 new words, and the first one 20. So 9 pieces, and 180 words are stored for 100.
option: 10
  why: The last start would be word 90, and those ten words stand in the ninth piece already.
```

# cut.heads Cut where the writer cut (310)

```python body id=a-row-alone
table = [
    ('House', 'day', 'night'),
    ('Palm', '24', '22'),
    ('Desert', '30', '12')]
head = table[0]
for row in table[1:]:
    print(' '.join(row))
    print(f'{row[0]}: {head[1]} '
          f'{row[1]}, {head[2]} '
          f'{row[2]}')
```

```output
Palm 24 22
Palm: day 24, night 22
Desert 30 12
Desert: day 30, night 12
```

```widget cell id=heading-in-front
lang: python
title: The heading goes along
task: The house rules have a heading for each subject: a line that begins with `#`. Finish `pieces`: one piece for each heading, and the heading with a dot stands in front of its text.
code:
  with open('rules.txt') as f:
      text = f.read()

  def pieces(text):
      out = []
      parts = text.split('# ')[1:]
      for part in parts:
          head, rest = part.split(
              '\n', 1)
          rest = ' '.join(
              rest.split())
          out.append(rest)
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
key:
  with open('rules.txt') as f:
      text = f.read()

  def pieces(text):
      out = []
      parts = text.split('# ')[1:]
      for part in parts:
          head, rest = part.split(
              '\n', 1)
          rest = ' '.join(
              rest.split())
          out.append(
              head + '. ' + rest)
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
accept:
  with open('rules.txt') as f:
      text = f.read()

  def pieces(text):
      out = []
      parts = text.split('# ')[1:]
      for part in parts:
          head, rest = part.split(
              '\n', 1)
          rest = ' '.join(
              rest.split())
          out.append(
              f'{head}. {rest}')
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reject:
  with open('rules.txt') as f:
      text = f.read()

  def pieces(text):
      out = []
      parts = text.split('# ')[1:]
      for part in parts:
          head, rest = part.split(
              '\n', 1)
          rest = ' '.join(
              rest.split())
          out.append(rest)
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: The heading is lost. A piece about tripods may never say that it is about photos.
reject:
  with open('rules.txt') as f:
      text = f.read()

  def pieces(text):
      out = []
      parts = text.split('# ')[1:]
      for part in parts:
          head, rest = part.split(
              '\n', 1)
          rest = ' '.join(
              rest.split())
          out.append(
              head)
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: That is the heading alone. The text belongs to it.
reject:
  with open('rules.txt') as f:
      text = f.read()

  def pieces(text):
      out = []
      parts = text.split('# ')[1:]
      for part in parts:
          head, rest = part.split(
              '\n', 1)
          rest = ' '.join(
              rest.split())
          out.append(
              head + rest)
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: `Animals` and `Dogs` grow together. Put a dot and a space between them.
reject:
  with open('rules.txt') as f:
      text = f.read()

  def pieces(text):
      out = []
      parts = text.split('# ')[1:]
      for part in parts:
          head, rest = part.split(
              '\n', 1)
          rest = ' '.join(
              rest.split())
          out.append(
              rest + ' ' + head + '.')
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: The heading comes first, then the text.
reject:
  with open('rules.txt') as f:
      text = f.read()

  def pieces(text):
      out = []
      parts = text.split('# ')[1:]
      for part in parts:
          head, rest = part.split(
              '\n', 1)
          rest = ' '.join(
              rest.split())
          out.append(
              head + '. ' + rest)
          return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: `return` stands in the loop, so you get the first piece only.
reject:
  with open('rules.txt') as f:
      text = f.read()

  def pieces(text):
      out = []
      parts = text.split('# ')[1:]
      for part in parts:
          head, rest = part.split(
              '\n', 1)
          rest = ' '.join(
              rest.split())
          out.append(
              head + ' ' + rest)
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: The dot behind the heading is missing: `Animals.` and then the text.
reject:
  with open('rules.txt') as f:
      text = f.read()

  def pieces(text):
      out = []
      parts = text.split('# ')[1:]
      for part in parts:
          head, rest = part.split(
              '\n', 1)
          rest = ' '.join(
              rest.split())
          out.append(
              head + '.' + rest)
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: A space is missing behind the dot.
expect:
  Animals. Dogs may no longe 22
  Photos. Photos are free ev 17
  Food. You may eat what you 23
  Children. Children under 1 17
coach: head\s*\+\s*'\.'\s*\+\s*rest|\{head\}\.\{rest\} => A space is missing behind the dot.
coach: head\s*\+\s*' '\s*\+\s*rest|\{head\} \{rest\} => The dot behind the heading is missing: `Animals.` and then the text.
coach: \n        return out => `return` stands in the loop, so you get the first piece only.
coach: rest\s*\+ => The heading comes first, then the text.
coach: head\s*\+\s*rest => `Animals` and `Dogs` grow together. Put a dot and a space between them.
coach: append\(\s*head\s*\) => That is the heading alone. The text belongs to it.
coach: append\(\s*rest\s*\) => The heading is lost. A piece about tripods may never say that it is about photos.
miss: Four lines. Each begins with its heading, a dot and a space: Animals, Photos, Food, Children.
hint: Join three things: `head`, a dot with a space, and `rest`.
```

# cut.beside What stands beside a piece (320)

```sql body id=a-paper-and-its-pieces
SELECT p.id, d.title,
  d.until, d.readers
FROM pieces p
JOIN docs d ON d.id = p.doc
WHERE p.head = 'Animals'
ORDER BY p.id;
```

```output
id  | title            | until      | readers
----+------------------+------------+--------
P01 | House rules 2024 | 2026-03-01 | all
P03 | House rules 2026 | NULL       | all
```

```widget cell id=valid-today
lang: sql
title: What a guest may read today
task: Today is 12 April 2026. Of the pieces about animals, day tickets and the alarm, show the id and the title of those that count today and that a guest may read. `until` is the first day on which a paper no longer counts, and it is empty (NULL) while nobody has ended it.
code:
  SELECT p.id, d.title
  FROM pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
  ORDER BY p.id;
key:
  SELECT p.id, d.title
  FROM pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= '2026-04-12'
    AND (d.until IS NULL
      OR d.until > '2026-04-12')
    AND d.readers = 'all'
  ORDER BY p.id;
accept:
  SELECT p.id, d.title
  FROM pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= '2026-04-12'
    AND COALESCE(d.until, '9999') > '2026-04-12'
    AND d.readers = 'all'
  ORDER BY p.id;
needs: A paper may be written before it counts. Look at its first day, `start`, too.
  start
reject:
  SELECT p.id, d.title
  FROM pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
  ORDER BY p.id;
reply: Old papers and those for staff are still there. Look at `until` and at `readers`.
reject:
  SELECT p.id, d.title
  FROM pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= '2026-04-12'
    AND (d.until IS NULL
      OR d.until > '2026-04-12')
  ORDER BY p.id;
reply: P39 tells how to stop the alarm. A guest may not read it: look at `readers`.
reject:
  SELECT p.id, d.title
  FROM pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= '2026-04-12'
    AND d.until > '2026-04-12'
    AND d.readers = 'all'
  ORDER BY p.id;
reply: A paper that counts today has no `until` at all, and NULL is not greater than a day. Add `d.until IS NULL OR`.
reject:
  SELECT p.id, d.title
  FROM pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= '2026-04-12'
    AND (d.until = NULL
      OR d.until > '2026-04-12')
    AND d.readers = 'all'
  ORDER BY p.id;
reply: Nothing is equal to NULL, not even NULL. Write `IS NULL`.
reject:
  SELECT p.id, d.title
  FROM pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= '2026-04-12'
    AND d.until IS NULL
      OR d.until > '2026-04-12'
    AND d.readers = 'all'
  ORDER BY p.id;
reply: Without brackets, the `OR` reaches too far. Put `( )` around the two lines about `until`.
reject:
  SELECT p.id, d.title
  FROM pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= '2026-04-12'
    AND d.readers = 'all'
  ORDER BY p.id;
reply: Papers of 2024 are still there. Look at `until`.
reject:
  SELECT p.id, d.title
  FROM pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= '2026-04-12'
    AND d.until > '2026-04-12'
      OR d.until IS NULL
    AND d.readers = 'all'
  ORDER BY p.id;
reply: Without brackets, the `OR` reaches too far. Put `( )` around the two lines about `until`.
reject:
  SELECT p.id, d.title
  FROM pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND (d.until IS NULL
      OR d.until > '2026-04-12')
    AND d.readers = 'all'
  ORDER BY p.id;
reply: A paper may be written before it counts. Look at its first day, `start`, too.
expect:
  P03 | House rules 2026
  P09 | Prices 2026
coach: (=|<>|!=)\s*NULL => Nothing is equal to NULL, not even NULL. Write `IS NULL`.
coach: AND\s+(d\.)?until IS NULL|AND\s+(d\.)?until\s*>[^()]*?\bOR\s+(d\.)?until IS NULL => Without brackets, the `OR` reaches too far. Put `( )` around the two lines about `until`.
coach: ^(?![\s\S]*IS NULL)[\s\S]*until\s*> => A paper that counts today has no `until` at all, and NULL is not greater than a day. Add `d.until IS NULL OR`.
coach: ^(?![\s\S]*until)(?![\s\S]*readers\s*=) => Old papers and those for staff are still there. Look at `until` and at `readers`.
coach: ^(?![\s\S]*until) => Papers of 2024 are still there. Look at `until`.
coach: ^(?![\s\S]*readers\s*(=|<>|!=|IN)) => P39 tells how to stop the alarm. A guest may not read it: look at `readers`.
miss: Two rows: P03 from the house rules of 2026, and P09 from the prices of 2026.
hint: Three questions about the paper: has it begun, is it not over, and may all read it?
```
