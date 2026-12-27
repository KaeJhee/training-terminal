## Putting words on the screen {#beg.printing}

A shop puts a sign in its window. A program puts its sign on the screen.

To [[print]] something, Rust has a tool with a `!` at its end.

```rust program id=sign
fn main() {
    println!("Open");
    println!("{}", 2 + 3);
}
```

```output
Open
5
```

The curly brackets are an empty place. The number behind the comma goes in there.

```widget anatomy id=sign-line
code: println!("{}", 5);
piece: println! | the name | Says what to do: show a line.
piece: ("{}", 5) | the brackets | A text with an empty place, and what goes in.
piece: ; | the semicolon | The end of the line.
```

```widget cell id=own-sign
title: Write your own sign
task: Show the word Closed on a line of its own.
key: println!("Closed");
reject: print("Closed"); => structure mismatch
coach: ^\s*print\( => Rust wants println with a ! behind it.
miss: The name, a !, brackets, a text and a semicolon.
output: Closed
```

You can now put words and sums on the screen.

```checkpoint
predict: What does this print?
  code: println!("{} jars", 2 * 2);
  answer: 4 jars
  why: The answer 4 goes in the empty place.
fill: Fill the gap so that the screen shows 9.
  code: [[1]]("{}", 4 + 5);
  blank: println! or print! | the name
  why: The ! belongs to the name.
```

## Who owns the jar {#beg.variables}

A jar can stand in one kitchen only. If you give it away, you have it no more.

A [[variable]] is a name for a value, and it owns that value:

```rust body id=jars
let jam = String::from("plum");
let shelf = jam;
println!("{shelf}");
```

```output
plum
```

```widget scene id=jam-moves follows=jars
title: The jam moves
step: The name jam owns the text.
  line: 1
  stack jam -> A new
  heap A String text=plum new
step: Now shelf owns it. The old name has nothing any more.
  line: 2
  stack jam moved
  stack shelf -> A new
  heap A String text=plum
step: The text is still there, so it can be shown.
  line: 3
  stack jam moved
  stack shelf -> A read
  heap A String text=plum
  screen plum
```

The compiler watches this for you:

```rust body id=gone error="E0382 borrow of moved value"
let jam = String::from("plum");
let shelf = jam;
println!("{jam} {shelf}");
```

Some mistakes only show while the program runs. Rust calls that a panic:

```rust body id=empty-shelf error="called `Option::unwrap()` on a `None` value"
let shelf: Vec<i32> = Vec::new();
println!("looking");
let jar = shelf.first().unwrap();
println!("{jar}");
```

```output
looking
```

```rust item id=label
fn label(jam: &str) -> String {
    format!("jar of {jam}")
}
```

```rust body id=use-label uses=label
println!("{}", label("fig"));
```

```output
jar of fig
```

```rust danger id=unused warn="unused variable"
let spare = 3;
```

A box can be emptied too:

```rust body id=boxes
let jam = String::from("plum");
let shelf = jam;
```

```widget scene id=box-moves follows=boxes
title: One box is empty now
step: The box jam holds a text.
  box jam String "plum" new
step: The text moved to shelf. The box jam stays, without a value.
  box jam String ? moved
  box shelf String "plum" new
```

```widget cell id=closure
title: A small helper
task: Make a closure named twice. It takes a number m and gives back m times 2.0.
key: let twice = |m: f64| m * 2.0;
closure: f64
reject: let twice = |m: f64| m * 3.0; => mismatch
reject: let twice: f64 = |m: f64| m * 2.0; => holds a closure
coach: ^\s*twice => Start the line with let.
miss: let, the name, an equals sign, |m: f64| and then the sum.
```

A lazy change does nothing, and Rust says so:

```rust body id=lazy warn="must be used"
let jars = vec![1, 2];
jars.iter().map(|n| n + 1);
println!("{}", jars.len());
```

```output
2
```

Some functions wait. You call them inside another one that may wait too:

```rust item id=stir
async fn stir() -> i32 {
    println!("stirring");
    7
}
```

```rust body async id=wait-for-it uses=stir
let later = stir();
println!("nothing yet");
println!("{}", later.await);
```

```output
nothing yet
stirring
7
```

```widget cell id=lend
task: Make a variable named lid that holds 6.
key: let lid = 6;
accept: let lid: i32 = 6;
reject: let lid = 7; => structure mismatch
coach: ^\s*lid\s*= => Start the line with let.
miss: let, the name, an equals sign, the number and a semicolon.
says: The name lid leads to 6 from now on.
```

```widget predict id=order
title: Which one wins?
prompt: What does this print?
code:
  let mut pans = 1;
  pans += 6;
  println!("{pans}");
option: 1
  why: That was the first value.
option: 7 (x)
  why: Yes. 6 is added to 1.
```

```widget spot id=no-mut
prompt: Which line has the mistake?
code:
  let pans = 3;
  pans = 4;
  println!("{pans}");
answer: 2
why: A name keeps its first value, unless you say mut.
```

You can now say who owns a value.

```checkpoint
choose: What happens to the old name after a move?
  ( ) It still owns the value too | A value has one owner.
  (x) You cannot use it any more | Yes. The new name owns the value.
spot: Which line has the mistake?
  code:
    let pots = 2;
    println!("{}", pot);
  answer: 2
  fixed: println!("{}", pots);
  why: The name is pots, with an s.
```
