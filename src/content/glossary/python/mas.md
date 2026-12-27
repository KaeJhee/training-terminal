id: recursion
term: recursion
also: recursive, RecursionError
section: mas.recursion
def: A function that calls itself, each time with a smaller piece of the work. Without an end, Python stops it with a RecursionError.
example:
  def bake(n):
      return 'done' if n == 0 else bake(n - 1)
  print(bake(3))   # done
see: base-case, function-call, memoisation

id: base-case
term: base case
also: base cases
section: mas.recursion
def: The case that a recursive function answers at once, without calling itself again. Each call has to come nearer to it.
example:
  def slices(n):
      if n == 0: return 1
      return 2 * slices(n - 1)
  print(slices(3))   # 8
see: recursion

id: memoisation
term: memoisation
also: memoization, memo, cache
section: mas.memo
def: To keep the answers of a function, so that the same question is not worked out twice. It works if the same question always has the same answer.
example:
  known = {}
  def big(n):
      if n not in known: known[n] = n ** 9
      return known[n]
see: dict, module-level, decorator

id: module-level
term: module level
also: global, outside every function
section: mas.memo
def: The place at the left edge of a file, outside every function. A name made there can be read in all functions of the file, and usually lasts as long as the program.
example:
  oven = 180
  def heat():
      return oven + 20
  print(heat())   # 200
see: memoisation, nonlocal

id: generator
term: generator
also: generators, yield
section: mas.generators
def: What you get when you call a function with `yield` in it. It hands out one value at a time, and waits in between. Once it is empty, it stays empty.
example:
  def courses():
      yield 'soup'
      yield 'pie'
  print(list(courses()))   # ['soup', 'pie']
see: next-value, for-loop

id: next-value
term: next()
also: StopIteration, next value
section: mas.generators
def: Asks a generator for its next value. When nothing is left, it stops with a StopIteration. A for loop asks by itself, and ends quietly.
example:
  soups = (s for s in ['pea', 'leek'])
  print(next(soups))   # pea
  print(next(soups))   # leek
see: generator, for-loop

id: namedtuple
term: namedtuple
also: namedtuples, named tuple
section: mas.small-classes
def: A tuple whose places have names. You read them with a dot or with a number, and you cannot change them.
example:
  from collections import namedtuple
  Egg = namedtuple('Egg', 'size days')
  print(Egg('L', 3).days)   # 3
see: tuple, dataclass

id: dataclass
term: dataclass
also: dataclasses
section: mas.small-classes
def: A class for which Python writes the usual parts, such as `__init__`. You only list the fields. They can be changed, unless you ask for `frozen=True`.
example:
  from dataclasses import dataclass
  @dataclass
  class Egg: size: str
  print(Egg('L'))   # Egg(size='L')
see: annotation, namedtuple, class

id: annotation
term: annotation
also: annotations, type hint
section: mas.small-classes
def: A note behind a name that says what kind of value belongs there. Python does not check it. A dataclass finds its fields by such notes.
example:
  eggs: int = 'six'
  print(eggs)   # six
see: dataclass, type

id: closure
term: closure
also: closures
section: mas.closures
def: A function that keeps a name of the function it was made in, even when that one is over. It looks the value up at each call.
example:
  def maker(what):
      def make(): return 'hot ' + what
      return make
  print(maker('soup')())   # hot soup
see: nonlocal, decorator

id: nonlocal
term: nonlocal
section: mas.closures
def: Says that a name belongs to the function around this one. You need it to tie that name to a new value. For reading, you do not.
example:
  def bake(eggs):
      def more(): nonlocal eggs; eggs += 1
      more(); return eggs
  print(bake(1))   # 2
see: closure, assignment

id: star-arguments
term: star arguments
also: *args, **kwargs, stars
section: mas.star-arguments
def: A star before a parameter collects the values without a name in a tuple. Two stars collect those with a name in a dict. In a call, stars spread them out.
example:
  def mix(*what):
      return len(what)
  print(mix('egg', 'milk'))   # 2
see: tuple, dict, argument

id: decorator
term: decorator
also: decorators, wrapper, label with @
section: mas.decorators
def: A tool written with `@` above a function or a class. It takes what stands below, and what it hands back gets the name.
example:
  def hot(f): return lambda: 'hot ' + f()
  @hot
  def pie(): return 'pie'
  print(pie())   # hot pie
see: closure, wraps, property

id: wraps
term: wraps
section: mas.decorators
def: A decorator for the inner function of a decorator. It copies the name and the notes of the old function over. It comes from `functools`.
example:
  def hot(f):
      @wraps(f)
      def served(): return 'hot ' + f()
      return served
see: decorator, import

id: reduce
term: reduce
section: mas.reduce
def: Goes through a list and keeps one answer. A function gets the answer so far and the next value, and returns the new answer. It comes from `functools`.
example:
  from functools import reduce
  def more(a, b): return a * 10 + b
  print(reduce(more, [1, 2, 3]))   # 123
see: function-call, import
