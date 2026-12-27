id: list-comprehension
term: list comprehension
also: list comprehensions, comprehension, comprehensions, if in a comprehension
section: int.comprehensions
def: A list that says how it gets filled. In front stands what goes in, behind it the loop. An if at the end is a filter: only values with a yes get in.
example:
  eggs = [2, 6, 4]
  print([e * 10 for e in eggs])       # [20, 60, 40]
  print([e for e in eggs if e > 3])   # [6, 4]
see: for-loop, dict-comprehension, filter

id: dict-comprehension
term: dict comprehension
also: dict comprehensions, dictionary comprehension
section: int.dict-comprehensions
def: A dict that says how it gets filled. In front stands a pair, key and value with a colon between them, and behind it the loop. If a key comes twice, the later value counts.
example:
  soups = ['pea', 'leek']
  print({s: len(s) for s in soups})   # {'pea': 3, 'leek': 4}
see: dict, list-comprehension

id: power
term: power
also: **, to the power of, squared
section: int.dict-comprehensions
def: A number times itself, so many times. 2 ** 3 is 2 times 2 times 2. A square is a power of two: 5 ** 2.
example:
  print(2 ** 3)   # 8
  print(5 ** 2)   # 25
see: arithmetic-operator, precedence

id: list-of-dicts
term: list of dicts
also: lists of dicts, list of dictionaries
section: int.records
def: Many cards in one stack. Each card is a dict, and most often all have the same keys. First pick a card by its place, then read a line by its key.
example:
  menu = [{'soup': 'pea', 'price': 5},
          {'soup': 'leek', 'price': 6}]
  print(menu[1]['price'])   # 6
see: list, dict, sort-key

id: generator-expression
term: generator expression
also: generator expressions, loop inside sum
section: int.records
def: Looks like a list comprehension without the square brackets. It makes no list, and hands out its values one by one, once. It fits in the brackets of sum, max or min.
example:
  menu = [{'price': 5}, {'price': 6}]
  print(sum(m['price'] for m in menu))   # 11
see: list-comprehension, lazy-iterator, sum

id: default-argument
term: default
also: default value, default argument, default arguments, shared default
section: int.defaults
def: A value that a parameter falls back on when the call leaves it out. Python makes it once, at the def line. A list there is shared by all calls. Take None, and make the list inside.
example:
  def tea(cups, sugar=1):
      return cups * sugar
  print(tea(4))      # 4
  print(tea(4, 2))   # 8
see: parameter, keyword-argument, mutable

id: lambda
term: lambda
also: lambdas, function without a name, anonymous function
section: int.lambdas
def: A small function in the middle of a line, without def and without a name. Behind the colon stands one expression, and its value is handed back.
example:
  add_tea = lambda cups: cups + 1
  print(add_tea(3))   # 4
see: function, function-as-value, sort-key

id: function-as-value
term: function as a value
also: hand over a function, pass a function
section: int.lambdas
def: A function can be handed over like a number or a list. Write its name without brackets. With brackets, you call it and get its answer.
example:
  count_signs = len
  print(count_signs('leek'))   # 4
see: function, function-call, lambda

id: conditional-expression
term: conditional expression
also: conditional expressions, if else in one line, ternary
section: int.lambdas
def: One of two values, picked by a question in the middle: 'hot' if cups > 3 else 'cold'. A yes gives the first value, a no the last. The else has to be there.
example:
  cups = 2
  print('many' if cups > 3 else 'few')   # few
see: if-statement, condition, expression

id: map
term: map
also: map()
section: int.map-filter
def: Calls a function for each value of a list, and hands out the answers one by one. The function comes first, without brackets. Put list() around it to keep the answers.
example:
  print(list(map(len, ['pea', 'leek'])))   # [3, 4]
see: filter, lazy-iterator, function-as-value

id: filter
term: filter
also: filter()
section: int.map-filter
def: Hands out only the values for which a function says yes. The function comes first. You get the values, not the answers. Put list() around it to keep them.
example:
  eggs = [2, 6, 4]
  print(list(filter(lambda e: e > 3, eggs)))   # [6, 4]
see: map, lambda, lazy-iterator

id: sort-key
term: sort key
also: sort keys, key=, sort by
section: int.sort-key
def: A function that says what to compare when sorting. sorted calls it once for each thing and puts the answers in order. You get the things. It goes behind key=, without brackets.
example:
  print(sorted(['leek', 'pea'], key=len))   # ['pea', 'leek']
see: sorted, lambda, function-as-value

id: stable-sort
term: stable sort
also: sort is stable
section: int.sort-key
def: A sort that leaves things in their old order when their keys are equal. Python promises this for sorted and for sort.
example:
  soups = ['pea', 'beetroot', 'cod']
  print(sorted(soups, key=len))   # ['pea', 'cod', 'beetroot']
see: sort-key, sorted

id: membership
term: membership
also: is it in there
section: int.dict-tools
def: The question whether something is in there, asked with the word in. A list is searched by its values, a dict by its keys, a text by its parts.
example:
  prices = {'tea': 2}
  print('tea' in prices)     # True
  print('ea' in 'leek')      # False
see: dict-get, missing-key, condition

id: dict-get
term: .get()
also: ask with a fallback
section: int.dict-tools
def: Reads a key of a dict without stopping. If the key is missing, you get the second value, or None if you gave none. It adds nothing to the dict.
example:
  prices = {'tea': 2}
  print(prices.get('tea', 0))   # 2
  print(prices.get('ham', 0))   # 0
see: missing-key, membership, none-value

id: dict-merge
term: merged dict
also: merge two dicts, copy a dict
section: int.dict-tools
def: A new dict with the pairs of an old one, and more behind them. Two stars spread the old pairs out. If a key comes twice, the last value counts.
example:
  prices = {'tea': 2, 'soup': 5}
  print({**prices, 'tea': 3})   # {'tea': 3, 'soup': 5}
see: dict, list-copy

id: set
term: set
also: sets, set()
section: int.sets
def: Values without repeats, in curly brackets, with no order to count on. The empty one is set(), for {} is a dict. In a task, "set eggs to 3" means something else: store the value.
example:
  soups = {'pea', 'leek', 'pea'}
  print(len(soups))   # 2
see: task-words, set-intersection, hashable

id: set-intersection
term: intersection
also: intersections, &, |, union
section: int.sets
def: What two sets have in common, written with &. The sign | gives what is in at least one of them. The minus gives what is only in the first.
example:
  mon, fri = {'pea', 'leek'}, {'leek', 'corn'}
  print(mon & fri)        # {'leek'}
  print(mon - fri)        # {'pea'}
  print(len(mon | fri))   # 3
see: set, membership

id: hashable
term: hashable
also: unhashable, cannot use as a set element, cannot use as a dict key
section: int.sets
def: Said of a value that may go into a set or be the key of a dict. Numbers and texts may, and tuples of them. A list may not, because it can change.
example:
  seats = {('A', 1): 'free'}
  print(seats[('A', 1)])   # free
see: set, dict, immutable

id: format-spec
term: format
also: .2f, format specifier, decimal places
section: int.formatting
def: What stands behind a colon in the braces of an f-string. It says how the value should look: :.2f means two digits behind the point. The number itself does not change.
example:
  price = 2.5
  print(f'{price:.2f}')   # 2.50
see: f-string, round, float

id: round
term: round
also: round()
section: int.formatting
def: Gives a new number with fewer digits. The second value says how many stay behind the point. Exactly in the middle, it takes the even neighbour: round(2.5) is 2.
example:
  print(round(3.14159, 2))   # 3.14
  print(round(2.5))          # 2
see: format-spec, float
