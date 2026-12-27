id: for-loop
term: for loop
also: for loops, loop, loops
section: ama.for
def: Runs its block once for each value of a list, or of something else that can be walked through. In each round, the name behind for is tied to another value. The block stands four spaces in.
example:
  for soup in ['pea', 'leek']:
      print(soup)
see: range, while-loop, iterable

id: iterable
term: iterable
also: iterables, iterate, loop over
section: ama.for
def: Whatever a for loop can walk through. A list gives its values, a text its letters, and a dict its keys. A number is not iterable, and a loop over one stops with a TypeError.
example:
  for letter in 'pea':
      print(letter)
see: for-loop, lazy-iterator

id: range
term: range
also: range(), ranges
section: ama.for
def: Hands out whole numbers for a loop. It starts at 0, or at the first of two numbers. It stops before the last one: range(4) gives 0, 1, 2 and 3.
example:
  print(list(range(3)))      # [0, 1, 2]
  print(list(range(2, 5)))   # [2, 3, 4]
see: for-loop, off-by-one, slice

id: off-by-one
term: off by one
also: off-by-one error, one too many, one too few
section: ama.for
def: The slip of doing one round too many or too few. It happens because places start at 0, and because range stops before its last number.
example:
  print(list(range(1, 5)))   # [1, 2, 3, 4]
  print(list(range(1, 6)))   # [1, 2, 3, 4, 5]
see: range, index, slice

id: running-total
term: running total
also: running totals, add up in a loop
section: ama.for
def: A name that starts at 0 above the loop and gets something added in every round. After the loop, it holds the whole sum.
example:
  eggs = 0
  for n in [2, 6, 4]:
      eggs += n
  print(eggs)   # 12
see: for-loop, sum, assignment

id: dot-operator
term: dot
also: dot operator, behind the dot, call a method
section: ama.methods
def: The sign between a value and something that belongs to it. A tool behind a dot is called a method: soups.append('leek') asks the list soups to take in 'leek'.
example:
  soups = ['pea']
  soups.append('leek')
  print(soups)   # ['pea', 'leek']
see: list-append, string-methods, function-call

id: list-append
term: append
also: .append(), append(), add to a list
section: ama.methods
def: Puts one value at the end of a list. The list itself grows. The call hands back None, so do not write a name and an equals sign in front.
example:
  eggs = [2]
  eggs.append(6)
  print(eggs)   # [2, 6]
see: list, in-place, none-value

id: list-count
term: .count()
also: count a value, count()
section: ama.methods
def: Says how often a value is in a list. It only looks and changes nothing. Texts have a count too: it finds a part in the text.
example:
  soups = ['pea', 'leek', 'pea']
  print(soups.count('pea'))   # 2
see: list, dot-operator, length

id: in-place
term: in place
also: changes the list itself
section: ama.methods
def: Said of a method that changes the thing itself and makes no new one. In Python, append and sort do that with a list, and both hand back None.
example:
  eggs = [6, 2]
  eggs.sort()
  print(eggs)   # [2, 6]
see: list-append, sorted, mutable

id: while-loop
term: while loop
also: while loops, loop counter, loop counters
section: ama.while
def: Asks a question, and runs its block for as long as the answer is yes. Often a number in the question changes in every round. That is the loop counter.
example:
  eggs = 3
  while eggs > 0:
      eggs -= 1
  print(eggs)   # 0
see: endless-loop, for-loop, break

id: endless-loop
term: endless loop
also: endless loops, infinite loop, infinite loops, never ends
section: ama.while
def: A loop whose question never gets a no, and which nothing else ends. This page stops it after a few seconds. On your own computer, hold down Ctrl and press C.
example:
  cups = 3
  while cups > 0:
      cups -= 1   # without this, it never ends
  print(cups)   # 0
see: while-loop, break

id: break
term: break
also: leave a loop, break out
section: ama.while
def: Ends the loop at once, and Python goes on below it. If one loop stands inside another, only the inner one ends.
example:
  while True:
      print('Tea')
      break
  print('Done')
see: while-loop, for-loop, endless-loop

id: alias
term: alias
also: aliases, tie a tag to an argument @ ama.frames
section: ama.sharing
def: A second name for the same thing. An equals sign between two names makes no copy, and neither does a call. The [[parameter]] is one more tag on what you hand over. A change shows under every name.
example:
  mine = ['pea']
  yours = mine
  yours.append('leek')
  print(mine)   # ['pea', 'leek']
see: list-copy, mutable, identity

id: mutable
term: mutable
also: changeable
section: ama.sharing
def: Said of a value that can change while its names stay on it. Lists and dicts are mutable. Numbers and texts are not.
example:
  eggs = [2, 6]
  eggs[0] = 4
  print(eggs)   # [4, 6]
see: immutable, alias, in-place

id: list-copy
term: copy of a list
also: copy a list, .copy(), list copy
section: ama.sharing
def: A new list with the same things in it. list(soups) makes one, and so do soups.copy() and soups[:]. A list that lies inside is not copied. The old list and the new one both lead to it.
example:
  mine = ['pea']
  yours = list(mine)
  yours.append('leek')
  print(mine)   # ['pea']
see: alias, mutable, slice

id: identity
term: identity
also: is or ==, the same object
section: ama.sharing
def: Whether two names lead to one and the same thing. The word is asks that. Two equals signs ask something else: whether two things are equal.
example:
  a = ['pea']
  b = ['pea']
  print(a == b)   # True
  print(a is b)   # False
see: alias, comparison, none-value

id: function
term: function
also: functions, def, define a function, block of a function
section: ama.functions
def: A tool with a name that you make yourself. The def line gives it a name and its parameters. The block below runs at each call, and return hands the answer back.
example:
  def double_tea(cups):
      return cups * 2
  print(double_tea(3))   # 6
see: parameter, function-call, return-value

id: parameter
term: parameter
also: parameters, name in the brackets
section: ama.functions
def: A name in the brackets of a def line. At each call, it is tied to the value that is handed over. That value is the argument.
example:
  def slices(loaves):
      return loaves * 12
  print(slices(2))   # 24
see: argument, function, default-argument

id: local-name
term: local name
also: local names, local variable, local variables, scope
section: ama.frames
def: A name that is tied inside a function. It lives in that one call, and is gone afterwards. A name outside with the same spelling is another name.
example:
  def cook(eggs): eggs = eggs + 1
  eggs = 9
  cook(eggs)
  print(eggs)   # 9
see: function, parameter, call-stack

id: call-stack
term: call stack
also: stack of calls, frame, frames
section: ama.frames
def: The pile of calls that are not done yet. If a function calls another, the first one waits below. The last call is done first. A traceback shows this pile.
example:
  def boil(n): return n + 1
  def cook(n): return boil(n) * 2
  print(cook(2))   # 6
see: function-call, local-name, error-message

id: tuple
term: tuple
also: tuples, (a, b)
section: ama.tuples
def: A few values that stay together, with commas between them. You can read its places, but you cannot put anything else there. The comma makes it: 5, is a tuple, and (5) is a number.
example:
  tea = ('green', 3)
  print(tea[0])   # green
see: unpacking, list, immutable

id: unpacking
term: unpacking
also: unpack, take apart, swap two names
section: ama.tuples
def: To give each value of a tuple or a list its own name, in one line. With plain names, there have to be as many as there are values, or Python stops with a ValueError.
example:
  kind, cups = ('green', 3)
  print(cups)   # 3
see: tuple, assignment, for-loop

id: f-string
term: f-string
also: f-strings, f'...', formatted string, fill in the blanks
section: ama.fstrings
def: A text with an f in front of the first quote mark. Python works out what stands in curly braces, and puts the value there. A number needs no str().
example:
  soup = 'pea'
  print(f'{soup} for {1 + 2}')   # pea for 3
see: concatenation, format-spec, string-literal

id: string-split
term: .split()
also: split(), cut a text
section: ama.strings
def: Cuts a text at a sign and hands back a list of texts. The sign is gone. With empty brackets, it cuts at the gaps between words.
example:
  print('pea,leek'.split(','))   # ['pea', 'leek']
  print('a cup of tea'.split())   # ['a', 'cup', 'of', 'tea']
see: string-join, list, string-methods

id: string-join
term: .join()
also: join(), put texts together
section: ama.strings
def: Makes one text out of many. The glue stands in front of the dot, and the list of texts goes in the brackets. A number in the list gives a TypeError.
example:
  print(' or '.join(['tea', 'milk']))   # tea or milk
see: string-split, concatenation

id: slice
term: slice
also: slices, [1:4], part of a list, part of a text
section: ama.strings
def: A part of a text or a list, copied out by its places. It starts at the first number and stops before the second. Leave a number out, and it means the edge.
example:
  soups = ['pea', 'leek', 'corn']
  print(soups[:2])     # ['pea', 'leek']
  print('leek'[1:3])   # ee
see: index, range, off-by-one

id: string-methods
term: text methods
also: string methods, .upper(), .lower(), .strip(), capital letters
section: ama.strings
def: Tools behind the dot of a text. upper makes capitals, lower makes small letters, and strip takes the gaps off both ends. Each hands back a new text. Keep it, or it is lost.
example:
  print('soup'.upper())     # SOUP
  print(' tea '.strip())    # tea
see: dot-operator, immutable, string-split

id: immutable
term: immutable
also: cannot change
section: ama.strings
def: Said of a value that never changes. Texts, numbers and tuples are immutable. What looks like a change makes a new value, and an equals sign ties the name to it.
example:
  soup = 'pea'
  soup.upper()
  print(soup)   # pea
see: mutable, string-methods, tuple

id: sum
term: sum
also: sum(), add up a list
section: ama.totals
def: Adds up the numbers of a list and hands back the total. For an empty list that is 0. It does not add texts together: join does.
example:
  print(sum([2, 6, 4]))   # 12
see: running-total, min-max, string-join

id: sorted
term: sorted
also: sorted(), .sort(), reverse=True
section: ama.totals
def: Makes a new list in order, smallest first, and leaves the old one alone. With reverse=True, the largest goes first. The method sort changes the list itself and hands back None.
example:
  eggs = [6, 2, 4]
  print(sorted(eggs))                 # [2, 4, 6]
  print(sorted(eggs, reverse=True))   # [6, 4, 2]
see: in-place, sort-key, keyword-argument

id: keyword-argument
term: keyword argument
also: keyword arguments, named argument, name in the call
section: ama.totals
def: An argument with its name and an equals sign in front, such as reverse=True. The name says which parameter you mean. Arguments without a name go first.
example:
  def tea(cups, sugar):
      return cups * sugar
  print(tea(sugar=2, cups=4))   # 8
see: argument, default-argument, sorted

id: min-max
term: min and max
also: min(), max()
section: ama.totals
def: min finds the smallest value of a list, max the largest. An empty list has neither, and gives a ValueError.
example:
  eggs = [6, 2, 4]
  print(min(eggs))   # 2
  print(max(eggs))   # 6
see: sum, sorted, sort-key

id: zip
term: zip
also: zip()
section: ama.zip
def: Pairs up two lists: first with first, second with second. It stops with the shorter one. It hands out its pairs once. Put list() around it to keep them.
example:
  soups = ['pea', 'leek']
  pairs = list(zip(soups, [2, 5]))
  print(pairs[1])   # ('leek', 5)
see: tuple, lazy-iterator, unpacking

id: lazy-iterator
term: lazy
also: iterator, iterators, list()
section: ama.zip
def: Said of a tool that hands out its values only when asked, one by one. Then it is empty. zip, map and filter work like that. list() collects the values, so that you can keep them.
example:
  both = zip([1, 2], ['a', 'b'])
  print(len(list(both)))   # 2
  print(len(list(both)))   # 0
see: zip, map, filter
