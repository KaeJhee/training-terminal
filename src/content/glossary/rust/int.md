id: ownership
term: ownership
also: owner, owners, owns, owned, E0382
section: int.ownership
def: Every value has one owner, for example the box it lies in. When the owner goes at its closing brace, the value is cleared away. The owner may give the value to somebody else before.
example:
  let jam = String::from("plum");
  let shelf = jam;
  println!("{}", shelf);   // plum
see: move, drop, reference

id: move
term: move
also: moved value, value moved here
section: int.ownership
def: What happens when a value gets a new owner. A box that was moved from may not be read any more. With mut, you may put a new value in it.
example:
  let soup = vec![4, 5];
  let pot = soup;
  println!("{:?}", pot);   // [4, 5]
see: ownership, copy-trait, clone

id: drop
term: drop
also: dropped, cleared away
section: int.ownership
def: The end of a value. Its owner reaches the closing brace, and what the value has in memory is given back. You write nothing for it.
example:
  {
      let buns = vec![1, 2];
      println!("{}", buns.len());
  }   // here, buns goes
see: ownership, block-scope, move

id: copy-trait
term: Copy
also: copies itself, Copy type
section: int.copies
def: The mark of small types that copy themselves and do not move. Among them are i32, f64, usize, bool, char and &str. Afterwards both boxes have a value. String and Vec are not Copy.
example:
  let eggs = 6;
  let more = eggs;
  println!("{} {}", eggs, more);
  // 6 6
see: move, clone

id: clone
term: clone
also: .clone(), cloned value
section: int.copies
def: Makes a second value like the first one, with a place of its own. You ask for it, because with a long row it is real work.
example:
  let list = vec![1, 2];
  let other = list.clone();
  println!("{:?} {:?}", list, other);
  // [1, 2] [1, 2]
see: copy-trait, move, ownership

id: slice-type
term: slice
also: slices, &[T], &[f64], part of a row
section: int.borrowing
def: A loan of values that stand side by side. A function with a slice parameter takes a whole Vec, an array, or a part of one of them.
example:
  let eggs = vec![6, 4, 12];
  let two = &eggs[0..2];
  println!("{:?}", two);   // [6, 4]
see: vec, array, reference

id: array
term: array
also: arrays, row of fixed length
section: int.borrowing
def: A row whose length is fixed and is part of its type. You write it in square brackets, without vec! in front.
example:
  let cups = [2, 5, 1];
  println!("{}", cups[1]);   // 5
see: vec, slice-type, index

id: exclusive-borrow
term: &mut
also: exclusive borrow, mutable reference, mutable borrow, E0596
section: int.exclusive
def: A loan that may change the value. While it is in use, nobody else may read or change the value. The box behind it has to be mut.
kind: item
example:
  fn add_egg(bowl: &mut Vec<i32>) {
      bowl.push(1);
  }
see: reference, borrow-rule, mut

id: borrow-rule
term: borrow rule
also: borrowing rule, borrowing rules, borrow checker, E0502, E0499, end of a loan
section: int.borrow-rules
def: At any moment a value has many readers, or one writer, never both. A loan ends after its last use, so the order of the lines matters.
example:
  let mut jars = vec![3];
  println!("{}", &jars[0]);   // 3
  jars.push(4);
  println!("{:?}", jars);   // [3, 4]
see: reference, exclusive-borrow

id: closure
term: closure
also: closures, |x|, function on the spot
section: int.closures
def: A small function without a name of its own, written on the spot. Its parameters stand between two bars. It can use the boxes around it.
example:
  let twice = |eggs| eggs * 2;
  println!("{}", twice(3));   // 6
see: capture, move-closure, function

id: capture
term: capture
also: captures, captured
section: int.closures
def: What a closure does with a box from its surroundings. As a rule it only borrows it, and the box can be used afterwards.
example:
  let salt = 2;
  let season = |soup| soup + salt;
  println!("{}", season(5));   // 7
see: closure, move-closure, reference

id: move-closure
term: move closure
also: move ||, move in front of the bars
section: int.closures
def: A closure with the word move in front of its bars. It becomes the owner of what it uses. Values that copy themselves are copied into it.
example:
  let buns = vec![4, 6];
  let how_many = move || buns.len();
  println!("{}", how_many());   // 2
see: closure, capture, ownership

id: option-map
term: map on an Option
also: Option map, .map() on an Option
section: int.closures
def: Uses a closure on the value in an Option, and gives an Option back. A None stays None, and the closure does not run.
example:
  let cups = Some(3);
  let more = cups.map(|c| c + 1);
  println!("{:?}", more);   // Some(4)
see: option, closure, iter-map

id: iterator
term: iterator
also: iterators, .iter(), .into_iter(), .next()
section: int.iterators
def: Something that hands out values one by one, until next answers None. The method iter lends the values of a row; into_iter, and a for loop over the row itself, takes the row.
example:
  let eggs = vec![6, 4];
  let mut walk = eggs.iter();
  println!("{:?}", walk.next());
  // Some(6)
see: iter-consumer, lazy-iterator, for-loop

id: lazy-iterator
term: lazy
also: lazy iterator, does nothing until asked
section: int.iterators
def: Doing nothing until somebody asks. What iter gives you looks at no value until a consumer such as sum or collect starts the walk.
example:
  let cups = vec![2, 3];
  let walk = cups.iter();   // no step
  println!("{}", walk.count());   // 2
see: iterator, iter-consumer

id: iter-consumer
term: consumer
also: consumers, .sum(), .count(), .collect(), E0283
section: int.iterators
def: A method that walks an iterator to its end, such as sum, count or collect. Often you have to write down the type of the result, for sum and collect can give several.
example:
  let cups = vec![2, 3];
  println!("{}", cups.iter().count());
  // 2
see: iterator, lazy-iterator, annotation

id: iter-map
term: map
also: .map(), same change for each
section: int.map
def: Uses a closure on each value of a walk and passes on the results. After iter, the closure gets a reference to each value, not the value itself.
example:
  let buns = vec![1, 2];
  let warm: Vec<i32> = buns.iter()
      .map(|b| b + 10).collect();
  println!("{:?}", warm);   // [11, 12]
see: iter-consumer, iter-filter, dereference

id: dereference
term: dereference (*)
also: dereferencing, * in front of a name
section: int.map
def: To go from a reference to the value itself, with * in front. A pattern such as |&x| does it for a value that copies itself.
example:
  let eggs = 6;
  let look = &eggs;
  println!("{}", *look > 5);   // true
see: reference, copy-trait, iter-map

id: iter-filter
term: filter
also: .filter(), && in the bars
section: int.filter
def: Lets only the values pass for which the closure says true. After iter, the closure gets a reference to a reference, so a pattern needs two & signs.
example:
  let eggs = vec![6, 1, 8];
  let big: i32 = eggs.iter()
      .filter(|&&e| e > 5).sum();
  println!("{}", big);   // 14
see: iter-map, iter-consumer, dereference

id: iter-fold
term: fold
also: .fold(), accumulator, carried value
section: int.fold
def: Carries a value through a walk. You give the start and a closure that takes the carried value, called the accumulator, and the next one. What it gives back is carried on.
example:
  let eggs = vec![6, 4];
  let all = eggs.iter()
      .fold(2, |bowl, &e| bowl + e);
  println!("{}", all);   // 12
see: iter-consumer, running-total, closure
