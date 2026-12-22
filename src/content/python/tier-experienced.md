# PYTHON · TIER 4 CONCEPTS (EXPERIENCED)

  <<dim>>Classes keep facts and the functions that use them in one place. This
  tier also shows how to catch an error, and it brings ready-made tools for
  counting. Read the section that your question needs.<</dim>>

# CLASSES

  A <<bold>>class<</bold>> describes a kind of thing: which facts it has, and what it can do.
  Think of an empty form. Each object that you make from it is a form that is
  filled in. Such an object is called an <<bold>>instance<</bold>> of the class.

      <<amber>>class<</amber>> <<teal>>Tank<</teal>>:
          <<amber>>def<</amber>> <<teal>>__init__<</teal>>(self, liters, limit):
              self.liters = liters
              self.limit = limit
          <<amber>>def<</amber>> <<teal>>is_full<</teal>>(self):
              <<amber>>return<</amber>> self.liters >= self.limit

      van_tank = <<teal>>Tank<</teal>>(<<blue>>40<</blue>>, <<blue>>50<</blue>>)
      <<amber>>print<</amber>>(van_tank.liters)        <<dim>># 40<</dim>>
      <<amber>>print<</amber>>(van_tank.is_full())     <<dim>># False<</dim>>

  Take it apart, one piece at a time.

  A function that stands inside a class is called a <<bold>>method<</bold>>. This class has
  two of them.

  <<bold>>Tank(40, 50)<</bold>> makes an object. Python then runs <<bold>>__init__<</bold>> by itself, to fill
  in the form. The name has two underscores on each side.

  <<bold>>self<</bold>> is the object that the method works on. It is always the first
  parameter. Python fills it in, so you give two values and not three.

  <<bold>>self.liters = liters<</bold>> keeps the value on the object. A value that is kept
  there is called an <<bold>>attribute<</bold>>. Without this line the object forgets it as
  soon as <<bold>>__init__<</bold>> is done. Every method can read it back as <<bold>>self.liters<</bold>>.

  From outside you use the name of the object in place of <<bold>>self<</bold>>:
  <<bold>>van_tank.liters<</bold>> reads an attribute, <<bold>>van_tank.is_full()<</bold>> calls a method.

  A comparison is itself <<amber>>True<</amber>> or <<amber>>False<</amber>>. So <<bold>>is_full<</bold>> can return it as it is,
  with no <<amber>>if<</amber>>.

# INHERITANCE

  <<bold>>class Child(Parent)<</bold>> takes over everything that Parent has. You write only
  what is new.

      <<amber>>class<</amber>> <<teal>>SpareTank<</teal>>(<<teal>>Tank<</teal>>):
          <<amber>>def<</amber>> <<teal>>label<</teal>>(self):
              <<amber>>return<</amber>> <<green>>'spare'<</green>>

      can = <<teal>>SpareTank<</teal>>(<<blue>>20<</blue>>, <<blue>>20<</blue>>)
      <<amber>>print<</amber>>(can.label())            <<dim>># spare<</dim>>
      <<amber>>print<</amber>>(can.is_full())          <<dim>># True<</dim>>

  <<bold>>is_full<</bold>> comes from Tank. So does <<bold>>__init__<</bold>>: SpareTank has none of its own,
  and <<bold>>SpareTank(20, 20)<</bold>> takes the same two values as Tank.

# HOW AN OBJECT IS PRINTED

  Some method names have two underscores on both sides. Python calls them by
  itself at the right moment. <<bold>>__init__<</bold>> is one. <<bold>>__str__<</bold>> is another: Python
  calls it for <<bold>>str(obj)<</bold>> and for <<bold>>print(obj)<</bold>>. It must return a string.

      <<amber>>class<</amber>> <<teal>>Tank<</teal>>:
          <<amber>>def<</amber>> <<teal>>__init__<</teal>>(self, liters, limit):
              self.liters = liters
              self.limit = limit
          <<amber>>def<</amber>> <<teal>>__str__<</teal>>(self):
              <<amber>>return<</amber>> <<green>>f'{self.liters} of {self.limit} liters'<</green>>

      <<amber>>print<</amber>>(<<teal>>Tank<</teal>>(<<blue>>40<</blue>>, <<blue>>50<</blue>>))           <<dim>># 40 of 50 liters<</dim>>
      note = <<amber>>str<</amber>>(<<teal>>Tank<</teal>>(<<blue>>5<</blue>>, <<blue>>50<</blue>>))
      <<amber>>print<</amber>>(note)                   <<dim>># 5 of 50 liters<</dim>>

  Programmers call these names <<bold>>dunder<</bold>> methods, short for double underscore.

# METHODS THAT READ LIKE A VALUE

  A line that starts with @ can stand above a method. It changes how the
  method is used. With <<purple>>@property<</purple>> you read the method like an attribute, with
  no brackets after its name. Python works the value out each time.

      <<amber>>class<</amber>> <<teal>>Tank<</teal>>:
          <<amber>>def<</amber>> <<teal>>__init__<</teal>>(self, liters, limit):
              self.liters = liters
              self.limit = limit
          <<purple>>@property<</purple>>
          <<amber>>def<</amber>> <<teal>>space<</teal>>(self):
              <<amber>>return<</amber>> self.limit - self.liters

      <<amber>>print<</amber>>(<<teal>>Tank<</teal>>(<<blue>>40<</blue>>, <<blue>>50<</blue>>).space)     <<dim>># 10<</dim>>

# METHODS THAT NEED NO OBJECT

  Some functions fit into a class but do not look at an object. Put
  <<purple>>@staticmethod<</purple>> above such a method. It gets no <<bold>>self<</bold>>, and you call it on the
  class itself. (<<bold>>/<</bold>> divides.)

      <<amber>>class<</amber>> <<teal>>Clock<</teal>>:
          <<purple>>@staticmethod<</purple>>
          <<amber>>def<</amber>> <<teal>>to_hours<</teal>>(minutes):
              <<amber>>return<</amber>> minutes / <<blue>>60<</blue>>

      <<amber>>print<</amber>>(<<teal>>Clock<</teal>>.to_hours(<<blue>>90<</blue>>))     <<dim>># 1.5<</dim>>

# WHEN SOMETHING GOES WRONG: try AND except

  <<bold>>/<</bold>> divides, and the answer always has a decimal point: <<bold>>9 / 3<</bold>> is 3.0. Nobody
  can divide by 0, so <<bold>>9 / 0<</bold>> stops the program with a <<red>>ZeroDivisionError<</red>>.

  Python calls this <<bold>>raising<</bold>> an error. You can catch it. <<amber>>try<</amber>> runs its block.
  If the error named after <<amber>>except<</amber>> is raised in there, Python goes on with
  the second block and the program does not stop.

      prices = {<<green>>'pad'<</green>>: <<blue>>30<</blue>>, <<green>>'bolt'<</green>>: <<blue>>2<</blue>>}
      <<amber>>def<</amber>> <<teal>>price_of<</teal>>(sku):
          <<amber>>try<</amber>>:
              <<amber>>return<</amber>> prices[sku]
          <<amber>>except<</amber>> <<red>>KeyError<</red>>:
              <<amber>>return<</amber>> <<green>>'no price'<</green>>

      <<amber>>print<</amber>>(price_of(<<green>>'pad'<</green>>))        <<dim>># 30<</dim>>
      <<amber>>print<</amber>>(price_of(<<green>>'belt'<</green>>))       <<dim>># no price<</dim>>

  Always name the error that you expect. An <<amber>>except<</amber>> without a name also hides
  the mistakes that you did not expect.

# IMPORT AND Counter

  Python comes with many more tools. Most of them are not loaded until you
  ask. A line with <<amber>>import<</amber>> fetches one:

      <<amber>>from<</amber>> collections <<amber>>import<</amber>> <<teal>>Counter<</teal>>

  Read it as: from the toolbox collections, fetch the tool Counter. A toolbox
  like this is called a <<bold>>module<</bold>>. The line stands above the lines that use the
  tool.

  Counter counts how often each value comes up. Give it a list:

      tags = <<teal>>Counter<</teal>>([<<green>>'jdm'<</green>>, <<green>>'euro'<</green>>, <<green>>'jdm'<</green>>])
      <<amber>>print<</amber>>(tags)                   <<dim>># Counter({'jdm': 2, 'euro': 1})<</dim>>
      <<amber>>print<</amber>>(tags[<<green>>'jdm'<</green>>])            <<dim>># 2<</dim>>

  What you get works like a dict: the values of the list are the keys, and
  the counts stand behind them.

# WRITING INTO A DICT, AND defaultdict

  <<bold>>d[key] = value<</bold>> writes into a dict. A new key is added. For a key that is
  there already, the value is replaced.

      shelf = {<<green>>'pad'<</green>>: <<blue>>4<</blue>>}
      shelf[<<green>>'belt'<</green>>] = <<blue>>9<</blue>>
      shelf[<<green>>'pad'<</green>>] += <<blue>>1<</blue>>
      <<amber>>print<</amber>>(shelf)                  <<dim>># {'pad': 5, 'belt': 9}<</dim>>

  <<bold>>+=<</bold>> has to read the old value first. With a key that is not there it stops
  with a <<red>>KeyError<</red>>.

  A defaultdict does not. When a key is missing, it makes the first value by
  itself. <<bold>>defaultdict(int)<</bold>> starts every new key at 0. <<bold>>defaultdict(list)<</bold>> starts
  it with an empty list.

      <<amber>>from<</amber>> collections <<amber>>import<</amber>> defaultdict
      hours = defaultdict(<<amber>>int<</amber>>)
      hours[<<green>>'Ana'<</green>>] += <<blue>>3<</blue>>
      hours[<<green>>'Bo'<</green>>] += <<blue>>4<</blue>>
      hours[<<green>>'Ana'<</green>>] += <<blue>>2<</blue>>
      <<amber>>print<</amber>>(<<amber>>dict<</amber>>(hours))            <<dim>># {'Ana': 5, 'Bo': 4}<</dim>>

# ENUMERATE: A VALUE AND ITS POSITION

  <<amber>>enumerate<</amber>> goes through a list and gives each value its position. You get
  pairs, tuples of a position and a value. The positions count from 0.

      <<amber>>for<</amber>> i, job <<amber>>in<</amber>> <<amber>>enumerate<</amber>>([<<green>>'oil'<</green>>, <<green>>'tires'<</green>>]):
          <<amber>>print<</amber>>(i, job)
      <<dim>># 0 oil<</dim>>
      <<dim>># 1 tires<</dim>>

  <<bold>>i, job<</bold>> unpacks each pair. Like <<amber>>zip<</amber>>, <<amber>>enumerate<</amber>> hands out its pairs one by
  one, and <<bold>>list(...)<</bold>> collects them. With <<bold>>start=1<</bold>> as a second argument it
  counts from 1.

  A comprehension can unpack the pairs in the same way:

      stops = [<<green>>'oil'<</green>>, <<green>>'tires'<</green>>]
      <<amber>>print<</amber>>([<<green>>f'{i}: {stop}'<</green>> <<amber>>for<</amber>> i, stop <<amber>>in<</amber>> <<amber>>enumerate<</amber>>(stops, start=<<blue>>1<</blue>>)])
      <<dim>># ['1: oil', '2: tires']<</dim>>

# EXTRA

  <<dim>>No question needs this section. Come back to it when you want more.<</dim>>

  A child class can call a method of its parent with <<bold>>super()<</bold>>, for example
  <<bold>>super().__init__(liters, limit)<</bold>>, and then add its own part.

  After <<amber>>except<</amber>> you can add two more blocks. <<amber>>else<</amber>> runs when there was no
  error. <<amber>>finally<</amber>> runs in every case.

  <<amber>>match<</amber>> (Python 3.10 and later) compares a value with shapes, from top to
  bottom. The first shape that fits is used. Names in it are filled in.

      <<amber>>def<</amber>> <<teal>>route<</teal>>(msg):
          <<amber>>match<</amber>> msg:
              <<amber>>case<</amber>> {<<green>>'kind'<</green>>: <<green>>'tow'<</green>>, <<green>>'miles'<</green>>: m} <<amber>>if<</amber>> m > <<blue>>50<</blue>>:
                  <<amber>>return<</amber>> <<green>>f'long tow, {m} miles'<</green>>
              <<amber>>case<</amber>> {<<green>>'kind'<</green>>: <<green>>'tow'<</green>>}:
                  <<amber>>return<</amber>> <<green>>'local tow'<</green>>
              <<amber>>case<</amber>> _:
                  <<amber>>return<</amber>> <<green>>'unknown'<</green>>

      <<amber>>print<</amber>>(route({<<green>>'kind'<</green>>: <<green>>'tow'<</green>>, <<green>>'miles'<</green>>: <<blue>>80<</blue>>}))   <<dim>># long tow, 80 miles<</dim>>

  Python 3.11 can raise several errors at once, in an <<red>>ExceptionGroup<</red>>. You
  catch each kind of them with <<bold>>except*<</bold>>.

  NEXT TIER: functions that change or return other functions, functions that
  call themselves, and values that are made only when you ask.

---

# EXAMPLE 1

  A class with an attribute, a property and a method.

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
      <<amber>>print<</amber>>(p.subtotal)             <<dim>># 100<</dim>>
      <<amber>>print<</amber>>(p.in_stock())           <<dim>># True<</dim>>

  <<dim>>subtotal is a property, so it has no brackets. in_stock is a method, so it
  has them.<</dim>>

# EXAMPLE 2

  Ask a Counter for the values that come up most.

      <<amber>>from<</amber>> collections <<amber>>import<</amber>> <<teal>>Counter<</teal>>
      tags = [<<green>>'open'<</green>>, <<green>>'open'<</green>>, <<green>>'closed'<</green>>, <<green>>'open'<</green>>, <<green>>'wip'<</green>>]
      tally = <<teal>>Counter<</teal>>(tags)
      <<amber>>print<</amber>>(tally.most_common(<<blue>>2<</blue>>))   <<dim>># [('open', 3), ('closed', 1)]<</dim>>

  <<dim>>You get a list of tuples, the most common value first.<</dim>>

# EXAMPLE 3

  Group words by their first character. Every new key starts with an empty
  list.

      <<amber>>from<</amber>> collections <<amber>>import<</amber>> defaultdict
      by_letter = defaultdict(<<amber>>list<</amber>>)
      <<amber>>for<</amber>> word <<amber>>in<</amber>> [<<green>>'oil'<</green>>, <<green>>'belt'<</green>>, <<green>>'bolt'<</green>>]:
          by_letter[word[<<blue>>0<</blue>>]].append(word)
      <<amber>>print<</amber>>(<<amber>>dict<</amber>>(by_letter))        <<dim>># {'o': ['oil'], 'b': ['belt', 'bolt']}<</dim>>

# EXAMPLE 4

  This function makes a whole list before it returns:

      <<amber>>def<</amber>> <<teal>>shouted<</teal>>(stops):
          result = []
          <<amber>>for<</amber>> stop <<amber>>in<</amber>> stops:
              result.append(stop.upper())
          <<amber>>return<</amber>> result

      <<amber>>print<</amber>>(shouted([<<green>>'oil'<</green>>, <<green>>'tires'<</green>>]))   <<dim>># ['OIL', 'TIRES']<</dim>>

  <<dim>>At Master, <</dim>><<amber>>yield<</amber>><<dim>> hands out the values one at a time. No list is made:<</dim>>

      <<amber>>def<</amber>> <<teal>>shouted_one_by_one<</teal>>(stops):
          <<amber>>for<</amber>> stop <<amber>>in<</amber>> stops:
              <<amber>>yield<</amber>> stop.upper()

  <<dim>>See <</dim>><<qid:py_mas_03>><<dim>>.<</dim>>
