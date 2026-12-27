## What a program is {#beg.program}

One evening, Mabel at the front desk left a list for Igor, the night porter. Switch off the lights. Carry the tea tray upstairs. Igor did both, in that order. The cups did not survive, but the list had been followed to the letter.

A [[program]] is a list of instructions for a computer. The computer starts at the top and does one line at a time. This [[run-order|run order]] matters, as the cups can tell you. And like Igor, it does what the line says, and not what you had in mind.

You write the list as text, in a language made for the job. Ours is JavaScript. Here is Igor's list in a better order, and below it what the two lines put on the screen:

```js body id=night-list
console.log('Tray is up')
console.log('Lights are off')
```

```output
Tray is up
Lights are off
```

You can already read the middle of each line. The words and signs around it get their turn in the next section.

### Who reads your list?

The text you type is called [[source-code|source code]]. Somebody has to read it, and that somebody is on your computer already. Your browser has a part that knows JavaScript, the [[js-engine|JavaScript engine]]. It carries no luggage and drives no car. It reads your text and does what the text says. Letting it do so is called to [[run-program|run]] the program.

```widget scene id=from-code-to-screen follows=night-list
title: From your text to the screen
step: You type two lines. So far they are only text, like a list on a desk.
  tile text "two lines" new
step: You press Run. The engine reads the whole text before it does anything.
  tile text "two lines" read
  tile engine "reads all of it" new
step: Then it goes back to the top and does line 1.
  line: 1
  tile text "two lines"
  tile engine "does line 1"
  screen Tray is up
step: Line 2 is next, and its words go to the screen too. There is no line 3, so the program is over.
  line: 2
  tile text "two lines"
  tile engine "does line 2"
  screen Lights are off
```

### Press the button

This page really runs what you type, inside your own browser. You cannot break anything. If a program never ends, the page stops it.

So press Run. Then change the words Tray is up into something else, or swap the two lines, and run it again.

```widget cell id=first-run
title: Run it, then change it
code:
  console.log('Tray is up')
  console.log('Lights are off')
```

You can now say, in order, what happens between typing a line and seeing its result.

```checkpoint
choose: Who reads the text that you type?
  ( ) The screen | The screen is only where the words end up.
  ( ) Nobody, before something goes wrong | Somebody does, and long before that.
  (x) The JavaScript engine | Yes. It is a part of your browser.
choose: A program has three lines. Which one runs first?
  (x) The top one | Yes. Then the next, and so on down.
  ( ) The shortest one | Length does not count here. Where does the list begin?
  ( ) All three at the same moment | One line at a time, like Igor.
choose: What does this page do with your program?
  ( ) It sends it to a big computer far away | It stays where it is.
  ( ) It compares it with a list of answers | It does more than that. It lets your program work.
  (x) It runs it, on your own computer | Yes. What you see is what your program did.
```

## Putting words on the screen {#beg.printing}

There is a board beside the front door of the hotel. Today every room is taken, so it should say No vacancies. Let us put that on a screen:

```js body id=board
console.log('No vacancies')
```

```output
No vacancies
```

Programmers say that the program prints the words. That is a habit from the days when computers had paper and no screen. Tap the pieces.

```widget anatomy id=board-line
code: console.log('No vacancies')
piece: console | the place | Where the messages of a program appear. Here that is the box under your code.
piece: . | the dot | What comes next belongs to console.
piece: log | the job | Show something.
piece: ( | a round bracket | What to show comes next.
piece: 'No vacancies' | the text | It goes to the screen as it is, without its quote marks.
piece: ) | the other bracket | That was all.
```

So [[console-log|console.log]] is the instruction, and you hand it something to show. You do that between round brackets, also called parentheses. They come in pairs, like shoes outside a room.

The words themselves stand between quote marks. Such a [[string-literal|text in quotes]] is called a string, as if the letters hung on a string like flags. Single quotes will do, and so will double ones: `"No vacancies"`. Only use the same kind at both ends. The words between them are yours. JavaScript does not check the spelling.

### One line, one instruction

Give each instruction a line of its own, and JavaScript knows [[line-end|where it ends]]. What it prints gets a line of its own too.

```js body id=two-signs
console.log('No vacancies')
console.log('Tea at four')
```

```output
No vacancies
Tea at four
```

In other people's code you will often see `;` at the end of a line. It is called a semicolon, and so is the hotel cat. She turns up at the end of every line, and the place runs without her. Mostly. This book leaves the sign out, and tells you when you need one.

### Notes for people

Two slashes start a [[comment]]. JavaScript skips the rest of that line. A comment is for people: for whoever reads your program next, or for you, in a month, wondering what you were thinking.

```widget predict id=mind-the-slashes
title: Mind the slashes
prompt: What does this print?
code:
  // console.log('Bar open')
  console.log('Bar shut') // no ice
option: Bar open
  why: Look at the start of that line. It is a note now, and it does not run.
option: Bar shut // no ice
  why: The slashes stand behind the bracket, so they are not a part of the text.
option: Bar shut (x)
  why: Yes. The first line is a note, and so is the end of the second.
```

### Your turn

```widget cell id=ring-twice
title: A new board
task: Print 'Ring twice for Igor', and nothing else.
code: console.log('No vacancies')
expect: Ring twice for Igor
key: console.log('Ring twice for Igor')
accept: console.log("Ring twice for Igor")
accept: console.log('Ring twice for Igor');
reject: console.log('No vacancies')
reject: console.log(Ring twice for Igor)
reject: console.log('ring twice for Igor')
reject: console.log('Ring twice for Igor.')
reject: console.log('Ring twice for Igor)
coach: vacancies => The old words are still there.
coach: ^\s*// => Two slashes make a note of it.
coach: Console|Log\b => console and log take small letters.
coach: log\s*["'] => What you print stands in round brackets.
coach: log\(\s*[A-Za-z]|log\(\s*'[^']*$|log\(\s*"[^"]*$ => A text needs the same quote mark at both ends.
coach: \bring|\bigor|Twice|For|\b[A-Z]{2} => Capitals count: Ring twice for Igor.
coach: ["'] +Ring|Igor +["']|\w {2,}\w => Look for a space too many.
coach: Igor\s*[.!] => In the task, nothing stands behind Igor.
miss: Compare your words with the task, letter by letter.
hint: Only the words between the quote marks change.
```

A quote mark that opens a text needs a partner that closes it. Forget it, and JavaScript cannot tell where the text ends.

```widget spot id=no-partner
title: Find the missing quote mark
prompt: JavaScript cannot read this program. Which line has the mistake?
code:
  console.log('Towels in the hall')
  console.log('Quiet after ten)
  console.log('Mind the step')
answer: 2
why: The text has a quote mark at its start and none at its end.
fixed: console.log('Quiet after ten')
```

You can now print a line of text, and leave a note beside it. Next to this book there are exercises, sorted into tiers from first steps to hard. The fourth question of the Introductory tier wants one line like these: <<qid:js_intro_04>>.

```checkpoint
predict: What does this print?
  code:
    console.log('Low ceiling')
    // console.log('Sorry')
  answer: Low ceiling
  wrong: Sorry => That line is a note. JavaScript skips it.
  why: The second line starts with two slashes, so nobody says sorry.
spot: JavaScript cannot read this program. Which line has the mistake?
  code:
    console.log("Sea view")
    console.log('Some noise")
    console.log("Free soap")
  answer: 2
  fixed: console.log('Some noise')
  why: The text opens with a single quote mark, so a double one does not close it.
fill: What stands in front of the dot?
  code: [[1]].log('Lift out of order')
  output: Lift out of order
  blank: console | the word
  wrong: Console => Small letters. JavaScript takes capitals seriously.
  wrong: screen => A good guess, but JavaScript has another name for the place.
  why: log belongs to console, and the dot joins the two.
```

## What a variable is {#beg.variables}

Guests forget umbrellas. Mabel keeps them in a box behind the desk, with a label on it. So nobody has to remember what is in there, or where it went.

A [[variable]] is a labelled box that holds one value. The first line makes one, and the second line looks inside:

```js body id=first-box
const rooms = 12
console.log(rooms)
```

```output
12
```

Read the first line out loud: "Make a box. Label it rooms. Put 12 in it, and leave it at that."

```widget anatomy id=rooms-line
code: const rooms = 12
piece: const | the word that makes the box | Short for constant. The box keeps this value.
piece: rooms | the name | The label on the box. You choose it.
piece: = | the equals sign | Puts the value on the right into the box on the left.
piece: 12 | the value | What goes in.
```

[[const]] makes a box that takes one value and no other after it. That suits this hotel, which will have twelve rooms for a long time. The next section has a word for boxes that change.

The [[name]] is yours to choose. Use letters, digits and `_`, and do not start with a digit. No spaces: write `sea_view`, not `sea view`. Capitals count, so `rooms` and `Rooms` are two different boxes. A few words are taken. `const` is one of them. They are the [[keyword|keywords]] of the language, and they cannot be names.

The value here is a [[number]]. Write it in digits, without quote marks.

The `=` can fool you at first. In school it says that two sides are equal. Here it is an action: take what is on the right and put it in the box on the left. Doing this for the first time is called [[initialisation]]. A `const` box gets its value on the line that makes it.

You can have as many boxes as you like:

```js body id=two-boxes-code
const rooms = 12
const lifts = 1
console.log(rooms)
```

```output
12
```

```widget scene id=two-boxes follows=two-boxes-code
title: Two boxes behind the desk
step: The first line makes a box called rooms and puts 12 in it.
  line: 1
  box rooms number 12 new
step: The second line makes another box. The first one has not changed.
  line: 2
  box rooms number 12
  box lifts number 1 new
step: The last line looks inside rooms. Looking does not empty the box.
  line: 3
  box rooms number 12 read
  box lifts number 1
  screen 12
```

### With quotes or without

To [[variable-use|use a variable]], write its name without quote marks. That means: look in the box. With quote marks it is a piece of text, and JavaScript does not look anywhere.

```widget predict id=label-or-value
prompt: What does the second line print?
code:
  const rooms = 12
  console.log('rooms')
option: 12
  why: That is what the box holds. The quote marks stop JavaScript from looking in it.
option: rooms (x)
  why: Yes. With quote marks you get these exact letters.
option: Nothing, it is an error
  why: It is good JavaScript. It prints a word that happens to match a name.
```

### Your turn

Each run starts with an empty shelf. A box from another cell, or from your last run, is not there. So make the box here, and use it here.

```widget cell id=umbrellas
title: Five umbrellas
task: Make a box named umbrellas that holds 5, and print what is in it.
code:
  const rooms = 12
  console.log(rooms)
expect: 5
key:
  const umbrellas = 5
  console.log(umbrellas)
accept: let umbrellas = 5; console.log(umbrellas)
accept: const rooms = 12; const umbrellas = 5; console.log(umbrellas)
reject: const umbrellas = 5; console.log('umbrellas')
reject: const umbrellas = 5; console.log(rooms)
reject: const umbrellas = 5
reject: umbrellas = 5
reject: const umbrellas = 12; console.log(umbrellas)
reject: const umbrellas = 5; const rooms = 12; console.log(rooms)
coach: Umbrellas|UMBRELLAS => Capitals count. The name is umbrellas.
coach: log\(\s*["'] => With quote marks you get the word itself. Take them away.
coach: log\(\s*rooms\s*\) => That prints the box called rooms.
coach: 5\s*=\s*umbrellas => The name goes on the left, and the value on the right.
coach: log\(\s*umbrellas[\s\S]*umbrellas\s*= => Make the box first, and print it on the line below.
coach: umbrellas\s*=\s*12 => There are 5 umbrellas. The 12 belonged to the rooms.
coach: umbrellas\s*=\s*["']?five => Write the number as a digit: 5.
coach: umbrellas\s*=\s*["'] => The number needs no quote marks.
coach: \bprint\s*\( => In JavaScript, printing is console.log( )
coach: umbrellas\s*=\s*5(?![\s\S]*console) => The box is there. Now print what is in it.
miss: Two lines. The first makes the box, and the second prints it.
hint: Take the two lines that are there. Change the name in both, and the number.
```

Did it work without `const` as well? This page lets that pass. In some other places the program stops with an error. So do write the word.

### Words you will meet in tasks

Tasks use a few [[task-words|task words]]. "Define" means make a new box. "Set" means put a value in it. "Print" means show it with `console.log`. "Is provided" means that the box is there already, so do not make it again.

You can now make a variable, name each part of the line, and print what is inside. The first question of the Introductory tier asks for a box with a text in it: <<qid:js_intro_01>>.

```checkpoint
choose: What does `const stairs = 40` do?
  ( ) It asks whether stairs is 40 | Asking has a sign of its own. You will meet it soon.
  ( ) It prints 40 | Nothing appears. Printing is a job for console.log.
  (x) It makes a box called stairs with 40 in it | Yes. And there the 40 stays.
spot: JavaScript cannot read this program. Which line has the mistake?
  code:
    const lamps = 30
    const deck chairs = 9
    const Lamps = 2
  answer: 2
  fixed: const deck_chairs = 9
  why: A name has no space in it.
  why 3: That one is fine. lamps and Lamps are two boxes.
predict: What does this print?
  code:
    const keys = 24
    console.log('keys')
  answer: keys
  wrong: 24 => That is in the box. Look at the quote marks.
  why: In quote marks, keys is a word and not the name of a box.
```

## Changing what is in the box {#beg.changing}

There are eight clean towels in the cupboard. Room 4 takes three. The label on the cupboard stays, and the number changes.

```js body id=three-towels
let towels = 8
towels = towels - 3
console.log(towels)
```

```output
5
```

The first line starts with [[let]] and not with `const`. That is the word for a box whose value may change later. You write it once, when you make the box.

The second line has no `let`, because the box is there already. Putting a new value in it is called [[assignment]].

In a school book, `towels = towels - 3` would be nonsense. Nothing equals itself minus three. But here `=` is an action, and it has an order. First JavaScript works out the right side. Then it puts the result in the box on the left. A box holds one value, so the old one is gone. JavaScript keeps no diary of what was there.

So it also matters where you look. Print `towels` above the second line, and you see 8. Print it below, and you see 5.

```widget scene id=replace follows=three-towels
title: Room 4 wants towels
step: The box is made, with 8 in it.
  line: 1
  box towels number 8 new
step: The right side goes first. JavaScript finds 8 in the box, and works out 8 - 3.
  line: 2
  box towels number 8 read
  expr towels = {towels - 3}
step: Now the 5 goes in. The 8 is gone.
  line: 2
  box towels number 5 write
  expr {towels =} towels - 3
step: From here on, whoever looks finds 5.
  line: 3
  box towels number 5 read
  screen 5
```

### Shorter ways to say it

Putting more into a box is so common that it has a short form. `towels += 10` means the same as `towels = towels + 10`. Read it as "ten more towels". Its partner `-=` takes away. This is [[compound-assignment|compound assignment]]. And when it is only one more, there is something shorter still: `towels++`.

```widget predict id=laundry-day
title: Laundry day
prompt: What does this print?
code:
  let towels = 8
  towels = towels - 3
  towels += 10
  console.log(towels)
option: 10
  why: += adds to what is there.
option: 18
  why: Three had gone before the ten came in.
option: 15 (x)
  why: Yes. 8, then 5, then 15.
```

### A box that refuses

What if you try this with a `const` box?

```js body id=one-more-room error="TypeError"
const rooms = 12
console.log('Open')
rooms = 13
```

```output
Open
```

The first two lines run as usual. At line 3 the program stops, because this box takes no second value. That is a favour. Reach for `const` first, and for `let` when you know that the value has to change. Then nobody adds a room by accident, not even you. And whoever reads your program knows at once which values move and which stay put.

```widget spot id=made-twice
title: One box too many
prompt: JavaScript cannot read this program. Which line has the mistake?
code:
  let guests = 4
  let guests = 6
  console.log(guests)
answer: 2
why: The second let asks for another box with the same label.
fixed: guests = 6
```

```widget cell id=two-more-guests
title: Two more at the door
task: Two more guests arrive. Put one line in between that adds 2 to guests. The screen should show 6.
code:
  let guests = 4
  console.log(guests)
expect: 6
key:
  let guests = 4
  guests += 2
  console.log(guests)
accept: let guests = 4; guests = guests + 2; console.log(guests)
accept: let guests = 4; guests++; guests++; console.log(guests)
reject: let guests = 4; guests = 2; console.log(guests)
reject: let guests = 4; guests + 2; console.log(guests)
reject: let guests = 4; guests =+ 2; console.log(guests)
reject: let guests = 4; console.log(guests); guests += 2
reject: const guests = 4; guests += 2; console.log(guests)
coach: const\s+guests => A const box refuses. Leave it as let.
coach: let\s+guests[\s\S]*let\s+guests => The box is there already. Leave let out.
coach: log\(\s*["'] => In quote marks, guests is only a word.
coach: ["']2 => The 2 takes no quote marks.
coach: guests\s*=\s*\+ => The plus goes first: +=
coach: log\(\s*guests\s*\)[\s;]*guests\s*(\+|=) => That line stands too late.
coach: guests\s*=\s*2\s*($|\n|;) => That throws the 4 out.
coach: guests\s*-|-- => They arrive, so add them.
coach: (^|\n|;)\s*(guests\s*\+\s*2|2\s*\+\s*guests)\s*($|\n|;) => That works out 6, and stores it nowhere.
miss: Your line stands between the other two, and adds 2 to guests.
hint: The short form is +=
```

You can now give a box a new value, also one worked out from the old value. And you know which boxes say no.

```checkpoint
predict: What does this print?
  code:
    let soap = 20
    soap -= 6
    soap++
    soap = soap + 3
    console.log(soap)
  answer: 18
  miss: Write the number beside each line.
  why: 20, then 14, then 15, then 18.
choose: What does `=` do in `beds = 3`?
  (x) It puts 3 into the box beds | Yes. From right to left.
  ( ) It asks whether beds is 3 | It never asks.
  ( ) It says that beds and 3 are equal | That is the school book. Here = does something.
choose: Line 5 of a program tries to change a const box. When does it stop?
  ( ) Before line 1 | The program gets further than that.
  (x) At line 5, after lines 1 to 4 have run | Yes. What they printed stays on the screen.
  ( ) Never, the new value is ignored | JavaScript does say something.
```

## Kinds of value {#beg.types}

Mrs Pettigrew has lived in room 7 for nineteen years. There is a brass 7 on her door. Is that a number? You can add one to a number of years. Nobody has ever added one to a door.

JavaScript makes the same difference. Every value has a [[type]], and the type decides what you can do with it. You need three of them now.

- A number: `19`. It may have a [[decimal|decimal point]], as in `3.5`, and it is still the same type. Write a point, never a comma.
- A text, in quote marks: `'7'`. JavaScript calls this type `string`.
- A yes or a no: [[boolean|true or false]]. Write `true` and `false` in small letters, without quote marks. This type is called `boolean`, after George Boole, who wrote down the rules of yes and no.

A value that you type straight into the code, such as `19`, `'7'` or `true`, is called a [[literal]].

### Ask it

If you are not sure what you have, [[typeof]] tells you. It answers with the name of the type.

```js body id=brass-seven
let door = 7
door = '7'
door = true
console.log(typeof door)
```

```output
boolean
```

```widget scene id=kinds follows=brass-seven
title: One box, three kinds
step: A 7 without quote marks. The box holds a number.
  line: 1
  box door number 7 new
step: Now a text goes in. It looks like the 7 before it, but the type is another one.
  line: 2
  box door string '7' write
step: The same box takes a yes. The type belongs to the value, not to the box.
  line: 3
  box door boolean true write
step: typeof looks at what is in there now.
  line: 4
  box door boolean true read
  screen boolean
```

`typeof` has its blind spots. Later you will meet rows of values, and a value for "nothing here" called `null`. It calls both of them `object`, and leaves it at that.

### The plus has two jobs

Between two numbers, `+` adds. With [[text-vs-number|a text]] on either side, it joins the two sides into a longer text.

```widget predict id=five-and-one
title: One more, please
prompt: What does this print?
code: console.log('5' + 1)
option: 6
  why: That would be 5 + 1. Look at the quote marks.
option: 51 (x)
  why: Yes. One side is a text, so + hangs the 1 behind it.
option: Nothing, it is an error
  why: No error, and no warning either.
```

If you expect 6 and get 51, look for quote marks around a number. They are easily missed, because on the screen `5` and `'5'` look the same.

```widget cell id=ask-the-type
title: The same digits twice
task: Print the type of '12'. On the line below, print the type of 12.
code: console.log(typeof true)
expect:
  string
  number
key:
  console.log(typeof '12')
  console.log(typeof 12)
accept: console.log(typeof "12"); console.log(typeof 12)
accept: console.log(typeof('12')); console.log(typeof(12))
reject: console.log(typeof 12); console.log(typeof '12')
reject: console.log('typeof 12')
reject: console.log(typeof '12')
reject: console.log('12'); console.log(12)
reject: console.log(typeof true); console.log(typeof '12'); console.log(typeof 12)
coach: ^(?![\s\S]*\blog) => Nobody prints it yet.
coach: typeof\s+true => The line with true is still there.
coach: ["']typeof => typeof goes in front of the quote marks.
coach: ^(?![\s\S]*\btypeof\b) => Put typeof in front, in small letters.
coach: typeof[\s(]+12[\s\S]*typeof[\s(]+["']12 => The text comes first, and the number below it.
coach: ^(?![\s\S]*log[\s\S]*log) => Use two lines, one for each type.
miss: Ask twice with typeof: about '12', then about 12.
hint: Change true into '12'. Then write the line once more, without the quote marks.
```

You can now tell a number, a text and a yes or no apart. The second and the third question of the Introductory tier want one each: <<qid:js_intro_02>> and <<qid:js_intro_03>>.

```checkpoint
choose: What is the type of `'false'`?
  ( ) boolean | It would, without the quote marks.
  ( ) It has none | Every value has one.
  (x) string | Yes. Five letters in quote marks are a text.
predict: What does this print?
  code: console.log('2' + '2')
  answer: 22
  wrong: 4 => Those are two texts, and + joins texts.
  why: Text and text make one longer text.
choose: `3` and `3.5` have how many types between them?
  (x) One, both are a number | Yes. The point changes the value, not the type.
  ( ) Two, a whole one and one with a point | Some languages do it that way. Here they share one.
  ( ) None, only texts have a type | Ask typeof 3.5, and see.
```

## Doing sums {#beg.math}

Three deck chairs at 2 coins each, and a parasol for 5. What does a day on the beach cost? Let the machine do it.

```js body id=beach
const bill = 3 * 2 + 5
console.log(bill)
```

```output
11
```

The part `3 * 2 + 5` is an [[expression]]. That is a piece of code that JavaScript works out until one value is left. It can stand wherever a value can: behind an `=`, or between the brackets of `console.log`.

The signs are the [[arithmetic-operator|arithmetic operators]]. `+` and `-` look as they do in school. Times is a star, `*`. The slash `/` is for [[division]], and it keeps what comes after the point.

```widget predict id=seven-by-two
prompt: What does this print?
code: console.log(7 / 2)
option: 3
  why: Some languages drop the rest. JavaScript keeps it.
option: 3.5 (x)
  why: Yes. Seven halves are three and a half.
option: 4
  why: Nobody asked it to round.
```

There is one more sign, and it may be new to you. `%` gives you the [[remainder]], which is what is left over after a division in whole steps. Eleven guests sit down at tables for four. Two tables are full, and `11 % 4` is 3, the guests at the last one. It has nothing to do with per cent, whatever it looks like.

### Who goes first?

You may expect JavaScript to begin at the left. It begins with `*`, `/` and `%`, and takes `+` and `-` afterwards. This ranking is called [[precedence]]. Signs of the same rank do go from left to right. And what stands in round brackets goes before everything outside them.

```widget scene id=reduce
title: A sum shrinks
step: The star goes first, although it stands last.
  expr 4 + {2 * 3}
step: 2 * 3 has become 6. The answer will be 10.
  expr {4 + 6}
step: The same numbers with brackets. Now the plus goes first.
  expr {(4 + 2)} * 3
step: 4 + 2 has become 6. The answer will be 18.
  expr {6 * 3}
```

When in doubt, put brackets in, even where JavaScript needs none. A spare bracket is cheaper than a wrong bill.

```widget cell id=three-nights
title: The bill for room 9
task: Three nights at 45 coins each, and one bath for 6. Let JavaScript work out the bill, and print it.
code: console.log(45 + 6)
expect: 141
key: console.log(3 * 45 + 6)
accept: console.log(45 * 3 + 6)
accept: console.log((3 * 45) + 6)
accept: console.log(6 + 45 * 3)
accept: const bill = 45 + 45 + 45 + 6; console.log(bill)
reject: console.log(3 * (45 + 6))
reject: console.log(3 + 45 + 6)
reject: console.log('3 * 45 + 6')
reject: console.log(3 * 45)
reject: console.log(3 x 45 + 6)
coach: \d\s*[x×X]\s*\d|\d\s*\(|\)\s*\d => Times is a star: 3 * 45.
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: ["'][^"'\n]*[*+] => In quote marks a sum is only text.
coach: ["'] => Numbers need no quote marks.
coach: \*\s*\(\s*(45\s*\+\s*6|6\s*\+\s*45)|(45\s*\+\s*6|6\s*\+\s*45)\s*\)\s*\* => Those brackets charge for three baths.
coach: 3\s*\*\s*45\s*\)|45\s*\*\s*3\s*\) => Add the 6 for the bath to the same sum.
coach: ^[^*]*$ => Three nights are 3 times 45.
miss: First 3 times 45. Then add the bath.
hint: The star goes before the plus by itself, so you need no brackets.
```

You can now write a sum that JavaScript works out the way you meant it.

```checkpoint
predict: What does this print?
  code: console.log(30 - 5 * 2)
  answer: 20
  wrong: 50 => That is from left to right. The star goes first.
  why: 5 * 2 is 10, and 30 - 10 is 20.
choose: Where do the brackets go, to get 50 out of 30 - 5 * 2?
  ( ) 30 - (5 * 2) | That is what JavaScript does anyway: 20.
  ( ) (30 - 5 * 2) | Around everything they change nothing.
  (x) (30 - 5) * 2 | Yes. 25 times 2.
choose: What does `17 % 5` give?
  (x) 2 | Yes. Three fives are 15, and 2 are left over.
  ( ) 3 | That is how often 5 fits. The sign asks for the rest.
  ( ) 3.4 | That is 17 / 5.
```

## Asking a question {#beg.decisions}

Some rooms are up a lot of stairs. The rule of the house: with more than ten steps, Igor carries your suitcase. Otherwise you do. Until now your programs did every line, every time. This one chooses:

```js body id=suitcase
const steps = 14
if (steps > 10) {
  console.log('Igor carries it')
} else {
  console.log('You carry it')
}
```

```output
Igor carries it
```

Read it aloud: "If steps is above 10, print Igor carries it, else print You carry it."

The part in the round brackets is the [[condition]]. It is a question with two answers, true or false. Behind it stand two pairs of curly brackets, `{` and `}`. When the answer is true, the lines of the first pair run. When it is false, those behind [[else-branch|else]] do. Never both.

This is an [[if-statement|if statement]]. You may leave out `else` and its brackets. Then a false answer means: do nothing, go on below. The lines inside stand two spaces to the right. JavaScript does not mind, but people see at once what belongs together.

```widget scene id=fork follows=suitcase
title: Two roads, and one is taken
step: There are 14 steps. Below, a question waits.
  line: 1
  fork "steps > 10?" open
step: JavaScript looks in the box: is 14 above 10?
  line: 2
  fork "14 > 10?" open
step: The answer is true.
  line: 2
  fork "14 > 10?" yes
step: The line in the first pair runs. The one behind else is skipped.
  line: 3
  fork "14 > 10?" yes
  screen Igor carries it
```

### Signs for asking

A [[comparison]] puts a sign between two values and gives you true or false.

- `<` and `>` ask: is it below, is it above?
- `<=` and `>=` ask: at most, at least?
- `===` asks: are they the same? `!==` asks: are they different?

Watch the [[boundary]], the value right on the edge. Nine steps, no Igor. Eleven steps, Igor. And ten?

```widget predict id=ten-steps
title: On the edge
prompt: What does this print?
code:
  const steps = 10
  if (steps > 10) {
    console.log('Igor')
  } else {
    console.log('you')
  }
option: Igor
  why: Is 10 above 10? The sign for "at least" is another one.
option: you (x)
  why: Yes. 10 is not above 10. With >= it would be Igor.
option: Igor ⏎ you
  why: Only one of the two roads is taken.
```

### One, two or three equals signs

One `=` stores a value. To ask whether two values are the [[equality|same]], write three: `===`. A 3 and a `'3'` are not the same, because one is a number and the other is a text.

There is also `==`, [[loose-equality|the one with two]]. Before it compares, it may turn one kind of value into another, by rules that hardly anybody knows by heart. For it, `'3' == 3` is true. This book uses `===`, and so does most new code.

```widget spot id=always-full
title: Always full
prompt: This prints Full, however few guests there are. Which line is to blame?
code:
  let guests = 5
  if (guests = 12) {
    console.log('Full')
  } else {
    console.log('Rooms free')
  }
answer: 2
why: One = puts 12 in the box. To JavaScript, 12 then counts as a yes.
why 3: This line waits for a yes. Which line gives it?
because: wrong result
output: Rooms free
fixed: if (guests === 12) {
```

A box that holds `true` or `false` is an answer already. Then its name is the whole question: `if (sunny)`.

```widget cell id=lift-today
title: Does the lift work today?
task: Print 'going up' when lift_works is true, and 'take the stairs' when it is not.
code:
  const lift_works = false
  console.log('going up')
expect: take the stairs
key:
  const lift_works = false
  if (lift_works) {
    console.log('going up')
  } else {
    console.log('take the stairs')
  }
accept: const lift_works = false; if (lift_works === true) { console.log('going up') } else { console.log('take the stairs') }
accept: const lift_works = false; if (lift_works === false) { console.log('take the stairs') } else { console.log('going up') }
accept: const lift_works = false; if (lift_works) console.log('going up'); else console.log('take the stairs')
reject: const lift_works = false; if (lift_works === false) { console.log('going up') } else { console.log('take the stairs') }
reject: const lift_works = false; if (lift_works) { console.log('going up') }
reject: const lift_works = false; if (lift_works) { console.log('going up') } console.log('Take the stairs')
reject: const lift_works = false; if (lift_works === 'false') { console.log('take the stairs') } else { console.log('going up') }
reject: const lift_works = false; if lift_works { console.log('going up') } else { console.log('take the stairs') }
coach: (^|[;\n])\s*((const|let|var)\s+)?lift_works\s*=\s*true\b => With true, going up is right. This task wants the answer for false.
coach: ^(?![\s\S]*\b[Ii]f\b) => Ask first: if, and lift_works in round brackets.
coach: \bIf\b|\bElse\b => if and else take small letters.
coach: if\s+[^(\s] => The question stands in round brackets.
coach: if\s*\(\s*lift_works\s*=[^=] => One = stores. The name alone is question enough.
coach: ["'](true|false|lift_works)["'] => In quote marks, that is only a text.
coach: log\(\s*(going|take)\b => The words are a text, so they need quote marks.
coach: Take|Going => Small letters, as in the task.
coach: ^(?![\s\S]*\belse\b) => There is no else yet. What happens when the answer is false?
coach: \(\s*(lift_works\s*===?\s*false|!\s*lift_works)\s*\)\s*\{?\s*console\.log\(\s*["']going|\(\s*lift_works(\s*===?\s*true)?\s*\)\s*\{?\s*console\.log\(\s*["']take => The two signs hang the wrong way round.
miss: Fill this in: if (question) { line } else { other line }
hint: Take the suitcase at the top of this section. Only the question and the words change.
```

Now change `false` to `true`, and run it once more. The page still waits for the stairs. So if your question is right, it says Not yet. Never mind. If the screen shows going up, your question works both ways.

You can now let a program choose between two roads.

```checkpoint
predict: What does this print?
  code:
    const age = 12
    if (age >= 12) {
      console.log('full price')
    } else {
      console.log('half price')
    }
  answer: full price
  wrong: half price => Read the sign again. It says at least.
  why: 12 is at least 12, so the edge belongs to the first road.
spot: This prints Sea view for every floor. Which line is to blame?
  code:
    let floor = 2
    if (floor = 3) {
      console.log('Sea view')
    } else {
      console.log('Car park')
    }
  answer: 2
  why: One = stores 3 in floor. To ask, write three.
  because: wrong result
  output: Car park
  fixed: if (floor === 3) {
choose: What does `'3' === 3` give?
  (x) false, a text is not a number | Yes. The type counts too.
  ( ) true, both are a 3 | One of them wears quote marks.
  ( ) An error | It is a fair question, and it gets an answer.
```

## When JavaScript says no {#beg.errors}

Mrs Pettigrew complains with precision. "Room 7. Left tap. Drips." You may not enjoy it, but you know which way to walk. A good [[error-message|error message]] is like that. It is no verdict on you. It says what went wrong, and often where.

You will see many of them. So does everybody who writes programs, on every working day. This one stops at its last line:

```js body id=misspelt error="ReferenceError"
const stairs = 40
console.log('Mind your head')
console.log(stiars)
```

```output
Mind your head
```

Two letters have changed places in the last line. Here is the full message, as one browser words it. Yours may choose other words, but the kind in front is the same.

```widget anatomy id=read-the-message
title: Reading a message, piece by piece
code: ReferenceError: stiars is not defined
because: fragment
piece: ReferenceError: | the kind | A name leads nowhere.
piece: stiars | who it is about | The word as you typed it. Compare it with the label on your box.
piece: is not defined | what is wrong | Nobody has made a box with this name.
```

You will mostly meet three kinds.

- [[syntax-error|SyntaxError]]: the text is not JavaScript. A quote mark or a bracket is missing, or something stands in the wrong place.
- [[reference-error|ReferenceError]]: there is no box with that name, or its line comes further down. Often it is a typo.
- [[type-error|TypeError]]: the value is there, but it cannot do what you ask. A new value for a `const` box is one of these.

### Two moments

The first kind is different. JavaScript reads your whole text before line 1 runs. If the text makes no sense, nothing runs at all:

```js body id=nothing-runs error="SyntaxError"
console.log('Mind your head')
console.log('Low ceiling)
```

Not even the first line was printed, although nothing is wrong with it. The other two kinds wait. They show up at [[run-time|run time]], while the program is doing its work. By then, the lines above have done theirs, and nobody takes that back.

```widget scene id=two-moments
title: Before the start, and on the way
step: First program: line 2 lacks a quote mark. The engine reads all of the text first.
  tile "line 1" "fine"
  tile "line 2" "no quote mark"
step: Line 2 makes no sense, so line 1 does not run either. The screen stays empty.
  tile "line 1" "never runs"
  tile "line 2" "SyntaxError"
step: Second program: only a name is misspelt. The text can be read, so line 1 runs.
  tile "line 1" "runs" new
  tile "line 2" "waits" new
  screen Mind your head
step: At line 2 nobody knows the name, and the program stops. What is on the screen stays.
  tile "line 1" "has run"
  tile "line 2" "ReferenceError"
  screen Mind your head
```

That gives you a way to search. This page does not name the line, but the screen helps. Something was printed? Then look below the line that printed it. Nothing at all, and a SyntaxError? Then look for a quote mark or a bracket without its partner.

JavaScript reports one mistake at a time. Fix it and run again. If a new message comes, that is good news: you got further than before.

```widget predict id=how-far
title: How far does it get?
prompt: What does this print?
code:
  const tea = 'Tea at four'
  console.log(tea)
  console.log(Tea)
option: Nothing, only an error
  why: The text can be read, so the first lines run.
option: Tea at four, then an error (x)
  why: Yes. No box is called Tea with a capital, but the lines above have run by then.
option: Tea at four, twice
  why: tea and Tea are two different names.
```

Now you be the engine. One mistake each.

```widget spot id=round-one
title: Round 1
prompt: Which line has the mistake?
code:
  const beds = 24
  const pillows = 47
  console.log(beds
  console.log(pillows)
answer: 3
why: The round bracket never closes. That is a SyntaxError, so nothing is printed.
fixed: console.log(beds)
```

```widget spot id=round-two
title: Round 2
prompt: Which line has the mistake?
code:
  const taps = 24
  let drips = 1
  drips = drips + 1
  taps = taps - 1
answer: 4
why: taps is a const box, so this is a TypeError. If the number has to change, make the box with let.
why 3: drips was made with let, so it may change.
```

You can now tell a program that never starts from one that stops half-way, and find the line that did it.

```checkpoint
choose: A program has six lines. A quote mark is missing in the last one. How many lines run?
  (x) None | Yes. The text is read to the end before anything runs.
  ( ) Five | That would be true for a misspelt name.
  ( ) Six | JavaScript cannot guess where the text should end.
choose: Again six lines. This time a name is misspelt in the last one. How many run before it stops?
  ( ) None | The text can be read, so it starts.
  (x) The five above it | Yes. Then the name leads nowhere.
  ( ) Six, it skips the odd name | It does not skip. It stops.
spot: Which line has the mistake?
  code:
    const kettle = 'on'
    const cups = 6
    console.log(ketle)
    console.log(cups)
  answer: 3
  fixed: console.log(kettle)
  why: The box is called kettle, with two t's.
```

## Recap {#beg.recap}

You may now check out of chapter 1. Take this with you:

- The engine reads the whole text, then starts at the top: <<sec:javascript:beg.program|What a program is>>.
- `console.log` prints, `//` starts a note: <<sec:javascript:beg.printing|Putting words on the screen>>.
- A variable is a labelled box: <<sec:javascript:beg.variables|What a variable is>>.
- A `let` box may change, a `const` box may not: <<sec:javascript:beg.changing|Changing what is in the box>>.
- `'5' + 1` is 51: <<sec:javascript:beg.types|Kinds of value>>.
- `*` goes before `+`: <<sec:javascript:beg.math|Doing sums>>.
- `===` asks, `=` stores: <<sec:javascript:beg.decisions|Asking a question>>.
- After a SyntaxError in your text, nothing has run: <<sec:javascript:beg.errors|When JavaScript says no>>.

The Absolute Beginner tier has ten short exercises and an exam. The first one, <<qid:js_beg_01>>, takes a minute.
