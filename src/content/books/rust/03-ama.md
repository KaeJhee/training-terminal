## Rows that grow {#ama.growing}

At low water, Juno climbs down to the crab pots and empties them, one after the other. How many crabs are in each? She writes the numbers in a row. But nobody can tell her how many numbers there will be. So the row starts empty, and it grows.

```rust body id=juno-counts
let mut pots = Vec::new();
pots.push(4);
pots.push(6);
println!("{:?}", pots);
```

```output
[4, 6]
```

`Vec::new()` makes an [[empty-vec|empty row]], and `pots` is its box. Read the two colons as "of": the `new` of `Vec`. No row is there yet that you could ask, so you ask the type itself. A function that belongs to a type and stands behind its `::` is called an [[associated-function|associated function]].

In the next line, there is a row. Now you can talk to it: "pots, take a 4." The [[dot-operator|dot]] says whom you mean. A function that you call on a value, with a dot, is a [[method]]. You know the dot from tuples, where `buoy.1` fetched a value. With round brackets behind the name, it calls a method instead.

[[vec-push|push]] puts one value at the end of the row. That changes the row, so the box needs its `mut`. A row from `vec!` can grow in the same way.

And the type? An empty row does not show what it is meant for. Here the first `push` gives it away: whole numbers. When nothing gives it away, write it down yourself, as in `let pots: Vec<i32> = Vec::new();`.

```widget spot id=closed-row
title: The lid again
prompt: Which line does the compiler refuse?
code:
  let nets = vec![2];
  let mut ropes = vec![7];
  ropes.push(1);
  nets.push(4);
answer: 4
why: nets was made without mut, and push would change its row.
why 3: ropes has its mut, so it may grow.
```

### When the shelf is full

The values of a row stand side by side on a shelf, and a shelf has an end. How does a full one take one more?

```widget scene id=grow
title: A full shelf takes one more
step: A row without values. It has no shelf yet, and needs none.
  tile pots "an empty row" new
step: The first push brings a shelf. The 4 goes first.
  row pots 4!new _
  meter places 1/2
step: The 6 goes behind it. Now the shelf is full.
  row pots 4 6!new
  meter places 2/2
step: Here comes a 2. Rust takes a longer shelf and carries the values over.
  row pots 4!read 6!read
  row longer 4!new 6!new _ _
step: Now there is room for the 2. The old shelf goes.
  row pots 4 6 2!new _
  meter places 3/4
```

Rust does this for you. How much room it takes is not promised, so the shelves in the picture are ours. Keep one thing in mind, though. After a `push`, the values may stand somewhere else. In the next chapter, that will matter.

```widget predict id=two-more
prompt: What does this print?
code:
  let mut trips = vec![3];
  trips.push(8);
  trips.push(5);
  println!("{:?}", trips);
option: [5, 8, 3]
  why: Each push goes to the end.
option: [8, 5]
  why: The 3 was there first, and it stays.
option: [3, 8, 5] (x)
  why: Yes, in the order of the lines.
```

```widget cell id=two-pots-more
title: Two more pots
given: let mut pots = vec![4];
task: Two more pots come up. Put 6 at the end of pots, and then 2.
ctx: fn _q()
start: pots
key:
  pots.push(6);
  pots.push(2);
accept: pots.extend([6, 2]);
accept: pots.extend(vec![6, 2]);
accept: pots.append(&mut vec![6, 2]);
accept: pots.insert(1, 6); pots.insert(2, 2);
accept: pots.extend(&[6, 2]);
accept: pots.extend_from_slice(&[6, 2]);
accept: for k in [6, 2] { pots.push(k); }
reject: pots.push(6, 2); => structure mismatch
reject: pots.push(2); pots.push(6); => structure mismatch
reject: pots::push(6); pots::push(2); => structure mismatch
reject: pots[1] = 6; pots[2] = 2; => structure mismatch
reject: push(6); push(2); => structure mismatch
reject: pots.push(6); pots.push(2) => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ^\s*let\b => Start with the name of the row.
coach: ::\s*push => pots is a value, so it takes a dot.
coach: (^|;)\s*push => Whom do you mean? pots, then a dot.
coach: pots\s*\[ => That place does not exist yet. Use push.
coach: push\s*(=|\[|\d) => The value goes in round brackets.
coach: push\s*\([^()]*, => push takes one value at a time.
coach: pots\s*\+ => A row has no such sign. Use push.
coach: ^\s*pots\s*= => An = gives pots a new value. Let the old row grow, with push.
coach: "\s*\d => No quotes.
coach: push\s*\(\s*2\s*\)[\s\S]*push\s*\(\s*6 => First the 6, then the 2.
coach: \)\s*(\n\s*)?pots => The first line needs its own ;
coach: ^\s*pots\s*\.\s*push\s*\(\s*6\s*\)\s*;?\s*$ => Now the 2, on a line of its own.
coach: push\s*\(\s*2\s*\)\s*$ => Only the last ; is missing.
miss: Two lines: pots, a dot, push, one value.
hint: Look below Vec::new().
says: Three pots in the row: 4, 6 and 2.
```

You can now start with an empty row, let it grow, and tell `::` from the dot. That is what <<qid:rs_ama_01>> asks for. In <<qid:rs_int_02>>, a function does the pushing.

```checkpoint
choose: What stands in front of `::`, and what in front of the dot?
  (x) A type, and then a value | Yes. Vec::new(), but pots.push(6).
  ( ) A value, and then a type | It is the other way round.
  ( ) It is a matter of taste | At Vec::new() there is no value yet, only the type.
predict: What does this print?
  code:
    let mut eggs = Vec::new();
    eggs.push(8);
    eggs.push(1);
    eggs.push(8);
    println!("{:?}", eggs);
  answer: [8, 1, 8]
  why: Three pushes, three values, one 8 at each end.
choose: Where does `push` put the new value?
  ( ) At the start | The others would have to move up.
  (x) At the end | Yes, behind the last one.
  ( ) In the place of the last value | Nothing is replaced.
```

## How many, and the last one {#ama.counting}

Every evening, Marit walks along the jetty and counts. She has never lost a mooring. Rust can count a row too:

```rust body id=four-moorings
let jetty = vec![3, 0, 7, 1];
println!("{}", jetty.len());
```

```output
4
```

[[length|len]] is short for length. It is a method, so it stands behind a dot. Its round brackets are empty, because it needs nothing from you. They stay all the same: without them, there is no call.

`len` counts the values. It does not add them up, and a 0 counts like any other. If you only want to know whether a row is empty, ask `jetty.is_empty()`. The answer is a `bool`.

### The last place

Places start at 0. So the last place is always one below the length:

```rust body id=far-end
let jetty = vec![3, 0, 7, 1];
let end = jetty.len() - 1;
println!("{}", jetty[end]);
```

```output
1
```

```widget scene id=last-place follows=far-end
title: Four values, last place 3
step: Four values, at the places 0 to 3.
  line: 1
  row jetty 3 0 7 1
step: len gives 4, and 1 less is 3. That goes into end.
  line: 2
  row jetty 3 0 7 1
  box end usize 3 new
step: Place 3 is the last one, and it holds a 1.
  line: 3
  row jetty 3 0 7 1!read
  box end usize 3 read
  screen 1
```

You could count by hand and write `jetty[3]`. That works until somebody adds a mooring.

### A type for counting

`end` is not an `i32`. `len` hands you a [[usize]], which you say as "you size". Rust uses this type for counts and places. It holds whole numbers from 0 upwards, and nothing below. Who has minus two boats?

A place in square brackets must be a `usize` too. A plain number like the 2 in `jetty[2]` becomes one by itself. A box that is an `i32` does not:

```widget spot id=wrong-kind-of-place
prompt: Which line does the compiler refuse?
code:
  let pots = vec![4, 6, 2];
  let place: i32 = 1;
  println!("{}", pots[place]);
answer: 3
why: A place has to be a usize, and this box holds an i32.
why 2: The box itself is fine.
fixed: println!("{}", pots[place as usize]);
```

You know `as` from the crabs and the plates. Making `place` a `usize` in the first place is better still.

### One less than nothing

What is the last place of an empty row?

```rust body id=none-minus-one error="attempt to subtract with overflow"
let pots: Vec<i32> = Vec::new();
println!("counting");
println!("{}", pots.len() - 1);
```

```output
counting
```

The length is 0. One less would be below 0, and a `usize` [[usize-underflow|cannot go there]]. So the program is built, and then it stops halfway. That happens in the build in which you try things. A release build normally goes on, with a giant number, and that is no better.

So look first: `if pots.len() > 0`. A friendlier way comes in <<sec:rust:ama.first>>.

```widget predict id=count-the-eels
prompt: What does this print?
code:
  let eels = vec![9, 2, 5, 8, 0];
  let end = eels.len() - 1;
  println!("{} {}", end, eels[end]);
option: 5 0
  why: Five values, but end is one less.
option: 4 0 (x)
  why: Yes. Five values, last place 4, and a 0 stands there.
option: 4 8
  why: The 8 stands at place 3. Count from 0.
```

```widget cell id=last-pot
title: The last pot
given: let pots = vec![4, 6, 2];
task: Bind a variable named last to the last value of pots. Let len find the place, so that a longer row works too.
ctx: fn _q()
start: let last =
key:
  let last: i32 =
      pots[pots.len() - 1];
accept: let end: usize = pots.len() - 1; let last: i32 = pots[end];
accept: let place: usize = pots.len() - 1; let last: i32 = pots[place];
accept: let n: usize = pots.len(); let last: i32 = pots[n - 1];
accept: let len: usize = pots.len(); let last: i32 = pots[len - 1];
accept: let last_place: usize = pots.len() - 1; let last: i32 = pots[last_place];
accept: let last_index: usize = pots.len() - 1; let last: i32 = pots[last_index];
accept: let i: usize = pots.len() - 1; let last: i32 = pots[i];
accept: let last: i32 = pots[pots.len() - 1usize];
accept: let index: usize = pots.len() - 1; let last: i32 = pots[index];
accept: let idx: usize = pots.len() - 1; let last: i32 = pots[idx];
accept: let position: usize = pots.len() - 1; let last: i32 = pots[position];
accept: let length: usize = pots.len(); let last: i32 = pots[length - 1];
accept: let size: usize = pots.len(); let last: i32 = pots[size - 1];
reject: let last = pots[2]; => structure mismatch
reject: let last = pots[pots.len()]; => structure mismatch
reject: let last = pots.len() - 1; => structure mismatch
reject: let last = pots[len - 1]; => structure mismatch
reject: let last = pots[len(pots) - 1]; => structure mismatch
reject: let last = pots[-1]; => structure mismatch
reject: let last = pots[pots.len() - 1] => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*let\s+pots\b => pots is there already. Leave that line out.
coach: ^\s*let\s+(?!last\b)\w+\s*=[^;]*len\s*\(\s*\)[^;]*;\s*let\s+last\s*= => A second box may work. Name it end, and put pots.len() - 1 in it.
coach: \.\s*get\s*\( => Square brackets fetch the value itself.
coach: =\s*\(\s*pots|\[\s*\( => Rust warns about the outer brackets.
coach: ^\s*last\b => A new box starts with let.
coach: \bmut\b => Leave out mut.
coach: \[\s*2\s*\] => Right today. Let len find the place.
coach: \[\s*-\s*1 => No place is below 0. Start from pots.len()
coach: len\s*\(\s*pots|\bpots\s*\.\s*len\b(?!\s*\()|\[\s*len\b|=\s*len\b|\.\s*(length|size|count)\b => Write pots.len()
coach: \.\s*len\s*\(\s*\)\s*\]\s*-\s*1 => The - 1 goes inside the square brackets.
coach: \[\s*pots\s*\.\s*len\s*\(\s*\)\s*\] => That is one step past the end.
coach: =\s*pots\s*\.\s*len\s*\(\s*\)\s*-\s*1\s*;?\s*$ => That is the place. Now fetch the value there.
coach: pots\s*\(\s*pots => A place goes in square brackets.
coach: \.\s*(last|first)\b => Here, use len.
coach: ^\s*let\b[^;]*\[[^;]*\]\s*$ => The ; at the end is missing.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: From left to right: pots, [, the length minus 1, ].
hint: Look at the program with end in it. Put its two let lines together in one.
says: It is 2 today. With more pots, it is still the last one.
```

You can now count a row, reach its last value, and tell a `usize` from an `i32`. Go and count in <<qid:rs_ama_03>>. The function in <<qid:rs_int_01>> hands a length back.

```checkpoint
predict: What does this print?
  code:
    let nets = vec![0, 0, 5];
    println!("{}", nets.len());
  answer: 3
  why: Three values. What they are does not matter.
choose: Which type does `len()` give you?
  ( ) i32 | Close, but an i32 can be below 0.
  (x) usize | Yes, the type for counts and places.
  ( ) f64 | Nobody has half a mooring.
choose: `pots` is empty, and you are trying out your program. What does `pots.len() - 1` do?
  ( ) It gives -1 | A usize has nothing below 0.
  ( ) It gives 0 | Rust does not round up for you.
  (x) It stops the program | Yes. Only a release build normally goes on, with a giant number.
```

## Text of your own {#ama.strings}

HARBOUR OFFICE, says the sign above Marit's door, in white paint. It has said so for forty years. Below it hangs a slate, and there the text changes all day.

Rust has both kinds.

```rust body id=paint-and-slate
let sign = "Office";
let mut slate =
    String::from("Fog");
slate.push_str(" till noon");
println!("{}: {}", sign, slate);
```

```output
Office: Fog till noon
```

A text in quotes is the paint. It is a part of the program, and you may only read it. Its type is `&str`, as you know.

A [[owned-string|String]], with a capital S, is the slate: a text of your own, which can grow. `String::from` makes one out of a text in quotes. There is the `::` again, because `from` belongs to the type. You can also write `"Fog".to_string()`. That is [[to-string|another way]] to the same thing.

[[push-str|push_str]] adds a text at the end, as `push` adds a value to a row. It puts no space in between, so bring your own.

### The desk and the big shed

Where does a text go while it grows? Think of Marit's desk. It is tidy, and everything on it has a fixed size. Your boxes stand there. A thing that may grow is kept in the big shed behind the office. On the desk lies only a ticket, which says where to look. A row works in the same way.

```widget scene id=chalk follows=paint-and-slate
title: On the desk, and in the shed
step: sign only says where the painted text is.
  line: 1
  stack sign "in the program" new
step: String::from puts a text in the shed, and its ticket on the desk.
  line: 3
  stack sign "in the program"
  stack slate -> S new
  heap S String text=Fog new
step: The text grows in the shed. On the desk, there is still one ticket.
  line: 4
  stack sign "in the program"
  stack slate -> S
  heap S String "text=Fog till noon" write
step: println! follows the ticket to the text.
  line: 5
  stack sign "in the program" read
  stack slate -> S read
  heap S String "text=Fog till noon" read
  screen Office: Fog till noon
```

In the picture, the two places have their proper names already. The last chapter explains them.

A `&str` and a `String` are two types, and Rust does not mix them up:

```widget spot id=paint-is-no-slate
prompt: Which line does the compiler refuse?
code:
  let ferry: &str = "Tern";
  let bay: String = "Gull";
  println!("{} {}", ferry, bay);
answer: 2
why: The quotes give a &str, and the box wants a String.
fixed: let bay = String::from("Gull");
```

### Building a text

[[format-macro|format!]] works like `println!`, holes and all. But it shows nothing. It hands you the finished text, as a `String`:

```rust body id=next-tide
let hour = 6;
let note =
    format!("tide at {}", hour);
println!("{}", note);
```

```output
tide at 6
```

### How long is a text?

A text has a `len` too, but it does not count letters. It counts bytes, the small pieces in which a computer keeps things. A plain letter such as `a` takes one. Others take two, three or four. This way of writing texts down is called [[utf-8|UTF-8]], and it has room for nearly every script, and even for crabs.

```widget predict id=one-letter
prompt: What does this print?
code: println!("{}", "é".len());
option: 1
  why: It is one letter to you. But len counts bytes.
option: 2 (x)
  why: Yes. This é takes two bytes.
option: Nothing, it is an error
  why: A text in quotes has a len as well.
```

```widget cell id=open-sign
title: We are open
given: let place = "Pinch";
task: Bind a variable named sign to the text Pinch is open, as a String. Build it with format!, and let the name come from the box place.
ctx: fn _q()
start: let sign =
key:
  let sign: String =
      format!("{} is open", place);
accept: let sign: String = format!("{place} is open");
accept: let sign: String = format!("{0} is open", place);
accept: let sign: String = format!("{} {}", place, "is open");
accept: let sign: String = format!("{} is {}", place, "open");
accept: let sign: String = format!("{}{}", place, " is open");
accept: let sign: String = format!("{} is open", &place);
reject: let sign = format!("Pinch is open"); => structure mismatch
reject: let sign = "{} is open", place; => structure mismatch
reject: let sign = println!("{} is open", place); => structure mismatch
reject: let sign = format("{} is open", place); => structure mismatch
reject: let sign: &str = format!("{} is open", place); => sign
reject: let sign = format!("{} is open", place) => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*let\s+place\b => place is there already. Start with let sign =
coach: =\s*\(\s*format => Rust warns about the outer brackets.
coach: ^\s*(format|sign)\b => Start with the box: let sign =
coach: \bmut\b => Leave out mut.
coach: print => That shows the text. format! hands it to you.
coach: :\s*(&\s*str|str|string)\b => The type is String.
coach: \bformat\s*\( => The ! is missing: format!
coach: String::from|to_string => Here, build it with format!
coach: "\s*Pinch => The name should come from the box.
coach: "place => In quotes, place is only letters.
coach: "\s+place => A comma goes in front of place.
coach: \}is|\}\s{2} => One space goes behind the hole.
coach: Is|Open|\. *" => Letter for letter: is open
coach: \{\}[^"]*"\s*\) => Nothing fills the hole.
coach: ^\s*let\b[^;]*format!\s*\([^;]*\)\s*$ => The ; at the end is missing.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: let sign = format!( the text with its hole, a comma, place );
hint: Look at the tide. Your hole comes first.
says: Pinch is open. The gull knew already.
```

You can now make a text of your own, let it grow, and build one from pieces. Take that to <<qid:rs_ama_02>>. Much later, <<qid:rs_exp_02>> hands such a text back.

```checkpoint
choose: Which of these can grow?
  ( ) A text in quotes | That one is painted on.
  (x) A String | Yes. It is your own, in a box with mut.
  ( ) Both | One of them is a part of the program, and stays as it is.
predict: What does this print?
  code:
    let mut word = "Boat".to_string();
    word.push_str("yard");
    println!("{}", word);
  answer: Boatyard
  why: push_str adds the text at the end, without a space.
choose: What does `len()` count on a text?
  ( ) Letters | Often the number is the same, but not with an é.
  ( ) Words | Nobody counts the spaces.
  (x) Bytes | Yes. One letter may take several.
```

## Maybe a crab {#ama.option}

You haul up a crab pot. Is something in it? From above, you cannot tell. You have to open it and look. Rust has a type for this very moment.

```rust body id=full-and-empty
let pot: Option<i32> = Some(3);
let other: Option<i32> = None;
println!("{:?}", pot);
println!("{:?}", other);
```

```output
Some(3)
None
```

An [[option|Option]] is a value that may be missing. Read `Option<i32>` as "maybe an i32". What is in there can be of any type, a text as well as a number. The pot has two shapes. `Some(3)` is a pot with a 3 in it. `None` is an empty pot. Both are written with a capital letter. And unlike a real pot, this one never holds more than one value.

With `Some(3)`, Rust can see the type and you may leave it out. A `None` does not show what is missing. So the type is written down, unless some other line gives it away.

### Why not a zero?

Juno wants to know why an empty pot is not a 0. Because 0 is an answer. "No water at all" and "nobody has measured" are two different reports, and a captain should know which one he has.

So Rust keeps them apart. An ordinary `i32` always holds a number. If a value may be missing, [[no-null|its type says so]], and everybody who reads the line can see it.

### First look, then count

One crab climbs into the pot. Plus one, then?

```rust body id=pot-plus-one error="E0369 cannot add `{integer}` to `Option<i32>`"
let pot: Option<i32> = Some(3);
println!("{:?}", pot + 1);
```

The compiler refuses. A pot is not a number, even when there is a number in it. Rust does not look inside for you, because then it would have to guess what to do with an empty one.

```widget scene id=pots
title: What is an empty pot plus one?
step: A pot with a 3 in it.
  box pot Option<i32> Some(3) new
step: This one is empty. None is a value too: nothing here.
  box pot Option<i32> Some(3)
  box other Option<i32> None new
step: Somebody writes other + 1. What should come out? 1? 0? Nothing?
  box pot Option<i32> Some(3)
  box other Option<i32> None read
  expr {other + 1}
step: Rust does not guess. You open the pot first, the full one too.
  box pot Option<i32> Some(3)
  box other Option<i32> None
  tile compiler "stops here"
```

That can feel like a detour. But the forgotten empty pot is one of the oldest mistakes there is, and here it cannot slip through unseen. The next two sections show how to open one.

```widget predict id=lamp-colour
prompt: What does this print?
code:
  let lamp = Some("red");
  println!("{:?}", lamp);
option: red
  why: The pot is still closed, and the screen shows it.
option: Some("red") (x)
  why: Yes, the pot, and the text with its quotes.
option: Some(red)
  why: Nearly. This hole shows a text with its quotes.
```

```widget cell id=nothing-in-it
title: An empty pot
task: Bind a variable named pot to the empty pot. Its type is Option<i32>. Write that down.
start: let pot
key: let pot: Option<i32> = None;
accept: let pot: Option<i32> = Option::None;
needs: : Option<i32>
reject: let pot = None; => Option
reject: let pot: Option<i32> = none; => structure mismatch
reject: let pot: Option<i32> = Some(0); => structure mismatch
reject: let pot: i32 = None; => Option
reject: let pot: Option<i32> = 0; => structure mismatch
reject: let pot: Option<i32> = None => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: =\s*\(\s*None => Rust warns about the outer brackets.
coach: ^\s*pot\b => A new box starts with let.
coach: \bmut\b => Leave out mut.
coach: =\s*Some => That pot is full. Which word is the empty one?
coach: \b(none|NONE|nothing|null|nil|Null)\b => The word is None, with a capital letter.
coach: \boption\b => A capital letter: Option
coach: =\s*(0|""|\(\s*\)|"None")\s*;?\s*$ => That is a value. Empty has its own word.
coach: :\s*i32\s*= => An i32 is never empty. Say "maybe an i32".
coach: Option\s*(=|\(|\[|i32) => Use angle brackets: Option<i32>
coach: Option\s*<\s*(?!i32\s*>) => The task says Option<i32>.
coach: ^\s*let\s+pot\s*=\s*None\s*;?\s*$ => Rust cannot see what is missing. Write the type.
coach: ^\s*let\b[^;]*=\s*None\s*$ => The ; at the end is missing.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: Fill this in: let pot: type = the word for empty;
hint: Look at other.
says: An empty pot, and nobody has to guess.
```

You can now read `Some` and `None`, and say why Rust makes you look first. <<qid:rs_ama_04>> wants a full one.

```checkpoint
choose: How do you read `Option<i32>`?
  ( ) An i32 that you can choose | It has nothing to do with choosing.
  (x) Maybe an i32 | Yes. Some with a number in it, or None.
  ( ) Several i32 | It holds one or none.
choose: `pot` is `Some(3)`. Why is `pot + 1` refused?
  (x) A pot is not a number | Yes. You open it first.
  ( ) There is no room for a fourth crab | The type is the trouble, not the room.
  ( ) It lacks a mut | Even with mut, a pot stays a pot.
fill: Nobody has written. Which word goes in the gap?
  code:
    let mail: Option<i32> = [[1]];
  blank: None | the word
  wrong: none => With a capital letter.
  wrong: 0 => That reports zero letters.
  why: None is the pot with nothing in it.
```

## Lifting the lid {#ama.opening}

The pot is on deck. Crabs are paid by the kilo, 4 coins each. If there is something in the pot, you want your money. If not, you say nothing and throw it back in.

```rust body id=money-for-crabs
let pot = Some(3);
if let Some(kilos) = pot {
    let coins = kilos * 4;
    println!("{} coins", coins);
}
```

```output
12 coins
```

This is [[if-let|if let]]. Read it aloud: "If pot is a Some, call what is in it kilos, and do these lines." There are quite a few signs in that line. Tap the pieces.

```widget anatomy id=lid-pieces
code: if let Some(kilos) = pot {
because: fragment
piece: if let | the two words | Only if the shape fits.
piece: Some(kilos) | the shape | A full pot. Its value gets the name kilos.
piece: = | one sign, not two | Not a comparison. The pot meets the shape.
piece: pot | the value | The pot to open.
piece: { | the opening brace | These lines run if it fits.
```

`Some(kilos)` is a pattern, like the ones in front of the arrows of a `match`. It does two jobs at once. It asks whether the pot is full, and it unpacks the value. `kilos` is a plain `i32`, so now you can count with it. After the closing brace, the name is gone. The pot itself is still there. With a number in it, it is still full, too.

And with an empty pot? Then the braces are skipped, without a word. If you want a word, add an `else`.

```widget scene id=lid
title: The same lines, two pots
step: A full pot comes up.
  box pot Option<i32> Some(3) new
step: The shape fits. kilos gets the 3, and the lines run.
  fork "pot is Some?" yes
  box pot Option<i32> Some(3) read
  box kilos i32 3 new
step: The next pot is empty.
  box pot Option<i32> None new
step: The shape does not fit. There is no box called kilos.
  fork "pot is Some?" no
  box pot Option<i32> None read
```

### When both cases count

Take a `match`. It has [[option-match|an arm for each shape]]:

```rust body id=both-cases
let pot: Option<i32> = None;
match pot {
    Some(k) => println!("{k} kg"),
    None => println!("only weed"),
}
```

```output
only weed
```

`k` gets its value as `kilos` did above. In the other arm there is no `k`, because there is nothing to name. Two arms, and every case is covered. There is no third shape, so no `_` arm is needed. Forget one of the two, and the compiler tells you.

Do you only want to know whether something is there? Then write `Some(_)`. The `_` says: there is a value, and I do not need it.

```widget predict id=ropes-for-the-tide
prompt: What does this print?
code:
  let tide = Some(5);
  let ropes = match tide {
      Some(m) => m + 2,
      None => 1,
  };
  println!("{}", ropes);
option: 5
  why: That is m. The arm gives something else.
option: 7 (x)
  why: Yes. The 5 goes into m, and the arm gives m + 2.
option: Some(7)
  why: The arm gives a plain number, without a pot.
```

### No crab, no deal

In a function, an empty pot is often a reason to stop. [[let-else|let ... else]] says it in the first line:

```rust item id=sell
fn sell(pot: Option<i32>) {
    let Some(kilos) = pot else {
        println!("no deal");
        return;
    };
    println!("{}", kilos * 4);
}
```

```rust body id=two-customers uses=sell
sell(Some(3));
sell(None);
```

```output
12
no deal
```

Here `kilos` does not live in braces of its own. It is made in the middle of the function, and only for a full pot. The braces behind `else` run for an empty one. They have to leave, here with `return`. So whoever reads on knows that there is a crab, and may use `kilos` until the end of the function.

```widget cell id=what-was-sold
title: Two coins a kilo
given: let pot = Some(3);
task: Bind a variable named sold with a match on pot. With a value k in the pot, it is k times 2. With an empty pot, it is 0.
ctx: fn _q()
start: let sold = match pot {
key:
  let sold: i32 = match pot {
      Some(k) => k * 2,
      None => 0,
  };
accept: let sold: i32 = match pot { None => 0, Some(k) => k * 2 };
accept: let sold: i32 = match pot { Some(k) => 2 * k, None => 0 };
accept: let sold: i32 = match pot { None => 0, Some(k) => 2 * k };
accept: let sold: i32 = match pot { Some(k) => k * 2, _ => 0 };
accept: let sold: i32 = match pot { Some(k) => k + k, None => 0 };
accept: let sold: i32 = match pot { Some(k) => { k * 2 } None => { 0 } };
accept: let sold: i32 = match pot { Some(k) => { k * 2 } None => 0 };
accept: let sold: i32 = match pot { None => 0, Some(k) => { k * 2 } };
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*let\s+pot\b => pot is there already. Start with let sold =
coach: =>\s*\( => Rust warns about the outer brackets.
coach: ^\s*(match|sold)\b => Start with the box: let sold =
coach: \bmut\b => Leave out mut.
coach: =\s*if\b|\b(unwrap|map_or) => Here, take a match.
coach: match\s*\( => Rust warns about the brackets.
coach: -> => The arrow here is =>
coach: \b(some|none)\b => Capital letters: Some and None
coach: pot\s*\*|\*\s*pot => The pot is no number. Use k.
coach: Some\s*\(\s*_ => You need the value. Call it k.
coach: Some\s*\(\s*(?!k\s*\))\w+\s*\) => The task calls the value k.
coach: Some\s*=>|Some\s+k => Round brackets go around the k: Some(k)
coach: [{,]\s*k\s*= => A full pot has the shape Some(k)
coach: Some\s*\([^)]*\)\s*=>\s*Some => Only the number goes there.
coach: "\s*0\s*" => Leave the quotes out.
coach: ^(?![\s\S]*(\bNone\b|\b_\b)) => And an empty pot?
coach: ^(?![\s\S]*Some) => And when it is full?
coach: 2\s+None|0\s+Some|;\s*(None|Some) => A comma goes between the arms.
coach: \{[^}]*$ => Close the { with a }
coach: \}\s*$ => The let still needs its ;
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: Two arms: shape, => and value.
hint: Look at the ropes.
says: Six coins. A good day.
```

You can now open an `Option`, with `if let` for one case and `match` for two. Three questions wait for you: <<qid:rs_ama_05>>, <<qid:rs_ama_06>> and <<qid:rs_ama_10>>.

```checkpoint
predict: What does this print?
  code:
    let pot: Option<i32> = None;
    if let Some(k) = pot {
        println!("{}", k);
    }
    println!("back to sea");
  answer: back to sea
  why: The shape does not fit, so the braces are skipped.
choose: When is `Some(_)` enough?
  ( ) When the pot is empty | That one is None.
  (x) When you do not need the value itself | Yes. You know that there is one.
  ( ) When you do not know its type | Rust knows the type anyway.
spot: This match forgets a case. Which arm should be another one?
  code:
    let mail = Some(4);
    let bags = match mail {
        Some(n) => n / 2,
        Some(_) => 0,
    };
  answer: 4
  why: Line 3 takes every full pot, and None has no arm.
  because: stops elsewhere
  fixed: None => 0,
```

## A spare, or a gamble {#ama.fallback}

Tamsin asks how many people are waiting on the other side. Sometimes nobody has an answer. Then she reckons with 2, because that is how many there usually are. At noon she has been told. At dusk she has not.

```rust body id=how-many-wait
let noon = Some(5);
let dusk: Option<i32> = None;
println!("{}", noon.unwrap_or(2));
println!("{}", dusk.unwrap_or(2));
```

```output
5
2
```

[[unwrap-or|unwrap_or]] lifts the lid. Is there a value? Then you get it, without its pot. Is there none? Then you get the spare from the brackets. The spare has the same type as the value, so you hold a plain number either way. It is a `match` with two arms, in one word. A pot of numbers stays as it is: `dusk` is a `None` afterwards, too.

```widget scene id=spare follows=how-many-wait
title: Two pots and one spare
step: noon is a full pot, dusk an empty one. The spare is 2.
  line: 2
  box noon Option<i32> Some(5) new
  box dusk Option<i32> None new
step: The 5 comes out, and nobody needs the spare.
  line: 3
  box noon Option<i32> Some(5) read
  box dusk Option<i32> None
  screen 5
step: dusk is empty. So the spare steps in.
  line: 4
  box noon Option<i32> Some(5)
  box dusk Option<i32> None read
  screen 2
```

Choose the spare with care, for nobody will see later that it was one. Two people on the quay is a fair guess. A water depth of 0 because nobody has measured is a lie, and the next line will believe it. If no spare is honest, open the pot with a `match`.

### The gamble

There is a shorter word, and a more dangerous one:

```rust body id=nobody-there error="called `Option::unwrap()` on a `None` value"
let rower: Option<i32> = None;
println!("all aboard");
println!("{}", rower.unwrap());
```

```output
all aboard
```

[[unwrap]] tears the lid off without looking. With a value, all is well. With `None`, the program stops on the spot. That is a panic again.

[[expect]] does the same, but it stops with a message of yours: `rower.expect("no rower")`. That helps whoever has to find out what went wrong. Often it is you, on a Sunday.

In a small try-out, both are fine. They also have a place where you know for certain that a value is there, and can say why. Everywhere else, somebody will pull up an empty pot one day.

```widget predict id=left-and-right
prompt: What does this print?
code:
  let left = Some(7);
  let right: Option<i32> = None;
  let sum = left.unwrap_or(1)
      + right.unwrap_or(1);
  println!("{}", sum);
option: 2
  why: left is full, so its spare is not used.
option: 7
  why: right is empty, but its spare counts.
option: 8 (x)
  why: Yes. 7 from the full pot, and the spare 1.
```

```widget cell id=who-rows
title: Who rows tonight?
given: let answer = Some(3);
task: answer is the number of rowers, if we know it. Bind a variable named crew to that number, with unwrap_or. The spare is 2.
ctx: fn _q()
start: let crew =
key:
  let crew: i32 =
      answer.unwrap_or(2);
accept: let crew: i32 = Option::unwrap_or(answer, 2);
accept: let crew: i32 = answer.unwrap_or(2i32);
accept: let crew: i32 = answer.unwrap_or(2_i32);
reject: let crew = answer.unwrap(); => structure mismatch
reject: let crew = answer.unwrap_or(); => structure mismatch
reject: let crew = answer.unwrap_or(Some(2)); => structure mismatch
reject: let crew = unwrap_or(answer, 2); => structure mismatch
reject: let crew = answer.unwrap_or(3); => structure mismatch
reject: let crew = answer.unwrap_or(2) => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*let\s+answer\b => answer is there already. Start with let crew =
coach: =\s*\(\s*answer => Rust warns about the outer brackets.
coach: ^\s*(crew|answer)\b => Start with the box: let crew =
coach: \bmut\b => Leave out mut.
coach: \bmatch\b|\bif\b => Here, take unwrap_or.
coach: \.\s*(unwrap|expect)\s*\( => That stops when nobody answered. Take unwrap_or.
coach: unwrap_or\s*\(\s*Some => The spare is a plain number.
coach: unwrap_or\s*\(\s*\) => The spare goes in the brackets.
coach: unwrap_or\s*\(\s*answer|=\s*unwrap_or => First answer, then a dot.
coach: unwrap\s+or|unwrapor|unwrap-or|unwrapOr => One word, with a _ in the middle: unwrap_or
coach: unwrap_or\s*\(\s*(?!2(_?i32)?\b)\d+ => The task says that the spare is 2.
coach: "\s*2 => Leave the quotes out.
coach: unwrap_or\s*\d => The spare goes in round brackets.
coach: ^\s*let\b[^;]*unwrap_or\s*\([^;]*\)\s*$ => The ; at the end is missing.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: Fill this in: name, dot, unwrap_or, the spare in brackets.
hint: Look at the people on the quay.
says: Three rowers tonight. The spare stays at home.
```

You can now take a value out with a spare, and you know what `unwrap` and `expect` risk. <<qid:rs_ama_08>> asks for the careful one. <<qid:rs_mas_09>> takes the gamble, much later.

```checkpoint
predict: What does this print?
  code:
    let tide: Option<i32> = None;
    println!("{}", tide.unwrap_or(5));
  answer: 5
  why: The pot is empty, so you get the spare.
choose: What does `unwrap` do with a `None`?
  ( ) It gives 0 | Rust does not make up a number.
  ( ) It gives None back | You asked for the value, and there is none.
  (x) It stops the program | Yes, with a panic.
choose: What is the text in `expect("no crew")` for?
  ( ) It is the spare value | expect has no spare.
  (x) It is shown when the program stops | Yes. It says what you had counted on.
  ( ) It is printed every time | With a value, nobody sees it.
```

## The first one, if there is one {#ama.first}

"Which boat came in first?" On most mornings there is an answer. In a storm, the row is empty, and `boats[0]` would stop your program. There is a way to ask that cannot go wrong.

```rust body id=ask-for-the-first
let depths = vec![2.5, 4.0, 3.5];
println!("{:?}", depths.first());
let empty: Vec<f64> = Vec::new();
println!("{:?}", empty.first());
```

```output
Some(2.5)
None
```

[[first-element|first]] answers with an `Option`. It has relatives. `last` asks for the last value, and `get` for any place you name. So there are two ways to reach place 9 in a row of three. `depths[9]` stops the program, and `depths.get(9)` is `None`. Take square brackets when you know that the place is there. Take `get` when you do not.

### The sign for "only looking"

Rust writes the type of `depths.first()` as `Option<&f64>`: maybe a look at an f64. There is the `&` from `&str`, and now it gets its story.

Marit's chart hangs on the wall. Anybody may come in and look at it. Nobody takes it home. The `&` says that: this value is only borrowed. Such a look at a value is called a [[reference]]. `first` does not take the 2.5 out of the row. It points at it, and the row stays whole. `last` does the same at the other end:

```rust body id=tag-on-the-last
let depths = vec![2.5, 4.0, 3.5];
let end = depths.last();
println!("{:?}", end);
println!("{:?}", depths);
```

```output
Some(3.5)
[2.5, 4.0, 3.5]
```

```widget scene id=look follows=tag-on-the-last
title: A look at the last one
step: Three depths stand in a row.
  line: 1
  row depths 2.5 4.0 3.5
step: last points at the last value, like a tag. Nothing leaves the row.
  line: 2
  row depths 2.5 4.0 3.5
  label end -> depths[2] new
step: println! follows the tag to the value.
  line: 3
  row depths 2.5 4.0 3.5!read
  label end -> depths[2]
  screen Some(3.5)
step: The row is as it was. We have only looked.
  line: 4
  row depths 2.5!read 4.0!read 3.5!read
  screen [2.5, 4.0, 3.5]
```

You can make a reference yourself. Put an `&` in front of a name: `let chart = &depths;`. Now `chart.len()` is 3, and `depths` is still yours. A hole in a text looks through the `&` too, so you will not see it on the screen.

And `&str`? A text that you may read, and that belongs to somebody else. That is all the `&` ever wanted to say.

```widget predict id=place-nine
prompt: What does this print?
code:
  let boats = vec![3, 0, 7];
  println!("{:?}", boats.get(9));
option: 0
  why: That one stands at place 1.
option: None (x)
  why: Yes. There is no place 9, and get says so.
option: It stops with an error
  why: That is what boats[9] would do.
```

```widget spot id=no-mail
title: No post today
prompt: This builds, but it stops halfway. Which line is to blame?
code:
  let mail: Vec<i32> = Vec::new();
  println!("{}", mail.len());
  println!("{}", mail[0]);
answer: 3
why: The row is empty, so not even place 0 is there.
why 2: An empty row has the length 0. That is fine.
fixed: println!("{:?}", mail.first());
```

```widget cell id=third-depth
title: The third one, perhaps
given: let depths = vec![2.5, 4.0, 3.5];
task: Ask depths for its third value, with get. Bind a variable named third to the Option that comes back.
ctx: fn _q()
start: let third =
key:
  let third: Option<&f64> =
      depths.get(2);
accept: let third: Option<&f64> = depths.get(2usize);
reject: let third = depths.get(3); => structure mismatch
reject: let third = depths[2]; => structure mismatch
reject: let third = depths.get[2]; => structure mismatch
reject: let third = get(depths, 2); => structure mismatch
reject: let third = depths.get(2).unwrap(); => structure mismatch
reject: let third = depths.get(2) => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*let\s+depths\b => depths is there already. Start with let third =
coach: =\s*\(\s*depths => Rust warns about the outer brackets.
coach: ^\s*(third|depths)\b => Start with the box: let third =
coach: \bmut\b => Leave out mut.
coach: get\s*\(\s*3\s*\) => That is the fourth. Count from 0.
coach: =\s*&?\s*depths\s*\[ => A short row would stop that. Use get.
coach: get\s*(\[|\d) => get takes round brackets.
coach: get\s*\(\s*depths\s*,|=\s*get\b => First depths, then a dot.
coach: unwrap => Leave the lid on.
coach: \.\s*(first|last)\b => That is one end of the row. Use get.
coach: get\s*\(\s*\) => Which place? It goes in the brackets.
coach: Option\s*<\s*f64 => get only looks: Option<&f64>
coach: ^\s*let\b[^;]*get\s*\([^;]*\)\s*$ => The ; at the end is missing.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: Name, dot, get, the place in round brackets.
hint: Count from 0.
says: Some(3.5), with the lid still on.
```

You can now ask a row for a value without risking a stop, and read the `&` in the answer. Try it in <<qid:rs_ama_09>>. In <<qid:rs_int_01>>, the `&` stands in front of a whole row.

```checkpoint
choose: What does the `&` in `&f64` say?
  ( ) And another one | That would be &&, between two questions.
  (x) This value is only borrowed | Yes, only that.
  ( ) This value is a copy | You look at the value itself, in its place.
choose: `row` is empty. What does `row.first()` give you?
  ( ) 0 | An empty row has no 0 either.
  (x) None | Yes. Nobody is first in an empty queue.
  ( ) A panic | That would be row[0].
predict: What does this print?
  code:
    let nets = vec![8, 5];
    println!("{:?}", nets.get(1));
  answer: Some(5)
  why: Place 1 is there, so the pot is full.
```

## It worked, or here is why not {#ama.result}

Odd orders his planks from the mainland, by letter. A letter comes back. Either it names the price, or it says why there will be no planks. "No" alone would not help him.

```rust item id=order-planks
fn order(
    planks: i32, day: i32
) -> Result<i32, String> {
    if day == 7 {
        return Err(
            String::from("closed")
        );
    }
    Ok(planks * 4)
}
```

```rust body id=two-orders uses=order-planks
println!("{:?}", order(5, 2));
println!("{:?}", order(5, 7));
```

```output
Ok(20)
Err("closed")
```

A [[result|Result]] has two shapes, as an `Option` has. `Ok` holds the good answer. `Err` is short for error, and holds [[error-value|the reason]]. Here that is a text of your own, so `String::from` makes one. Between the angle brackets stand both types, the good one first. So read `Result<i32, String>` as "an i32, or a String that says why not". It is always one of the two, and never both.

On day 7, nobody works at the mill. There, `return` hands back the `Err` at once. The function is over, and the last line does not run. This is called an [[early-return|early return]]. On all other days, the program comes to the last line. The price has to go in an `Ok`. The function has promised a `Result`, and a bare 20 is only a number.

```widget scene id=two-letters
title: One question, two kinds of letter
step: Five planks, please, on a Tuesday, day 2.
  tile "order(5, 2)" "on its way" new
step: The last line runs, and gives an Ok.
  tile "order(5, 2)" "answered"
  object reply Result Ok=20 new
step: The same again, on a Sunday.
  tile "order(5, 7)" "on its way" new
step: The function leaves early. The reason comes back in an Err.
  tile "order(5, 7)" "answered"
  object reply Result Err=closed new
```

### Opening the letter

You open a `Result` as you open a pot. Only, the second arm has something to say. For day 7, that is the reason:

```rust body id=read-the-letter uses=order-planks
match order(5, 7) {
    Ok(n) => println!("pay {n}"),
    Err(why) => println!("{why}"),
}
```

```output
closed
```

The first arm calls the good answer `n`, and the second calls the reason `why`. You choose the names. Other tools for the pot work here too: `if let`, `unwrap_or` and `unwrap`.

When do you take which? An `Option`, when a gap is normal and needs no reason. A `Result`, when somebody will ask "but why?". In Pinch, that is Juno. She has never yet stopped at the first why. And if you never look at a `Result`, the compiler reminds you with a warning. A letter should be read.

```widget predict id=paid-in-full
prompt: What does this print?
code:
  let reply: Result<i32, String> =
      Ok(6);
  match reply {
      Ok(n) => print!("{}", n * 2),
      Err(why) => println!("{why}"),
  }
option: Ok(12)
  why: The arm works with the plain number.
option: 12 (x)
  why: Yes. The 6 goes into n, and the arm shows twice that.
option: 6
  why: Look at the arm again.
```

```widget spot id=bare-number
title: Where is the envelope?
prompt: Which line does the compiler refuse?
code:
  fn dive(
      metres: i32
  ) -> Result<i32, String> {
      metres + 1
  }
answer: 4
why: A Result is promised. This is a bare number.
fixed: Ok(metres + 1)
```

```widget cell id=eight-seats
title: Eight seats, and no more
task: Define a function named load_boat. It takes an i32 named people and returns a Result<i32, String>. More than 8 people: Err with the String full. Otherwise: Ok with people.
ctx: item
start: fn load_boat(
key:
  fn load_boat(
      people: i32
  ) -> Result<i32, String> {
      if people > 8 {
          Err(String::from("full"))
      } else {
          Ok(people)
      }
  }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { Err("full".to_string()) } else { Ok(people) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { Err(format!("full")) } else { Ok(people) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { return Err(String::from("full")); } Ok(people) }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { return Err("full".to_string()); } Ok(people) }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people <= 8 { Ok(people) } else { Err(String::from("full")) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people <= 8 { Ok(people) } else { Err("full".to_string()) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people >= 9 { Err(String::from("full")) } else { Ok(people) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people >= 9 { return Err(String::from("full")); } Ok(people) }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people < 9 { Ok(people) } else { Err(String::from("full")) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { return Err(String::from("full")); } else { return Ok(people); } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { return Err("full".to_string()); } else { return Ok(people); } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if 8 < people { Err(String::from("full")) } else { Ok(people) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { Err("full".to_owned()) } else { Ok(people) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { Err("full".into()) } else { Ok(people) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { return Err(String::from("full")) } Ok(people) }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { return Err(String::from("full")) } else { return Ok(people) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people <= 8 { return Ok(people); } else { return Err(String::from("full")); } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people <= 8 { return Ok(people); } Err("full".to_string()) }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people < 9 { return Ok(people); } Err(String::from("full")) }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { return Err("full".into()); } Ok(people) }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people >= 9 { Err("full".to_string()) } else { Ok(people) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people < 9 { Ok(people) } else { Err("full".to_string()) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { match people { ..=8 => Ok(people), _ => Err(String::from("full")) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people <= 8 { return Ok(people); } Err(String::from("full")) }
accept: fn load_boat(people: i32) -> Result<i32, String> { match people > 8 { true => Err(String::from("full")), false => Ok(people) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { return Err("full".to_string()) } Ok(people) }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { return Err("full".to_string()) } else { return Ok(people) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people <= 8 { return Ok(people); } else { return Err("full".to_string()); } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people >= 9 { return Err(String::from("full")); } else { return Ok(people); } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people >= 9 { return Err(String::from("full")) } else { return Ok(people) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people >= 9 { return Err(String::from("full")) } Ok(people) }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people <= 8 { return Ok(people) } else { return Err(String::from("full")) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people <= 8 { return Ok(people) } Err(String::from("full")) }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people < 9 { return Ok(people); } else { return Err(String::from("full")); } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people < 9 { return Ok(people) } else { return Err(String::from("full")) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people < 9 { return Ok(people) } Err(String::from("full")) }
accept: fn load_boat(people: i32) -> Result<i32, String> { match people { 9.. => Err(String::from("full")), _ => Ok(people) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people >= 9 { return Err("full".to_string()); } else { return Ok(people); } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people >= 9 { return Err("full".to_string()) } else { return Ok(people) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people >= 9 { return Err("full".to_string()); } Ok(people) }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people >= 9 { return Err("full".to_string()) } Ok(people) }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people <= 8 { return Ok(people) } else { return Err("full".to_string()) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people <= 8 { return Ok(people) } Err("full".to_string()) }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people < 9 { return Ok(people); } else { return Err("full".to_string()); } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people < 9 { return Ok(people) } else { return Err("full".to_string()) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people < 9 { return Ok(people); } Err("full".to_string()) }
accept: fn load_boat(people: i32) -> Result<i32, String> { if people < 9 { return Ok(people) } Err("full".to_string()) }
accept: fn load_boat(people: i32) -> Result<i32, String> { match people { ..=8 => Ok(people), _ => Err("full".to_string()) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { match people { 9.. => Err("full".to_string()), _ => Ok(people) } }
accept: fn load_boat(people: i32) -> Result<i32, String> { match people > 8 { true => Err("full".to_string()), false => Ok(people) } }
reject: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { Err("full") } else { Ok(people) } } => structure mismatch
reject: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { Err(String::from("full")) } else { people } } => structure mismatch
reject: fn load_boat(people: i32) -> Result<i32, String> { if people >= 8 { Err(String::from("full")) } else { Ok(people) } } => structure mismatch
reject: fn load_boat(people: i32) -> i32 { if people > 8 { Err(String::from("full")) } else { Ok(people) } } => structure mismatch
reject: fn load_boat(people: i32) -> Result<i32, String> { if people > 8 { Err(String::from("full")); } else { Ok(people); } } => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ^\s*(function|func|def|let)\b => A function starts with fn.
coach: ^\s*(pub\s+)?fn\s+(?!load_boat\b)\w+ => Letter for letter: load_boat
coach: ^[^{]*\(\s*(?!people\b)\w+\s*: => Letter for letter: people.
coach: if\s*\([^()]*\)\s*\{ => Rust warns about the brackets.
coach: \b0\s*\.\. => Below 0 is not more than 8 either. Start with ..=8
coach: people\s*>=\s*8|people\s*<\s*8|8\s*<=\s*people|8\s*>\s*people => Eight people still have a seat.
coach: Err\s*\(\s*"[^"]*"\s*\) => That is a &str. Make a String of it.
coach: "\s*Full|"FULL => Small letters: full
coach: "full[.! ] => The text is full, and nothing more.
coach: \b(err|ok|Error|Okay|OK)\s*\( => Write Ok and Err.
coach: String\s*,\s*i32 => The good type goes first.
coach: Result\s*<\s*i32\s*> => Both types: Result<i32, String>
coach: \)\s*(->\s*i32\s*)?\{\s*if => The head needs -> Result<i32, String>
coach: \{\s*people\s*;?\s*\}|\}\s*people\s*;?\s*\}|return\s+people => That needs its Ok.
coach: (?<!return\s)Err\s*\((String::from\s*\([^)]*\)|"[^"]*"\s*\.\s*to_string\s*\(\s*\))\s*\)\s*;|(?<!return\s)Ok\s*\(\s*people\s*\)\s*; => That ; throws the value away.
coach: println => Hand it back instead.
coach: \{[^}]*$ => Close the { with a }
coach: \}\s*;\s*$ => No ; after the last brace.
miss: The head, an if, then an Err and an Ok.
hint: An if can give the value.
says: Nobody has to stand.
```

You can now return a `Result`, and deal with both answers. <<qid:rs_ama_07>> begins with a good one. In <<qid:rs_exp_10>>, the bad news travels on.

```checkpoint
choose: How do you read `Result<i32, String>`?
  ( ) An i32 and a String | You get one of the two.
  (x) An i32, or a String that says why not | Yes. The good answer stands first.
  ( ) A text that holds a number | They belong to different answers.
predict: What does this print?
  code:
    let post: Result<i32, String> =
        Err(String::from("lost"));
    match post {
        Ok(n) => println!("{n}"),
        Err(why) => println!("{why}"),
    }
  answer: lost
  why: post is an Err, so the second arm runs.
fill: The boat is in. Which word goes around the 7?
  code:
    let pier: Result<i32, String> =
        [[1]](7);
  blank: Ok | the word
  wrong: Some => That belongs to an Option.
  wrong: Err => The 7 is good news.
  why: A good answer stands in an Ok.
```

## Recap {#ama.recap}

One chapter ago, `Option<&f64>` looked like somebody had sat on the keyboard.

- `Vec::new()` starts a row, and `push` adds at the end: <<sec:rust:ama.growing|Rows that grow>>.
- `len` counts, and its answer is a `usize`: <<sec:rust:ama.counting|How many>>.
- A `String` is yours, and it can grow: <<sec:rust:ama.strings|Text of your own>>.
- `Some` is a full pot, `None` an empty one: <<sec:rust:ama.option|Maybe a crab>>.
- `if let` opens one case, `match` opens both: <<sec:rust:ama.opening|Lifting the lid>>.
- `unwrap_or` has a spare, `unwrap` stops: <<sec:rust:ama.fallback|A spare, or a gamble>>.
- `first` and `get` only look, and the `&` says so: <<sec:rust:ama.first|The first one>>.
- `Ok` is the goods, `Err` the reason: <<sec:rust:ama.result|It worked, or not>>.

The Amateur tier has ten questions on this. Start with <<qid:rs_ama_01>>.
