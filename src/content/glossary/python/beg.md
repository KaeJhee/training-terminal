id: program
term: program
also: programs, code, run a program
section: beg.program
def: A list of instructions for the computer. To run a program is to let the computer do them, one line at a time.
example:
  print('Kettle on')
  print('Kettle off')
see: run-order, interpreter, print

id: run-order
term: run order
also: order of lines, top to bottom
section: beg.program
def: Lines run from top to bottom, one at a time. A line knows only what the lines before it did.
example:
  soup = 1
  print(soup)   # 1
  soup = 2
see: program, assignment

id: interpreter
term: interpreter
also: interpreters, Python itself
section: beg.program
def: The program that reads your Python text and does what it says. It is called Python too. It reads the whole text first, and then runs line after line.
example:
  print('Soup is on')
see: program, run-order, syntax-error

id: print
term: print
also: print(), show
section: beg.printing
def: The instruction that shows something on the screen. What you want to show goes between its brackets. After each print, the next one starts on a new line.
example:
  print('Bread')
  print('Butter')
see: string-literal, variable-use, line-end

id: string-literal
term: text in quotes
also: text, quotes, quote marks, quotation marks, string, strings
section: beg.printing
def: Words or signs between quote marks, single or double, the same kind at both ends. print shows them without the marks. Programmers call a piece of text a string.
example:
  print('Two eggs')   # Two eggs
  print("Two eggs")   # Two eggs
see: text-vs-number, print, concatenation

id: line-end
term: end of a line
also: semicolon, end of the line, one instruction per line
section: beg.printing
def: The end of the line is the end of the instruction. Python needs no semicolon or full stop there. An open bracket lets the instruction go on in the next line.
example:
  cups = 4
  plates = 6
see: program, syntax-error

id: variable
term: variable
also: variables, box
section: beg.variables
def: A name for a value. The exercises draw it as a box with a label, the book as a tag. You make one by giving a name its first value.
example:
  loaves = 12
see: name, initialisation, variable-use

id: initialisation
term: first value
also: =, equals sign, initialise, initialize
section: beg.variables
def: The value a name gets first, with the = sign. The value stands on the right, the name on the left. This line makes the name.
example:
  spoons = 8
see: assignment, variable

id: name
term: name
also: names, variable name, underscore
section: beg.variables
def: The word that stands for a value. It has letters, digits and underscores, with no space and no digit at the start. Capitals count: Jam and jam are two names.
example:
  jam_jars = 3
  Jam_Jars = 5
  print(jam_jars)   # 3
see: variable, variable-use, keyword

id: variable-use
term: using a variable
also: value of a variable, read a variable
section: beg.variables
def: A name without quote marks means the value it stands for. With quote marks it is only text, and Python shows the name itself.
example:
  forks = 9
  print(forks)     # 9
  print('forks')   # forks
see: variable, string-literal

id: task-words
term: task words
also: define, assign, store, named, given
section: beg.variables
def: Words that come back in every task. Define, set, assign and store all lead to name = value. Print means: show it. Given means: this is there already, do not type it.
example:
  # Set lamp_count to 2.
  lamp_count = 2
see: initialisation, print, name

id: keyword
term: keyword
also: keywords, reserved word
section: beg.variables
def: A word that belongs to Python itself, such as if, else or class. It cannot be a name. A longer word may start with one.
example:
  if_it_rains = 'stay in'
see: name, if-statement

id: assignment
term: assignment
also: new value, replace a value, reassign, +=
section: beg.changing
def: To give a name a value with =. Python works out the right side first. If the name had a value before, it now means the new one. And += adds to it.
example:
  guests = 4
  guests = 10
  guests += 2
  print(guests)   # 12
see: initialisation, arithmetic-operator

id: comment
term: comment
also: comments, #, hash sign, note
section: beg.changing
def: A note for people. It starts with # and Python skips the rest of that line. Use one to say why a line is there.
example:
  # one for each guest
  napkins = 10
see: line-end

id: number
term: whole number
also: number, numbers, digit, digits, int, integer
section: beg.types
def: A number without a decimal point, such as 0, 7 or 250. You write it with digits and no quote marks. Its Python name is int.
example:
  eggs = 24
see: float, text-vs-number, arithmetic-operator

id: float
term: float
also: floats, decimal number, decimal point
section: beg.types
def: A number with a decimal point, such as 2.5 or 4.0. 8 / 2 gives a float as well: 4.0. Many, like 0.1, are kept as the nearest number that fits. So 0.1 + 0.2 is not exactly 0.3: a rounding error.
example:
  litres = 1.5
  print(litres * 2)   # 3.0
see: number, division, type

id: text-vs-number
term: text or number
also: number in quotes
section: beg.types
def: 9 is a number and '9' is text. They look the same on the screen, but Python can add 1 to the number and not to the text.
example:
  age = 9
  age = age + 1
  print(age)   # 10
see: number, string-literal, type-conversion

id: type
term: type
also: types, kind of value, str, type(), isinstance
section: beg.types
def: The kind of a value. int is a whole number, float has a point, str is text. type() tells you which kind you have. isinstance(3, int) asks whether a value is of one kind.
example:
  print(type(3))     # <class 'int'>
  print(type('3'))   # <class 'str'>
see: number, float, string-literal

id: arithmetic-operator
term: plus, minus, times
also: +, -, *, adding, arithmetic
section: beg.math
def: The signs + for add, - for take away and * for times. Between two numbers they make one number.
example:
  tables = 6
  tables = tables * 4
  print(tables)   # 24
see: division, precedence, assignment

id: division
term: division
also: /, slash, divide, dividing
section: beg.math
def: The slash divides. The answer is a float, so it has a point even when the sum comes out even. By 0 it stops with a ZeroDivisionError.
example:
  print(9 / 2)   # 4.5
  print(8 / 2)   # 4.0
see: floor-division, float, arithmetic-operator

id: precedence
term: precedence
also: parentheses, round brackets, which sign goes first
section: beg.math
def: The ranking of signs in a sum. * and / go before + and -, as at school. Round brackets beat the ranking: what stands inside goes first.
example:
  print(1 + 2 * 3)     # 7
  print((1 + 2) * 3)   # 9
see: arithmetic-operator, expression

id: expression
term: expression
also: expressions, sum on the right
section: beg.math
def: A piece of code that Python works out until one value is left. It can stand behind an equals sign or between the brackets of print.
example:
  eggs = 6
  print(eggs * 2 + 1)   # 13
see: precedence, assignment

id: condition
term: condition
also: conditions, question after if
section: beg.decisions
def: The question between if and the colon. Python answers it with yes or no, and that decides which lines run.
example:
  eggs = 2
  if eggs < 6:
      print('Buy eggs')   # Buy eggs
see: if-statement, comparison, bool

id: comparison
term: comparison
also: comparisons, ==, !=, >=, <=
section: beg.decisions
def: A question about two values. > above, < below, >= at least, <= at most, == equal, != different. Two equals signs ask, and one ties a name to a value.
example:
  print(3 >= 3)   # True
  print(3 == 4)   # False
see: condition, bool, assignment

id: if-statement
term: if statement
also: if, else, elif, if statements
section: beg.decisions
def: A fork in the program. On a yes, the lines below if run. elif asks another question when the ones before it got a no. else takes what is left.
example:
  if 9 < 6:
      print('Buy eggs')
  else:   # this one runs
      print('Enough')
see: condition, indentation, comparison

id: indentation
term: indentation
also: indent, indented, four spaces
section: beg.decisions
def: The spaces at the start of a line. They say which lines belong together, below an if for example. The custom is four. Without them you get an IndentationError.
example:
  if 5 > 3:
      print('inside')
  print('outside')
see: if-statement, line-end

id: error-message
term: error message
also: error, errors, traceback, error messages
section: beg.errors
def: What Python prints when it has to stop. It names a line and says what the problem is. Read the last line of it first, then look at the line it names. A long one is called a traceback.
example:
  milk = 'fresh'
  # without the last ' Python stops
  # and names the line above
see: syntax-error, exception

id: syntax-error
term: SyntaxError
also: syntax error, syntax
section: beg.errors
def: A slip in the writing, such as a missing bracket or quote mark. Python finds it while it reads your text, so nothing runs.
example:
  tea = 'green'
  print('Tea'
error: SyntaxError: '(' was never closed
see: error-message, exception, interpreter

id: exception
term: exception
also: exceptions, NameError, TypeError
section: beg.errors
def: An error while the program runs. The writing is fine, but one line cannot do its job. What was printed before stays on the screen.
example:
  tea = 'green'
  print(Tea)
error: NameError: name 'Tea' is not defined
see: error-message, syntax-error
