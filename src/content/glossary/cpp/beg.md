id: program
term: program
also: programs, run program, code
section: beg.program
def: A list of instructions that the computer does one at a time, from top to bottom. What you type is its source code. To run it means to let the computer carry the list out.
example:
  std::cout << "Mix\n";
  std::cout << "Bake\n";
see: compiler, main-function, statement

id: compiler
term: compiler
also: compile, compiling, g++
section: beg.program
def: The program that reads your text, checks it, and builds a program the computer can run. It checks all of it first, so one mistake that it finds means that nothing runs. You start it with a line called the build command.
example:
  std::cout << "Checked, then run\n";
see: compile-error, warning, program

id: statement
term: statement
also: statements
section: beg.printing
def: One complete instruction, usually ending in a semicolon. Statements run in the order in which they stand.
example:
  std::cout << "Open\n";
  std::cout << "Fresh bread\n";
see: semicolon, program, expression

id: semicolon
term: semicolon
also: ;
section: beg.printing
def: The `;` that ends a statement, as a full stop ends a sentence. Forgetting it is a very common typo. An [[include|#include]] line takes none.
example:
  std::cout << "One, ";
  std::cout << "two\n";
see: statement, compile-error, include

id: cout
term: std::cout
also: cout, print, printing, standard output
section: beg.printing
def: The place your program prints to, usually the screen. You send it a value with `<<`. It needs [[include|#include <iostream>]] at the top of the program. Sending waiting text out at once is a flush.
example:
  std::cout << "Fresh bread\n";
  std::cout << 12;
see: insertion-operator, newline, include

id: insertion-operator
term: insertion operator (<<)
also: <<, insertion operator, arrows
section: beg.printing
def: The two arrows that send the value on their right to the screen on their left. Several in one line make an output chain, and the values appear in that order.
example:
  std::cout << "Rolls\n";
  std::cout << "Rolls: " << 30;
see: cout, string-literal

id: string-literal
term: string literal
also: text in quotes, quoted text, quotes
section: beg.printing
def: Text between quotes, taken as it stands, apart from signs such as `\n`. The quotes mark where it starts and stops, and are not printed. Single quotes hold one character, a [[char]].
example:
  std::cout << "Rye bread";
see: newline, char, literal

id: newline
term: newline (\n)
also: \n, line break, end of line
section: beg.printing
def: The sign `\n` inside quotes. What follows it appears on the next line. You type two signs, a backslash and an n, but it counts as one character.
example:
  std::cout << "Monday\n";
  std::cout << "Tuesday\n";
see: string-literal, cout

id: std-prefix
term: std::
also: standard library, std
section: beg.printing
def: The label in front of names that come from the standard library, the set of tools that belongs to C++. So `std::cout` means the cout from that set.
example:
  std::cout << "Hello\n";
see: cout, namespace, include

id: include
term: #include
also: include line, iostream
section: beg.first-program
def: A line at the top of a file that brings in tools from the standard library. `#include <iostream>` brings in std::cout. It takes no semicolon.
kind: item
example:
  #include <iostream>
see: header, cout, main-function

id: main-function
term: main
also: main function, int main
section: beg.first-program
def: The place where a program starts. Every program has one main, and its statements stand between its braces.
kind: item
example:
  int main() {
      std::cout << "Open\n";
  }
see: braces, program, function

id: braces
term: braces
also: brace, curly brackets, { }
section: beg.first-program
def: The signs `{` and `}`. They hold together the lines that belong to one thing, such as main. Each one that opens must also close.
kind: item
example:
  int main() {
      std::cout << "Set the table\n";
  }
see: main-function, if-else, block-scope

id: comment
term: comment
also: comments, //
section: beg.first-program
def: A note for people, which the compiler skips. It starts with two slashes and goes on to the end of the line.
example:
  // The sign on the door
  std::cout << "Come in!\n";
see: compiler, statement

id: variable
term: variable
also: variables, box
section: beg.variables
def: A labelled box in your program that holds one value. It has a type, a name and a value, and the value can change.
example:
  int loaves = 12;
see: declaration, type, assignment

id: type
term: type
also: types, data type
section: beg.variables
def: What kind of value fits in a box: a whole number, a decimal, a letter, some text. The compiler checks it before the program runs, and it never changes.
example:
  int eggs = 24;
  double flour_kg = 1.5;
see: int, double, bool

id: int
term: int
also: integer, whole number
section: beg.variables
def: The type for whole numbers, such as 0, 12 or -3. It has no room for anything behind the point. On common machines it reaches a little over two billion.
example:
  int loaves = 12;
  int below_zero = -3;
see: double, type, integer-division

id: name
term: name
also: identifier, variable name
section: beg.variables
def: The label you choose for a variable. Use letters, digits and `_`, with no digit at the start and no spaces. Capitals count, so buns and Buns are two names.
example:
  int jam_jars = 4;
  int Jam_jars = 9;
see: variable, keyword

id: declaration
term: declaration
also: declare, prototype @ intro.void, forward declaration
section: beg.variables
def: A line that tells the compiler a name exists and what type it has. `int loaves = 12;` declares loaves. A [[function]] can be declared first and written later. That first line is its prototype.
example:
  int loaves = 12;
see: initialisation, function

id: initialisation
term: initialisation
also: initialise, initialize, initialization, first value, uninitialized
section: beg.variables
def: Giving a variable its first value, on the line that makes it. Without one, an int made in main holds nothing you can rely on.
example:
  int rolls = 30;
see: declaration, assignment, undefined-behaviour

id: keyword
term: keyword
also: keywords, reserved word
section: beg.variables
def: A word that C++ keeps for itself, such as int or if. It cannot be the name of a variable.
example:
  int trays = 4;   // int is the keyword
see: name, type, if-else

id: task-words
term: task words
also: task word, words in tasks
section: beg.variables
def: The words that tasks use again and again. Declare: make the variable. Named: use this name, letter for letter. Initialize: give it its first value. Given: it is there already, so do not make it again.
example:
  // Declare an int named spoons
  // and initialize it to 8.
  int spoons = 8;
see: declaration, initialisation, name

id: double
term: double
also: decimal number, floating point
section: beg.types
def: The type for numbers with a decimal point, such as 1.5. Write a point, never a comma. It usually keeps about 15 digits, so some results are a tiny bit off.
example:
  double flour_kg = 1.5;
  double oven_hours = 0.8;
see: int, float, literal

id: bool
term: bool
also: boolean, true, false
section: beg.types
def: The type with two values, true and false. It holds the answer to a yes or no question, and a [[comparison]] gives you one.
example:
  bool oven_on = true;
  bool hot = 230 > 200;   // true
see: comparison, condition, if-else

id: char
term: char
also: single character
section: beg.types
def: The type for one simple character, such as B, 7 or !. It stands between single quotes. Double quotes make a text, even around one letter.
example:
  char shelf = 'B';
  char mark = '!';
see: string-literal, type, std-string

id: literal
term: literal
also: literal value
section: beg.types
def: A value written straight into the code, such as 12, 1.5, true or 'B'. Its spelling decides its type: 12 is an int, and 12.0 is a double. With the literal suffix f, 1.5f is a [[float]]. `1e-3` is scientific notation for 0.001.
example:
  int buns = 12;
  double kilos = 12.0;
see: string-literal, type, char

id: assignment
term: assignment
also: assign, assignment operator, =
section: beg.changing
def: Putting a new value in a variable that exists. The right side is worked out first, then it replaces the old value. The compound assignment `n += 2` is short for `n = n + 2`.
example:
  int loaves = 12;
  loaves = loaves - 4;
  loaves += 2;
see: increment, initialisation, comparison

id: increment
term: increment
also: ++, decrement, --
section: beg.changing
def: Adding one to a variable, written `++n`. Its partner `--n` takes one away.
example:
  int guests = 7;
  ++guests;
  std::cout << guests;
see: assignment, variable

id: expression
term: expression
also: expressions, arithmetic
section: beg.math
def: A piece of code that C++ works out to one value, such as `2 * 3 + 1`. It may use names, values and the arithmetic operators `+ - * /`.
example:
  int bun = 2;
  int cost = 3 * bun + 9;   // 15
see: precedence, integer-division, literal

id: precedence
term: precedence
also: operator precedence, order of operations, round brackets
section: beg.math
def: The ranking that says which sign goes first. `*` and `/` go before `+` and `-`, and parentheses go before all of them. `10 - 4 - 3` goes from left to right.
example:
  int plain = 2 + 3 * 4;     // 14
  int forced = (2 + 3) * 4;   // 20
see: expression, comparison

id: condition
term: condition
also: conditions
section: beg.decisions
def: The question in the parentheses after if. Its answer is true or false. A plain number works too: 0 counts as false, and any other number as true.
example:
  int degrees = 230;
  if (degrees > 200) {
      std::cout << "hot\n";
  }
see: if-else, comparison, bool

id: comparison
term: comparison
also: comparisons, ==, !=, <, >, <=, >=
section: beg.decisions
def: A question about two values, with true or false as its answer. The six signs are `<`, `>`, `<=`, `>=`, `==` (the same) and `!=` (different). The boundary is the value right on the edge.
example:
  int eggs = 5;
  bool same = eggs == 5;   // true
  bool more = eggs > 5;   // false
see: condition, bool, logical-operators

id: if-else
term: if / else
also: if statement, else branch
section: beg.decisions
def: The way to run some lines only when a condition is true, and others when it is false. You can leave out the else part. An else if asks one more question.
example:
  int buns = 0;
  if (buns > 0) { std::cout << "Open"; }
  else { std::cout << "Sold out"; }
see: condition, comparison, conditional-operator

id: compile-error
term: compile error
also: compiler error, error message, syntax error
section: beg.errors
def: A message that a rule of C++ is broken, so no program is built. It names the file and the line. Start with the first one, since the others may be its echo.
example:
  // Leave out the ; here and the
  // compiler may name the next line.
  int rolls = 20;
see: compiler, warning, semicolon

id: warning
term: warning
also: warnings, compiler warning
section: beg.errors
def: A message about code that is allowed but looks wrong. The program is built all the same. Read it anyway, because it is usually right.
example:
  int guests = 7;
  // One = here can give a warning.
  if (guests == 3) { ++guests; }
see: compile-error, undefined-behaviour, comparison

id: undefined-behaviour
term: undefined behaviour
also: UB, undefined behavior
section: beg.errors
def: Code that breaks a rule the compiler need not check. C++ then promises nothing: it may crash, print rubbish or seem to work. Reading a variable that never got a value is one case.
kind: danger
example:
  int rolls;               // no value yet
  int twice = rolls * 2;   // undefined behaviour
see: initialisation, index, nullptr

id: run-time
term: run time
also: while running
section: beg.errors
def: The time while the program is doing its work, after the compiler has finished. Some mistakes show up only then, such as a wrong price from a `+` that should be a `*`.
example:
  int bun = 2;
  int cake = 9;
  int three_buns = 3 + bun;   // 5
see: compiler, undefined-behaviour, compile-error
