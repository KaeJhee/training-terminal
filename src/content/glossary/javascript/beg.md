id: program
term: program
also: programs, code, run a program, instruction
section: beg.program
def: A list of instructions for the computer. To run a program is to let the computer do them, one line at a time.
example:
  console.log('Kettle on')
  console.log('Kettle off')
see: run-order, line-end, console-log

id: run-order
term: run order
also: order of lines, top to bottom
section: beg.program
def: Lines run from top to bottom, one at a time. A line knows only what the lines above it did.
example:
  let soup = 1
  console.log(soup)   // 1
  soup = 2
see: program, assignment

id: console-log
term: console.log
also: console, log, print, printing, show
section: beg.printing
def: The instruction that shows something on the screen. log belongs to console, and the dot joins them. What you want to show goes between the brackets. After each one, the next text starts on a new line.
example:
  console.log('Bread')
  console.log('Butter')
see: string-literal, variable-use

id: string-literal
term: text in quotes
also: text, quotes, quote marks, quotation marks, string
section: beg.printing
def: Words or signs between quote marks, single or double. JavaScript shows them as they are, without the marks. Programmers call a piece of text a string.
example:
  console.log('Two eggs')   // Two eggs
  console.log("Two eggs")   // Two eggs
see: text-vs-number, console-log

id: line-end
term: end of a line
also: semicolon, new line, one instruction per line
section: beg.printing
def: Each instruction gets a line of its own. The semicolon marks the end of an instruction. You may leave it out when the next one starts on a new line.
example:
  const cups = 4
  const plates = 6;
see: program

id: variable
term: variable
also: variables, box
section: beg.variables
def: A labelled box that holds one value. The label is its name. The words const and let make one. In old code you will also see var.
example:
  const loaves = 12
see: const, let, name

id: const
term: const
also: constant, value that stays
section: beg.variables
def: The word that makes a box whose value stays the same. If a later line puts something else in that box, the program stops there. Use const when the value will not change.
example:
  const oven_doors = 2
see: let, variable, initialisation

id: let
term: let
also: value that changes
section: beg.changing
def: The word that makes a box whose value may change later. You write it once, when the box is made. After that you use only the name.
example:
  let rolls = 20
  rolls = 15
  console.log(rolls)   // 15
see: const, assignment

id: initialisation
term: first value
also: =, equals sign, initialise, initialize
section: beg.variables
def: The first value you put in a box, with the = sign. The value on the right goes into the box on the left.
example:
  const spoons = 8
see: assignment, variable

id: name
term: name
also: names, variable name, underscore
section: beg.variables
def: The label on a box. Use letters, digits and underscores, with no space and no digit at the start. Capitals count: Jam and jam are two boxes.
example:
  const jam_jars = 3
  const Jam_Jars = 5
  console.log(jam_jars)   // 3
see: variable, variable-use

id: number
term: whole number
also: number, numbers, digit, digits
section: beg.variables
def: A number with nothing after a [[decimal]] point, such as 0, 7 or 250. You write it with digits and no quote marks.
example:
  const eggs = 24
see: text-vs-number, arithmetic-operator

id: variable-use
term: using a variable
also: value of a variable, read a variable
section: beg.variables
def: A name without quote marks means the value in the box. With quote marks it is only text, and JavaScript shows the name itself.
example:
  const forks = 9
  console.log(forks)     // 9
  console.log('forks')   // forks
see: variable, string-literal

id: assignment
term: assignment
also: new value, replace a value, reassign, assign
section: beg.changing
def: To put a value in a box with =. In a let box, a new value replaces the one that was there, and the old one is gone.
example:
  let guests = 4
  guests = 10
  console.log(guests)   // 10
see: let, initialisation, arithmetic-operator

id: arithmetic-operator
term: plus, minus, times
also: +, -, *, adding, sum, arithmetic
section: beg.math
def: The signs + for add, - for take away and * for multiply. JavaScript works out the right side first, then fills the box with the answer.
example:
  let tables = 6
  tables = tables * 4
  console.log(tables)   // 24
see: assignment, number

id: text-vs-number
term: text or number
also: number in quotes, joining text
section: beg.types
def: 9 is a number and '9' is text. With two numbers, + adds. When one side is text, + joins the two sides and makes a longer text.
example:
  console.log(9 + 2)     // 11
  console.log('9' + 2)   // 92
see: number, string-literal

id: comment
term: comment
also: comments, //, note
section: beg.printing
def: A note for people. It starts with // and JavaScript skips the rest of that line. Use one to say why a line is there.
example:
  // one for each guest
  const napkins = 10
see: line-end

id: task-words
term: task words
also: define, set, is provided, provided
section: beg.variables
def: Words that come back in every task. Define means: make a new box, with const or let. Set means: put a value in it. Print means: show it with console.log. Is provided means: the box is there already.
example:
  // Define a variable lamp_count
  // and set it to 2.
  const lamp_count = 2
see: const, initialisation, console-log
