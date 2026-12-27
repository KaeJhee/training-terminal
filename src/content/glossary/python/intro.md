id: list
term: list
also: lists, square brackets, [], empty list @ ama.methods
section: intro.lists
def: Values in a row, between square brackets, with commas between them. The order stays as you wrote it. You can put something else in a place. An empty list, [], has nothing in it, and it can grow.
example:
  soups = ['pea', 'leek']
  soups[0] = 'corn'
  print(soups)   # ['corn', 'leek']
see: index, length, dict

id: index
term: index
also: indexes, place in a list, IndexError
section: intro.lists
def: The number of a place in a list. The first place is 0. A minus counts from the end, so -1 is the last. A place that is not there gives an IndexError.
example:
  soups = ['pea', 'leek', 'corn']
  print(soups[0])    # pea
  print(soups[-1])   # corn
see: list, length

id: function-call
term: call
also: calling, function call
section: intro.calls
def: To use a tool: its name, then round brackets with what it needs. Programmers call such a tool a [[function]].
example:
  print('Tea')
  print(len('Tea'))   # 3
see: argument, return-value, print

id: argument
term: argument
also: arguments, what goes in the brackets
section: intro.calls
def: What you hand to a tool when you call it. It stands between the round brackets. Two arguments have a comma between them.
example:
  plates = ['big', 'small']
  print(len(plates))   # 2
see: function-call, return-value

id: return-value
term: return value
also: return values, return, what a call gives back, function without return @ ama.functions
section: intro.calls
def: What a tool hands back when it is done. It stands where the call stood. Give it a name or print it, or it is gone. A tool of your own without a return line hands back None.
example:
  letters = len('butter')
  print(letters)   # 6
see: function-call, argument, assignment

id: length
term: len
also: length, len(), how many
section: intro.calls
def: A tool that counts. It gives the number of values in a list, of pairs in a [[dict]], or of signs in a text.
example:
  print(len(['pea', 'leek']))   # 2
  print(len('pea'))             # 3
see: list, dict, return-value

id: dict
term: dict
also: dicts, dictionary, dictionaries, curly braces, curly brackets, .items() @ int.dict-comprehensions
section: intro.dicts
def: Pairs of a key and a value, between curly braces. The key is the label you look things up by. Writing to a key replaces its value, or adds the pair. .items() hands out both, pair by pair.
example:
  prices = {'tea': 2, 'soup': 5}
  prices['tea'] = 3
  print(prices['tea'])   # 3
see: missing-key, list, length

id: missing-key
term: missing key
also: missing keys, KeyError
section: intro.dicts
def: A key that is not in the dict. Reading it stops the program with a KeyError that names the key. Capitals count, so check the spelling first.
example:
  prices = {'tea': 2}
  print(prices['Tea'])
error: KeyError: 'Tea'
see: dict, exception

id: concatenation
term: concatenation
also: concatenate, joining text, gluing text
section: intro.text
def: To glue texts together with a plus sign. Python adds no gap, so bring one yourself: ' ' is a text with one space.
example:
  soup = 'pea' + ' ' + 'soup'
  print(soup)   # pea soup
see: string-literal, type-conversion, newline

id: newline
term: newline
also: \n, line break, backslash
section: intro.text
def: A sign inside a text that starts a new line on the screen. You type it as \n, a backslash and an n, and it counts as one sign.
example:
  print('Soup\nBread')
  print(len('a\nb'))   # 3
see: string-literal, print

id: type-conversion
term: conversion
also: conversions, convert, int(), float(), str()
section: intro.conversions
def: To make a value of one kind out of another. int() gives a whole number, float() a number with a point, str() a text. A text that is not such a number, like '2 bags', gives a ValueError.
example:
  eggs = int('6')
  print(eggs + 1)     # 7
  print(str(6) + '!')   # 6!
see: text-vs-number, type, concatenation

id: floor-division
term: floor division
also: //, two slashes, whole groups
section: intro.division
def: Two slashes divide and give the whole groups. It rounds down to a whole number: 11 // 4 is 2. Below zero, down is further from 0, so -7 // 2 is -4.
example:
  print(11 // 4)   # 2
  print(12 // 4)   # 3
see: division, remainder

id: remainder
term: remainder
also: %, percent sign, modulo, left over
section: intro.division
def: What is left when no more full group can be made. The sign is %, and it has nothing to do with percent. A rest of 0 after % 2 means an even number.
example:
  print(11 % 4)   # 3
  print(12 % 4)   # 0
see: floor-division, comparison

id: bool
term: bool
also: bools, boolean, booleans, True, False
section: intro.truth
def: The answer to a question, True or False. Both have a capital letter and no quote marks. A comparison gives you one, and you can keep it.
example:
  hungry = 5 > 3
  print(hungry)   # True
see: comparison, condition, logical-operators

id: logical-operators
term: and, or, not
also: logical operators, logical operator
section: intro.truth
def: Words that join answers. and needs both to be True, or needs at least one, and not turns an answer round.
example:
  print(True and False)   # False
  print(True or False)    # True
  print(not True)         # False
see: bool, condition

id: none-value
term: None
also: no value, NoneType
section: intro.branches
def: Python's word for no value here. It is not a text and not 0. In a question it counts as no, like 0, an empty text and an empty list.
example:
  guest = None
  print(guest)   # None
see: bool, if-statement
