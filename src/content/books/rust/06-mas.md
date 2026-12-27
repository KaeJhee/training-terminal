## The big shed {#mas.box}

You have known Marit's desk and the big shed since your first `String`. Small things lie on the desk. A boat does not. It goes into the shed, and on the desk lies a ticket that says where to find it. It is time for the proper names.

The desk is called the [[stack]]. The boxes of `let` stand there, and their places are free again when their function ends. The shed is the [[heap]]. A thing may be of any size there, and it stays until its owner goes. You have used both all along. The row of a `Vec` and the letters of a `String` lie in the shed.

You can put a single value there too, with a [[box|Box]]. With a capital B, that is a type that keeps one value on the heap. The box in this book's pictures is a variable.

```rust item id=boat
struct Boat {
    seats: i32,
    afloat: bool,
}
```

```rust body id=in-the-shed uses=boat
{
    let b = Box::new(Boat {
        seats: 2,
        afloat: true,
    });
    println!("{}", b.seats);
}
println!("empty again");
```

```output
2
empty again
```

What lies in `b` is an address. The dot follows it for you, so `b.seats` works as always. For the whole value you write `*b`, as you do with a loan. But a `Box` is no loan. It owns the thing, and when `b` goes, the thing goes with it. You never have to clear out the shed yourself.

```widget scene id=shed
title: A ticket and a boat
step: The boat goes into the shed. The ticket stays on the desk.
  stack b -> A new
  heap A Boat seats=2 afloat=true new
step: b.seats follows the address and reads the field.
  stack b -> A read
  heap A Boat seats=2 afloat=true read
  screen 2
step: The brace closes. The ticket goes, and it takes the boat with it.
  stack b gone
  heap A Boat gone
step: Nobody had to clear out the shed.
  tile desk "empty"
  tile shed "empty"
  screen empty again
```

### What is it good for?

Not for quicker reading. With a `Box`, the computer has to take one step more to reach the value. But a ticket is always small, however big the thing behind it. Sometimes that is what you need:

```widget spot id=endless-buoy
title: A buoy on a buoy on a buoy
prompt: The compiler says that a Buoy would be endlessly big. Which line is to blame?
code:
  struct Buoy {
      metres: f64,
      below: Option<Buoy>,
  }
answer: 3
why: Each Buoy would have a whole Buoy inside it. A ticket is small, whatever hangs on it.
why 1: The message points here. But the cure is needed further down.
because: stops elsewhere
fixed: below: Option<Box<Buoy>>,
```

```widget cell id=drop-anchor
title: Into the shed
task: Put the number 12.5 on the heap. Bind a variable named anchor, of type Box<f64>, to its ticket.
key:
  let anchor: Box<f64> =
      Box::new(12.5);
accept: let anchor: Box<f64> = Box::new(12.5_f64);
accept: let anchor: Box<f64> = Box::new(12.5f64);
accept: let anchor: Box<f64> = Box::new(12.50);
accept: let number: f64 = 12.5; let anchor: Box<f64> = Box::new(number);
free: number
reject: let anchor: Box<f64> = 12.5; => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: anchor\b[^=]*=\s*12\.5 => The value goes in through Box::new( )
coach: Box[.:]new => It belongs to the type, so two colons: Box::new
coach: ^\s*anchor\b => Start with let.
coach: \(\s*("|12\s*[,)]) => A number with its point: 12.5
coach: ^\s*let\s+mut\b => Leave out mut.
coach: ^\s*let\s+anchor\b[\s\S]*Box::new\s*\(\s*12\.5\w*\s*\)\s*$ => The ; at the end is missing.
coach: Box::from => That works too. Here, write Box::new.
coach: =\s*new\b|=\s*[Bb]ox\s*\(|\bNew\b => Letter for letter: Box::new( )
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: let, the name, a colon, the type, and then Box::new with the value.
hint: Look at how the boat went in.
says: The anchor is in the shed, and the ticket is on the desk.
```

You can now put a value on the heap, and say what stays on the stack. The next section uses this for <<qid:rs_mas_03>>.

```checkpoint
predict: What does this print?
  code:
    let b = Box::new(4);
    println!("{}", *b + 1);
  answer: 5
  why: *b is the 4 in the shed. 4 + 1 is 5.
choose: `let b = Box::new(4);` What lies in the box of `b`?
  ( ) The 4 | That one lies on the heap.
  (x) An address | Yes, the ticket.
  ( ) Nothing yet | Box::new has done its work already.
choose: What does a `Box` cost?
  (x) One step more to reach the value | Yes. So reading does not get faster.
  ( ) Nothing at all | Somebody has to walk to the shed.
  ( ) You have to clear it out yourself | It goes when its owner goes.
```

## Anything that keeps the promise {#mas.trait-objects}

Marit has bought a siren. At eight in the morning she tests every noise in the harbour, the siren and the gull. One row with all of them in it would be nice.

The promise and the gull are from the last chapter. Only the siren is new:

```rust item id=loud
trait Loud {
    fn times(&self) -> i32 {
        1
    }
    fn call(&self) -> String;
}

struct Gull {
    fish: i32,
}

impl Loud for Gull {
    fn call(&self) -> String {
        let n = self.fish;
        format!("mine: {}", n)
    }
}

struct Siren {
    wails: i32,
}

impl Loud for Siren {
    fn times(&self) -> i32 {
        self.wails
    }
    fn call(&self) -> String {
        String::from("weee")
    }
}
```

Try a plain row first:

```rust body id=two-kinds uses=loud error="E0308 mismatched types"
let row = vec![
    Siren { wails: 2 },
    Gull { fish: 3 },
];
```

A row holds values of one type only, and the first one was a siren. But both have signed the same sheet. So let the row hold tickets:

```rust body id=eight-sharp uses=loud
let a = Siren { wails: 2 };
let b = Gull { fish: 3 };
let row: Vec<Box<dyn Loud>> =
    vec![
        Box::new(a),
        Box::new(b),
    ];
for x in &row {
    print!("{}x ", x.times());
    println!("{}", x.call());
}
```

```output
2x weee
1x mine: 3
```

Things of different types may differ in size. Their tickets do not, and so they fit in one row. The type of that row is a long one. Read it from the inside out:

```widget anatomy id=inside-out
code:
  let row: Vec<Box<dyn Loud>> =
because: fragment
piece: let row: | a variable | It gets its type in writing.
piece: Vec< | the outside | A row. Behind the bracket stands what is in it.
piece: Box< | the middle | A ticket to one thing in the shed.
piece: dyn Loud | the inside | Any type that has signed Loud.
piece: >> | two brackets | One for Box, one for Vec.
piece: = | the sign | The row itself follows.
```

A `dyn Loud` is a [[trait-object|trait object]]. All that is known about it is what it can do. You may call `call` and `times`. You cannot ask for its fish, because it may be a siren.

### Who finds the right call?

With the open types of the last chapter, the compiler settles that before the program runs. Here it cannot, because the row is mixed. So each ticket has a second note on it, which says where the methods of this type are. The program looks there while it runs. That is the `dyn`: dynamic, settled on the way.

```widget scene id=mixed-row
title: Same call, two answers
step: The row holds two tickets, S and G. Behind them lie two types.
  row row S G
  heap S Siren wails=2 new
  heap G Gull fish=3 new
step: The first round. The ticket leads to a siren: its own methods run.
  row row S!read G
  heap S Siren wails=2 read
  heap G Gull fish=3
  screen 2x weee
step: The second round. Now the gull's methods run.
  row row S G!read
  heap S Siren wails=2
  heap G Gull fish=3 read
  screen 1x mine: 3
```

If all values have one type, take `T: Loud`. For a mixed row, take `dyn`. (If you know all the kinds beforehand, an enum can do it too.)

### Notes in a box

A closure has a type too, but one without a name, and each closure that you write has its own. How do you write its type, then? By what it can do. [[fn-trait|Fn]] is a trait, and the round brackets say what goes in:

```rust body id=toll-in-a-box
let toll: Box<dyn Fn(i32) -> i32>
    = Box::new(|n| n + 2);
println!("{}", toll(6));
```

```output
8
```

```widget cell id=safe-to-row
title: A rule in a box
task: Bind a variable named rule, of type Box<dyn Fn(i32) -> bool>, to a box with a closure in it. The closure has one parameter, w, and answers whether w is less than 9.
key:
  let rule: Box<
      dyn Fn(i32) -> bool
  > = Box::new(|w| w < 9);
accept: let rule: Box<dyn Fn(i32) -> bool> = Box::new(|w: i32| w < 9);
accept: let rule: Box<dyn Fn(i32) -> bool> = Box::new(|w| 9 > w);
accept: let rule: Box<dyn Fn(i32) -> bool> = Box::new(|w| w <= 8);
accept: let rule: Box<dyn Fn(i32) -> bool> = Box::new(move |w| w < 9);
accept: let rule: Box<dyn Fn(i32) -> bool> = Box::new(move |w: i32| w < 9);
accept: let rule: Box<dyn Fn(i32) -> bool> = Box::new(|w| !(w >= 9));
accept: let rule: Box<dyn Fn(i32) -> bool> = Box::new(|w| -> bool { w < 9 });
accept: let rule: Box<dyn Fn(i32) -> bool> = Box::new(|w| if w < 9 { true } else { false });
accept: let rule: Box<dyn Fn(i32) -> bool> = Box::new(|w| { if w < 9 { return true; } else { return false; } });
accept: let rule: Box<dyn Fn(i32) -> bool> = Box::new(|w| { if w < 9 { return true } else { return false } });
accept: let rule: Box<dyn Fn(i32) -> bool> = Box::new(|w| { if w < 9 { return true; } false });
accept: let rule: Box<dyn Fn(i32) -> bool> = Box::new(|w| { if w < 9 { return true } false });
accept: let rule: Box<dyn Fn(i32) -> bool> = Box::new(|w| return w < 9);
accept: let rule: Box<dyn Fn(i32) -> bool> = Box::new(|w| match w { 9.. => false, _ => true });
accept: let rule: Box<dyn Fn(i32) -> bool> = Box::new(|w| !(w > 8));
needs: : Box<dyn Fn(i32) -> bool>
closure: i32
reject: let rule: Box<dyn Fn(i32) -> bool> = |w| w < 9; => structure mismatch
reject: let rule = Box::new(|w| w < 9); => dyn
reject: let rule: Box<_> = Box::new(|w| w < 9); => dyn
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ^\s*let\s+\w+[^=|]*=\s*(move\s*)?\|[\s\S]*;\s*let\s+rule\b => That can work too. Here, write the closure inside the brackets.
coach: ^\s*fn\b => A function can go in too. Here, write a closure inside the brackets.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*rule\b => A new box starts with let.
coach: ^\s*let\s+rule\s*=[\s\S]*\bas\s+Box\b => That can work too. Here, write the type at the box.
coach: ^\s*let\s+rule\s*(=|:\s*Box\s*<\s*_\s*>) => Write the type at the box, dyn and all. It is what makes this a dyn.
coach: rule\b[^|]*=\s*(move\s*)?\| => The note goes into the shed: Box::new( )
coach: \|\s*\( => Rust warns about the outer brackets.
coach: Box<\s*Fn => The word dyn stands in front of the trait.
coach: dyn\s+fn => A capital letter: Fn
coach: new\s*\(\s*(w|fn)\b => A closure has bars: |w|
coach: w\s*(>|<=)\s*9 => Less than 9.
coach: ^\s*let\s+mut\b => Leave out mut.
coach: ^\s*let\s+rule\b[\s\S]*Box::new\s*\([\s\S]*\|[\s\S]*\)\s*$ => The ; at the end is missing.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: The type is in the task. After the = comes Box::new with the closure.
hint: Look at toll. Yours answers with a question.
says: At wind 8 it says true. At 9, you stay at home.
```

You can now keep different types in one row, notes too. That is <<qid:rs_mas_03>> and <<qid:rs_mas_08>>.

```checkpoint
choose: `x` is a `Box<dyn Loud>`. When is it settled which `call` runs?
  ( ) While the compiler works | It cannot know what is in there.
  (x) While the program runs | Yes. That is the dyn.
  ( ) Never, all of them run | Only one does.
fill: Which word is missing?
  code:
    trait Wet {}
    struct Kennel {
        dogs: Vec<Box<[[1]] Wet>>,
    }
  blank: dyn | the word
  wrong: impl => That word starts the block where a type signs.
  why: Behind dyn stands a trait.
choose: What does `Fn(i32) -> bool` say?
  (x) It takes an i32 and answers true or false | Yes. That is all it says.
  ( ) It is a function with the name Fn | Fn is a trait.
  ( ) It turns true into a number | Read it along the arrow.
```

## Three keys to one shed {#mas.rc}

One chart lies in the shed, and there are three keys to it. Marit has one, Odd has one, Tamsin has one. Who clears the chart away? The one who hands in the last key.

So far each value had one owner. Sometimes that is one too few. Three parts of a program need the same chart, and nobody knows which one finishes last. For that there is [[rc|Rc]]:

```rust body id=two-keys
use std::rc::Rc;

let marit = Rc::new(
    String::from("chart")
);
let odd = Rc::clone(&marit);
let n = Rc::strong_count(&marit);
println!("{} {}", n, odd);
drop(odd);
let n = Rc::strong_count(&marit);
println!("{} {}", n, marit);
```

```output
2 chart
1 chart
```

The first line is new. `Rc` lives at the address `std::rc::Rc`. With [[use-declaration|use]] you name the address once, and from then on the last part is enough.

`Rc::new` puts its value on the heap, with a number next to it: how many owners there are. `Rc::clone` does not copy the value. It hands out one more key, and the number goes up. When an owner goes, it goes down. At zero the value goes too. That is what the name says: [[reference-count|reference counted]].

`drop` hands in a key before its time. Without that, it happens at the closing brace.

```widget scene id=keys
title: Count the keys
step: One chart, one owner.
  stack marit -> A new
  heap A String text=chart new
  meter owners 1/2
step: A second key. The chart is still the only one.
  stack marit -> A
  stack odd -> A new
  heap A String text=chart
  meter owners 2/2 write
step: Odd hands his in. The chart stays, for Marit has a key.
  stack marit -> A
  stack odd gone
  heap A String text=chart
  meter owners 1/2 write
step: One owner is left.
  stack marit -> A read
  heap A String text=chart read
  meter owners 1/2
  screen 1 chart
step: The program ends. The last key goes, and so does the chart.
  stack marit gone
  heap A String gone
  meter owners 0/2 write
```

### Look, but do not touch

Three people have a key, so nobody may scribble on the chart. The others are reading it. An `Rc` only lets you look.

```widget spot id=scribble
title: On everybody's chart
prompt: Which line does the compiler refuse?
code:
  use std::rc::Rc;
  let log = vec![3, 5];
  let mine = Rc::new(log);
  let yours = Rc::clone(&mine);
  mine.push(8);
answer: 5
why: An Rc only lets you look, because others look at the same row.
why 3: A mut here would not help. It is the Rc that says no.
why 4: Handing out a key is always allowed.
```

There is a type that allows such changes, `RefCell`. The rule stays the same: many readers or one writer. But it is checked while the program runs, and whoever breaks it gets a panic.

And there is one trap. If two `Rc` own each other, neither count ever gets to zero. Both stay in the shed for good. This [[rc-cycle|ring of keys]] is a leak. The cure is a key that does not count. It is called `Weak`.

```widget cell id=a-key-for-you
title: A key for you
given:
  use std::rc::Rc;
  let chart = Rc::new(vec![4, 2]);
task: Bind a variable named mine to one more key to chart. Use Rc::clone.
key:
  let mine: Rc<Vec<i32>> =
      Rc::clone(&chart);
accept: let mine: Rc<Vec<i32>> = std::rc::Rc::clone(&chart);
reject: let mine: i32 = Rc::clone(&chart); => type of `mine`
reject: let mine = Rc::clone(chart); => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*(use\b|let\s+chart\b) => That is there already. Start with let mine =
coach: ^\s*mine\b => A new box starts with let.
coach: clone\s*\(\s*chart => It only looks at the chart: &chart
coach: Rc::new => That builds a second shed. You want a second key.
coach: chart\s*\.\s*clone => That works too. Here, write Rc::clone.
coach: =\s*&?\s*chart\s*;?\s*$ => That makes no second key.
coach: Rc\s*\. => Two colons: Rc::clone
coach: ^\s*let\s+mut\b => Leave out mut.
coach: ^\s*let\s+mine\b[\s\S]*Rc::clone\s*\(\s*&\s*chart\s*\)\s*$ => The ; at the end is missing.
coach: Rc::Clone => clone has a small c.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: let mine = and then the call. In the brackets stands a loan of chart.
hint: Odd got his key in the same way.
says: Two keys now, and still one chart.
```

You can now give one value several owners. <<qid:rs_mas_04>> asks for two of them.

```checkpoint
predict: What does this print?
  given:
    use std::rc::Rc;
  code:
    let a = Rc::new(7);
    let b = Rc::clone(&a);
    let c = Rc::clone(&b);
    let n = Rc::strong_count(&a);
    println!("{}", n);
  answer: 3
  why: a, b and c are three keys to one 7.
choose: What does `Rc::clone` copy?
  ( ) The value | It stays the only one.
  (x) The key | Yes, and it counts one more owner.
  ( ) Nothing at all | You do get something: a way in.
choose: When does the value go?
  ( ) When the first owner goes | The others still need it.
  (x) When the last owner goes | Yes. The count is at zero then.
  ( ) When you call drop once | That hands in one key.
```

## Two rowers {#mas.threads}

With one rower, a boat gets there. With two, it gets there before the soup is cold. If they agree on a few things.

A program can also do two jobs at once. Each line of work is a [[thread]]. `main` is the first, and you can start more:

```rust body id=second-rower
use std::thread;

let tam = thread::spawn(|| 2 + 3);
let mine = 4 * 5;
let hers = tam.join().unwrap();
println!("{} {}", mine, hers);
```

```output
20 5
```

`spawn` starts a thread with a note of what to do. `main` goes on at once and does its own sum. At [[join]] it waits until the other one is done, and gets the answer. It comes in a `Result`, because a thread can panic. Without `join`, `main` may be over first, and then the whole program is, Tamsin's sum included.

### Keys for two

Both may need the same log. Can they share an `Rc`?

```rust body id=rc-abroad error="E0277 `Rc<Vec<i32>>` cannot be sent between threads safely"
use std::rc::Rc;
use std::thread;

let log = Rc::new(vec![3, 5]);
let copy = Rc::clone(&log);
thread::spawn(move || {
    println!("{}", copy.len());
});
```

No, and for a good reason. Two threads might count their keys at the same moment, and one count would get lost. [[arc|Arc]] works like `Rc`, but its counting is safe with many threads. The A stands for atomic: a step that nobody can cut in half.

How did the compiler know? By two traits, [[send-sync|Send and Sync]]. The first says that a value may go to another thread, the second that several may look at it. For most types the compiler signs them by itself. `Rc` has neither.

### One key to the boathouse

An `Arc` only lets you look. To change something together, put it in a [[mutex|Mutex]]. That is a room with a lock and one key. (The braces in the first line fetch two names from one address.)

```rust body id=two-rowers
use std::sync::{Arc, Mutex};
use std::thread;

let trips =
    Arc::new(Mutex::new(4));
let hers = Arc::clone(&trips);
let tam = thread::spawn(move || {
    let mut n =
        hers.lock().unwrap();
    *n += 3;
});
{
    let mut n =
        trips.lock().unwrap();
    *n += 2;
}
tam.join().unwrap();
let n = trips.lock().unwrap();
println!("{}", n);
```

```output
9
```

`lock` waits until the key is free. It answers with a `Result`, for somebody may panic with the key in hand, so `unwrap` opens it. What you get is a guard, here `n`, and `*n` is the value.

As long as the guard is there, you have the key. It goes back when the guard is dropped, at the closing brace, and not at its last use.

That is why `main` has braces of its own in the middle. Without them it would still hold the key while it waits at `join`. Then Tamsin could wait for the key, and `main` for Tamsin. That is a long evening.

```widget scene id=rowers
title: One key, two rowers
step: Both are under way. Who comes first is luck. This is one way it can go.
  lane main "on the way"
  lane tam "on the way" new
step: Tamsin has the key. main has to wait at the door.
  lane main "waits" wait
  lane tam "4 + 3 is 7" write
  expr {*n += 3}
step: Her brace closes, and the lock opens. Now it is main's turn.
  lane main "7 + 2 is 9" write
  expr {*n += 2}
  lane tam "done"
step: main joins her. Only then does it read.
  lane main "reads 9" read
  lane tam "done"
  expr tam.{join()}
  screen 9
```

```widget spot id=may-outlive
title: A loan across the water
prompt: Which line does the compiler refuse?
code:
  use std::thread;
  let log = vec![3, 5];
  let t = thread::spawn(|| {
      println!("{}", log.len());
  });
  t.join().unwrap();
answer: 3
why: This thread only borrows log. For all Rust knows, it lives longer than log does. With move it takes the row along.
why 4: This is where it looks at log. But the note in line 3 is what lacks a word.
fixed: let t = thread::spawn(move || {
```

There is also `std::thread::scope`. It waits for its threads, so those may borrow. And threads can send each other values, through a channel.

One warning. Safe Rust rules out the data race: two threads at one value at the same time, at least one of them writing, and no lock. It does not rule out bad luck. Things can still happen in the wrong order, and two threads can wait for each other for ever.

You can now start a second thread, and share with it. <<qid:rs_mas_05>> asks for the `Arc`.

```checkpoint
predict: What does this print?
  given:
    use std::sync::{Arc, Mutex};
    use std::thread;
  code:
    let m = Mutex::new(0);
    let sum = Arc::new(m);
    let mut team = Vec::new();
    for _ in 0..2 {
        let s = Arc::clone(&sum);
        team.push(thread::spawn(
            move || {
                let mut n =
                    s.lock().unwrap();
                *n += 3;
            }
        ));
    }
    for t in team {
        t.join().unwrap();
    }
    let n = sum.lock().unwrap();
    println!("{}", n);
  answer: 6
  why: Each adds 3 behind the lock, and both have come back. The order does not matter.
choose: What does the A in `Arc` make safe?
  (x) The count of the owners | Yes. The value itself needs a Mutex if it changes.
  ( ) Every change of the value | An Arc alone lets you only look.
  ( ) The order of the threads | That stays a matter of luck.
choose: What does safe Rust rule out?
  ( ) Every wrong order | Who comes first is still luck.
  (x) A data race | Yes. The compiler refuses the program.
  ( ) Two threads that wait for each other | That compiles very well.
```

## Waiting for the tide {#mas.async}

The Tern sits on the mud. Tamsin could stand on the pier and stare at the water. Instead she puts the kettle on and mends a net. She has two hands, not four. She only waits well.

Programs wait a lot too, for a file or for an answer from far away. One thread for each wait would do. But a program with ten thousand visitors has ten thousand waits, and that is a lot of rowers who hold a kettle. So there is a second way, and its word is `async`:

```rust item id=read-depth
async fn read_depth() -> f64 {
    println!("reading");
    3.5
}
```

An [[async-function|async function]] looks almost like any other. Now call it:

```rust body id=forgotten uses=read-depth warn="unused implementer of `Future` that must be used"
read_depth();
println!("home again");
```

```output
home again
```

Nobody was reading. The call has run none of its lines. It only gave you a [[future]], a value that stands for work still to come. The compiler warns you that this one was never used.

What starts it is a dot and the word [[await]]:

```rust body async id=wait-for-it uses=read-depth
let later = read_depth();
println!("nothing yet");
let d = later.await;
println!("{}", d);
```

```output
nothing yet
reading
3.5
```

`.await` says: go on here only when the answer is there. If it has to wait, the whole function steps aside, and others may use the time. Later it goes on at the same place, with all its boxes as they were. In your text it reads like one line after the other.

```widget scene id=tide follows=wait-for-it
title: Nothing, and then a depth
step: The call makes a future. It does no work yet.
  line: 1
  lane page "holds a future"
  lane read_depth "not begun" new
step: The function that called goes on.
  line: 2
  lane page "prints"
  lane read_depth "not begun"
  screen nothing yet
step: The await. Only now does read_depth run.
  line: 3
  lane page "waits" wait
  lane read_depth "runs" write
  screen reading
step: If the depth took a minute, some other future could run meanwhile.
  line: 3
  lane page "waits" wait
  lane read_depth "waits" wait
  lane kettle "its turn" new
step: The answer is there, and the function goes on.
  line: 4
  lane page "has 3.5" read
  lane read_depth "done"
  lane kettle "waits"
  screen 3.5
```

### Who looks after all that?

An `.await` may stand only in something that is `async` itself:

```widget spot id=await-outside
title: In the wrong place
prompt: The compiler stops at line 2. But which line lacks a word?
given:
  async fn read_depth() -> f64 {
      3.5
  }
code:
  fn report() {
      let d = read_depth().await;
      println!("{}", d);
  }
answer: 1
why: report is an ordinary function, and it cannot step aside.
why 2: The await is fine. It stands in the wrong kind of function.
because: stops elsewhere
fixed: async fn report() {
```

And who awaits the outermost one? `main` cannot be `async` by itself. That is the job of an [[async-runtime|async runtime]]. You hand it a future, and it runs that until it is done. When one has to wait, it turns to another. The standard library has none. You take one from a [[crate]], a bundle of Rust code that others can use, and Tokio is a well-known one. We ran the blocks on this page with a very small one, which stays behind the curtain.

```widget cell id=ask-the-depth
title: Wait for the answer
given:
  async fn read_depth() -> f64 {
      3.5
  }
task: You are inside an async function. Call read_depth, wait for its answer, and bind a variable named depth to it.
ctx: fn page()
key:
  let depth: f64 =
      read_depth().await;
accept: let later: _ = read_depth(); let depth: f64 = later.await;
free: later
reject: let depth = read_depth(); => structure mismatch
reject: let depth = await read_depth(); => structure mismatch
reject: let depth: i32 = read_depth().await; => should be `f64`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*async\b => read_depth is there already. Start with let depth.
coach: await\s+read_depth => In Rust it stands behind the call, with a dot.
coach: =\s*read_depth\(\)\s*;?\s*$ => So far you have a future. What gets the answer out?
coach: ^\s*(depth|read_depth)\b => A new box starts with let.
coach: read_depth\s*\. => The call needs its brackets: read_depth()
coach: await\s*\( => await takes no brackets.
coach: \)\s*await => A dot goes in front of await.
coach: :\s*[iu]\d => The answer is an f64.
coach: ^\s*let\s+mut\b => Leave out mut.
coach: ^\s*let\b[\s\S]*\.\s*await\s*$ => The ; at the end is missing.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: let, the name, the call, a dot and the word that waits.
hint: The word stands behind the call.
says: 3.5 metres. Off she goes.
```

You can now write an `async fn`, and wait for one. That is <<qid:rs_mas_01>> and <<qid:rs_mas_02>>.

```checkpoint
choose: `read_depth` is an `async fn` that returns an `f64`. What do you get from `read_depth()`?
  ( ) An f64 | You get that after the await.
  (x) A future | Yes. Work still to come.
  ( ) A thread | Nobody else gets on board.
choose: When do the lines of an `async fn` run?
  ( ) As soon as it is called | The call only makes the future.
  (x) When its future is awaited or given to a runtime | Yes. The call alone starts nothing.
  ( ) When the program ends | Then it is too late.
fill: Which word gets the answer out?
  code:
    async fn tide() -> i32 {
        2
    }
    async fn page() {
        let t = tide().[[1]];
    }
  blank: await | the word
  wrong: async => That word stands in front of fn.
  why: The function goes on when the answer is there.
```

## Past the last lamp {#mas.raw-pointers}

At the end of the pier stands the last lamp. The planks go on behind it. Nobody has checked those. You may go there, but then you test each plank yourself.

A loan with `&` is a checked plank. The compiler makes sure that the thing is there. Sometimes a program needs an address without that promise, for example to talk with a program in another language. That is a [[raw-pointer|raw pointer]]. It may lead to something that is gone, or nowhere at all. A bad one does not look different from a good one.

You make one from a loan, with `as`:

```rust body id=no-unsafe error="E0133 dereference of raw pointer is unsafe"
let depth = 3.5;
let at = &depth as *const f64;
println!("{}", *at);
```

Read `*const f64` as: the address of an `f64`, to look at only. Making it is no problem. The third line is. It wants to see what lies there, and the compiler cannot promise that anything does. So you have to:

```rust body id=past-the-lamp
let depth = 3.5;
let at = &depth as *const f64;
// SAFETY: depth is still there.
unsafe {
    println!("{}", *at);
}
```

```output
3.5
```

An [[unsafe-block|unsafe block]] says: I have checked this myself. A note about what you checked is good custom.

```widget scene id=beyond follows=past-the-lamp
title: An address without a promise
step: A number in its box.
  line: 1
  box depth f64 3.5 new
step: A bare address. Making it is safe: nobody has gone there.
  line: 2
  box depth f64 3.5
  label at -> depth new
step: In the block you may read behind it. That something is there is your word, not the compiler's.
  line: 5
  box depth f64 3.5 read
  label at -> depth read
  screen 3.5
```

### What unsafe is not

It is no switch that turns the checks off. The rules for loans hold inside the braces too. The block only allows a few more actions. Reading behind a raw pointer is one. Moving it along with `add` is another.

If your promise is wrong, anything may happen, and not always at once. So keep such blocks small. Most programs can do without. Some of the library has them inside, `Vec` for one, checked by people who do that all day.

```widget predict id=change-of-address
prompt: What does this print?
code:
  let bow = 2.5;
  let aft = 4.0;
  let mut at = &bow as *const f64;
  at = &aft as *const f64;
  unsafe {
      println!("{}", *at);
  }
option: 2.5
  why: That was the first address. The fourth line puts in another.
option: 4 (x)
  why: Yes. By then, the address in at is that of aft.
option: Nothing, it is an error
  why: Both addresses are good, and the reading stands in its block.
```

```widget cell id=test-the-plank
title: Your word for it
given:
  let depth = 3.5;
  let at = &depth as *const f64;
task: Read the number behind at, and bind a variable named m to it. depth is still there, so you can promise it.
key: let m: f64 = unsafe { *at };
accept: let m: f64; unsafe { m = *at; }
accept: let m: f64; unsafe { m = *at };
accept: let m: f64 = unsafe { at.read() };
accept: let m: f64 = unsafe { std::ptr::read(at) };
reject: let m: i32 = unsafe { *at }; => type of `m`
reject: let m = *at; => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*let\s+(depth|at)\b => That is there already. Start with let m =
coach: ^\s*m\b => A new box starts with let.
coach: unsafe\s*\{\s*let\s+m\b => Then m is gone at the brace. Put the let in front.
coach: ^\s*let\s+m\s*=\s*\*\s*at => Nobody has checked this plank. Say that you did.
coach: ^\s*let\s+mut\b => Leave out mut.
coach: ^\s*let\s+m\b[\s\S]*\bunsafe\s*\{[^;{}]*\}\s*$ => The ; at the end is missing.
coach: unsafe\s*[*(] => The block has braces.
coach: \{\s*\*?\s*at\s*;\s*\} => That ; eats the value.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: let m =, then the block. In its braces: the star and at.
hint: A block can stand on the right of the =.
says: 3.5, and the plank held.
```

You can now make a raw pointer and read behind it, on your word. <<qid:rs_mas_06>> asks for both.

```checkpoint
fill: Which word stands in front of the braces?
  code:
    let n = 7;
    let p = &n as *const i32;
    [[1]] {
        println!("{}", *p + 1);
    }
  blank: unsafe | the word
  wrong: safe => If it were, you would need no word.
  why: The compiler cannot check the address, so you say that you did.
choose: Which step needs no `unsafe`?
  (x) Making a raw pointer from a loan | Yes. An address alone does no harm.
  ( ) Reading behind it | Something has to be there.
  ( ) Moving it along with add | It could leave the row.
choose: What does `unsafe` turn off?
  ( ) The rules for loans | They hold in the block too.
  ( ) All checks | It turns none off.
  (x) Nothing | Yes. It allows a few more actions.
```

## Speaking harbour {#mas.ffi}

Captains from every country call at Pinch. No two of them speak the same language, but all of them know the same few words for the radio.

Programs have that too. Python, C++ and many others can call a function that behaves as in the language C. You can write one in Rust. This is called [[ffi|FFI]], short for foreign function interface.

```rust item id=knots
#[unsafe(no_mangle)]
pub extern "C" fn knots(
    ms: f64
) -> f64 {
    ms * 1.944
}
```

It turns metres a second into knots. The part between the braces is Rust as you know it. The news is all in front of the name:

```widget anatomy id=radio-words
code:
  #[unsafe(no_mangle)]
  pub extern "C" fn knots(
because: fragment
piece: #[unsafe(no_mangle)] | a note to the compiler | Leave the name as it is.
piece: pub | open to others | Other parts of the program may use it.
piece: extern "C" | the radio words | It is called the way C does it.
piece: fn knots( | the head | The rest is as always.
```

The word [[visibility|pub]] is short for public. [[extern-c|extern "C"]] settles how the values travel in and out. That leaves the first line.

### What is in a name?

In a big program, two functions may both be called `knots`, in different places. So the compiler stores each one under a longer name, with letters of its own around it. That is called mangling. A caller from outside looks for `knots`, and does not find it. With [[no-mangle|no_mangle]] the name stays plain.

```widget scene id=radio
title: Calling knots, do you hear me?
step: The name in your text.
  expr fn {knots}
step: The compiler stores it under a longer one. The 5 is the number of letters.
  expr fn {knots}
  tile stored "..5knots.." new
step: Somebody outside calls knots. There is no such name.
  expr {knots(1.0)}
  tile stored "..5knots.."
  tile caller "finds nothing" new
step: The same with no_mangle. The name is plain, and the call gets through.
  expr {knots(1.0)}
  tile stored "knots" write
  tile caller "gets 1.944" write
```

Why does it say `unsafe` there? A finished program is put together from many parts, and some may not even be Rust. If two of them have a plain `knots`, the wrong one may get called. The compiler cannot see all the parts. So once again, it is your word.

```widget spot id=old-attribute
title: From an old book
prompt: This was fine in older editions of Rust. Which line does the compiler refuse today?
code:
  #[no_mangle]
  pub extern "C" fn metres(
      km: f64
  ) -> f64 {
      km * 1000.0
  }
answer: 1
why: Since the 2024 edition you say that you checked the name: #[unsafe(no_mangle)]
why 2: That part has stayed the same.
```

You can now write a function that other languages can call. <<qid:rs_mas_07>> asks for one with an `if` in it.

```checkpoint
fill: Which text stands behind extern?
  code:
    pub extern [[1]] fn half(
        x: f64
    ) -> f64 {
        x / 2.0
    }
  blank: "C" | the text
  wrong: C => It is a text, so it wears quotes.
  why: It is called the way C does it.
choose: What does `no_mangle` keep?
  ( ) The value | It is about the name.
  (x) The name | Yes, as you wrote it.
  ( ) The way it is called | That is extern "C".
choose: Why does `unsafe` stand in that note?
  ( ) The function is slow | It is as fast as before.
  ( ) It reads behind an address | This one only multiplies.
  (x) The compiler cannot see who else uses the name | Yes. That is your word.
```

## Two rows in step {#mas.pairs}

Marit has two lists. One says how many ropes and lamps came in. The other says what one of each costs. She puts a finger on each list, and walks down both at once. For a long list she needs a second person for the coffee.

You could do that with places, `many[i]` and `price[i]`. But then you have to look after the `i`, and after the end of both rows. There is a method for two fingers:

```rust body id=two-fingers
let many = vec![2, 3];
let price = vec![5, 4];
let both = many.iter()
    .zip(price.iter());
for (n, p) in both {
    println!("{} at {}", n, p);
}
```

```output
2 at 5
3 at 4
```

[[iter-zip|zip]] closes two rows like the zip on a jacket. The row in front of the dot gives the left half, and the one in the brackets gives the right half. Each step makes one tuple of them. The pattern `(n, p)` [[tuple-pattern|takes it apart]] at once, so you have two names to work with.

What if one row is longer? Then `zip` stops with the shorter one. It says nothing about it, so check that the rows belong together.

Now multiply each pair, and add everything up. That is what the ropes and lamps cost together. Such a sum is called a [[dot-product|dot product]]. Machine learning does little else all day.

```widget scene id=zip
title: Two fingers, one total
step: Two rows of the same length.
  row many 2 3
  row price 5 4
  tile total "0"
step: The first pair is multiplied.
  row many 2!read 3
  row price 5!read 4
  expr {2} * {5}
  tile total "0"
step: Its product goes into the total.
  row many 2 3
  row price 5 4
  expr 0 + {10}
  tile total "10" write
step: The second pair.
  row many 2 3!read
  row price 5 4!read
  expr {3} * {4}
  tile total "10"
step: Both rows are done.
  row many 2 3
  row price 5 4
  expr 10 + {12}
  tile total "22" write
```

### Which place was that?

For one row and its places there is [[enumerate]]. It gives pairs too: first the place, then the value. The places start at 0, as always.

```rust body id=numbered
let row = ["Tern", "Gull"];
let list = row.iter().enumerate();
for (i, boat) in list {
    println!("{}: {}", i, boat);
}
```

```output
0: Tern
1: Gull
```

```widget cell id=the-bill
title: The bill
given:
  let many = vec![2, 3];
  let price = vec![5, 4];
task: Bind a variable named bill, of type i32. Walk many and price together, with iter on each. Take each pair apart as (n, p), work out n * p + 1, and add it all up. The 1 is for the bag.
key:
  let bill: i32 = many.iter()
      .zip(price.iter())
      .map(|(n, p)| n * p + 1)
      .sum();
accept: let bill: i32 = many.iter().zip(price.iter()).map(|(n, p)| p * n + 1).sum();
accept: let bill: i32 = many.iter().zip(price.iter()).map(|(n, p)| 1 + n * p).sum();
accept: let bill: i32 = many.iter().zip(price.iter()).map(|(n, p)| (n * p) + 1).sum();
accept: let bill: i32 = many.iter().zip(price.iter()).map(|(&n, &p)| n * p + 1).sum();
accept: let bill: i32 = many.iter().zip(price.iter()).map(|(n, p)| *n * *p + 1).sum();
accept: let bill: i32 = many.iter().zip(&price).map(|(n, p)| n * p + 1).sum();
accept: let bill: i32 = many.iter().zip(price).map(|(n, p)| n * p + 1).sum();
accept: let bill: i32 = price.iter().zip(many.iter()).map(|(p, n)| n * p + 1).sum();
accept: let both: _ = many.iter().zip(price.iter()); let bill: i32 = both.map(|(n, p)| n * p + 1).sum();
accept: let bill: i32 = many.iter().zip(price.iter()).map(|(n, p)| p * n + 1).sum();
accept: let bill: i32 = many.iter().zip(price.iter()).map(|(n, p)| 1 + n * p).sum();
accept: let bill: i32 = many.iter().zip(price.iter()).map(|(n, p)| *n * *p + 1).sum();
accept: let bill: i32 = many.iter().zip(price.iter()).map(|x| x.0 * x.1 + 1).sum();
free: both
reject: let bill: i32 = many.iter().zip(price.iter()).map(|n, p| n * p + 1).sum(); => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*let\s+(many|price)\s*=\s*vec => The two rows are there already. Start with let bill.
coach: ^\s*bill\b => A new box starts with let.
coach: \|\s*n\s*,\s*p\s*\| => One pair comes in, so it needs brackets.
coach: let\s+bill\s*= => sum has to know the type: let bill: i32
coach: many\s*\.\s*zip => A row has no zip. First comes iter().
coach: \(\s*p\s*\+\s*1 => That is a bag for each thing.
coach: p\s*\)\s*\.\s*sum => And the 1 for each bag?
coach: f64|1\.0 => All these numbers are whole.
coach: count|collect => Add it up with sum.
coach: ^\s*let\s+mut\b => Leave out mut.
coach: ^\s*let\s+bill\b[\s\S]*\.\s*sum\s*\(\s*\)\s*$ => The ; at the end is missing.
coach: \|\s*\((?![^()]*\)\s*\|) => Rust warns about the outer brackets.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: iter, zip, map with the pair, and sum at the end.
hint: The four steps are iter, zip, map and sum.
says: 24 coins, bags included.
```

You can now walk two rows in step, or one with its places. <<qid:rs_mas_10>> wants a dot product.

```checkpoint
predict: What does this print?
  code:
    let a = [1, 2, 3, 4];
    let b = [10, 20];
    let c = a.iter()
        .zip(b.iter());
    println!("{}", c.count());
  answer: 2
  why: zip stops with the shorter row.
choose: `enumerate` gives pairs. Which half is the place?
  (x) The first | Yes, and it counts from 0.
  ( ) The second | That is the value itself.
  ( ) It depends on the row | It is the same for every row.
fill: Take the pair apart. What stands between the bars?
  code:
    let a = [1, 2];
    let b = [3, 4];
    let c: Vec<i32> = a.iter()
        .zip(b.iter())
        .map(|[[1]]| x + y)
        .collect();
  blank: (x, y) | the pattern
  wrong: x, y => Then it would be two values. One tuple comes in.
  why: The pattern gives each half a name.
```

## The highest tide {#mas.largest}

Marit has written down how high the tide came each day. Which day was the worst? For whole numbers you write `.max()` behind `.iter()`. For numbers with a point:

```rust body id=no-order error="E0277 the trait bound `f64: Ord` is not satisfied"
let tides: Vec<f64> =
    vec![2.5, 4.0, 3.5];
let top = tides.iter().max();
```

What has Rust got against a point? Among the values of `f64` there is one odd fish, called [[nan|NaN]], "not a number". It comes out when a sum makes no sense, such as `0.0 / 0.0`. NaN is not more than 3, not less than 3, and not equal to anything. It is not even equal to itself.

So not every two values of this type have an order. `max` insists on that. The trait is called `Ord`, and `f64` has only the weaker `PartialOrd`. So that is what is partial about it.

### Bring your own order

With [[max-by|max_by]] you say yourself how two values are compared:

```rust body id=highest
let tides: Vec<f64> =
    vec![2.5, 4.0, 3.5];
let top = tides.iter().max_by(
    |a, b| a.total_cmp(b)
);
println!("{:?}", top);
```

```output
Some(4.0)
```

The closure gets two values. [[float-ordering|total_cmp]] says which one comes first. It knows a place for every `f64`, even for NaN: at one of the two ends. So if there may be a NaN in your row, look for it first, with `is_nan`. And write the type of the row, or Rust does not know where to look for `total_cmp`.

Why the `Some`? The row could be empty, and then there is no highest tide. So the answer is an `Option`.

```widget scene id=contest
title: The best so far
step: The first tide is the best so far.
  row tides 2.5!read 4.0 3.5 4.0
  tile best "2.5, place 0" new
step: 4.0 is more, so it takes over.
  row tides 2.5 4.0!read 3.5 4.0
  tile best "4.0, place 1" write
step: 3.5 is less. Nothing changes.
  row tides 2.5 4.0 3.5!read 4.0
  tile best "4.0, place 1"
step: Again a 4.0. With two equal values, max_by takes the later one.
  row tides 2.5 4.0 3.5 4.0!read
  tile best "4.0, place 3" write
```

And which day was it? Put `enumerate` in front. Then each value brings its place along, as a pair. In the closure you compare the second halves, `a.1` with `b.1`. From the winner you keep the first half.

In older programs you will often see `partial_cmp`. It answers with an `Option`, and that is `None` if a NaN is in the game:

```widget spot id=odd-fish
title: One bad reading
prompt: This compiles. At which line does it stop when it runs?
code:
  let t = [2.5, f64::NAN, 4.0];
  let m = t.iter().max_by(|a, b| {
      a.partial_cmp(b).unwrap()
  });
  println!("{:?}", m);
answer: 3
why: 2.5 and NaN have no order, so there is a None, and unwrap panics. total_cmp does not stop, but NaN may win. So look for it first.
why 1: A NaN may lie in a row. It does no harm there.
fixed: a.total_cmp(b)
```

You can now find the largest number with a point, and its place. <<qid:rs_mas_09>> is where all this comes together.

```checkpoint
choose: Why is `max` refused for `f64`?
  ( ) Points are not exact enough | They can be compared all the same.
  (x) NaN has no place in the order | Yes, and one odd value is enough.
  ( ) f64 is too big for it | Its size does not matter.
choose: What does `max_by` give for an empty row?
  ( ) 0 | A 0 could be a real tide.
  ( ) It panics | It has a better answer than that.
  (x) None | Yes. There is no largest value.
predict: What does this print?
  code:
    let t: Vec<f64> =
        vec![1.5, 3.5, 2.5];
    let m = t.iter().max_by(
        |a, b| a.total_cmp(b)
    );
    println!("{:?}", m);
  answer: Some(3.5)
  why: The largest is 3.5, and max_by puts it in a Some.
```

## Recap {#mas.recap}

You are past the last lamp, and still dry.

- A Box keeps one value on the heap: <<sec:rust:mas.box|The big shed>>.
- `dyn` lets types mix: <<sec:rust:mas.trait-objects|Anything that keeps the promise>>.
- An Rc counts its owners: <<sec:rust:mas.rc|Three keys to one shed>>.
- Threads share an Arc, and take turns at a Mutex: <<sec:rust:mas.threads|Two rowers>>.
- Calling an `async fn` only makes a future: <<sec:rust:mas.async|Waiting for the tide>>.
- `unsafe` is your word: <<sec:rust:mas.raw-pointers|Past the last lamp>> and <<sec:rust:mas.ffi|Speaking harbour>>.
- `zip` stops with the shorter row: <<sec:rust:mas.pairs|Two rows in step>>.
- `max_by` compares in your way: <<sec:rust:mas.largest|The highest tide>>.

The Master tier has ten questions, from <<qid:rs_mas_01>> to <<qid:rs_mas_10>>.

This was the last page. You began with one line that prints. Now you can read and write the Rust this track asks for.

We left out macros of your own, programs in many files, tests, const generics, `Pin`, streams, inline assembly, and writing an async runtime. The official book, "The Rust Programming Language", is free and covers most of these. You can read it now. The Rust crab is called Ferris. Ours are its cousins.

Marit has you in the log, in ink. The tide will be back.
