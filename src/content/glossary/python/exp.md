id: class
term: class
also: classes, blank form
section: exp.classes
def: A design for objects of one kind. It says what stands on each of them, and what each can do. Its name usually starts with a capital letter.
example:
  class Jam:
      def __init__(self, fruit):
          self.fruit = fruit
  print(Jam('plum').fruit)   # plum
see: instance, constructor, method

id: instance
term: instance
also: instances, object
section: exp.classes
def: One object of a class, such as a form that is filled in. You make one by calling the class. Each has values of its own.
example:
  class Jam:
      sugar = 0
  one, two = Jam(), Jam()
  print(one is two)   # False
see: class, attribute, self

id: attribute
term: attribute
also: attributes, field, fields
section: exp.classes
def: A value that stands on an object. You read it with a dot, and you can tie a new value to it.
example:
  class Jam:
      def __init__(self):
          self.grams = 250
  print(Jam().grams)   # 250
see: instance, self, property

id: constructor
term: constructor
also: __init__, init
section: exp.classes
def: The method `__init__`. Python calls it when a new object has been made, so that it can fill in the first values. You do not call it yourself for that.
example:
  class Tea:
      def __init__(self, kind):
          self.kind = kind
  print(Tea('green').kind)   # green
see: self, class, super

id: self
term: self
section: exp.classes
def: The object that a method is working on. It is the first parameter, and Python hands it over. The name is only a custom, but everybody keeps to it.
example:
  class Pot:
      def fill(self):
          self.full = True
  tea = Pot(); tea.fill()
see: method, constructor, attribute

id: method
term: method
also: method of a class
section: exp.methods
def: A function that belongs to a class. You call it with a dot behind an object, and that object becomes `self`.
example:
  class Oven:
      def warm(self):
          return 'Give me ten minutes'
  print(Oven().warm())   # Give me ten minutes
see: self, class, static-method

id: dunder-method
term: dunder method
also: dunder methods, double underscore
section: exp.display
def: A method with two underscores on each side of its name, such as `__str__`. Python calls it by itself when it needs it. `print` asks `__str__` for a text.
example:
  class Pie:
      def __str__(self):
          return 'a pie'
  print(Pie())   # a pie
see: repr, constructor, method

id: repr
term: repr
also: __repr__, repr()
section: exp.display
def: The exact form of a value, meant for programmers. The method `__repr__` returns it. A list uses it for the things in it, so texts have quote marks there.
example:
  print('tea')         # tea
  print(repr('tea'))   # 'tea'
  print(['tea'])       # ['tea']
see: dunder-method, list

id: property
term: property
also: properties, property label
section: exp.properties
def: A method that is read like a field, without brackets. It is worked out each time you read it. The line `@property` stands above it.
example:
  class Cake:
      @property
      def slices(self): return 4 * 3
  print(Cake().slices)   # 12
see: attribute, method, decorator

id: static-method
term: static method
also: static methods, staticmethod
section: exp.properties
def: A function that lives in a class and has no `self`. You can call it on the class, without any object.
example:
  class Oven:
      @staticmethod
      def to_kelvin(c): return c + 273
  print(Oven.to_kelvin(200))   # 473
see: method, class, self

id: inheritance
term: inheritance
also: parent class, child class, inherits
section: exp.inheritance
def: A class can be built on another one, its parent. It has all that the parent has, and adds or replaces some of it. The parent stands in brackets behind the name.
example:
  class Drink:
      hot = True
  class Tea(Drink): leaves = 2
  print(Tea().hot)   # True
see: override, super, class

id: override
term: override
also: overrides, overriding
section: exp.inheritance
def: To give a child a method that the parent has, too. For objects of the child, the child's own one is used.
example:
  class Drink: ice = 0
  class Cola(Drink): ice = 3
  print(Cola().ice)    # 3
  print(Drink().ice)   # 0
see: inheritance, super, method

id: super
term: super()
also: super
section: exp.inheritance
def: Reaches the method of the parent from inside a child. `super().__init__(...)` lets the parent fill in its part of the object.
example:
  class A:
      def hi(self): return 'Hi'
  class B(A):
      def hi(self): return super().hi() + '!'
see: inheritance, override, constructor

id: try-except
term: try and except
also: try except, catch an error, catching an error
section: exp.exceptions
def: Python runs the block below `try`. If the error named behind `except` comes up in it, Python jumps to that block, and the program goes on.
example:
  try:
      eggs = int('six')
  except ValueError:
      print('in digits')   # in digits
see: exception, raise, error-message

id: raise
term: raise
also: raises, raised
section: exp.exceptions
def: Stops with an error of your choice. If nobody catches it, the program ends, and your words stand in the last line of the message.
example:
  grams = -5
  if grams < 0:
      raise ValueError('less than nothing')
error: ValueError: less than nothing
see: try-except, exception

id: import
term: import
also: imports, from ... import
section: exp.counter
def: Fetches a tool from a module, so that you can use its name. Such lines usually stand at the top of a program.
example:
  from math import sqrt
  import math
  print(sqrt(49))        # 7.0
  print(math.sqrt(49))   # 7.0
see: module, counter

id: module
term: module
also: modules, library
section: exp.counter
def: A file full of tools that you can fetch with `import`. Many come with Python. Others have to be installed first.
example:
  import math
  print(math.floor(2.9))   # 2
see: import, counter

id: counter
term: Counter
section: exp.counter
def: A kind of dict that counts how often each value comes up. For a value it never saw, it answers 0. It comes from `collections`.
example:
  from collections import Counter
  eggs = Counter(['big', 'small', 'big'])
  print(eggs['big'])    # 2
  print(eggs['blue'])   # 0
see: dict, defaultdict, import

id: defaultdict
term: defaultdict
section: exp.grouping
def: A dict that fills in a missing key when you read it with square brackets. The tool you hand over, such as `list` or `int`, makes the first value.
example:
  from collections import defaultdict
  shop = defaultdict(int)
  shop['eggs'] += 6
  print(shop['eggs'])   # 6
see: dict, missing-key, counter

id: enumerate
term: enumerate
section: exp.enumerate
def: Hands out each value together with its number, as a pair. The number comes first. It starts at 0, unless you give it another `start`.
example:
  steps = ['mix', 'bake']
  for nr, step in enumerate(steps, start=1):
      last = f'{nr} {step}'   # '2 bake'
see: index, tuple, for-loop
