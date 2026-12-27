id: integer-division
term: integer division
also: whole-number division, /
section: intro.numbers
def: Dividing one whole number by another. The result is whole too: what stands behind the point is cut off. With two numbers of type f64 it stays.
example:
  println!("{}", 7 / 2);      // 3
  println!("{}", 7.0 / 2.0);  // 3.5
see: remainder, type-conversion

id: remainder
term: remainder (%)
also: %, modulo, what is left over
section: intro.numbers
def: What is left over when you divide whole numbers. Seven buns on two plates: one is left over. When n % 2 is 0, n is even.
example:
  println!("{}", 7 % 2);   // 1
see: integer-division, arithmetic-operator

id: type-conversion
term: as
also: type conversion, conversion, convert, cast
section: intro.numbers
def: The word that makes a number of one type out of a number of another. It does not check what is in a box, so a number that does not fit comes out changed.
example:
  let buns = 7;
  let each = buns as f64 / 2.0;
  println!("{}", each);   // 3.5
see: integer-division, overflow, type

id: overflow
term: overflow
also: too large a number, integer overflow, usize underflow
section: intro.numbers
def: A sum whose result does not fit in its type, for example one below 0 in a [[usize]]. A debug build, the one you try things with, stops the program there. A release build normally goes on with a wrong number.
example:
  // a u8 ends at 255
  let cups: u8 = 255;
  let more = cups + 1;
error: this arithmetic operation will overflow
see: type, i32, panic

id: literal-suffix
term: literal suffix
also: suffix, 5u8, 2f64
section: intro.numbers
def: A type written on the number itself, without a space. So 5u8 is a 5 of the type u8.
example:
  let spoons = 5u8;
  println!("{}", spoons);   // 5
see: type, annotation

id: logical-operators
term: and, or, not
also: logical operators, logical operator, &&, ||, !
section: intro.branches
def: Three signs for questions. && is true when both sides are true. || is true when at least one side is. ! turns true into false, and false into true.
example:
  let hot = true;
  let burnt = false;
  println!("{}", hot && !burnt);
  // true
see: bool, condition

id: if-expression
term: if expression
also: if as a value, block value, value of a block
section: intro.branches
def: An if that gives a value, for example to a box. It needs an else, and both roads give a value of the same type. The block value is the last thing in the braces, without a semicolon.
example:
  let guests = 5;
  let pots = if guests > 4 { 2 }
      else { 1 };
  println!("{}", pots);   // 2
see: if-else, expression, semicolon

id: macro
term: macro
also: macros, name with an exclamation mark, format!
section: intro.text
def: A short form that the compiler replaces with longer code before it goes on. You know one by the ! behind its name, as in println!. The macro format! builds a text like println!, but hands it to you as a String.
example:
  print!("Pea ");
  println!("soup");
  // Pea soup
see: println, vec

id: str-slice
term: &str
also: str, str slice, string slice, type of a text
section: intro.text
def: The type of a text in double quotes. Read it as one word. For a single character there is char, with single quotes.
example:
  let soup: &str = "pea";
  println!("{} soup", soup);
  // pea soup
see: string-literal, type

id: tuple
term: tuple
also: tuples, tuple field, .0, .1
section: intro.tuples
def: A few values in one box, in round brackets. Their types may differ. A tuple field is one of them: write a point and its place behind the name. The first place is 0.
example:
  let jam = ("plum", 3);
  println!("{}", jam.0);   // plum
see: destructuring, vec

id: destructuring
term: destructuring
also: unpacking, unpack a tuple
section: intro.tuples
def: Unpacking a value into several boxes at once. Behind let stand as many names as the tuple has values, in round brackets.
example:
  let (fruit, jars) = ("plum", 3);
  println!("{}", jars);   // 3
see: tuple, let, pattern

id: vec
term: Vec
also: vector, vec!, row of values, .push()
section: intro.vectors
def: A row of values of one type. You make one with vec! and square brackets, or an empty one with [[associated-function|Vec::new]]. The [[method]] push adds a value at the end. Places are counted from 0.
example:
  let eggs = vec![6, 4, 12];
  println!("{}", eggs[0]);   // 6
see: index, type-argument, tuple

id: type-argument
term: type in angle brackets
also: type argument, <i32>, Vec<i32>, angle brackets
section: intro.vectors
def: The type between < and >. In Vec<i32> it says what kind of value the row holds. Read it aloud as "a Vec of i32".
example:
  let cups: Vec<i32> = vec![2, 4];
  println!("{:?}", cups);   // [2, 4]
see: vec, type, annotation

id: index
term: index
also: [0], place in a row, out of range, out of bounds
section: intro.vectors
def: The number of a place in a row, written in square brackets. The first is 0. Past the end there is no place. The program stops there, and says that the index is out of bounds.
example:
  let eggs = vec![6, 4];
  println!("{}", eggs[1]);   // 4
see: vec, panic

id: panic
term: panic
also: panics, crash
section: intro.vectors
def: What Rust does when a running program cannot go on. It shows a message, tidies up and stops. An index past the end of a row is one cause, dividing a whole number by 0 another.
example:
  let eggs = vec![6, 4];
  println!("{}", eggs[9]);
error: index out of bounds
see: index, run-time, overflow

id: debug-format
term: {:?}
also: debug format, show a row
section: intro.vectors
def: A hole that shows a value the way Rust writes it. An ordinary hole {} refuses a row, and this one takes it.
example:
  let eggs = vec![6, 4];
  println!("{:?}", eggs);   // [6, 4]
see: placeholder, vec

id: for-loop
term: for loop
also: for, loop, loops
section: intro.loops
def: Does the lines in its braces once for each value of a range or a row. The box behind for holds the value of this round.
example:
  for bun in 1..3 {
      println!("bun {}", bun);
  }
  // bun 1, then bun 2
see: range, while-loop, running-total

id: range
term: range
also: ranges, .., ..=, 0..5
section: intro.loops
def: Numbers from a first to a last one. 1..4 is 1, 2 and 3, because it stops before 4. With an equals sign, 1..=4 has the 4 as well.
example:
  let mut sum = 0;
  for k in 1..=4 { sum += k; }
  println!("{}", sum);   // 10
see: for-loop, running-total

id: while-loop
term: while loop
also: while, loop break, break, endless loop
section: intro.loops
def: Asks its condition before every round, and goes on while it is true. The word break leaves a loop at once, also the kind called loop, which asks nothing.
example:
  let mut soup = 5;
  while soup > 1 { soup -= 2; }
  println!("{}", soup);   // 1
see: for-loop, condition

id: running-total
term: running total
also: adding up, sum in a loop
section: intro.loops
def: A box made before a loop, which grows in each round. It starts at 0 for a sum.
example:
  let mut eggs = 0;
  for cake in 1..4 { eggs += 2; }
  println!("{}", eggs);   // 6
see: for-loop, assignment, mut

id: function
term: function
also: functions, fn
section: intro.functions
def: A job with a name. You write it once with fn, and call it as often as you like. It can take values, and hand one back.
kind: item
example:
  fn eggs(cakes: i32) -> i32 {
      cakes * 2 + 1
  }
see: parameter, return-value, function-call

id: parameter
term: parameter
also: parameters, argument, arguments
section: intro.functions
def: A box in the round brackets of a function, always written with its type. The caller fills it. The value that the caller puts in is called the argument.
kind: item
example:
  fn eggs(cakes: i32, pies: i32)
      -> i32 {
      cakes * 3 + pies
  }
see: function, function-call, annotation

id: return-value
term: return value
also: return, returns, return type
section: intro.functions
def: What a function hands back: the value of its last line, without a semicolon. The return type stands behind the arrow ->. The word return hands a value back at once and ends the function: an early return.
kind: item
example:
  fn slices(pies: i32) -> i32 {
      pies * 8
  }
see: function, semicolon, unit-type

id: function-call
term: function call
also: call a function, caller
section: intro.functions
def: Using a function: its name, and the values it needs in round brackets. When it is done, the program goes on behind the call.
given: fn slices(pies: i32) -> i32 { pies * 8 }
example:
  let ready = slices(3);
  println!("{}", ready);   // 24
see: function, parameter, return-value

id: unit-type
term: unit (())
also: unit, (), unit type, lost value
section: intro.unit
def: The type of nothing worth keeping, written (). A function without an arrow hands it back. A ; behind the last value gives a lost value: the function has only () left.
kind: item
example:
  fn feet(yards: i32) -> i32 {
      yards * 3;
  }
error: E0308 mismatched types
see: return-value, semicolon

id: block-scope
term: scope
also: block scope
section: intro.unit
def: The part of a program where a name counts. It goes from the let to the closing brace around it. After that brace, nobody knows the name.
example:
  { let pan = 2; }
  println!("{}", pan);
error: cannot find value `pan`
see: braces, shadowing, name

id: shadowing
term: shadowing
also: same name twice, second let
section: intro.unit
def: A second let with the same name. It makes a new box that stands in front of the old one. The old box does not change, and it needs no mut.
example:
  let pies = 2;
  let pies = pies * 6;
  println!("{}", pies);   // 12
see: let, block-scope, mut

id: match
term: match
also: match arm, arm, arms, =>
section: intro.match
def: Compares a value with a list of patterns, from top to bottom. The first one that fits decides. Each line is an arm: a pattern, the arrow =>, and what to do. For an [[option|Option]], the patterns are Some and None.
example:
  match 2 {
      1 => println!("one egg"),
      _ => println!("more eggs"),
  }   // more eggs
see: pattern, wildcard, exhaustive-match

id: pattern
term: pattern
also: patterns, or-pattern, range pattern, |
section: intro.match
def: A shape that a value may fit, in front of the arrow of an arm. It can be a value, a range such as 3..=6, or several with | between them, which is an or-pattern.
example:
  let eggs = 3;
  let cakes = match eggs {
      0 | 1 => 0, 2..=4 => 1, _ => 2 };
  println!("{}", cakes);   // 1
see: match, wildcard, range

id: wildcard
term: wildcard (_)
also: underscore pattern, any other case
section: intro.match
def: A pattern that fits everything. It goes last in a match, for all the cases that you did not name.
example:
  match 9 {
      0 => println!("no tea"),
      _ => println!("tea"),
  }   // tea
see: match, pattern, exhaustive-match

id: exhaustive-match
term: exhaustive match
also: exhaustive, every case, non-exhaustive
section: intro.match
def: A match that covers every possible value. Rust insists on it. If a case is missing, the compiler refuses the program and says what you forgot.
example:
  match 3 {
      0 => println!("no buns"),
  }
error: E0004 non-exhaustive patterns
see: match, wildcard, compile-error
