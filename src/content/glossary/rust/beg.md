id: program
term: program
also: programs, code, source code, run program, run a program
section: beg.program
def: A list of instructions for the computer. The text you type is its source code. To run a program is to let the computer do them, one line at a time.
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
also: println, print, print macro, print!, printing, show, exclamation mark
section: beg.printing
def: The instruction that shows something on the screen and then goes down to a new line. The ! belongs to the word. What you want to show goes between the brackets. Its sister print! stays on the same line.
example:
  println!("Bread");    // Bread
  println!("Butter");   // Butter
see: string-literal, placeholder

id: string-literal
term: text in quotes
also: text, quotes, quote marks, quotation marks, string, escape @ intro.text, backslash @ intro.text
section: beg.printing
def: Words or signs between double quote marks. Rust shows them without the marks. Programmers call a piece of text a string. A backslash begins an escape, such as \n for a new line or \" for a quote mark.
example:
  println!("Two eggs");   // Two eggs
see: println, placeholder, owned-string

id: semicolon
term: semicolon
also: ;, statement, statements, end mark, end of an instruction
section: beg.printing
def: The mark that ends an instruction, a dot above a comma. Such an instruction is called a statement. If one is missing between two lines, the compiler stops and points close to the spot.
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
also: new value, replace a value, reassign, compound assignment
section: beg.changing
def: To put a new value in a box that exists already. The old value is gone. The box has to be made with let mut. The short form guests += 6 adds 6 to what is there.
example:
  let mut guests = 4;
  guests = 10;
  println!("{}", guests);   // 10
see: mut, arithmetic-operator

id: arithmetic-operator
term: plus, minus, times
also: +, -, *, adding, sum, arithmetic
section: beg.math
def: The signs + for add, - for take away, * for multiply and / for divide. Rust works out the right side first, then fills the box with the answer.
example:
  let mut tables = 6;
  tables = tables * 4;
  println!("{}", tables);   // 24
see: assignment, i32

id: placeholder
term: placeholder
also: {}, hole in the text, inline argument @ intro.text
section: beg.variables
def: The hole {} in a text. After the text comes a comma and the name of a box, and the value in that box drops into the hole. The name may also stand in the hole itself: {forks}.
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
also: named, of type, task given, given
section: beg.variables
def: Words that come back in every task. Bind means: make a new box with let. Named gives its name, and [[mut|mutable]] means that it needs [[mut]]. What is given is there already, so you do not type it.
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
also: type annotation, type inference, colon
section: beg.types
def: The type is the kind of thing a box holds. Rust often works it out by itself, which is called type inference. You can also write it down, after the name and a colon.
example:
  let pots: i32 = 3;
  println!("{}", pots);   // 3
see: i32, let

id: main-function
term: main
also: main function, fn main, start of the program
section: beg.first-program
def: The place where the computer starts. The instructions of a small program stand between the braces of main.
kind: item
example:
  fn main() {
      println!("Kettle on");
  }
see: braces, program, run-order

id: braces
term: braces
also: brace, curly brackets, curly braces
section: beg.first-program
def: The signs { and }, which hold lines together. Each { needs a } further down. Lines between them are moved to the right, so that people see what belongs together.
example:
  if 2 < 3 {
      println!("Tea");   // Tea
  }
see: main-function, if-else

id: keyword
term: keyword
also: keywords, reserved word
section: beg.variables
def: A word that belongs to Rust, such as let or if. You cannot use it as the name of a box.
example:
  let if = 3;   // no such name
error: expected identifier, found keyword
see: let, name

id: type
term: type
also: types, kind of value
section: beg.types
def: The kind of value that a box holds, such as a whole number or a yes or no. The type decides what fits in the box and what you can do with it.
example:
  let eggs: i32 = 6;
  let milk: f64 = 0.5;
  let fresh: bool = true;
see: i32, f64, bool

id: f64
term: f64
also: number with a point, floating-point number, decimal
section: beg.types
def: The usual type for numbers with a point, such as 2.5 or 0.1. It keeps about 15 digits. A hole {} leaves out a .0 at the end.
example:
  let flour = 2.5;
  println!("{}", flour);   // 2.5
see: i32, annotation, type

id: bool
term: bool
also: true, false, yes or no, comparison result @ intro.branches
section: beg.types
def: The type with two values, true and false. The answer to a question such as eggs > 3 is a bool, and a box can keep it.
example:
  let eggs = 4;
  let enough = eggs > 3;
  println!("{}", enough);   // true
see: type, comparison, condition

id: expression
term: expression
also: expressions
section: beg.math
def: A piece of code that has a value. 7 is one, cups is one, and cups * 2 + 1 is one too. It fits where a value fits.
example:
  let cups = 3;
  println!("{}", cups * 2 + 1);
  // 7
see: arithmetic-operator, precedence

id: precedence
term: precedence
also: order of operations, rank of signs
section: beg.math
def: The rank of the signs in a sum. Times goes before plus and minus. Signs of the same rank go from left to right. What stands in round brackets goes first.
example:
  println!("{}", 2 + 3 * 4);
  // 14
  println!("{}", (2 + 3) * 4);
  // 20
see: arithmetic-operator, expression

id: condition
term: condition
also: conditions, yes-or-no question
section: beg.decisions
def: A question with the answer true or false. An if asks it, and then takes one road or the other.
example:
  let cakes = 0;
  if cakes < 1 {
      println!("Bake!");   // Bake!
  }
see: comparison, if-else, bool

id: comparison
term: comparison
also: compare, equality, ==, !=, <, >, <=, >=
section: beg.decisions
def: A question about two values. < asks for less, > for more, <= for at most and >= for at least. == asks if they are equal, and != if they are different.
example:
  let plums = 5;
  println!("{}", plums >= 5);
  // true
see: condition, bool, assignment

id: if-else
term: if / else
also: if, else, else if @ intro.branches
section: beg.decisions
def: Two roads. When the condition is true, the first braces run, otherwise those behind else. An else if in between asks one more question. Only one road is taken.
example:
  let tea = 0;
  if tea > 0 { println!("Sip"); }
  else { println!("Brew"); }
  // Brew
see: condition, comparison, braces

id: compile-error
term: compile error
also: compile-time error, error code, error[E0425]
section: beg.errors
def: A refusal by the compiler. Nothing runs until it is repaired. Most messages have an error code such as E0425, which you can look up, and all of them say where to look.
example:
  println!("{}", jam);
error: E0425 cannot find value `jam`
see: compiler, warning, run-time

id: warning
term: warning
also: warnings
section: beg.errors
def: A remark by the compiler. The program is still built and runs. Read it all the same, because it often shows a slip.
example:
  // warning: unused variable
  let pie = 1;
see: compile-error, compiler

id: run-time
term: run time
also: at run time, run-time error
section: beg.errors
def: The time while the program runs. The compiler is done by then. A sum with the wrong sign, for example, shows only now, in the result.
example:
  // it runs, but it takes away
  println!("{}", 5 - 2);   // 3
see: compile-error, program
