# PYTHON · TIER 5 CONCEPTS (MASTER)

  <<dim>>The big idea of this tier: a function is a value. You can put it in a box,
  hand it to another function and get one back. Read the section that your
  question needs.<</dim>>

# FUNCTIONS ARE VALUES

  <<amber>>def<</amber>> makes a function and puts it in a box with its name. With brackets you
  call it. Without brackets you talk about the function itself.

      <<amber>>def<</amber>> <<teal>>ready<</teal>>():
          <<amber>>return<</amber>> <<green>>'ready'<</green>>

      check = ready
      <<amber>>print<</amber>>(check())                <<dim>># ready<</dim>>

  <<bold>>check = ready<</bold>> calls nothing. Now two names lead to the same function.
  You have used this already: <<amber>>map<</amber>> and <<amber>>sorted<</amber>> take a function as an argument.
  A function can also return one, as the sections on closures and decorators
  show.

# RECURSION

  A function may call itself. This is called <<bold>>recursion<</bold>>. It needs two parts:

      base <<amber>>case<</amber>>    the smallest input, answered at once
      step         a call of itself with a smaller input

  Fold a sheet of paper, and the number of layers doubles. How many layers
  are there after some folds?

      <<amber>>def<</amber>> <<teal>>layers<</teal>>(folds):
          <<amber>>if<</amber>> folds == <<blue>>0<</blue>>:
              <<amber>>return<</amber>> <<blue>>1<</blue>>
          <<amber>>return<</amber>> <<blue>>2<</blue>> * layers(folds - <<blue>>1<</blue>>)

      <<amber>>print<</amber>>(layers(<<blue>>3<</blue>>))              <<dim>># 8<</dim>>

  Follow the calls. Each one waits for the one below it:

      layers(3) = 2 * layers(2)
      layers(2) = 2 * layers(1)
      layers(1) = 2 * layers(0)
      layers(0) = 1                 the base case

  Then the answers go back up: 1, 2, 4, 8. Without a base case the calls
  never end, and Python stops with a <<red>>RecursionError<</red>>.

# KEEPING RESULTS: MEMOIZATION

  Work that was done once need not be done again. Keep each answer in a dict,
  and look there first. This is called <<bold>>memoization<</bold>>.

      labels = {}
      <<amber>>def<</amber>> <<teal>>label<</teal>>(code):
          <<amber>>if<</amber>> code <<amber>>not<</amber>> <<amber>>in<</amber>> labels:
              <<amber>>print<</amber>>(<<green>>'making'<</green>>, code)
              labels[code] = <<green>>f'Part {code}'<</green>>
          <<amber>>return<</amber>> labels[code]

      <<amber>>print<</amber>>(label(<<blue>>7<</blue>>))
      <<amber>>print<</amber>>(label(<<blue>>7<</blue>>))
      <<dim>># making 7<</dim>>
      <<dim>># Part 7<</dim>>
      <<dim>># Part 7<</dim>>

  The second call finds the answer and makes nothing.

  <<bold>>code in labels<</bold>> asks whether the dict has this key. The answer is <<amber>>True<</amber>> or
  <<amber>>False<</amber>>. <<bold>>not in<</bold>> asks the opposite.

  The dict must live longer than one call. A box that is made inside a function
  is gone when the call ends. So <<bold>>labels = {}<</bold>> stands outside of every <<amber>>def<</amber>>,
  with no spaces in front. That place is called <<bold>>module level<</bold>>.

  A recursive function can use such a dict too. It looks there first. If the
  answer is not there, it works it out with smaller calls, writes it down and
  returns it.

# GENERATORS

  <<amber>>yield<</amber>> hands out one value and then waits. A function with <<amber>>yield<</amber>> in it is
  called a <<bold>>generator<</bold>>. When the next value is wanted, it goes on right after
  the <<amber>>yield<</amber>>, and its boxes still hold what they held.

      <<amber>>def<</amber>> <<teal>>countdown<</teal>>(n):
          <<amber>>while<</amber>> n > <<blue>>0<</blue>>:
              <<amber>>yield<</amber>> n
              n -= <<blue>>1<</blue>>

      <<amber>>print<</amber>>(<<amber>>list<</amber>>(countdown(<<blue>>3<</blue>>)))     <<dim>># [3, 2, 1]<</dim>>

  <<bold>>countdown(3)<</bold>> alone gives no number yet. <<bold>>list(...)<</bold>> asks for one value after
  the other until there are no more, and collects them. A <<amber>>for<</amber>> loop asks in
  the same way.

# CLOSURES AND NONLOCAL

  You can write a <<amber>>def<</amber>> inside another <<amber>>def<</amber>>. The inner function can read the
  boxes of the outer one, even after the outer call is over. A function that
  remembers in this way is called a <<bold>>closure<</bold>>.

  Reading needs nothing special. To put a new value in a box of the outer
  function, the inner one must first say <<amber>>nonlocal<</amber>> and the name. <<bold>>+=<</bold>> puts in a
  new value too. If you forget <<amber>>nonlocal<</amber>>, <<bold>>+=<</bold>> looks for a box of the inner
  function itself, finds none and stops with an error.

      <<amber>>def<</amber>> <<teal>>make_tally<</teal>>(start):
          total = start
          <<amber>>def<</amber>> <<teal>>add<</teal>>(amount):
              <<amber>>nonlocal<</amber>> total
              total += amount
              <<amber>>return<</amber>> total
          <<amber>>return<</amber>> add

      tally = make_tally(<<blue>>10<</blue>>)
      <<amber>>print<</amber>>(tally(<<blue>>5<</blue>>))               <<dim>># 15<</dim>>
      <<amber>>print<</amber>>(tally(<<blue>>5<</blue>>))               <<dim>># 20<</dim>>

  <<bold>>return add<</bold>> has no brackets: it hands out the function, not its answer. So
  <<bold>>tally<</bold>> holds a function that you can call. Each call of <<bold>>make_tally<</bold>> makes a
  new total of its own.

# DECORATORS

  A <<bold>>decorator<</bold>> is a function that takes a function and returns a new one. The
  new one calls the old one and does something more.

      <<amber>>def<</amber>> <<teal>>shout<</teal>>(fn):
          <<amber>>def<</amber>> <<teal>>wrapper<</teal>>(*a, **kw):
              <<amber>>return<</amber>> fn(*a, **kw).upper()
          <<amber>>return<</amber>> wrapper

      <<purple>>@shout<</purple>>
      <<amber>>def<</amber>> <<teal>>greet<</teal>>(name):
          <<amber>>return<</amber>> <<green>>'hello '<</green>> + name

      <<amber>>print<</amber>>(greet(<<green>>'Kim'<</green>>))           <<dim>># HELLO KIM<</dim>>

  <<bold>>fn<</bold>> is the function that comes in, here <<bold>>greet<</bold>>. <<bold>>wrapper<</bold>> is the new one. It
  calls <<bold>>fn<</bold>> and changes what comes back.

  <<purple>>@shout<</purple>> above a <<amber>>def<</amber>> is short for a line below it: <<bold>>greet = shout(greet)<</bold>>.

  <<bold>>*a, **kw<</bold>> collect all arguments of a call, whatever they are: <<bold>>*a<</bold>> those
  without a name, <<bold>>**kw<</bold>> those with one. In <<bold>>fn(*a, **kw)<</bold>> they are handed on as
  they came. So the wrapper can pass on the arguments of any function. Only
  .upper() still needs a function that returns text.

# REDUCE

  <<bold>>reduce<</bold>> turns a list into one value. It is in the module functools, so it
  needs an import. You give it a function with two parameters and a list. The
  first parameter is the result so far, the second is the next value.

      <<amber>>from<</amber>> functools <<amber>>import<</amber>> reduce
      <<amber>>print<</amber>>(reduce(<<amber>>lambda<</amber>> a, b: a * b, [<<blue>>2<</blue>>, <<blue>>3<</blue>>, <<blue>>4<</blue>>]))     <<dim>># 24<</dim>>

      round    a    b    a * b
      1        2    3    6
      2        6    4    24

  <<bold>>import functools<</bold>> works as well. You then write <<bold>>functools.reduce(...)<</bold>>.

# A CLASS FOR A FEW FACTS: namedtuple

  A <<bold>>namedtuple<</bold>> is a tuple whose values also have names. The names are called
  fields.

      <<amber>>from<</amber>> collections <<amber>>import<</amber>> namedtuple
      <<teal>>Part<</teal>> = namedtuple(<<green>>'Part'<</green>>, [<<green>>'sku'<</green>>, <<green>>'price'<</green>>])
      pad = <<teal>>Part<</teal>>(<<green>>'BRK-01'<</green>>, <<blue>>89.5<</blue>>)
      <<amber>>print<</amber>>(pad.price)              <<dim>># 89.5<</dim>>

  The line with <<bold>>namedtuple(...)<</bold>> makes a small class. First comes its name as a
  string, then a list of the field names. After that you make objects and read
  their fields with a dot. Like every tuple, an object never changes.

# A CLASS FOR A FEW FACTS: dataclass

  <<purple>>@dataclass<</purple>> writes <<bold>>__init__<</bold>> for you. You list the fields, one per line.

      <<amber>>from<</amber>> dataclasses <<amber>>import<</amber>> dataclass
      <<purple>>@dataclass<</purple>>
      <<amber>>class<</amber>> <<teal>>Job<</teal>>:
          bay: <<amber>>int<</amber>>
          hours: <<amber>>float<</amber>>

      repair = <<teal>>Job<</teal>>(<<blue>>2<</blue>>, <<blue>>1.5<</blue>>)
      <<amber>>print<</amber>>(repair.hours)           <<dim>># 1.5<</dim>>
      <<amber>>print<</amber>>(repair)                 <<dim>># Job(bay=2, hours=1.5)<</dim>>

  <<bold>>bay: int<</bold>> is a name, a colon and the kind of value that belongs there: <<amber>>int<</amber>>,
  <<amber>>float<</amber>>, <<amber>>str<</amber>> or <<bold>>bool<</bold>>. This is called an <<bold>>annotation<</bold>>. It is a note for
  people and tools. Python does not check it. The kind of a value is also
  called its <<bold>>type<</bold>>.

# EXTRA

  <<dim>>No question needs this section. Come back to it when you want more.<</dim>>

  <<purple>>@functools.cache<</purple>> above a function does the memoization for you. Its
  relative lru_cache keeps only the last 128 answers, unless you give it
  another maxsize. EXAMPLE 3 uses cache: type <<bold>>examples<</bold>>, then <<bold>>next<</bold>>
  until you are there.

  <<purple>>@functools.wraps(fn)<</purple>> above a wrapper keeps the name of the old function.
  Without it, greet.__name__ would be wrapper.

  Annotations also work on functions: <<bold>>def area(w: float, h: float) -> float:<</bold>>.
  Since Python 3.12, <<bold>>def last[T](items: list[T]) -> T:<</bold>> says that any kind of
  value will do.

  The module itertools has more tools that hand out values one by one.
  <<bold>>pairwise<</bold>> (3.10) gives each value with the next one. <<bold>>batched<</bold>> (3.12) cuts a
  list into tuples of a fixed length.

      <<amber>>from<</amber>> itertools <<amber>>import<</amber>> pairwise, batched
      miles = [<<blue>>1200<</blue>>, <<blue>>1350<</blue>>, <<blue>>1610<</blue>>, <<blue>>1700<</blue>>]
      <<amber>>print<</amber>>([b - a <<amber>>for<</amber>> a, b <<amber>>in<</amber>> pairwise(miles)])       <<dim>># [150, 260, 90]<</dim>>
      <<amber>>print<</amber>>(<<amber>>list<</amber>>(batched(<<green>>'ABCDEFG'<</green>>, <<blue>>3<</blue>>))[-<<blue>>1<</blue>>])           <<dim>># ('G',)<</dim>>

  In machine learning you meet all of this again. Generators feed the data in
  small batches. Decorators such as <<purple>>@torch.no_grad()<</purple>> switch something on or
  off around a function.

  The Python track ends here. The next step is a library: numpy for fast
  sums, pandas for tables.

---

# EXAMPLE 1

  A decorator that says when a function starts and ends.

      <<amber>>def<</amber>> <<teal>>logged<</teal>>(fn):
          <<amber>>def<</amber>> <<teal>>wrapper<</teal>>(*a, **kw):
              <<amber>>print<</amber>>(<<green>>'start'<</green>>)
              result = fn(*a, **kw)
              <<amber>>print<</amber>>(<<green>>'end'<</green>>)
              <<amber>>return<</amber>> result
          <<amber>>return<</amber>> wrapper

      <<purple>>@logged<</purple>>
      <<amber>>def<</amber>> <<teal>>add_up<</teal>>(values):
          <<amber>>return<</amber>> <<amber>>sum<</amber>>(values)

      <<amber>>print<</amber>>(add_up([<<blue>>2<</blue>>, <<blue>>3<</blue>>]))
      <<dim>># start<</dim>>
      <<dim>># end<</dim>>
      <<dim>># 5<</dim>>

  <<dim>>The wrapper keeps the result in a box, so it can still do something
  before it returns it.<</dim>>

# EXAMPLE 2

  Two generators in a row. The second one asks the first for a line each time
  it needs one, so only one line is in memory.

      <<amber>>import<</amber>> io
      orders_csv = io.<<teal>>StringIO<</teal>>(<<green>>'19.99,2\n5.00,10\n'<</green>>)

      <<amber>>def<</amber>> <<teal>>read_rows<</teal>>(f):
          <<amber>>for<</amber>> line <<amber>>in<</amber>> f:
              <<amber>>yield<</amber>> line.strip().split(<<green>>','<</green>>)

      <<amber>>def<</amber>> <<teal>>costs<</teal>>(rows):
          <<amber>>for<</amber>> price, qty <<amber>>in<</amber>> rows:
              <<amber>>yield<</amber>> <<amber>>float<</amber>>(price) * <<amber>>int<</amber>>(qty)

      <<amber>>print<</amber>>(<<amber>>list<</amber>>(costs(read_rows(orders_csv))))        <<dim>># [39.98, 50.0]<</dim>>

  <<dim>>io.StringIO stands in for a file here, so that you can run the example.
  .strip() takes the end of the line away.<</dim>>

# EXAMPLE 3

  How many ways lead from one corner of a parking lot to the other, if you
  only go right or down?

      <<amber>>from<</amber>> functools <<amber>>import<</amber>> cache

      <<purple>>@cache<</purple>>
      <<amber>>def<</amber>> <<teal>>ways<</teal>>(rows, cols):
          <<amber>>if<</amber>> rows == <<blue>>1<</blue>>:
              <<amber>>return<</amber>> <<blue>>1<</blue>>
          <<amber>>if<</amber>> cols == <<blue>>1<</blue>>:
              <<amber>>return<</amber>> <<blue>>1<</blue>>
          <<amber>>return<</amber>> ways(rows - <<blue>>1<</blue>>, cols) + ways(rows, cols - <<blue>>1<</blue>>)

      <<amber>>print<</amber>>(ways(<<blue>>3<</blue>>, <<blue>>3<</blue>>))             <<dim>># 6<</dim>>
      <<amber>>print<</amber>>(ways(<<blue>>18<</blue>>, <<blue>>18<</blue>>))           <<dim>># 2333606220<</dim>>

  <<dim>>Without @cache the last line takes more than four thousand million calls.
  With it, each pair of rows and cols is worked out once. In <</dim>><<qid:py_mas_10>><<dim>> you
  build such a cache by hand.<</dim>>
