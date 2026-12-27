id: program
term: program
also: programs, code, run a program
section: beg.program
def: A list of instructions for the computer. To run a program is to let the computer do them, one line at a time.
example:
  println!("Kettle on");
  println!("Kettle off");
see: run-order, compiler, println

id: run-order
term: run order
also: order of lines, top to bottom
section: beg.program
def: Lines run from top to bottom, one at a time. A line knows only what the lines above it did.
example:
  let mut soup = 1;
  println!("{}", soup);   // 1
  soup = 2;
  println!("{}", soup);   // 2
see: program, assignment

id: println
term: println!
also: println, print, printing, show, exclamation mark
section: beg.printing
def: The instruction that shows something on the screen and then moves down to a new line. The ! belongs to the word. What you want to show goes between the brackets.
example:
  println!("Bread");    // Bread
  println!("Butter");   // Butter
see: string-literal, placeholder

id: string-literal
term: text in quotes
also: text, quotes, quote marks, quotation marks, string
section: beg.printing
def: Words or signs between double quote marks. Rust shows them without the marks. Programmers call a piece of text a string.
example:
  println!("Two eggs");   // Two eggs
see: println, placeholder

id: semicolon
term: semicolon
also: ;, end mark, end of an instruction
section: beg.printing
def: The mark that ends an instruction, a dot above a comma. If one is missing between two lines, the compiler stops and points close to the spot.
example:
  let cups = 4;
  let plates = 6;
see: compiler, program

id: compiler
term: compiler
also: compile, error, errors, error message, rustc
section: beg.program
def: The tool that reads the whole program before it runs. If it cannot read a line, nothing runs. It names the line and often says what to type.
example:
  println("Tea");
  // no ! after println, so the
  // compiler stops at this line
error: cannot find function `println`
see: semicolon, program

id: binding
term: variable
also: variables, labelled box, bind, =, equals sign, value
section: beg.variables
def: A labelled box that holds one value. The label is its name. Rust people say that the line binds the name to the value.
example:
  let loaves = 12;
  println!("{}", loaves);   // 12
see: let, name, immutable

id: let
term: let
also: new variable, make a variable
section: beg.variables
def: The word that makes a new box. After it come the name, the = sign and the value that goes in.
example:
  let spoons = 8;
see: binding, mut

id: name
term: name
also: names, variable name, underscore
section: beg.variables
def: The label on a box. It has letters, digits and underscores, with no space and no digit at the start. Capitals count: jam and Jam are two boxes.
example:
  let jam_jars = 3;
  println!("{}", jam_jars);   // 3
see: binding, let

id: immutable
term: immutable
also: closed box, cannot assign twice
section: beg.changing
def: Closed once it is filled. A box made without mut keeps its first value. If a later line puts a new value in, the compiler stops you.
example:
  let oven = 180;
  oven = 200;   // the compiler stops
error: E0384 cannot assign twice
see: mut, let

id: mut
term: mut
also: mutable, let mut
section: beg.changing
def: The word after let that keeps a box open, so that later lines can put a new value in. It is short for mutable, which means: it can change.
example:
  let mut oven = 180;
  oven = 200;
  println!("{}", oven);   // 200
see: immutable, assignment

id: assignment
term: assignment
also: new value, replace a value, reassign
section: beg.changing
def: To put a new value in a box that exists already. The old value is gone. The box has to be made with let mut.
example:
  let mut guests = 4;
  guests = 10;
  println!("{}", guests);   // 10
see: mut, arithmetic-operator

id: arithmetic-operator
term: plus, minus, times
also: +, -, *, adding, sum, arithmetic
section: beg.math
def: The signs + for add, - for take away and * for multiply. Rust works out the right side first, then fills the box with the answer.
example:
  let mut tables = 6;
  tables = tables * 4;
  println!("{}", tables);   // 24
see: assignment, i32

id: placeholder
term: placeholder
also: {}, hole in the text
section: beg.variables
def: The hole {} in a text. After the text comes a comma and the name of a box, and the value in that box drops into the hole.
example:
  let forks = 9;
  println!("{} forks", forks);
  // 9 forks
see: println, binding

id: comment
term: comment
also: comments, //, note
section: beg.first-program
def: A note for people. It starts with // and the computer skips the rest of that line. Use one to say why a line is there.
example:
  // one for each guest
  let napkins = 10;
see: program

id: task-words
term: task words
also: named, of type
section: beg.variables
def: Words that come back in every task. Bind means: make a new box with let. Named gives its name, and [[mut|mutable]] means that it needs [[mut]].
example:
  // Bind a variable named salt to 2.
  let salt = 2;
see: let, mut, name

id: i32
term: i32
also: whole number, number, integer, int
section: beg.types
def: The usual type for whole numbers, such as 0, 7, 250 or -3. The i is short for integer, and the 32 says how much room the number gets.
example:
  let eggs: i32 = 24;
see: annotation, arithmetic-operator

id: annotation
term: writing the type
also: type annotation, colon
section: beg.types
def: The type is the kind of thing a box holds. Rust often works it out by itself. You can also write it down, after the name and a colon.
example:
  let pots: i32 = 3;
  println!("{}", pots);   // 3
see: i32, let
