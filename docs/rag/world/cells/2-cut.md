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
  print('Gates')
  print('The gates open at 9:00 and')
  print('close at 18:00.')
  print('Bus and car')
  print('Bus 12 stops at the gate.')
reply: These lines were typed by hand. Let `seen` choose them from the page.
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
reply: Nothing here asks about `hidden`, and the paragraph about bus 7 has it. Look into `attrs`, too.
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      if tag in OUT:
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
reply: Nothing here asks about `hidden`, and the paragraph about bus 7 has it. Look into `attrs`, too.
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      if tag in OUT:
          return False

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
reply: For all other tags, `seen` gives nothing back, and that counts as a no. End it with `return True`.
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      if tag in OUT or 'hidden' in attrs:
          return False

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
reply: For all other tags, `seen` gives nothing back, and that counts as a no. End it with `return True`.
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
      return not (tag in OUT and 'hidden' in attrs)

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
reply: This throws a tag out only if both are true of it. One is enough: write `or`.
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      if tag in OUT and 'hidden' in attrs:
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
reply: This throws a tag out only if both are true of it. One is enough: write `or`.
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
      return tag in OUT or 'hidden' in attrs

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
      return tag not in OUT and 'hidden' not in tag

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
      return tag not in OUT and not attrs['hidden']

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
      return tag not in OUT and 'hidden' not in attrs.values()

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
reply: The values are the wrong place: `hidden` is a name, and its value is None. Ask whether the name is `in attrs`.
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
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      return tag not in OUT, 'hidden' not in attrs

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
reply: With a comma, `seen` gives back a pair, and a pair always counts as yes. Join the two tests with `and`.
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      if tag not in OUT:
          return True
      if 'hidden' not in attrs:
          return True
      return False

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
reply: Here `<p hidden>` gets its yes before anybody asks about `hidden`. Ask for both before you say True.
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      if tag in OUT:
          return True
      return False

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
      return tag not in OUT and 'hidden' in attrs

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
reply: Turned round: a tag that has `hidden` is one that nobody sees.
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      return tag != OUT and 'hidden' not in attrs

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
reply: `tag` is one word, and `OUT` holds four, so they are never equal. Ask with `in` or `not in`.
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def seen(tag, attrs):
      return tag not in OUT and hidden not in attrs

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
reply: `hidden` is a text here, so it needs quote marks.
needs: These lines were typed by hand. Let `seen` choose them from the page.
  seen(t, dict(a))
expect:
  Gates
  The gates open at 9:00 and
  close at 18:00.
  Bus and car
  Bus 12 stops at the gate.
coach: attrs\.get\(\s*['"]hidden|attrs\[\s*['"]hidden => `hidden` stands there without a value, so `get` gives None, and `[ ]` stops where it is missing. Ask whether the name is `in attrs`.
coach: attrs\.values => The values are the wrong place: `hidden` is a name, and its value is None. Ask whether the name is `in attrs`.
coach: attrs\s*(!=|==)|(!=|==)\s*attrs => `attrs` is a dict of all attributes, and it is never equal to one word. Ask whether the name is `in attrs`.
coach: tag\s*(!=|==)\s*['"]hidden|['"]hidden['"]\s+(not\s+)?in\s+tag\b|['"]nav['"]\s*,\s*['"]hidden => `hidden` is no tag. It stands inside one, as in `<p hidden>`. Look for it in `attrs`.
coach: (?<!['"\w])hidden\s+(not\s+)?in\s+attrs => `hidden` is a text here, so it needs quote marks.
coach: tag\s*(!=|==)\s*OUT => `tag` is one word, and `OUT` holds four, so they are never equal. Ask with `in` or `not in`.
coach: not in OUT\s+or\b|not in attrs\s+or\b => With `or`, one good sign is enough. Here both must hold: join them with `and`.
coach: not\s*\(\s*tag in OUT\s+and|if\s*[(]?\s*tag in OUT\s+and => This throws a tag out only if both are true of it. One is enough: write `or`.
coach: ^(?=[\s\S]*return False)(?![\s\S]*return\s+(True|tag|not|\(|')) => For all other tags, `seen` gives nothing back, and that counts as a no. End it with `return True`.
coach: return [^\n]*OUT\s*, => With a comma, `seen` gives back a pair, and a pair always counts as yes. Join the two tests with `and`.
coach: if tag not in OUT:\s*return True => Here `<p hidden>` gets its yes before anybody asks about `hidden`. Ask for both before you say True.
coach: (?<!not )(?<!not \()(?<!if )\btag in OUT|if tag in OUT:\s*return True => Turned round: `OUT` holds the tags that nobody reads.
coach: (return|and|or)\s+['"]hidden['"]\s+in\s+attrs => Turned round: a tag that has `hidden` is one that nobody sees.
coach: def seen\(tag, attrs\):\s*\n\s*return True => `seen` says True to all of it, also to the style and the script.
coach: ^(?![\s\S]*['"]hidden) => Nothing here asks about `hidden`, and the paragraph about bus 7 has it. Look into `attrs`, too.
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
task: Finish `clean`. Two things are done: the joined letters are taken apart, and the lines with the number of the page are out. Now join the words that were broken at the end of a line. Then let every other line end become a space. The last two lines of the program try `clean` on another text.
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
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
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
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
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
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reject:
  print('water True')
  print('office True')
  print('page False')
  print('the blue True')
  print('38 words')
  print('repair the roof')
reply: These lines were typed by hand. Let `clean` mend the text of the file.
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
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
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
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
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
      return text.replace('\n', ' ')

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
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
      text = text.replace('-\n', '')
      return text

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: The broken words are joined. Now the other line ends: `the` and `blue` still stand on two lines.
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      return text.replace("-\n", "")

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: The broken words are joined. Now the other line ends: `the` and `blue` still stand on two lines.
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
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: By then every line end is a space, so `-\n` stands nowhere. Join the broken words first.
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      text = text.replace('\n', ' ')
      return text.replace('-\n', '')

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: By then every line end is a space, so `-\n` stands nowhere. Join the broken words first.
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
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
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
      text = text.replace('-', '')
      return ' '.join(text.split())

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: The line end behind the dash is still there, so `wa` and `ter` stay apart. Take out both at once: `'-\n'`.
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
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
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
      text = text.replace('\n', '')
      return ' '.join(text.split())

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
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
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: A text does not change itself. Put the new one back, as in `text = text.replace(...)`.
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
      return ''.join(text.split())

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: With an empty text between them, all words grow together. Put a space in the quote marks: `' '.join(...)`.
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
      return text.split()

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: `split` gives a list of words, not a text. Put them together again: `' '.join(...)`.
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
      text = text.split()
      return text

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: `split` gives a list of words, not a text. Put them together again: `' '.join(...)`.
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
      text = ' '.join(text)
      return text

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: This puts a space between single letters. First cut the text into words: `text.split()`.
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
      return text.join(' ')

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: Turned round: what goes between the words stands in front, as in `' '.join(...)`.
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
      ' '.join(text.split())
      return text

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: A text does not change itself. Put the new one back, as in `text = text.replace(...)`.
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
      text = text.replace('\n', ' ')

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: `clean` gives nothing back. End it with a `return`.
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      text = text.replace('wa-\nter', 'water')
      return ' '.join(text.split())

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: That mends one word, and only in this file. Name what all broken words have: `'-\n'`.
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      text = text.strip('-\n')
      return ' '.join(text.split())

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: `strip` works at the two ends of the whole text only. Use `replace`: it finds the broken words in the middle, too.
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      text = text.replace('-/n', '')
      return ' '.join(text.split())

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = 're-\npair the\nroof'
  print(clean(odd))
reply: A line end is written `\n`, with a backslash. The slash of `/n` leans the other way.
needs: These lines were typed by hand. Let `clean` mend the text of the file.
  clean(f.read())
expect:
  water True
  office True
  page False
  the blue True
  38 words
  repair the roof
coach: /n => A line end is written `\n`, with a backslash. The slash of `/n` leans the other way.
coach: ^(?![\s\S]*return) => `clean` gives nothing back. End it with a `return`.
coach: \n    (text\.replace|['"] ['"]\.join)\( => A text does not change itself. Put the new one back, as in `text = text.replace(...)`.
coach: strip\( => `strip` works at the two ends of the whole text only. Use `replace`: it finds the broken words in the middle, too.
coach: wa- => That mends one word, and only in this file. Name what all broken words have: `'-\n'`.
coach: text\.join\( => Turned round: what goes between the words stands in front, as in `' '.join(...)`.
coach: ['"] ['"]\.join\(\s*text\s*\) => This puts a space between single letters. First cut the text into words: `text.split()`.
coach: return text(\.replace\([^\n]*?\))?\.split\([^)]*\)\s*\n|text\s*=\s*text\.split\(\)\s*\n\s*return text\s*\n => `split` gives a list of words, not a text. Put them together again: `' '.join(...)`.
coach: (?<!['"])(''|"")\.join\([^\n]*split\(\)\s*\) => With an empty text between them, all words grow together. Put a space in the quote marks: `' '.join(...)`.
coach: replace\(\s*['"]-\\n['"]\s*,\s*(' '|" ") => A space in place of the dash gives `wa ter`. Put nothing there: `''`.
coach: replace\(\s*['"]\\n['"]\s*,\s*(''|"")\s*\) => That takes the line ends away with nothing in their place, so two words grow together. `' '.join(text.split())` leaves a space.
coach: (split\(\)\)|\\n['"]\s*,\s*(' '|" ")\s*\))[\s\S]*replace\(\s*['"]-\\n => By then every line end is a space, so `-\n` stands nowhere. Join the broken words first.
coach: replace\(\s*['"]-['"] => The line end behind the dash is still there, so `wa` and `ter` stay apart. Take out both at once: `'-\n'`.
coach: ^(?=[\s\S]*replace\(\s*['"]-\\n['"]\s*,\s*(''|"")\s*\))(?![\s\S]*(join\(\s*text\.(split\(\)|replace)|['"]\\n['"]\s*,)) => The broken words are joined. Now the other line ends: `the` and `blue` still stand on two lines.
coach: '\\n'\.join\(lines\)\n    return text\n => `clean` still gives the text back with its line ends and broken words.
coach: ^(?![\s\S]*['"]-\\n) => `wa-ter` is still two parts. Look for a dash with a line end behind it: `'-\n'`.
miss: First: True, True, False, True, and 38 words. Then: repair the roof.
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
task: Five answers stand in the house rules. Finish `whole`: it counts how many of them stand whole inside one piece. Each counts once, also if two pieces hold it. The last line tries that: it hands over every piece twice, and must still give 5.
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
  print(whole(pieces + pieces))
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
  print(whole(pieces + pieces))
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
  print(whole(pieces + pieces))
reject:
  print('8 11 2')
  print('16 6 3')
  print('32 3 4')
  print('64 2 5')
  print('5')
reply: These lines were typed by hand. Let `whole` look into the pieces.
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
  print(whole(pieces + pieces))
reply: The `n += 1` right below `for text` counts every answer, whole or torn. Count only after a find in a piece.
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
  print(whole(pieces + pieces))
reply: That asks whether a whole piece is the same as the answer. Look for the text `in` each piece.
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
              if text == piece:
                  n += 1
                  break
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  print(whole(pieces + pieces))
reply: That asks whether a whole piece is the same as the answer. Look for the text `in` each piece.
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
  print(whole(pieces + pieces))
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
  print(whole(pieces + pieces))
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
      for piece in pieces:
          if needed in piece:
              n += 1
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  print(whole(pieces + pieces))
reply: `needed` is the whole list. Look for one answer: `text`.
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
  print(whole(pieces + pieces))
reply: `return` stands in the loop, so the function stops too early. Move it to the left, below `for`.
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
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  print(whole(pieces + pieces))
reply: This counts an answer again for each piece that holds it, so the last line gives 10. Stop at the first find, with `break`.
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
      for piece in pieces:
          for text in needed:
              n += piece.count(text)
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  print(whole(pieces + pieces))
reply: This counts an answer again for each piece that holds it, so the last line gives 10. Stop at the first find, with `break`.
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
  print(whole(pieces + pieces))
reply: This `break` stands outside the `if`, so only one piece is looked at. Move it in, below `n += 1`.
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
      return sum(t in p for t in needed for p in pieces)

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  print(whole(pieces + pieces))
reply: This counts an answer again for each piece that holds it, so the last line gives 10. Stop at the first find, with `break`.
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
          for piece in pieces:
              if text in piece:
                  n += 1
                  break
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  print(whole(pieces + pieces))
reply: The `n += 1` right below `for text` counts every answer, whole or torn. Count only after a find in a piece.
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
          if text in pieces[0]:
              n += 1
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  print(whole(pieces + pieces))
reply: This looks into one piece only. Go through all of them with a second `for`.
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
          if text in words:
              n += 1
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  print(whole(pieces + pieces))
reply: `words` holds single words, and an answer has several. Look into the pieces.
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
              if text not in piece:
                  n += 1
                  break
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  print(whole(pieces + pieces))
reply: Turned round: this counts an answer when a piece does not hold it.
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
              else:
                  break
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  print(whole(pieces + pieces))
reply: This stops at the first piece that does not hold the answer. Stop after a find, and go on otherwise.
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
      for piece in pieces:
          for text in needed:
              if text in piece:
                  n += 1
                  break
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  print(whole(pieces + pieces))
reply: The `break` stops after the first answer in a piece, and a long piece holds several. Let the loop over `needed` be the outer one.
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

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  print(whole(pieces + pieces))
reply: `whole` gives nothing back. End it with `return n`, below `for`.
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
                  n = 1
                  break
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  print(whole(pieces + pieces))
reply: This sets `n` to 1 each time. To add one, write `n += 1`.
needs: These lines were typed by hand. Let `whole` look into the pieces.
  whole(pieces)
expect:
  8 11 2
  16 6 3
  32 3 4
  64 2 5
  5
coach: join\(\s*pieces\s*\) => This glues the pieces together again, so every answer is whole. Look into one piece at a time.
coach: text in pieces(?!\[)|text == piece|piece == text => That asks whether a whole piece is the same as the answer. Look for the text `in` each piece.
coach: ^(?![\s\S]*def whole[\s\S]*return) => `whole` gives nothing back. End it with `return n`, below `for`.
coach: pieces\[ => This looks into one piece only. Go through all of them with a second `for`.
coach: text in words => `words` holds single words, and an answer has several. Look into the pieces.
coach: text not in piece => Turned round: this counts an answer when a piece does not hold it.
coach: else:\s*break => This stops at the first piece that does not hold the answer. Stop after a find, and go on otherwise.
coach: for piece in pieces:\s*for text in needed:[\s\S]*break => The `break` stops after the first answer in a piece, and a long piece holds several. Let the loop over `needed` be the outer one.
coach: needed in  => `needed` is the whole list. Look for one answer: `text`.
coach: piece in text|\bp in text => Turned round: the answer must stand in the piece.
coach: \n {8,}return n => `return` stands in the loop, so the function stops too early. Move it to the left, below `for`.
coach: (?<!\+)(?<!-)=\s*\+?\s*1\b => This sets `n` to 1 each time. To add one, write `n += 1`.
coach: for text in needed:\s*\n\s*n \+= 1 => The `n += 1` right below `for text` counts every answer, whole or torn. Count only after a find in a piece.
coach: n \+= 1\n( {8}| {12})break => This `break` stands outside the `if`, so only one piece is looked at. Move it in, below `n += 1`.
coach: \w+ in (piece|p):\s*n \+= 1\s*\n(?!\s*break)|\.count\(|sum\(\s*\w+ in \w+ for => This counts an answer again for each piece that holds it, so the last line gives 10. Stop at the first find, with `break`.
miss: Four lines: the size, the number of pieces, and how many of the five answers are whole. Then a 5.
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
task: Finish `cut`: each piece has `size` words, and its first `twice` words are the last ones of the piece before. The program shows two short pieces, with 2 of 5 words twice. Then it cuts into 16 words, and prints how many are twice, the number of pieces, and how many times the text is stored.
code:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = size
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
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

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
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

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reject:
  print('# Animals Dogs may no')
  print('may no longer come into')
  print('0 6 1.0')
  print('4 7 1.29')
  print('8 10 1.87')
reply: These lines were typed by hand. Let `cut` make the pieces.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = size
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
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

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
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

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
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
      end = len(words) - twice
      step = twice
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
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
      end = len(words) - twice
      step = twice - size
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: Turned round: this step is below zero, so `range` goes nowhere. Take the smaller number away from `size`.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = size - 4
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: A number is fixed here. The function must work for other values, too: write `size` and `twice`.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = 16 - twice
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: A number is fixed here. The function must work for other values, too: write `size` and `twice`.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = size - twice - 1
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: One word off. A piece has `size` words, and `twice` of them are old: the rest is the step.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = size - twice + 1
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: One word off. A piece has `size` words, and `twice` of them are old: the rest is the step.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - 1
      step = size - twice
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: `end` was right: the last piece must neither be missing nor be only a repeat. The line below it is yours.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words)
      step = size - twice
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: `end` was right: the last piece must neither be missing nor be only a repeat. The line below it is yours.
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

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: Now the pieces are longer than `size`. Leave the size as it is, and start each piece earlier.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = size // 2
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: Two pieces of 5 words, then three lines. With 0 words twice, the text is stored once; with 8 of 16, nearly two times.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - size
      step = size - twice
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: `end` was right: the last piece must neither be missing nor be only a repeat. The line below it is yours.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = size - twice - twice
      return [
          words[i:i+size] for i in
          range(0, end, step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: That takes the old words away two times. Once is enough.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = size - twice
      return [
          words[i:i+step] for i in
          range(0, end, step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: Now each piece has only its new words. Let it keep `size` words, and start the next one earlier.
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      step = size
      return [
          words[i-twice:i+size] for i in
          range(0, end, step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
reply: The first piece would begin before the first word. Leave the pieces as they are, and make the step shorter.
needs: These lines were typed by hand. Let `cut` make the pieces.
  cut(words, 16, twice)
expect:
  # Animals Dogs may no
  may no longer come into
  0 6 1.0
  4 7 1.29
  8 10 1.87
coach: step\s*=\s*(size\s*\+\s*twice|twice\s*\+\s*size) => With a longer step, words between two pieces get lost. The step must be shorter than a piece.
coach: size\s*(=\s*size\s*\+|\+=)\s*twice|i\s*\+\s*size\s*\+\s*twice => Now the pieces are longer than `size`. Leave the size as it is, and start each piece earlier.
coach: twice\s*-\s*size => Turned round: this step is below zero, so `range` goes nowhere. Take the smaller number away from `size`.
coach: size\s*-\s*twice\s*-\s*twice|size\s*-\s*2\s*\* => That takes the old words away two times. Once is enough.
coach: i\s*:\s*i\s*\+\s*(step|size\s*-\s*twice) => Now each piece has only its new words. Let it keep `size` words, and start the next one earlier.
coach: i\s*-\s*twice => The first piece would begin before the first word. Leave the pieces as they are, and make the step shorter.
coach: step\s*=\s*size\s*\n => The next piece still starts behind the last one. Start it `twice` words earlier.
coach: step\s*=\s*twice => That is how much two pieces share. The step is what is new in each piece.
coach: step\s*=\s*(size|\d+)\s*(-\s*\d+)?\s*\n|step\s*=\s*\d+\s*-\s*twice => A number is fixed here. The function must work for other values, too: write `size` and `twice`.
coach: step\s*=\s*size\s*-\s*twice\s*[+-]\s*1 => One word off. A piece has `size` words, and `twice` of them are old: the rest is the step.
coach: end = len\(words\)(?!\s*-\s*twice)[^\n]*\n\s*step => `end` was right: the last piece must neither be missing nor be only a repeat. The line below it is yours.
miss: Two pieces of 5 words, then three lines. With 0 words twice, the text is stored once; with 8 of 16, nearly two times.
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
  why: That is without any overlap: 100 divided by 20.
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
task: The house rules have a heading for each subject: a line that begins with `#`. Finish `pieces`: one piece for each heading, and the heading, a dot and a space stand in front of its text. The program prints the first 26 signs of each piece, and how many words it has.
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
  print('Animals. Dogs may no longe 22')
  print('Photos. Photos are free ev 17')
  print('Food. You may eat what you 23')
  print('Children. Children under 1 17')
reply: These lines were typed by hand. Let `pieces` cut the file.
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
          out.append(head + '. ')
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
          out.append(head + ': ' + rest)
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: Behind the heading, the task wants a dot and a space: `'. '`.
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
          out.append(head + ', ' + rest)
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: Behind the heading, the task wants a dot and a space: `'. '`.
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
          out.append(' '.join([head, rest]))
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
          out.append((head, rest))
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: Here `append` gets a list or a pair. Give it one text, joined with `+`.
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
          out.append(part)
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: `part` is the raw text, with its line ends and without the dot. Build the piece from `head` and `rest`.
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
          out.append('# ' + head + '. ' + rest)
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: The `#` only marks a heading in the file. It stays out of the piece.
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
          out.append('head. ' + rest)
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: In quote marks, `head` is only a word. Take it out of them, and it is the heading.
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
          out = head + '. ' + rest
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: This writes over the list. Put each piece into it: `out.append(...)`.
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
          out.append(head + '. ' + rest)

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: `pieces` gives nothing back. End it with `return out`.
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
          out.append(head, '. ', rest)
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: `append` takes one thing. Join the texts with `+`, not with a comma.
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
          out.append(head + '.')
          out.append(rest)
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: That makes two pieces out of one. Join heading and text, and `append` once.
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
          out.append('{head}. {rest}')
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
reply: Without an `f` in front of the quote marks, the braces are plain signs. Write `f'...'`.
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
needs: These lines were typed by hand. Let `pieces` cut the file.
  pieces(text)
expect:
  Animals. Dogs may no longe 22
  Photos. Photos are free ev 17
  Food. You may eat what you 23
  Children. Children under 1 17
coach: \n        return out => `return` stands in the loop, so you get the first piece only.
coach: append\(\s*head[^\n]*\)\s*out\.append\( => That makes two pieces out of one. Join heading and text, and `append` once.
coach: ^(?![\s\S]*return) => `pieces` gives nothing back. End it with `return out`.
coach: \n        out =  => This writes over the list. Put each piece into it: `out.append(...)`.
coach: append\(\s*[\[(] => Here `append` gets a list or a pair. Give it one text, joined with `+`.
coach: append\(\s*part => `part` is the raw text, with its line ends and without the dot. Build the piece from `head` and `rest`.
coach: ['"]# ?['"]\s*\+|['"]# ?\{ => The `#` only marks a heading in the file. It stays out of the piece.
coach: ['"]head\b => In quote marks, `head` is only a word. Take it out of them, and it is the heading.
coach: append\(\s*head\s*,|append\(\s*head\s*\+\s*['"][^'"]*['"]\s*, => `append` takes one thing. Join the texts with `+`, not with a comma.
coach: append\(\s*['"]\{ => Without an `f` in front of the quote marks, the braces are plain signs. Write `f'...'`.
coach: head\s*\+\s*['"]\.['"]\s*\+\s*rest|\{head\}\.\{rest\} => A space is missing behind the dot.
coach: head\s*\+\s*['"] ['"]\s*\+\s*rest|\{head\} \{rest\}|['"] ['"]\.join\(\s*[\[(]\s*head\s*, => The dot behind the heading is missing: `Animals.` and then the text.
coach: head\s*\+\s*['"][^.'" ]|\{head\}[^.{ ] => Behind the heading, the task wants a dot and a space: `'. '`.
coach: rest\s*\+|\{rest\}[^\n]*\{head\} => The heading comes first, then the text.
coach: head\s*\+\s*rest|\{head\}\{rest\} => `Animals` and `Dogs` grow together. Put a dot and a space between them.
coach: append\(\s*head\s*(\+\s*['"][. ]*['"]\s*)?\) => That is the heading alone. The text belongs to it.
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
title: What a guest may read, on three days
task: Take the last day of the old rules, the first day of the new ones, and today, 12 April 2026. For each day, show the pieces that count on it and that a guest may read. `start` is the first day on which a paper counts. `until` is the first day on which it no longer counts, and it is empty (NULL) while nobody has ended the paper.
code:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
  ORDER BY day, p.id;
key:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND (d.until IS NULL
      OR d.until > day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
accept:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND day >= d.start
    AND day < COALESCE(d.until, '9999')
    AND d.readers = 'all'
  ORDER BY day, p.id;
reject:
  SELECT '2026-02-28', 'P01', 'House rules 2024'
  UNION ALL SELECT '2026-02-28', 'P08', 'Prices 2024'
  UNION ALL SELECT '2026-03-01', 'P03', 'House rules 2026'
  UNION ALL SELECT '2026-03-01', 'P09', 'Prices 2026'
  UNION ALL SELECT '2026-04-12', 'P03', 'House rules 2026'
  UNION ALL SELECT '2026-04-12', 'P09', 'Prices 2026';
reply: These rows were typed by hand. Let the query find them in `pieces`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
  ORDER BY day, p.id;
reply: Nothing here asks about the paper and the day. There are three questions: has it begun, is it over, and who may read it?
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND (d.until IS NULL
      OR d.until > day)
  ORDER BY day, p.id;
reply: P39 tells how to stop the alarm. A guest may not read it: look at `readers`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND (d.until IS NULL
      OR d.until > day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: The rules of March already count in February. Look at `start`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: Old papers still count after their end. Look at `until`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: Old papers still count after their end. Look at `until`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND d.until > day
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: A paper that nobody has ended has no `until`, and NULL is not greater than a day. Add `d.until IS NULL OR`, in brackets.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND d.until IS NULL
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: This keeps only papers that nobody has ended yet. In February the old rules still counted: add `OR d.until > day`, in brackets.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND (d.until = NULL
      OR d.until > day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: Nothing is equal to NULL, not even NULL. Write `IS NULL`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND d.until IS NULL
      OR d.until > day
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: Without brackets, the `OR` reaches too far. Put `( )` around the two tests of `until`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND d.until > day
      OR d.until IS NULL
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: Without brackets, the `OR` reaches too far. Put `( )` around the two tests of `until`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND (d.until IS NULL
      OR d.until >= day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: On the day `until`, a paper no longer counts. So the test must not take that day itself: no `=` here.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start < day
    AND (d.until IS NULL
      OR d.until > day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: `start` is the first day on which a paper counts. So the test must take that day, too: put a `=` behind the sign.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start >= day
    AND (d.until IS NULL
      OR d.until > day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: A paper counts from `start` on. So its `start` is the day itself or an earlier one: `d.start <= day`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND (d.until IS NULL
      OR d.until < day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: Turned round: this keeps the papers that are over. The day must come before `until`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND (d.until IS NULL
      AND d.until > day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: No paper has an end and also has none. Between these two tests goes an `OR`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND (d.until IS NULL
      OR d.until <> day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: A paper is over on the day `until`, and on all days after it. Ask for `d.until > day`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND (d.until IS NULL
      OR d.until > day)
    AND p.readers = 'all'
  ORDER BY day, p.id;
reply: Days and readers stand beside the paper, in the table `docs`. Its short name here is `d`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= days
    AND (d.until IS NULL
      OR d.until > days)
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: `days` is the table. Its column is called `day`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    WHERE d.start <= day
    AND (d.until IS NULL
      OR d.until > day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: One `WHERE` is enough. Each further test begins with `AND`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND NOT (d.until <= day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: Where `until` is empty, this test gives neither yes nor no, and the row is gone. Ask for `IS NULL`, too.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND d.until IS NOT NULL
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: This keeps only papers that somebody has ended. The empty `until` belongs to those that still count.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND day BETWEEN d.start
      AND COALESCE(d.until, '9999')
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: `BETWEEN` takes both ends, and on the day `until` a paper no longer counts. Write two tests, one for `start` and one for `until`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= '2026-04-12'
    AND (d.until IS NULL
      OR d.until > '2026-04-12')
    AND d.readers = 'all'
  ORDER BY day, p.id;
reply: That is one fixed day, for all three. Compare with the column `day`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND (d.until IS NULL
      OR d.until > day)
    AND d.readers = 'guest'
  ORDER BY day, p.id;
reply: A guest may read the papers whose `readers` are `all`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND (d.until IS NULL
      OR d.until > day)
    AND d.readers = all
  ORDER BY day, p.id;
reply: `all` is a text here, so it needs quote marks: `'all'`.
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE p.head IN ('Animals',
    'Day ticket', 'Alarm')
    AND d.start <= day
    AND (d.until IS NULL
      OR d.until > day)
    d.readers = 'all'
  ORDER BY day, p.id;
reply: Between two tests goes an `AND`.
needs: These rows were typed by hand. Let the query find them in `pieces`.
  pieces
expect:
  2026-02-28 | P01 | House rules 2024
  2026-02-28 | P08 | Prices 2024
  2026-03-01 | P03 | House rules 2026
  2026-03-01 | P09 | Prices 2026
  2026-04-12 | P03 | House rules 2026
  2026-04-12 | P09 | Prices 2026
syntax: [Rr][Ee][Aa][Dd][Ee][Rr][Ss]\s*=\s*[Aa][Ll][Ll]\b => `all` is a text here, so it needs quote marks: `'all'`.
syntax: [Ww][Hh][Ee][Rr][Ee][\s\S]*[Ww][Hh][Ee][Rr][Ee] => One `WHERE` is enough. Each further test begins with `AND`.
syntax: \)\s+(d\.)?([Ss][Tt][Aa][Rr][Tt]|[Uu][Nn][Tt][Ii][Ll]|[Rr][Ee][Aa][Dd][Ee][Rr][Ss])\b => Between two tests goes an `AND`.
coach: \b[pP]\.([Ss][Tt][Aa][Rr][Tt]|[Uu][Nn][Tt][Ii][Ll]|[Rr][Ee][Aa][Dd][Ee][Rr][Ss]) => Days and readers stand beside the paper, in the table `docs`. Its short name here is `d`.
coach: [<>=]\s*[Dd][Aa][Yy][Ss]\b(?!\.)|\b[Dd][Aa][Yy][Ss]\s*[<>=] => `days` is the table. Its column is called `day`.
coach: (=|<>|!=)\s*[Nn][Uu][Ll][Ll] => Nothing is equal to NULL, not even NULL. Write `IS NULL`.
coach: [Ww][Hh][Ee][Rr][Ee][\s\S]*['\"]2026- => That is one fixed day, for all three. Compare with the column `day`.
coach: [Bb][Ee][Tt][Ww][Ee][Ee][Nn]\s+(d\.)?[Ss][Tt][Aa][Rr][Tt] => `BETWEEN` takes both ends, and on the day `until` a paper no longer counts. Write two tests, one for `start` and one for `until`.
coach: [Aa][Nn][Dd]\s+(day\s*<=?\s*)?(d\.)?[Uu][Nn][Tt][Ii][Ll][^()]*\b[Oo][Rr]\b => Without brackets, the `OR` reaches too far. Put `( )` around the two tests of `until`.
coach: [Uu][Nn][Tt][Ii][Ll]\s*>\s*day\s+[Aa][Nn][Dd]\s+(d\.)?[Uu][Nn][Tt][Ii][Ll]\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]|[Uu][Nn][Tt][Ii][Ll]\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]\s+[Aa][Nn][Dd]\s+(d\.)?[Uu][Nn][Tt][Ii][Ll]\s*> => No paper has an end and also has none. Between these two tests goes an `OR`.
coach: [Uu][Nn][Tt][Ii][Ll]\s*(<>|!=)\s*day|day\s*(<>|!=)\s*(d\.)?[Uu][Nn][Tt][Ii][Ll] => A paper is over on the day `until`, and on all days after it. Ask for `d.until > day`.
coach: [Uu][Nn][Tt][Ii][Ll]\s*>=|day\s*<=\s*(d\.)?[Uu][Nn][Tt][Ii][Ll] => On the day `until`, a paper no longer counts. So the test must not take that day itself: no `=` here.
coach: [Ss][Tt][Aa][Rr][Tt]\s*<(?!=)|day\s*>(?!=)\s*(d\.)?[Ss][Tt][Aa][Rr][Tt] => `start` is the first day on which a paper counts. So the test must take that day, too: put a `=` behind the sign.
coach: [Ss][Tt][Aa][Rr][Tt]\s*(>|=)|day\s*(<|=)=?\s*(d\.)?[Ss][Tt][Aa][Rr][Tt] => A paper counts from `start` on. So its `start` is the day itself or an earlier one: `d.start <= day`.
coach: [Nn][Oo][Tt]\s*\(\s*(d\.)?[Uu][Nn][Tt][Ii][Ll]\s*<=?\s*day\s*\) => Where `until` is empty, this test gives neither yes nor no, and the row is gone. Ask for `IS NULL`, too.
coach: (?<![Nn][Uu][Ll][Ll] [Aa][Nn][Dd] )(d\.)?[Uu][Nn][Tt][Ii][Ll]\s*<(?!>)|day\s*>=?\s*(d\.)?[Uu][Nn][Tt][Ii][Ll] => Turned round: this keeps the papers that are over. The day must come before `until`.
coach: [Uu][Nn][Tt][Ii][Ll]\s+[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll] => This keeps only papers that somebody has ended. The empty `until` belongs to those that still count.
coach: ^(?![\s\S]*([Ii][Ss]\s+[Nn][Uu][Ll][Ll]|[Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee]|[Ii][Ff][Nn][Uu][Ll][Ll]))[\s\S]*([Uu][Nn][Tt][Ii][Ll]\s*>|<\s*(d\.)?[Uu][Nn][Tt][Ii][Ll]) => A paper that nobody has ended has no `until`, and NULL is not greater than a day. Add `d.until IS NULL OR`, in brackets.
coach: ^(?![\s\S]*([Uu][Nn][Tt][Ii][Ll]\s*>|<\s*(d\.)?[Uu][Nn][Tt][Ii][Ll]|[Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee]|[Ii][Ff][Nn][Uu][Ll][Ll]))[\s\S]*[Uu][Nn][Tt][Ii][Ll]\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll] => This keeps only papers that nobody has ended yet. In February the old rules still counted: add `OR d.until > day`, in brackets.
coach: [Rr][Ee][Aa][Dd][Ee][Rr][Ss]\s*(=|[Ii][Nn]\s*\()\s*'(?!all')|[Rr][Ee][Aa][Dd][Ee][Rr][Ss]\s*(<>|!=)\s*'all' => A guest may read the papers whose `readers` are `all`.
coach: ^(?![\s\S]*[Uu][Nn][Tt][Ii][Ll])(?![\s\S]*[Ss][Tt][Aa][Rr][Tt])(?![\s\S]*[Rr][Ee][Aa][Dd][Ee][Rr][Ss]) => Nothing here asks about the paper and the day. There are three questions: has it begun, is it over, and who may read it?
coach: ^(?![\s\S]*[Uu][Nn][Tt][Ii][Ll]) => Old papers still count after their end. Look at `until`.
coach: ^(?![\s\S]*[Ss][Tt][Aa][Rr][Tt]) => The rules of March already count in February. Look at `start`.
coach: ^(?![\s\S]*[Rr][Ee][Aa][Dd][Ee][Rr][Ss]) => P39 tells how to stop the alarm. A guest may not read it: look at `readers`.
miss: Two rows for each day: P01 and P08 in February, and P03 and P09 on the two later days.
hint: Three questions about the paper: has it begun on that day, is it not over, and may all read it?
```
