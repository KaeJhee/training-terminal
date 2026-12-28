## One owner {#int.ownership}

In Pinch, every boat has one owner, and Marit keeps the list. When Odd sells a boat, he hands over the papers. The boat stays where it is, at the same mooring. But from now on, somebody else decides what happens to it. Sold is sold.

Rust treats its values in the same way.

```rust body id=sold
let boats = vec![2, 4];
let yours = boats;
println!("{:?}", yours);
```

```output
[2, 4]
```

Every value has one [[ownership|owner]]. For a value in a box, that is the box. The second line looks like a copy, but it is a sale. The row now belongs to `yours`. Rust calls this a [[move]].

The name is a little grand. The row itself does not go anywhere. It lies in the big shed, as before, and only the ticket changes hands.

```widget scene id=sold-scene follows=sold
title: The papers change hands
step: The row lies in the shed. boats has the ticket, so boats is the owner.
  line: 1
  stack boats -> R new
  heap R Vec "values=2, 4" new
step: The ticket goes to yours. The row itself stays where it is.
  line: 2
  stack boats moved
  stack yours -> R new
  heap R Vec "values=2, 4"
step: yours is the owner now, so it may be read.
  line: 3
  stack boats moved
  stack yours -> R read
  heap R Vec "values=2, 4"
  screen [2, 4]
step: At the closing brace, the boxes go. yours is the owner, so the row goes with it.
  stack boats moved
  stack yours gone
  heap R Vec "values=2, 4" gone
step: boats goes too. It owned nothing any more, so there is nothing left to clear.
  stack boats gone
  tile shed "tidy again"
```

### Sold is sold

What if the old owner comes back, and wants to go for a sail?

```rust body id=not-yours error="E0382 borrow of moved value: `boats`"
let boats = vec![2, 4];
let yours = boats;
println!("{:?}", boats);
```

The compiler refuses. The value has [[moved-from|moved out]] of `boats`, and nobody may read that box now. But the box is not broken. If it was made with `mut`, you can put a new value in, and all is well again.

A function call can be a sale too. If a function called `sell` takes a row, then after `sell(boats)` the row belongs to the function. `println!` is no such case. It only looks, so print a value as often as you like.

### Who clears up?

Things in the shed take up room, and one day somebody has to clear them away. In Rust, the owner does it, at the closing brace of its box. We say that the value is [[drop|dropped]]. You write nothing for that. And because there is one owner, it happens once.

```widget predict id=a-new-crew
prompt: What does this print?
code:
  let mut crew = vec![3];
  let rowers = crew;
  crew = vec![5, 6];
  println!("{:?}", crew);
option: [3]
  why: That row belongs to rowers now.
option: [5, 6] (x)
  why: Yes. The box was empty, and mut lets a new row in.
option: Nothing, it is an error
  why: Reading the empty box would be one. Filling it again is fine.
```

```widget spot id=gustav-was-here
title: Gustav was here
prompt: What a gull has, you no longer have. Which line does the compiler refuse?
code:
  let lunch = vec!["eel", "bun"];
  let gustav = lunch;
  println!("{:?}", gustav);
  println!("{:?}", lunch);
answer: 4
why: The lunch has moved to gustav, and he gives nothing back.
why 3: gustav is the owner now, so he may be read.
```

You can now say who owns a value, when it moves, and when it is cleared away. <<qid:rs_int_08>> gives a whole row away, to a kind of owner that you meet soon.

What this saved you from: a row that is cleared away twice. The second time, somebody else's things may be lying there.

```checkpoint
choose: How many owners does a row have at one time?
  ( ) None, it is free | Then nobody would clear it away.
  (x) One | Yes, and so it is cleared away once.
  ( ) As many as you make boxes for it | A second box takes it over from the first.
spot: Which line uses a row that has been given away?
  code:
    let ropes = vec![5, 7];
    let nets = vec![1];
    let shop = ropes;
    println!("{}", nets.len());
    println!("{}", ropes.len());
  answer: 5
  why: ropes has moved to shop. Even counting it is a look, and nobody may look there.
  why 4: nets still has its own row.
choose: When is a value cleared away?
  ( ) When the program is over | That would fill up the shed for nothing.
  ( ) When you tell Rust to do it | You need not say anything.
  (x) When its owner reaches the closing brace | Yes, unless the value has moved on by then.
```

## Small things copy themselves {#int.copies}

You tell a friend your age. Do you still have it afterwards? With numbers, a sale would be silly. So Rust does not sell them.

```rust body id=still-mine
let mine = 7;
let yours = mine;
println!("{} {}", mine, yours);
```

```output
7 7
```

The line in the middle is the same as in the last section. But a number copies itself. Now there are two 7s, and each box has its own. It is the same when you hand a number to a function. The function gets a copy, and you still have yours.

Types that do this are called [[copy-trait|Copy]]. You know most of them: `i32`, `f64`, `usize`, `bool` and `char`. A `&str` is one too, because it is only a look at a text. What they have in common is that nothing of their own lies in the shed. So a copy is quick, and nobody has to clear up. A `Vec` and a `String` are not `Copy`, so they move. You need not learn a list by heart. For the types you have met, ask what lies in the shed.

```widget scene id=two-ways
title: The same line, two outcomes
step: A number lies on the desk, all of it.
  stack a 7 new
step: This makes a second 7. Both boxes are full.
  expr {let b = a;}
  stack a 7 read
  stack b 7 new
step: A String has its text in the shed.
  stack s -> T new
  heap T String text=rope new
step: Two tickets would mean two owners. So the ticket moves.
  expr {let t = s;}
  stack s moved
  stack t -> T new
  heap T String text=rope
```

### When you want a second one

Sometimes you do need a second row. Then ask for it:

```rust body id=tomorrow
let day = vec![2, 5];
let mut later = day.clone();
later.push(9);
println!("{:?} {:?}", day, later);
```

```output
[2, 5] [2, 5, 9]
```

[[clone]] makes a second value, with a place of its own in the shed. From then on, the two have nothing to do with each other. For a long row, that is real work, because each value is copied. Rust will not do it behind your back. You see the word `clone`, and you know what you pay for. It works for a `String` too.

```widget predict id=one-more-for-b
prompt: What does this print?
code:
  let a = 4;
  let mut b = a;
  b += 1;
  println!("{} {}", a, b);
option: 5 5
  why: b has a 4 of its own. a does not change.
option: 4 5 (x)
  why: Yes. Two boxes, two numbers.
option: Nothing, it is an error
  why: A number is copied, so a is still full.
```

```widget spot id=paint-it-twice
title: One pot of paint
prompt: Which line does the compiler refuse?
code:
  fn paint(text: String) {
      println!("{}", text);
  }
  let ferry = String::from("Tern");
  paint(ferry);
  paint(ferry);
answer: 6
why: The first call took the text for good.
why 5: Here, ferry still has its text.
fixed: paint(String::from("Gull"));
```

```widget cell id=spare-list
title: A spare list
given: let list = String::from("rope");
task: Bind a variable named spare to a second text like the one in list. list keeps its own.
ctx: fn _q()
start: let spare =
key: let spare: String = list.clone();
accept: let spare: String = list.to_string();
accept: let spare: String = list.to_owned();
accept: let spare: String = String::from(&list);
accept: let spare: String = format!("{}", list);
accept: let spare: String = format!("{list}");
accept: let spare: String = String::clone(&list);
accept: let spare: String = String::from(list.clone());
accept: let spare: String = (&list).clone();
accept: let spare: String = list.as_str().to_string();
accept: let spare: String = Clone::clone(&list);
accept: let spare: String = String::from(list.as_str());
accept: let spare: String = list.as_str().to_owned();
accept: let spare: String = String::from(&list[..]);
reject: let spare = list; => structure mismatch
reject: let spare = &list; => structure mismatch
reject: let spare = clone(list); => structure mismatch
reject: let spare = list.copy(); => structure mismatch
reject: let spare = list.clone; => structure mismatch
reject: let spare = list.clone() => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*let\s+list\b => list is there already. Start with let spare =
coach: =\s*\(\s*list => Rust warns about the outer brackets.
coach: ^\s*(spare|list)\b => Start with the box: let spare =
coach: \bmut\b => Leave out mut.
coach: =\s*(String::from\s*\(\s*list\s*\)|list)\s*;?\s*$ => That gives the text away. list needs its own.
coach: =\s*&\s*list\s*;?\s*$ => That only looks at the same text.
coach: =\s*"|from\s*\(\s*" => Take the text from list.
coach: \b(copy|Copy)\b|\.\s*Clone\b|=\s*Clone\s*\( => The word is clone.
coach: =\s*clone => First list, then a dot.
coach: clone\s*;?\s*$ => Round brackets follow clone.
coach: :\s*&\s*str => A second text of your own is a String.
coach: ^\s*let\b[^;]*clone\s*\([^;]*\)\s*$ => The ; at the end is missing.
coach: Clone::clone\s*\(\s*list => clone only looks at the text: &list
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: Name, dot, clone, round brackets.
hint: Look at the row for tomorrow.
says: Lose one list, and you still have the rope.
```

You can now tell a copy from a move, and ask for a second value when you need one. In <<qid:rs_exp_05>> and <<qid:rs_exp_07>>, much depends on `Copy`.

What this saved you from: a change to the second text that quietly changes the first one too.

```checkpoint
choose: Which of these does not copy itself?
  ( ) An i32 | Numbers copy themselves.
  ( ) A bool | It is small, and copies itself.
  (x) A String | Yes. Its text lies in the shed, so it moves.
predict: What does this print?
  code:
    fn refill(n: i32) -> i32 {
        n + 4
    }
    let crabs = 8;
    let more = refill(crabs);
    println!("{} {}", crabs, more);
  answer: 8 12
  why: The function got a copy.
choose: What does `clone` do with a row?
  (x) It makes a second one | Yes, because you ask for it.
  ( ) It gives the row a second owner | One owner each, so there are two rows now.
  ( ) It moves the row | The old box keeps its row.
```

## Lend it to read {#int.borrowing}

Marit's chart hangs on the wall, and the captains come in to read it. If each of them took it along, she would spend her days asking for it back. A function that only wants to look should not get your row for good either. So lend it. You know the sign for that already.

```rust item id=report
fn report(row: &Vec<f64>) {
    let n = row.len();
    println!("{} so far", n);
}
```

```rust body id=keep-the-log uses=report
let log = vec![2.5, 4.0];
report(&log);
println!("{:?}", log);
```

```output
2 so far
[2.5, 4.0]
```

There are two `&` here, one on each side. In the head of the function, `&Vec<f64>` says: [[borrow-parameter|I only want to look]]. It is a promise, and the compiler sees to it that the function keeps it. In the call, `&log` says: here you are, and I want it back. That is a [[shared-borrow|shared borrow]], or a loan to read. Inside the function, you use `row` as if the row were there. The dot follows the `&` by itself. When the function is done, the loan is over. The row was yours all the time, so the last line can still read it.

```widget scene id=loan follows=keep-the-log
title: A look at the log
step: The row belongs to log.
  line: 1
  row log 2.5 4.0
step: report gets a loan. Its row is a tag on yours.
  line: 2
  row log 2.5!read 4.0!read
  label "row in report" -> log new
step: The function is done, and the tag comes off.
  line: 2
  row log 2.5 4.0
  label "row in report" -> log gone
  screen 2 so far
step: log still has everything.
  line: 3
  row log 2.5!read 4.0!read
  screen [2.5, 4.0]
```

```widget spot id=not-for-keeps
prompt: Which line does the compiler refuse?
code:
  fn show(row: &Vec<i32>) {
      println!("{:?}", row);
  }
  let pots = vec![4, 6, 2];
  println!("{}", pots.len());
  show(pots);
answer: 6
why: The function wants a loan. Without the &, you give the row away.
why 1: The & stands where it should.
fixed: show(&pots);
```

### Any row will do

There is a second way to write such a parameter, and most Rust people prefer it. This function looks for the deepest place in the bay. It walks through all places of the row, and keeps the best value so far. It works like the running total of chapter 2, only with an `if` and without a sum. No depth is below 0, so 0.0 is a safe start here.

```rust item id=deepest
fn deepest(row: &[f64]) -> f64 {
    let mut best = 0.0;
    for k in 0..row.len() {
        if row[k] > best {
            best = row[k];
        }
    }
    best
}
```

```rust body id=all-or-part uses=deepest
let log = vec![2.5, 4.0, 6.5];
println!("{}", deepest(&log));
let early = &log[0..2];
println!("{}", deepest(early));
```

```output
6.5
4
```

```widget anatomy id=slice-head
code: fn deepest(row: &[f64]) -> f64 {
because: fragment
piece: fn deepest | the name | It finds the largest.
piece: (row: | the parameter | Its box is called row.
piece: &[f64]) | the type | A loan of f64 values, side by side.
piece: -> f64 | what comes out | A plain number.
piece: { | the opening brace | The job begins.
```

`&[f64]` is a [[slice-type|slice]]: a look at numbers that stand side by side. It does not ask who owns them. So three things fit.

- A whole `Vec`: `&log`.
- A part of one: `&log[0..2]` lends the places 0 and 1. As in a `for` loop, the last number of the range is not in.
- An [[array]], which is a row whose length is fixed. You write it like a `vec!`, without the `vec!`, and lend it: `&[2.5, 4.0]`.

Take the slice in your own programs, because more fits in. The questions in the terminal write `&Vec<...>`, so you should know both.

```widget predict id=from-an-array
prompt: What does this print?
given:
  fn deepest(row: &[f64]) -> f64 {
      let mut best = 0.0;
      for k in 0..row.len() {
          if row[k] > best {
              best = row[k];
          }
      }
      best
  }
code:
  let bay = [1.5, 5.5, 3.0];
  println!("{}", deepest(&bay));
option: 5.5 (x)
  why: Yes, the largest.
option: 1.5
  why: That is only the first one.
option: Nothing, it is an error
  why: An array fits as well.
```

```widget cell id=long-log
title: Time for a new book?
task: Define a function named is_long. It borrows a Vec<f64> named log, only to read it. It returns a bool: are there more than 9 values?
ctx: item
start: fn is_long(
key:
  fn is_long(
      log: &Vec<f64>
  ) -> bool {
      log.len() > 9
  }
accept: fn is_long(log: &[f64]) -> bool { log.len() > 9 }
accept: fn is_long(log: &Vec<f64>) -> bool { log.len() >= 10 }
accept: fn is_long(log: &[f64]) -> bool { log.len() >= 10 }
accept: fn is_long(log: &Vec<f64>) -> bool { 9 < log.len() }
accept: fn is_long(log: &[f64]) -> bool { 9 < log.len() }
accept: fn is_long(log: &Vec<f64>) -> bool { return log.len() > 9; }
accept: fn is_long(log: &[f64]) -> bool { return log.len() > 9; }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() > 9 { true } else { false } }
accept: fn is_long(log: &[f64]) -> bool { if log.len() > 9 { true } else { false } }
accept: fn is_long(log: &Vec<f64>) -> bool { !(log.len() <= 9) }
accept: fn is_long(log: &Vec<f64>) -> bool { let n: usize = log.len(); n > 9 }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() > 9 { return true; } else { return false; } }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() > 9 { return true; } false }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() > 9 { return true; } return false; }
accept: fn is_long(log: &Vec<f64>) -> bool { let long: bool = log.len() > 9; long }
accept: fn is_long(log: &[f64]) -> bool { if log.len() > 9 { return true; } else { return false; } }
accept: fn is_long(log: &[f64]) -> bool { if log.len() > 9 { return true; } false }
accept: fn is_long(log: &[f64]) -> bool { if log.len() > 9 { return true; } return false; }
accept: fn is_long(log: &[f64]) -> bool { let long: bool = log.len() > 9; long }
accept: fn is_long(log: &[f64]) -> bool { !(log.len() <= 9) }
accept: fn is_long(log: &[f64]) -> bool { let n: usize = log.len(); n > 9 }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() <= 9 { false } else { true } }
accept: fn is_long(log: &Vec<f64>) -> bool { 10 <= log.len() }
accept: fn is_long(log: &[f64]) -> bool { if log.len() <= 9 { false } else { true } }
accept: fn is_long(log: &[f64]) -> bool { 10 <= log.len() }
free: n long
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() > 9 { return true } else { return false } }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() > 9 { return true } false }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() <= 9 { return false; } true }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() >= 10 { true } else { false } }
accept: fn is_long(log: &[f64]) -> bool { if log.len() > 9 { return true } else { return false } }
accept: fn is_long(log: &[f64]) -> bool { if log.len() > 9 { return true } false }
accept: fn is_long(log: &[f64]) -> bool { if log.len() <= 9 { return false; } true }
accept: fn is_long(log: &[f64]) -> bool { if log.len() >= 10 { true } else { false } }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() >= 10 { return true; } else { return false; } }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() >= 10 { return true } else { return false } }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() >= 10 { return true; } false }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() >= 10 { return true } false }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() <= 9 { return false; } else { return true; } }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() <= 9 { return false } else { return true } }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() <= 9 { return false } true }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() < 10 { false } else { true } }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() < 10 { return false; } else { return true; } }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() < 10 { return false } else { return true } }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() < 10 { return false; } true }
accept: fn is_long(log: &Vec<f64>) -> bool { if log.len() < 10 { return false } true }
accept: fn is_long(log: &Vec<f64>) -> bool { if 9 < log.len() { true } else { false } }
accept: fn is_long(log: &Vec<f64>) -> bool { !(log.len() < 10) }
accept: fn is_long(log: &Vec<f64>) -> bool { match log.len() { 0..=9 => false, _ => true } }
accept: fn is_long(log: &Vec<f64>) -> bool { match log.len() > 9 { true => true, false => false } }
accept: fn is_long(log: &Vec<f64>) -> bool { let n = log.len(); if n > 9 { true } else { false } }
accept: fn is_long(log: &[f64]) -> bool { if log.len() >= 10 { return true; } else { return false; } }
accept: fn is_long(log: &[f64]) -> bool { if log.len() >= 10 { return true } else { return false } }
accept: fn is_long(log: &[f64]) -> bool { if log.len() >= 10 { return true; } false }
accept: fn is_long(log: &[f64]) -> bool { if log.len() >= 10 { return true } false }
accept: fn is_long(log: &[f64]) -> bool { if log.len() <= 9 { return false; } else { return true; } }
accept: fn is_long(log: &[f64]) -> bool { if log.len() <= 9 { return false } else { return true } }
accept: fn is_long(log: &[f64]) -> bool { if log.len() <= 9 { return false } true }
accept: fn is_long(log: &[f64]) -> bool { if log.len() < 10 { false } else { true } }
accept: fn is_long(log: &[f64]) -> bool { if log.len() < 10 { return false; } else { return true; } }
accept: fn is_long(log: &[f64]) -> bool { if log.len() < 10 { return false } else { return true } }
accept: fn is_long(log: &[f64]) -> bool { if log.len() < 10 { return false; } true }
accept: fn is_long(log: &[f64]) -> bool { if log.len() < 10 { return false } true }
accept: fn is_long(log: &[f64]) -> bool { if 9 < log.len() { true } else { false } }
accept: fn is_long(log: &[f64]) -> bool { !(log.len() < 10) }
accept: fn is_long(log: &[f64]) -> bool { match log.len() { 0..=9 => false, _ => true } }
accept: fn is_long(log: &[f64]) -> bool { match log.len() > 9 { true => true, false => false } }
accept: fn is_long(log: &[f64]) -> bool { let n = log.len(); if n > 9 { true } else { false } }
reject: fn is_long(log: Vec<f64>) -> bool { log.len() > 9 } => structure mismatch
reject: fn is_long(log: &mut Vec<f64>) -> bool { log.len() > 9 } => structure mismatch
reject: fn is_long(log: &Vec<f64>) -> bool { log.len() > 9; } => structure mismatch
reject: fn is_long(log: &Vec<f64>) { log.len() > 9 } => structure mismatch
reject: fn is_long(log: &Vec<f64>) -> bool { log.len() >= 9 } => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: \{\s*\(\s*log => Rust warns about the outer brackets.
coach: ^\s*(function|func|def|let)\b => A function starts with fn.
coach: ^\s*(pub\s+)?fn\s+(?!is_long\b)\w+ => Letter for letter: is_long
coach: &\s*mut => It only reads. A plain & will do.
coach: &\s*log\s*: => Write log: &Vec<f64>
coach: :\s*Vec => That takes the row for good. Put an & in front.
coach: \(\s*(?!log\b)\w+\s*: => Letter for letter: log.
coach: Vec\s*(\)|<\s*i) => It holds f64 values: &Vec<f64>
coach: >=\s*9\b|9\s*<= => Nine is not more than 9.
coach: len\s*\(\s*\)\s*<(?!=) => That is true for a short one.
coach: len\b(?!\s*\() => len needs its round brackets.
coach: \)\s*\{\s*(return\s+)?(log|9|if) => Announce the bool with ->
coach: \{\s*log\s*\.\s*len\s*\(\s*\)\s*>\s*9\s*;\s*\} => That ; throws the answer away.
coach: \bcount\s*\( => That can do it as well. Here, ask for the len.
coach: println => Hand the answer back instead.
coach: \{[^}]*$ => Close the { with a }
coach: let\s+(\w+)\b[^;]*;\s*\1\s*;\s*\} => That ; throws the answer away.
coach: \{\s*if\b[^{}<!]*>\s*9\s*\{\s*(return\s+)?false => Turn the two answers round.
coach: \}\s*;\s*$ => No ; after the last brace.
miss: A head with & and ->, then the question.
hint: A question is a bool already.
says: Marit orders the new book in time.
```

You can now lend a row to a function, and keep it. <<qid:rs_int_01>> asks for such a function.

What this saved you from: a function that keeps or empties a row which it was only asked to read.

```checkpoint
choose: `show(&pots)` is running. Who owns the row?
  ( ) The function show | It has a loan.
  (x) Still pots | Yes, all the time.
  ( ) Nobody, until show is done | There always is one.
fill: Which sign lends the row, and does not give it away?
  code:
    let nets = vec![3, 1];
    let look = [[1]]nets;
    println!("{:?} {:?}", nets, look);
  blank: & | the sign
  wrong: * => That does something else.
  wrong: && => One is enough.
  why: The & lends, and nets keeps its row.
choose: Why do people like `&[f64]` better than `&Vec<f64>`?
  ( ) It makes a copy, so it is safer | Neither of them copies it.
  (x) It takes a Vec, an array or a part of either | Yes, all of them.
  ( ) It lets the function change the row | Both only look.
```

## Lend it to change {#int.exclusive}

The gauge at the pier shows half a metre too little, and the last entry in the log is wrong. Somebody has to correct it. Marit does not give the book away for that. She gives you the pencil, and she waits until you hand it back.

```rust item id=correct
fn correct(row: &mut Vec<f64>) {
    let last = row.len() - 1;
    row[last] += 0.5;
}
```

```rust body id=pencil-please uses=correct
let mut log = vec![2.0, 4.0];
correct(&mut log);
println!("{:?}", log);
```

```output
[2.0, 4.5]
```

The pencil is written [[exclusive-borrow|&mut]]. It is a loan to change something. Such a loan is exclusive: while it lasts, the function is the only one at the row. When your own function changes a row, `mut` stands in three places. The box is made with `let mut`. The parameter is a `&mut Vec<f64>`. And the call says `&mut log`.

Three times is a lot, but the last one is a gift. Whoever reads the call sees at once that `log` may come back different.

```widget scene id=one-pencil follows=pencil-please
title: One pencil
step: The last entry is wrong.
  line: 1
  row log 2.0 4.0
step: correct gets the pencil. Nobody else touches the row.
  line: 2
  row log 2.0 4.0
  label "row in correct" -> log new write
step: It changes your row, not a copy.
  line: 2
  row log 2.0 4.5!write
  label "row in correct" -> log write
step: The loan is over, and log has the new number.
  line: 3
  row log 2.0!read 4.5!read
  screen [2.0, 4.5]
```

### Why a push needs no &mut

"But `pots.push(6)` changes a row too," says Juno, "and nobody wrote `&mut` there." Well spotted. `push` is a method, and the dot does the lending for you. It gives the method the kind of loan that it wants. What remains for you is the `let mut`.

Rows have more such methods. `row.remove(0)` takes out the value at place 0, and the others close the gap. It also hands you that value, in case you want it. On an empty row it stops the program, as square brackets do.

With a plain `&`, a function may look at your row, and that is all:

```widget spot id=no-pencil
prompt: Which line does the compiler refuse?
code:
  fn note(row: &Vec<f64>) {
      row.push(1.5);
  }
  let log = vec![2.0];
  note(&log);
answer: 2
why: row is a loan to read, and push changes something.
why 5: This call fits the head.
```

```widget predict id=top-up
prompt: What does this print?
code:
  fn top_up(row: &mut Vec<i32>) {
      row[0] += 10;
  }
  let mut tanks = vec![5, 8];
  top_up(&mut tanks);
  println!("{:?}", tanks);
option: [5, 8]
  why: It worked on your row.
option: [15, 8] (x)
  why: Yes. The change stays.
option: [15, 18]
  why: Only place 0 gets more.
```

```widget cell id=oldest-entry
title: Out with the oldest
task: Define a function named drop_first. It borrows a Vec<f64> named log, to change it. It removes the value at place 0, and returns nothing.
ctx: item
start: fn drop_first(
key:
  fn drop_first(
      log: &mut Vec<f64>
  ) {
      log.remove(0);
  }
accept: fn drop_first(log: &mut Vec<f64>) { let _ = log.remove(0); }
accept: fn drop_first(log: &mut Vec<f64>) { log.drain(0..1); }
accept: fn drop_first(log: &mut Vec<f64>) -> () { log.remove(0); }
accept: fn drop_first(log: &mut Vec<f64>) { log.remove(0); return; }
accept: fn drop_first(log: &mut Vec<f64>) { log.remove(0usize); }
accept: fn drop_first(log: &mut Vec<f64>) { (*log).remove(0); }
accept: fn drop_first(log: &mut Vec<f64>) { Vec::remove(log, 0); }
accept: fn drop_first(log: &mut Vec<f64>) { let _old = log.remove(0); }
reject: fn drop_first(log: &Vec<f64>) { log.remove(0); } => structure mismatch
reject: fn drop_first(log: Vec<f64>) { log.remove(0); } => structure mismatch
reject: fn drop_first(mut log: Vec<f64>) { log.remove(0); } => structure mismatch
reject: fn drop_first(log: &mut Vec<f64>) { log.remove(1); } => structure mismatch
reject: fn drop_first(log: &mut Vec<f64>) { log.remove(0) } => structure mismatch
reject: fn drop_first(log: mut &Vec<f64>) { log.remove(0); } => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: \{\s*let\s+\w+\s*=\s*log\s*\.\s*remove\s*\(\s*0\s*\)\s*;\s*\} => That works too. Here, leave out the box.
coach: \bdrain\b => That can do it as well. Here, take remove.
coach: \bif\b => A check is a good habit. Here, write log.remove(0); alone.
coach: ^\s*(function|func|def|let)\b => A function starts with fn.
coach: ^\s*(pub\s+)?fn\s+(?!drop_first\b)\w+ => Letter for letter: drop_first
coach: mut\s*& => Turn the two round: &mut
coach: \(\s*mut\s+log\s*:\s*Vec|:\s*Vec => That takes the row for good. Write &mut Vec.
coach: :\s*&\s*Vec => A plain & may only look.
coach: :\s*&\s*mut\s*\[ => A slice cannot shrink. Take &mut Vec<f64>.
coach: \(\s*(?!log\b)\w+\s*: => Letter for letter: log.
coach: Vec\s*(\)|<\s*i) => It holds f64 values: Vec<f64>
coach: ->\s*[a-zV&] => Nothing comes back, so no arrow.
coach: remove\s*\(\s*1\s*\) => Places start at 0.
coach: remove\s*\(\s*\)|remove\s*\[ => remove(0) names the place.
coach: \{\s*remove => First log, then a dot.
coach: remove\s*\(\s*0\s*\)\s*\} => remove hands the value back. A ; behind it stops that.
coach: \{[^}]*$ => Close the { with a }
coach: \}\s*;\s*$ => No ; after the last brace.
miss: A head with &mut Vec<f64>, and one line with remove.
hint: Look at correct.
says: The others move up by one place.
```

You can now lend a row to a function that changes it, and put `mut` in all the right places. <<qid:rs_int_02>> wants that, and in <<qid:rs_exp_08>> it comes back.

What this saved you from: a row that changes while nobody at the call can see it.

```checkpoint
choose: Your own function is to change a row. Where does `mut` stand?
  ( ) In the call only | The box and the parameter need it too.
  ( ) At the box and in the parameter | The call says it as well.
  (x) At the box, in the parameter and in the call | Yes, three times.
predict: What does this print?
  code:
    fn trim(row: &mut Vec<i32>) {
        row.remove(0);
    }
    let mut eels = vec![9, 4, 7];
    trim(&mut eels);
    println!("{:?}", eels);
  answer: [4, 7]
  why: The 9 at place 0 is gone.
spot: One line lends the wrong kind of loan. Which one?
  code:
    fn wipe(row: &mut Vec<i32>) {
        row[0] = 0;
    }
    let mut tides = vec![6, 1];
    wipe(&tides);
  answer: 5
  why: The function wants to change the row, and this loan only looks.
  fixed: wipe(&mut tides);
```

## Many readers or one writer {#int.borrow-rules}

Ten captains can read one chart at the same time. But when somebody takes a pencil to it, the others had better wait. Who sails by a chart that is half redrawn?

That is the [[borrow-rule|rule for all loans]]. At any moment, a value has many readers, or it has one writer. Never both.

Here somebody writes while a reader is still busy:

```rust body id=pencil-too-early error="E0502 cannot borrow `chart` as mutable because it is also borrowed as immutable"
let mut chart = vec![3, 5];
let view = &chart[0];
chart.push(8);
println!("{}", view);
```

`view` points at the first value, and wants to read it in the last line. In between, `push` changes the row. Remember the shelf: when it is full, the values are carried to a longer one. Then `view` would point at a place where nothing stands any more. So the compiler says no.

### When a loan is over

A loan does not last until the closing brace. It [[loan-end|ends after its last use]]. When the readers have looked for the last time, the pencil is free, even if they are still in the room.

```rust body id=readers-first
let mut chart = vec![3, 5];
let me = &chart;
let you = &chart;
println!("{} {}", me[0], you[1]);
chart.push(8);
println!("{:?}", chart);
```

```output
3 5
[3, 5, 8]
```

```widget scene id=chart follows=readers-first
title: Two readers, then a writer
step: A chart with two numbers, and nobody at it.
  line: 1
  row chart 3 5
step: Two readers come in. That is allowed. It could be twenty.
  line: 3
  row chart 3 5
  label me -> chart new
  label you -> chart new
step: Both read. Neither of them is used again below, so both loans end here.
  line: 4
  row chart 3!read 5!read
  label me -> chart read
  label you -> chart read
  screen 3 5
step: Now push gets the pencil, and adds an 8.
  line: 5
  row chart 3 5 8!new
  label me -> chart gone
  label you -> chart gone
step: The writer is done. Whoever looks now sees the new chart.
  line: 6
  row chart 3!read 5!read 8!read
  screen [3, 5, 8]
```

So the cure is often to put the lines in another order. First everybody reads, then somebody writes. If that will not do, end the reading earlier, or give the reader a `clone`.

Two writers at once are refused as well. There is only one pencil. That sounds strict, but it is what makes a loan worth something: while you look at a value, nobody changes it under your nose.

```widget predict id=last-look
prompt: What does this print?
code:
  let mut tides = vec![4];
  let first = &tides[0];
  print!("{} ", first);
  tides.push(9);
  println!("{:?}", tides);
option: 4 [4, 9] (x)
  why: Yes. The loan ends at the print!, so the push is free to write.
option: 4 [4]
  why: The push comes before the last line, so the 9 is in.
option: Nothing, it is an error
  why: It would be, if first were read again below the push.
```

You can now say why Rust refuses a loan, and end the other one sooner. This rule stands behind <<qid:rs_int_08>>, and behind the text that is borrowed in <<qid:rs_exp_04>>.

What this saved you from: a reader who looks at a row that has moved to a longer shelf in the meantime.

```checkpoint
choose: Which loans may a value have at the same time?
  ( ) One reader and one writer | The reader could see a half-changed value.
  ( ) Two writers, if they take turns | At the same time means that they do not take turns.
  (x) Five readers | Yes. Reading disturbs nobody.
choose: When does a loan end?
  (x) After its last use | Yes, and that is often long before the brace.
  ( ) Always at the closing brace | It can last that long, but only if it is used that long.
  ( ) When you give the row back | You do nothing for it. The compiler sees when it is over.
spot: Which line writes while a loan still runs?
  code:
    let mut crew = vec![2, 6];
    let boss = &crew;
    println!("{}", boss[0]);
    crew.push(7);
    println!("{}", boss[1]);
    crew.push(8);
  answer: 4
  why: boss reads once more in line 5, so its loan is not over here.
  why 6: By now boss has looked for the last time.
```

## Instructions on a note {#int.closures}

The harbour takes a toll from the ferry, and Tamsin puts it on top of every fare. She could post a whole job on the board for this. But it is one tiny rule, and only she needs it. So she writes a note and sticks it on her door: "Fare? Plus two."

```rust body id=toll-note
let add_toll = |fare| fare + 2;
println!("{}", add_toll(14));
```

```output
16
```

Such a note is a [[closure]]: a small function that you write down on the spot, and keep in a box. You call it like any function, with round brackets.

```widget anatomy id=toll-pieces
code: let add_toll = |fare| fare + 2;
because: fragment
piece: let add_toll = | the box | A closure is a value, so it can have a name.
piece: \|fare\| | the bars | What goes in. Here the bars do the work of the brackets.
piece: fare + 2 | the sum | What comes out. No return, and no arrow.
piece: ; | the end | The let is done here. The sum runs when you call it.
```

Did you miss the types? A closure rarely needs them. Rust sees how you use it, and works them out. If it cannot, write one behind the name, as in a function: `|fare: i32|`.

### It knows its surroundings

A function on the job board knows only what you hand to it. A note on the door is different. It can use what lies around it:

```rust body id=toll-in-a-box
let toll = 2;
let add_toll = |fare| fare + toll;
println!("{}", add_toll(14));
println!("{}", toll);
```

```output
16
2
```

Nobody has handed the `toll` over. There is no second name between the bars. The closure takes it from the surroundings, and that is called [[capture]]. As a rule, it only borrows what it needs. So `toll` is still there afterwards.

Sometimes a note has to travel, away from the box that it reads. Then it should own its things. A loan would tie it to the box. The word [[move-closure|move]] in front of the bars does that:

```rust body id=packed-note
let list = vec![4, 6, 2];
let things = move || list.len();
println!("{}", things());
```

```output
3
```

The bars are empty here, because nothing goes in. The brackets of the call are empty for the same reason. And `list` has moved into the closure. You cannot use it any more.

```widget scene id=note follows=packed-note
title: The note takes the list along
step: The row belongs to list.
  line: 1
  stack list -> R new
  heap R Vec "values=4, 6, 2" new
step: move packs the ticket into the closure. The closure is the owner now.
  line: 2
  stack list moved
  stack things -> R new
  heap R Vec "values=4, 6, 2"
step: Only the call runs what is behind the bars.
  line: 3
  stack list moved
  stack things -> R read
  heap R Vec "values=4, 6, 2" read
  screen 3
```

```widget spot id=list-has-left
prompt: Which line does the compiler refuse?
code:
  let crew = vec!["Odd", "Juno"];
  let call = move || crew.len();
  println!("{}", call());
  println!("{:?}", crew);
answer: 4
why: move has taken crew into the closure, so the box is empty.
why 3: This closure may be called again and again.
```

### A note for the pot

What are closures good for? You hand them to somebody who has the value and lacks the rule. An `Option` is such a somebody. Its [[option-map|map]] uses your rule on what is in the pot, and hands you a pot with the result. An empty pot stays empty, and your closure does not run. So you can count with a value that may be missing, and need no `match`.

```widget predict id=rule-for-a-pot
prompt: What does this print?
code:
  let full = Some(6);
  let empty: Option<i32> = None;
  println!("{:?} {:?}",
      full.map(|k| k * 2),
      empty.map(|k| k * 2));
option: 12 0
  why: The lids stay on, and None is no 0.
option: Some(12) None (x)
  why: Yes. The rule runs in the full pot only.
option: Some(12) Some(0)
  why: There is nothing to double in an empty pot.
```

```widget cell id=deep-enough
title: Deep enough?
given: let limit = 3.0;
task: Bind a variable named is_deep to a closure. It takes an f64 named m, and says whether m is more than limit.
ctx: fn _q()
closure: f64
start: let is_deep =
key:
  let is_deep =
      |m: f64| m > limit;
accept: let is_deep = |m: f64| -> bool { m > limit };
accept: let is_deep = |m: f64| { m > limit };
accept: let is_deep = |m: f64| limit < m;
accept: let is_deep = |m: f64| -> bool { limit < m };
accept: let is_deep = move |m: f64| m > limit;
accept: let is_deep = |m: f64| if m > limit { true } else { false };
accept: let is_deep = |m: f64| { return m > limit; };
accept: let is_deep = |m: f64| { return m > limit };
accept: let is_deep = |m: f64| { let deep: bool = m > limit; deep };
accept: let is_deep = |m: f64| -> bool { return m > limit; };
accept: let is_deep = |m: f64| if m > limit { return true; } else { return false; };
accept: let is_deep = |m: f64| { if m > limit { return true; } else { return false; } };
accept: let is_deep = |m: f64| { if m > limit { return true } else { return false } };
accept: let is_deep = |m: f64| { if m > limit { return true; } false };
accept: let is_deep = |m: f64| { if m > limit { return true } false };
accept: let is_deep = |m: f64| { if m > limit { return true; } return false; };
accept: let is_deep = |m: f64| { if m > limit { return true } return false };
accept: let is_deep = |m: f64| { return if m > limit { true } else { false }; };
free: deep
reject: let is_deep = |m: f64| m < limit; => structure mismatch
reject: let is_deep = |m: f64| m >= limit; => structure mismatch
reject: let is_deep = m > limit; => structure mismatch
reject: let is_deep = (m: f64) m > limit; => structure mismatch
reject: let is_deep = |m: f64| limit; => structure mismatch
reject: let is_deep = |m: f64| m > limit => missing `;`
reject: let is_deep: bool = |m: f64| m > limit; => holds a closure
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*let\s+limit\b => limit is there already. Start with let is_deep =
coach: \|\s*\(|=\s*\(\s*\| => Rust warns about the outer brackets.
coach: ^\s*(fn|is_deep)\b => Start with the box: let is_deep =
coach: \bmut\b => Leave out mut.
coach: is_deep\s*: => A closure has no type to write there.
coach: =\s*(move\s*)?\(\s*m => A closure has bars, no brackets: |m: f64|
coach: is_deep\s*=\s*m\b => What goes in stands between two bars first.
coach: m\s*<\s*limit|limit\s*>\s*m => That is true in shallow water.
coach: >= => More than limit, so without the =
coach: (?<!\w)!\s*\( => Ask it straight, without the !
coach: limit\s*\| => limit is there already. Only m goes in.
coach: \|\s*m\s*>\s*3 => Take limit from its box.
coach: \|\s*(=>|->)\s*m => No arrow is needed.
coach: limit\s*\}?\s*$ => The let still needs its ; at the end.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: Two bars with m: f64 between them, then the question.
hint: A question with > gives a bool.
says: At 4 metres, it says true. Come on in.
```

You can now write a closure, let it read its surroundings, and let it take its things along with `move`. <<qid:rs_int_08>> wants exactly that, and <<qid:rs_int_10>> has a closure with a captured number. Much later, <<qid:rs_mas_08>> puts a closure in a row.

```checkpoint
choose: What stands between the bars?
  (x) What goes in | Yes, like the parameters of a function.
  ( ) The name of the closure | That stands in front of the =.
  ( ) What comes out | That stands behind the second bar.
predict: What does this print?
  code:
    let step = 5;
    let climb = |m| m + step;
    println!("{}", climb(climb(1)));
  answer: 11
  why: The inner call gives 6, the outer one 11.
choose: What does `move` in front of the bars do?
  ( ) It runs the closure at once | Only a call runs it.
  ( ) It moves the closure to the shed | It is about what it uses.
  (x) It gives the closure the things it uses | Yes. It owns them now.
```

## Walking the row {#int.iterators}

Tamsin walks along the row of pots and looks into each. But she does it in her own way. She takes one step, tells you what she sees, and waits. Only when you say "next" does she take another.

```rust body id=step-by-step
let pots = vec![3, 7];
let mut walk = pots.iter();
println!("{:?}", walk.next());
println!("{:?}", walk.next());
println!("{:?}", walk.next());
```

```output
Some(3)
Some(7)
None
```

`pots.iter()` makes an [[iterator]]: somebody who can walk along the row. `next` asks for one step. The answer is an `Option`, because the row ends at some point. The box needs its `mut`, for the iterator has to remember how far it is.

```widget scene id=walk follows=step-by-step
title: A walk with stops
step: The iterator stands before the first pot, and has done nothing.
  line: 2
  row pots 3 7
  label walk -> pots[0] new
step: The first next shows the 3.
  line: 3
  row pots 3!read 7
  label walk -> pots[1]
  screen Some(3)
step: The second next shows the 7. Behind it, the row ends.
  line: 4
  row pots 3 7!read
  tile walk "at the end" new
  screen Some(7)
step: The third next. Nothing is left.
  line: 5
  row pots 3 7
  tile walk "at the end" read
  screen None
```

### Lazy, and proud of it

An iterator does nothing on its own. Rust people call it [[lazy-iterator|lazy]], and they mean it as a compliment: no step is taken that nobody has asked for.

So who asks? You hardly ever call `next` yourself. You use a method that walks to the end for you, a [[iter-consumer|consumer]]. `count` tells you how many there were. `sum` adds them up. After that, the walk is over, and the iterator is used up. For a second walk, call `iter` again.

```rust body id=walk-and-add
let pots = vec![3, 7];
let walk = pots.iter();
let crabs: i32 = walk.sum();
println!("{}", crabs);
```

```output
10
```

Look at the third line. `sum` could give you several kinds of number, so you have to [[output-annotation|say which one]]. Write the type at the box. The same goes for `collect`, which puts everything in a new row. You will meet it in the next section.

### And the for loop?

A `for` loop is a consumer as well. It calls `next` for you until there is a `None`. So it can walk along a row, and you need no places any more:

```rust body id=for-each-boat
let boats = vec!["Tern", "Gull"];
for boat in &boats {
    println!("{}", boat);
}
println!("{}", boats.len());
```

```output
Tern
Gull
2
```

Mind the `&`. With `for boat in &boats`, the loop only borrows, and the row is still there below. Without it, the loop [[into-iter|takes the row for good]].

```widget spot id=what-kind-of-sum
prompt: Which line does the compiler refuse?
code:
  let tolls = vec![2.5, 5.0, 1.5];
  let coins = tolls.iter().sum();
  println!("{}", coins);
answer: 2
why: sum could give several kinds of number, and nothing here says which.
fixed: let coins: f64 = tolls.iter().sum();
```

```widget predict id=how-many-how-much
prompt: What does this print?
code:
  let fares = vec![1.5, 0.5, 1.5];
  let n = fares.iter().count();
  let all: f64 = fares.iter().sum();
  println!("{} {}", n, all);
option: 3 3.5 (x)
  why: Yes. Three fares, 3.5 coins.
option: 3.5 3
  why: Turn them round. count comes first here.
option: 2 3.5
  why: The second 1.5 counts too.
```

```widget cell id=whole-catch
title: The whole catch
given: let catch = vec![12.5, 8.0, 3.5];
task: Bind a variable named kilos to the sum of catch. Walk along the row with iter.
ctx: fn _q()
start: let kilos
key:
  let kilos: f64 =
      catch.iter().sum();
accept: let kilos: f64 = catch.iter().sum::<f64>();
accept: let kilos: f64 = catch.iter().copied().sum();
accept: let kilos: f64 = catch.iter().cloned().sum();
accept: let kilos: f64 = catch.into_iter().sum();
accept: let walk: _ = catch.iter(); let kilos: f64 = walk.sum();
free: walk
reject: let kilos = catch.iter().sum(); => needs its type here
reject: let kilos: i32 = catch.iter().sum(); => should be `f64`
reject: let kilos: f64 = catch.sum(); => structure mismatch
reject: let kilos: f64 = sum(catch); => structure mismatch
reject: let kilos: f64 = catch.iter().count(); => structure mismatch
reject: let kilos: f64 = catch.iter().sum() => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*let\s+catch\b => catch is there already. Start with let kilos
coach: \bfor\b|\bfold\b => That can do it as well. Here, let sum do the walking.
coach: =\s*\(\s*catch => Rust warns about the outer brackets.
coach: ^\s*(kilos|catch)\b => Start with the box: let kilos
coach: \bmut\b => Leave out mut.
coach: :\s*i32 => The values have a point, so the sum is an f64.
coach: catch\s*\.\s*sum => A row has no sum. First iter, then sum.
coach: =\s*(sum|iter)\b => First catch, then a dot.
coach: \.\s*count => count tells you how many. You want how much.
coach: iter\s*\.|(iter|sum)\s*;?\s*$ => Round brackets go behind iter and behind sum.
coach: ^\s*let\s+kilos\s*= => sum has to know the kind of number: let kilos: f64 =
coach: ^\s*let\b[^;]*sum\s*\(\s*\)\s*$ => The ; at the end is missing.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: The box with its type, then catch, iter and sum, with dots.
hint: Write iter and sum in one line, a dot between them.
says: 24 kilos. Somebody has to carry them.
```

You can now walk along a row, one `next` at a time or all at once. <<qid:rs_int_03>> asks for a sum. The `fold` in <<qid:rs_int_07>> walks in the same way. In <<qid:rs_exp_09>>, you build a walker of your own.

```checkpoint
choose: You write `pots.iter()`, and nothing else. How many pots does it look into?
  (x) None | Yes. It waits until somebody asks.
  ( ) All of them | Only a consumer such as sum walks to the end.
  ( ) The first one | It stands in front of it, and has not looked.
predict: What does this print?
  code:
    let tides = vec![6, 2];
    let mut walk = tides.iter();
    walk.next();
    println!("{:?}", walk.next());
  answer: Some(2)
  why: The first step is taken, but nobody prints it. The second one finds the 2.
fill: The row should still be there after the loop. What is missing?
  code:
    let nets = vec![4, 1];
    for n in [[1]]nets {
        println!("{}", n);
    }
    println!("{}", nets.len());
  blank: & | the sign
  wrong: mut => The loop should only look.
  wrong: * => That one leads from a loan to its value. Here you want to lend.
  why: With the &, the loop only borrows the row.
```

## The same change for each {#int.map}

Every crab pot gets a paper sign with its weight. The weights stand in one row. The signs should stand in another, in the same order. One rule, used on each value: this is what `map` does.

```rust body id=paper-signs
let pots = vec![4, 6];
let signs: Vec<String> = pots
    .iter()
    .map(|p| format!("{}kg", p))
    .collect();
println!("{:?}", signs);
```

```output
["4kg", "6kg"]
```

Read it from left to right. `iter` walks along the row. [[iter-map|map]] uses your closure on each value, and passes on what comes out. `collect` picks up the results and puts them in a new row. `pots` stays as it was. The new row has as many values as the old one, for `map` drops nothing and adds nothing.

```widget scene id=stamp
title: One pot, one sign
step: Two pots, and no signs yet.
  row pots 4 6
step: The closure makes a sign from the 4.
  row pots 4!read 6
  tile "the rule" "4kg" new
step: collect takes the sign, and the 6 has its turn.
  row pots 4 6!read
  row signs "4kg!new" _
  tile "the rule" "6kg" new
step: Both signs are done, in the order of the pots.
  row pots 4 6
  row signs "4kg" "6kg!new"
```

`collect` can fill several kinds of things. So it needs to be told what you want, and `Vec<String>` at the box does that.

### Without collect, nothing

`map` is lazy too. What happens if you forget the `collect`?

```rust body id=nobody-asked warn="unused `Map` that must be used"
let pots = vec![4, 6];
pots.iter().map(|p| p + 1);
println!("{:?}", pots);
```

```output
[4, 6]
```

It builds, and nothing happens. Nobody has asked for the results, so the closure never ran. Rust says so with a warning. Read it, for a forgotten `collect` is soon overlooked.

### What the closure gets

`iter` only lends. So `p` is not a number, but [[closure-reference|a look at one]]. Often you do not notice. For `p + 1` and for a hole in a text, Rust follows the `&` for you. When you compare it with a plain number, it does not:

```rust body id=deep-or-not
let depths = vec![2.5, 4.0];
let deep: Vec<bool> = depths
    .iter()
    .map(|m| *m > 3.0)
    .collect();
println!("{:?}", deep);
```

```output
[false, true]
```

The `*` is the way back. `&` lends a value, and `*` goes from the loan to the value itself. That is called to [[dereference]].

There is a second way, and you will see it often: `|&m| m > 3.0`. Now the bars hold a pattern. It says: here comes an `&` with something behind it, and I call that something `m`. So `m` is the plain number, and you need no `*`. This works with values that copy themselves.

```widget predict id=one-more-each
prompt: What does this print?
code:
  let tides = vec![5, 2, 4];
  let up: Vec<i32> = tides.iter()
      .map(|&t| t - 1)
      .collect();
  println!("{:?}", up);
option: [4, 1, 3] (x)
  why: Yes. Each one gets smaller, and the order stays.
option: [1, 3, 4]
  why: map does not sort. The first stays first.
option: 8
  why: Three values go in, so three come out.
```

```widget cell id=ropes-for-depths
title: Half a metre to spare
given: let depths = vec![2.5, 4.0];
task: Bind a variable named ropes to a new Vec<f64>, with the values of depths, each 0.5 larger.
ctx: fn _q()
start: let ropes: Vec<f64> =
key:
  let ropes: Vec<f64> =
      depths.iter()
          .map(|m| m + 0.5)
          .collect();
accept: let ropes: Vec<f64> = depths.iter().map(|&m| m + 0.5).collect();
accept: let ropes: Vec<f64> = depths.iter().map(|m| *m + 0.5).collect();
accept: let ropes: Vec<f64> = depths.iter().map(|m| 0.5 + m).collect();
accept: let ropes: Vec<f64> = depths.iter().map(|m| m + 0.5).collect::<Vec<f64>>();
accept: let ropes: Vec<_> = depths.iter().map(|m| m + 0.5).collect();
accept: let ropes: Vec<f64> = depths.into_iter().map(|m| m + 0.5).collect();
accept: let ropes: Vec<f64> = depths.iter().copied().map(|m| m + 0.5).collect();
accept: let ropes: Vec<f64> = depths.iter().cloned().map(|m| m + 0.5).collect();
accept: let ropes: Vec<f64> = depths.iter().map(move |m| m + 0.5).collect();
reject: let ropes: Vec<f64> = depths.iter().map(|m| m + 0.5); => structure mismatch
reject: let ropes: Vec<f64> = depths.map(|m| m + 0.5).collect(); => structure mismatch
reject: let ropes = depths.iter().map(|m| m + 0.5).collect(); => needs its type here
reject: let ropes: Vec<f64> = depths.iter().map(m + 0.5).collect(); => structure mismatch
reject: let ropes: Vec<f64> = depths + 0.5; => structure mismatch
reject: let ropes: Vec<f64> = depths.iter().map(|m| m + 0.5).collect() => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*let\s+depths\b => depths is there already. Start with let ropes
coach: ^\s*let\s+\w+[^=|]*=\s*(move\s*)?\|[\s\S]*;\s*let\s+ropes\b => That can work too. Here, write the closure inside the brackets.
coach: \bfor\b => A loop can do it as well. Here, use map and collect.
coach: \|\s*\( => Rust warns about the outer brackets.
coach: ^\s*(ropes|depths)\b => Start with the box: let ropes: Vec<f64> =
coach: \bmut\b => Leave out mut.
coach: \|\s*&?\w+\s*: => Leave out the type between the bars.
coach: depths\s*\.\s*map => A row has no map. First comes iter().
coach: depths\s*[+] => A row has no such sign. Use iter and map.
coach: iter\s*\. => Round brackets go behind iter.
coach: map\s*\(\s*(?!depths|move\s*\|)[^|&\s] => map wants a closure, with its two bars.
coach: \|\s*\{?\s*\*?m\s*[*-] => Larger by 0.5, so add it.
coach: ^(?![\s\S]*([cC]ollect|sum|vec!)) => Nobody asks for the results. What fills a row?
coach: collect\s*;?\s*$ => Round brackets go behind collect.
coach: ^\s*let\s+ropes\s*=(?![\s\S]*::) => collect must be told what to fill: Vec<f64>
coach: ^\s*let\b[^;]*collect\s*\(\s*\)\s*$ => The ; at the end is missing.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: depths, iter(), map with a closure, collect(), and the dots.
hint: Look at the paper signs.
says: 3 metres and 4.5 metres. Nobody gets pulled under.
```

You can now use one rule on a whole row, and get a new row back. This is what <<qid:rs_int_04>> and <<qid:rs_int_10>> are after. <<qid:rs_int_06>> adds up what `map` makes, and in <<qid:rs_mas_10>> two rows go through it together.

```checkpoint
choose: What does `map` do to the row it walks along?
  ( ) It changes each value in it | iter only lends the values, and map makes new ones.
  (x) Nothing | Yes. The results go somewhere else.
  ( ) It uses the row up | The row is still there. It was only borrowed.
fill: Which method puts the results in a new row?
  code:
    let eels = vec![1, 8];
    let up: Vec<i32> = eels.iter()
        .map(|e| e + 3)
        .[[1]]();
  blank: collect | the method
  wrong: sum => That would add them up to one number.
  wrong: push => push adds one value. Here comes a whole walk.
  why: collect walks to the end, and fills a new row.
choose: `d` is a loan of a number, `&f64`. What is `*d`?
  ( ) d times something | That * stands between two values.
  ( ) A second loan | That would be &d.
  (x) The number itself | Yes. The * goes from the loan to its value.
```

## Only the ones that pass {#int.filter}

Small crabs go back into the sea, says the harbour rule. What is left goes to market. Out of a whole row, you want only the values that pass a test.

```rust body id=market-crabs
let sizes = vec![9, 4, 12, 7];
let kept: i32 = sizes.iter()
    .filter(|&&c| c > 6)
    .sum();
println!("{}", kept);
```

```output
28
```

[[iter-filter|filter]] is a sieve. It holds each value against your question. On `true`, the value goes on. On `false`, it stays behind. What comes out at the end is up to the consumer. Here it is a sum: 9, 12 and 7. With `count`, it would be 3.

The pieces fit together as you like. You can put a `map` behind a `filter`: first the sieve, then the signs. Each value goes through the whole chain before the next one has its turn. The row at the start is only borrowed, and keeps its small crabs.

```widget scene id=sieve
title: The sieve
step: Four crabs, and one question for each: more than 6?
  row sizes 9 4 12 7
step: The 9 passes.
  fork "9 > 6?" yes
  row sizes 9!read 4 12 7
  tile "sum so far" 9 new
step: The 4 does not. Back into the water.
  fork "4 > 6?" no
  row sizes 9 4!read 12 7
  tile "sum so far" 9
step: The 12 and the 7 pass as well.
  row sizes 9 4 12!read 7!read
  tile "sum so far" 28 write
```

### Why two of them?

There are two `&` in front of the `c`. This is no "and". It is a loan of a loan.

`iter` lends each value, which makes one `&`. `filter` only wants to ask, and may not keep the value. So it lends you the loan once more, and that is [[double-reference|the second one]]. `map` passes on what it gets, so there one `&` is enough. The pattern `|&&c|` takes both off, and leaves you the plain number.

```widget anatomy id=two-ands
code: .filter(|&&m| m < 2.0)
because: fragment
piece: .filter( | the sieve | It asks about each value.
piece: \|&&m\| | the bars | Two loans come off, and m is a plain number.
piece: m < 2.0 | the question | true lets the value through.
piece: ) | the end | The sieve is done.
```

```widget spot id=one-too-few
prompt: Which line does the compiler refuse?
code:
  let tides = vec![5, 1, 4];
  let high = 3;
  let n: i32 = tides.iter()
      .filter(|&t| t > high)
      .sum();
  println!("{}", n);
answer: 4
why: One & comes off, but there were two. So t is still a loan, and high is a number.
fixed: .filter(|&&t| t > high)
```

```widget predict id=even-moorings
prompt: What does this print?
code:
  let jetty = vec![3, 8, 5, 2];
  for m in jetty.iter()
      .filter(|&&m| m % 2 == 0) {
      print!("{} ", m);
  }
option: 3 5
  why: Those stay behind. Divide them by 2, and 1 is left over.
option: 8 2 (x)
  why: Yes. Both are even, and they keep their order.
option: 2 8
  why: A sieve does not sort.
```

You can now pick values from a row with a question, and you know where the two `&` come from. <<qid:rs_int_05>> and <<qid:rs_int_09>> want to know how many pass.

```checkpoint
choose: What does the closure of `filter` have to give back?
  ( ) The value that you want to keep | filter has the value already. It needs a yes or no.
  (x) true or false | Yes. On true, the value goes on.
  ( ) How many values pass | That is what count does, at the end.
predict: What does this print?
  code:
    let fares = vec![2, 9, 9, 1];
    let odd = fares.iter()
        .filter(|&&f| f % 2 == 1)
        .count();
    println!("{}", odd);
  answer: 3
  why: Both 9s and the 1 are odd.
choose: Why does the closure of `map` get one `&`, and that of `filter` two?
  (x) filter lends what it got once more | Yes. It only asks.
  ( ) filter looks at two values at a time | One value, through two loans.
  ( ) && means "and" | Between two questions, yes. Not here.
```

## Carrying a total along {#int.fold}

Odd walks along the pots with a basket. There are 10 crabs in it, from yesterday. At each pot he tips the catch in and carries the basket on.

```rust body id=basket
let pots = vec![5, 4, 3];
let all = pots.iter().fold(
    10, |basket, &k| basket + k);
println!("{}", all);
```

```output
22
```

[[iter-fold|fold]] takes two things. The first is the start, here the 10 from yesterday. The second is a closure with two parameters: what you carry, and the next value. What the closure gives back is what you carry to the next pot. The `&` stands only in front of the `k`, because the pots are borrowed. The basket is your own. The carried value has a long name, the [[accumulator]]. Often you see it as `acc`. And if a rule needs more room, its closure may have braces, like a function.

```widget scene id=carry follows=basket
title: The basket goes along
step: The start is 10.
  line: 3
  row pots 5 4 3
  box basket i32 10 new
step: At the first pot: 10 + 5.
  line: 3
  row pots 5!read 4 3
  box basket i32 15 write
step: At the second: 15 + 4.
  line: 3
  row pots 5 4!read 3
  box basket i32 19 write
step: At the third: 19 + 3.
  line: 3
  row pots 5 4 3!read
  box basket i32 22 write
step: all gets the basket.
  line: 4
  row pots 5 4 3
  box all i32 22 new
  screen 22
```

Would `sum` not do? For adding up from zero, yes, and then it is the better word. `fold` is for the rest: another start, a product, the largest of all. You choose the start, and you choose the rule. There is nothing magic about it. You could write a `mut` box called `basket`, and a `for` loop that adds to it. `fold` is the same walk, packed into one line, and nothing outside needs to change.

An empty row is no trouble either. Then the start comes out.

```widget predict id=what-stays
prompt: What does this print?
code:
  let depths = vec![4, 9, 6];
  let d = depths.iter()
      .fold(0, |best, &m| {
          if m > best { m }
          else { best }
      });
  println!("{}", d);
option: 19
  why: Nothing is added here.
option: 9 (x)
  why: Yes, the largest.
option: 6
  why: best is 9 already.
```

```widget cell id=fuel-left
title: Is there enough fuel?
given: let trips = vec![10, 15];
task: 50 litres are in the tank, and each trip takes some. Bind a variable named left to what remains. Use fold.
ctx: fn _q()
start: let left = trips.iter()
key:
  let left: i32 = trips.iter()
      .fold(50, |fuel, &t| fuel - t);
accept: let left: i32 = trips.iter().fold(50, |fuel, t| fuel - t);
accept: let left: i32 = trips.iter().fold(50, |fuel, t| fuel - *t);
accept: let left: i32 = trips.into_iter().fold(50, |fuel, t| fuel - t);
accept: let left: i32 = trips.iter().copied().fold(50, |fuel, t| fuel - t);
accept: let left: i32 = trips.iter().fold(50i32, |fuel, &t| fuel - t);
reject: let left = trips.iter().fold(50, |fuel, &t| fuel + t); => structure mismatch
reject: let left = trips.iter().fold(0, |fuel, &t| fuel - t); => structure mismatch
reject: let left = trips.iter().fold(50, |fuel, &t| t - fuel); => structure mismatch
reject: let left = trips.iter().fold(|fuel, &t| fuel - t); => structure mismatch
reject: let left = trips.fold(50, |fuel, &t| fuel - t); => structure mismatch
reject: let left = trips.iter().fold(50, |fuel, &t| fuel - t) => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*let\s+trips\b => trips is there already. Start with let left =
coach: ^\s*let\s+\w+[^=|]*=\s*(move\s*)?\|[\s\S]*;\s*let\s+left\b => That can work too. Here, write the closure inside the brackets.
coach: 50\s*-[^|]*\bsum\s*:: => That can do it as well. Here, use fold.
coach: \bfor\b => A loop can do it as well. Here, let fold do the walking.
coach: \|\s*\( => Rust warns about the outer brackets.
coach: ^\s*(left|trips)\b => Start with the box: let left =
coach: \bmut\b => Leave out mut.
coach: trips\s*\.\s*fold => A row has no fold. First comes iter().
coach: fold\s*\(\s*\| => First the start: 50, and a comma.
coach: fold\s*\(\s*(?!50(i32)?\b)\d => The tank starts at 50.
coach: \|[^|]*\|[^|-]*\+(?!\s*-) => A trip takes fuel.
coach: \|\s*&?\w+\s*\| => It needs two names.
coach: \|\s*(\w+)\s*,\s*&?(\w+)\s*\|\s*\*?\2\s*-\s*\1 => Turn it round: fuel first.
coach: ^\s*let\b[^;]*fold\s*\([^;]*\|[^;]*\|[^;]*\)\s*$ => The ; at the end is missing.
coach: \|[^|]*:[^|]*\| => Leave out the types between the bars.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: fold( 50, a closure with a minus )
hint: Look at the basket.
says: 25 litres left. That gets you home.
```

You can now carry a value along a row, with a start and a rule of your own. <<qid:rs_int_07>> is waiting for one.

```checkpoint
choose: In `fold(10, |basket, &k| basket + k)`, what is the 10?
  ( ) The number of steps | The row decides.
  (x) What you carry at the start | Yes, before the first value.
  ( ) The largest sum that fits | The type sets that limit, not this 10.
predict: What does this print?
  code:
    let legs = vec![2, 3];
    let far = legs.iter()
        .fold(1, |a, &b| a * b);
    println!("{}", far);
  answer: 6
  why: First 1 * 2, then 2 * 3.
choose: The row is empty. What comes out of `fold(7, ...)`?
  (x) 7 | Yes. Nothing changes the start.
  ( ) 0 | The start is yours to choose.
  ( ) A panic | An empty row is no mistake.
```

## Recap {#int.recap}

One chapter ago, `|&&w| w > 0.0` looked like something the tide had washed up. Now you can name every piece of it.

- One value, one owner. A row or a String moves: <<sec:rust:int.ownership|One owner>>.
- Numbers copy themselves, for the rest there is `clone`: <<sec:rust:int.copies|Small things>>.
- `&` lends to read: <<sec:rust:int.borrowing|Lend it to read>>.
- `&mut` lends to change: <<sec:rust:int.exclusive|Lend it to change>>.
- Many readers or one writer: <<sec:rust:int.borrow-rules|The rule>>.
- A closure has bars, and it knows its surroundings: <<sec:rust:int.closures|Instructions on a note>>.
- An iterator waits until you ask: <<sec:rust:int.iterators|Walking the row>>.
- `map` changes, `filter` picks, `fold` carries: <<sec:rust:int.map|map>>, <<sec:rust:int.filter|filter>>, <<sec:rust:int.fold|fold>>.

The Intermediate tier has ten questions on this. Start with <<qid:rs_int_01>>.
