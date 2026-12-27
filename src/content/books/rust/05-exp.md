## Your own kind of box {#exp.structs}

Odd never starts with wood. He starts with a drawing. So many seats, and will it float? From one drawing he can build as many boats as people ask for.

A tuple can hold two values, but then you have to remember which one was at place 1. A [[struct]] gives each value a name. Here is the drawing:

```rust item id=boat
struct Boat {
    seats: i32,
    afloat: bool,
}
```

And here is a boat:

```rust body id=first-boat uses=boat
let mut tern = Boat {
    seats: 8,
    afloat: false,
};
tern.afloat = true;
println!("{}", tern.seats);
println!("{}", tern.afloat);
```

```output
8
true
```

The first block builds nothing. It adds a new type to the ones you know, and its name starts with a capital, by custom. Each line in it is a [[field]]: a name, a colon and a type.

The second block makes one value of that type. Now a value stands behind each colon. None of them may be left out. To get at a field, write a dot and its name, and no brackets. With `let mut`, you can also put a new value in.

```widget scene id=drawing follows=first-boat
title: From the drawing to the boat
step: One boat is built. Both fields get their first value.
  line: 1
  object tern Boat seats=8 afloat=false new
step: Into the water. One field gets a new value, and the other stays.
  line: 5
  object tern Boat seats=8 afloat=true write
step: The dot and the name reach one field.
  line: 7
  object tern Boat seats=8 afloat=true read
  screen true
```

### Showing the whole thing

Rust can show a row with `{:?}`. Try that with a boat:

```rust body id=how-to-show uses=boat error="E0277 `Boat` doesn't implement `Debug`"
let skiff = Boat {
    seats: 2,
    afloat: true,
};
println!("{:?}", skiff);
```

The type is yours, so nobody has told Rust how to show it. You can ask the compiler to work that out:

```rust body id=ask-nicely
#[derive(Debug)]
struct Crew {
    rowers: i32,
    cooks: i32,
}
let crew = Crew {
    rowers: 4,
    cooks: 1,
};
println!("{:?}", crew);
```

```output
Crew { rowers: 4, cooks: 1 }
```

A line that starts with `#` is an attribute, a note to the compiler. This one, [[derive]], says: write that part for me. `Clone` can stand in there too, and so can `Copy`, but `Copy` only together with `Clone`. Until you ask for `Copy`, a value of your own type moves, even if it holds nothing but numbers.

A struct may have no fields at all. `struct Foghorn;` is a whole type, and [[unit-struct|its name alone]] is also its value. Three sections from here, that will make some noise.

```widget cell id=draw-a-buoy
title: Draw a buoy
task: Define a struct named Buoy with two fields: depth, an f64, and then lit, a bool.
ctx: item
start: struct
key:
  struct Buoy {
      depth: f64,
      lit: bool,
  }
reject: struct Buoy { depth: f64; lit: bool; } => structure mismatch
reject: struct Buoy { depth = f64, lit = bool } => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ^\s*let\b => This is the drawing. No let yet.
coach: \b(depth|lit)\s*= => A colon goes between a name and its type.
coach: \b(f64|bool)\s*; => A comma ends a field, not a semicolon.
coach: \{\s*(pub\s+)?lit\b => depth comes first here, then lit.
coach: ^\s*(class|[Bb]uoy)\b => Start with the word struct.
coach: struct\s+buoy => A capital letter: Buoy
coach: Buoy\s*[:=(] => Right behind the name comes the brace.
coach: \{\s*let\b => A field takes no let.
coach: \b(f64|bool)\s+(depth|lit)\s*[,}] => The name comes first: depth: f64
coach: f64\s+(pub\s+)?lit => A comma goes between the fields.
coach: \{\s*depth\s*, => Each field needs its type.
coach: :\s*(\d|true|false) => The types go here. Values come later.
coach: \b(f32|boolean|int|i32|float)\b => The types are f64 and bool.
coach: \{[^}]*$ => Close the { with a }
coach: \}\s*;\s*$ => No ; after the last brace.
miss: Fill this in: struct Name { field: type, field: type }
hint: Look at the drawing of the boat.
says: The drawing is done. Now somebody has to build one.
```

You can now give a few values one name, and get at each of them. <<qid:rs_exp_08>> works on such a struct, and <<qid:rs_exp_04>> asks you to draw one.

```checkpoint
choose: `tern` is a Boat. How do you read its seats?
  (x) tern.seats | Yes. The value, a dot, the field.
  ( ) Boat.seats | That is the drawing. Which boat do you mean?
  ( ) tern.seats() | Brackets call something. A field only lies there.
predict: What does this print?
  given:
    struct Pier {
        metres: i32,
    }
  code:
    let old = Pier { metres: 30 };
    let new = Pier { metres: 45 };
    println!("{}", old.metres);
  answer: 30
  why: Each value has fields of its own.
spot: Which line starts the boat that the compiler refuses?
  given:
    struct Boat {
        seats: i32,
        afloat: bool,
    }
  code:
    let a = Boat {
        seats: 4, afloat: true
    };
    let b = Boat {
        seats: 6
    };
  answer: 4
  why: Nobody says whether b floats. Every field needs a value.
  fixed: let b = Boat { afloat: true,
```

## What a boat can do {#exp.methods}

A drawing says what a boat has. It does not say what a boat can do. Will the Tern take five people? The skiff will not, and it is better to ask before they sit down.

```rust item id=boat
struct Boat {
    seats: i32,
    afloat: bool,
}

impl Boat {
    fn takes(
        &self, people: i32
    ) -> bool {
        people <= self.seats
    }
}
```

```rust body id=five-people uses=boat
let tern = Boat {
    seats: 8, afloat: true
};
let skiff = Boat {
    seats: 2, afloat: true
};
println!("{}", tern.takes(5));
println!("{}", skiff.takes(5));
```

```output
true
false
```

The functions that belong to a type stand in its [[impl-block|impl block]]. You have called such functions since `push`. Now you write one.

What is [[self-parameter|self]]? It is the value in front of the dot. In `tern.takes(5)` it is `tern`, so `self.seats` is 8. You never hand it over yourself. That is why the head has two parameters, and the call has one value.

The dot does you another favour. The method wants a loan, but you write `tern`, and not `&tern`. Rust lends the boat out for you. It did the same for `pots.push(6)`, long ago.

```widget scene id=who-is-asking
title: Who is self?
step: Two boats, built from one drawing.
  object tern Boat seats=8 afloat=true
  object skiff Boat seats=2 afloat=true new
step: The Tern stands in front of the dot. So self is the Tern, and 5 is at most 8.
  object tern Boat seats=8 afloat=true read
  object skiff Boat seats=2 afloat=true
  expr {tern}.takes(5)
  screen true
step: The same function. This time self is the skiff, and 5 is more than 2.
  object tern Boat seats=8 afloat=true
  object skiff Boat seats=2 afloat=true read
  expr {skiff}.takes(5)
  screen false
```

### Look, or change

The signs before `self` are the loans you know. With `&self` the method only looks. With `&mut self` it may change the fields. A plain `self` takes the value itself. Then the boat is moved into the method, and you have it no more. Take the smallest one that will do.

Here is a hold for the catch, and it counts its trips as well.

```rust item id=hold
struct Hold {
    kilos: f64,
    trips: i32,
}

impl Hold {
    fn new() -> Hold {
        Hold {
            kilos: 0.0, trips: 0
        }
    }
    fn take_on(
        &mut self, kilos: f64
    ) {
        self.trips += 1;
        self.kilos += kilos;
    }
}
```

```rust body id=load-it uses=hold
let mut hold = Hold::new();
hold.take_on(2.5);
hold.take_on(1.5);
println!("{}", hold.kilos);
```

```output
4
```

`Hold::new()` looks like `Vec::new()`, and it is the same idea. There is no `self` in its head, because there is no value yet. It belongs to the type, so it is called with `::`. A [[constructor-function|function that builds a value]] is mostly called `new`. That is a habit of people. Rust itself does not know the word.

```widget spot id=only-looking
prompt: The compiler stops at line 6. But which line is the mistake?
code:
  struct Lamp {
      lit: bool,
  }
  impl Lamp {
      fn switch_on(&self) {
          self.lit = true;
      }
  }
answer: 5
why: &self only looks, so nothing may change behind it.
why 6: This change is what the method is for. It lacks the permission.
because: stops elsewhere
fixed: fn switch_on(&mut self) {
```

```widget cell id=burn-fuel
title: Enough in the tank?
given:
  struct Tank {
      litres: f64,
  }
task: Write an impl block for Tank with one method, burn. It takes &mut self and litres: f64, and returns a bool. If self.litres < litres, return false. If not, take them out and return true.
ctx: item
start: impl Tank {
key:
  impl Tank {
      fn burn(
          &mut self, litres: f64
      ) -> bool {
          if self.litres < litres {
              return false;
          }
          self.litres -= litres;
          true
      }
  }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres < litres { false } else { self.litres -= litres; true } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres < litres { return false; } else { self.litres -= litres; return true; } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres < litres { return false; } else { self.litres -= litres; true } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if litres > self.litres { return false; } self.litres -= litres; true } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if litres > self.litres { false } else { self.litres -= litres; true } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if litres > self.litres { return false; } else { self.litres -= litres; return true; } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if litres > self.litres { return false; } else { self.litres -= litres; true } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres < litres { return false; } self.litres = self.litres - litres; true } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres < litres { return false } self.litres -= litres; true } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres < litres { return false; } else { self.litres -= litres; } true } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres >= litres { self.litres -= litres; true } else { false } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres >= litres { self.litres -= litres; return true; } false } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres >= litres { self.litres -= litres; return true; } else { return false; } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres >= litres { self.litres -= litres; return true; } return false; } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres < litres { return false; } self.litres -= litres; return true; } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres < litres { false } else { self.litres = self.litres - litres; true } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if litres <= self.litres { self.litres -= litres; true } else { false } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { let ok: bool = self.litres >= litres; if ok { self.litres -= litres; } ok } }
free: ok
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres < litres { return false; } else { self.litres = self.litres - litres; return true; } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres >= litres { self.litres = self.litres - litres; true } else { false } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres < litres { return false } else { self.litres -= litres; return true } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres >= litres { self.litres -= litres; return true } else { return false } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres >= litres { self.litres -= litres; return true } false } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres < litres { return false } self.litres = self.litres - litres; true } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres < litres { return false } else { self.litres = self.litres - litres; return true } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres >= litres { self.litres = self.litres - litres; return true; } else { return false; } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres >= litres { self.litres = self.litres - litres; return true } else { return false } } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres >= litres { self.litres = self.litres - litres; return true; } false } }
accept: impl Tank { fn burn(&mut self, litres: f64) -> bool { if self.litres >= litres { self.litres = self.litres - litres; return true } false } }
reject: impl Tank { fn burn(&self, litres: f64) -> bool { if self.litres < litres { return false; } self.litres -= litres; true } } => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ^\s*struct\b => Tank is there already. Start with impl.
coach: \bif\s*\( => Rust needs no brackets there.
coach: burn\s*\(\s*(mut\s+|&\s*)?self\b(?!\s*:) => It changes the tank: &mut self
coach: ^\s*fn\b => The method stands in impl Tank { }
coach: \bif\s+litres\s*<\s*litres => The field is self.litres.
coach: self\s*\.\s*litres\s*<=\s*litres => Exactly enough will do: <
coach: \b(True|False)\b => Small letters: true, false
coach: f64\s*\)\s*\{ => Announce the bool with ->
coach: \bif\s+self\s*\.\s*litres\s*-\s*litres => Compare the two straight, with <
coach: \+= => Take them out, with -=
coach: -=\s*litres\s*;\s*\}\s*\}\s*$ => Now hand back true.
coach: \}\s*;\s*$ => No ; after the last brace.
miss: Ask first, with an if. Then take the litres out, and hand back true.
hint: The field is self.litres. The parameter is litres.
says: An honest tank. It says no in the harbour, and not out at sea.
```

You can now write a method that looks, one that changes, and a `new` that builds. That is all <<qid:rs_exp_08>> wants.

```checkpoint
choose: What is `&self` in a method?
  ( ) The type | The type stands behind impl.
  (x) The value before the dot, on loan | Yes. The method may look at it.
  ( ) A copy of the value | Nothing is copied. It is a loan.
predict: What does this print?
  given:
    struct Rope {
        metres: i32,
    }
    impl Rope {
        fn half(&self) -> i32 {
            self.metres / 2
        }
    }
  code:
    let long = Rope { metres: 40 };
    let short = Rope { metres: 6 };
    println!("{}", short.half());
  answer: 3
  why: self is short here, and half of 6 is 3.
choose: Which of these methods needs `&mut self`?
  ( ) One that shows how full the tank is | Showing is only looking.
  (x) One that fills the tank | Yes. It changes a field.
  ( ) One that asks whether there is enough | That answers without a change.
```

## One of these, no other {#exp.enums}

There is one mast on Marit's office, and one flag flies from it at a time. Calm. Fog. Wind, and then she adds how strong it is. You could write 1, 2 and 3 for them. But what would a 7 mean?

```rust item id=signal
enum Signal {
    Calm,
    Fog,
    Wind(i32),
}
```

An [[enum]] is a type with a fixed list of cases. A `Signal` is one of these three, and nothing else fits. Each case is called a [[variant]]. The third one carries a value: a number travels with the flag.

```widget anatomy id=flag-box
code:
  enum Signal {
      Calm,
      Fog,
      Wind(i32),
  }
piece: enum | the first word | One of the following.
piece: Signal | the name | A type, so it starts with a capital.
piece: { | the opening brace | The list begins.
piece: Calm, | a case | A flag that says it all.
piece: Fog, | a case | The second one.
piece: Wind(i32), | a case with a value | An i32 comes with it.
piece: } | the closing brace | No other case exists.
```

To make a value, write the type, two colons and the case. To read one, use `match`:

```rust body id=who-rows uses=signal
let today = Signal::Wind(9);
let rowers = match today {
    Signal::Calm => 1,
    Signal::Fog => 0,
    Signal::Wind(w) => 2 + w / 4,
};
println!("{} rowers", rowers);
```

```output
4 rowers
```

The pattern `Signal::Wind(w)` opens the case and puts its number in a box called `w`. You have seen that before, with `Some(k)`.

```widget scene id=flags follows=who-rows
title: One value, three shapes
step: A Signal has one of three shapes. This one is Wind, with a 9.
  line: 1
  tile today "Wind, 9" new
  tile Calm
  tile Fog
  tile Wind "takes a number"
step: The match tries the shapes from top to bottom. The first two do not fit.
  line: 4
  tile today "Wind, 9"
  tile Calm "does not fit"
  tile Fog "does not fit" read
  tile Wind "takes a number"
step: The third one fits. The 9 goes into w, and 2 + 9 / 4 is 4.
  line: 5
  tile today "Wind, 9"
  tile Calm "does not fit"
  tile Fog "does not fit"
  tile Wind "w is 9" read
```

### Old friends

And that is no accident. `Option` is an enum, and its cases are `Some` and `None`. `Result` is one as well, with `Ok` and `Err`. The crab pot was a flag all along. Everybody uses these four, so you may leave out the type in front of them.

### A new flag

Next spring Marit buys a fourth flag. She adds one line to the enum, and the compiler goes through the whole program for her. Each `match` that does not know the new case is refused, by name:

```widget spot id=fourth-flag
title: The new flag
prompt: The compiler refuses this. Which line starts the match that forgets a case?
given:
  enum Signal {
      Calm,
      Fog,
      Wind(i32),
      Ice,
  }
code:
  let today = Signal::Ice;
  let rowers = match today {
      Signal::Calm => 1,
      Signal::Fog => 0,
      Signal::Wind(w) => 2 + w / 4,
  };
answer: 2
why: Nobody says what happens with Ice.
why 1: Ice is on the list, so this is fine.
fixed: let rowers = match today { Signal::Ice => 0,
```

That is a good reason to go without `_` here. It would swallow the ice without a word.

You can now make a type with a fixed list of cases, and `match` on it. That is what sat inside <<qid:rs_ama_04>> and <<qid:rs_ama_07>>.

```checkpoint
choose: What is `Option`?
  ( ) A word of the language, like let | It is a type, and you could have written it.
  (x) An enum with two cases | Yes, Some with a value, and None.
  ( ) A struct with two fields | Then it would hold both at once.
predict: What does this print?
  given:
    enum Catch {
        Nothing,
        Crabs(i32),
    }
  code:
    let pot = Catch::Crabs(9);
    let coins = match pot {
        Catch::Nothing => 0,
        Catch::Crabs(n) => n * 2,
    };
    println!("{}", coins);
  answer: 18
  why: The 9 goes into n, and 9 * 2 is 18.
choose: An enum gets a new case. A `match` without `_` does not know it. What happens?
  ( ) The program stops when it meets that case | It never gets to run.
  ( ) The case is skipped | Rust does not skip in silence.
  (x) The compiler refuses, and names the case | Yes, and so you find every place.
```

## A promise with a name {#exp.traits}

There is a sheet of paper on the wall of the harbour office. "Whoever signs this can make a noise." The foghorn has signed. So has Gustav, the gull. He did not read it.

Such a sheet is a [[trait]]: a list of what a type promises to do.

```rust item id=loud
trait Loud {
    fn times(&self) -> i32 {
        1
    }
    fn call(&self) -> String;
}
```

Two methods stand on it. `call` ends in a `;` and has no braces. It is a [[required-method|required method]], and everybody who signs has to write it. `times` has a body. That is a [[default-method|default method]], a ready-made answer. You get it for nothing, and you may write your own instead.

Now for the signature:

```rust item id=gull uses=loud
struct Gull {
    fish: i32,
}

impl Loud for Gull {
    fn call(&self) -> String {
        let n = self.fish;
        format!("mine: {}", n)
    }
}
```

```rust body id=ask-gustav uses=loud,gull
let gustav = Gull { fish: 3 };
println!("{}", gustav.call());
println!("{}", gustav.times());
```

```output
mine: 3
1
```

`impl Loud for Gull` reads as: here is how a gull keeps the promise. This [[trait-impl|impl block]] is for one trait and one type. The head of each method has to match the trait. Only the `;` becomes a body.

Why all this paper? Because others can rely on it. When fog comes in, Marit needs something loud. She does not ask whether it has feathers. She asks whether it has signed. Next year somebody buys a siren. It signs too, and nothing else in the harbour has to change.

```widget scene id=promise follows=ask-gustav
title: Two lines to fill
step: The sheet on the wall has two lines. One is empty, and one is filled in.
  tile call "must be written" new
  tile times "gives 1" new
step: A gull signs. He writes the first line himself.
  tile call "written by Gull" write
  tile times "gives 1"
  object gustav Gull fish=3 new
step: This runs what the gull wrote.
  line: 2
  tile call "written by Gull" read
  tile times "gives 1"
  object gustav Gull fish=3 read
  screen mine: 3
step: He never wrote the second one, so the ready answer counts.
  line: 3
  tile call "written by Gull"
  tile times "gives 1" read
  object gustav Gull fish=3
  screen 1
```

### What a trait is not

It has no fields. A trait says what a type can do, and not what it has. The gull has fish, and the foghorn has none. Both can call.

You have met traits before. `Clone`, `Copy` and `Debug` are three of them. `#[derive(Debug)]` writes the impl block for you, and `{:?}` works on every type that has signed.

A trait is good for a method that hands back a text on loan, too:

```rust item id=what-kind
trait Kind {
    fn kind(&self) -> &str {
        "thing"
    }
    fn legs(&self) -> i32;
}
```

The `&` is a loan, as you know. Who lends the text, and for how long, comes three sections from here. And you see that the two sorts of method may come in any order.

```widget spot id=half-signed
title: He forgot something
prompt: The compiler refuses this. At which line does it point?
given:
  trait Kind {
      fn kind(&self) -> &str {
          "thing"
      }
      fn legs(&self) -> i32;
  }
code:
  struct Crab;
  impl Kind for Crab {
      fn kind(&self) -> &str {
          "crab"
      }
  }
answer: 2
why: This promise is half kept. legs is missing, and it has no ready answer.
why 3: Your own answer in place of the ready one is allowed.
fixed: impl Kind for Crab { fn legs(&self) -> i32 { 10 }
```

```widget cell id=sign-the-foghorn
title: Sign for the foghorn
given:
  trait Loud {
      fn times(&self) -> i32 {
          1
      }
      fn call(&self) -> String;
  }
  struct Foghorn;
task: Implement Loud for Foghorn, with both methods. call returns String::from("ooo"), and times returns 3.
ctx: item
start: impl
key:
  impl Loud for Foghorn {
      fn call(&self) -> String {
          String::from("ooo")
      }
      fn times(&self) -> i32 {
          3
      }
  }
accept: impl Loud for Foghorn { fn times(&self) -> i32 { 3 } fn call(&self) -> String { String::from("ooo") } }
accept: impl Loud for Foghorn { fn call(&self) -> String { "ooo".to_string() } fn times(&self) -> i32 { 3 } }
accept: impl Loud for Foghorn { fn times(&self) -> i32 { 3 } fn call(&self) -> String { "ooo".to_string() } }
accept: impl Loud for Foghorn { fn call(&self) -> String { return String::from("ooo"); } fn times(&self) -> i32 { return 3; } }
accept: impl Loud for Foghorn { fn times(&self) -> i32 { return 3; } fn call(&self) -> String { return String::from("ooo"); } }
accept: impl Loud for Foghorn { fn call(&self) -> String { "ooo".to_owned() } fn times(&self) -> i32 { 3 } }
accept: impl Loud for Foghorn { fn call(&self) -> String { "ooo".into() } fn times(&self) -> i32 { 3 } }
accept: impl Loud for Foghorn { fn call(&self) -> String { format!("ooo") } fn times(&self) -> i32 { 3 } }
accept: impl Loud for Foghorn { fn call(&self) -> String { let s: String = String::from("ooo"); s } fn times(&self) -> i32 { 3 } }
accept: impl Loud for Foghorn { fn times(&self) -> i32 { 3 } fn call(&self) -> String { "ooo".to_owned() } }
accept: impl Loud for Foghorn { fn times(&self) -> i32 { 3 } fn call(&self) -> String { "ooo".into() } }
accept: impl Loud for Foghorn { fn times(&self) -> i32 { 3 } fn call(&self) -> String { format!("ooo") } }
accept: impl Loud for Foghorn { fn times(&self) -> i32 { 3 } fn call(&self) -> String { let s: String = String::from("ooo"); s } }
free: s
accept: impl Loud for Foghorn { fn call(&self) -> String { return "ooo".to_string(); } fn times(&self) -> i32 { return 3; } }
accept: impl Loud for Foghorn { fn times(&self) -> i32 { return 3; } fn call(&self) -> String { "ooo".to_string() } }
accept: impl Loud for Foghorn { fn times(&self) -> i32 { return 3 } fn call(&self) -> String { String::from("ooo") } }
accept: impl Loud for Foghorn { fn call(&self) -> String { return String::from("ooo") } fn times(&self) -> i32 { 3 } }
accept: impl Loud for Foghorn { fn times(&self) -> i32 { return 3 } fn call(&self) -> String { "ooo".to_string() } }
accept: impl Loud for Foghorn { fn call(&self) -> String { return "ooo".to_string() } fn times(&self) -> i32 { 3 } }
reject: impl Foghorn for Loud { fn call(&self) -> String { String::from("ooo") } fn times(&self) -> i32 { 3 } } => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: impl\s+Foghorn => The trait comes first: impl Loud for Foghorn
coach: \{\s*"ooo"\s*\} => That text is a &str, and call promised a String.
coach: ^\s*trait\b => The trait is there already. Start with impl.
coach: ^(?![\s\S]*\btimes\b) => And times? It returns 3.
coach: ^(?![\s\S]*\bcall\b) => And call? It returns the text.
coach: println => Hand the text back instead.
coach: [{}]\s*(call|times)\s*\( => Each method starts with fn.
coach: fn\s+\w+\s*\(\s*\) => A method needs its &self.
coach: (?<!return\s)String::from\s*\(\s*"ooo"\s*\)\s*;\s*\} => That ; throws the text away.
coach: \{\s*3\s*;\s*\} => That ; throws the 3 away.
coach: "(?!ooo")[^"]*" => Letter for letter: ooo
coach: \{\s*1\s*\} => Here, times returns 3.
coach: let\s+(\w+)\b[^;]*;\s*\1\s*;\s*\} => That ; throws the text away.
coach: \}\s*;\s*$ => No ; after the last brace.
miss: impl Trait for Type, and in the braces a body for each method.
hint: Look at the gull. Then replace the ready answer too.
says: Three times, and the windows rattle.
```

You can now write a trait, sign it for a type, and give a method a ready answer. Try <<qid:rs_exp_01>> and <<qid:rs_exp_02>>, and then <<qid:rs_exp_06>>, which wants both kinds of method. In the last chapter, <<qid:rs_mas_03>> puts such a type in a box.

```checkpoint
choose: In a trait, a method ends in a `;` and has no body. What does that say?
  ( ) It does nothing | It does what each type writes.
  (x) Every type that signs has to write it | Yes. It is required.
  ( ) A type may leave it out | That goes for a method with a body.
predict: What does this print?
  given:
    trait Floats {
        fn metres(&self) -> i32 {
            2
        }
    }
    struct Raft;
    struct Ferry;
    impl Floats for Raft {}
    impl Floats for Ferry {
        fn metres(&self) -> i32 {
            9
        }
    }
  code:
    print!("{} ", Raft.metres());
    println!("{}", Ferry.metres());
  answer: 2 9
  why: The raft takes the ready answer, and the ferry has its own.
fill: What goes between the trait and the type?
  code:
    trait Wet {}
    struct Dog;
    impl Wet [[1]] Dog {}
  blank: for | the word
  wrong: in => That word belongs to the head of a loop.
  why: The trait stands before the word, the type behind it.
```

## A locker for anything {#exp.generics}

There are lockers behind the ferry house. You put a thing in, and later you get the same thing back. The locker does not care what it is. An oar, a sandwich, a trombone.

Your functions do care. One that takes an `i32` is no use for a text. Must you write it again for each type? No. You leave the type open:

```rust item id=swap
fn swap<T>(p: (T, T)) -> (T, T) {
    (p.1, p.0)
}
```

```rust body id=two-swaps uses=swap
let a = swap((2, 5));
let b = swap(("bow", "aft"));
println!("{:?}", a);
println!("{:?}", b);
```

```output
(5, 2)
("aft", "bow")
```

The `T` between `<` and `>` is a [[generic-parameter|generic parameter]]. It is a name for a type that nobody has chosen yet. By custom it is one capital letter. Behind the brackets, `T` stands wherever a type can stand.

```widget anatomy id=open-type
code:
  fn swap<T>(p: (T, T)) -> (T, T) {
because: fragment
piece: fn swap | the name | A function, as always.
piece: <T> | the open type | Let us call it T.
piece: (p: (T, T)) | what goes in | A tuple of two. Both have the same type.
piece: -> (T, T) | what comes out | A tuple of that same type.
piece: { | the opening brace | The job begins.
```

### Who chooses?

The caller does. In the first call Rust sees whole numbers, so `T` is `i32`. In the second one it is `&str`. All this is settled before the program runs. The compiler writes a finished function for each type that somebody uses. That has a name as long as a pier, [[monomorphisation]].

So a generic function is not slower than one that you write by hand. The price is paid elsewhere: the compiler works longer, and the program gets a bit bigger.

```widget scene id=lockers
title: Two calls, two functions
step: So far there is one text with an open type.
  tile "swap<T>" "T is open" new
step: A call with whole numbers. The compiler writes a function for i32.
  expr {swap((2, 5))}
  tile "swap<T>" "T is open" read
  tile "for i32" "finished" new
step: A call with texts. It writes one for &str.
  expr {swap(("bow", "aft"))}
  tile "swap<T>" "T is open" read
  tile "for i32" "finished"
  tile "for &str" "finished" new
step: Whole numbers again. That one is there, so nothing new is written.
  expr {swap((7, 1))}
  tile "swap<T>" "T is open"
  tile "for i32" "finished" read
  tile "for &str" "finished"
```

You have used open types for a while. `Vec` has one, and `Option` too. In `Vec<f64>` you fill it in yourself.

What can you do with a value when you know nothing about it? Not much. You can put it somewhere, and hand it on. You cannot print it or compare it, because not every type can do that. Try, and the compiler refuses the function itself, before anybody has called it. The next section takes care of that.

There may be more than one open type. They stand between the same two signs, with commas: `<A, B>`.

```widget predict id=first-of-two
prompt: What does this print?
given:
  fn first<T>(p: (T, T)) -> T {
      p.0
  }
code:
  let a = first((8, 3));
  let b = first(("ebb", "go"));
  println!("{} {}", a, b);
option: 8 ebb (x)
  why: Yes. One function in the text, two in the program.
option: 8 3
  why: Each call hands back only the first one.
option: Nothing, it is an error
  why: In each call, both values have the same type. That is all it asks.
```

```widget cell id=keep-the-left-one
title: Two open types
task: Define a generic function named keep_left, with two open types, L and R. It takes left: L and right: R, and returns left.
ctx: item
start: fn keep_left<
key:
  fn keep_left<L, R>(
      left: L, right: R
  ) -> L {
      left
  }
accept: fn keep_left<R, L>(left: L, right: R) -> L { left }
accept: fn keep_left<L, R>(left: L, _right: R) -> L { left }
accept: fn keep_left<L, R>(left: L, _: R) -> L { left }
accept: fn keep_left<L, R>(left: L, right: R) -> L { return left; }
reject: fn keep_left<T>(left: T, right: T) -> T { left } => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: keep_left\s*\( => Announce the types first: keep_left<L, R>
coach: \{\s*let\b => It needs no box. Hand left back at once.
coach: \{\s*left\s*; => That ; throws it away.
coach: \}\s*;\s*$ => No ; after the last brace.
miss: The name, <L, R>, the two parameters, an arrow and L.
hint: Several open types have commas between them.
says: An oar and a trombone. You keep the oar.
```

You can now write one function for any type. <<qid:rs_exp_03>> asks for a very short one.

```checkpoint
choose: Who decides what `T` is?
  ( ) Whoever writes the function | They leave it open.
  (x) Whoever calls it | Yes. The value in the call says it.
  ( ) The program, while it runs | By then it has long been settled.
choose: When are the finished functions written?
  (x) While the compiler works | Yes, one for each type in use.
  ( ) When the first call runs | Then the program would have to wait for them.
  ( ) Never, one function takes all types | In your text, yes. Not in the program.
predict: What does this print?
  given:
    fn second<A, B>(
        a: A, b: B
    ) -> B {
        b
    }
  code:
    println!("{}", second(4, "nets"));
  answer: nets
  why: A is a number here, and B is a text. The text comes back.
```

## Any type that can {#exp.bounds}

Which of two values is more? For numbers that is a fair question. For two foghorns it is not. So this is refused:

```rust item id=which-is-more error="E0369 binary operation `>` cannot be applied to type `T`"
fn more<T>(a: T, b: T) -> bool {
    a > b
}
```

`T` can be anything, and "anything" cannot be compared. Rust does not wait until somebody calls it with a foghorn. It asks you to say what `T` has to be able to do. Its message even names what is missing:

```rust item id=more
fn more<T: PartialOrd>(
    a: T, b: T
) -> bool {
    a > b
}
```

```rust body id=compare-them uses=more
println!("{}", more(9, 4));
println!("{}", more(2.5, 3.5));
```

```output
true
false
```

The part behind the colon is a [[trait-bound|trait bound]]. It names a trait that the type must have. [[partial-ord|PartialOrd]] is the trait behind `<` and `>`. Numbers have it, and so have texts, which go by the alphabet, more or less.

A bound is a deal with two sides. Inside the function you may do more, because every `T` can do it. Outside, fewer types get in. A foghorn stays at the gate, however loud it complains.

Your own traits work here as well. A function with `T: Loud` takes a gull or a foghorn, and inside it you may write `x.call()`. So this is where the paper on the wall pays off.

```widget scene id=gate follows=compare-them
title: The guard at the gate
step: Only types with PartialOrd may pass. The sign hangs on the function.
  tile gate "T: PartialOrd" new
step: A whole number has it. The gate opens.
  line: 1
  tile gate "T: PartialOrd" read
  tile i32 "may pass" new
  screen true
step: A number with a point has it as well.
  line: 2
  tile gate "T: PartialOrd" read
  tile i32 "may pass"
  tile f64 "may pass" new
  screen false
step: A Foghorn has never signed for that. A call with two of them is not built.
  tile gate "T: PartialOrd" read
  tile i32 "may pass"
  tile f64 "may pass"
  tile Foghorn "turned away" new
```

### Two bounds and more

Another one you will meet is `Copy`. With `T: Copy`, you may use a value twice, because it copies itself. Without it, the first use moves the value away:

```widget spot id=used-twice
title: One value, two places
prompt: The compiler stops at line 3. But which line lacks a word?
code:
  fn both<T>(x: T) -> (T, T) {
      let left = x;
      let right = x;
      (left, right)
  }
answer: 1
why: By line 3 the value has moved to left. With T: Copy it is still there.
why 3: There is nothing wrong with using x twice, if x copies itself.
because: stops elsewhere
fixed: fn both<T: Copy>(x: T) -> (T, T) {
```

If you need two promises, join them with a plus, as in `T: Copy + PartialOrd`. When the list gets long, it may move behind the head, after the word [[where-clause|where]]. It means the same.

```rust item id=with-where
fn is_between<T>(
    low: T, x: T, top: T
) -> bool
where
    T: PartialOrd,
{
    low <= x && x <= top
}
```

This one says whether `x` lies between two others, with the edges. Ask for what you need, and not for more. Each bound keeps somebody out.

```widget cell id=does-it-fit
title: Does it fit?
task: Define a generic function named fits, with the bound T: PartialOrd. It takes size: T and room: T. It returns true when size is at most room.
ctx: item
start: fn fits<
key:
  fn fits<T: PartialOrd>(
      size: T, room: T
  ) -> bool {
      size <= room
  }
accept: fn fits<T: PartialOrd>(size: T, room: T) -> bool { room >= size }
accept: fn fits<T: PartialOrd>(size: T, room: T) -> bool { if size <= room { true } else { false } }
accept: fn fits<T: PartialOrd>(size: T, room: T) -> bool { if size <= room { return true; } false }
accept: fn fits<T: PartialOrd>(size: T, room: T) -> bool { let ok: bool = size <= room; ok }
accept: fn fits<T: PartialOrd>(size: T, room: T) -> bool { if size <= room { return true; } else { return false; } }
accept: fn fits<T: PartialOrd>(size: T, room: T) -> bool { if size <= room { return true; } return false; }
accept: fn fits<T: PartialOrd>(size: T, room: T) -> bool { if size > room { false } else { true } }
accept: fn fits<T: PartialOrd>(size: T, room: T) -> bool { return size <= room; }
accept: fn fits<T: std::cmp::PartialOrd>(size: T, room: T) -> bool { size <= room }
free: ok
accept: fn fits<T: PartialOrd>(size: T, room: T) -> bool { if size <= room { return true } else { return false } }
accept: fn fits<T: PartialOrd>(size: T, room: T) -> bool { if size <= room { return true } false }
accept: fn fits<T: PartialOrd>(size: T, room: T) -> bool { if size > room { return false; } true }
accept: fn fits<T: PartialOrd>(size: T, room: T) -> bool { if size > room { return false; } else { return true; } }
accept: fn fits<T: PartialOrd>(size: T, room: T) -> bool { if size > room { return false } else { return true } }
accept: fn fits<T: PartialOrd>(size: T, room: T) -> bool { if size > room { return false } true }
reject: fn fits<T>(size: T, room: T) -> bool { size <= room } => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: \{\s*(return\s*)?\(\s*(size|room) => Rust warns about the outer brackets.
coach: Copy\s*\+|\+\s*Copy => PartialOrd is enough. Each bound keeps somebody out.
coach: fits\s*<\s*T\s*> => Say what T has to be able to do: T: PartialOrd
coach: fits\s*\( => Announce T first: fits<T: PartialOrd>
coach: <\s*T\s*= => A colon goes behind T.
coach: T\s*:\s*Copy\s*> => Comparing needs PartialOrd.
coach: =< => At most is written <=
coach: T\s*\)\s*\{ => Announce the bool with ->
coach: \{\s*size\s*<=\s*room\s*;\s*\} => That ; throws the answer away.
coach: size\s*<\s*room(?!\s*\|)|room\s*>\s*size(?!\s*\|) => Exactly as big fits too.
coach: let\s+(\w+)\b[^;]*;\s*\1\s*;\s*\} => That ; throws the answer away.
coach: \|\|\s*(size|room)\s*==|==\s*(size|room)\s*\|\| => One sign asks both: <=
coach: (?<!\w)!\s*\( => Ask it straight, without the !
coach: T\s*:\s*Ord\b => Ord keeps every f64 out. Take PartialOrd.
coach: \}\s*;\s*$ => No ; after the last brace.
miss: The name, the bound in < >, two parameters, -> bool, and the question.
hint: At most is written with two signs.
says: The boat is in the shed, and the door shuts.
```

You can now ask of a type what your function needs. <<qid:rs_exp_05>> needs one bound, and <<qid:rs_exp_07>> needs two.

```checkpoint
choose: What does `T: Copy` say?
  ( ) The function makes a copy of itself | It speaks of the values.
  (x) Only types that copy themselves fit | Yes. So a value may be used twice.
  ( ) T is the type Copy | Copy is a trait. T is any type that has it.
fill: Two bounds. What joins them?
  code:
    fn most<T: Copy [[1]] PartialOrd>(
        row: &Vec<T>
    ) -> T {
        let mut top = row[0];
        for &x in row {
            if x > top { top = x; }
        }
        top
    }
  blank: + | the sign
  wrong: , => A comma would start another open type.
  wrong: & => Think of a sum.
  why: The plus asks for both.
spot: Which line does the compiler refuse?
  given:
    struct Foghorn;
    fn more<T: PartialOrd>(
        a: T, b: T
    ) -> bool {
        a > b
    }
  code:
    let a = more(7, 5);
    let b = more("ebb", "flow");
    let c = more(Foghorn, Foghorn);
  answer: 3
  why: Foghorn does not have PartialOrd.
```

## How long a loan lasts {#exp.lifetimes}

Marit writes permits. "You may use the old pier." One autumn a storm takes the pier. The permit still hangs on the wall, but it leads nowhere.

A loan is like that. It is good as long as the thing is there. If a struct holds a loan, Rust wants that in writing:

```rust item id=no-date error="E0106 missing lifetime specifier"
struct Entry {
    metres: f64,
    place: &str,
}
```

"Specifier" is a big word for a small mark. Here it is:

```rust item id=entry
struct Entry<'a> {
    metres: f64,
    place: &'a str,
}
```

```rust body id=in-the-log uses=entry
let text = String::from("Skarv");
let first = Entry {
    metres: 3.5,
    place: &text,
};
println!("{}", first.place);
```

```output
Skarv
```

Read `'a` as "tick a". It is a [[lifetime]], a name for the time that a loan lasts. It stands behind the name of the struct and in the field, and so it ties the two together. An `Entry` can be used only while the text is there.

The mark makes nothing live longer. Write a later date on the permit, and the pier still falls down. It only tells the compiler what to compare.

```rust body id=too-late uses=entry error="E0597 `t` does not live long enough"
let first;
{
    let t = String::from("pier");
    first = Entry {
        metres: 3.5,
        place: &t,
    };
}
println!("{}", first.metres);
```

```widget scene id=permit follows=too-late
title: A permit for a pier that is gone
step: The inner braces make a text.
  line: 3
  box t String "pier" new
step: The entry holds a loan of it.
  line: 6
  box t String "pier"
  label first.place -> t new
step: The braces close. The text goes, and the loan points at nothing.
  line: 8
  box t String "pier" gone
  label first.place -> t
step: Somebody still wants the entry. So the program is never built.
  line: 9
  tile "first.place" "leads nowhere"
  tile compiler "stops here" new
```

A loan of something that is gone is a [[dangling-reference|dangling reference]]. In some languages that is a bug you find in March. Here it does not get past the compiler.

### Where are all the others?

You have written many functions with `&`, and never a `'a`. That is because the compiler fills in the usual ones. For `fn kind(&self) -> &str` it assumes that the answer is on loan from `self`. This is called [[lifetime-elision]]. Only when it cannot tell which loan comes back does it ask you.

One lifetime has a fixed name, [[static-lifetime|'static]]. Such a loan can last as long as the program. A text in quotes has the type `&'static str`, because it is a part of the program itself.

```widget cell id=draw-a-chart
title: A chart on loan
task: Define a struct named Chart with the lifetime 'a. Its one field, depths, is a loan of a Vec<f64>, with that lifetime.
ctx: item
start: struct Chart
key:
  struct Chart<'a> {
      depths: &'a Vec<f64>,
  }
reject: struct Chart { depths: &Vec<f64> } => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: Chart\s*\{ => The mark stands behind the name too: Chart<'a>
coach: &\s*a\b|<\s*a\s*> => The mark has a tick: 'a
coach: 'a\s*& => The & goes first: &'a
coach: 'static => That is for the whole program. Take 'a.
coach: '(?!a\b)\w => The task calls it 'a.
coach: \bmut\b => It only looks. Leave out mut.
coach: :\s*Vec => A loan needs its &.
coach: &\s*Vec => The & needs its 'a.
coach: \bdepth\b => Letter for letter: depths
coach: \[\s*f64 => That is a slice. Take Vec<f64>.
coach: Vec\s*([,}]|<\s*i) => It holds f64 values: Vec<f64>
coach: f64\s*>\s*; => No ; behind a field.
coach: \{[^}]*$ => Close the { with a }
coach: \}\s*;\s*$ => No ; after the last brace.
miss: The name with <'a>, and a field whose & has the 'a right behind it.
hint: Look at Entry. Yours lends out a row.
says: The chart is good as long as the row is there.
```

You can now read a `'a`, and tie a struct to what it borrows. <<qid:rs_exp_04>> asks for such a struct.

```checkpoint
choose: What does `'a` do?
  ( ) It makes the text live longer | Nothing can do that from the outside.
  (x) It names how long a loan lasts | Yes. The compiler uses it to compare.
  ( ) It copies the text | An & never copies the thing.
choose: An `Entry<'a>` holds a loan of a text. Which one has to last longer?
  (x) The text | Yes, or exactly as long.
  ( ) The entry | Then its loan would point at nothing.
  ( ) Neither, they are apart | The loan ties them.
spot: Which line lacks its lifetime?
  code:
    struct Page<'a> {
        lines: i32,
        title: &'a str,
        writer: &str,
    }
  answer: 4
  why: A struct says how long each of its loans lasts.
  why 2: A number is no loan. It needs no lifetime.
  fixed: writer: &'a str,
```

## Something that can be walked {#exp.own-iterator}

Before the Tern leaves, Tamsin counts down. Three, two, one, push. Juno would be offended without it.

You can walk along a row with `for`. Can you walk along something of your own? You can, if you sign the right sheet of paper. It is a trait, and its name is [[iterator-trait|Iterator]]:

```rust item id=countdown
struct Countdown {
    left: i32,
}

impl Iterator for Countdown {
    type Item = i32;
    fn next(
        &mut self
    ) -> Option<i32> {
        if self.left < 1 {
            return None;
        }
        self.left -= 1;
        Some(self.left + 1)
    }
}
```

```rust body id=push-off uses=countdown
let start = Countdown { left: 3 };
for n in start {
    println!("{}", n);
}
println!("push!");
```

```output
3
2
1
push!
```

There is no row anywhere. The numbers are made one by one, when somebody asks. Nothing is stored but the one number in `left`, so you could count down from a million in the same small space.

The trait wants two things from you. The first is a type: `type Item = i32;` says what kind of value comes out. A type that belongs to a trait is an [[associated-type|associated type]].

The second is a method, `next`. It hands out one value in `Some`, or says `None` when there are no more. Inside it, you change `self`, so that the next call finds another state. That is why it takes `&mut self`. Here it first takes 1 off. The answer is the number from before, so the last line adds the 1 again.

The `for` does the rest. It calls `next` again and again, opens each `Some`, and stops at the first `None`.

```widget scene id=rounds follows=push-off
title: What the for loop asks
step: A Countdown is no more than a number.
  line: 1
  object start Countdown left=3 new
step: The loop calls next. It takes 1 off, and hands out the 3.
  line: 2
  object start Countdown left=2 write
  tile next "Some(3)" new
step: The second call hands out the 2.
  line: 2
  object start Countdown left=1 write
  tile next "Some(2)" write
step: The third one hands out the 1.
  line: 2
  object start Countdown left=0 write
  tile next "Some(1)" write
step: The fourth finds nothing left. None ends the loop.
  line: 5
  tile next "None" write
  screen push!
```

### The rest comes for free

You wrote one method. But `Iterator` has dozens with a ready answer, and all of them lean on `next`. So `map`, `filter`, `sum` and `fold` work for your type too. That is what a trait with ready answers can do for you.

```widget predict id=add-the-countdown
prompt: What does this print?
given:
  struct Countdown {
      left: i32,
  }
  impl Iterator for Countdown {
      type Item = i32;
      fn next(
          &mut self
      ) -> Option<i32> {
          if self.left < 1 {
              return None;
          }
          self.left -= 1;
          Some(self.left + 1)
      }
  }
code:
  let start = Countdown { left: 4 };
  let all: i32 = start.sum();
  println!("{}", all);
option: 4
  why: That is how many there are. sum adds them.
option: 10 (x)
  why: Yes. 4 + 3 + 2 + 1, and you never wrote sum.
option: Nothing, Countdown has no sum
  why: It has one since you wrote next.
```

What if `next` forgets to change something? Then the same value comes out for ever. In this program, `take(3)` pulls the brake after three values:

```widget spot id=stuck-at-two
title: Going nowhere
prompt: This should print 2 4 6, but it prints 2 2 2. Which line is to blame?
code:
  struct Evens {
      at: i32,
  }
  impl Iterator for Evens {
      type Item = i32;
      fn next(
          &mut self
      ) -> Option<i32> {
          let now = self.at + 2;
          Some(now)
      }
  }
  fn main() {
      let all = Evens { at: 0 };
      for n in all.take(3) {
          print!("{} ", n);
      }
  }
answer: 9
why: It works out the next number, but it never puts it into self.
why 15: take(3) only stops the loop. The numbers come from next.
because: wrong result
output: 2 4 6
fixed: self.at += 2; let now = self.at;
```

You can now make a type that hands out values one by one. <<qid:rs_exp_09>> asks for exactly that.

```checkpoint
choose: What does `next` answer when nothing is left?
  ( ) 0 | A 0 could be a value like any other.
  (x) None | Yes. That is how the loop knows.
  ( ) It stops the program | Coming to the end is no accident.
fill: Which word names the type of the values?
  code:
    struct Ticks;
    impl Iterator for Ticks {
        type [[1]] = i32;
        fn next(
            &mut self
        ) -> Option<i32> {
            None
        }
    }
  blank: Item | the word
  wrong: item => It is a type, so it starts with a capital.
  why: The trait wants a type called Item.
choose: `Countdown { left: 5 }` is walked with a `for`. What are the first two values?
  ( ) 1 and 2 | It counts down.
  ( ) 4 and 3 | next takes 1 off, and then adds it again for the answer.
  (x) 5 and 4 | Yes. The answer is the number from before.
```

## Passing the bad news on {#exp.errors}

Juno writes down how many boats came in. On most days the slip says 8. On some days it says "eight, I think".

A text is not a number, even when it looks like one. The method [[parse]] tries to make one of it. That can go wrong, so it answers with a `Result`:

```rust body id=two-slips
let good = "8".parse::<i32>();
let bad = "eight".parse::<i32>();
println!("{:?}", good);
println!("{:?}", bad.is_err());
```

```output
Ok(8)
true
```

`is_err` asks whether it went wrong. And `parse` has to know which type you want. You can say it in the call, with `::<i32>`. Rust people call that sign the turbofish. It is the only fish in Pinch that is safe from Gustav. Or you write the type at the box, as in `let n: i32`.

### Not my problem

What does a function do with an `Err` that it cannot help? It hands it to its caller. You could write a `match` for that each time. Or one sign:

```rust item id=two-days
fn two_days(
    a: &str, b: &str
) -> Result<
    i32, std::num::ParseIntError
> {
    let first: i32 = a.parse()?;
    let second: i32 = b.parse()?;
    Ok(first + second)
}
```

```rust body id=both-ways uses=two-days
let fine = two_days("8", "5");
println!("{:?}", fine);
let late = two_days("eight", "5");
println!("{}", late.is_err());
```

```output
Ok(13)
true
```

Look at the end of the two lines with `let`. The [[question-mark|question mark]] opens the `Result` in front of it. If it is an `Ok`, you get the value, and the next line follows. If it is an `Err`, the function returns that `Err` at once. The lines below it never run. So below a `?` you can go on as if all were well, because otherwise you would not be there.

```widget scene id=relay follows=both-ways
title: One slip is good, the other is not
step: Two good slips. The first ? opens its Ok, and first is 8.
  line: 1
  frame main wait
  frame two_days first=8 new
step: The second one is opened too.
  line: 1
  frame main wait
  frame two_days first=8 second=5 write
step: Both are there, so the function hands back an Ok with the sum.
  line: 2
  frame main read
  frame two_days gone
  screen Ok(13)
step: The other call. "eight" gives an Err, and the ? sees it.
  line: 3
  frame main wait
  frame two_days a=eight new
step: The function stops right there. The Err is now in late, and b was never read.
  line: 3
  frame main late=Err write
  frame two_days gone
step: What happens next is for main to decide.
  line: 4
  frame main late=Err read
  screen true
```

So the head has to promise a `Result`. The long name in it is a [[path]], like an address: in `std`, the library that comes with Rust, in its part `num`, there lives `ParseIntError`. It is the error for whole numbers.

Does `?` work with an `Option`? Yes, in a function that returns an `Option`. Then a `None` goes back to the caller.

```widget spot id=no-way-out
title: No way out
prompt: Which line does the compiler refuse?
code:
  fn seats(s: &str) -> i32 {
      let n: i32 = s.parse()?;
      n * 2
  }
answer: 2
why: The ? may have to hand back an Err. But this function promised an i32. So take a spare for a bad slip, or put a Result behind the arrow.
why 1: A Result behind the arrow is one cure, with an Ok around the answer. But the line itself is good Rust.
fixed: let n: i32 = s.parse().unwrap_or(0);
```

`main` in our blocks is such a function. It promises nothing, so a `?` in there is refused too.

```widget cell id=seats-from-text
title: Two seats a bench
task: Define a function named seats that takes s: &str and returns Result<i32, std::num::ParseIntError>. Read s into a box named n, of type i32, and pass an error on with ?. Then return n * 2 in an Ok.
ctx: item
start: fn seats(
key:
  fn seats(
      s: &str
  ) -> Result<
      i32, std::num::ParseIntError
  > {
      let n: i32 = s.parse()?;
      Ok(n * 2)
  }
accept: fn seats(s: &str) -> Result<i32, std::num::ParseIntError> { let n: i32 = s.parse()?; Ok(n + n) }
accept: fn seats(s: &str) -> Result<i32, std::num::ParseIntError> { let n: i32 = s.parse()?; let all: i32 = n * 2; Ok(all) }
accept: fn seats(s: &str) -> Result<i32, std::num::ParseIntError> { let n: i32 = s.parse()?; return Ok(n * 2); }
accept: fn seats(s: &str) -> Result<i32, std::num::ParseIntError> { let n: i32 = s.parse::<i32>()?; Ok(n * 2) }
accept: fn seats(s: &str) -> Result<i32, std::num::ParseIntError> { Ok(s.parse::<i32>()? * 2) }
free: all
reject: fn seats(s: &str) -> Result<i32, std::num::ParseIntError> { let n: i32 = s.parse(); Ok(n * 2) } => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: parse\s*\(\s*\)\s*; => parse hands you a Result. Open it with a ?
coach: \bmatch\b => That can do it as well. Here, let the ? do the work.
coach: \btrim\s*\( => That is a good habit. Here, leave it out.
coach: unwrap => That stops the program. Take ?
coach: i32\s*,\s*ParseIntError => Write its whole path.
coach: (?<!return\s)Ok\s*\([^;]*\)\s*;\s*\} => That ; throws the Ok away.
coach: \}\s*;\s*$ => No ; after the last brace.
miss: A head with its Result, a line with parse and ?, then Ok.
hint: Look at two_days. Yours has one slip.
says: A slip with a number gives an Ok. The rest is for the caller to sort out.
```

You can now turn a text into a number, and pass the bad news on. <<qid:rs_exp_10>> does the same for a number with a point.

```checkpoint
choose: What does `?` do with an `Err`?
  ( ) It stops the program | That would be unwrap.
  (x) It returns the Err to the caller, at once | Yes. The rest of the function does not run.
  ( ) It turns it into a 0 | A made-up number would be worse than bad news.
predict: What does this print?
  code:
    let n = "12".parse::<i32>();
    println!("{:?}", n);
  answer: Ok(12)
  why: The text is a number, so the answer is an Ok around it.
choose: Which function may use `?` on a `Result`?
  (x) One that returns a Result | Yes. The Err needs a way out.
  ( ) One that returns nothing | Then the Err has nowhere to go.
  ( ) One that returns an i32 | An Err is no i32.
```

## Recap {#exp.recap}

One chapter ago, `<'a>` looked like the footprint of a gull.

- A struct gives a few values one name: <<sec:rust:exp.structs|Your own kind of box>>.
- `&self` looks, `&mut self` changes: <<sec:rust:exp.methods|What a boat can do>>.
- An enum is one of its cases: <<sec:rust:exp.enums|One of these, no other>>.
- A trait says what a type can do: <<sec:rust:exp.traits|A promise with a name>>.
- `<T>` leaves <<sec:rust:exp.generics|the type open>>, and `T: Copy` <<sec:rust:exp.bounds|asks for something>>.
- `'a` names how long a loan lasts: <<sec:rust:exp.lifetimes|How long a loan lasts>>.
- Write `next`, and the rest is free: <<sec:rust:exp.own-iterator|Something that can be walked>>.
- `?` hands an error to the caller: <<sec:rust:exp.errors|Passing the bad news on>>.

The Experienced tier has ten questions on this. Start with <<qid:rs_exp_01>>.
