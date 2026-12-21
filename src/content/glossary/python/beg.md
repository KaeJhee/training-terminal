id: program
term: program
also: programs, code, run a program
section: py_beg_r1
def: A list of instructions for the computer. To run a program is to let the computer do them, one line at a time.
example:
  print('Kettle on')
  print('Kettle off')
see: run-order, error-message, print

id: run-order
term: run order
also: order of lines, top to bottom
section: py_beg_r1
def: Lines run from top to bottom, one at a time. A line knows only what the lines above it did.
example:
  soup = 1
  print(soup)   # 1
  soup = 2
see: program, assignment

id: print
term: print
also: print(), show
section: py_beg_r1
def: The instruction that shows something on the screen. What you want to show goes between its brackets. After each print, the next one starts on a new line.
example:
  print('Bread')
  print('Butter')
see: string-literal, variable-use

id: string-literal
term: text in quotes
also: text, quotes, quote marks, quotation marks, string
section: py_beg_r1
def: Words or signs between quote marks, single or double. Python shows them as they are, without the marks. Programmers call a piece of text a string.
example:
  print('Two eggs')   # Two eggs
  print("Two eggs")   # Two eggs
see: text-vs-number, print

id: line-end
term: end of a line
also: new line, semicolon, one instruction per line
section: py_beg_r1
def: The end of the line is the end of the instruction. Python needs no semicolon or full stop there, and the next instruction goes on the next line.
example:
  cups = 4
  plates = 6
see: program, error-message

id: error-message
term: error message
also: error, errors, SyntaxError, traceback
section: py_beg_r1
def: What Python prints when it has to stop. It names a line and says what the problem is. Read the last line of it first, then look at the line it names.
example:
  milk = 'fresh'
  # without the last ' Python stops
  # and names the line above
see: string-literal, line-end

id: variable
term: variable
also: variables, box
section: py_beg_r2
def: A labelled box that holds one value. The label is its name. You make one when you first put a value in it.
example:
  loaves = 12
see: name, initialisation, variable-use

id: initialisation
term: first value
also: =, equals sign, initialise, initialize
section: py_beg_r2
def: The first value you put in a box, with the = sign. The value on the right goes into the box on the left, and that makes the box.
example:
  spoons = 8
see: assignment, variable

id: name
term: name
also: names, variable name, underscore
section: py_beg_r2
def: The label on a box. It has letters, digits and underscores, with no space and no digit at the start. Capitals count: Jam and jam are two boxes.
example:
  jam_jars = 3
  Jam_Jars = 5
  print(jam_jars)   # 3
see: variable, variable-use

id: number
term: whole number
also: number, numbers, digit, digits, int, integer
section: py_beg_r2
def: A number with nothing after a decimal point, such as 0, 7 or 250. You write it with digits and no quote marks. Its Python name is int.
example:
  eggs = 24
see: text-vs-number, arithmetic-operator

id: variable-use
term: using a variable
also: value of a variable, read a variable
section: py_beg_r3
def: A name without quote marks means the value in the box. With quote marks it is only text, and Python shows the name itself.
example:
  forks = 9
  print(forks)     # 9
  print('forks')   # forks
see: variable, string-literal

id: assignment
term: assignment
also: new value, replace a value, reassign
section: py_beg_r3
def: To put a value in a box with =. If the box had a value already, the new one replaces it and the old one is gone.
example:
  guests = 4
  guests = 10
  print(guests)   # 10
see: initialisation, arithmetic-operator

id: arithmetic-operator
term: plus, minus, times
also: +, -, *, adding, sum, arithmetic
section: py_beg_r3
def: The signs + for add, - for take away and * for multiply. Python works out the right side first, then fills the box with the answer.
example:
  tables = 6
  tables = tables * 4
  print(tables)   # 24
see: assignment, number

id: text-vs-number
term: text or number
also: number in quotes, type, TypeError
section: py_beg_r3
def: 9 is a number and '9' is text. They look the same on the screen, but Python can add 1 to the number and not to the text.
example:
  age = 9
  age = age + 1
  print(age)   # 10
see: number, string-literal

id: comment
term: comment
also: comments, #, hash sign, note
section: py_beg_r3
def: A note for people. It starts with # and Python skips the rest of that line. Use one to say why a line is there.
example:
  # one for each guest
  napkins = 10
see: line-end

id: task-words
term: task words
also: define, set, assign, store, named
section: py_beg_r4
def: Words that come back in every task. Define, set, assign and store all lead to name = value. Print means: show it on the screen.
example:
  # Set lamp_count to 2.
  lamp_count = 2
see: initialisation, print, name
