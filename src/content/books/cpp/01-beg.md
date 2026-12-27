## What a program is {#beg.program}

Tell a friend to put a cake in the oven. They open the door first, although you never said so. A computer would push the cake against the closed door, and then ask for the next job.

A [[program]] is a list of instructions for a computer. It starts at the top and does them one at a time. It never guesses what you meant. So the list has to say everything, door included.

You write the list as text, in a language made for the job. Ours is C++. Say it as "see plus plus". Here is one line of it, and below it what the computer put on the screen:

```cpp body id=first-line
std::cout << "The shop is open";
```

```output
The shop is open
```

You can already read the middle of that line. The signs around it look odd today. The next section takes them apart, one by one.

### From your text to the screen

The text you type is called [[source-code|source code]]. The computer cannot use it as it stands, a bit like a baker handed a recipe in a language he never learned. Somebody has to translate.

That somebody is the [[compiler]]. It is a program too. It reads your text, checks it, and builds a new program that the computer understands. After that you can [[run-program|run]] it, which means: let the computer do what the list says.

Follow one line on its way.

```widget scene id=from-code-to-screen
title: What happens to one line of code
step: You type a line and save it. So far it is only text, like a shopping list.
  tile text "what you typed" new
step: The compiler reads your text from top to bottom and checks every sign.
  tile text "what you typed" read
  tile compiler "checks and translates" new
step: Nothing is missing, so it builds the program. The screen is still empty.
  tile text "what you typed"
  tile compiler "checks and translates"
  tile program "ready to run" new
step: You run the program. Only now does something appear.
  tile text "what you typed"
  tile compiler "checks and translates"
  tile program "running"
  screen The shop is open
step: Now a text with a typo: one quote mark is gone. The compiler stops and names the line. No program is built, so there is nothing to run.
  expr std::cout << {"The shop is open;}
  tile compiler "stops here"
```

### One typo stops everything

Many people expect the good half of a program to run, up to the typo. That is not how it goes. The compiler reads the whole text before anything runs. One missing sign in the last line, and even the first line stays quiet.

It sounds strict. It is also kind. You hear about the slip at your own desk, long before a customer does.

You can now say what happens between typing a line of code and seeing its result.

```checkpoint
choose: Who turns your text into a program?
  ( ) The screen | The screen only shows what a program puts on it.
  (x) The compiler | Yes. It reads your text, checks it and builds the program.
  ( ) You do, when you run it | Running comes later. By then the program must be there already.
choose: You left out a quote mark. When does that come to light?
  ( ) When the program gets to that line | The program never gets that far. Something reads the text before it.
  (x) Before the program runs | Yes. The compiler checks the whole text first, and stops there.
  ( ) Never, the computer guesses what you meant | It would be nice. A computer does not guess.
```

## Putting words on the screen {#beg.printing}

There is a board outside the bakery. This morning it should say Fresh bread. Let us put that on a screen instead:

```cpp body id=board
std::cout << "Fresh bread\n";
```

```output
Fresh bread
```

Programmers say that the program prints the words, although no paper is involved. One complete instruction like this is called a [[statement]]. Tap its pieces.

```widget anatomy id=board-line
code: std::cout << "Fresh bread\n";
piece: std:: | the toolbox | The next name is one of the tools that come with C++.
piece: cout | the screen | This is where the words go.
piece: << | the arrows | They carry the text to the screen.
piece: "Fresh bread\n" | the text | Everything between the quotes. The \n at the end goes down to a new line.
piece: ; | the semicolon | The end of the statement, like a full stop.
```

C++ brings a toolbox of its own, the standard library, and [[std-prefix|std::]] is its label. In it lies [[cout|std::cout]], which stands for the screen. Say "see out", as if you lean out of a window.

The two arrows are the [[insertion-operator|insertion operator]]. That is a grand title for a small job. They take what is on their right and hand it to what is on their left. So they point the way the text travels.

A piece of text in quotes is called a [[string-literal|string literal]]. Think of letters on a string, like beads. The quotes show where the text starts and stops. They do not appear on the screen.

Everything between them is copied sign by sign: capitals, spaces, even your typos. Only the backslash is special, and we come to it in a moment. C++ does not proofread. If you write Frehs bread, that is what the street will read, and the compiler is perfectly happy.

Last comes the [[semicolon]]. A sentence ends in a full stop, and a statement ends in `;`.

### Going down a line

Two statements now, one below the other. Take a guess first.

```widget predict id=stuck-together
prompt: What does this print?
code:
  std::cout << "Rye";
  std::cout << "Buns";
option: Rye and Buns on two lines
  why: A fair guess, but the screen knows nothing of the lines in your code.
option: Rye Buns
  why: Nobody asked for a space, so there is none.
option: RyeBuns (x)
  why: Yes, stuck together like buns on a crowded tray.
```

The second word starts where the first one stopped. C++ adds nothing by itself.

To go down a line, ask for it with a [[newline]]. You write it as `\n`: a backslash and an n, inside the quotes. It looks like two characters, but it counts as one.

```cpp body id=with-newlines
std::cout << "Rye\n";
std::cout << "Buns\n";
```

```output
Rye
Buns
```

The slash has to lean back, like somebody who has had enough cake. With `/n` the screen shows a slash and an n, and stays on the same line.

### Your turn

```widget cell id=good-morning
title: Greet the first customer
task: Greet the first customer with these two words: Good morning. Then go down a line.
ctx: fn void _q()
start: std::cout
key: std::cout << "Good morning\n";
accept: std::cout << "Good morning" << "\n";
accept: std::cout << "Good morning" << '\n';
accept: std::cout << "Good morning" << std::endl;
accept: std::cout << "Good morning"; std::cout << "\n";
reject: std::cout << "Good morning\n" => missing `;`
reject: std::cout << "Good morning"; => structure mismatch
reject: cout << "Good morning\n"; => needs `std::`
reject: std::cout << "Good morning/n"; => structure mismatch
reject: std::cout << "good morning\n"; => structure mismatch
coach: /n => That slash leans the wrong way. A new line is \n, with a backslash.
coach: ^\s*cout\b => Say which toolbox it comes from: put std:: in front of cout.
coach: ^\s*std::cout\s*(<(?!<)|>|-|=) => The arrows are two less-than signs, side by side: <<
coach: ^\s*std:cout => Two colons: std::cout
coach: <<\s*'\s*[Gg]ood => Text takes double quotes.
coach: <<\s*[Gg]ood => Text needs quotes around it.
coach: "\s*good|Morning => Capitals count: Good morning.
coach: Good morning[.,! ] => Only the two words, with nothing behind them but the \n.
coach: Good morning"\s*(\\n\s*)?;?\s*$ => The words are there. Now go down a line: \n goes inside the quotes, at the end.
coach: ^\s*std::cout\s*<<\s*"Good morning(\\n"|"\s*(<<|;\s*std::cout\s*<<)\s*("\\n"|'\\n'|std::endl))\s*$ => One mark is missing at the very end.
miss: Go from left to right: the screen, the arrows, the text in quotes, the semicolon.
hint: Look at the first line of this section. Only the words change.
output: Good morning
says: The customers feel welcome.
```

You can now print a line of text and end it properly. Next to this book there are exercises, sorted into tiers from first steps to hard. The third question of the Introductory tier asks for such a line: <<qid:cpp_intro_03>>.

```checkpoint
predict: What does this print?
  code:
    std::cout << "Hot";
    std::cout << "cakes\n";
  answer: Hotcakes
  why: The first text has no \n, so the second one starts right behind it.
fill: Which sign sends the text to the screen?
  code:
    std::cout [[1]] "Closed on Monday\n";
  blank: << | the arrows
  wrong: >> => They point the wrong way. The text travels to the left, towards std::cout.
  wrong: < => Nearly. There are two of them, side by side.
  why: << carries what is on its right to std::cout, on its left.
spot: One of these lines is not finished. Which one?
  code:
    std::cout << "Rolls\n";
    std::cout << "Pies\n;
    std::cout << "Tarts\n";
  answer: 2
  why: The closing quote is missing, so the text never ends.
```

## Your first program, piece by piece {#beg.first-program}

So far you have seen the filling. Here is the whole pie, a complete program:

```cpp program id=whole-pie
#include <iostream>

int main() {
    // The sign on the door
    std::cout << "Come in!\n";
}
```

```output
Come in!
```

One line in there is an old friend. The others stand around it in nearly every program you will ever see. Tap them.

```widget anatomy id=pie-pieces
code:
  #include <iostream>
  
  int main() {
      // The sign on the door
      std::cout << "Come in!\n";
  }
piece: #include <iostream> | the delivery | Brings in the tools for the screen, std::cout among them.
piece: int main() | the front door | The computer starts here.
piece: { | the opening brace | What belongs to main begins here.
piece: // The sign on the door | a note | For people. The computer never does anything with it.
piece: std::cout << "Come in!\n"; | the statement | The one line that prints something.
piece: } | the closing brace | What belongs to main ends here.
```

[[include|#include]] comes first. C++ has a large cupboard of tools, and it does not put them all on your table. This line fetches the ones for input and output. That is what `iostream` is short for: a stream in, a stream out.

[[main-function|main]] is the place where the computer starts. There is one in every program. The small words and signs beside it have jobs too, and each gets its own section later.

The curly signs `{` and `}` are [[braces]]. They hold what belongs to `main`, as a tin holds a cake. If a brace opens, it must close as well.

So the order is this. The compiler fetches the tools while it builds the program. When you run it, the computer goes to `main`. That is the top it starts from, wherever `main` stands in the file. Then it does the statements between the braces, one after the other. At the closing brace the program is over.

The lines in the tin stand four spaces to the right. C++ does not care about that. People do, because they see at once what belongs together.

### Notes to yourself

Two slashes start a [[comment]]. The compiler skips the rest of that line. So a comment is for people: for the colleague who reads your code, or for you in three weeks, when you have forgotten all of it.

```widget predict id=skipped-line
title: Mind the slashes
prompt: What does this program print?
code:
  #include <iostream>
  
  int main() {
      std::cout << "Mix, ";
      // std::cout << "wait, ";
      std::cout << "bake\n";
  }
option: Mix, wait, bake
  why: Look at the start of the middle line. Its two slashes make it a note.
option: Mix, bake (x)
  why: Yes. The statements run from top to bottom, and the note is skipped.
option: bake
  why: Both statements run. Only the note is skipped.
```

### Not every line gets a semicolon

It is tempting to put `;` after everything, to be safe. Most statements need one. The `#include` line, the comment and the braces here do not. Now be the compiler:

```widget spot id=first-hunt
title: Find the missing semicolon
prompt: The compiler refuses this program. Which line has the mistake?
code:
  #include <iostream>
  int main() {
      std::cout << "Two buns\n"
      std::cout << "One tea\n";
  }
answer: 3
why: The statement has no ; at its end.
why 1: An #include line never has a semicolon.
why 2: This opens main. No semicolon is needed.
```

From here on, this book mostly shows the lines between the braces. The frame is always there, even when you do not see it.

You can now name every piece of a small program, and say where it starts.

```checkpoint
choose: Where does the computer start?
  ( ) At the first line of the file | That line is for the compiler. The work starts further down.
  (x) At main | Yes, wherever it stands in the file.
  ( ) At the first comment | A comment is for people. The computer skips it.
choose: What happens to a line that starts with two slashes?
  ( ) It is printed | Nobody prints it. This line is a note.
  ( ) It stops the program | Nothing stops. The next line runs as usual.
  (x) It is skipped | Yes. It is there for people.
spot: Which line lacks its semicolon?
  code:
    int main() {
        std::cout << "Flour, ";
        std::cout << "eggs, ";
        std::cout << "sugar\n"
    }
  answer: 4
  why: The last statement needs a ; too, even with a brace right behind it.
```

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

You might hope for 0. C++ does not promise that, or anything else. You may see any number, a different one tomorrow, or worse. Always give a new variable its first value.

### Your turn

```widget cell id=make-trays
title: Six trays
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
says: Six trays, in a box that you made yourself.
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

## Kinds of value {#beg.types}

Nobody keeps soup in a bread bag. Values are like that too: each kind wants a box of the right shape. You know one shape, `int`. Here are three more.

```cpp body id=four-boxes
int buns = 12;
double sugar_kg = 1.5;
bool oven_on = true;
char shelf = 'B';
int bags = sugar_kg;
std::cout << bags;
```

```output
1
```

A 1? There were 1.5 kilos a moment ago. Hold that thought. First the new boxes.

- A [[double]] holds a number with a decimal point. Write a point, never a comma: `1.5`.
- A [[bool]] holds a yes or a no. C++ calls them `true` and `false`. The name honours George Boole, who did sums with yes and no.
- A [[char]] holds one simple character, such as `B`, `7` or `!`. It takes single quotes: `'B'`. Text of any length keeps its double quotes.

A value that you write straight into the code, like `12`, `1.5`, `true` or `'B'`, is called a [[literal]]. You have used them since the first page.

Why not take a `double` for everything? Because the type also says what you mean. Nobody can sell two and a half trays. An `int` makes that clear to everybody who reads your code, and it counts whole things exactly.

### The box decides what fits

Now the mystery of the missing sugar. Follow the last lines.

```widget scene id=shapes follows=four-boxes
title: Four shapes, and one tight fit
step: A box for a whole number, and one with room behind the point.
  line: 2
  box buns int 12 new
  box sugar_kg double 1.5 new
step: A box for yes or no, and a box for one character.
  line: 4
  box buns int 12
  box sugar_kg double 1.5
  box oven_on bool true new
  box shelf char B new
step: bags is an int. Only the 1 goes in.
  line: 5
  box sugar_kg double 1.5 read
  box bags int 1 new
step: The screen shows 1. The sugar itself is still 1.5.
  line: 6
  box sugar_kg double 1.5
  box bags int 1 read
  screen 1
```

The box keeps its own type, whatever you put in it. An `int` box keeps the whole part and drops the rest. It does not round, and often nobody tells you. An `int` made from 0.99 holds 0, which is a sad way to sell a cake. So choose the shape of the box with care, before you fill it.

```widget predict id=pie-slices
prompt: What does this print?
code:
  int slices = 7.9;
  std::cout << slices;
option: 7.9
  why: The box is an int. It has no room for the .9.
option: 8
  why: Rounding would be polite. C++ cuts.
option: 7 (x)
  why: Yes. The whole part stays, the rest is gone.
```

Your turn. Two and a half kilos of flour need a box.

```widget cell id=weigh-flour
title: Weigh the flour
task: Make a variable named flour_kg that holds 2.5. Which of the four types fits?
ctx: fn void _q()
key: double flour_kg = 2.5;
accept: double flour_kg{2.5};
accept: double flour_kg = {2.5};
accept: double flour_kg(2.5);
reject: int flour_kg = 2.5; => structure mismatch
reject: double flour_kg = 2.5 => missing `;`
reject: flour_kg = 2.5; => structure mismatch
reject: double flour_kg = 2,5; => structure mismatch
reject: float flour_kg = 2.5; => structure mismatch
coach: ^\s*int\b => An int box would keep only the 2. Which type has room for the .5?
coach: ^\s*(float|auto)\b => C++ knows that word, but it is not one of our four.
coach: ^\s*(bool|char)\b => That box has no room for 2.5.
coach: ^\s*flour_kg\b => The box does not exist yet. Start the line with its type.
coach: 2\s*,\s*5 => C++ wants a point in a number, not a comma.
coach: ^\s*double\s+flour_kg\s*=\s*2\.5\s*$ => One mark is missing at the very end.
miss: Fill this from left to right: type name = value;
hint: The type for a number with a point is double.
says: Two and a half kilos, and not a gram lost.
```

You can now choose between `int`, `double`, `bool` and `char`. The Introductory tier starts with such boxes: <<qid:cpp_intro_01>> and <<qid:cpp_intro_02>>.

```checkpoint
choose: A bag weighs 1.2 kilos. Which type holds that?
  ( ) int | It would drop the .2. The baker would mind.
  (x) double | Yes. It has room for what comes after the point.
  ( ) bool | That one only knows true and false.
choose: Which type answers "Is the oven on?"
  ( ) char | There is a better fit.
  ( ) double | An oven is not 0.7 on.
  (x) bool | Yes. true for on, false for off.
choose: What does `int coins = 9.99;` put in the box?
  ( ) 9.99 | An int has no room behind the point.
  ( ) 10 | That is rounding. C++ cuts.
  (x) 9 | Yes. The whole part stays.
```

## Changing what is in the box {#beg.changing}

The baker has a chalkboard. It says 12 loaves. He sells four, wipes the board, and writes 8. A variable works the same way.

```cpp body id=sell-four
int loaves = 12;
loaves = loaves - 4;
std::cout << loaves;
```

```output
8
```

The second line does not start with a type, because the box is there already. Putting a new value in a box that exists is called [[assignment]].

In a school book, `loaves = loaves - 4` would be nonsense. No number equals itself minus four. But here `=` is an action, and it has an order. First C++ works out the right side. Then it stores the result on the left. There is room for one value only, so the old one is lost.

```widget scene id=replace follows=sell-four
title: Wipe the board, write the new number
step: The box is made, with 12 in it.
  line: 1
  box loaves int 12 new
step: The right side goes first. C++ finds 12 in the box, and works out 12 - 4.
  line: 2
  box loaves int 12 read
  expr loaves = {loaves - 4};
step: Now the 8 goes in. The 12 is gone for good.
  line: 2
  box loaves int 8 write
  expr {loaves =} loaves - 4;
step: From here on, whoever looks finds 8.
  line: 3
  box loaves int 8 read
  screen 8
```

### Shorter ways to say it

Changing a box by some amount is so common that it has a short form. `loaves += 2;` means the same as `loaves = loaves + 2;`. This is [[compound-assignment|compound assignment]], and `-=` takes away in the same manner.

Adding one is even more common. `++loaves;` does that, and it is called an [[increment]]. Its partner `--loaves;` takes one away, which is handy when somebody was hungry. The language itself carries the joke in its name. It grew out of an older language called C, and C++ is C plus one.

```widget predict id=three-changes
title: The tip jar
prompt: Follow the box line by line. What does this print?
code:
  int tips = 1;
  tips = tips + 3;
  tips += 2;
  ++tips;
  std::cout << tips;
option: 1
  why: That was the first value. Three lines have changed it.
option: 6
  why: Nearly. One more line follows.
option: 7 (x)
  why: Yes. 1, then 4, then 6, then 7.
```

### The box is there already

A common slip is to write the type again:

```cpp body id=made-twice error="redeclaration of 'int loaves'"
int loaves = 12;
int loaves = 8;
```

Redeclaration means: made a second time. `int loaves` says "make a box called loaves", so the second line asks for another box with the same label. The type goes on the first line only, where the box is made. After that, the name is enough.

```widget cell id=more-eggs
title: Five eggs arrive
given: int eggs = 12;
task: Five more eggs arrive. Add them to eggs.
ctx: fn void _q(int eggs)
start: eggs
key: eggs += 5;
reject: eggs = 5; => structure mismatch
reject: eggs =+ 5; => structure mismatch
reject: int eggs += 5; => structure mismatch
reject: eggs += 5 => missing `;`
coach: ^\s*int\b => The box is there already. Leave out the type.
coach: =\s*\+ => The plus goes first: +=. The other way round means "store plus five".
coach: \+\s+= => No space inside +=
coach: ^\s*(eggs\s*\+\s*5|5\s*\+\s*eggs)\s*;?\s*$ => That works out 17, and stores it nowhere.
coach: eggs\s*=\s*(?!.*\beggs\b)\d+(\s*\+\s*\d+)?\s*;?\s*$ => That throws the 12 away. We want to add to it.
coach: ^\s*eggs\s*(\+=\s*5|=\s*(eggs\s*\+\s*5|5\s*\+\s*eggs))\s*$ => One mark is missing at the very end.
miss: Fill this from left to right: name += amount;
hint: The short form is +=.
says: 17 eggs. The omelettes are safe.
```

You can now give a box a new value, also one worked out from the old value. You will meet these short forms again in <<qid:cpp_intro_08>> and <<qid:cpp_ama_06>>.

```checkpoint
predict: What does this print?
  code:
    int cakes = 10;
    cakes -= 3;
    ++cakes;
    cakes = cakes + 4;
    std::cout << cakes;
  answer: 12
  why: 10, then 7, then 8, then 12.
choose: What does `=` do in `rolls = 6;`?
  ( ) It asks whether rolls is 6 | Asking has a sign of its own. You will meet it soon.
  (x) It stores 6 in rolls | Yes. The right side goes into the box on the left.
  ( ) It makes a new box called rolls | Only a line with a type makes a box.
spot: Which line does the compiler refuse?
  code:
    int pies = 4;
    pies = pies - 1;
    int pies = 9;
    std::cout << pies;
  answer: 3
  why: It tries to make a second box called pies. Without the int it would be fine.
```

## Doing sums {#beg.math}

Two loaves at 4 coins each, and 1 coin for the bag. What does the customer pay? C++ can do the till.

```cpp body id=till
int loaf = 4;
int bill = 2 * loaf + 1;
std::cout << bill;
```

```output
9
```

The part `2 * loaf + 1` is an [[expression]]. That is any piece of code that C++ works out until a single value is left. It can stand where a value can: behind the `=` of a new box, or behind `<<`, where some need parentheses around them. C++ does the sum on the spot, and only the result travels on.

The signs are the [[arithmetic-operator|arithmetic operators]]. `+` and `-` look as they do in school. Times is a star, `*`, because a keyboard has no times sign, and an x could be the name of a box. `/` divides. With whole numbers it holds a surprise, and that surprise has its own section: <<sec:cpp:intro.division>>.

The till is yours. Change the numbers, and watch what the customer pays.

```widget cell id=own-till
title: Run the till
code:
  int loaves = {{loaves:int 0..50=2}};
  int bag = {{bag:int 0..9=1}};
  std::cout << 4 * loaves + bag;
output: {{4 * loaves + bag}}
```

### Who goes first?

C++ does not read a sum from left to right like a sentence. `*` and `/` go before `+` and `-`, as in school. This ranking is called [[precedence]]. Signs of the same rank do go from left to right, so `10 - 4 - 3` starts with `10 - 4`.

You can overrule the ranking with [[parentheses]], the round brackets. What is inside them goes first. They come in pairs, like braces and good shoes.

```widget scene id=reduce
title: A sum shrinks
step: The star goes first, although it stands last.
  expr 2 + {3 * 4}
step: 3 * 4 has become 12. The answer will be 14.
  expr {2 + 12}
step: The same numbers with parentheses. Now the plus goes first.
  expr {(2 + 3)} * 4
step: 2 + 3 has become 5. The answer will be 20.
  expr {5 * 4}
```

```widget predict id=before-minus
prompt: What does this print?
code:
  std::cout << 10 - 2 * 3;
option: 24
  why: That is the sum from left to right.
option: 4 (x)
  why: Yes. 2 * 3 is 6, and 10 - 6 is 4.
option: 10 - 2 * 3
  why: No quotes, so C++ works it out.
```

When a sum makes you stop and think, put parentheses in, even if C++ does not need them. They cost nothing and nobody will laugh. The next reader will be grateful, and that reader is often you.

```widget cell id=buns-and-cake
title: Three buns and one cake
given:
  int bun = 2;
  int cake = 9;
task: Make an int variable named cost. Let C++ work out the price of 3 buns and 1 cake.
ctx: fn void _q(int bun, int cake)
start: int cost =
key: int cost = 3 * bun + cake;
accept: int cost = bun * 3 + cake;
accept: int cost = cake + 3 * bun;
accept: int cost = cake + bun * 3;
accept: int cost = (3 * bun) + cake;
accept: int cost = (bun * 3) + cake;
accept: int cost = cake + (3 * bun);
accept: int cost = cake + (bun * 3);
accept: int cost = 3 * bun + 1 * cake;
accept: int cost = bun + bun + bun + cake;
accept: int cost = 2 * bun + (bun + cake);
accept: int cost{3 * bun + cake};
reject: int cost = 15; => structure mismatch
reject: int cost = 3 * (bun + cake); => structure mismatch
reject: int cost = 3 x bun + cake; => structure mismatch
reject: cost = 3 * bun + cake; => structure mismatch
reject: int cost = 3 * bun + cake => missing `;`
coach: 3\s*\*\s*\(\s*(bun\s*\+\s*cake|cake\s*\+\s*bun)\s*\)|\(\s*(bun\s*\+\s*cake|cake\s*\+\s*bun)\s*\)\s*\*\s*3 => These parentheses buy three cakes as well.
coach: ^\s*cost\b => Start the line with the type of the new box.
coach: =\s*(15|3\s*\*\s*2\s*\+\s*9)\s*; => Right for today, but not when a bun gets dearer.
coach: \d\s*x?\s*bun|bun\s*x\s*\d => Times is a star in C++: *
coach: ^\s*int\s+cost\s*=\s*((3\s*\*\s*bun|bun\s*\*\s*3)\s*\+\s*cake|cake\s*\+\s*(3\s*\*\s*bun|bun\s*\*\s*3))\s*$ => Only the ; is missing.
coach: \b(cake|bun|\d+)\)*\s*$ => The ; is missing. Check the sum too.
miss: Write int cost = and then the sum: 3 times bun, plus cake.
hint: Use the names of the boxes, not their numbers.
says: The box now holds 15.
```

You can now write a sum that C++ works out the way you meant. You will need one in <<qid:cpp_intro_05>>.

```checkpoint
choose: What does `std::cout << 20 - 4 * 2;` print?
  ( ) 32 | That is from left to right. The star goes first.
  (x) 12 | Yes. 4 * 2 is 8, and 20 - 8 is 12.
choose: Where do the parentheses go, to get 24 out of 2 + 4 * 4?
  (x) (2 + 4) * 4 | Yes. 6 times 4 is 24.
  ( ) 2 + (4 * 4) | That is what C++ does anyway: 18.
  ( ) (2 + 4 * 4) | Around everything they change nothing.
choose: Which sign does C++ work out first in `6 + 2 * 5`?
  ( ) The + because it stands first | The rank decides here, not the place.
  (x) The * because of its rank | Yes. Times goes before plus, wherever it stands.
```

## Asking a question {#beg.decisions}

The baker looks at the oven. Is it hot enough? Then the bread goes in. If not, he waits. Until now your programs did every line, every time. This one chooses:

```cpp body id=hot-enough
int degrees = 180;
if (degrees > 200) {
    std::cout << "Bake";
} else {
    std::cout << "Wait";
}
```

```output
Wait
```

Read it aloud: "If degrees is above 200, print Bake, else print Wait." The part in the parentheses is the [[condition]]. It is a question with two answers, true or false.

The whole shape is called [[if-else|if and else]]. When the answer is true, the first pair of braces runs. When it is false, the second one does. Never both. After that, the two roads meet again, and the program goes on below the last brace.

Notice what is missing: there is no `;` after the question. The line is not finished there. It still has to say what should happen. A `;` in that place would end it early, and the braces below would no longer belong to it.

```widget scene id=fork follows=hot-enough
title: Two roads, and only one is taken
step: The oven is at 180.
  line: 1
  box degrees int 180 new
step: C++ comes to the question. The road splits.
  line: 2
  box degrees int 180 read
  fork "degrees > 200?" open
step: 180 is not above 200. The first road stays dark.
  line: 4
  box degrees int 180
  fork "degrees > 200?" no
step: Only the line after else runs.
  line: 5
  box degrees int 180
  fork "degrees > 200?" no
  screen Wait
```

You can leave out `else` and its braces. Then a false answer means: do nothing, go on.

### Six ways to compare

A [[comparison]] puts a sign between two values and gives you true or false.

- `<` and `>` ask: is it below, is it above?
- `<=` and `>=` ask: at most, at least?
- `==` asks: are they the same?
- `!=` asks: are they different?

Watch the edge. Is 200 above 200? No. Is it at least 200? Yes. Many wrong programs are wrong by exactly that one step. When a task says "above", "at least" or "up to", stop for a second and try the edge itself.

```widget predict id=on-the-edge
title: Five cups of tea
prompt: What do these questions print?
code:
  int tea = 5;
  if (tea > 4) {
      std::cout << "Hot ";
  }
  if (tea > 5) {
      std::cout << "sweet ";
  }
  if (tea >= 5) {
      std::cout << "tea\n";
  }
option: Hot
  why: Read the last sign again: it says at least.
option: Hot sweet tea
  why: No sugar today. The middle one asks for more than 5.
option: Hot tea (x)
  why: Yes. 5 is above 4, not above 5, and at least 5.
```

### One = or two?

This slip catches everybody once. `=` stores a value. The question "are they the same?" needs two signs, `==`. If you write one by accident, the program changes the very thing it wanted to look at. Say it aloud, and you will hear it: "if guests becomes 3" is not a question.

```widget spot id=table-for-three
title: Always a table for three
prompt: This prints Table for 3, however many guests come. Which line is to blame?
code:
  int guests = 7;
  if (guests = 3) {
      std::cout << "Table for 3";
  }
answer: 2
why: One = puts 3 in the box. C++ counts any number but 0 as true, so the answer is always yes.
why 3: This line waits for a true. Which line gives it?
because: warning
fixed: if (guests == 3) {
```

Now ask a question yourself.

```widget cell id=hot-oven
title: Warn the baker
given: int degrees = 230;
task: Print hot, but only when degrees is above 200.
ctx: fn void _q()
start: if (
key:
  if (degrees > 200) {
      std::cout << "hot";
  }
accept: if (degrees > 200) std::cout << "hot";
accept: if (200 < degrees) { std::cout << "hot"; }
accept: if (200 < degrees) std::cout << "hot";
accept: if (degrees > 200) { std::cout << "hot\n"; }
accept: if (degrees > 200) std::cout << "hot\n";
accept: if (degrees > 200) { std::cout << "hot" << '\n'; }
accept: if (degrees >= 201) { std::cout << "hot"; }
accept: if (degrees >= 201) std::cout << "hot";
accept: if (degrees >= 201) { std::cout << "hot\n"; }
accept: if (!(degrees <= 200)) { std::cout << "hot"; }
reject: if (degrees >= 200) { std::cout << "hot"; } => structure mismatch
reject: if (degrees < 200) { std::cout << "hot"; } => structure mismatch
reject: if degrees > 200 { std::cout << "hot"; } => structure mismatch
reject: if (degrees > 200) { std::cout << "hot" } => missing `;`
reject: if (degrees > 200); { std::cout << "hot"; } => structure mismatch
reject: if (degrees > 200) { std::cout << hot; } => structure mismatch
reject: if (degrees = 200) { std::cout << "hot"; } => `=` assigns
coach: ^\s*if\s*[^\s(] => The question needs round brackets: if ( ... )
coach: \(\s*degrees\s*=\s*\d => One = stores. Ask with >
coach: >=\s*200\b|\b200\s*<= => That lets 200 itself through. The task says above.
coach: ^\s*if\s*\(\s*(degrees\s*<=\s*200\b|200\s*>=\s*degrees) => That is true at 200 and below.
coach: degrees\s*<\s*200\b|\b200\s*>\s*degrees => That asks: is it below 200?
coach: ^\s*if\s*\([^()]*\)\s*; => A ; right after the question ends it there.
coach: \belse\b => The task needs no else.
coach: <<\s*hot => Without quotes, C++ looks for a box called hot.
coach: "H => Small letters: hot.
coach: (^|[^:\w])cout\b => Put std:: in front of cout.
coach: \{[^}]*$ => The { has no partner yet. Close it with }
coach: <<\s*"hot(\\n)?"\s*\}?\s*$ => The print line needs its own ; after the text.
miss: Fill this in: if ( question ) { print line }
hint: Take the oven at the top of this section, without its else half.
output: hot
says: Mind your fingers.
```

You can now let a program choose between two roads. <<qid:cpp_intro_07>> takes the answer to such a question and keeps it in a box.

```checkpoint
predict: What does this print?
  code:
    int age = 18;
    if (age > 18) {
        std::cout << "yes";
    } else {
        std::cout << "no";
    }
  answer: no
  why: 18 is not above 18. The edge belongs to >=.
spot: The baker wants to know whether k is 3. Which line does something else?
  code:
    int k = 5;
    k = k - 1;
    if (k = 3) {
        std::cout << "three";
    }
  answer: 3
  why: One = stores 3 in k. To ask, write two: ==.
  because: warning
  fixed: if (k == 3) {
choose: What does `!=` ask?
  ( ) Are they the same? | That is ==, with two equals signs.
  (x) Are they different? | Yes. Read the ! as "not".
  ( ) Is the left one much bigger? | C++ has no sign for much.
```

## When the compiler says no {#beg.errors}

Your program will be refused. Often. That happens to people who have done this for thirty years, usually before lunch. A refusal is not a verdict on you. It is a note that says where to look.

Here is a program with a slip in it:

```cpp program id=misspelt error="was not declared in this scope"
#include <iostream>

int main() {
    int loaves = 12;
    std::cout << loafs;
}
```

That was the short version. The full message is more of a mouthful. Tap its pieces.

```widget anatomy id=read-the-message
title: Reading a message, piece by piece
code:
  bread.cpp:5:18: error:
  'loafs' was not declared in this scope;
  did you mean 'loaves'?
because: fragment
piece: bread.cpp: | the file | The name of the text you wrote.
piece: 5: | the line | Count from the top, empty lines too. This number is the first thing to look for.
piece: 18: | the place in the line | The eighteenth character, where the odd word starts.
piece: error: | how bad it is | No program is built.
piece: 'loafs' was not declared in this scope; | what is wrong | Nobody has made a box called loafs here.
piece: did you mean 'loaves'? | a hint | You do not always get one. This time it is right.
```

This is a [[compile-error|compile error]]: a rule of the language is broken, so there is no program to run. Every compiler words it in its own way, but the line number is nearly always there.

The word [[block-scope|scope]] means the part of the program where a name counts. More about that later.

This message even offers a guess. It does not act on it, though. Whether you meant loaves is for you to say.

### Three habits that save an evening

- Fix the first message, then compile again. One missing sign can set off five complaints, and four of them vanish with the first.
- Look at the line above as well. A missing `;` is often noticed one line too late.
- Read a [[warning]] too. The program is built, but the compiler has raised an eyebrow. It is usually right.

You be the compiler now. Three rounds, one slip each.

```widget spot id=round-one
title: Round 1
prompt: Which line has the slip?
code:
  int rolls = 20;
  int bags = 4
  std::cout << rolls;
  std::cout << bags;
answer: 2
why: The ; is missing. A real compiler may only notice when line 3 starts.
fixed: int bags = 4;
```

```widget spot id=round-two
title: Round 2
prompt: Which line has the slip?
code:
  int cakes = 1;
  int candles = 40;
  std::cout << cakes;
  std::cout << candels;
answer: 4
why: The box is called candles. C++ compares names letter by letter, and one swapped pair is enough.
```

```widget spot id=round-three
title: Round 3
prompt: Which line has the slip?
code:
  std::cout << "Mondays: ";
  std::cout << "closed\n";
  std::cout << "Sundays: ;
  std::cout << "open\n";
answer: 3
why: The closing quote is missing. To C++ the text goes on until the line ends, ; and all. Did the colours give it away? Good. They do that in most editors.
```

### What the compiler cannot see

Some mistakes slip through. They show up at [[run-time|run time]], while the program is doing its work. A price comes out wrong, or everything stops.

The worst kind breaks a rule that the compiler need not check, like looking in a box that never got a value. This is called [[undefined-behaviour|undefined behaviour]]. C++ then promises nothing. It may print nonsense. It may work all week, and fail on the day of the wedding cake. The cure for this one is dull, and it works: give every box its first value.

You can now read a message from the compiler, find the line, and fix the first mistake first.

```checkpoint
choose: The compiler lists five errors. Where do you start?
  (x) With the first one | Yes. The others are often only its echo.
  ( ) With the last one | It may be only an echo of the first.
  ( ) With all five, before you compile again | Some of them may not be real. Fix one, and look again.
spot: One name does not match. Which line does the compiler refuse?
  code:
    int Trays = 3;
    int spoons = 8;
    std::cout << spoons;
    std::cout << trays;
  answer: 4
  why: The box is called Trays, with a capital T. For C++, trays is another name.
choose: A program looks in a box that never got a value. What does C++ promise?
  ( ) The value is 0 | You may see a 0 today. Nothing says you will tomorrow.
  ( ) The program stops with a message | That would be helpful. It is not promised either.
  (x) Nothing at all | Yes. That is what undefined behaviour means.
```

## Recap {#beg.recap}

One chapter ago, a semicolon was half a smiley.

- The compiler checks your whole text first: <<sec:cpp:beg.program|What a program is>>.
- `std::cout` prints, and `\n` goes down a line: <<sec:cpp:beg.printing|Putting words on the screen>>.
- The computer starts at `main`: <<sec:cpp:beg.first-program|Your first program>>.
- A variable is a labelled box with a type, a name and a value: <<sec:cpp:beg.variables|What a variable is>>.
- An `int` box cuts off what stands behind the point: <<sec:cpp:beg.types|Kinds of value>>.
- With `=`, the right side goes first: <<sec:cpp:beg.changing|Changing what is in the box>>. In a sum, `*` goes before `+`: <<sec:cpp:beg.math|Doing sums>>.
- `if` takes one road, `else` the other: <<sec:cpp:beg.decisions|Asking a question>>.
- Fix the first error first: <<sec:cpp:beg.errors|When the compiler says no>>.

The Absolute Beginner tier has ten short exercises and an exam. The first one, <<qid:cpp_beg_01>>, takes a minute.
