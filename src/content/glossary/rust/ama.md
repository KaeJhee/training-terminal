id: associated-function
term: associated function
also: ::, Vec::new, two colons
section: ama.growing
def: A function that belongs to a type. You call it with the name of the type and two colons, as in Vec::new or String::from. Mostly it makes a new value.
example:
  let mut eggs = Vec::new();
  eggs.push(6);
  println!("{:?}", eggs);   // [6]
see: method, function-call, vec

id: method
term: method
also: methods, the dot, method call
section: ama.growing
def: A function that you call on a value. The dot operator stands between the value and the name, so the method knows which value is meant.
example:
  let mut buns = vec![3];
  buns.push(8);
  println!("{:?}", buns);   // [3, 8]
see: associated-function, function-call

id: length
term: len
also: length, .len(), number of values
section: ama.counting
def: Tells how many values are in a row, as a usize. The last place is one less. For a text, it counts bytes and not letters.
example:
  let eggs = vec![6, 4, 12];
  println!("{}", eggs.len());   // 3
see: usize, vec, utf-8

id: usize
term: usize
also: type for counting, type of a place
section: ama.counting
def: The type for counts and places. It holds whole numbers from 0 upwards. A place in square brackets has to be a usize; a plain number becomes one by itself.
example:
  let cakes = vec![5, 9];
  let place: usize = 1;
  println!("{}", cakes[place]);
  // 9
see: length, index, overflow

id: owned-string
term: String (a text of your own)
also: owned text, String type, .to_string(), .push_str()
section: ama.strings
def: A text of your own, which can grow. Make one with String::from or to_string, and add to it with push_str. A text in quotes is a &str, which you may only read.
example:
  let mut soup =
      String::from("Pea");
  soup.push_str(" soup");
  println!("{}", soup);   // Pea soup
see: str-slice, string-literal, macro

id: utf-8
term: UTF-8
also: utf8, bytes of a text
section: ama.strings
def: The way in which Rust keeps a text. A plain letter takes one byte, others take two, three or four. That is why len can be larger than the number of letters.
example:
  println!("{}", "tea".len());
  // 3
  println!("{}", "thé".len());
  // 4
see: length, owned-string, str-slice

id: option
term: Option
also: options, Some, None, Option<i32>, missing value
section: ama.option
def: A value that may be missing. It is Some with the value in it, or None. Ordinary Rust has no null: a plain i32 always holds a number.
example:
  let bun: Option<i32> = Some(2);
  println!("{:?}", bun);
  // Some(2)
see: match, unwrap-or, result

id: if-let
term: if let
also: let else, open an Option
section: ama.opening
def: Runs its braces only if the value fits the pattern, and names what is in it. With let ... else, the braces run when it does not fit, and they have to leave.
example:
  let egg = Some(6);
  if let Some(minutes) = egg {
      println!("{}", minutes); // 6
  }
see: option, match, pattern

id: unwrap-or
term: unwrap_or
also: .unwrap_or(), spare value, fallback value
section: ama.fallback
def: Takes the value out of an Option or a Result. If there is none, you get the spare from the brackets.
example:
  let eggs: Option<i32> = None;
  println!("{}", eggs.unwrap_or(4));
  // 4
see: option, unwrap, result

id: unwrap
term: unwrap
also: .unwrap(), .expect()
section: ama.fallback
def: Takes the value out without looking first. On a None or an [[result|Err]], the program stops with a panic. The method expect does the same, with a message of yours.
example:
  let egg: Option<i32> = None;
  println!("{}", egg.unwrap());
error: called `Option::unwrap()` on a `None` value
see: unwrap-or, option, panic

id: reference
term: reference
also: references, &, borrow, borrowed, loan, loans, dangling reference @ exp.lifetimes
section: ama.first
def: A look at a value that belongs to somebody else. You make one with &. A shared borrow only reads, and a function asks for one with & in its parameter. The compiler refuses a dangling reference, whose value is gone.
example:
  let jars = vec![2, 5];
  let look = &jars;
  println!("{}", look.len());   // 2
see: exclusive-borrow, borrow-rule, dereference

id: first-element
term: first and get
also: .first(), .last(), .get()
section: ama.first
def: Ways to ask a row for a value without stopping the program. The answer is an Option with a reference in it. It is None if the place does not exist.
example:
  let cups = vec![7, 9];
  println!("{:?}", cups.first());
  // Some(7)
  println!("{:?}", cups.get(5));
see: option, index, reference

id: result
term: Result
also: results, Ok, Err, Result<i32, String>
section: ama.result
def: The answer of a job that can fail. It is Ok with the good value, or Err with the reason, called the error value.
example:
  let cake: Result<i32, String> =
      Ok(12);
  println!("{:?}", cake);   // Ok(12)
see: option, match, unwrap
