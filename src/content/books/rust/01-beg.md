## What a program is {#beg.program}

Ask a friend to tie up a boat. They tie it to the jetty, although you never said to what. A computer would tie the boat to itself, and then ask for the next job.

A [[program]] is a list of instructions for a computer. The computer never guesses what you meant. So the list has to say everything, jetty included. It is done from top to bottom, one line at a time. That is the [[run-order|run order]].

You write the list as text, in a language made for the job. Ours is called Rust. Here is one line of it, and below it what the computer put on the screen:

```rust body id=first-line
println!("The fog is gone");
```

```output
The fog is gone
```

You can already read the middle of that line. The next section takes the rest apart, sign by sign.

### From your text to the screen

The text you type is called [[source-code|source code]]. The computer cannot use it as it stands. You cannot sail the drawing of a boat either. Somebody has to build the thing.

That somebody is the [[compiler]]. It is a program too. It reads your text, checks it, and builds a new program that the computer can use. After that you can [[run-program|run]] it, which means: let the computer do what the list says.

Follow one line on its way.

```widget scene id=from-text-to-screen
title: What happens to one line of Rust
step: You type a line and save it. So far it is only text, like a drawing.
  tile text "what you typed" new
step: The compiler reads your text and checks every sign.
  tile text "what you typed" read
  tile compiler "checks and builds" new
step: Nothing is missing, so it builds the program. The screen is still empty.
  tile text "what you typed"
  tile compiler "checks and builds"
  tile program "ready to run" new
step: You run the program. Only now does something appear.
  tile text "what you typed"
  tile compiler "checks and builds"
  tile program "running"
  screen The fog is gone
step: Now a text with a typo. One quote mark is gone, so the compiler stops. No program is built, and there is nothing to run.
  expr println!({"The fog is gone});
  tile compiler "stops here"
```

### One typo stops everything

You might expect the good half to run, up to the typo. It does not. The compiler reads the whole text before anything runs. One missing quote mark in the last line, and even the first line stays quiet.

That is strict. But a hole in a boat is best found on land.

You can now say what happens between typing a line of code and seeing its result.

```checkpoint
choose: Who turns your text into a program?
  ( ) The screen | The screen only shows what a program puts on it.
  (x) The compiler | Yes. It reads your text, checks it and builds the program.
  ( ) You do, when you run it | Running comes later. By then the program must be there already.
choose: A program has three lines. In the last one, a quote mark is missing. What does the first line put on the screen?
  ( ) Its text, because the mistake comes later | The compiler reads all three lines before any of them runs.
  (x) Nothing at all | Yes. No program was built, so nothing can run.
  ( ) Half of its text | Rust does not do halves here. Either there is a program, or there is none.
```

## Putting words on the screen {#beg.printing}

Marit is the harbour master. She writes everything down, in ink. This morning she wrote that the ferry is in. Your computer can say so too:

```rust body id=ferry-in
println!("The ferry is in");
```

```output
The ferry is in
```

Programmers call this printing, although no ink is involved. Marit does not approve. One complete instruction like this is a [[statement]]. Tap its pieces.

```widget anatomy id=ferry-line
code: println!("The ferry is in");
piece: println! | the instruction | Puts a text on the screen, and then goes down a line.
piece: ( | the opening bracket | A round bracket, also called a parenthesis. What goes on the screen starts here.
piece: "The ferry is in" | the text | Everything between the two quotes.
piece: ) | the closing bracket | Brackets come in pairs, like oars.
piece: ; | the semicolon | The end of the statement, like a full stop.
```

Say [[println|println!]] as "print line". The `!` belongs to it, like the bang of a door. What it means has to wait for the next chapter.

A piece of text in quotes is called a [[string-literal|string]], as if the letters hung on a line to dry. The quotes show where the text starts and stops. They do not appear on the screen.

What stands between them goes to the screen sign by sign. (The signs `{`, `}` and the backslash are special. They get their turn later.) Nobody checks your spelling. Write The fery is in, and that is what Pinch will read.

Last comes the [[semicolon]]. A sentence ends in a full stop, and most statements end in `;`. Between two lines, the compiler will not go on without it.

### Staying on the line

Each `println!` ends its line. So two of them make two lines:

```rust body id=two-lines
println!("Low water");
println!("Mind the mud");
```

```output
Low water
Mind the mud
```

It has a little sister without the `ln`. [[print-macro|print!]] shows its text and stays where it is. The next text starts right behind it. That is handy when you put a line together bit by bit.

```widget predict id=stuck-together
prompt: What does this print?
code:
  print!("Low");
  println!("tide");
option: Low and tide, on two lines
  why: The first line says print!, without ln.
option: Low tide
  why: Nobody asked for a space, so there is none.
option: Lowtide (x)
  why: Yes. Rust adds no space by itself.
```

### The mark that gets away

Here is the slip that catches everybody:

```rust body id=no-bang error="`println`"
println("The ferry is late");
```

The compiler refuses it. Without the `!`, Rust looks for another kind of thing with that name, and there is none. The box shows only a piece of the message. The full one is longer, and further down it has some help: use `!`. So the repair takes a second. You will meet it again. We still do.

```widget cell id=low-tide
title: Write the board at the jetty
task: Print the words Low tide at six, on a line of their own.
start: println!
key: println!("Low tide at six");
accept: println!("{}", "Low tide at six");
accept: print!("Low tide at six\n");
accept: print!("{}\n", "Low tide at six");
accept: println!["Low tide at six"];
reject: println("Low tide at six"); => structure mismatch
reject: println!("Low tide at six") => missing `;`
reject: println!(Low tide at six); => structure mismatch
reject: println!('Low tide at six'); => structure mismatch
reject: println!("low tide at six"); => structure mismatch
reject: print!("Low tide at six"); => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: \bprint!\s*\([\s\S]*\bprintln!\s*\( => Two prints can do it as well. Here, one println! is enough.
coach: ^\s*print!\s*\( => print! stays on the line. Use println! here.
coach: ^\s*println\s*[("'] => The ! is missing.
coach: ^\s*(?!println\b)[A-Za-z]+\s*!?\s*\( => Letter for letter: println!
coach: ^\s*println\s*!\s*["'\[{A-Z] => Round brackets go around the text.
coach: \(\s*['Ll] => Text takes double quotes.
coach: "\s*low|T[Ii]|S[Ii]|LOW => Capitals count: Low tide at six.
coach: "\s+Low|six\s+"|six[.!;]"|\b6\b|\s\s(tide|at|six) => Copy the four words letter for letter, with one space between them.
coach: ^\s*println!\s*\(\s*"Low tide at six"\s*\)\s*$ => One mark is missing at the very end.
coach: ^\s*println!\s*\(\s*"Low tide at six"\s*;?\s*$ => Close the round bracket before the semicolon.
coach: ^[^"]*"[^"]*$ => The closing quote is missing.
miss: From left to right: println!, a bracket, the text in quotes, a bracket, the semicolon.
hint: Look at the first line of this section. Only the words change.
output: Low tide at six
says: The crabs have been warned.
```

You can now print a line of text and end it properly. Next to this book there are exercises, sorted into tiers from first steps to hard. One in the Introductory tier asks for such a line: <<qid:rs_intro_04>>.

```checkpoint
choose: How many lines do `println!("Ropes");` and `println!("Nets");` put on the screen?
  ( ) One, with both words on it | The first one would have to be print!.
  (x) Two, one word on each | Yes. Each println! ends its line.
  ( ) Three | There are only two texts.
fill: Which mark belongs to println?
  code:
    println[[1]]("Nets for sale");
  blank: ! | the mark
  wrong: ? => Rust has a use for that one too, but not here.
  wrong: ; => That one stands at the very end.
  why: Without the ! the compiler does not know what you mean.
spot: One of these lines is not finished. Which one?
  code:
    println!("Herring");
    println!("Mackerel");
    println!("Old boots);
  answer: 3
  why: The closing quote is missing, so the text never ends.
  because: stops elsewhere
  fixed: println!("Old boots");
```

## Your first program, piece by piece {#beg.first-program}

So far you have seen a plank or two. Here is the whole boat, a complete program:

```rust program id=whole-boat
fn main() {
    // The sign at the jetty
    println!("Welcome to Pinch");
    println!("Mind the crabs");
}
```

```output
Welcome to Pinch
Mind the crabs
```

Two of these lines are old friends. The others stand around them in nearly every small program you will see. Tap them.

```widget anatomy id=boat-pieces
code:
  fn main() {
      // The sign at the jetty
      println!("Welcome to Pinch");
      println!("Mind the crabs");
  }
piece: fn main() | the starting point | The computer starts here.
piece: { | the opening brace | What belongs to main begins here.
piece: // The sign at the jetty | a note | For people. The computer never does anything with it.
piece: println!("Welcome to Pinch"); | a statement | Prints the first line.
piece: println!("Mind the crabs"); | a statement | Prints the second line.
piece: } | the closing brace | What belongs to main ends here.
```

[[main-function|main]] is the place where the computer starts. All the programs in this book have one. The small word `fn` and the empty brackets have jobs too. They get a section in the next chapter.

The curly signs `{` and `}` are [[braces]]. They hold what belongs to `main`, as the sides of a boat hold the cargo. If one opens, one has to close.

So when you run the program, the computer goes to `main`, wherever that stands in the file. It does the statements between the braces, one after the other. At the closing brace the program is over.

The lines inside stand four spaces to the right. Rust does not mind either way. People do, because they see at once what belongs together.

### Notes in the margin

Marit puts notes in the margin of her log book. Rain again. Odd said three words. They are for people, and code can have them too. Two slashes start a [[comment]], and the compiler skips the rest of that line.

```widget predict id=skipped-line
title: Mind the slashes
prompt: What does this program print?
code:
  fn main() {
      print!("high ");
      // println!("and dry");
      println!("water");
  }
option: high and dry, and water below it
  why: Look at the start of the middle line. Its two slashes make it a note.
option: high water (x)
  why: Yes. The statements run from top to bottom, and the note is skipped.
option: water
  why: Both statements run. Only the note is skipped.
```

### Not every line gets a semicolon

The two print lines end in `;`. The line with `main`, the note and the braces do not. Now be the compiler:

```widget spot id=first-hunt
title: Find the missing semicolon
prompt: The compiler refuses this program. Which line has the mistake?
code:
  fn main() {
      println!("Nets to mend")
      println!("Boats to paint");
  }
answer: 2
why: The statement has no ; at its end.
why 1: This opens main. No semicolon is needed.
why 4: A closing brace needs none here.
fixed: println!("Nets to mend");
```

From here on, this book mostly shows the lines between the braces. The frame is always there, even when you do not see it.

Do you want to run Rust at home as well? A free installer called rustup brings it to Windows, Mac and Linux. The Rust Playground runs it in a web browser. This book needs neither.

You can now name every piece of a small program, and say where it starts.

```checkpoint
choose: Where does the computer start?
  ( ) At the first line of the file | Sometimes main stands there. But it is main that counts.
  (x) At main | Yes, wherever it stands in the file.
  ( ) At the first comment | A comment is for people. The computer skips it.
choose: What happens to a line that starts with two slashes?
  ( ) It is printed | Only print! and println! print. This line is a note.
  ( ) It stops the program | Nothing stops. The next line runs as usual.
  (x) It is skipped | Yes. It is there for people.
spot: Which line lacks its semicolon?
  code:
    fn main() {
        print!("Rope, ");
        print!("tar ")
        println!("and paint");
    }
  answer: 3
  why: This statement needs a ; like the other two.
  fixed: print!("tar ");
```

## What a variable is {#beg.variables}

Every fish box in Pinch has a label. Without one, nobody knows whose herring it is. Your program needs boxes with labels too.

A [[binding|variable]] is a labelled box that holds one value. This makes one, and then looks inside:

```rust body id=first-box
let boats = 7;
println!("{}", boats);
```

```output
7
```

Read the first line aloud: "Let there be a box called boats, with 7 in it." Tap its pieces.

```widget anatomy id=boats-line
code: let boats = 7;
piece: let | the word that starts it | Makes a new box.
piece: boats | the name | The label on the box. You choose it.
piece: = | the equals sign | Puts the value on the right into the box on the left.
piece: 7 | the value | What goes in the box.
piece: ; | the semicolon | Ends the statement.
```

The word [[let]] makes a new box. The [[name]] behind it is yours to choose. Use letters, digits and `_`, and do not start with a digit. Leave out spaces: write `fish_box`, not `fish box`. Capitals count, so `boats` and `Boats` are two names. Rust people use small letters here, and the compiler will remind you. Pick a name that says what is inside. On a dark morning, a box marked `x` helps nobody.

A few words are taken, and `let` is one of them. Rust keeps these [[keyword|keywords]] for itself.

The `=` can fool you at first. In school it says that two sides are equal. Here it is an action: take what is on the right, and put it in the box on the left.

### A hole in the text

Now the second line. The `{}` in the text is a hole, called a [[placeholder]]. Behind the text come a comma and the name of a box. The value from that box fills the hole. You can put words around it:

```rust body id=seven-boats
let boats = 7;
let nets = 30;
println!("{} boats", boats);
```

```output
7 boats
```

```widget scene id=two-boxes follows=seven-boats
title: Two boxes on the quay
step: The first line makes a box called boats and puts 7 in it.
  line: 1
  box boats i32 7 new
step: The second line makes another box. The first one has not changed.
  line: 2
  box boats i32 7
  box nets i32 30 new
step: The last line looks inside boats and fills the hole. Nothing is taken out.
  line: 3
  box boats i32 7 read
  box nets i32 30
  screen 7 boats
```

The small `i32` in the picture means a whole number. The next section explains it.

```widget predict id=five-boats
title: Two boats leave
prompt: Somebody has changed the first line. What does it print now?
code:
  let boats = 5;
  let nets = 30;
  println!("{} boats", boats);
option: 7 boats
  why: Which number goes into the box now?
option: 5 boats (x)
  why: Yes. The hole shows what is in the box.
option: 30 boats
  why: That is in nets, and the last line asks for boats.
```

Text goes in quotes, and the name of a box does not. In quotes, a name is only letters:

```widget predict id=quotes
prompt: What does the second line print?
code:
  let boats = 7;
  println!("boats");
option: 7
  why: That is in the box, but this text has no hole.
option: boats (x)
  why: Yes. Quotes mean "these exact letters".
option: Nothing, it is an error
  why: It is good Rust. The word only happens to match a name.
```

And without any text, there is no hole to fill:

```rust body id=no-hole error="format argument must be a string literal"
let boats = 7;
println!(boats);
```

So put a text first, even if it is only `"{}"`.

### Your turn

Tasks use a few [[task-words|task words]]. "Bind a variable" means: make a box with `let`. "Named" gives the label, letter for letter. "Given" means that the box is there already, so do not make it again.

```widget cell id=nine-buoys
task: Bind a variable named buoys to 9.
start: let
key: let buoys: i32 = 9;
accept: let buoys: i32 = 9i32;
accept: let buoys: i64 = 9;
accept: let buoys: u8 = 9;
accept: let buoys: u32 = 9;
accept: let buoys: usize = 9;
reject: let buoys = 9 => missing `;`
reject: buoys = 9; => structure mismatch
reject: let buoys: 9; => structure mismatch
reject: let buoys = "9"; => structure mismatch
reject: let mut buoys = 9; => mut
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: \bprintln => The let line is enough here.
coach: ^\s*(buoys|int|var|const|Let|LET|bind|Bind|i32|mut)\b => A new box starts with let, in small letters.
coach: \bmut\b => mut is for a box that has to change. Leave it out here.
coach: \b(Buoys|BUOYS|buoy|bouys|bouy|buys|boys|bouyes|bois|buois)\b => Letter for letter: buoys.
coach: "\s*9\s*" => In quotes, 9 is a text. Leave the quotes out.
coach: buoys\s*(:\s*9|:=|==|9) => One equals sign goes between the name and the value.
coach: ^\s*let\s+9\s*= => Turn it round. The name goes on the left.
coach: ^\s*let\s+buoys\s*;?\s*$ => Now put the 9 in it, on the same line.
coach: ^\s*let\s+buoys\s*(:\s*\w+\s*)?=\s*9\s*$ => One mark is missing at the very end.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: Fill this from left to right: let name = value;
hint: Look back at the line with the boats.
says: Nine buoys, all accounted for.
```

You can now make a variable, name its parts, and print what is inside. The first questions of the Introductory tier start here: <<qid:rs_intro_01>>.

```checkpoint
choose: In `let ropes = 24;`, which piece is the label on the box?
  ( ) let | That is the word that makes the box.
  (x) ropes | Yes. The name is the label.
  ( ) 24 | That is the value inside.
predict: What does this print?
  code:
    let ropes = 24;
    let anchors = 3;
    println!("{} left", anchors);
  answer: 3 left
  why: The line names anchors, so Rust looks in that box.
spot: Which name is not allowed?
  code:
    let old_boots = 4;
    let 2nd_pier = 8;
    let shed3 = 1;
  answer: 2
  why: A name cannot start with a digit. second_pier would be fine.
  fixed: let second_pier = 8;
```

## Kinds of value {#beg.types}

Nobody carries eels in a bird cage. Values are like that too: each kind wants a box of the right shape. That shape is called the [[type]]. You have met one. Here are three.

```rust body id=three-boxes
let crew: i32 = 4;
let tide: f64 = 2.5;
let foggy: bool = true;
println!("{}", tide);
```

```output
2.5
```

- An [[i32]] holds a whole number, such as 0, 12 or -3. The i is short for integer, which means whole number.
- An [[f64]] holds a number with a point. Write a point, never a comma: `2.5`.
- A [[bool]] holds a yes or a no. Rust says `true` and `false`, in small letters.

The 32 and the 64 say how much room the number gets inside the computer. There are smaller and larger ones. These two are the usual choice.

Why not take an `f64` for everything? Because the type also says what you mean. Nobody can put half a sailor in a boat. An `i32` makes that clear to everybody who reads your code. And code is read more often than it is written.

### Writing it down, or not

The type goes behind the name, after a colon. Read `crew: i32` as "crew, an i32". This is called [[annotation|writing the type]].

You did without it in the last section, and nothing broke. Rust looked at the 7 and worked out the type by itself. That is [[type-inference|type inference]]. So the type is always there, even when you do not see it. Write it when a task asks for it, or when you want to be sure.

### No fit, no program

What if the value and the box do not match? Juno has 2.5 sandwiches and a box for whole numbers.

```rust body id=wrong-box error="E0308 mismatched types"
let lunch: i32 = 2.5;
```

Some languages cut off the .5 and tell nobody. Rust refuses to build the program. You still have all of your sandwich, and a message that says where to look. (The number at its start can wait until <<sec:rust:beg.errors>>.)

```widget scene id=shapes
title: Three shapes, and one bad fit
step: A box for a whole number.
  box crew i32 4 new
step: This one has room behind the point.
  box crew i32 4
  box tide f64 2.5 new
step: And a box for yes or no.
  box crew i32 4
  box tide f64 2.5
  box foggy bool true new
step: Now a 2.5 comes to an i32 box. It does not fit, so the compiler stops. Nothing is cut off.
  expr let lunch: i32 = {2.5};
  tile compiler "stops here"
```

It works the other way round as well. An `f64` box wants its point, so write `3.0` for three metres sharp. A plain `3` is refused.

On the screen that point can disappear:

```widget predict id=two-point-zero
prompt: What does this print?
code: println!("{}", 2.0);
option: 2.0
  why: A hole leaves out a .0 at the end.
option: 2 (x)
  why: Yes. It is still an f64. Only the screen keeps it short.
option: Nothing, it is an error
  why: A value may go straight into the hole. It needs no box.
```

```widget cell id=how-deep
title: How deep is it?
task: Bind a variable named depth, of type f64, to 3.5. Write the type down.
start: let depth
key: let depth: f64 = 3.5;
accept: let depth: f64 = 3.50;
accept: let depth: f64 = 3.5f64;
needs: : f64
reject: let depth = 3.5; => f64
reject: let depth: i32 = 3.5; => f64
reject: let depth: f64 = 3,5; => structure mismatch
reject: let depth f64 = 3.5; => f64
reject: let depth: f64 = 3.5 => missing `;`
reject: depth: f64 = 3.5; => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*(depth|f64|double|float)\b => A new box starts with let.
coach: 3\s*,\s*5 => Rust wants a point in a number, not a comma.
coach: "\s*3 => Leave the quotes out.
coach: ^\s*let\s+f64\b => The name comes first, and the type behind it.
coach: \b(Depth|DEPTH|dept|deph|depht)\b => Letter for letter: depth.
coach: \bmut\b => mut is for a box that has to change. Leave it out here.
coach: :\s*(i\d+|u\d+|int|bool)\b => That type has no room for the .5.
coach: :\s*(f32|float|double|F64|f46)\b => The task names the type: f64.
coach: ^\s*let\s+depth\s+f64 => A colon goes between the name and the type.
coach: ^\s*let\s+depth\s*=\s*3\.5\s*;?\s*$ => Rust would work it out, but the task wants the type written down.
coach: ^\s*let\s+depth\s*:\s*f64\s*;?\s*$ => Now the value: an equals sign and 3.5.
coach: ^\s*let\s+depth\s*:\s*f64\s*=\s*3\.50*\s*$ => One mark is missing at the very end.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: Fill this from left to right: let name: type = value;
hint: Look at the line with the tide.
says: 3.5 metres. Enough for a swim.
```

You can now choose between `i32`, `f64` and `bool`, and write the type down. Two questions start with such boxes: <<qid:rs_intro_01>> and <<qid:rs_intro_03>>.

```checkpoint
choose: The harbour is 4.2 metres deep. Which type holds that?
  ( ) i32 | It takes whole numbers only, so the compiler would stop.
  (x) f64 | Yes. It has room for what comes after the point.
  ( ) bool | That one only knows true and false.
choose: What does `let n: i32 = 6.5;` do?
  ( ) It puts 6 in the box | Some languages do that. Rust does not.
  ( ) It puts 7 in the box | Rust does not round here either.
  (x) Nothing, because the compiler refuses it | Yes. An i32 holds whole numbers only.
fill: Which sign goes between the name and the type?
  code:
    let raining[[1]] bool = false;
  blank: : | the sign
  wrong: = => That one comes later, in front of the value.
  wrong: ; => That one ends the statement.
  why: Name, colon, type: raining, a bool.
```

## Changing what is in the box {#beg.changing}

The tide comes in, and the number should follow. So let us put a new one in the box:

```rust body id=nailed-shut error="E0384 cannot assign twice to immutable variable"
let tide = 3;
tide = 5;
```

Refused. In Rust the lid is nailed down as soon as the first value is in. Such a box is called [[immutable]], which means that it cannot change. There are no real nails, though. The compiler checks this before the program runs.

Why so strict? Because most numbers in a program are not supposed to change. If one does after all, you want to hear about it now, and not from an angry captain.

### Leave the lid open

When a value has to change, say so when you make the box. The word is [[mut]], short for mutable: it can change. It counts for this one box. The others stay nailed shut.

```rust body id=slate
let mut tide = 3;
println!("{}", tide);
tide = tide + 2;
println!("{}", tide);
```

```output
3
5
```

Think of the slate at the jetty, where Marit writes the tide in chalk. (It hurts her every time.) She wipes off the old number and writes the new one.

Putting a new value in a box that exists is called [[assignment]]. There is no `let` in that line, because the box is there already.

At school, `tide = tide + 2` would be nonsense. No number equals itself plus two. But here `=` is an action, and it has an order. First Rust works out the right side. Then it stores the result on the left. There is room for one value, so the old one is lost.

```widget scene id=wipe-and-write follows=slate
title: Wipe the slate, write the new number
step: The box is made with an open lid, and 3 goes in.
  line: 1
  box tide i32 3 new
step: The right side goes first. Rust finds 3 in the box, and works out 3 + 2.
  line: 3
  box tide i32 3 read
  expr tide = {tide + 2};
step: Now the 5 goes in. The 3 is gone for good.
  line: 3
  box tide i32 5 write
  expr {tide =} tide + 2;
step: From here on, whoever looks finds 5.
  line: 4
  box tide i32 5 read
  screen 5
```

### A shorter way to say it

Changing a box by some amount is common, so it has a short form. `tide += 2;` means the same as `tide = tide + 2;`. This is [[compound-assignment|compound assignment]], and `-=` takes away in the same manner.

```widget predict id=three-changes
title: Up and down
prompt: Follow the box line by line. What does this print?
code:
  let mut k = 1;
  k = k + 3;
  k += 2;
  k -= 1;
  println!("{}", k);
option: 1
  why: That was the first value. Three lines have changed it.
option: 6
  why: Nearly. One more line follows, and it takes something away.
option: 5 (x)
  why: Yes. 1, then 4, then 6, then 5.
```

```widget cell id=more-crabs
title: Four crabs climb in
given: let mut crabs = 6;
task: Four more crabs have climbed into the basket. Add 4 to crabs.
ctx: fn _q()
start: crabs
key: crabs += 4;
accept: crabs = crabs + 4;
accept: crabs = 4 + crabs;
accept: crabs += 4i32;
reject: crabs = 4; => structure mismatch
reject: crabs =+ 4; => structure mismatch
reject: let crabs = crabs + 4; => structure mismatch
reject: crabs + 4; => structure mismatch
reject: crabs++; => structure mismatch
reject: crabs += 4 => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ^\s*(let|mut)\b => The box is there already. Start with its name.
coach: \+\+ => Rust has no ++. Write += and the number.
coach: =\s*\+ => The plus goes first: +=
coach: \+\s+= => No space inside +=
coach: =\s*\([^()]*\)\s*;?\s*$ => It runs, but Rust warns about the brackets.
coach: " => Leave the quotes out.
coach: ^\s*Crabs|CRABS => Letter for letter: crabs
coach: -=\s*\d => That takes crabs out again.
coach: ^\s*crabs\s*\+=\s*crabs => That adds all the crabs once more, and not 4.
coach: ^\s*(crabs\s*\+\s*4|4\s*\+\s*crabs)\s*;?\s*$ => That works out 10, and stores it nowhere.
coach: ^\s*crabs\s*=\s*(?!.*\bcrabs\b)\d+(\s*\+\s*\d+)?\s*;?\s*$ => That throws the 6 away. We want to add to it.
coach: ^\s*crabs\s*(\+=\s*4|=\s*(crabs\s*\+\s*4|4\s*\+\s*crabs))\s*$ => One mark is missing at the very end.
miss: Fill this from left to right: name += amount;
hint: The short form is +=.
says: Ten crabs. Watch your toes.
```

You can now say why a box is closed, open it with `mut`, and give it a value worked out from the old one. Now try <<qid:rs_intro_02>>. Much later, <<qid:rs_exp_08>> needs the short form.

```checkpoint
predict: What does this print?
  code:
    let mut eels = 10;
    eels -= 3;
    eels = eels + 1;
    eels += 4;
    println!("{}", eels);
  answer: 12
  why: 10, then 7, then 8, then 12.
choose: What does `mut` allow?
  (x) A later line may put a new value in the box | Yes. Without it, the first value stays.
  ( ) The box may hold two values | There is still room for one. The old value goes.
  ( ) The box may hold any type | The type stays as it was. Only the value may change.
spot: Which line does the compiler refuse?
  code:
    let mut rain = 2;
    let wind = 7;
    rain = rain + 1;
    wind = wind + 1;
    println!("{} {}", rain, wind);
  answer: 4
  why: wind was made without mut, so its lid is nailed down.
  why 3: rain was made with mut, so this is fine.
```

## Doing sums {#beg.math}

Odd builds boats and says little. (He is called Odd. The number of his boats is even.) Every boat takes 9 planks, and he likes 2 spare ones. How many should he buy?

```rust body id=planks
let boats = 4;
let planks = boats * 9 + 2;
println!("{}", planks);
```

```output
38
```

The part `boats * 9 + 2` is an [[expression]]. That is any piece of code that Rust works out until one value is left. It can stand where a value can: behind the `=` of a new box, or behind the comma of `println!`. Rust does the sum on the spot, and only the result travels on.

The signs are the [[arithmetic-operator|arithmetic operators]]. `+` and `-` look as they do in school. Times is a star, `*`, because a keyboard has no times sign, and an x could be the name of a box. `/` divides. With whole numbers it holds a surprise, and that gets a section to itself: <<sec:rust:intro.numbers>>.

### Who goes first?

Rust does not read a sum from left to right like a sentence. `*` and `/` go before `+` and `-`, as in school. This ranking is called [[precedence]]. Signs of the same rank do go from left to right, so `10 - 4 - 3` starts with `10 - 4`, and gives 3.

You can overrule the ranking with round brackets. What stands inside them goes first. They come in pairs, and you may put one pair inside another. Marit would rather underline things twice.

```widget scene id=reduce
title: A sum shrinks
step: The star goes first, although it stands last.
  expr 2 + {3 * 4}
step: 3 * 4 has become 12. The answer will be 14.
  expr {2 + 12}
step: The same with brackets. Now the plus goes first.
  expr {(2 + 3)} * 4
step: 2 + 3 has become 5. The answer will be 20.
  expr {5 * 4}
```

```widget predict id=before-minus
prompt: What does this print?
code: println!("{}", 20 - 3 * 4);
option: 68
  why: That goes from left to right.
option: 8 (x)
  why: Yes. 3 * 4 is 12, and 20 - 12 is 8.
option: 20 - 3 * 4
  why: It has no quotes, so Rust works it out.
```

When a sum makes you stop and think, put brackets in, even if Rust does not need them. In a month you will have forgotten what you meant. The brackets will not.

```widget cell id=ferry-fare
title: What does the ferry cost?
given: let people = 4;
task: The ferry takes 3 coins for each person, and 2 for the boat. Bind a variable named cost. Let Rust work out the price from people.
ctx: fn _q()
start: let cost =
key: let cost: i32 = people * 3 + 2;
accept: let cost: i32 = 3 * people + 2;
accept: let cost: i32 = 2 + people * 3;
accept: let cost: i32 = 2 + 3 * people;
accept: let cost: i32 = (people * 3) + 2;
accept: let cost: i32 = (3 * people) + 2;
accept: let cost: i32 = 2 + (people * 3);
accept: let cost: i32 = 2 + (3 * people);
accept: let cost: i32 = people + people + people + 2;
reject: let cost = 14; => structure mismatch
reject: let cost = 4 * 3 + 2; => structure mismatch
reject: let cost = people * (3 + 2); => structure mismatch
reject: let cost = people x 3 + 2; => structure mismatch
reject: cost = people * 3 + 2; => structure mismatch
reject: let cost = people * 3 + 2 => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*let\s+people\b => people is there already. Start with let cost =
coach: \(\s*(3\s*\+\s*2|2\s*\+\s*3)\s*\)|\bpeople\s*\*\s*5\b|\b5\s*\*\s*people\b => That pays for the boat once per person.
coach: \(\s*(people\s*\+\s*2|2\s*\+\s*people)\s*\) => The 2 is for the boat.
coach: \b(People|persons?|peoples|Cost|price)\b => Letter for letter: cost and people.
coach: ^\s*(cost|int|var)\b => A new box starts with let.
coach: =\s*(14|4\s*\*\s*3\s*\+\s*2|3\s*\*\s*4\s*\+\s*2|12\s*\+\s*2|2\s*\+\s*(4\s*\*\s*3|3\s*\*\s*4|12))\s*;?\s*$ => Right for four only. Use the name.
coach: \bmut\b => Leave out mut.
coach: =\s*\([^()]*\)\s*;?\s*$ => It runs, but Rust warns about the brackets.
coach: \d\s*x?\s*people|people\s*x\s*\d => Times is a star: *
coach: =\s*(people\s*\*\s*3|3\s*\*\s*people)\s*;?\s*$ => And the 2 for the boat?
coach: " => Leave the quotes out.
coach: ^\s*let\s+cost\s*(:\s*i32\s*)?=\s*(people\s*\*\s*3\s*\+\s*2|3\s*\*\s*people\s*\+\s*2|2\s*\+\s*people\s*\*\s*3|2\s*\+\s*3\s*\*\s*people)\s*$ => Only the ; is missing.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: Write let cost = and the sum: people times 3, plus 2.
hint: Use the name, not the number.
says: The box now holds 14.
```

You can now write a sum that Rust works out the way you meant. One stands at the heart of <<qid:rs_intro_08>>.

```checkpoint
predict: What does this print?
  code: println!("{}", 19 - 2 * 5);
  answer: 9
  why: The star goes first: 2 * 5 is 10, and 19 - 10 is 9.
choose: Where do the brackets go, to get 18 out of 2 + 4 * 3?
  (x) (2 + 4) * 3 | Yes. 6 times 3 is 18.
  ( ) 2 + (4 * 3) | Rust does that anyway: 14.
  ( ) (2 + 4 * 3) | Around everything they change nothing.
choose: Which sign does Rust work out first in `9 + 2 * 5`?
  ( ) The + | It stands first. But the rank decides, not the place.
  (x) The * | Yes. Its rank is higher, wherever it stands.
  ( ) Both at once | One after the other, and the rank says which.
```

## Asking a question {#beg.decisions}

Is there enough water for a big boat? If there is, wave it in. If not, it has to wait outside. Until now your programs did every line, every time. This one chooses:

```rust body id=enough-water
let depth = 4;
if depth < 3 {
    print!("Wait outside. ");
    println!("Have some tea.");
} else {
    println!("Come on in.");
}
```

```output
Come on in.
```

Read it aloud: "If depth is below 3, wait outside, else come on in." The part behind `if` is the [[condition]]. It is a question with two answers, true or false.

The whole shape is called [[if-else|if and else]]. When the answer is true, the first pair of braces runs. When it is false, the second one does. Never both. After that the two roads meet again, and the program goes on below the last brace.

```widget scene id=fork follows=enough-water
title: Two roads, and only one is taken
step: The water is 4 metres deep.
  line: 1
  box depth i32 4 new
step: Now the question. The road splits.
  line: 2
  fork "depth < 3?" open
step: 4 is not below 3. The first road stays dark.
  line: 5
  fork "depth < 3?" no
step: Only the line after else runs.
  line: 6
  fork "depth < 3?" no
  screen Come on in.
```

You can leave out `else` and its braces. Then a false answer means: do nothing, go on. The braces behind `if` stay, even around one line. And there is no `;` after the question. It is not finished there. It still has to say what should happen.

### Six ways to compare

A [[comparison]] puts a sign between two values and gives you true or false.

- `<` and `>` ask: is it below, is it above?
- `<=` and `>=` ask: at most, at least?
- `==` asks: are they the same?
- `!=` asks: are they different? Read the `!` as "not".

Watch the edge. Is 3 below 3? No. Is it at most 3? Yes. Many wrong programs are wrong by exactly that one step. When a task says "above" or "at least", stop for a second and try the edge itself.

```widget predict id=on-the-edge
title: Dressed for the weather
prompt: What do these questions print?
code:
  let wind = 5;
  if wind > 4 {
      print!("hat ");
  }
  if wind > 5 {
      print!("coat ");
  }
  if wind >= 5 {
      println!("boots");
  }
option: hat
  why: The last sign says at least.
option: hat coat boots
  why: The middle one asks for more than 5.
option: hat boots (x)
  why: Yes. 5 is above 4, not above 5, and at least 5.
```

### One = or two?

This slip catches everybody once. `=` stores a value. The question "are they the same?" needs two signs, `==`. In some languages the wrong one slips through and spoils the evening. Rust stops you.

```widget spot id=calm-sea
title: One sign too few
prompt: The compiler refuses this. Which line has the mistake?
code:
  let wind = 0;
  if wind = 0 {
      println!("Not a ripple");
  }
answer: 2
why: One = stores a value, and a question needs two: ==.
fixed: if wind == 0 {
```

Now one for you. Sailors count the wind from 0 to 12. At 0 the smoke goes straight up. At 12 nobody is looking at the smoke.

```widget cell id=stay-in
title: Warn the ferry
given: let wind = 9;
task: Print the line stay in, but only when wind is above 8.
start: if
key:
  if wind > 8 {
      println!("stay in");
  }
accept: if 8 < wind { println!("stay in"); }
accept: if wind >= 9 { println!("stay in"); }
accept: if 9 <= wind { println!("stay in"); }
accept: if wind > 8 { println!("stay in"); } else {}
accept: if wind > 8 { println!("{}", "stay in"); }
accept: if wind > 8 { print!("stay in\n"); }
accept: if !(wind <= 8) { println!("stay in"); }
accept: if wind > 8 { println!("stay in"); };
accept: if !(wind < 9) { println!("stay in"); }
accept: if wind <= 8 {} else { println!("stay in"); }
accept: if wind < 9 {} else { println!("stay in"); }
accept: if wind >= 9 { print!("stay in\n"); }
reject: if wind >= 8 { println!("stay in"); } => structure mismatch
reject: if wind < 8 { println!("stay in"); } => structure mismatch
reject: if (wind > 8) { println!("stay in"); } => structure mismatch
reject: if wind > 8 println!("stay in"); => structure mismatch
reject: if wind = 9 { println!("stay in"); } => structure mismatch
reject: println!("stay in"); => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ^\s*println => That prints in any weather. Put the question in front.
coach: ^\s*(wind|let)\b => Start with the word if.
coach: =>\s*\d => At least is written >=
coach: ^\s*if\s*\([^()]*\)\s*\{ => It runs, but Rust warns about the brackets.
coach: ^\s*(If|IF)\b => Small letters: if
coach: \bwind\s*=\s*\d => One = stores. Ask with >
coach: ==\s*9 => That is true at 9 only.
coach: wind\s*>\s*9 => But 9 is above 8 too.
coach: >=\s*8\b(?!\s*\+)|\b8\s*<= => That lets 8 itself through.
coach: ^(?![^"]*\belse\b)\s*if\s+(wind\s*<|[89]\s*>)[^"]*" => That asks for less wind, not for more.
coach: \bif\s+wind\s*\{ => What about the wind? Ask with > 8
coach: ^\s*if\s+[^{;"]*; => A ; right after the question ends it there.
coach: ^[^"]*\bthen\b => Rust has no then. Braces do that job.
coach: ^\s*if\s+[^{]*println => Braces go around the line that prints.
coach: \bprintln\s*\( => The ! is missing.
coach: \belse\b => The task needs no else.
coach: \(\s*stay => Text needs quotes around it.
coach: \bprint!\s*\([\s\S]*\bprintln!\s*\( => Two prints can do it as well. Here, one println! is enough.
coach: \bprint!\s*\( => Use println! here.
coach: "\s*S|\bIn" => Small letters: stay in
coach: \{[^}]*$ => Close the { with a }
miss: Fill this in: if question { print line }
hint: Take the program at the top of this section, without its else half.
output: stay in
says: The kettle goes on.
```

You can now let a program choose between two roads. You will need both of them in <<qid:rs_intro_07>>.

```checkpoint
predict: What does this print?
  code:
    let seats = 8;
    if seats > 8 {
        println!("too many");
    } else {
        println!("all aboard");
    }
  answer: all aboard
  why: 8 is not above 8. The edge belongs to >=.
spot: Which line does the compiler refuse?
  code:
    let mut k = 5;
    k = k - 1;
    if k = 4 {
        println!("four");
    }
  answer: 3
  why: To ask, write two equals signs. One of them stores.
  fixed: if k == 4 {
choose: What does `!=` ask?
  ( ) Are they the same? | That is ==, with two equals signs.
  (x) Are they different? | Yes. Read the ! as not.
  ( ) Is the left one at least as big? | That question has another sign: >=.
```

## When the compiler says no {#beg.errors}

Rust will turn your program away. Often. The people who make Rust get turned away before breakfast. Nobody is angry with you. It is like the lamp at the end of the pier: it shows where the rocks are.

Here is a program with a slip in it:

```rust program id=misspelt error="E0425 cannot find value `bots` in this scope"
fn main() {
    let boats = 7;
    println!("{}", bots);
}
```

That was the short version. Rust says more than that, and most of it helps. Tap the pieces.

```widget anatomy id=read-the-message
title: Reading a message, piece by piece
code:
  error[E0425]:
  cannot find value `bots`
  in this scope
  --> harbour.rs:3:20
because: fragment
piece: error | how bad it is | No program is built.
piece: [E0425]: | the code | Most kinds of mistake have one. You can look it up.
piece: cannot find value `bots` | what is wrong | Nobody has made a box called bots.
piece: in this scope | where it looked | The part where a name counts.
piece: --> harbour.rs | the file | The name of the text you wrote.
piece: :3 | the line | Look for this number first.
piece: :20 | the place in the line | The twentieth character, where the odd word starts.
```

This is a [[compile-error|compile error]]: a rule of the language is broken, so there is no program to run.

Often a guess stands below it: here, that there is a box called boats. Rust does not act on the guess. What you meant is for you to say.

### What the harbour teaches

- Start with the first message, then compile again. One slip can bring many messages, as one loose rope sets five boats adrift. Tie it up, and most of the shouting stops.
- Look at the line above as well. Sometimes the slip stands there, and the compiler only noticed it further on.
- Read a [[warning]] too. The program is built all the same. It is like Marit lifting her pencil: nothing is wrong yet, but you should look again.

You be the compiler now. Three rounds, one slip each.

```widget spot id=round-one
title: Round 1
prompt: Which line has the slip?
code:
  let oars = 8;
  let sails = 2
  println!("{}", oars);
  println!("{}", sails);
answer: 2
why: The ; at the end is missing. Every other line has one.
fixed: let sails = 2;
```

```widget spot id=round-two
title: Round 2
prompt: Which line has the slip?
code:
  let anchors = 3;
  let ropes = 24;
  println!("{}", anchors);
  println!("{}", ropse);
answer: 4
why: The box is called ropes. Rust compares names letter by letter, and one swapped pair is enough.
fixed: println!("{}", ropes);
```

```widget spot id=round-three
title: Round 3
prompt: Which line has the slip?
code:
  print!("Mondays: ");
  println!("closed");
  print!("Sundays: );
  println!("open");
answer: 3
why: The closing quote is missing. A text may run over several lines, so a real compiler complains further down.
because: stops elsewhere
fixed: print!("Sundays: ");
```

### What the compiler cannot see

Some mistakes slip through. A fare of 3 coins where you meant 5 is perfectly good Rust. Such things show up at [[run-time|run time]], while the program does its work. A price comes out wrong, or the program stops halfway. So the compiler does not replace a look at the result. Ask Tamsin, who once rowed a whole day for 3 coins.

You can now read a message from the compiler, find the line, and fix the first mistake first.

```checkpoint
choose: The compiler lists five errors. Where do you start?
  (x) With the first one | Yes. The others are often only its echo.
  ( ) With the last one | It may be only an echo of the first.
  ( ) With all five, before you compile again | Some of them may not be real.
spot: One name does not match. Which line does the compiler refuse?
  code:
    let masts = 3;
    let mast_height = 12;
    println!("{}", mast_height);
    println!("{}", mast);
  answer: 4
  why: The box is called masts. Nobody made one called mast.
choose: What does a warning mean?
  ( ) No program was built | That is an error. After a warning there is a program.
  (x) The program was built, but have a look | Yes. The compiler saw something odd.
  ( ) Your computer is in danger | It is only a note about your text.
```

## Recap {#beg.recap}

One chapter ago, `{` looked like a bracket that had stood in the wind too long.

- The compiler checks everything first: <<sec:rust:beg.program|What a program is>>.
- `println!` prints a line, `print!` stays on it: <<sec:rust:beg.printing|Putting words on the screen>>.
- The computer starts at `main`: <<sec:rust:beg.first-program|Your first program>>.
- `let` makes a labelled box: <<sec:rust:beg.variables|Variables>>. Its type decides what fits: <<sec:rust:beg.types|Kinds of value>>.
- Without `mut`, the first value stays: <<sec:rust:beg.changing|Changing the box>>.
- In a sum, `*` goes before `+`: <<sec:rust:beg.math|Doing sums>>.
- `if` takes one road, `else` the other: <<sec:rust:beg.decisions|Asking a question>>.
- Fix the first error first: <<sec:rust:beg.errors|When the compiler says no>>.

The Absolute Beginner tier has ten short exercises and an exam. <<qid:rs_beg_01>> takes a minute.
