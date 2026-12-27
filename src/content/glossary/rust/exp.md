id: struct
term: struct
also: structs, structure, unit struct
section: exp.structs
def: A type of your own that keeps a few values together, each under its own name. Its text is only the drawing. One without any fields is a unit struct, and its name alone is its value.
example:
  struct Pan { cm: i32, lid: bool }
  let p = Pan { cm: 28, lid: true };
  println!("{}", p.cm);   // 28
see: field, impl-block, enum

id: field
term: field
also: fields, struct field
section: exp.structs
def: One named value inside a struct. You reach it with a dot and its name, without brackets.
example:
  struct Cup { ml: i32 }
  let mug = Cup { ml: 300 };
  println!("{}", mug.ml);   // 300
see: struct, tuple

id: derive
term: derive
also: #[derive], attribute, derive macro
section: exp.structs
def: A note above a type that asks the compiler to write some of its code. Debug makes {:?} work, Clone brings clone, and Copy, together with Clone, lets the value copy itself.
example:
  #[derive(Debug)]
  struct Egg;
  println!("{:?}", Egg);   // Egg
see: debug-format, trait, copy-trait

id: impl-block
term: impl block
also: impl, impl blocks
section: exp.methods
def: The place for the functions of a type. impl is short for implement, which means: here is how it is done.
kind: item
example:
  struct Cup;
  impl Cup {
      fn sips(&self) -> i32 { 15 }
  }
see: self-parameter, method, trait-impl

id: self-parameter
term: self
also: &self, &mut self, self parameter
section: exp.methods
def: In a method, the value in front of the dot. &self only looks at it, &mut self may change it, and a plain self takes it over. You never hand it over yourself.
kind: item
example:
  struct Jar { figs: i32 }
  impl Jar { fn eat(&mut self) {
      self.figs -= 1;
  } }
see: impl-block, reference, exclusive-borrow

id: constructor-function
term: new()
also: constructor, constructor function
section: exp.methods
def: By custom, the name of a function that builds a value of a type. It has no self, so it is called on the type, with two colons. Rust itself does not know the word.
example:
  struct Jar { figs: i32 }
  impl Jar { fn new() -> Jar {
      Jar { figs: 12 } } }
  let n = Jar::new().figs;   // 12
see: associated-function, struct

id: enum
term: enum
also: enums, variant, variants, enumeration
section: exp.enums
def: A type with a fixed list of cases. A value is one of them at a time. A case is called a variant, and it may carry a value. Option and Result are enums.
example:
  enum Drink { Water, Tea(i32) }
  let sugar = match Drink::Tea(2) {
      Drink::Water => 0,
      Drink::Tea(n) => n };
see: match, option, struct

id: trait
term: trait
also: traits, required method
section: exp.traits
def: A list of what a type promises to do. It holds no fields. A method that ends in a semicolon is a required method, so every type that signs has to write it.
kind: item
example:
  trait Boils {
      fn salt(&self) -> bool { true }
      fn minutes(&self) -> i32;
  }
see: trait-impl, default-method, trait-bound

id: trait-impl
term: impl Trait for Type
also: implementing a trait, implement a trait, trait impl
section: exp.traits
def: The block in which a type keeps the promise of a trait. The trait stands before for, and the type behind it. The heads of the methods match those in the trait.
kind: item
example:
  trait Cut { fn cm(&self) -> i32; }
  struct Knife;
  impl Cut for Knife {
      fn cm(&self) -> i32 { 20 } }
see: trait, impl-block

id: default-method
term: default method
also: default methods, provided method
section: exp.traits
def: A method of a trait that has a body. A type gets it for nothing, and it may write its own instead.
kind: item
example:
  trait Hot {
      fn degrees(&self) -> i32 { 90 }
  }
  struct Tea; impl Hot for Tea {}
see: trait, trait-impl

id: generic-parameter
term: generic parameter
also: generic, generics, generic function, type parameter, <T>
section: exp.generics
def: A name for a type that is left open, by custom one capital letter in angle brackets. Whoever calls the function decides what it is, mostly by the value in the call.
example:
  fn last<T>(c: (T, T, T)) -> T {
      c.2
  }
  let cup = last((1, 2, 3));   // 3
see: monomorphisation, trait-bound, type-argument

id: monomorphisation
term: monomorphisation
also: monomorphization
section: exp.generics
def: The compiler writes one finished function for each type that a generic function is used with. So nothing has to be decided while the program runs. The price is a longer build and a bigger program.
example:
  fn pack<T>(x: T) -> Option<T> {
      Some(x)
  }
  let (a, b) = (pack(2), pack(2.5));
see: generic-parameter, trait-object

id: trait-bound
term: trait bound
also: trait bounds, bound on a type, where clause
section: exp.bounds
def: A promise that an open type has to keep, written behind a colon, as in T: Copy. Several are joined with +. Long ones may stand behind the head, after the word where.
example:
  fn two<T: Copy>(x: T) -> [T; 2] {
      [x, x]
  }
  println!("{:?}", two(4)); // [4, 4]
see: generic-parameter, trait, partial-ord

id: partial-ord
term: PartialOrd
also: partial ord, comparable
section: exp.bounds
def: The trait behind < and >, <= and >=. Numbers and texts have it. A type of your own has it only when you ask for it. Partial, because one odd value of f64 has no place in the order.
example:
  fn less<T: PartialOrd>(a: T, b: T)
      -> bool { a < b }
  let hot = less(60, 90);   // true
see: trait-bound, comparison

id: lifetime
term: lifetime
also: lifetimes, 'a, tick a, lifetime elision
section: exp.lifetimes
def: A name for the time that a loan lasts, such as 'a. It makes nothing live longer. It lets the compiler compare. In most functions it fills the lifetimes in by itself, which is called lifetime elision.
kind: item
example:
  struct Label<'a> {
      grams: i32, word: &'a str
  }
see: reference, static-lifetime

id: static-lifetime
term: 'static
also: static lifetime, static
section: exp.lifetimes
def: The lifetime of a loan that can last as long as the program. A text in quotes has it, because it is a part of the program itself.
example:
  let dish: &'static str = "soup";
  println!("{}", dish);   // soup
see: lifetime, str-slice

id: iterator-trait
term: the Iterator trait
also: iterator trait, Iterator::next
section: exp.own-iterator
def: The trait of everything that hands out values one by one. You write next, which answers Some with a value, or None at the end. Methods such as map and sum come for free.
example:
  let mut row = [3, 5].into_iter();
  println!("{:?}", row.next());
  // Some(3)
see: iterator, associated-type, trait

id: associated-type
term: associated type
also: associated types, type Item, item type
section: exp.own-iterator
def: A type that belongs to a trait. The trait gives it a name, and each impl block says which type it is. The Iterator trait has one, called Item.
kind: item
example:
  trait Holds { type Thing; }
  struct Jar;
  impl Holds for Jar {
      type Thing = i32; }
see: iterator-trait, trait

id: parse
term: parse
also: .parse(), turbofish, ::<>
section: exp.errors
def: A method that tries to make a number, or another value, out of a text. It answers with a Result. Name the type in the call, with the turbofish ::<i32>, or at the box.
example:
  let eggs = "12".parse::<i32>();
  println!("{:?}", eggs);   // Ok(12)
see: result, question-mark

id: path
term: path
also: full name, std::num::ParseIntError
section: exp.errors
def: The full name of a thing, with two colons between its parts, like an address. std is the library that comes with Rust.
example:
  let most = std::cmp::max(3, 8);
  println!("{}", most);   // 8
see: use-declaration, associated-function

id: question-mark
term: ?
also: question mark, question mark operator, try operator
section: exp.errors
def: A sign behind a Result. It opens an Ok. With an Err, the function hands that Err to its caller at once. So the function itself has to return a Result. It works for an Option in the same way.
kind: item
example:
  fn more(eggs: Option<i32>)
      -> Option<i32> {
      Some(eggs? + 1)
  }
see: result, parse, return-value
