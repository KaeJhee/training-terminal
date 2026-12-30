## Text out of a page {#cut.out}

Before it: <<sec:rag:why.open>>, and Python's <<sec:python:ama.strings|text methods>>. A <<sec:python:exp.classes|class>> you only have to read. Page 2.6 uses SQL's <<sec:sql:int.join|JOIN>> and <<sec:sql:ama.null|NULL>>.

New here? <<sec:rag:why.shut>> says who is who. Nilufar builds Ivy, an assistant that is to answer visitors from the papers of Quillwort Gardens. First the text must come out, and be cut into pieces.

Data people call this [[etl|ETL]]: extract, transform, load. In RAG, many say [[ingestion]].

Here is part of a page from the gardens' website:

```file name=visit.html rows=6-10
```

The words in angle brackets are [[html-tag|tags]]: `<h2>` opens a heading, `</h2>` closes it.

In the next cell, `import` fetches a tool that comes with Python, `HTMLParser`. `with open(...) as f` opens a file, and `f.read()` gives its text. `feed` hands it to the tool, which calls `handle_data` for each piece of text between tags.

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

More came out than we want. `style` holds colours and `script` a line of program. `title` stands on the browser's tab. `nav` is the menu, which visitors see on every page. And bus 7? Its tag is `<p hidden>`. The extra word is an attribute, and the browser does not show such a paragraph.

### What to keep

You write one function, `keep`. It gives back True if we want the text inside a tag, else False. The class below it is finished. It piles the answers up in `show`, one for each open tag. `s` is short for `self`.

- `handle_starttag` asks `keep` about a new tag, and `handle_endtag` takes the answer off again.
- `handle_data` prints only if `all(s.show)` is True: no False on the pile.
- Tags such as `<img>` have no end, so they stay off the pile. HTML has 13, and `ALONE` names six.
- `dict(a)` holds the attributes. For `<p hidden>` that is `{'hidden': None}`: no value.

```widget cell id=only-what-people-see
lang: python
title: Only the text we want
task: Finish `keep`. It gets the name of a tag and its attributes, and gives back True if we keep the text inside, else False. Leave out the tags of `OUT`, and each tag that has the attribute `hidden`. The class below is finished. The last lines try two more tags: both have the attribute `id`, a name of their own, and one of them is hidden, too.
code:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return True

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
key:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return (tag not in OUT and
          'hidden' not in attrs)

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
accept:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      if tag in OUT or 'hidden' in attrs:
          return False
      return True

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  print('Gates')
  print('The gates open at 9:00 and')
  print('close at 18:00.')
  print('Bus and car')
  print('Bus 12 stops at the gate.')
  print('A map')
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return True

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return tag not in OUT

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      if tag in OUT:
          return False
      return True

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      if tag in OUT:
          return False

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      if tag in OUT or 'hidden' in attrs:
          return False

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return 'hidden' not in attrs

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return (tag not in OUT
              or 'hidden' not in attrs)

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return not (tag in OUT and 'hidden' in attrs)

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      if tag in OUT and 'hidden' in attrs:
          return False
      return True

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return (tag in OUT
              and 'hidden' not in attrs)

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return tag in OUT or 'hidden' in attrs

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return (tag not in OUT
              and tag != 'hidden')

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return tag not in OUT and 'hidden' not in tag

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return (tag not in OUT
              and not attrs.get('hidden'))

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return tag not in OUT and not attrs['hidden']

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return tag not in OUT and 'hidden' not in attrs.values()

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return (tag not in OUT
              and attrs != 'hidden')

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return tag not in OUT, 'hidden' not in attrs

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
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
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      if tag in OUT:
          return True
      return False

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return tag not in OUT and 'hidden' in attrs

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return tag != OUT and 'hidden' not in attrs

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return tag not in OUT and hidden not in attrs

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return tag not in OUT and not attrs

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return tag not in OUT and attrs == {}

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return (tag not in OUT
              and len(attrs) < 1)

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return (tag not in OUT and
          attrs != {'hidden': None})

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      if tag in OUT or 'hidden' in attrs:
          return 'no'
      return 'yes'

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      if tag in OUT:
          return 'False'
      elif 'hidden' in attrs:
          return 'False'
      else:
          return 'True'

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      if tag in OUT or 'hidden' in attrs:
          return false
      return True

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      if tag in OUT or 'hidden' in attrs:
          False
      return True

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      tag not in OUT and 'hidden' not in attrs

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      visible = tag not in OUT
      visible = visible and 'hidden' not in attrs

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      print(tag not in OUT and 'hidden' not in attrs)

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      tag not in OUT and 'hidden' not in attrs
      return True

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return True
      if tag in OUT or 'hidden' in attrs:
          return False

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      if 'hidden' not in attrs:
          return True
      return tag not in OUT

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      if tag in OUT or attrs.hidden:
          return False
      return True

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
reject:
  from html.parser import (
      HTMLParser)

  OUT = ('title', 'style',
         'script', 'nav')
  ALONE = ('br', 'hr', 'img',
           'input', 'link', 'meta')

  def keep(tag, attrs):
      return ('tag' not in OUT and
          'hidden' not in attrs)

  class Page(HTMLParser):
      show = []

      def handle_starttag(s, t, a):
          if t not in ALONE:
              s.show.append(
                  keep(t, dict(a)))

      def handle_endtag(s, tag):
          if tag not in ALONE:
              s.show.pop()

      def handle_data(s, data):
          for x in data.split('\n'):
              if x and all(s.show):
                  print(x)

  with open('visit.html') as f:
      Page().feed(f.read())
  more = ('<p id="a">A map</p>'
          '<p id="b" hidden>No</p>')
  Page().feed(more)
needs: These lines were typed by hand. Let `keep` choose them from the page.
  keep(t, dict(a))
expect:
  Gates
  The gates open at 9:00 and
  close at 18:00.
  Bus and car
  Bus 12 stops at the gate.
  A map
coach: (?<![\w'"])(false|true)\b(?!['"]) => Python writes `True` and `False` with a capital letter.
coach: ['"](tag|attrs)['"]\s*[):\n]|['"]tag['"]\s+(not\s+)?in\b => In quote marks, that is only a word. Without them it is what `keep` was given.
coach: return\s*[(]?\s*['"](?!hidden)|=\s*['"](yes|no|True|False)['"] => That is a text, and a text such as `'no'` counts as True. Give back `True` or `False`, without quote marks.
coach: def keep[\s\S]*\bprint\([\s\S]*class Page => `print` only shows something on the screen. `keep` must hand its answer to the class: write `return`.
coach: ^(?![\s\S]*def keep[\s\S]*\breturn\b[\s\S]*class Page) => `keep` gives nothing back, and that counts as a no. Put `return` in front of the answer.
coach: def keep[\s\S]*(\n +|: *)(True|False) *\n[\s\S]*class Page => `True` or `False` alone does nothing. Write `return` in front of it.
coach: def keep\([^\n]*\n+ +return True *\n+ +\S => The first `return` ends the function, so nothing below it ever runs. Ask your questions above it.
coach: ^(?![\s\S]*def keep[\s\S]*\n +(if|elif|for) [\s\S]*class Page)[\s\S]*def keep[^\n]*\n+(?! *return)[\s\S]*\n    return True *\n => The last line says True, whatever stands above it. Put `return` in front of your test, and take that line out.
coach: attrs\.hidden => `attrs` is a dict, so a dot does not work. Ask whether the name `'hidden'` is `in attrs`.
coach: attrs\.get\(\s*['"]hidden|attrs\[\s*['"]hidden => `hidden` stands there without a value, so `get` gives None, and `[ ]` stops where it is missing. Ask whether the name is `in attrs`.
coach: attrs\.values => The values are the wrong place: `hidden` is a name, and its value is None. Ask whether the name is `in attrs`.
coach: (not|if|and|or)\s+[(]?attrs\s*([:)\n]|and\b|or\b|else\b)|(len|bool|any)\(\s*attrs|attrs\s*(==|!=)\s*(\{\s*\}|dict\() => This asks whether there is any attribute at all. A tag that we want can have one, too, such as `id`. Ask only for `hidden`: is it `in attrs`?
coach: attrs\s*(==|!=)\s*\{|\}\s*(==|!=)\s*attrs => This fits only if `hidden` is the one attribute of the tag. It can have others, too, such as `id`. Ask whether the name is `in attrs`.
coach: attrs\s*(!=|==)|(!=|==)\s*attrs => `attrs` is a dict of all attributes, and it is never equal to one word. Ask whether the name is `in attrs`.
coach: tag\s*(!=|==)\s*['"]hidden|['"]hidden['"]\s+(not\s+)?in\s+tag\b|['"]nav['"]\s*,\s*['"]hidden|['"]hidden['"]\s+(not\s+)?in\s+OUT|\(\s*OUT\s*,|OUT\s*\+ => `hidden` is no tag. It stands inside one, as in `<p hidden>`. Look for it in `attrs`.
coach: (?<!['"\w])hidden\s+(not\s+)?in\s+attrs => `hidden` is a text here, so it needs quote marks.
coach: tag\s*(!=|==)\s*OUT => `tag` is one word, and `OUT` holds four, so they are never equal. Ask with `in` or `not in`.
coach: if\s+[(]?tag not in OUT\b[^\n]*:\s*return False|return True if tag in OUT|return False if tag not in OUT => Turned round: `OUT` holds the tags that we leave out.
coach: not in OUT\s+or\b|not in attrs\s+or\b => With `or`, one good sign is enough. Here both must hold: join them with `and`.
coach: not\s*\(\s*tag in OUT\s+and|if\s*[(]?\s*tag in OUT\s+and|if\s*[(]?\s*['"]hidden['"] in attrs\s+and|not\s*\(\s*['"]hidden['"] in attrs\s+and => This leaves a tag out only if both are true of it. One is enough: write `or`.
coach: ^(?=[\s\S]*return False *\n)(?![\s\S]*(return\s+(True|tag|not|\(|'|")|\belse\b)) => For all other tags, `keep` gives nothing back, and that counts as a no. End it with `return True`.
coach: return [^\n]*OUT\s*,|return [^\n]*attrs\s*, => With a comma, `keep` gives back a pair, and a pair always counts as yes. Join the two tests with `and`.
coach: if tag not in OUT:\s*return True => Here `<p hidden>` gets its yes before anybody asks about `hidden`. Ask for both before you say True.
coach: if ['"]hidden['"] not in attrs:\s*return True => Here the style and the script get their yes before anybody asks about `OUT`. Ask for both before you say True.
coach: return\s+(?![(]?not\b)(?![^\n]*\bif\b)[^\n]*(\n {5}[^\n]*)?(?<!not )(?<!not \()\btag in OUT|if\s+(?![(]?not\b)[^\n]*(?<!not )\btag in OUT[^\n]*:\s*return True => Turned round: `OUT` holds the tags that we leave out.
coach: return\s+(?![(]?not\b)(?![^\n]*\bif\b)[^\n]*(\n {5}[^\n]*)?(?<!not )(?<!not \()['"]hidden['"]\s+in\s+attrs|if\s+(?![(]?not\b)[^\n]*(?<!not )['"]hidden['"]\s+in\s+attrs[^\n]*:\s*return True|return True if ['"]hidden['"]\s+in\s+attrs|if ['"]hidden['"] not in attrs:\s*return False => Turned round: a tag that has `hidden` is one that we leave out.
coach: def keep\(tag, attrs\):\s*\n\s*return True => `keep` says True to all of it, also to the style and the script.
coach: ^(?![\s\S]*['"]hidden['"]) => Nothing here asks about `hidden`, and the paragraph about bus 7 has it. Look into `attrs`, too.
coach: ^(?![\s\S]*in OUT) => The tags of `OUT` still come through. Ask whether `tag` is one of them.
miss: Six lines: two headings, two lines about the gates, one about bus 12, and the map.
hint: Two questions with `and` between them: is the tag not in `OUT`, and is `hidden` not in `attrs`?
```

Bus 7 is gone. Hidden places hold old notes, and sometimes orders to a machine: see <<sec:rag:answer.hidden>>.

On many real pages an end tag is missing, and then our pile is wrong. A well-tested library copes with that. But many still hand out menus and hidden paragraphs: leave those out yourself. And read twenty pieces before you go on.

What it cannot tell: other ways to hide a text, such as white letters on white.

You can now take the text that you want out of a page.

```checkpoint
choose: Why does `count('visit')` stand in the first output?
  (x) To the parser, a script is text like any other | Yes. It hands out all that stands between two tags.
  ( ) It stands on the page for visitors | No visitor sees it. The browser runs it.
choose: Your program brought 900 texts out of a website. What comes first?
  ( ) Cut them all into pieces | Then a menu or a script sits in hundreds of pieces before anybody notices.
  (x) Read twenty of them | Yes. No number shows you a lost table or a stray menu as fast as your eyes do.
```

## Text out of a PDF {#cut.clean}

The glasshouses have a heating panel, and its manual is a PDF. This page cannot open one. So we wrote down what may come out of it:

```file name=heating.txt
```

A PDF is made to look the same everywhere, on a screen and on paper. It holds signs and their places on the sheet. Which ones form a line, a heading or a table, a program often has to guess.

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

`text[:92]` is the first 92 signs. Three things are broken:

- The top line of each page came along. The second one stands between the errors E17 and E71.
- `water` was broken at the end of a line. Now a dash and a line end stand in it.
- `office` is there, in the last line but one. Look closely at `oﬃce`: the `ﬃ` is one single sign, made for nicer print. `oﬀ` has another.

So a visitor's word and the word of the paper do not fit, and a [[lexical-search|search by words]] finds nothing. What is broken here stays broken in every later step. That is why [[data-quality]] comes first.

### Mend it, in the right order

[[normalising|Normalising]] means: write the same thing in the same way everywhere. `normalize` with `'NFKC'` turns `ﬃ` into three letters. <<sec:data:clean.lookalikes|Page 3.3 of Databases and Data Cleaning>> shows more such signs. It also makes a plain 2 of the ² in m², so keep the original file.

The rest is yours, and the order counts. In Python, `\n` is the line end. Join the broken words while `-\n` still stands there. `' '.join(text.split())` cuts at every gap and puts one space in, so after it no line end is left.

```widget cell id=mend-the-lines
lang: python
title: Mend the lines
task: Finish `clean`. Two things are done: the joined letters are taken apart, and the lines with the number of the page are out. Now join the words that were broken at the end of a line. Then let every other line end become a space. The last lines of the program try `clean` on another text. Its other dashes must stay.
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
reject:
  print('water True')
  print('office True')
  print('page False')
  print('the blue True')
  print('38 words')
  print('repair: a two- or '
        'three-day job')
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      text = text.replace('-\n', '')
      text = ' '.join(text.split())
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      text = text.replace('-\n', '')
      text = text.replace('\n', ' ')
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
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
      return text.replace('- ', '')

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
      text = text.replace('-', '')
      return text

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      text = text.replace('-\n', '\n')
      return ' '.join(text.split())

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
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
      text = text.replace('-\n', '')
      return ' '.join(text.split())

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = '\n'.join(lines)
      text = text.replace('-\n', '-')
      return ' '.join(text.split())

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = ' '.join(lines)
      text = text.replace('-\n', '')
      return text

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
reject:
  import unicodedata

  def clean(text):
      text = unicodedata.normalize(
          'NFKC', text)
      lines = text.split('\n')
      lines = [x for x in lines
               if 'page' not in x]
      text = ''.join(lines)
      text = text.replace('-', '')
      return text

  with open('heating.txt') as f:
      text = clean(f.read())
  for word in ('water', 'office',
               'page', 'the blue'):
      print(word, word in text)
  print(len(text.split()), 'words')
  odd = ('re-\npair: a two- or\n'
         'three-day job')
  print(clean(odd))
needs: These lines were typed by hand. Let `clean` mend the text of the file.
  clean(f.read())
expect:
  water True
  office True
  page False
  the blue True
  38 words
  repair: a two- or three-day job
coach: (split\(\)\s*\)|\\n['"]\s*,\s*(' '|" ")\s*\))[\s\S]*\n    lines = text\.split => Your line stands above the filter. So the whole text is one line with `page` in it, and the filter throws all of it out. Put your lines below `'\n'.join(lines)`.
coach: return text *\n+    (text|return)\b => What stands below `return` never runs. Put your lines above it.
coach: /n => A line end is written `\n`, with a backslash. The slash of `/n` leans the other way.
coach: ^(?![\s\S]*return) => `clean` gives nothing back. End it with a `return`.
coach: \n    (text\.replace|['"] ['"]\.join)\( => A text does not change itself. Put the new one back, as in `text = text.replace(...)`.
coach: (' '|" ")\.join\(\s*lines\s*\)[\s\S]*['"]-( |\\s)[+*]?['"]\s*(,\s*(''|"")|\)) => After this join, a broken word looks like the dash in `two- or`, so that dash goes, too. Keep `'\n'.join(lines)`, and mend the text below it.
coach: (' '|" ")\.join\(\s*lines\s*\) => This puts a space at the end of each line, so no `-\n` is left, and the broken words stay broken. Keep `'\n'.join(lines)`, and mend the text below it.
coach: (?<!['"])(''|"")\.join\(\s*lines\s*\) => With nothing between the lines, the last word of one grows together with the first of the next. Keep `'\n'.join(lines)`, and mend the text below it.
coach: strip\( => `strip` works at the two ends of the whole text only. Use `replace`: it finds the broken words in the middle, too.
coach: wa- => That mends one word, and only in this file. Name what all broken words have: `'-\n'`.
coach: text\.join\( => Turned round: what goes between the words stands in front, as in `' '.join(...)`.
coach: ['"] ['"]\.join\(\s*text\s*\) => This puts a space between single letters. First cut the text into words: `text.split()`.
coach: return text(\.replace\([^\n]*?\))?\.split\([^)]*\)\s*\n|text\s*=\s*text\.split\(\)\s*\n\s*return text\s*\n => `split` gives a list of words, not a text. Put them together again: `' '.join(...)`.
coach: (?<!['"])(''|"")\.join\([^\n]*split\(\)\s*\) => With an empty text between them, all words grow together. Put a space in the quote marks: `' '.join(...)`.
coach: replace\(\s*['"]-\\n['"]\s*,\s*(' '|" ") => A space in place of the dash gives `wa ter`. Put nothing there: `''`.
coach: replace\(\s*['"]-\\n['"]\s*,\s*['"]- => Now the dash stays, as in `wa-ter`. Put nothing there: `''`.
coach: replace\(\s*['"]-\\n['"]\s*,\s*['"]\\n => This takes only the dash out. The line end still stands between `wa` and `ter`. Put nothing there: `''`.
coach: replace\(\s*['"]\\n['"]\s*,\s*(''|"")\s*\) => That takes the line ends away with nothing in their place, so two words grow together. `' '.join(text.split())` leaves a space.
coach: ^(?![\s\S]*(split\(\)\)|\\n['"]\s*,\s*(' '|" ")\s*\)|replace\(\s*['"]-['"])[\s\S]*replace\(\s*['"]-\\n)(?=[\s\S]*replace\(\s*['"]-\\n['"]\s*,\s*(''|"")\s*\))[\s\S]*replace\(\s*['"]- ?['"] => `'-\n'` joins the broken words. The other `replace` spoils `two- or`, so leave it out.
coach: (split\(\)\)|\\n['"]\s*,\s*(' '|" ")\s*\))[\s\S]*replace\(\s*['"]- ?['"] => Now the line ends are gone, and a broken word looks like the dash in `two- or`. Join the broken words first, while `-\n` still stands there.
coach: -\\s => `\s` fits a space, too, so this also takes the dash out of `two- or`. Name the dash and the line end: `'-\n'`.
coach: (split\(\)\)|\\n['"]\s*,\s*(' '|" ")\s*\))[\s\S]*replace\(\s*['"]-\\n => By then every line end is a space, so `-\n` stands nowhere. Join the broken words first.
coach: replace\(\s*['"]-['"] => The line end behind the dash is still there, so `wa` and `ter` stay apart. Take out both at once: `'-\n'`.
coach: ^(?=[\s\S]*replace\(\s*['"]-\\n['"]\s*,\s*(''|"")\s*\))(?![\s\S]*(join\(\s*\w+\.(split\(\)|replace)|['"]\\n['"]\s*,)) => The broken words are joined. Now the other line ends: `the` and `blue` still stand on two lines.
coach: 'NFKC', text\)\n    lines = [\s\S]*'\\n'\.join\(lines\)\n    return text\n => `clean` still gives the text back with its line ends and broken words.
coach: ^(?![\s\S]*['"]-\\n) => `wa-ter` is still two parts. Look for a dash with a line end behind it: `'-\n'`.
miss: Two things to look for. If `water` is False, a word is still broken. If `the blue` is False, a line end still stands between the two words.
hint: First `replace` the dash and the line end behind it with nothing. Then `' '.join(text.split())`.
```

### No text at all

A photographed page is a picture without letters. A program must first recognise them. That is called [[ocr|OCR]], and it makes mistakes, such as a 0 for an O. Some scanners do it at once and put the text, mistakes and all, behind the picture.

What it cannot tell: whether a dash belonged there. If a line ends with `well-` and the next begins with `known`, you get `wellknown`. And our filter throws out each line with the word `page`, also a good one.

You can now mend the text of a PDF.

```checkpoint
choose: You see "office" in the text, and `'office' in text` says False. What is likely?
  (x) Some of its letters are joined into one sign | Yes. `ascii(text)` shows it, and `normalize` takes it apart.
  ( ) Python cannot search long texts | It can. It compares sign by sign, and one sign differs.
choose: Which comes first?
  (x) Join the broken words | Yes. The dash with its line end still shows where they broke.
  ( ) Make one long line | Then the line ends are gone, and `wa- ter` looks like two words.
```

## How long is a piece? {#cut.size}

Now cut. The trade calls a piece a [[chunk]]. There are three reasons to cut at all:

- A [[dense-retrieval|search by meaning]] makes one row of numbers from each piece (<<sec:rag:near.place>>). One row cannot stand well for ten subjects.
- The models that make these rows read only so much. Some leave out the rest, and nobody is told.
- The found pieces go to the model that writes, and a short text costs less than a long one.

Take the house rules, `rules.txt`. They have four headings, each behind a `#`. The plainest way is to count: cut after every twelve words. `words[:size]` takes the first words, `words[size:]` leaves the others. `fill` only breaks the lines, so that they fit on your screen.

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

The second piece says who may go everywhere: "they". Who that is stands in the first one. And the rule about tripods has lost its reason: the next piece begins with "for the paths are narrow".

So make the pieces longer?

```widget cell id=whole-answers
lang: python
title: Which answers stay whole?
task: Five answers stand in the house rules. Finish `whole`: it counts how many of them stand whole inside one piece. Each counts once, also if two pieces hold it. The last two lines try hard cases. One piece holds all the words of the rules, but sorted: that must give 0. And every piece handed over twice must still give 5.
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
reject:
  print('8 11 2')
  print('16 6 3')
  print('32 3 4')
  print('64 2 5')
  print('0')
  print('5')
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
          for p in pieces:
              if text in p:
                  n = n + 1
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
          if pieces in text:
              n += 1
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
          for p in pieces:
              if text.split() in p:
                  n += 1
                  break
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
          for p in pieces:
              if text == p:
                  n = n + 1
                  break
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
          for p in pieces:
              if text in p:
                  n = n + 1
              break
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
          for p in pieces:
              if all(w in p for w in text.split()):
                  n += 1
                  break
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
          for p in pieces:
              if text in p.split():
                  n += 1
                  break
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
          for i in range(len(pieces)):
              if text in pieces[i]:
                  n += 1
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
          for p in pieces:
              if text in p:
                  n + 1
                  break
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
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
                  return 1
      return n

  for size in (8, 16, 32, 64):
      pieces = cut(words, size)
      print(size, len(pieces),
            whole(pieces))
  mixed = ' '.join(sorted(words))
  print(whole([mixed]))
  print(whole(pieces + pieces))
needs: These lines were typed by hand. Let `whole` look into the pieces.
  whole(pieces)
expect:
  8 11 2
  16 6 3
  32 3 4
  64 2 5
  0
  5
coach: \breturn\s+(1|True)\b => `return` ends `whole` at the first answer that it finds, so nobody counts the others. Add 1 to `n`, and give `n` back at the end.
coach: join\(\s*pieces\s*\) => This glues the pieces together again, so every answer is whole. Look into one piece at a time.
coach: pieces\s+(not\s+)?in\s+text => Turned round, and `pieces` is the whole list. Go through it with a second `for`, and look for `text` in each piece.
coach: text\.split\(\)\s+(not\s+)?in\b => `split` makes a list of words, and Python cannot find a list in a text. Look for `text` as it is.
coach: text in \w+\.split\( => `split` cuts the piece into single words, and an answer has several. Look into the piece itself.
coach: \bin\s+text\.split\( => This looks for single words, and they may stand far apart. Look for the whole answer, `text`.
coach: text in pieces(?!\[)|text == \w+|\w+ == text => That asks whether a whole piece is the same as the answer. Look for the text `in` each piece.
coach: ^(?![\s\S]*def whole[\s\S]*return) => `whole` gives nothing back. End it with `return n`, below `for`.
coach: pieces\[\s*-?\d => This looks into one piece only. Go through all of them with a second `for`.
coach: text in words => `words` holds single words, and an answer has several. Look into the pieces.
coach: text not in \w+\s*:\s*n\b => Turned round: this counts an answer when a piece does not hold it.
coach: else:\s*break => This stops at the first piece that does not hold the answer. Stop after a find, and go on otherwise.
coach: for \w+ in pieces:\s*for \w+ in needed:[\s\S]*break => The `break` stops after the first answer in a piece, and a long piece holds several. Let the loop over `needed` be the outer one.
coach: needed in  => `needed` is the whole list. Look for one answer: `text`.
coach: for (\w+) in pieces\b[\s\S]*\b\1 in text\b => Turned round: the answer must stand in the piece.
coach: \n {8,}return n => `return` stands in the loop, so the function stops too early. Move it to the left, below `for`.
coach: \bn\s*=\s*\+?\s*1\b(?!\s*\+) => This sets `n` to 1 each time. To add one, write `n += 1`.
coach: \n +n \+ 1 *\n => `n + 1` alone changes nothing. Write `n += 1`.
coach: for text in needed:\s*\n\s*n\s*(\+=\s*1|=\s*n\s*\+\s*1|=\s*1\s*\+\s*n)\b => The line right below `for text` counts every answer, whole or torn. Count only after a find in a piece.
coach: n\s*(\+=\s*1|=\s*n\s*\+\s*1|=\s*1\s*\+\s*n)\b\s*\n( {8}| {12})break => This `break` stands outside the `if`, so only one piece is looked at. Move it in, below the line that counts.
coach: for (\w+) in pieces:[\s\S]*\bin \1:\s*n\s*(\+=\s*1|=\s*n\s*\+\s*1|=\s*1\s*\+\s*n)\b\s*\n(?!\s*break)|in pieces\[\w+\]:\s*n\s*(\+=\s*1|=\s*n\s*\+\s*1|=\s*1\s*\+\s*n)\b\s*\n(?!\s*break)|\.count\(|len\(\s*\[|sum\(\s*\w+ in \w+ for => This counts an answer again for each piece that holds it, so the last line gives 10. Stop at the first find, with `break`.
miss: Four lines: the size, the number of pieces, and how many of the five answers are whole. Then a 0 for the sorted words, and a 5.
hint: Go through the pieces. As soon as one holds the text, count it and stop with `break`.
```

At 8 words, 2 of 5 answers are whole. At 64 all five are, but only two pieces are left. The first holds dogs, tripods and barbecues, so whoever asks about one gets them all.

So longer pieces tear fewer answers, as a rule. But it is also luck where a cut falls. With 20 words all five stay whole here, with 25 only three.

### There is no best size

The number of words or tokens in a piece is the [[chunk-size]]. A token is <<sec:rag:why.which|a bit of a word>>. In one study, 64 tokens, the smallest size tried, were best for one set of short facts. For two other sets, 512 or 1,024 were. For technical texts, 512 found far more than 128. So a number such as 500 is a habit and no law.

What it cannot tell: which size finds more. For that you need questions, and <<sec:rag:words.hits>> tries four sizes with ours.

You can now say what a short piece loses, and what a long one.

```checkpoint
choose: What gets worse when pieces get longer?
  ( ) More answers are torn | As a rule, fewer are. A long piece holds more of them whole.
  (x) Each piece stands for more subjects, and the prompt grows | Yes. That is the price of whole answers.
choose: Somebody says that 500 tokens is the right size. What do you ask?
  (x) Measured on which papers, and with which questions? | Yes. With others, another size may win.
  ( ) Nothing, 500 is the rule | It is a habit. No size is best for all papers.
```

## A little twice {#cut.overlap}

A cut can fall in the worst place. A common cure: begin each piece with the last words of the one before. That is the [[overlap]]. In this cell each piece has 5 words. With `step` 5 nothing is twice, and with `step` 3 two words are. The star in `print(*...)` hands over the words of a list one by one.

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

With step 5, the second piece says that guide dogs may do so. Do what? The rule stands in the other piece. With step 3, the middle piece holds `come in` and `Guide dogs` side by side. But look at the last one: "dogs may do so". That scrap sounds as if every dog were welcome. An overlap can mend one cut and make a new one.

### What it costs

In the task, `end` is given. It keeps the last piece from being only a repeat. `max(1, end)` is for a text that is shorter than the overlap: without it, that text would get no piece at all. `range(0, end, step)` gives the places where pieces begin. `sum(map(len, pieces))` adds up how many words all pieces have.

```widget cell id=cut-with-overlap
lang: python
title: What the overlap costs
task: Finish `cut`: each piece has `size` words, and its first `twice` words are the last ones of the piece before. The program shows two short pieces, with 2 of 5 words twice. Then it cuts into 16 words, and prints how many are twice, the number of pieces, and how many times the text is stored.
code:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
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
      end = max(1, end)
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
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - 1
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words)
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - size
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
      step = size // twice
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
      step = size * twice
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
reject:
  with open('rules.txt') as f:
      words = f.read().split()

  def cut(words, size, twice):
      end = len(words) - twice
      end = max(1, end)
      step = size - twice
      return [
          words[i:i+size] for i in
          range(0, len(words), step)]

  for piece in cut(words, 5, 2)[:2]:
      print(*piece)
  end = len(words)
  for twice in (0, 4, 8):
      pieces = cut(words, 16, twice)
      stored = sum(map(len, pieces))
      print(twice, len(pieces),
            round(stored / end, 2))
needs: These lines were typed by hand. Let `cut` make the pieces.
  cut(words, 16, twice)
expect:
  # Animals Dogs may no
  may no longer come into
  0 6 1.0
  4 7 1.29
  8 10 1.87
coach: size\s*[/%] => That shares a piece out into parts. The step is what is new in each piece: take `twice` away from `size`.
coach: (size|twice)\s*\*\s*(size|twice) => The step is not `size` times `twice`. A piece has `size` words, and `twice` of them are old: the rest is the step.
coach: range\(\s*0\s*,\s*len\( => Put `end` back into `range`. With `len(words)`, the last piece can be only a repeat.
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
coach: end = len\(words\)(?!\s*-\s*twice)[\s\S]*step => `end` was right: the last piece must neither be missing nor be only a repeat. The line below it is yours.
miss: Two pieces of 5 words, then three lines. With 0 words twice, the text is stored once; with 8 of 16, nearly two times.
hint: A piece has 16 words, and 4 of them are old. How many are new?
```

With 4 of 16 words, about 1.3 times the text is stored. With 8 of 16, nearly twice. All of that must be kept and searched. And if a search brings two neighbours, the shared words come twice. So much is certain. How many pieces does a longer text make?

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

Whether an overlap finds more is not certain. The makers of such tools advise very different values. One test saw a gain in one case, and one study saw none worth the name. So it is a habit, too. Measure with and without it, as <<sec:rag:words.hits>> does for the size. The next page cuts where a thought ends, and there is less to cure.

What it cannot tell: whether anybody ever asks for the sentence that you saved this way.

You can now cut with an overlap, and say what it costs.

```checkpoint
choose: Pieces of 16 words, 4 of them twice. How far apart do two pieces begin?
  ( ) 4 words | That is what they share.
  (x) 12 words | Yes: 16 less 4. Each piece brings 12 new words.
  ( ) 16 words | Then nothing would be twice.
choose: A search brings two pieces that stood side by side in the paper. What about the overlap?
  (x) The shared words come twice | Yes. They take room that another piece could have.
  ( ) The search takes it out | It does not, unless somebody writes that step.
```

## Cut where the writer cut {#cut.heads}

Why count words at all? Dr Thorne, the director, has cut her papers already: with headings. What stands under one heading belongs together.

But a heading only helps if it goes along. Here are two pieces from the paper "Events". Somebody cut it by count:

```file name=pieces.csv ids=P31,P49 fields=head,text
```

What is 650? The price of a wedding in summer. But P49 does not say so, for its heading stayed behind in P31. "What would you charge to marry us in July?" asks a visitor. A [[dense-retrieval|search by meaning]] compares question and piece, and gives a number: the nearer to 1, the closer (<<sec:rag:near.cosine>>). P49 gets 0.48. With "Weddings" in front it would get 0.65.

We leave P49 as it is, so you can see what follows. Ivy will tell this visitor 400 crowns, the price in P31. (We wrote all her answers by hand and saved them.) That answer stays wrong to the end of the course. Later the search does bring her P49, too, but P49 never says what costs 650.

### Tables

A row of a table has the same trouble. Without the top row it is only numbers. So write each [[table-row|row]] as a sentence. This small table is from another garden:

```python body id=a-row-alone
table = [
    ('House', 'day', 'night'),
    ('Banana', '26', '21'),
    ('Cactus', '28', '12')]
head = table[0]
for row in table[1:]:
    print(' '.join(row))
    print(f'{row[0]}: {head[1]} '
          f'{row[1]}, {head[2]} '
          f'{row[2]}')
```

```output
Banana 26 21
Banana: day 26, night 21
Cactus 28 12
Cactus: day 28, night 12
```

### The heading in front

Now the house rules. In this file, `text.split('# ')` cuts at each heading. (It would also cut a sentence behind "C#". For such a text, `re.split(r'^# ', text, flags=re.M)` looks only at the start of each line.) `[1:]` leaves out what stands before the first heading. `part.split('\n', 1)` cuts once, at the first line end: heading here, text there. Put the [[heading-in-front|heading in front]] of its text.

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
          rest = head + '. ' + rest
      return out

  for p in pieces(text):
      print(p[:26], len(p.split()))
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
coach: ^(?![\s\S]*(\bappend\(|\binsert\(|\bextend\(|out\s*\+=|return \[|yield)) => Nothing goes into the list. End the loop with `out.append(...)`.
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

If a section is very long, cut it again, and give each part the heading. Many also search with small pieces, and then hand over the whole section around a find.

What it cannot tell: whether a heading is right. An old one can stand above a new text.

You can now cut at headings, so that each piece can stand alone.

```checkpoint
choose: Which piece can nobody understand alone?
  (x) "In June and July it is 650, and the music ends at noon." | Yes. Of what? The heading is missing.
  ( ) "Weddings. You can marry in the rose garden from May to September." | It says what it is about.
choose: P49 has lost its heading. What is the cure?
  ( ) A better search | It may bring P49. But the piece still does not say what costs 650.
  (x) Cut again, with the heading in front | Yes. A fault of the cut is mended at the cut.
```

## What stands beside a piece {#cut.beside}

May a visitor bring a dog? The gardens have two answers:

```file name=pieces.csv ids=P01,P03 fields=text
```

Both are clear. "No longer" hints that the second is newer. But most rules give no such hint. So keep a few facts beside each piece. They are called [[metadata]]: data about the data.

- The paper and the heading: without them, nobody can say where an answer comes from.
- The first day, and the end: without them, nobody can choose between two rules.
- Who may read it: without that, a visitor gets what is only for the staff.
- A checksum, a short number worked out from the text. If it changes, the text has changed (<<sec:rag:answer.change>>).

Days and readers belong to a whole paper, not to each piece. So there is a table for papers, `docs`, and one for pieces, and <<sec:data:tables.once|each fact stands in one place>>.

```sql body id=a-paper-and-its-pieces
SELECT p.id, p.doc,
  d.until, d.readers
FROM pieces p
JOIN docs d ON d.id = p.doc
WHERE p.head = 'Animals'
ORDER BY p.id;
```

```output
id  | doc     | until      | readers
----+---------+------------+--------
P01 | rules24 | 2026-03-01 | all
P03 | rules26 | NULL       | all
```

On 1 March 2026 the rules changed. P01 comes from the paper `rules24`, and that has ended. The `until` of the other is NULL: nobody has ended it. And `readers` is `all`, or `staff` for a paper that no guest may see.

### On which day?

In this course, today is always 12 April 2026. But a test on one day proves little, so the task takes three. `WITH days(day) AS (VALUES ...)` makes a small table of them, for this one query. <<sec:sql:mas.cross-join|CROSS JOIN>> puts each day beside each piece. Days written like `2026-03-01` can be compared with `<` and `>`, and the later one is the greater.

```widget cell id=valid-today
lang: sql
title: What a guest may read, on three days
task: Take the last day of the old rules, the first day of the new ones, and today, 12 April 2026. For each day, show the pieces that count on it and that a guest may read. We look at three headings only, so that the table stays short. Your tests go above `ORDER BY`, each with `AND` in front. Leave the columns as they are. `start` is the first day on which a paper counts. `until` is the first day on which it no longer counts, and it is empty (NULL) while nobody has ended the paper.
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
  ORDER BY day, p.id
    AND d.start <= day
    AND (d.until IS NULL
      OR d.until > day)
    AND d.readers = 'all';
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
  ORDER BY day, p.id
    AND d.readers = 'all';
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
  ORDER BY day, p.id
  WHERE d.readers = 'all';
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
    AND d.start <= day
    AND (d.until IS NULL
      OR d.until > day)
    AND d.readers = 'all';
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title, d.until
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
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title,
    d.readers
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
reject:
  WITH days(day) AS (VALUES
    ('2026-02-28'),
    ('2026-03-01'),
    ('2026-04-12'))
  SELECT day, p.id, d.title
  FROM days
  CROSS JOIN pieces p
  JOIN docs d ON d.id = p.doc
  WHERE d.start <= day
    AND (d.until IS NULL
      OR d.until > day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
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
    AND NOT d.until <= day
    AND d.readers = 'all'
  ORDER BY day, p.id;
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
      OR NOT d.until < day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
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
      OR NOT d.until > day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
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
      OR NOT d.until <= day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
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
    AND d.start <= 'day'
    AND (d.until IS NULL
      OR d.until > day)
    AND d.readers = 'all'
  ORDER BY day, p.id;
needs: These rows were typed by hand. Let the query find them in `pieces`.
  pieces
expect:
  2026-02-28 | P01 | House rules 2024
  2026-02-28 | P08 | Prices 2024
  2026-03-01 | P03 | House rules 2026
  2026-03-01 | P09 | Prices 2026
  2026-04-12 | P03 | House rules 2026
  2026-04-12 | P09 | Prices 2026
syntax: [Oo][Rr][Dd][Ee][Rr]\s+[Bb][Yy][\s\S]*\b([Ww][Hh][Ee][Rr][Ee]|[Aa][Nn][Dd])\b => Your tests stand below `ORDER BY`. Put them above that line, each with `AND` in front.
syntax: [Rr][Ee][Aa][Dd][Ee][Rr][Ss]\s*=\s*[Aa][Ll][Ll]\b => `all` is a text here, so it needs quote marks: `'all'`.
syntax: [Ww][Hh][Ee][Rr][Ee][\s\S]*[Ww][Hh][Ee][Rr][Ee] => One `WHERE` is enough. Each further test begins with `AND`.
syntax: \)\s+(d\.)?([Ss][Tt][Aa][Rr][Tt]|[Uu][Nn][Tt][Ii][Ll]|[Rr][Ee][Aa][Dd][Ee][Rr][Ss])\b => Between two tests goes an `AND`.
coach: [Oo][Rr][Dd][Ee][Rr]\s+[Bb][Yy][\s\S]*\b([Aa][Nn][Dd]|[Oo][Rr])\b => Below `ORDER BY`, your tests only sort the rows and throw none out. Put them above that line.
coach: '([dD]\.)?([Dd][Aa][Yy]|[Ss][Tt][Aa][Rr][Tt]|[Uu][Nn][Tt][Ii][Ll]|[Rr][Ee][Aa][Dd][Ee][Rr][Ss])' => In these quote marks it is only a word, not the column. Take the marks away.
coach: \b[pP]\.([Ss][Tt][Aa][Rr][Tt]|[Uu][Nn][Tt][Ii][Ll]|[Rr][Ee][Aa][Dd][Ee][Rr][Ss]) => Days and readers stand beside the paper, in the table `docs`. Its short name here is `d`.
coach: [<>=]\s*[Dd][Aa][Yy][Ss]\b(?!\.)|\b[Dd][Aa][Yy][Ss]\s*[<>=] => `days` is the table. Its column is called `day`.
coach: (=|<>|!=)\s*[Nn][Uu][Ll][Ll] => Nothing is equal to NULL, not even NULL. Write `IS NULL`.
coach: [Ww][Hh][Ee][Rr][Ee][\s\S]*['\"]2026- => That is one fixed day, for all three. Compare with the column `day`.
coach: [Bb][Ee][Tt][Ww][Ee][Ee][Nn]\s+(d\.)?[Ss][Tt][Aa][Rr][Tt] => `BETWEEN` takes both ends, and on the day `until` a paper no longer counts. Write two tests, one for `start` and one for `until`.
coach: [Aa][Nn][Dd]\s+(day\s*<=?\s*)?(d\.)?[Uu][Nn][Tt][Ii][Ll][^()]*\b[Oo][Rr]\b => Without brackets, the `OR` reaches too far. Put `( )` around the two tests of `until`.
coach: [Uu][Nn][Tt][Ii][Ll]\s*>\s*day\s+[Aa][Nn][Dd]\s+(d\.)?[Uu][Nn][Tt][Ii][Ll]\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]|[Uu][Nn][Tt][Ii][Ll]\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]\s+[Aa][Nn][Dd]\s+(d\.)?[Uu][Nn][Tt][Ii][Ll]\s*> => No paper has an end and also has none. Between these two tests goes an `OR`.
coach: [Uu][Nn][Tt][Ii][Ll]\s*(<>|!=)\s*day|day\s*(<>|!=)\s*(d\.)?[Uu][Nn][Tt][Ii][Ll] => A paper is over on the day `until`, and on all days after it. Ask for `d.until > day`.
coach: ^(?![\s\S]*([Ii][Ss]\s+[Nn][Uu][Ll][Ll]|[Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee]|[Ii][Ff][Nn][Uu][Ll][Ll]))[\s\S]*[Nn][Oo][Tt]\s*[(]?\s*((d\.)?[Uu][Nn][Tt][Ii][Ll]\s*<=?\s*day|day\s*>=?\s*(d\.)?[Uu][Nn][Tt][Ii][Ll]) => Where `until` is empty, this test gives neither yes nor no, and the row is gone. Ask for `IS NULL`, too.
coach: [Nn][Oo][Tt]\s*[(]?\s*((d\.)?[Uu][Nn][Tt][Ii][Ll]\s*>|day\s*<=?\s*(d\.)?[Uu][Nn][Tt][Ii][Ll])|(?<![.\w])(?<![Nn][Uu][Ll][Ll] [Aa][Nn][Dd] )(?<![Nn][Oo][Tt] )(?<![Nn][Oo][Tt] \()(d\.)?[Uu][Nn][Tt][Ii][Ll]\s*<(?!>)|(?<![Nn][Oo][Tt] )(?<![Nn][Oo][Tt] \()\bday\s*>=?\s*(d\.)?[Uu][Nn][Tt][Ii][Ll] => Turned round: this keeps the papers that are over. The day must come before `until`.
coach: [Nn][Oo][Tt]\s*[(]?\s*((d\.)?[Uu][Nn][Tt][Ii][Ll]\s*<\s*day|day\s*>\s*(d\.)?[Uu][Nn][Tt][Ii][Ll]) => On the day `until`, a paper no longer counts, and this lets that day through. Ask for `d.until > day`.
coach: [Uu][Nn][Tt][Ii][Ll]\s*>=|day\s*<=\s*(d\.)?[Uu][Nn][Tt][Ii][Ll] => On the day `until`, a paper no longer counts. So the test must not take that day itself: no `=` here.
coach: [Ss][Tt][Aa][Rr][Tt]\s*<(?!=)|day\s*>(?!=)\s*(d\.)?[Ss][Tt][Aa][Rr][Tt] => `start` is the first day on which a paper counts. So the test must take that day, too: put a `=` behind the sign.
coach: [Ss][Tt][Aa][Rr][Tt]\s*(>|=)|day\s*(<|=)=?\s*(d\.)?[Ss][Tt][Aa][Rr][Tt] => A paper counts from `start` on. So its `start` is the day itself or an earlier one: `d.start <= day`.
coach: [Uu][Nn][Tt][Ii][Ll]\s+[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll] => This keeps only papers that somebody has ended. The empty `until` belongs to those that still count.
coach: ^(?![\s\S]*([Ii][Ss]\s+[Nn][Uu][Ll][Ll]|[Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee]|[Ii][Ff][Nn][Uu][Ll][Ll]))[\s\S]*([Uu][Nn][Tt][Ii][Ll]\s*>|<\s*(d\.)?[Uu][Nn][Tt][Ii][Ll]) => A paper that nobody has ended has no `until`, and NULL is not greater than a day. Add `d.until IS NULL OR`, in brackets.
coach: ^(?![\s\S]*([Uu][Nn][Tt][Ii][Ll]\s*>|<\s*(d\.)?[Uu][Nn][Tt][Ii][Ll]|[Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee]|[Ii][Ff][Nn][Uu][Ll][Ll]|[Nn][Oo][Tt]\s+(?![Nn][Uu][Ll][Ll])))[\s\S]*[Uu][Nn][Tt][Ii][Ll]\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll] => This keeps only papers that nobody has ended yet. In February the old rules still counted: add `OR d.until > day`, in brackets.
coach: [Rr][Ee][Aa][Dd][Ee][Rr][Ss]\s*(=|[Ii][Nn]\s*\()\s*'(?!all')|[Rr][Ee][Aa][Dd][Ee][Rr][Ss]\s*(<>|!=)\s*'all' => A guest may read the papers whose `readers` are `all`.
coach: ^(?![\s\S]*[Uu][Nn][Tt][Ii][Ll])(?![\s\S]*[Ss][Tt][Aa][Rr][Tt])(?![\s\S]*[Rr][Ee][Aa][Dd][Ee][Rr][Ss]) => Nothing here asks about the paper and the day. There are three questions: has it begun, is it over, and who may read it?
coach: ^(?![\s\S]*[Uu][Nn][Tt][Ii][Ll]) => Old papers still count after their end. Look at `until`.
coach: ^(?![\s\S]*[Ss][Tt][Aa][Rr][Tt]) => The rules of March already count in February. Look at `start`.
coach: ^(?![\s\S]*[Rr][Ee][Aa][Dd][Ee][Rr][Ss]) => P39 tells how to stop the alarm. A guest may not read it: look at `readers`.
coach: ^(?![\s\S]*[Hh][Ee][Aa][Dd]\s+[Ii][Nn]\s*\() => Pieces from all other headings came along. Put the test of the three headings back, and yours below it.
coach: ^(?![\s\S]*[Ss][Ee][Ll][Ee][Cc][Tt]\s+day\s*,\s*(p\.)?[Ii][Dd]\s*,\s*(d\.)?[Tt][Ii][Tt][Ll][Ee]\s+[Ff][Rr][Oo][Mm]) => The task asks for three columns: `day`, `p.id` and `d.title`. Put the line with `SELECT` back as it was.
miss: Two rows for each day: P01 and P08 in February, and P03 and P09 on the two later days.
hint: Three questions about the paper: has it begun on that day, is it not over, and may all read it?
```

On 1 March one rule goes and the other comes, without a gap. Whoever writes `>=` for `until` has two rules on that day.

What it cannot tell: whether the days are right. Somebody has to end the old paper.

You can now say which pieces count on a day, and for whom.

```checkpoint
choose: Two pieces about dogs contradict each other. What decides?
  ( ) The one that fits the question better | An old rule can fit as well as the new one.
  (x) The days of their papers | Yes. Only they know which rule counts today.
choose: Why is `until` empty, and not the year 9999?
  (x) Nobody has ended the paper, and that is what NULL says | Yes. An invented day looks like a fact.
  ( ) SQL cannot store such a day | It can. But then a reader may take it for a plan.
```
