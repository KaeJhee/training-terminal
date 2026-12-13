# PYTHON · TIER 5 CONCEPTS (MASTER)

  <<dim>>The mental model that makes everything else click: in Python, functions
  are values. You pass them, return them, decorate them, and close over their
  environment. The same machinery that makes generators lazy makes decorators
  declarative.<</dim>>

# GENERATORS

  A function that contains <<amber>>yield<</amber>> is a generator. Each <<amber>>yield<</amber>>
  produces a value and pauses execution. The next call resumes where it left
  off. State persists across yields without you wiring it up.

      <<amber>>def<</amber>> <<teal>>countdown<</teal>>(n):
          <<amber>>while<</amber>> n > <<blue>>0<</blue>>:
              <<amber>>yield<</amber>> n
              n -= <<blue>>1<</blue>>

  <<bold>>list(countdown(3))<</bold>> gives <<bold>>[3, 2, 1]<</bold>>. The list call
  drives the generator to exhaustion. In a <<amber>>for<</amber>> loop the generator
  yields one value per iteration with no intermediate list.

  <<dim>>A generator is one easy way to build an iterator: an object with<</dim>>
  <<dim>>__next__ that raises StopIteration when it runs out. zip and enumerate<</dim>>
  <<dim>>are iterators written in C, not with yield. range and dict.items() are<</dim>>
  <<dim>>iterables, not iterators: they have no __next__, but iter() on them<</dim>>
  <<dim>>hands back a C iterator. A for loop calls iter() once, then next()<</dim>>
  <<dim>>until StopIteration.<</dim>>

# PAIRWISE AND BATCHED

  <<bold>>itertools<</bold>> has lazy building blocks for common loop shapes.
  <<teal>>pairwise<</teal>> (Python 3.10+) yields each overlapping pair of neighbours.
  <<teal>>batched<</teal>> (Python 3.12+) cuts a stream into tuples of n; the last one
  may be short.

      <<amber>>from<</amber>> itertools <<amber>>import<</amber>> <<teal>>pairwise<</teal>>, <<teal>>batched<</teal>>
      odometer = [<<blue>>1200<</blue>>, <<blue>>1350<</blue>>, <<blue>>1610<</blue>>, <<blue>>1700<</blue>>]
      [b - a <<amber>>for<</amber>> a, b <<amber>>in<</amber>> <<teal>>pairwise<</teal>>(odometer)]   <<dim>># [150, 260, 90]<</dim>>
      <<amber>>list<</amber>>(<<teal>>batched<</teal>>(<<green>>'ABCDEFG'<</green>>, <<blue>>3<</blue>>))   <<dim>># [('A', 'B', 'C'), ('D', 'E', 'F'), ('G',)]<</dim>>

  <<dim>>Both replace index arithmetic (items[i], items[i + 1]) that breaks on
  generators, which have no indexes. Since 3.13, batched(..., strict=True)
  raises ValueError if the last batch is short.<</dim>>

# CLOSURES AND NONLOCAL

  An inner function "closes over" the names visible at definition. Reading
  them is automatic. <<bold>>Rebinding<</bold>> one (any assignment, including +=)
  requires <<amber>>nonlocal<</amber>> (for an enclosing function's name) or
  <<amber>>global<</amber>> (for a module name); without it, the assignment creates a new
  local name instead. Mutating the object a name refers to, like
  <<bold>>items.append(x)<</bold>>, is not rebinding and needs neither.

      <<amber>>def<</amber>> <<teal>>make_tally<</teal>>(start):
          total = start
          <<amber>>def<</amber>> <<teal>>add<</teal>>(amount):
              <<amber>>nonlocal<</amber>> total
              total += amount
              <<amber>>return<</amber>> total
          <<amber>>return<</amber>> add

  Each call to <<bold>>make_tally(0)<</bold>> creates a fresh <<bold>>total<</bold>> in a fresh
  scope. The returned <<bold>>add<</bold>> keeps a private reference to it. This is
  how state lives inside functional-looking code.

# DECORATORS

  A decorator is a function that takes a function and returns a function.
  <<purple>>@name<</purple>> above a <<amber>>def<</amber>> is sugar for <<bold>>fn = name(fn)<</bold>>.

      <<amber>>import<</amber>> functools

      <<amber>>def<</amber>> <<teal>>shout<</teal>>(fn):
          <<purple>>@functools.wraps<</purple>>(fn)
          <<amber>>def<</amber>> <<teal>>wrapper<</teal>>(*a, **kw):
              <<amber>>return<</amber>> fn(*a, **kw).upper()
          <<amber>>return<</amber>> wrapper

      <<purple>>@shout<</purple>>
      <<amber>>def<</amber>> <<teal>>greet<</teal>>(): <<amber>>return<</amber>> <<green>>'ready'<</green>>

  <<bold>>greet()<</bold>> now returns <<green>>'READY'<</green>>. The wrapper closure intercepts every
  call and transforms the result. <<purple>>@functools.wraps<</purple>>(fn) copies the
  original's name and docstring onto the wrapper, so <<bold>>greet.__name__<</bold>> is
  still <<green>>'greet'<</green>> and tracebacks stay readable. Logging, retries, caching,
  timing, auth checks are all decorators in production code.
  <<purple>>@functools.cache<</purple>> is memoization in one line.

# RECURSION AND MEMOIZATION

  A recursive function calls itself with a smaller argument and a base case.
  Pure recursion blows up on overlapping subproblems. Caching the results
  (<<bold>>memoization<</bold>>) restores polynomial behavior. Here: how many ways can
  you climb n stairs taking 1 or 2 steps at a time?

      memo = {}
      <<amber>>def<</amber>> <<teal>>stairs<</teal>>(n):
          <<amber>>if<</amber>> n <<amber>>in<</amber>> memo: <<amber>>return<</amber>> memo[n]
          <<amber>>if<</amber>> n <= <<blue>>1<</blue>>: <<amber>>return<</amber>> <<blue>>1<</blue>>
          memo[n] = <<teal>>stairs<</teal>>(n - <<blue>>1<</blue>>) + <<teal>>stairs<</teal>>(n - <<blue>>2<</blue>>)
          <<amber>>return<</amber>> memo[n]

  <<dim>>ML aside: this is exactly the dynamic-programming trick used in
  Viterbi decoding, RNN forward passes, and any pipeline where overlapping
  subcomputations would otherwise dominate the cost.<</dim>>

# REDUCE

  <<amber>>functools.reduce<</amber>>(fn, iter) folds an iterable to a single value
  using a binary function. <<amber>>sum<</amber>> is reduce with addition.
  <<amber>>max<</amber>> is reduce with the larger-of-two function.

      <<amber>>from<</amber>> functools <<amber>>import<</amber>> <<teal>>reduce<</teal>>
      <<teal>>reduce<</teal>>(<<amber>>lambda<</amber>> a, b: a * b, [<<blue>>2<</blue>>, <<blue>>3<</blue>>, <<blue>>4<</blue>>])   <<dim>># 24<</dim>>

  Mostly the built-ins (<<amber>>sum<</amber>>, <<amber>>max<</amber>>, <<amber>>min<</amber>>) are
  clearer. Reach for <<amber>>reduce<</amber>> when the operation is custom: building
  a tree, composing transforms, applying a reduction not in the stdlib.

# NAMEDTUPLE AND DATACLASS

  Two ways to define a record type without writing <<bold>>__init__<</bold>>
  yourself.

      <<amber>>from<</amber>> collections <<amber>>import<</amber>> <<teal>>namedtuple<</teal>>
      <<teal>>Part<</teal>> = <<teal>>namedtuple<</teal>>(<<green>>'Part'<</green>>, [<<green>>'sku'<</green>>, <<green>>'price'<</green>>])
      pad = <<teal>>Part<</teal>>(<<green>>'BRK-01'<</green>>, <<blue>>89.5<</blue>>)
      pad.price, pad[<<blue>>1<</blue>>]    <<dim>># both work<</dim>>

      <<amber>>from<</amber>> dataclasses <<amber>>import<</amber>> <<teal>>dataclass<</teal>>
      <<purple>>@dataclass<</purple>>
      <<amber>>class<</amber>> <<teal>>Job<</teal>>:
          bay: <<teal>>int<</teal>>
          hours: <<teal>>float<</teal>> = <<blue>>1.0<</blue>>

  <<dim>>namedtuple is immutable, lightweight, and tuple-compatible. dataclass
  is mutable by default, takes type hints, and gives you __eq__ /
  __repr__ / __init__ for free. Use namedtuple for value objects you'll never
  mutate. Use dataclass for everything else.<</dim>>

# GENERIC TYPE HINTS

  Python 3.12 added a short syntax for generics (PEP 695). Square brackets
  after the name declare a type parameter, and <<amber>>type<</amber>> declares an
  alias. Before 3.12 you needed <<bold>>T = TypeVar('T')<</bold>> first.

      <<amber>>def<</amber>> <<teal>>last<</teal>>[T](items: <<teal>>list<</teal>>[T]) -> T:
          <<amber>>return<</amber>> items[-<<blue>>1<</blue>>]

      <<amber>>class<</amber>> <<teal>>Shelf<</teal>>[T]:
          <<amber>>def<</amber>> <<teal>>__init__<</teal>>(self, *things: T):
              self.things = <<amber>>list<</amber>>(things)

      <<amber>>type<</amber>> <<teal>>Grid<</teal>> = <<teal>>list<</teal>>[<<teal>>list<</teal>>[<<teal>>float<</teal>>]]

  <<dim>>Like every hint, these are for readers and type checkers. Python does
  not check them when the code runs: last(['a', 'b']) returns 'b' either way.<</dim>>

# THE ML CONNECTION

  Generators are the pattern behind data loaders streaming batches without
  materializing the dataset. Decorators are how training-loop annotations
  (<<purple>>@torch.no_grad<</purple>>, <<purple>>@tf.function<</purple>>) hook in without
  changing the function body. A PyTorch optimizer keeps references to the
  model's parameters in <<bold>>optimizer.param_groups<</bold>>, which is why
  <<bold>>optimizer.step()<</bold>> needs no arguments: the object carries that state, the
  way a closure carries its enclosing names. Recursion + memoization is the
  pattern behind any DP-style inference algorithm.

  The Python tier ends here. The next axis is libraries: numpy for
  vectorized math, pandas for tabular data, then a deep-learning framework.
  But the language itself doesn't get harder than what's above.

---

# EXAMPLE 1

  A decorator that times a function. Real-world decorators are this shape:
  wrap, do something around the call, return the result.

      <<amber>>import<</amber>> functools, time

      <<amber>>def<</amber>> <<teal>>timed<</teal>>(fn):
          <<purple>>@functools.wraps<</purple>>(fn)
          <<amber>>def<</amber>> <<teal>>wrapper<</teal>>(*a, **kw):
              start = time.perf_counter()
              result = fn(*a, **kw)
              elapsed = time.perf_counter() - start
              <<amber>>print<</amber>>(<<green>>f'{fn.__name__} took {elapsed:.4f}s'<</green>>)
              <<amber>>return<</amber>> result
          <<amber>>return<</amber>> wrapper

      <<purple>>@timed<</purple>>
      <<amber>>def<</amber>> <<teal>>heavy<</teal>>():
          <<amber>>return<</amber>> <<amber>>sum<</amber>>(<<amber>>range<</amber>>(<<blue>>10**6<</blue>>))

      <<teal>>heavy<</teal>>()    <<dim>># prints something like: heavy took 0.0142s<</dim>>

  <<dim>>Logging frameworks, retry libraries, caching layers, and authorization
  hooks are all variations on this template. Read once, reach for it forever.<</dim>>

# EXAMPLE 2

  A generator that streams transformed data without materializing the
  intermediate list. This is roughly how data pipelines work at scale.
  <<bold>>io.StringIO<</bold>> stands in for a file here, so you can paste and run it;
  with a real file you'd write <<bold>>with open('orders.csv') as f:<</bold>> instead.

      <<amber>>import<</amber>> io
      orders_csv = io.StringIO(<<green>>'19.99,2\n5.00,10\n'<</green>>)

      <<amber>>def<</amber>> <<teal>>read_rows<</teal>>(f):
          <<amber>>for<</amber>> line <<amber>>in<</amber>> f:
              <<amber>>yield<</amber>> line.strip().split(<<green>>','<</green>>)

      <<amber>>def<</amber>> <<teal>>as_floats<</teal>>(rows):
          <<amber>>for<</amber>> row <<amber>>in<</amber>> rows:
              <<amber>>yield<</amber>> [<<amber>>float<</amber>>(x) <<amber>>for<</amber>> x <<amber>>in<</amber>> row]

      <<amber>>for<</amber>> cost, qty <<amber>>in<</amber>> <<teal>>as_floats<</teal>>(<<teal>>read_rows<</teal>>(orders_csv)):
          <<amber>>print<</amber>>(cost * qty)       <<dim>># 39.98, then 50.0<</dim>>

  <<dim>>Two generators chained. Constant memory regardless of file size. This
  is the same pattern behind PyTorch's DataLoader and TensorFlow's
  tf.data.Dataset, just with batching and shuffling layered on.<</dim>>

# EXAMPLE 3

  Putting it all together: a memoized recursive function defined with a
  decorator, applied to a problem that would be exponential without it. This
  is the production-ready pattern.

      <<amber>>from<</amber>> functools <<amber>>import<</amber>> <<teal>>cache<</teal>>

      <<purple>>@cache<</purple>>
      <<amber>>def<</amber>> <<teal>>fib<</teal>>(n):
          <<amber>>if<</amber>> n < <<blue>>2<</blue>>:
              <<amber>>return<</amber>> n
          <<amber>>return<</amber>> <<teal>>fib<</teal>>(n - <<blue>>1<</blue>>) + <<teal>>fib<</teal>>(n - <<blue>>2<</blue>>)

      <<amber>>print<</amber>>(<<teal>>fib<</teal>>(<<blue>>100<</blue>>))

  <<dim>>Without the decorator, fib(100) makes about 1.15e21 calls (2 x fib(101)
  - 1). With it, 199 calls, and only 101 of them (n = 0..100) do real work;
  the rest are cache hits. <</dim>><<purple>>@cache<</purple>><<dim>> (Python 3.9+) is closure +
  decorator + dict, all the ideas from this tier composed into a stdlib
  one-liner. Use <</dim>><<purple>>@lru_cache<</purple>><<dim>>(maxsize=N) when the cache needs a size
  limit.

  That's the Python track. From a first <</dim>><<amber>>print<</amber>>()<<dim>> in tier 1
  to a memoized recursive Fibonacci in five tiers. The vocabulary fits on a
  page; the patterns take longer to internalize. See <</dim>><<qid:py_mas_10>><<dim>> for
  the manual version of the same idea, then come back here when you want it
  in one line.<</dim>>
