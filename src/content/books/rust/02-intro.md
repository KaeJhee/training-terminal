## Numbers that do not mix {#intro.numbers}

Seventeen crabs, five plates, and nobody wants to cut up a crab. So each plate gets three, and two crabs have a lucky day.

```rust body id=lucky-crabs
let crabs = 17;
let plates = 5;
println!("{}", crabs / plates);
println!("{}", crabs % plates);
```

```output
3
2
```

Divide one whole number by another, and Rust gives you a whole number. This is called [[integer-division|integer division]]. What stands behind the point is cut off, not rounded, so `19 / 5` is 3 as well.

And the lucky two? The `%` sign finds them. It gives you the [[remainder]], which is what is left over.

One warning. Do not divide a whole number by 0. Rust has no answer to that, and the program stops.

### Asking for another type

What if you do want 3.4 crabs? Then the numbers need a point. But Rust keeps the two kinds apart:

```rust body id=no-mixing error="E0277 cannot multiply `{integer}` by `{float}`"
println!("{}", 2 * 1.5);
```

To you, 2 is 2. To Rust, 2 is a whole number and 1.5 is a float, a number with a point. No sum may hold both. Rust does not change one of them behind your back. You have to ask, with the word `as`:

```rust body id=cut-the-crab
let crabs = 17;
let plates = 5;
let each = crabs as f64
    / plates as f64;
println!("{}", each);
```

```output
3.4
```

This is a [[type-conversion|type conversion]]. Read it as "crabs, as an f64". It happens before the division, and the box itself stays as it was.

```widget scene id=sharing follows=cut-the-crab
title: Seventeen crabs, five plates
step: Among whole numbers, each plate gets three. Two are left over.
  expr {17 / 5}
  tile "each plate" "crab, crab, crab"
  tile "left over" "crab, crab" new
step: Now with as. Rust makes 17.0 of the 17.
  line: 3
  box crabs i32 17 read
  expr {crabs as f64} / plates as f64
step: The same for the plates. Both sides have a point now.
  line: 4
  box crabs i32 17
  box plates i32 5 read
  expr 17.0 / {plates as f64}
step: So nothing is cut off. The box crabs still holds a whole number.
  line: 5
  box crabs i32 17
  box each f64 3.4 read
  screen 3.4
```

### Every type has an end

An `i32` goes up to a little over two billion. A sum that goes past the end is an [[overflow]]. While you are building and trying things, Rust stops the program there. In the fast version that you hand to others, a release build, it normally goes on with a wrong number.

And `as` does not check what is in the box. So use it when you know that the number fits. A `u8` holds 0 to 255. Watch it take 300:

```rust body id=squeeze
let big = 300;
println!("{}", big as u8);
```

```output
44
```

It counts up to 255, starts again at 0, and ends at 44. Not a word about it.

You may also meet numbers like `5u8`. That is a [[literal-suffix|suffix]], a type written on the number itself.

```widget predict id=eel-buckets
prompt: What does this print?
code:
  let eels = 14;
  print!("{} and ", eels / 4);
  println!("{}", eels % 4);
option: 3.5 and 0
  why: Both numbers are whole, so the .5 is cut off.
option: 3 and 2 (x)
  why: Yes. Three fours are 12, and 2 are left over.
option: 4 and 2
  why: Rust cuts. It does not round.
```

```widget cell id=fair-share
title: Four families
given: let kilos = 10;
task: Four families share the catch. Bind a variable named share, of type f64, to kilos divided by 4.0.
ctx: fn _q()
start: let share: f64 =
key:
  let share: f64 =
      kilos as f64 / 4.0;
accept: let share: f64 = kilos as f64 / 4 as f64;
accept: let share: f64 = (kilos as f64) / 4.0;
accept: let share: f64 = (kilos as f64) / (4 as f64);
accept: let share: f64 = kilos as f64 / 4f64;
accept: let share: f64 = kilos as f64 / 4.;
accept: let share: f64 = kilos as f64 / 4.00;
accept: let share: f64 = f64::from(kilos) / 4.0;
reject: let share: f64 = kilos / 4.0; => structure mismatch
reject: let share: f64 = (kilos / 4) as f64; => structure mismatch
reject: let share: f64 = kilos as f64 / 4; => structure mismatch
reject: let share: f64 = 2.5; => structure mismatch
reject: let share: f64 = kilos as f64 / 4.0 => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*let\s+kilos\b => kilos is there already. Start with let share
coach: ^\s*share\b => A new box starts with let.
coach: \(\s*kilos\s*/\s*4\s*\)\s*as => Too late. The .5 is gone before as gets its turn.
coach: =\s*(2\.5|10) => True today. Let Rust divide the kilos.
coach: =\s*\(\s*kilos\s+as\s+f64\s*/\s*4\.0*\s*\) => It runs, but Rust warns about the brackets.
coach: share\s*:\s*(i32|f32|int|float)\b|\bas\s+(i32|u8|i64|int|float|double)\b => The type is f64.
coach: 4,\s*0 => A point, not a comma.
coach: \b4(\.0)?\s*/ => Turn it round.
coach: kilos\s*/ => kilos is a whole number. Put as f64 behind it first.
coach: kilos\s+as\s+f64\s*\)?\s*/\s*4\s*\)?\s*;?\s*$ => A plain 4 is a whole number. Write 4.0.
coach: ^\s*let\s+share\s*(:\s*f64\s*)?=[\s(]*kilos\s+as\s+f64[\s)]*/\s*4\.0\s*$ => Only the ; is missing.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: From left to right: the box, as f64, the slash, 4.0, the semicolon.
hint: Look at the crabs. Yours has a plain number behind the slash.
says: 2.5 kilos each, and no quarrel.
```

You can now divide whole numbers knowingly, and turn a number into another type on purpose.

```checkpoint
predict: What does this print?
  code:
    print!("{} and ", 23 / 6);
    println!("{}", 23 % 6);
  answer: 3 and 5
  why: Three times 6 is 18, and 5 are left over.
choose: `boats` and `piers` are i32. Which of these keeps the part behind the point?
  ( ) (boats / piers) as f64 | The division is over before as gets its turn.
  (x) boats as f64 / piers as f64 | Yes. Both get their point first.
  ( ) boats as f64 / piers | One side is still whole, so the compiler refuses.
choose: A box holds 300. What does `as u8` make of it?
  ( ) 255, the largest that fits | That would be polite.
  ( ) A message, and the program stops | as does not check that.
  (x) 44, without a word | Yes. It starts again at 0 after 255.
```

## Choosing between values {#intro.branches}

Two lamps hang at the mouth of the harbour. A boat may come in when the green one is lit and the red one is not. That is two questions in one.

```rust body id=two-lamps
let green = true;
let red = false;
let enter = green && !red;
println!("{}", enter);
```

```output
true
```

Three signs help you with such questions. They are the [[logical-operators|logical operators]].

- `&&` means and. It is true when both sides are true.
- `||` means or. It is true when at least one side is true, so also when both are.
- `!` means not. It turns true into false, and false into true.

Say them aloud. "Green and not red" is what a captain thinks, and it is also what you type.

```widget scene id=lamps follows=two-lamps
title: Two lamps, one answer
step: The green lamp is lit. The red one is dark.
  line: 2
  box green bool true new
  box red bool false new
step: The ! goes first. It turns false into true.
  line: 3
  box green bool true
  box red bool false read
  expr green && {!red}
step: Now &&. Both sides are true, so the answer is true.
  line: 3
  box green bool true read
  expr {green && true}
  box enter bool true new
step: A box can keep the answer, and a hole can show it.
  line: 4
  box enter bool true read
  screen true
```

So the [[comparison-result|answer to a question]] is a `bool`. After `let windy = wind > 6;` you can write `if windy`, and it reads almost like a sentence. A good name saves the next reader from working it out again.

### More than two roads

Behind `else` you may ask again. This makes a ladder of questions, called [[else-if|else if]]. Rust climbs down until one of them is true.

So the order matters. The strictest question goes to the top. If `wind > 2` came first, nobody would ever hear of a storm. The last `else` may be left out. Then it can happen that nothing is done at all.

```widget predict id=ladder
title: How is the weather?
prompt: What does this print?
code:
  let wind = 7;
  if wind > 10 {
      println!("storm");
  } else if wind > 5 {
      println!("bumpy");
  } else if wind > 2 {
      println!("breezy");
  } else {
      println!("calm");
  }
option: storm
  why: 7 is not above 10.
option: bumpy (x)
  why: Yes. The first true one wins.
option: breezy
  why: True as well, but too late.
```

### An if that hands you a value

The ferry has a price for groups. With more than four people, everybody pays 2 coins and not 3:

```rust body id=group-price
let people = 6;
let price = if people > 4 {
    2
} else {
    3
};
println!("{}", price);
```

```output
2
```

Here the `if` stands behind the `=`, where a value belongs. It is an [[if-expression|if expression]]. One of the two numbers lands in `price`.

Look at the 2. It has no semicolon. The last thing in a pair of braces, without a `;`, is [[block-value|the value of the braces]]. The `;` at the very end belongs to the `let`.

Both values need the same type, because the box has only one. And there has to be an `else`. Otherwise the box might stay empty.

You could also make the box with `mut`, and fill it on each road. This way is shorter, and the box stays nailed shut.

```widget spot id=lost-price
title: One semicolon too many
prompt: Which line does the compiler refuse?
code:
  let people = 2;
  let price = if people > 4 {
      2
  } else {
      3;
  };
answer: 5
why: The ; throws the 3 away, so there is nothing for the box.
why 6: This one ends the let, and belongs here.
fixed: 3
```

```widget cell id=which-flag
title: Which flag today?
given: let wind = 9;
task: Bind a variable named flag. Behind the =, use an if with an else: the text red when wind is above 8, the text green when it is not.
ctx: fn _q()
start: let flag = if
key:
  let flag: &str = if wind > 8 {
      "red"
  } else {
      "green"
  };
accept: let flag: &str = if wind >= 9 { "red" } else { "green" };
accept: let flag: &str = if 8 < wind { "red" } else { "green" };
accept: let flag: &str = if 9 <= wind { "red" } else { "green" };
accept: let flag: &str = if 8 >= wind { "green" } else { "red" };
accept: let flag: &str = if wind <= 8 { "green" } else { "red" };
accept: let flag: &str = if wind < 9 { "green" } else { "red" };
accept: let flag: &str = if !(wind > 8) { "green" } else { "red" };
reject: let flag = if wind > 8 { "red"; } else { "green"; }; => structure mismatch
reject: let flag = if wind > 8 { "red" } else { "green" } => missing `;`
reject: let flag = if wind > 8 { "red" }; => structure mismatch
reject: if wind > 8 { "red" } else { "green" } => missing `;`
reject: let flag = if wind > 8 { "green" } else { "red" }; => structure mismatch
reject: let flag = if (wind > 8) { "red" } else { "green" }; => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*let\s+wind\b => wind is there already. Start with let flag =
coach: ^\s*if\b => Start with the box: let flag =
coach: \bmatch\b => Here, take an if.
coach: \bflag\s*=\s*"|"\s*;\s*flag\b => Write let flag = once, in front of the if.
coach: \bif\s*\([^()]*\)\s*\{ => It runs, but Rust warns about the brackets.
coach: "red"\s*(:|else)|\? => Each text stands in its own braces.
coach: '\s*(red|green) => A word takes double quotes.
coach: ^\s*flag\b => A new box starts with let.
coach: "(red|green)"\s*;\s*\} => No ; behind the texts, or the value is lost.
coach: \{\s*(red|green)\b => Text needs quotes.
coach: "(Red|Green|RED|GREEN) => Small letters: red and green.
coach: wind\s*>\s*9 => But 9 is above 8 too.
coach: >=\s*8\b|\b8\s*<= => That lets 8 itself through.
coach: wind\s*>\s*8\s*\{\s*"green"|wind\s*<=?\s*\d+\s*\{\s*"red" => The colours have changed places.
coach: \bmut\b => Leave out mut.
coach: println => Only the text goes there.
coach: ^[^}]*\}\s*;?\s*$ => The else is missing.
coach: \}\s*$ => The let needs its ; at the end.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: Fill this in: let flag = if question { value } else { value };
hint: Look at the group price.
says: Red. The Tern stays at the jetty.
```

You can now join two questions, and let an `if` pick a value. Try <<qid:rs_intro_07>> now, and keep the last idea for <<qid:rs_exp_07>>.

```checkpoint
predict: What does this print?
  code:
    let wind = 5;
    let windy = wind > 5;
    println!("{}", windy);
  answer: false
  why: 5 is not above 5, and the box keeps that answer.
fill: The lamp and the horn must both work.
  code:
    let lamp = true;
    let horn = false;
    let ready = lamp [[1]] horn;
  blank: && | the sign
  wrong: || => That is content with one of them.
  wrong: & => Rust takes that too, but people write it twice.
  why: && wants both sides to be true.
choose: `let n = if wet { 1 } else { "one" };` is refused. Why?
  (x) The two roads give different types | Yes, and a box has only one.
  ( ) An if may not stand behind the = | It may, if it gives a value.
  ( ) A semicolon is missing behind the 1 | That would throw the 1 away.
```

## Words that shout {#intro.text}

`println!` has shouted at you since the first page. Time to ask why.

The `!` says that this is a [[macro]]. A macro is a short form. The compiler puts the long form in its place, and then goes on. Marit does the same in her log book. She writes "the usual", and everybody in Pinch knows which nine jobs she means. You have met two macros, `println!` and `print!`. A third one waits in this chapter.

### The type of a text

Texts have a type too:

```widget anatomy id=ferry-name
code: let ferry: &str = "Tern";
piece: let ferry | the box | It is called ferry.
piece: : &str | the type | A text in quotes has this type.
piece: = | the equals sign | Puts the text in the box.
piece: "Tern" | the value | In double quotes, as always.
piece: ; | the semicolon | Ends the statement.
```

Read [[str-slice|&str]] as one word for now. The `&` has a story, and it waits in chapter 3. As with numbers, you may leave the type out. Rust sees the quotes and knows.

Single quotes are another matter. They hold one character, as in `'T'`. That has a type of its kind, called `char`. So `'8'` is a character, and not a number. A whole word does not fit in there:

```widget spot id=single-quotes
prompt: Which line does the compiler refuse?
code:
  let ferry = "Tern";
  let island = 'Skarv';
  println!("{}", ferry);
answer: 2
why: Single quotes hold one character, and Skarv has five.
fixed: let island = "Skarv";
```

### More holes than one

A text may have several holes. The first value goes in the first hole, the second in the second. Count them. With more holes than values, or more values than holes, the compiler refuses.

```rust body id=two-ways
let ferry = "Tern";
let seats = 8;
println!("{}: {}", ferry, seats);
println!("{ferry}: {seats}");
```

```output
Tern: 8
Tern: 8
```

The last line does the same in another way. The [[inline-argument|name of the box]] stands in the hole itself. That reads well, and nothing can end up in the wrong place. But only a name fits there. A sum goes behind the comma, as before. This book uses both ways.

```widget predict id=who-did-it
title: The sandwich is gone
prompt: What does this print?
code:
  let thief = "Gustav";
  println!("thief: {thief}");
option: thief: {thief}
  why: Braces in a text are a hole.
option: thief: thief
  why: The second one stands in a hole, so it is a box.
option: thief: Gustav (x)
  why: Yes. He is a gull, and he is not sorry.
```

### The backslash

Some signs cannot stand in a text as they are. A backslash helps. This is called an [[escape]]. `\n` goes down a line, and `\"` is a quote mark that does not end the text.

```rust body id=juno-asks
println!("Juno asks:\n\"Why?\"");
```

```output
Juno asks:
"Why?"
```

To show a brace, write it twice: `{{` or `}}`.

```widget cell id=ferry-sign
title: A sign for the ferry
given: let ferry = "Tern";
task: Print the line Tern sails at 8. Let the name come from the box ferry.
start: println!(
key: println!("{} sails at 8", ferry);
accept: println!("{} sails at {}", ferry, 8);
accept: println!("{ferry} sails at 8");
accept: println!("{ferry} sails at {}", 8);
accept: println!("{} {} {}", ferry, "sails at", 8);
accept: println!("{0} sails at {1}", ferry, 8);
accept: println!("{0} sails at 8", ferry);
accept: println!("{} {}", ferry, "sails at 8");
accept: print!("{} sails at 8\n", ferry);
accept: print!("{}", ferry); println!(" sails at 8");
accept: print!("{ferry}"); println!(" sails at 8");
accept: print!("{ferry} sails at 8\n");
accept: print!("{} ", ferry); println!("sails at 8");
accept: print!("{ferry} "); println!("sails at 8");
reject: println!("Tern sails at 8"); => structure mismatch
reject: println!("{} sails at {}", 8, ferry); => structure mismatch
reject: println!("ferry sails at 8"); => structure mismatch
reject: println!("{} sails at 8"); => structure mismatch
reject: println!("{} sails at 8", ferry) => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ^\s*let\s+ferry\b => ferry is there already. Start with println!
coach: \bprintln\s*\( => The ! is missing.
coach: \(\s*' => A text takes double quotes.
coach: \bTern => The name should come from the box.
coach: \bprint!\s*\([\s\S]*\bprintln!\s*\( => Two prints can do it as well. Here, one println! is enough.
coach: \bThe\b|\}sails|Sails|8\s*\. => Letter for letter: Tern sails at 8
coach: ^\s*print!(?![\s\S]*println!) => Use println! here.
coach: !\s*\(\s*ferry => The text goes first.
coach: "\(ferry => Curly brackets make the hole: {ferry}
coach: "\s+ferry => A comma goes between the two.
coach: "ferry sails => Only letters. Put it in a hole: {ferry}
coach: ,\s*"ferry" => In quotes, ferry is only letters.
coach: ,\s*8\s*,\s*ferry => The first value goes in the first hole.
coach: \{\}[^"]*"\s*\) => Nothing fills the hole.
coach: ^\s*println!\s*\([^;]*\)\s*$ => The ; at the end is missing.
miss: The text with its hole, a comma, ferry, a bracket, the semicolon.
hint: Look at the line about the seats.
output: Tern sails at 8
says: At 8 sharp, or when Tamsin has finished her tea.
```

You can now say what the `!` means, write the type of a text, and put names into it. That is all you need for <<qid:rs_intro_06>>, and <<qid:rs_intro_09>> puts texts in a box too.

```checkpoint
choose: What does the `!` in `println!` say?
  ( ) That the line is important | It has no opinion about that.
  (x) That it is a macro, a short form | Yes. The compiler puts the long form there.
  ( ) That the answer is turned round | In front of a question, yes. Not behind a name.
fill: Which type belongs to a text in quotes?
  code:
    let captain: [[1]] = "Tamsin";
  blank: &str | the type
  wrong: str => Nearly. One sign stands in front of it.
  wrong: String => That is another type.
  why: A text in quotes is a &str.
choose: How many lines does `println!("Mind\nthe\ngap");` put on the screen?
  ( ) One | Each \n goes down a line.
  ( ) Two | Count the line you start on as well.
  (x) Three | Yes. Two times down makes three lines.
```

## Two things in one box {#intro.tuples}

A buoy has a colour, and it floats above some depth of water. Marit never writes one without the other. So why keep two boxes?

```rust body id=one-buoy
let buoy = ("red", 12.5);
println!("{}", buoy.1);
let (colour, depth) = buoy;
println!("{} {}", colour, depth);
```

```output
12.5
red 12.5
```

A few values in round brackets, with commas between them, make a [[tuple]]. It goes into one box and travels as one thing. The values may have different types, as here: a text and a number.

To get at one of them, write a dot and its place behind the name. This is a [[tuple-field|tuple field]]. The first place is 0, so `buoy.0` is the colour and `buoy.1` the depth. Sailors count from 1. Computers do not, and there is no talking them out of it.

### Unpacking

The third line does the opposite of packing. It has a `let`, but with two names in brackets. Rust puts the first value in the first box, and the second in the second. This is called [[destructuring]]. Both sides have the same shape, and that helps you to remember it.

```widget scene id=parcel follows=one-buoy
title: Packed and unpacked
step: Two values go into one box, side by side.
  line: 1
  object buoy tuple 0=red 1=12.5 new
step: The .1 reaches the second value.
  line: 2
  object buoy tuple 0=red 1=12.5 read
  screen 12.5
step: Unpacking makes two new boxes, one for each value.
  line: 3
  object buoy tuple 0=red 1=12.5
  box colour &str red new
  box depth f64 12.5 new
step: From here on, each value has a name.
  line: 4
  object buoy tuple 0=red 1=12.5
  box colour &str red read
  box depth f64 12.5 read
  screen red 12.5
```

A name says more than a number. When you see `buoy.1` for the tenth time and still have to look it up, unpack it.

A tuple is good for two or three things that belong together. With six of them, nobody remembers what was at place 4. A later chapter has something better for that.

```widget predict id=old-pier
prompt: What does this print?
code:
  let pier = (30, 4);
  println!("{}", pier.1);
option: 30
  why: That one is at place 0.
option: 4 (x)
  why: Yes. Place 1 is the second value.
option: 30.1
  why: A dot like that stands behind a name, not behind a number.
```

A tuple does not grow later. Ask for a place that is not there, and the compiler refuses:

```widget spot id=third-of-two
prompt: Which line does the compiler refuse?
code:
  let boat = ("Tern", 8);
  println!("{}", boat.0);
  println!("{}", boat.2);
answer: 3
why: There are two values, at the places 0 and 1.
why 2: Place 0 is there. It is the first value.
```

```widget cell id=high-tide
title: The tide, in one box
task: Bind a variable named tide to a tuple of two values: the text high, and then the number 6.
start: let tide =
key:
  let tide: (&str, i32) =
      ("high", 6);
accept: let tide: (&str, i32) = ("high", 6i32);
accept: let tide: (&str, u8) = ("high", 6);
accept: let tide: (&str, u32) = ("high", 6);
accept: let tide: (&str, i64) = ("high", 6);
reject: let tide = (6, "high"); => structure mismatch
reject: let tide = "high", 6; => structure mismatch
reject: let tide = (high, 6); => structure mismatch
reject: let tide = ["high", 6]; => structure mismatch
reject: let tide = ("high", 6) => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*tide\b => A new box starts with let.
coach: \(\s*"?\s*6 => The text comes first, then the number.
coach: \[|\{ => A tuple takes round brackets.
coach: \(\s*high => Text needs quotes.
coach: '\s*[Hh]igh => A word takes double quotes.
coach: "(High|HIGH) => Small letters: high.
coach: "\s*6\s*" => A number takes no quotes.
coach: \(\s*"high"\s+6 => A comma goes between the two.
coach: =\s*" => Round brackets go around them.
coach: \bmut\b => Leave out mut.
coach: ^\s*let\b[^;]*"high"\s*,\s*6\s*\)\s*$ => The ; at the end is missing.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: Fill this in: let name = (text, number);
hint: Look at the line with the buoy.
says: High water at six. Mind your boots.
```

You can now put a few values in one box, read them by place, and unpack them. <<qid:rs_intro_10>> asks for such a box. Much later, <<qid:rs_mas_09>> is full of them.

```checkpoint
choose: Which place has the first value of a tuple?
  (x) 0 | Yes. The second one is at 1.
  ( ) 1 | Sailors would say so. Rust starts one lower.
  ( ) It depends on the tuple | All of them start at 0.
predict: What does this print?
  code:
    let (nets, hooks) = (4, 7);
    println!("{}", hooks);
  answer: 7
  why: The second value goes in the second box, and that is hooks.
choose: `println!("{} {}", t.0, t.1);` puts `7 red` on the screen. Which tuple is in `t`?
  ( ) ("red", 7) | That one shows red 7.
  (x) (7, "red") | Yes. The number is at place 0, the text at place 1.
  ( ) (7, red) | Without quotes, red would be the name of a box.
```

## A row of moorings {#intro.vectors}

Four moorings lie along the jetty. A mooring is a place to tie up, and Marit counts the boats at each. Four boxes with four names would do. One row is better. As soon as you have several things of one kind, think of a row.

```rust body id=jetty
let mut jetty = vec![3, 0, 7, 1];
println!("{}", jetty[2]);
jetty[1] = 5;
println!("{:?}", jetty);
```

```output
7
[3, 5, 7, 1]
```

A row like this is a [[vec|Vec]], short for vector. You make one with `vec!` and square brackets. All the values in a row have the same type. That is one difference from a tuple, which has round brackets and may mix. (And yes, `vec!` is a macro. You can hear it.)

To reach one value, write its place in square brackets behind the name. That number is the [[index]]. It starts at 0, as in a tuple. So the row has four values, and the last one stands at place 3. That feels odd for a day or two.

With `mut`, you can also put a new value in a place, as the third line does.

### Showing the whole row

An ordinary hole takes one value, and it refuses a row. Write `{:?}` for a row. This is the [[debug-format|debug format]]. It shows a value the way Rust writes it, brackets included. It also shows `2.0` as `2.0`.

```widget scene id=along-the-jetty follows=jetty
title: One row, four places
step: Four numbers go into one row. The places are counted from 0.
  line: 1
  row jetty 3 0 7 1
step: Place 2 holds the 7. Two others come before it.
  line: 2
  row jetty 3 0 7!read 1
  screen 7
step: Place 1 gets a 5. The 0 is gone, and the rest stays.
  line: 3
  row jetty 3 5!write 7 1
step: The last line shows the whole row at once.
  line: 4
  row jetty 3!read 5!read 7!read 1!read
  screen [3, 5, 7, 1]
```

### Reading the type

The type of this row is `Vec<i32>`. Read it aloud as "a Vec of i32". What stands between `<` and `>` is the [[type-argument|type of the values inside]]. A row of depths in metres would be a `Vec<f64>`. Mostly Rust works it out from the values.

### Past the end

Juno wants to know what is at place 4. Four is how many there are, so that place does not exist:

```rust body id=no-fifth error="index out of bounds"
let jetty = vec![3, 0, 7, 1];
println!("looking");
println!("{}", jetty[4]);
```

```output
looking
```

This time the compiler let it pass. The program ran, and then it stopped halfway. Rust calls that a [[panic]]. The word is too big for it. The program says what went wrong, tidies up and ends. An index [[out-of-range|out of range]] could have given you a wrong number of boats instead, and that is worse.

```widget predict id=old-anchors
prompt: What does this print?
code:
  let mut anchors = vec![9, 4];
  anchors[0] = 6;
  println!("{:?}", anchors);
option: [9, 6]
  why: The first place is 0, and that is where the 9 stood.
option: [6, 4] (x)
  why: Yes. The 6 takes the first place, and the 4 stays.
option: [6, 9, 4]
  why: The row does not get longer. A new value replaces the old one.
```

```widget spot id=one-too-far
title: One step too far
prompt: This builds, but it stops halfway. Which line is to blame?
code:
  let boats = vec![6, 2];
  println!("{}", boats[0]);
  println!("{}", boats[2]);
answer: 3
why: Two values stand at the places 0 and 1.
```

```widget cell id=three-depths
title: Three depths
task: Bind a variable named depths to a Vec that holds 2.5, 4.0 and 3.5, in that order.
start: let depths =
key:
  let depths: Vec<f64> =
      vec![2.5, 4.0, 3.5];
accept: let depths: Vec<f64> = vec![2.5, 4., 3.5];
accept: let depths: Vec<f64> = vec!(2.5, 4.0, 3.5);
accept: let depths: Vec<f64> = vec!{2.5, 4.0, 3.5};
accept: let depths: Vec<f32> = vec![2.5, 4.0, 3.5];
accept: let depths: Vec<_> = vec![2.5, 4.0, 3.5];
accept: let depths: Vec<f64> = Vec::from([2.5, 4.0, 3.5]);
reject: let depths = vec![2.5, 4, 3.5]; => structure mismatch
reject: let depths = vec[2.5, 4.0, 3.5]; => structure mismatch
reject: let depths = [2.5, 4.0, 3.5]; => structure mismatch
reject: let depths = vec![2,5, 4,0, 3,5]; => structure mismatch
reject: let depths = vec![2.5 4.0 3.5]; => structure mismatch
reject: let depths = vec![2.5, 4.0, 3.5] => missing `;`
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*depths\b => A new box starts with let.
coach: \bVec!|\bVec\s*\[ => Small letters, and a !, make the row: vec!
coach: \bvec\s*[\[(] => The ! is missing: vec!
coach: :\s*vec\b => The type has a capital: Vec<f64>
coach: Vec\s*= => Say what the row holds: Vec<f64>
coach: Vec\s*<\s*[iu] => These numbers have a point: Vec<f64>
coach: \bmut\b => Leave out mut.
coach: "\s*\d => Numbers take no quotes.
coach: =\s*\( => That is a tuple. A row starts with vec!
coach: =\s*\[[^\]]*\]\s*;?\s*$ => Another kind of row. Put vec! in front.
coach: 2,\s*5 => A point, not a comma.
coach: \b4\s*[,\]] => 4 is a whole number. Write 4.0, like its neighbours.
coach: \d\s+\d => Commas go between the values.
coach: ^\s*let\b[^;]*vec!\s*\[[^;]*\]\s*$ => The ; at the end is missing.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: Fill this in: let name = vec![value, value, value];
hint: Look at the row for the jetty.
says: Three depths, and nobody got wet.
```

You can now make a row, reach one value, and say what happens past the end. <<qid:rs_intro_05>> asks for a row, and <<qid:rs_ama_03>> counts one.

```checkpoint
predict: What does this print?
  code:
    let eggs = vec![7, 4, 9];
    println!("{}", eggs[1]);
  answer: 4
  why: Place 0 holds 7, and place 1 holds 4.
choose: How do you read `Vec<f64>` aloud?
  ( ) A Vec below f64 | Here the two signs are brackets. They compare nothing.
  (x) A Vec of f64 | Yes, a row of numbers with a point.
  ( ) 64 Vecs | The 64 belongs to the name of the type.
choose: A row has three values. What does the program do at place 3?
  ( ) It shows the last value | That one stands at place 2.
  ( ) It shows 0 | Rust does not make up a value.
  (x) It stops with a message | Yes, a panic. The places are 0, 1 and 2.
```

## Doing it again {#intro.loops}

Tamsin rows the ferry across the bay, whether anybody is on board or not. Three trips before lunch, with eight seats each time. Nobody wants to write that down three times. A computer does not mind. It never sighs, and it does not lose count.

```rust body id=three-trips
let mut seats = 0;
for trip in 1..4 {
    println!("trip {}", trip);
    seats += 8;
}
println!("{} seats", seats);
```

```output
trip 1
trip 2
trip 3
24 seats
```

This is a [[for-loop|for loop]]. It does the lines in its braces once for each value. Each time is called a round. The box `trip` is a new one in every round, so it needs no `mut`. Below the loop, nobody knows it.

```widget anatomy id=loop-head
code: for trip in 1..4 {
because: fragment
piece: for | the first word | Do this once for each value.
piece: trip | the name | You choose it.
piece: in | from where | The values stand behind it.
piece: 1..4 | from 1 up to 4 | 1, 2 and 3. It stops in front of the 4.
piece: { | the opening brace | From here on, it is repeated.
```

The part `1..4` is a [[range]]. It starts at the first number and stops before the last. To have the last one as well, write `1..=4`, with an equals sign.

Why stop before the last? Because Rust counts places from 0. A row with four values has the places `0..4`, and you need not take one away.

The box `seats` was made before the loop, so it keeps its value from round to round. It is a [[running-total|running total]]. Start at 0, and add a bit each time. Inside the braces it would be a new box in each round, and the total would be lost. The last line stands below the braces, so it runs once, when all the trips are done.

```widget scene id=loop-trace follows=three-trips
title: Three rounds
step: The total starts at 0, before the loop.
  line: 1
  box seats i32 0 new
step: First round. The box trip holds 1.
  line: 2
  box seats i32 0
  box trip i32 1 new
step: Eight seats are added. Then Rust goes back to the top.
  line: 4
  box seats i32 8 write
  box trip i32 1
step: Second round. trip is 2, and the total is 16.
  line: 4
  box seats i32 16 write
  box trip i32 2
step: Third round. After this, the range has nothing left.
  line: 4
  box seats i32 24 write
  box trip i32 3
step: The box trip is gone. The total is still there.
  line: 6
  box seats i32 24 read
  box trip i32 3 gone
  screen 24 seats
```

```widget predict id=two-ranges
title: With and without
prompt: What does this print?
code:
  for k in 1..4 {
      print!("{} ", k);
  }
  for k in 1..=4 {
      print!("{} ", k);
  }
option: 1 2 3 1 2 3 4 (x)
  why: Yes. The equals sign lets the last number in.
option: 1 2 3 4 1 2 3 4
  why: The first range has no equals sign.
option: 1 2 3 1 2 3
  why: The second range has an equals sign.
```

### As long as it is true

Sometimes you do not know the number of rounds. Odd has built a boat, and there is water in it. While there is, he bails. He makes no comment.

```rust body id=bailing
let mut water = 6;
while water > 0 {
    water -= 2;
    println!("{} left", water);
}
```

```output
4 left
2 left
0 left
```

A [[while-loop|while loop]] asks its question before every round. When the answer is false, it stops. So something inside has to change the answer one day.

There is a third kind, called `loop`. It asks nothing and goes round for ever, until it meets the word [[loop-break|break]].

```rust body id=third-time
let mut tries = 0;
loop {
    tries += 1;
    if tries == 3 {
        break;
    }
}
println!("Done at try {}", tries);
```

```output
Done at try 3
```

Which one should you take? A `for`, when you know the values or the number of rounds. A `while`, when you wait for something to change. A `loop`, when the place to stop is somewhere in the middle. When in doubt, take `for`. It counts by itself.

```widget cell id=add-up
title: Add them up
given: let mut sum = 0;
task: Write a for loop with a box named k. It adds every number of the range 0..5 to sum.
ctx: fn _q()
start: for k in
key:
  for k in 0..5 {
      sum += k;
  }
accept: for k in 0..5 { sum = sum + k; }
accept: for k in 0..5 { sum += k }
accept: for k in 0..5 { sum = k + sum; }
accept: for k in 0..=4 { sum += k; }
accept: for k in 0..=4 { sum = sum + k; }
accept: for k in 1..5 { sum += k; }
accept: for k in 1..=4 { sum += k; }
accept: for k in 0..5 { sum += k; };
reject: for k in 0..=5 { sum += k; } => structure mismatch
reject: for k in 0..5 { sum = k; } => structure mismatch
reject: for k in 0..5 { sum += 1; } => structure mismatch
reject: for k in 0..5 { let sum = sum + k; } => structure mismatch
reject: for (k in 0..5) { sum += k; } => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ^\s*let\b => sum is there already. Start with for.
coach: ^\s*(while|loop)\b => Here, take a for loop.
coach: \bi\b => The task calls the box k.
coach: ^\s*sum => Start with for.
coach: ^\s*for\s+k\s*(=|0) => The word in goes between k and the range.
coach: 0\s*[,-]\s*5|\bin\s+5|\.{3} => A range has two full stops: 0..5
coach: in\s*\([^()]*\)\s*\{ => It runs, but Rust warns about the brackets.
coach: \{\s*sum\s*\+\s*k => That is stored nowhere.
coach: \bfor\s*\( => A for loop takes no round brackets here.
coach: \.\.=\s*5|\.\.\s*6 => The range is 0..5, so the 5 stays outside.
coach: \blet\s+(mut\s+)?sum => Leave out let.
coach: sum\s*\+=\s*1\b => That counts the rounds. Add k.
coach: =\s*\+ => The plus goes first: +=
coach: sum\s*=\s*k\s*;?\s*\} => That throws the old total away.
coach: ^[^{]*$ => Braces go around what it repeats.
coach: \{[^}]*$ => Close the { with a }
miss: Fill this in: for k in range { add k to sum }
hint: Look at the seats. You add k, where they add 8.
says: sum is 10 now.
```

Last, the loop that everybody writes once. If your own program hangs like this, click on its window and press Ctrl and C together. (On a Mac it is Ctrl too, not Cmd.)

```widget spot id=no-end
title: He is still bailing
prompt: This loop never ends. Which line should be another one?
code:
  let mut water = 4;
  while water > 0 {
      println!("bail");
  }
  println!("dry");
answer: 3
why: It takes no water out, so the question stays true.
because: danger
fixed: water -= 1;
```

You can now write a loop that runs the right number of times and adds things up. No question of this track makes you write one. But chapter 4 does the same rounds in a shorter way, and in <<qid:rs_exp_09>> you build a thing that a `for` can walk along.

```checkpoint
predict: What does this print?
  code:
    for k in 0..3 {
        print!("{} ", k);
    }
  answer: 0 1 2
  why: It starts at 0 and stops before 3.
choose: How many rounds does `for k in 2..6` make?
  ( ) 6 | Count them: 2, 3, 4, 5.
  ( ) 5 | That would need an equals sign: 2..=6.
  (x) 4 | Yes, 2, 3, 4 and 5.
spot: This should print 15, but it prints 5. Which line is to blame?
  code:
    let mut total = 0;
    for day in 1..4 {
        total = 5;
    }
    println!("{}", total);
  answer: 3
  why: It stores a 5 each time. It should add one.
  because: wrong result
  output: 15
  fixed: total += 5;
```

## Jobs with a name {#intro.functions}

Marit has a board with jobs on it. Ring the bell. Count the crabs. Each job has a name, and it was explained once. From then on, the name is enough.

Programs do the same. When the fare goes up, you change one line on the board, and every ticket is right again.

```rust item id=fare
fn fare(people: i32) -> i32 {
    people * 3 + 2
}
```

```rust body id=ask-the-fare uses=fare
let cost = fare(4);
println!("{}", cost);
```

```output
14
```

A job with a name is a [[function]]. Choose a name that says what the job does. `fare` is good. `f2` is a cry for help. The first block says what it does. Nothing happens yet. The second block says the name, and now the job is done.

```widget anatomy id=fare-pieces
code:
  fn fare(people: i32) -> i32 {
      people * 3 + 2
  }
piece: fn | the first word | Here comes a function.
piece: fare | the name | You choose it.
piece: (people: i32) | what goes in | A box, filled from outside.
piece: -> i32 | what comes out | The type of the answer.
piece: { | the opening brace | The job begins.
piece: people * 3 + 2 | the last line | No ; so this is the answer.
piece: } | the closing brace | The job ends.
```

You know a function already. `main` is one, and Rust uses it for you. Yours may stand above `main` or below it. The compiler reads the whole text before it complains that something is missing.

The box in the round brackets is a [[parameter]]. Here the type is not left out. Rust wants to see it behind each parameter. A function can have several, with commas between them, or none.

Writing `fare(4)` is a [[function-call|call]]. The 4 that you hand over is the [[argument]]. So the parameter is the empty box, and the argument is what you put in.

The arrow `->` announces the [[return-type|return type]]. And what comes back is the [[return-value|return value]]. You say that the function returns it.

It works like the braces of an `if`: the last line without a `;` is the value. Rust also has the word `return`, for a function that has to stop early.

```widget scene id=there-and-back follows=ask-the-fare
title: There and back
step: Rust comes to the call, and hands over the 4.
  line: 1
  frame main
  expr let cost = {fare(4)};
step: The function starts. Its box people holds the 4, and main waits.
  line: 1
  frame main wait
  frame fare people=4 new
step: The last line is worked out. 4 * 3 + 2 is 14.
  line: 1
  frame main wait
  frame fare people=4 read
  expr {people * 3 + 2}
step: The 14 comes back. The box people is gone.
  line: 1
  frame main cost=14 write
  frame fare gone
step: main goes on where it stopped.
  line: 2
  frame main cost=14 read
  screen 14
```

A call stands for its value, so it fits wherever a value fits. That goes for a sum as well. Put the answer in a box, show it, or use it at once. If you do nothing with it, it is gone.

```widget predict id=count-the-legs
title: Legs in the kitchen
prompt: What does this print?
code:
  fn legs(
      crabs: i32, gulls: i32
  ) -> i32 {
      crabs * 10 + gulls * 2
  }
  println!("{}", legs(1, 2) + 4);
option: 14
  why: And the 4 behind the call?
option: 18 (x)
  why: Yes. 14 legs, and the dog adds four.
option: 28
  why: Order counts. The 1 goes to crabs.
```

The names in a call do not matter to the function. What counts is the order. So `fare(guests)` works too, if `guests` is an `i32`. In the function, that number is called `people`. A sailor may be "captain" on board and "Dad" at home.

```widget cell id=small-change
title: Give change
task: Define a function named change. It takes two i32, first paid and then price. It returns the coins that go back to the passenger, as an i32.
ctx: item
start: fn change(
key:
  fn change(
      paid: i32, price: i32
  ) -> i32 {
      paid - price
  }
accept: fn change(paid: i32, price: i32) -> i32 { return paid - price; }
accept: fn change(paid: i32, price: i32) -> i32 { -price + paid }
accept: fn change(paid: i32, price: i32) -> i32 { let coins: i32 = paid - price; coins }
accept: fn change(paid: i32, price: i32) -> i32 { -(price - paid) }
accept: fn change(paid: i32, price: i32) -> i32 { let coins: i32 = paid - price; return coins; }
free: coins
reject: fn change(paid: i32, price: i32) -> i32 { paid - price; } => structure mismatch
reject: fn change(paid: i32, price: i32) { paid - price } => structure mismatch
reject: fn change(paid, price) -> i32 { paid - price } => structure mismatch
reject: fn change(paid: i32, price: i32) -> i32 { price - paid } => structure mismatch
reject: fn change(price: i32, paid: i32) -> i32 { paid - price } => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only change goes here.
coach: ^\s*(function|func|def|let|int|i32)\b => A function starts with fn.
coach: \(\s*price => First paid, then price.
coach: ^\s*change => Define it first, with fn.
coach: ^\s*(pub\s+)?fn\s+(?!change\b)\w+ => Letter for letter: change
coach: [(,]\s*i32\s+(paid|price) => The name comes first: paid: i32
coach: i32\s*\)\s*(=>|i32|:|-\s) => The arrow is written ->
coach: \(\s*(?!paid\b)\w+\s*: => Letter for letter: paid and price.
coach: \bf64\b => Coins are whole. Take i32.
coach: paid\s*\+\s*price => Take the price away.
coach: \{\s*(return\s*)?\([^()]*\)\s*;?\s*\} => It runs, but Rust warns about the brackets.
coach: \(\s*paid\s*,|,\s*price\s*\)\s*- => Each parameter needs its type, such as price: i32
coach: \{\s*(return\s+)?price\s*-\s*paid => Turn it round.
coach: paid\s*:\s*i32\s*;|paid\s*:\s*i32\s+price => A comma goes between them.
coach: \{\s*paid\s*-\s*price\s*; => That ; throws the answer away.
coach: let\s+(\w+)\b[^;]*;\s*\1\s*;\s*\} => That ; throws the answer away.
coach: ^[^{]*\)\s*\{ => Announce the type of the answer with ->
coach: println => Hand the coins back instead.
coach: ^[^{]*$ => Braces go around what it does.
coach: \{[^}]*$ => Close the { with a }
coach: \}\s*;\s*$ => No ; after the last brace.
miss: Fill this in: fn change(name: type, name: type) -> type { value }
hint: Look at fare. Yours has two parameters.
says: The passenger counts it twice.
```

You can now define a function and call it. <<qid:rs_intro_08>> asks for one. So do <<qid:rs_ama_07>> and <<qid:rs_int_01>>, with types you will meet later.

```checkpoint
choose: What does `-> i32` announce?
  ( ) The type that goes in | That stands in the brackets.
  (x) The type that comes back | Yes. This function returns an i32.
  ( ) The name of the function | That stands behind fn.
predict: What does this print?
  code:
    fn height(
        mast: i32, hull: i32
    ) -> i32 {
        mast + hull
    }
    println!("{}", height(9, 3));
  answer: 12
  why: mast gets the 9 and hull the 3.
fill: What is missing behind the colon?
  code:
    fn oars(boats: [[1]]) -> i32 {
        boats * 2 + 1
    }
  blank: i32 | the type
  wrong: 2 => A type goes there. The number comes later.
  wrong: f64 => Then boats * 2 would mix two types.
  why: A name, a colon, a type.
```

## The semicolon that eats the answer {#intro.unit}

One sign less, and this would be a good function:

```rust item id=eaten error="E0308 mismatched types"
fn feet(metres: i32) -> i32 {
    metres * 10 / 3;
}
```

The `;` eats the answer. Rust works it out, [[lost-value|throws the result away]], and comes to the end with empty hands. But an `i32` was promised, so the compiler refuses. It points at the promise, and its help says: remove this semicolon.

So look at the end of the braces. Is there a value without a `;`? Then that is the answer. Without it, only `return` hands one back.

### Nothing to hand back

Some functions only do something. They have no arrow, and nothing worth keeping comes back:

```rust item id=lamp
fn lamp(on: bool) {
    if on {
        println!("lamp is lit");
    }
}
```

```rust body id=light-it uses=lamp
lamp(true);
```

```output
lamp is lit
```

Rust has a sign for this nothing: `()`, two brackets with a hole where the value would be. It is called [[unit-type|unit]]. You will see it in messages. Where it says "expected `i32`, found `()`", look for a `;` too many.

### How long a name counts

Braces do one more job. A box that is made inside them is gone at the closing brace.

```rust body id=two-marks
let mark = 1;
{
    let mark = 5;
    println!("{}", mark);
}
println!("{}", mark);
```

```output
5
1
```

The part of the program where a name counts is its [[block-scope|scope]]. Here two boxes have the same name. The inner one stands in front of the outer one, until its braces close. That is [[shadowing]].

```widget scene id=in-the-shadow follows=two-marks
title: Two boxes called mark
step: The outer box holds 1.
  line: 1
  box mark i32 1 new
step: A let makes a new box. It does not touch the old one.
  line: 3
  box mark i32 1
  box "inner mark" i32 5 new
step: Whoever asks for mark in here gets the inner one.
  line: 4
  box mark i32 1
  box "inner mark" i32 5 read
  screen 5
step: The braces are closed, and the inner box is gone. The outer one never left.
  line: 6
  box mark i32 1 read
  box "inner mark" i32 5 gone
  screen 1
```

The braces of a loop or an `if` do the same. A box that is made in there is gone afterwards.

Shadowing works without braces too. A second `let` makes a new box, even when the first one has no `mut`. That is handy when a value goes through a few steps, and you do not want a new name for each of them.

```widget predict id=same-name
prompt: What does this print?
code:
  let rope = 4;
  let rope = rope * 2;
  println!("{}", rope);
option: 4
  why: The new box stands in front of that one.
option: 8 (x)
  why: Yes. The right side still sees the old box.
option: Nothing, it is an error
  why: Only without the second let.
```

```widget cell id=ring-the-bell
title: Ring the bell
task: Define a function named ring. It takes an i32 named times, and prints one line: ding, a space and that number. It returns nothing.
ctx: item
start: fn ring(
key:
  fn ring(times: i32) {
      println!("ding {}", times);
  }
accept: fn ring(times: i32) { println!("ding {times}"); }
accept: fn ring(times: i32) -> () { println!("ding {}", times); }
accept: fn ring(times: i32) { println!("ding {}", times) }
accept: fn ring(times: i32) { print!("ding {}\n", times); }
accept: fn ring(times: i32) { println!("ding {0}", times); }
accept: fn ring(times: i32) { print!("ding "); println!("{}", times); }
accept: fn ring(times: i32) { print!("ding "); println!("{times}"); }
accept: fn ring(times: i32) { println!("{} {}", "ding", times); }
accept: fn ring(times: i32) { print!("ding"); println!(" {}", times); }
accept: fn ring(times: i32) { print!("ding"); println!(" {times}"); }
reject: fn ring(times: i32) -> i32 { println!("ding {}", times); } => structure mismatch
reject: fn ring(times) { println!("ding {}", times); } => structure mismatch
reject: fn ring(times: i32) { println!("ding times"); } => structure mismatch
reject: fn ring(times: i32) { println!("ding"); } => structure mismatch
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ^\s*(function|func|def|let)\b => A function starts with fn.
coach: \(\s*times\s*\) => The parameter needs its type: times: i32
coach: ->\s*[a-z] => Leave the arrow out.
coach: ^\s*ring => Define it first, with fn.
coach: ring\s*\(\s*(i32|\)) => The name comes first: times: i32
coach: \)\s*println => Braces go around what it does.
coach: \bprintln\s*\( => The ! is missing.
coach: \bprint!\s*\([\s\S]*\bprintln!\s*\( => Two prints can do it as well. Here, one println! is enough.
coach: ^(?![\s\S]*println!)[\s\S]*\bprint!\s*\( => Use println! here.
coach: ^\s*(pub\s+)?fn\s+(?!ring\b)\w+ => Letter for letter: ring
coach: \(\s*(?!times\b)\w+\s*:\s*i32 => Letter for letter: times.
coach: "Ding => Small letters: ding.
coach: ding times => There, times is only letters. It needs a hole.
coach: \{\}"\s*\) => Nothing fills the hole.
coach: "ding\s*"\s*[,)+t] => And the number? It needs a hole in the text.
coach: "ding\{ => A space goes between ding and the number.
coach: \{[^}]*$|^[^{]*\{[^{}]*\{\w*\}[^}]*$ => Close the { with a }
coach: \}\s*;\s*$ => No ; after the last brace.
miss: Fill this in: fn ring(name: type) { print line }
hint: Look at lamp. Yours needs no if.
says: Now the whole harbour can count along.
```

You can now tell a function that hands something back from one that does not. <<qid:rs_int_02>> is one of the quiet kind.

```checkpoint
spot: Which line throws the answer away?
  code:
    fn metres(feet: i32) -> i32 {
        let part = feet / 3;
        part + 1;
    }
  answer: 3
  why: The answer takes no ;
  why 2: This line makes a box, so it needs its ;
  because: stops elsewhere
  fixed: part + 1
choose: What does a function without `->` hand back?
  ( ) 0 | Nobody promised a number.
  (x) Nothing worth keeping, written () | Yes. That is unit.
  ( ) Its last line, whatever it is | Only with an arrow and a type.
predict: What does this print?
  code:
    let crew = 3;
    {
        let crew = 9;
    }
    println!("{}", crew);
  answer: 3
  why: The inner box is gone after its brace.
```

## One value, many cases {#intro.match}

There is an island off Pinch, and it speaks with flags. No flag: nobody home. One or two: come and visit. More than that: help. A ladder of `else if` could read them. This is shorter:

```rust body id=read-the-flags
let flags = 2;
match flags {
    0 => println!("nobody home"),
    1 | 2 => println!("visit us"),
    _ => println!("help"),
}
```

```output
visit us
```

[[match]] takes one value and compares it with a list, from top to bottom. The first line that fits is done, and the rest is skipped. Each line is an [[match-arm|arm]].

When is it better than a ladder? When you compare one value with many. A ladder may ask about something else on each step, so you will need that too.

```widget anatomy id=match-pieces
given: let flags = 2;
code:
  match flags {
      0 => println!("nobody home"),
      1 | 2 => println!("visit us"),
      _ => println!("help"),
  }
piece: match flags { | the question | What fits the value in flags?
piece: 0 | a shape | It fits the value 0.
piece: => println!("nobody home"), | what to do | Read the arrow as "gives".
piece: 1 \| 2 | two in one | 1 or 2.
piece: => println!("visit us"), | what to do | A comma ends the arm.
piece: _ | the rest | It fits whatever is left.
piece: => println!("help"), | what to do | For three flags, or thirty.
piece: } | the closing brace | The list ends here.
```

What stands in front of the arrow is a [[pattern]], a shape that a value may fit. Here are three kinds:

- A value, such as `0`.
- Several at once: `1 | 2` means 1 or 2, and `3..=6` means 3 up to 6. They are called [[or-pattern|or-patterns]] and range patterns.
- The [[wildcard]] `_`, which takes everything.

Think of pigeonholes on a wall. The value goes down the row, and falls into the first hole that it fits. So the order counts here as well. A `_` at the top would take everything, and the compiler warns you about the arms below it. Behind the arrow you may also write a pair of braces, with several lines in them.

```widget scene id=sorter follows=read-the-flags
title: Two flags look for a place
step: The value 2 comes to the match.
  line: 2
  tile value 2 new
  tile "0"
  tile "1 | 2"
  tile "_"
step: The first arm wants a 0. The 2 goes on.
  line: 3
  tile value 2
  tile "0" "does not fit" read
  tile "1 | 2"
  tile "_"
step: The second one takes 1 or 2. It fits, and this arm runs.
  line: 4
  tile value 2
  tile "0" "does not fit"
  tile "1 | 2" fits read
  tile "_"
  screen visit us
step: Nobody asks the last arm, though it would fit too.
  line: 5
  tile value 2
  tile "0" "does not fit"
  tile "1 | 2" fits
  tile "_" "not asked"
  screen visit us
```

### Leave nobody out

What if a case is missing?

```rust body id=three-flags error="E0004 non-exhaustive patterns"
let flags = 3;
match flags {
    0 => println!("nobody home"),
    1 | 2 => println!("visit us"),
}
```

The compiler refuses, and it says which numbers you forgot. A `match` has to be [[exhaustive-match|exhaustive]], which means that it covers every possible value. Rust checks this before the program runs, so you need not wait for the third flag. That can feel strict. But the day somebody hoists three flags is a bad day to find a gap.

### A match that gives a value

Like `if`, a `match` can stand behind an `=`. Then there is a value behind each arrow, and one of them lands in the box:

```rust body id=ticket-price
let age = 12;
let coins = match age {
    0..=5 => 0,
    6 | 7 => 1,
    8..=14 => 2,
    _ => 3,
};
println!("{} coins", coins);
```

```output
2 coins
```

Now the `;` behind the last brace is needed, because it ends the `let`.

```widget cell id=how-many-rowers
title: How many rowers?
given: let wind = 7;
task: Bind a variable named crew with a match on wind. It is 1 when wind is 0, and 2 when wind is 1 to 5. For every other wind it is 4.
ctx: fn _q()
start: let crew = match wind {
key:
  let crew: i32 = match wind {
      0 => 1,
      1..=5 => 2,
      _ => 4,
  };
accept: let crew: i32 = match wind { 0 => 1, 1 | 2 | 3 | 4 | 5 => 2, _ => 4 };
accept: let crew: i32 = match wind { 1..=5 => 2, 0 => 1, _ => 4 };
accept: let crew: i32 = match wind { 0 => 1, 1..6 => 2, _ => 4 };
accept: let crew: i32 = match wind { 0 => { 1 } 1..=5 => { 2 } _ => { 4 } };
accept: let crew: i32 = match wind { 0 => { 1 }, 1..=5 => { 2 }, _ => { 4 } };
accept: let crew: i32 = match wind { 0 => 1, 1..=5 => 2, other => 4 };
accept: let crew: i32 = match wind { 0 => 1, 1..=5 => 2, n => 4 };
coach: \bfn\s+main\b => Leave main out. Only the missing part goes here.
coach: ;\s*(e?print|dbg)\w*\s*! => The let line is enough here.
coach: ^\s*crew\b => A new box starts with let.
coach: ^\s*let\s+wind\b => wind is there already. Start with let crew =
coach: \bmut\b => Leave out mut.
coach: ^\s*match\b => Start with the box: let crew =
coach: =\s*if\b => Here, take a match.
coach: match\s*\( => It runs, but Rust warns about the brackets.
coach: \bmatch\s*\{ => Name the box behind match: wind
coach: wind\s*== => A shape is enough: 0
coach: -> => The arrow here is =>
coach: \belse\b => The rest has a sign of its kind here: _
coach: \b1\s*\.\.\s*5\b => That stops before 5. Write 1..=5
coach: \b1\s*(-|to|\.{3})\s*5\b => From 1 to 5 is written 1..=5
coach: =>\s*" => Numbers take no quotes.
coach: ^[^_]*$ => The last arm is _, for all the other winds.
coach: _\s*=>\s*[^,}]*,\s*\d => The _ goes last.
coach: =>\s*\d+\s*;\s*\S => A comma goes between the arms.
coach: =>\s*\d+\s+[\d_] => A comma goes between the arms.
coach: \{[^}]*$ => Close the { with a }
coach: \}\s*$ => The let still needs its ; at the end.
coach: ^\s*let\s+(\w+)\b[^=;]*;\s*\1\s*=(?!=) => That can work too. Here, do it in one line.
miss: Each arm: a shape, => and a number.
hint: Look at the ticket price. Yours has three arms.
says: At wind 7, four rowers and some tea.
```

You can now write a `match` that covers every case. <<qid:rs_intro_09>> asks for one, and <<qid:rs_ama_06>> gives it something new to open.

```checkpoint
predict: What does this print?
  code:
    let k = 4;
    match k {
        1..=5 => println!("low"),
        4..=9 => println!("high"),
        _ => println!("other"),
    }
  answer: low
  why: Two arms fit a 4, and the upper one wins.
choose: Which values does `_` take?
  ( ) Only 0 | It is not picky.
  (x) All that are left | Yes. That is why it stands last.
  ( ) None, it is a gap to fill in | It is a pattern, and it fits everything.
spot: This match forgets somebody. Which arm should take all the rest?
  code:
    let boats = 6;
    let piers = match boats {
        0 => 0,
        1..=9 => 1,
    };
  answer: 4
  why: What about 10 boats? A _ takes them too.
  because: stops elsewhere
  fixed: _ => 1,
```

## Recap {#intro.recap}

One chapter ago, `1..4` looked like a slip of the finger.

- Whole numbers lose what is behind the point, and `as` changes the type: <<sec:rust:intro.numbers|Numbers>>.
- `&&`, `||` and `!` join questions, and an `if` can give a value: <<sec:rust:intro.branches|Choosing>>.
- A text in quotes is a `&str`: <<sec:rust:intro.text|Words that shout>>.
- Places count from 0, in <<sec:rust:intro.tuples|a tuple>> and in <<sec:rust:intro.vectors|a Vec>>.
- `1..4` stops before 4: <<sec:rust:intro.loops|Doing it again>>.
- The last line of <<sec:rust:intro.functions|a function>> is its answer, and a `;` <<sec:rust:intro.unit|eats it>>.
- A `match` covers every case: <<sec:rust:intro.match|One value, many cases>>.

The Introductory tier has ten questions on all this. Start with <<qid:rs_intro_01>>.
