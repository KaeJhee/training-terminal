id: std-prefix
term: std::
also: standard library
section: beg.printing
def: The label in front of names that come from the standard library.
example:
  std::cout << "Hello\n";
see: type

id: variable
term: variable
also: variables, box
section: beg.variables
def: A labelled box in your program that holds one value. It has a type, a name and a value, and the value can change.
example:
  int loaves = 12;
see: declaration, type, assignment

id: declaration
term: declaration
also: declare, prototype @ intro.void, forward declaration
section: beg.variables
def: A line that tells the compiler a name exists and what type it has. `int loaves = 12;` declares loaves. A [[function]] can be declared first and written later.
example:
  int loaves = 12;
see: initialisation, function

id: type
term: type
also: types, data type
section: beg.variables
def: What kind of value fits in a box: a whole number, a decimal, a letter, some text. The compiler checks it before the program runs, and it never changes.
example:
  int eggs = 24;
  double flour_kg = 1.5;
see: int, double, bool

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
