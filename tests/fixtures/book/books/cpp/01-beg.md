## What a variable is {#beg.variables}

A bakery keeps its flour in a box. The box has a label, so anyone can find it. Your program needs boxes too.

A [[variable]] is a labelled box that holds one value. This makes one, then looks inside it:

```cpp body id=first-box
int loaves = 12;
std::cout << loaves;
```

```output
12
```

Read the first line out loud: "Make a box for a whole number. Label it loaves. Put 12 in it."

The first word is the [[type]]. It says what kind of value fits in the box. [[int]] is short for integer, a whole number like 0, 12 or -3.

Tap each piece to see its job.

```widget anatomy id=loaves-line
code: int loaves = 12;
piece: int | the type | Says what kind of value fits in the box: a whole number.
piece: loaves | the name | The label on the box. You choose it.
piece: = | the equals sign | Puts the value on the right into the box on the left.
piece: 12 | the value | What goes in the box first.
piece: ; | the semicolon | Ends the statement, like a full stop.
```

The [[name]] is yours to choose. Use letters, digits and `_`, and do not start with a digit. No spaces: write `burnt_loaves`, not `burnt loaves`. Capitals count, so `loaves` and `Loaves` are two different names.

A few words are taken. `int` is one of them. C++ keeps these [[keyword|keywords]] for itself, so they cannot be names.

The `=` can fool you at first. In school it says that two sides are equal. Here it is an action: take the value on the right and put it in the box on the left.

Making a box is called a [[declaration]]. Giving it its first value is called [[initialisation]]. One line can do both, and that is the habit to keep.

You can have as many boxes as you like. Step through this one.

```cpp body id=two-lines
int loaves = 12;
int rolls = 30;
std::cout << loaves;
```

```output
12
```

```widget scene id=two-boxes follows=two-lines
title: Two boxes on a shelf
step: The first line makes a box called loaves and puts 12 in it.
  line: 1
  box loaves int 12 new
step: The second line makes another box. The first one has not changed.
  line: 2
  box loaves int 12
  box rolls int 30 new
step: The last line looks inside loaves. Looking does not empty the box.
  line: 3
  box loaves int 12 read
  box rolls int 30
  screen 12
```

Now change it yourself.

```widget cell id=change-it
title: Change the 12. What will the screen show?
code:
  int loaves = {{n:int 0..999=12}};
  std::cout << loaves;
output: {{n}}
```

### Quotes change everything

You already know that text goes in quotes. A variable's name does not. With quotes, C++ prints the letters. Without quotes, it opens the box.

```widget predict id=quotes
prompt: What does the second line print?
code:
  int loaves = 12;
  std::cout << "loaves";
option: 12
  why: That is what the box holds. The quotes stop C++ from looking in the box.
option: loaves (x)
  why: Yes. Quotes mean "these exact letters".
option: Nothing, it is an error
  why: It is good C++. It prints a word that happens to match a name.
```

### An empty box is not empty

What if you leave out the value?

```cpp danger id=no-value warn="uninitialized"
int rolls;
std::cout << rolls;
```

You might hope for 0. C++ does not promise that. The box holds whatever was left there before, so the result can be any number, or worse. Always give a new variable its first value.

### Your turn

```widget cell id=make-trays
task: Make an int variable named trays that holds 6.
ctx: fn void _q()
start: int
key: int trays = 6;
accept: int trays{6};
reject: int trays = 6 => missing `;`
reject: trays = 6; => structure mismatch
coach: ^\s*trays\s*= => The box does not exist yet. Start the line with its type.
coach: \b([Tt]ray|Trays|Int|INT)\b => Letter for letter: int, trays. Capitals count.
coach: ^\s*auto\b => auto is a real C++ word, and you will meet it later. Here, write the type: int.
coach: ^\s*int\s+trays\s*=\s*6\s*$ => One mark is missing at the very end.
coach: ^\s*int\s+trays\s*;?\s*$ => You made the box. Now give it its first value, on the same line.
miss: Fill this from left to right: type name = value;
hint: Type, name, equals sign, value, semicolon. Look back at the loaves line.
```

### Words you will meet in tasks

Tasks use a few [[task-words|task words]]. "Declare" means make the box. "Named" gives the label, letter for letter. "Initialize" means put the first value in. "Given an int trays" means that box is there already, so do not make it again.

You can now make a variable, name its parts, and print what is inside. The first question of the Introductory tier asks for exactly this: <<qid:cpp_intro_01>>.

```checkpoint
choose: In `int eggs = 24;`, which piece is the label on the box?
  ( ) int | That is the type. It says what kind of value fits.
  (x) eggs | Yes. The name is the label.
  ( ) 24 | That is the value inside.
predict: What does this print?
  code:
    int eggs = 24;
    int cakes = 3;
    std::cout << cakes;
  answer: 3
  why: The line names cakes, so C++ opens the box called cakes.
spot: Which name is not allowed?
  code:
    int jam_jars = 4;
    int 2nd_tray = 8;
    int Oven = 1;
  answer: 2
  why: A name cannot start with a digit. second_tray would be fine.
```
