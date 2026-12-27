id: program
term: program
also: programs, code, source code, run a program, instruction
section: beg.program
def: Instructions for the computer, one below the other. The text you type is its source code. To run a program is to let the computer carry them out.
example:
  console.log('Tray is up')
  console.log('Lights are off')
see: run-order, js-engine, console-log

id: run-order
term: run order
also: order of lines, top to bottom
section: beg.program
def: Lines run from top to bottom, one at a time. A line knows only what the lines above it did.
example:
  let guests = 1
  console.log(guests)   // 1
  guests = 2
see: program, assignment

id: js-engine
term: JavaScript engine
also: engine, browser
section: beg.program
def: The part of a browser that reads JavaScript and does what it says. It reads the whole text first. Then it runs the lines from the top.
example:
  console.log('Read, then run')
see: program, run-order, syntax-error

id: console-log
term: console.log
also: console, log, print, printing, show
section: beg.printing
def: The instruction that shows something on the screen. log belongs to console, and the dot joins them. What you want to show goes between the brackets. After each one, the next text starts on a new line.
example:
  console.log('Sea view')
  console.log('Low ceiling')
see: string-literal, variable-use

id: string-literal
term: text in quotes
also: text, quotes, quote marks, quotation marks, string
section: beg.printing
def: Letters and signs between two quote marks of the same kind. Programmers call a piece of text a string. A backslash in front of a quote mark makes that mark a part of the text. This is called an escape.
example:
  console.log('Two keys')   // Two keys
  console.log("Two keys")   // Two keys
  console.log('Igor\'s')    // Igor's
see: text-vs-number, console-log

id: line-end
term: end of a line
also: semicolon, new line, one instruction per line
section: beg.printing
def: Each instruction gets a line of its own. The semicolon marks the end of an instruction. You may leave it out when the next one starts on a new line, with a few exceptions.
example:
  const cups = 4
  const plates = 6;
see: program

id: comment
term: comment
also: comments, //, note
section: beg.printing
def: A note for people. It starts with // and JavaScript skips the rest of that line. Use one to say why a line is there.
example:
  // one for each guest
  const napkins = 10
see: line-end

id: variable
term: variable
also: variables, box
section: beg.variables
def: A labelled box that holds one value. The label is its name. The words const and let make one. In old code you will also see [[var-keyword|var]].
example:
  const rooms = 12
see: const, let, name

id: const
term: const
also: constant, no second value
section: beg.variables
def: The word that makes a box that takes no second value. If a later line puts something else in that box, the program stops there. Use const when nothing else will go in.
example:
  const lifts = 1
see: let, variable, initialisation

id: name
term: name
also: names, variable name, underscore
section: beg.variables
def: The label on a box. Use letters, digits and underscores, with no space and no digit at the start. Capitals count: Key and key are two boxes.
example:
  const sea_view = 3
  const Sea_View = 5
  console.log(sea_view)   // 3
see: variable, variable-use, keyword

id: keyword
term: keyword
also: keywords, reserved word
section: beg.variables
def: A word that has a job in the language itself, such as const. You cannot use it as the name of a box.
example:
  const stairs = 40
see: name, const, let

id: number
term: number
also: numbers, whole number, digit, digits
section: beg.variables
def: A value to count and calculate with, such as 0, 7 or 250. You write it with digits and no quote marks. It may also have a [[decimal|decimal point]].
example:
  const lamps = 30
see: text-vs-number, arithmetic-operator, decimal

id: initialisation
term: first value
also: =, equals sign, initialise, initialize
section: beg.variables
def: The first value you put in a box, with the = sign. Giving it is called initialisation. The value on the right goes into the box on the left.
example:
  const spoons = 8
see: assignment, variable

id: variable-use
term: using a variable
also: value of a variable, read a variable
section: beg.variables
def: A name without quote marks means the value in the box. With quote marks it is only text, and JavaScript shows the name itself.
example:
  const taps = 9
  console.log(taps)     // 9
  console.log('taps')   // taps
see: variable, string-literal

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

id: let
term: let
also: value that changes
section: beg.changing
def: The word that makes a box whose value may change later. You write it once, when the box is made. After that you use only the name.
example:
  let towels = 20
  towels = 15
  console.log(towels)   // 15
see: const, assignment

id: assignment
term: assignment
also: new value, replace a value, reassign, assign, compound assignment, +=, ++
section: beg.changing
def: To put a value in a box with =. In a let box, a new value replaces the old one. Compound assignment is the short form: += 3 adds 3 to what is there, -= takes away, and ++ adds one.
example:
  let guests = 4
  guests = 10
  guests += 3
  console.log(guests)   // 13
see: let, initialisation, arithmetic-operator

id: type
term: type
also: types, kind of value
section: beg.types
def: The kind of a value, such as number, string or boolean. It decides what you can do with the value. The type belongs to the value, not to the box.
example:
  console.log(typeof 7)     // number
  console.log(typeof '7')   // string
see: typeof, text-vs-number, boolean

id: boolean
term: boolean
also: booleans, true, false, true or false, yes or no
section: beg.types
def: A value that is either true or false. You write it in small letters and without quote marks.
example:
  const sunny = true
  console.log(typeof sunny)   // boolean
see: type, condition, comparison

id: text-vs-number
term: text or number
also: number in quotes, joining text
section: beg.types
def: 9 is a number and '9' is text. With two numbers, + adds. When one side is text, + joins the two sides and makes a longer text.
example:
  console.log(9 + 2)     // 11
  console.log('9' + 2)   // 92
see: number, string-literal, type

id: decimal
term: decimal point
also: decimal, decimals, decimal number
section: beg.types
def: The point in a number such as 3.5. Write a point and no comma. In JavaScript, 3 and 3.5 have the same type: number.
example:
  const metres = 3.5
  console.log(typeof metres)   // number
see: number, type

id: typeof
term: typeof
also: ask for the type
section: beg.types
def: The word that tells you the type of a value. You get the answer as a text, such as 'number' or 'string'. For [[null-value|null]] the answer is 'object', an old oddity.
example:
  console.log(typeof 'key')   // string
  console.log(typeof true)    // boolean
see: type, text-vs-number, boolean

id: literal
term: literal
also: literals
section: beg.types
def: A value that stands in the code itself, such as 19, '7' or true. A name is no literal, because it leads to a box.
example:
  const years = 19
  console.log(19)      // 19
  console.log(years)   // 19
see: type, variable-use

id: arithmetic-operator
term: plus, minus, times, divide
also: +, -, *, /, adding, sum, arithmetic, division, divide
section: beg.math
def: The signs + for add, - for take away, * for multiply and / for division. A division keeps what comes after the point.
example:
  const tables = 6 * 4
  console.log(tables)   // 24
  console.log(7 / 2)    // 3.5
see: precedence, remainder, number

id: expression
term: expression
also: expressions
section: beg.math
def: A piece of code that JavaScript works out until one value is left. It can stand wherever a value can stand.
example:
  console.log(3 * 2 + 5)   // 11
see: arithmetic-operator, precedence

id: precedence
term: precedence
also: order of operators, who goes first
section: beg.math
def: The ranking of the signs in a sum. *, / and % go before + and -. What stands in round brackets goes before what is outside them.
example:
  console.log(1 + 2 * 5)     // 11
  console.log((1 + 2) * 5)   // 15
see: arithmetic-operator, expression

id: remainder
term: remainder (%)
also: %, remainder, modulo, left over
section: beg.math
def: What is left over after a division in whole steps. The sign for it is %. It has nothing to do with per cent.
example:
  console.log(11 % 4)   // 3
  console.log(12 % 4)   // 0
see: arithmetic-operator, precedence

id: condition
term: condition
also: conditions, boundary, edge
section: beg.decisions
def: The question in the round brackets behind if. Its answer decides which lines run. The boundary is the value right on the edge, such as 10 in beds > 10. Try that one too.
example:
  const beds = 10
  console.log(beds > 10)    // false
  console.log(beds >= 10)   // true
see: if-statement, comparison, boolean

id: comparison
term: comparison
also: <, >, <=, >=, comparing, at least, at most
section: beg.decisions
def: A sign between two values that asks a question. The answer is true or false. >= means at least, and <= means at most.
example:
  console.log(3 < 5)    // true
  console.log(5 <= 5)   // true
see: equality, condition, boolean

id: equality
term: equal or not (===, !==)
also: ===, !==, equality, ==, loose equality
section: beg.decisions
def: === asks whether two values are the same, type included. !== asks whether they differ. Loose equality, ==, may change the type of a value before it compares. Use the one with three signs.
example:
  console.log(3 === 3)     // true
  console.log('3' === 3)   // false
  console.log('3' == 3)    // true
see: comparison, text-vs-number

id: if-statement
term: if and else
also: if statement, else branch, else if, if else
section: beg.decisions
def: The first pair of curly brackets runs when the condition is true. The pair behind else runs when it is false. You may leave else out. With else if you ask a further question.
example:
  const beds = 0
  if (beds > 0) {
    console.log('Come in')
  } else { console.log('Sorry') }
see: condition, comparison, boolean

id: error-message
term: error message
also: error messages
section: beg.errors
def: What JavaScript says when it cannot go on. In front stands the kind, such as SyntaxError. Behind it stands what went wrong. The exact words differ from browser to browser.
error: TypeError
example:
  const key = 7
  key = 8
see: syntax-error, reference-error, type-error

id: syntax-error
term: SyntaxError
also: syntax error, syntax
section: beg.errors
def: The text is not JavaScript, for example because a quote mark or a bracket is missing. JavaScript finds this before the first line runs, so nothing is printed.
error: SyntaxError
example:
  console.log('Mind the step)
see: error-message, js-engine, string-literal

id: reference-error
term: ReferenceError
also: reference error, not defined
section: beg.errors
def: The program uses a name that no box has, or a box whose line has not run yet. Often it is a typo. The program stops when it gets to that line.
error: ReferenceError
example:
  const kettle = 1
  console.log(ketle)
see: error-message, name, run-time

id: type-error
term: TypeError
also: type error
section: beg.errors
def: The value is there, but it does not allow what you ask. A second value for a const box is one example. The program stops at that line.
error: TypeError
example:
  const rooms = 12
  rooms = 13
see: error-message, const, run-time

id: run-time
term: run time
also: runtime, while it runs
section: beg.errors
def: The time while your program is doing its work. An error at run time stops the program half-way. What the lines above have printed stays on the screen.
example:
  console.log('At work')
see: error-message, syntax-error, program
