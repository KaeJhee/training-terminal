# PYTHON · TIER 4 CONCEPTS (EXPERIENCED)

  <<dim>>Object-oriented building blocks plus the standard-library data structures
  that make data wrangling a one-liner.<</dim>>

# CLASSES

  A class defines a type. An instance is an object of that type. The
  <<bold>>__init__<</bold>> method runs at construction time. <<bold>>self<</bold>> is the
  current instance, passed implicitly when you call a method on an object.

      <<amber>>class<</amber>> <<teal>>Bay<</teal>>:
          <<amber>>def<</amber>> <<teal>>__init__<</teal>>(self, number, occupied):
              self.number = number
              self.occupied = occupied
          <<amber>>def<</amber>> <<teal>>is_free<</teal>>(self):
              <<amber>>return<</amber>> <<amber>>not<</amber>> self.occupied

  Construct with <<bold>>Bay(2, False)<</bold>>. Call methods with
  <<bold>>bay.is_free()<</bold>>. Attributes are accessed with dot notation.

# INHERITANCE

  <<amber>>class<</amber>> Child(Parent) inherits Parent's attributes and methods. Add
  new methods or override existing ones. <<bold>>super()<</bold>> calls the parent's
  version when you need to extend rather than replace.

      <<amber>>class<</amber>> <<teal>>Truck<</teal>>(<<teal>>Vehicle<</teal>>):
          <<amber>>def<</amber>> <<teal>>can_tow<</teal>>(self):
              <<amber>>return<</amber>> <<amber>>True<</amber>>

  <<dim>>Inheritance is one of three ways to share code (composition and
  duck-typing are the others). Use it when the relationship is genuinely
  "is-a." A Truck is-a Vehicle. A Customer is not-a Address.<</dim>>

# DUNDER METHODS

  Methods named <<bold>>__name__<</bold>> hook into Python syntax. <<bold>>__str__<</bold>>
  controls what <<amber>>str<</amber>>(obj) returns. <<bold>>__repr__<</bold>> controls
  <<amber>>repr<</amber>>(obj). <<bold>>__eq__<</bold>> controls <<bold>>==<</bold>>. There are dozens.

      <<amber>>def<</amber>> <<teal>>__str__<</teal>>(self):
          <<amber>>return<</amber>> <<green>>f'Bay {self.number}'<</green>>

# DECORATORS ON METHODS

  <<purple>>@property<</purple>> turns a method into a read-only attribute. The caller
  uses <<bold>>obj.tax<</bold>> not <<bold>>obj.tax()<</bold>>.

      <<purple>>@property<</purple>>
      <<amber>>def<</amber>> <<teal>>is_expensive<</teal>>(self):
          <<amber>>return<</amber>> self.cost > <<blue>>1000<</blue>>

  <<purple>>@staticmethod<</purple>> removes the implicit <<bold>>self<</bold>>. Use it for
  utility functions that logically belong on the class but don't need
  instance state.

# MATCHING ON SHAPE

  <<amber>>match<</amber>> (Python 3.10+) does more than compare literals. A pattern can
  describe the shape of the data: a dict with certain keys, a list of a
  certain length, an instance of a class. Names in the pattern capture the
  matching parts, and an <<amber>>if<</amber>> guard adds a test.

      <<amber>>def<</amber>> <<teal>>route<</teal>>(msg):
          <<amber>>match<</amber>> msg:
              <<amber>>case<</amber>> {<<green>>'kind'<</green>>: <<green>>'tow'<</green>>, <<green>>'miles'<</green>>: m} <<amber>>if<</amber>> m > <<blue>>50<</blue>>:
                  <<amber>>return<</amber>> <<green>>f'long tow, {m} mi'<</green>>
              <<amber>>case<</amber>> {<<green>>'kind'<</green>>: <<green>>'tow'<</green>>}:
                  <<amber>>return<</amber>> <<green>>'local tow'<</green>>
              <<amber>>case<</amber>> [first, *rest]:
                  <<amber>>return<</amber>> <<green>>f'{first} plus {len(rest)} more'<</green>>
              <<amber>>case<</amber>> _:
                  <<amber>>return<</amber>> <<green>>'unknown'<</green>>

  Cases run top to bottom and the first match wins, so put the narrow case
  above the broad one. A dict pattern ignores extra keys; a list pattern
  checks length unless it has a <<bold>>*rest<</bold>>.

# EXCEPTIONS

  <<amber>>try<</amber>> runs a block. <<amber>>except<</amber>> catches a specific exception
  class. <<amber>>else<</amber>> runs if no exception. <<amber>>finally<</amber>> runs either way.

      <<amber>>try<</amber>>:
          result = a / b
      <<amber>>except<</amber>> <<red>>ZeroDivisionError<</red>>:
          result = <<amber>>None<</amber>>

  <<red>>Bare except: catches everything including KeyboardInterrupt<</red>>. Always
  catch the specific class.

  Python 3.11 added <<red>>ExceptionGroup<</red>>, which carries several errors at
  once (concurrent tasks can fail together). <<amber>>except*<</amber>> handles the
  matching part of the group, and every clause that matches runs.

      <<amber>>try<</amber>>:
          <<amber>>raise<</amber>> <<red>>ExceptionGroup<</red>>(<<green>>'intake'<</green>>, [<<red>>ValueError<</red>>(<<green>>'qty'<</green>>), <<red>>KeyError<</red>>(<<green>>'sku'<</green>>)])
      <<amber>>except*<</amber>> <<red>>ValueError<</red>> <<amber>>as<</amber>> eg:
          <<amber>>print<</amber>>(<<green>>'bad values:'<</green>>, <<amber>>len<</amber>>(eg.exceptions))
      <<amber>>except*<</amber>> <<red>>KeyError<</red>> <<amber>>as<</amber>> eg:
          <<amber>>print<</amber>>(<<green>>'missing keys:'<</green>>, <<amber>>len<</amber>>(eg.exceptions))

  <<dim>>Both lines print. You rarely raise a group yourself; you meet them when
  asyncio.TaskGroup reports more than one failed task.<</dim>>

# COLLECTIONS LIBRARY

  <<bold>>Counter<</bold>> tallies hashable items. Pass it an iterable, get back a
  dict-like with counts.

      <<amber>>from<</amber>> collections <<amber>>import<</amber>> <<teal>>Counter<</teal>>
      <<teal>>Counter<</teal>>([<<green>>'jdm'<</green>>, <<green>>'euro'<</green>>, <<green>>'jdm'<</green>>])
      <<dim>># Counter({'jdm': 2, 'euro': 1})<</dim>>

  <<bold>>defaultdict(int)<</bold>> is a dict that creates default values on missing
  keys, replacing the <<bold>>if k not in d: d[k] = 0<</bold>> dance. Pass any
  zero-arg callable: <<amber>>int<</amber>> (gives 0), <<amber>>list<</amber>> (gives []),
  <<amber>>set<</amber>> (gives set()).

# ENUMERATE

  <<amber>>enumerate<</amber>>(iter) yields (index, item) pairs. Cleaner than running
  your own counter alongside the loop.

      <<amber>>for<</amber>> i, item <<amber>>in<</amber>> <<amber>>enumerate<</amber>>(items):
          <<amber>>print<</amber>>(i, item)

  NEXT TIER: generators, decorators, closures, recursion, <<amber>>functools<</amber>>
  tricks. Anything that treats functions themselves as values to compose.

---

# EXAMPLE 1

  A class that combines <<bold>>__init__<</bold>>, a regular method, and a
  <<purple>>@property<</purple>>. This is the canonical "domain object" shape.

      <<amber>>class<</amber>> <<teal>>Part<</teal>>:
          <<amber>>def<</amber>> <<teal>>__init__<</teal>>(self, price, qty):
              self.price = price
              self.qty = qty
          <<purple>>@property<</purple>>
          <<amber>>def<</amber>> <<teal>>subtotal<</teal>>(self):
              <<amber>>return<</amber>> self.price * self.qty
          <<amber>>def<</amber>> <<teal>>in_stock<</teal>>(self):
              <<amber>>return<</amber>> self.qty > <<blue>>0<</blue>>

      p = <<teal>>Part<</teal>>(<<blue>>25<</blue>>, <<blue>>4<</blue>>)
      <<amber>>print<</amber>>(p.subtotal)      <<dim>># 100   (no parens, it's a property)<</dim>>
      <<amber>>print<</amber>>(p.in_stock())    <<dim>># True  (parens, it's a method)<</dim>>

# EXAMPLE 2

  Tally a list with Counter, then read the most common entries. Replaces
  twenty lines of dict bookkeeping.

      <<amber>>from<</amber>> collections <<amber>>import<</amber>> <<teal>>Counter<</teal>>
      tags = [<<green>>'open'<</green>>, <<green>>'open'<</green>>, <<green>>'closed'<</green>>, <<green>>'open'<</green>>, <<green>>'wip'<</green>>]
      counts = <<teal>>Counter<</teal>>(tags)
      <<amber>>print<</amber>>(counts)               <<dim>># Counter({'open': 3, 'closed': 1, 'wip': 1})<</dim>>
      <<amber>>print<</amber>>(counts.most_common(<<blue>>2<</blue>>))  <<dim>># [('open', 3), ('closed', 1)]<</dim>>

  <<dim>>Counter is the data structure that powers most "frequency analysis"
  tasks: word counts, label distributions, bag-of-words features.<</dim>>

# EXAMPLE 3

  Match on your own classes. A class pattern checks the type with
  <<amber>>isinstance<</amber>>, then compares or captures attributes by keyword.

      <<amber>>class<</amber>> <<teal>>Ticket<</teal>>:
          <<amber>>def<</amber>> <<teal>>__init__<</teal>>(self, state, hours):
              self.state, self.hours = state, hours

      <<amber>>def<</amber>> <<teal>>triage<</teal>>(t):
          <<amber>>match<</amber>> t:
              <<amber>>case<</amber>> <<teal>>Ticket<</teal>>(state=<<green>>'Open'<</green>>, hours=h) <<amber>>if<</amber>> h > <<blue>>8<</blue>>:
                  <<amber>>return<</amber>> <<green>>'escalate'<</green>>
              <<amber>>case<</amber>> <<teal>>Ticket<</teal>>(state=<<green>>'Open'<</green>>):
                  <<amber>>return<</amber>> <<green>>'queue'<</green>>
              <<amber>>case<</amber>> _:
                  <<amber>>return<</amber>> <<green>>'archive'<</green>>

      <<amber>>print<</amber>>(<<teal>>triage<</teal>>(<<teal>>Ticket<</teal>>(<<green>>'Open'<</green>>, <<blue>>12<</blue>>)), <<teal>>triage<</teal>>(<<teal>>Ticket<</teal>>(<<green>>'Done'<</green>>, <<blue>>2<</blue>>)))   <<dim>># escalate archive<</dim>>

  <<dim>>The same test written with if/elif needs isinstance plus two attribute
  reads per branch. The pattern states the shape once and reads top down.<</dim>>

# EXAMPLE 4

  Generators, previewing the next tier. Right now you build a list eagerly:

      <<amber>>def<</amber>> <<teal>>first_n_squares<</teal>>(n):
          result = []
          <<amber>>for<</amber>> i <<amber>>in<</amber>> <<amber>>range<</amber>>(<<blue>>1<</blue>>, n + <<blue>>1<</blue>>):
              result.append(i * i)
          <<amber>>return<</amber>> result

  <<dim>>At Master tier you'll use <</dim>><<amber>>yield<</amber>><<dim>> to produce values
  lazily, one at a time:<</dim>>

      <<amber>>def<</amber>> <<teal>>squares<</teal>>(n):
          <<amber>>for<</amber>> i <<amber>>in<</amber>> <<amber>>range<</amber>>(<<blue>>1<</blue>>, n + <<blue>>1<</blue>>):
              <<amber>>yield<</amber>> i * i

  <<dim>>The generator computes each value on demand. It uses constant memory
  even for huge n, and you can pipe it through other iterators without
  materializing the whole list. See <</dim>><<qid:py_mas_03>><<dim>>.<</dim>>
