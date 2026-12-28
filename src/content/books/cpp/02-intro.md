## Boxes that refuse to lose anything {#intro.declarations}

In chapter 1, an `int` box was given 1.5 kilos of sugar and kept 1. It never said a word about the rest. Put the value in curly brackets instead of behind an `=`, and C++ speaks up.

```cpp body id=braces-fit
int trays{3};
std::cout << trays;
```

```output
3
```

```cpp body id=braces-refuse error="narrowing conversion"
int trays{3.7};
```

The first box is made as usual: `int trays{3};` does the same as `int trays = 3;`. At the second one the compiler stops. It has seen that an `int` cannot hold all of 3.7.

A first value in braces is called [[list-initialisation|list initialisation]]. Squeezing a value into a box that may not hold all of it is called [[narrowing]]. The equals sign lets it pass. Braces object. (When the value comes out of another box, g++ gives only a warning.)

```widget scene id=narrow
title: The same value at two doors
step: Behind an equals sign, 3.7 walks in. The .7 stays outside, and often nobody mentions it.
  expr int trays = {3.7};
  box trays int 3 new
step: Now with braces. This time the compiler compares the value and the box first.
  expr int trays { {3.7} } ;
  tile compiler "does it all fit?" new
step: It does not, so there is no program. Nothing was lost in silence.
  expr int trays { {3.7} } ;
  tile compiler "stops here"
```

Braces are strict. They turn even 3.0 away from an `int` box, because a `double` is a `double`. So take `=` for a plain value that you can see fits. Take braces when nothing may get lost. Both are good C++.

### Closed for good

Some values should never change. A dozen is 12, today and next year. Put [[const]] in front of the type, and the box takes no second value:

```cpp body id=dozen error="assignment of read-only variable"
const int dozen = 12;
dozen = 13;
```

A baker's dozen is 13, but C++ has no ear for tradition. From now on you can look in the box, and that is all. So the first value has to go in on the line that makes it.

Why tie your own hands? Because one day you will be tired, and the compiler will not.

### A smaller box for decimals

A [[float]] is the little brother of `double`. It usually takes half the room, and it keeps about 7 digits where a `double` keeps about 15. People take it when they have millions of numbers and not much room. Give its values a point and an f:

```cpp body id=little-brother
float salt = 2.5f;
std::cout << salt;
```

```output
2.5
```

That f is a [[literal-suffix|literal suffix]]. Without it, 2.5 is a `double`.

You may also meet `1e-3`, [[scientific-notation|scientific notation]] for very small and very large numbers. It is 1 with the point moved three places to the left: 0.001. `1e3` moves it to the right, which makes 1000.

```widget predict id=one-of-three
title: Three lines at the door
prompt: Only one of these lines gets past the compiler. Which one?
code:
  int cups{2.5};
  double spoons{2.5};
  const int pans;
option: Only line 1. The others are errors
  why: An int cannot hold the .5, and braces do not look away.
option: Only line 2. The others are errors (x)
  why: Yes. Line 1 would lose the .5, and line 3 closes a box with nothing in it.
option: Only line 3. The others are errors
  why: Nothing can go in a const box later, so this one stays empty forever.
```

```widget cell id=oven-max
title: As hot as it gets
task: The oven may go up to 230.5 degrees, and no line may ever change that. Make a double named oven_max for it.
ctx: fn void _q()
key: const double oven_max = 230.5;
accept: const double oven_max{230.5};
accept: const double oven_max(230.5);
accept: const double oven_max = {230.5};
accept: double const oven_max = 230.5;
accept: double const oven_max{230.5};
accept: constexpr double oven_max = 230.5;
accept: constexpr double oven_max{230.5};
accept: const double oven_max = 2305 / 10.0;
accept: const double oven_max = 2305.0 / 10;
reject: double oven_max = 230.5; => should be `const`
reject: const int oven_max = 230.5; => structure mismatch
reject: const oven_max = 230.5; => structure mismatch
reject: const double oven_max = 230.5 => missing `;`
reject: const double oven_max; => structure mismatch
reject: const double oven_max = 2305 / 10; => structure mismatch
coach: \b(int|float)\b => The task asks for a double.
coach: \b(Const|CONST|Double|Oven|OVEN)|oven_Max => Small letters only.
coach: ^\s*(const\s+)?oven_max\b => Which type? Write it in front of the name.
coach: ^\s*double\s+oven_max\b => This box can still change. One word is missing in front.
coach: 2305\s*/\s*10\s*; => That gives 230. Write the number as it is.
coach: 230\s*,\s*5 => A point in a number, not a comma.
coach: oven_max\s*;?\s*$ => It needs its value right here. Later is too late.
coach: ^\s*(const\s+double|double\s+const)\s+oven_max\s*(=\s*230\.5|\{\s*230\.5\s*\})\s*$ => One mark is missing at the very end.
miss: From left to right: the word that closes the box, the type, the name, the value.
hint: Look at the line with the dozen. Yours has another type.
says: Nobody will burn the rolls by accident.
```

You can now pick a strict box or a relaxed one, close a box for good, and write a `float`. A closed box is what <<qid:cpp_intro_02>> asks for.

```checkpoint
choose: Which line does the compiler refuse?
  ( ) int k = 3.7; | The = lets it pass, and the box holds 3.
  (x) int k{3.7}; | Yes. Braces refuse a value that would lose something.
  ( ) double k{3.7}; | A double has room for the .7.
choose: What does `const` stop?
  ( ) Looking in the box | You may look as often as you like.
  ( ) Giving the box its first value | That one must go in, on the same line.
  (x) Storing a new value in the box | Yes. It keeps the first one.
fill: Which letter makes this 2.5 a float?
  code:
    float butter = 2.5[[1]];
  blank: f or F | the letter
  wrong: d => That would fit the word double, but a double needs no letter.
  why: 2.5 is a double, and 2.5f is a float.
```

## Words and values in one line {#intro.output}

The board in the window says how many loaves are left. The word stays, and the number changes all day. So take the word from quotes and the number from its box, in one go:

```cpp body id=loaves-left
int loaves = 12;
std::cout << "Loaves: "
          << loaves << "\n";
```

```output
Loaves: 12
```

One statement can hold as many `<<` as you like. The parts appear from left to right. This is called an [[output-chain|output chain]]. It has one `std::cout` in front, and one semicolon at the very end. It may go on below, as here, because only the semicolon ends it. On the screen it is one line all the same.

```widget anatomy id=four-parts
given: int tray = 4;
code: std::cout << "Tray " << tray << " is hot\n";
piece: std::cout | the screen | Once, in front.
piece: << "Tray " | some text | Its last space gets printed too.
piece: << tray | a value | No quotes, so C++ looks in the box.
piece: << " is hot\n" | more text | It starts with a space, and ends the line.
piece: ; | the end | One for the whole chain.
```

C++ puts nothing between the parts. No space, no comma, not even out of pity. If you want a space, type it inside the quotes.

```widget predict id=table-for
title: A song from the kitchen
prompt: What does this print?
code:
  int two = 2;
  std::cout << "Tea for" << two;
option: Tea for 2
  why: Is there a space behind for, inside the quotes?
option: Tea for2 (x)
  why: Yes. No space in the quotes, none on the screen.
option: Tea fortwo
  why: two has no quotes, so C++ looks in the box.
```

You may be tempted to use a plus. Do not. `"Oven" + 4` does not join the text and the number. C++ lets it pass all the same, and then the letters go missing. With `<<`, every part arrives whole.

### Two kinds of quotes

There are two [[quote-kinds|kinds of quotes]]. Double quotes hold a text of any length. Single quotes hold one character, a `char`. So `"B"` and `'B'` look alike on the screen, but they are different kinds of value.

`\n` counts as one character. That is why it may stand in either.

A whole word may not. Put four letters in single quotes: some compilers warn, others say nothing, and the program prints a number. We tried `'Cake'` and got 1130457957. That is a lot of cake.

```widget spot id=strange-number
title: A number on the menu
prompt: Which line prints a strange number?
code:
  std::cout << "Rye ";
  std::cout << 'Buns';
  std::cout << " Pies";
answer: 2
why: Single quotes hold one character, and Buns has four.
because: warning
fixed: std::cout << "Buns";
```

### When words wait

Printed text does not always leave at once. The program may collect it first, as a waiter fills his tray before he walks. Sending everything out now is called a [[flush]].

You will often see `std::endl` at the end of a chain. It goes down a line and flushes as well. For most lines `'\n'` will do. A program that ends normally sends out the rest by itself.

```widget cell id=oven-sign
title: A sign for the oven
given: int oven_no = 3;
task: In one statement, print Oven, a space, the number in oven_no, and a new line.
ctx: fn void _q()
start: std::cout
key: std::cout << "Oven " << oven_no << '\n';
accept: std::cout << "Oven " << oven_no << "\n";
accept: std::cout << "Oven " << oven_no << std::endl;
accept: std::cout << "Oven" << ' ' << oven_no << '\n';
accept: std::cout << "Oven" << " " << oven_no << "\n";
accept: std::cout << "Oven" << ' ' << oven_no << "\n";
accept: std::cout << "Oven" << " " << oven_no << '\n';
accept: std::cout << "Oven" << " " << oven_no << std::endl;
accept: std::cout << "Oven" << ' ' << oven_no << std::endl;
reject: std::cout << "Oven" << oven_no << '\n'; => structure mismatch
reject: std::cout << "Oven " + oven_no << '\n'; => structure mismatch
reject: std::cout << "Oven oven_no\n"; => structure mismatch
reject: std::cout << "Oven " << oven_no; => structure mismatch
reject: std::cout << "Oven " << oven_no << '\n' => missing `;`
reject: std::cout << 'Oven ' << oven_no << '\n'; => text goes in double quotes
coach: \+ => A plus does not join them. Use <<
coach: '\s*[Oo]ven => A word takes double quotes.
coach: \busing\s+(namespace\s+std|std::\w+)\b\s*[^;\s] => using ends with ;
coach: (^|[^:\w])(cout|endl)\b => Put std:: in front.
coach: ;\s*std::cout => One std::cout is enough.
coach: /n => A new line is \n, with a backslash.
coach: ^[^"]*"[^"]*"\s*,?\s*oven_no => oven_no needs its own <<
coach: "oven_no"|"[^"<>]*oven_no => In quotes, oven_no is only letters. Give it its own <<
coach: "\s*[Oo]ven[^"]*3|<<\s*3 => That fits number 3 only. Print oven_no.
coach: "oven => Oven has a capital.
coach: "Oven"\s*<<\s*oven_no => Where does the space go?
coach: "Oven "\s*<<\s*oven_no\s*;?\s*$ => Now go down a line.
coach: (std::endl|'\\n'|"\\n")\s*$ => One mark is missing at the very end.
miss: From left to right: the screen, the word and its space, the box, the new line.
hint: Look at the loaves.
output: Oven 3
says: Now the rolls find their oven.
```

You can now print words and values in one line, with the spaces where you want them. Try <<qid:cpp_intro_03>> and then <<qid:cpp_intro_04>>.

```checkpoint
choose: What does `std::cout << 3 << "cakes, " << 2 << " left";` print?
  ( ) 3 cakes, 2 left | There is no space in front of the c.
  (x) 3cakes, 2 left | Yes. Spaces come from the quotes.
  ( ) 3cakes, 2left | Look in front of left, inside the quotes.
spot: Which line prints a number instead of a word?
  code:
    char shelf = 'B';
    std::cout << "Shelf " << shelf << '\n';
    std::cout << 'Oven' << '\n';
  answer: 3
  why: Oven has four letters, so it needs double quotes. 'B' and '\n' are one character.
  because: warning
  fixed: std::cout << "Oven" << '\n';
choose: Does `"Oven" + 4` join the word and the number?
  ( ) Yes, you get Oven4 | Handy, but no.
  ( ) Only with a space in the quotes | A space changes nothing.
  (x) No | Yes. Each needs its own <<.
```

## When 7 / 2 is 3 {#intro.division}

Seven buns, two bags. How many go in each bag? You would say three and a half, if you had a knife.

```cpp body id=no-knife
int buns = 7;
int bags = 2;
std::cout << buns / bags;
```

```output
3
```

C++ has no knife, as long as both numbers are whole. Dividing one `int` by another is called [[integer-division|integer division]]. The answer is an `int` too, and what stands behind the point is gone. It is not rounded. So `99 / 100` is 0. Often that is what you want, because nobody puts half a tray in the oven.

And the seventh bun? Ask for it with `%`. This sign gives you the [[remainder]], which is what is left over: `7 % 2` is 1. It has nothing to do with per cent, in spite of its looks. It is handy, too. `n % 2` is 0 for every even number, so it tells you whether all your buns can go in pairs.

One warning. Never divide a whole number by 0, and do not use `%` with a 0 behind it either. That is undefined behaviour.

### Bring a knife

For three and a half, one side has to be a `double`. `7.0 / 2` is 3.5. C++ turns the other side into a `double` too, before it divides. Changing a value from one type to another is a [[type-conversion|type conversion]].

But your numbers sit in `int` boxes, and you cannot write a point behind a name. Ask for the conversion with a [[static-cast|static_cast]]:

```cpp body id=with-knife
int buns = 7;
int bags = 2;
double each =
    static_cast<double>(buns)
    / bags;
std::cout << each;
```

```output
3.5
```

Read it as: "Give me the value of buns, as a double." The new type stands between `<` and `>`, and the value in parentheses. The box itself does not change. It is still an `int`, and it still holds 7. You may also meet `(double)buns`, which does the same here.

```widget scene id=sharing follows=with-knife
title: Seven buns, two bags
step: Without a cast there are only whole buns. Three go in each bag, one is left over.
  expr {7 / 2}
  tile "first bag" "3 buns"
  tile "second bag" "3 buns"
  tile "left over" "1 bun" new
step: The cast comes first. It looks in the box, finds 7, and makes 7.0 of it.
  line: 4
  box buns int 7 read
  expr {static_cast<double>(buns)} / bags
step: One side is a double now, so C++ turns the 2 into 2.0.
  line: 4
  box buns int 7
  expr {7.0 / 2.0}
step: Now a bun can be cut. Each bag gets 3.5.
  line: 6
  box buns int 7
  box each double 3.5 read
  tile "first bag" "3 and a half" new
  tile "second bag" "3 and a half" new
  screen 3.5
```

The usual slip is to cast too late. By then the tail is gone, and no cast brings it back.

```widget predict id=early-or-late
title: Early and late
prompt: What does this print?
code:
  int jam = 9;
  double a =
    static_cast<double>(jam) / 4;
  double b =
    static_cast<double>(jam / 4);
  std::cout << a << " and " << b;
option: 2.25 and 2.25
  why: The last cast holds the whole division.
option: 2.25 and 2 (x)
  why: Yes. In b the division comes first. The cast then gets a 2.
option: 2 and 2
  why: In a, the cast comes before the division, so the tail stays.
```

```widget cell id=rolls-per-tray
title: Rolls per tray
given:
  int rolls = 17;
  int trays = 4;
task: In one statement, print the average number of rolls on a tray, decimals included.
ctx: fn void _q()
start: std::cout <<
key: std::cout << static_cast<double>(rolls) / trays;
accept: std::cout << rolls / static_cast<double>(trays);
accept: std::cout << static_cast<double>(rolls) / static_cast<double>(trays);
accept: std::cout << (static_cast<double>(rolls) / trays);
accept: std::cout << static_cast<double>(rolls) / trays << '\n';
accept: std::cout << static_cast<double>(rolls) / trays << "\n";
accept: std::cout << static_cast<double>(rolls) / trays << std::endl;
accept: std::cout << rolls / static_cast<double>(trays) << '\n';
accept: std::cout << rolls / static_cast<double>(trays) << "\n";
accept: std::cout << (double)rolls / trays;
accept: std::cout << (double)rolls / trays << '\n';
accept: std::cout << double(rolls) / trays;
accept: std::cout << double(rolls) / trays << '\n';
accept: std::cout << rolls / (double)trays;
accept: std::cout << rolls / double(trays);
accept: std::cout << double(rolls) / double(trays);
accept: std::cout << (double)rolls / (double)trays;
accept: std::cout << static_cast<float>(rolls) / trays;
accept: std::cout << static_cast<double>(rolls) / static_cast<double>(trays) << '\n';
accept: std::cout << static_cast<double>(rolls) / static_cast<double>(trays) << "\n";
accept: std::cout << 1.0 * rolls / trays;
accept: std::cout << rolls * 1.0 / trays;
accept: std::cout << 1.0 * rolls / trays << '\n';
accept: std::cout << rolls * 1.0 / trays << '\n';
accept: std::cout << (rolls + 0.0) / trays;
reject: std::cout << rolls / trays; => structure mismatch
reject: std::cout << static_cast<double>(rolls / trays); => structure mismatch
reject: std::cout << 4.25; => structure mismatch
reject: std::cout << static_cast<double> rolls / trays; => structure mismatch
reject: std::cout << static_cast<double>(rolls) / trays => missing `;`
reject: std::cout << static_cast<double>(trays) / rolls; => structure mismatch
coach: (static_cast\s*<\s*double\s*>|\(\s*double\s*\)|\bdouble)\s*\(\s*rolls\s*/\s*trays\s*\) => Too late: the division is done before the cast.
coach: 4\.25 => True today. Let C++ divide.
coach: <<[\s(]*(17\.0*f?\s*/\s*(4\b(?!\.\d*[1-9])|trays)|(17|rolls)\s*/\s*4\.0*f?(?!\d)) => Right today, but not when the numbers change. Use rolls and trays.
coach: static_cast\s*(\(|[a-z]) => The type goes between < and >: static_cast<double>
coach: static_cast\s*<\s*double\s*>\s*\w => The value goes in parentheses.
coach: \btrays\s*\)*\s*/ => That is trays per roll. Turn it round.
coach: <<\s*(rolls|17)\s*/\s*(trays|4)\b(?!\.) => Two whole numbers, so the tail falls off. One side must be a double.
coach: static_cast\s*<\s*double\s*>\s*\(\s*rolls\s*\)\s*/\s*trays\s*$ => One mark is missing at the very end.
coach: ^\s*double\b => Print it directly.
miss: From left to right: the cast around rolls, the slash, trays, the semicolon.
hint: Borrow the cast from the buns.
output: 4.25
says: Four and a quarter. The knife was worth it.
```

You can now get a decimal answer out of two whole numbers. <<qid:cpp_intro_09>> wants exactly that.

```checkpoint
predict: What does this print?
  code:
    std::cout << 11 / 4;
    std::cout << " and ";
    std::cout << 11 % 4;
  answer: 2 and 3
  why: Four fits into eleven twice, and three are left over.
choose: `a` and `b` are int. Which of these keeps the part behind the point?
  ( ) static_cast<double>(a / b) | The division is over before the cast gets its turn.
  (x) static_cast<double>(a) / b | Yes. One side is a double before C++ divides.
  ( ) static_cast<int>(a) / b | That turns an int into an int.
spot: This should print 4.5, but it prints 4. Which line is to blame?
  code:
    int mugs = 9;
    int days = 2;
    double per_day =
        static_cast<double>(mugs / days);
    std::cout << per_day;
  answer: 4
  why: The division stands inside the parentheses, so it goes first and drops the .5.
  why 3: This box has room for 4.5. What goes in is the trouble.
  because: wrong result
  fixed: static_cast<double>(mugs) / days;
```

## True, false and joined questions {#intro.logic}

The baker checks the oven once and hangs a red card on the door: hot. Now nobody has to ask again. Your program can keep an answer too. It is a value, and a `bool` box has room for it.

```cpp body id=kept-answer
int degrees = 230;
bool hot = degrees > 200;
std::cout << hot << '\n';
std::cout << std::boolalpha;
std::cout << hot;
```

```output
1
true
```

The [[comparison-result|answer to a comparison]] is `true` or `false`, and here it goes into `hot`. C++ prints true as 1 and false as 0, unless you say otherwise. `std::boolalpha` says otherwise. From there on you get the words.

With such a box, `if (hot)` reads almost like a sentence. It needs no comparison any more.

The question is asked once, when its line runs. If `degrees` drops to 90 afterwards, `hot` does not notice. The box holds the answer, not the question.

### Two questions in one

Is the oven on, and is the timer set? Three signs help you with such questions. They are the [[logical-operators|logical operators]].

- `&&` means and. It is true when both sides are true.
- `||` means or. It is true when at least one side is true, so also when both are.
- `!` means not. It turns true into false, and false into true.

Mind the second one. Ask C++ whether you want tea or coffee, and the answer is "true".

```cpp body id=lamps
bool oven_on = true;
bool timer_set = false;
bool both = oven_on && timer_set;
bool any = oven_on || timer_set;
bool silent = !timer_set;
```

```widget scene id=truth follows=lamps
title: Two lamps, three questions
step: One lamp is on, the other off.
  line: 2
  box oven_on bool true new
  box timer_set bool false new
step: && wants both lamps on. One is dark, so the answer is false.
  line: 3
  box oven_on bool true read
  box timer_set bool false read
  box both bool false new
step: || is happy with one lamp, so this answer is true.
  line: 4
  box oven_on bool true read
  box timer_set bool false read
  box both bool false
  box any bool true new
step: ! turns an answer round. No timer, so silent is true.
  line: 5
  box timer_set bool false read
  box both bool false
  box any bool true
  box silent bool true new
```

At school you may have written 180 < x < 220. C++ reads that differently:

```cpp danger id=school-way warn="mathematical meaning"
int degrees = 900;
bool baking = 180 < degrees < 220;
```

It compares twice, from left to right. First, 180 < 900 is true. Then it asks whether that true is below 220. Here true counts as 1 and false as 0, so the answer is always yes. Write two whole questions instead: `degrees > 180 && degrees < 220`. Here C++ compares first, and joins the answers afterwards.

Each question has its own [[boundary]]. Try the value that sits right on it.

```widget predict id=tenth-bun
title: From eight buns on, one is free
prompt: What does this print?
code:
  int buns = 8;
  std::cout << std::boolalpha;
  std::cout << (buns >= 8) << ' ';
  std::cout << (buns > 8);
option: true true
  why: The second question asks for more than 8.
option: true false (x)
  why: Yes. 8 is at least 8, but not more than 8.
option: false false
  why: The first sign says at least.
```

```widget cell id=too-hot
title: Too hot for bread
given:
  int degrees = 260;
  bool bread_in = true;
task: Make a bool named too_hot. It is true when degrees is above 240 and bread_in is true.
ctx: fn void _q(int degrees, bool bread_in)
start: bool too_hot =
key: bool too_hot = degrees > 240 && bread_in;
accept: bool too_hot = (degrees > 240) && bread_in;
accept: bool too_hot = bread_in && degrees > 240;
accept: bool too_hot = bread_in && (degrees > 240);
accept: bool too_hot = 240 < degrees && bread_in;
accept: bool too_hot = bread_in && 240 < degrees;
accept: bool too_hot = degrees >= 241 && bread_in;
accept: bool too_hot = degrees > 240 && bread_in == true;
accept: bool too_hot = degrees >= 241 && bread_in == true;
accept: bool too_hot = bread_in == true && degrees >= 241;
accept: bool too_hot = degrees > 240 && bread_in != false;
accept: bool too_hot = bread_in != false && degrees > 240;
accept: bool too_hot = degrees >= 241 && bread_in != false;
accept: bool too_hot = bread_in != false && degrees >= 241;
accept: bool too_hot = (degrees > 240) && (bread_in == true);
accept: bool too_hot = bread_in == true && degrees > 240;
accept: bool too_hot = (degrees > 240 && bread_in);
accept: bool too_hot{degrees > 240 && bread_in};
accept: bool too_hot = degrees > 240 and bread_in;
reject: bool too_hot = degrees > 240; => structure mismatch
reject: bool too_hot = degrees > 240 || bread_in; => structure mismatch
reject: bool too_hot = degrees >= 240 && bread_in; => structure mismatch
reject: bool too_hot = degrees > 240 & bread_in; => structure mismatch
reject: bool too_hot = degrees > 240 && bread_in = true; => structure mismatch
reject: bool too_hot = true; => structure mismatch
reject: bool too_hot = degrees > 240 && bread_in => missing `;`
coach: ^\s*(int|double)\b => An answer to a question goes in a bool.
coach: ^\s*if\b => No if needed. The answer goes straight into the box.
coach: ^\s*too_hot\b => A new box starts with its type.
coach: \|\| => That is happy with one. You want both.
coach: (^|[^&])&([^&]|$) => Double the sign: &&
coach: bread_in\s*=(?!=) => One = stores. The name bread_in is enough.
coach: >=\s*240\b|\b240\s*<= => That lets 240 in. The task says above.
coach: too_hot\s*=\s*(true|false)\s*;?\s*$ => Let C++ find the answer.
coach: ^(?![\s\S]*bread_in) => And the bread?
coach: (bread_in|240|\)|==\s*true)\s*$ => One mark is missing at the very end.
coach: bread_in\s*[!=]=|[!=]=\s*bread_in => Write only bread_in.
miss: From left to right: bool too_hot = question && question;
hint: The second question is only the name of a bool.
says: An empty oven may be as hot as it likes.
```

You can now keep an answer in a box, and join two questions into one. The first half of that is all you need for <<qid:cpp_intro_07>>.

```checkpoint
choose: What does `std::cout << std::boolalpha << (5 > 5);` print?
  ( ) true | 5 is not above 5.
  (x) false | Yes. The edge does not count for >.
  ( ) 5 | A comparison gives true or false.
fill: The bread goes in when both are true. Which sign joins them?
  given:
    bool oven_on = true;
    bool dough_ready = true;
  code:
    bool go = oven_on [[1]] dough_ready;
  blank: && or and | the sign
  wrong: || => That one is happy with one.
  wrong: & => Nearly. Double it.
  why: && is true only when both sides are true.
choose: The line `bool late = hour > 9;` runs. What is in late?
  ( ) The number in hour | That one stays where it is.
  ( ) The question, for later | It is asked once.
  (x) true or false | Yes. The answer, and nothing else.
```

## Choosing between values {#intro.branches}

One cake is enough for eight guests. Two will do for twenty. And for thirty? An `if` with an `else` has only two roads, so put another `if` behind the `else`:

```cpp body id=how-many-cakes
int guests = 12;
if (guests > 20) {
    std::cout << "three cakes";
} else if (guests > 8) {
    std::cout << "two cakes";
} else {
    std::cout << "one cake";
}
```

```output
two cakes
```

This is an [[else-if|else if]] ladder. C++ asks the questions from top to bottom. At the first yes it takes that road, and it skips all the others. The last `else` catches everybody who is left.

Why not three loose ifs, one below the other? Then C++ would ask all three questions, and more than one could get a yes. On this ladder, exactly one road is taken.

It also means that the order matters. Climb this one:

```widget predict id=ladder
title: Thirty guests
prompt: What does this print?
code:
  int guests = 30;
  if (guests > 8) {
      std::cout << "two cakes";
  } else if (guests > 20) {
      std::cout << "three cakes";
  } else {
      std::cout << "one cake";
  }
option: three cakes
  why: C++ never gets to that question. Look one road higher.
option: two cakesthree cakes
  why: After the first yes, the other roads are skipped.
option: two cakes (x)
  why: Yes, and somebody goes home hungry. The biggest number belongs at the top.
```

### Two values, one line

Sometimes two roads differ in one value only. There is a short form for that:

```cpp body id=bag-price
int loaves = 3;
int coins = loaves > 2 ? 10 : 12;
std::cout << coins;
```

```output
10
```

Are there more than 2 loaves? Then the price is 10, else it is 12. You could read the line out loud in a shop. The signs `?` and `:` together are the [[conditional-operator|conditional operator]]. In front of the `?` stands the question. Then comes the value for yes, and behind the `:` the value for no. An `if` chooses what to do. This chooses a value. Behind `<<` it needs parentheses around all of it.

The short form is at its best when it stays short. You may put one inside another. You may also wear three hats.

```widget scene id=fork-value follows=bag-price
title: A fork that hands back a value
step: Three loaves are sold.
  line: 1
  box loaves int 3 new
step: The question comes first. 3 is above 2, so the answer is yes.
  line: 2
  box loaves int 3 read
  fork "loaves > 2?" yes
step: Yes takes the value before the colon. The 12 is not used.
  line: 2
  box loaves int 3
  expr loaves > 2 ? {10} : 12
  box coins int 10 new
```

```widget cell id=cooler-oven
title: The cooler oven
given:
  int left = 210;
  int right = 195;
task: Make an int named cooler that holds the lower of the two temperatures. Use ? and :
ctx: fn void _q(int left, int right)
start: int cooler =
key: int cooler = left < right ? left : right;
accept: int cooler = right < left ? right : left;
accept: int cooler = left > right ? right : left;
accept: int cooler = right > left ? left : right;
accept: int cooler = left <= right ? left : right;
accept: int cooler = right <= left ? right : left;
accept: int cooler = left >= right ? right : left;
accept: int cooler = right >= left ? left : right;
accept: int cooler = (left < right) ? left : right;
accept: int cooler = (right < left) ? right : left;
accept: int cooler = (left > right) ? right : left;
accept: int cooler = (right > left) ? left : right;
accept: int cooler = (left < right ? left : right);
accept: int cooler{left < right ? left : right};
accept: int cooler; cooler = left < right ? left : right;
accept: int cooler; cooler = right < left ? right : left;
accept: int cooler; cooler = left > right ? right : left;
accept: int cooler; cooler = right > left ? left : right;
reject: int cooler = left > right ? left : right; => structure mismatch
reject: int cooler = 195; => structure mismatch
reject: int cooler = left < right : left ? right; => structure mismatch
reject: int cooler = left < right; => structure mismatch
reject: cooler = left < right ? left : right; => structure mismatch
reject: int cooler = left < right ? left : right => missing `;`
coach: \bmin\b => That tool works. Here, try ? and :
coach: \bif\b => An if works too. Here, try the short form.
coach: ^\s*cooler\b => A new box starts with its type.
coach: =\s*\d => Use the names, not the numbers.
coach: (left\s*>=?\s*right|right\s*<=?\s*left)\s*\)?\s*\?\s*left\s*:|(right\s*>=?\s*left|left\s*<=?\s*right)\s*\)?\s*\?\s*right\s*: => That picks the hotter one.
coach: :[^?]*\? => The ? comes first, then the :
coach: ^[^?]*=\s*(left|right)\s*;?\s*$ => First ask which one is lower.
coach: ^[^?]*$ => Now say what to take: ? this : that
coach: :[\s(]*(left|right)[\s)]*$ => One mark is missing at the very end.
miss: From left to right: the question, ?, the value for yes, :, the value for no.
hint: Is left below right? Take left.
says: 195. The meringues go in there.
```

### Boxes that live between braces

A box that is made between two braces is gone at the closing one. The part of the program where its name counts is its [[block-scope|scope]]. A box from outside can be used inside. It does not work the other way round.

That sounds like a nuisance, but it keeps the kitchen tidy. Two parts of a program can each have a box called `cakes`, and they never get in each other's way.

```widget spot id=gone-at-the-brace
title: The missing cakes
prompt: The compiler refuses one line. Which one?
code:
  int eggs = 6;
  if (eggs > 4) {
      int cakes = eggs / 3;
      std::cout << cakes;
  }
  std::cout << eggs;
  std::cout << cakes;
answer: 7
why: cakes ended at the closing brace.
why 6: eggs was made outside.
```

Do you need a value after the braces? Then make its box before them.

You can now climb a ladder of questions, and choose between two values in one line. <<qid:cpp_intro_10>> puts that line to work.

```checkpoint
choose: What does `std::cout << (8 > 5 ? 1 : 2);` print?
  (x) 1 | Yes. 8 is above 5, so take the first.
  ( ) 2 | That is the value for no. Is 8 above 5?
  ( ) true | That is the answer to the question. It picks a value.
choose: In `n > 9 ? a : b`, which part is used when n is 4?
  ( ) a, the first one | That one is for yes, and 4 is not above 9.
  (x) b, the last one | Yes. The part behind the colon is for no.
  ( ) First a, then b | Only one of them is used.
spot: One name is used too late. Which line does the compiler refuse?
  code:
    int rolls = 10;
    if (rolls > 5) {
        int bags = 2;
        rolls = rolls / bags;
    }
    std::cout << rolls;
    std::cout << bags;
  answer: 7
  why: bags ended at the closing brace. rolls lives on.
```

## Doing it again {#intro.loops}

Dough wants to be kneaded, and then kneaded again. You could copy the same line twenty times. Or you write it once and let C++ repeat it. That is a loop.

```cpp body id=knead
int rounds = 3;
while (rounds > 0) {
    std::cout << "knead ";
    --rounds;
}
std::cout << "rest";
```

```output
knead knead knead rest
```

A [[while-loop|while loop]] looks like an `if`, but it comes back. C++ asks the question before every round. While the answer is true, it does the lines between the braces and returns to the question. At the first false, the program goes on below. If the very first answer is false, there is no round at all.

The quiet hero is `--rounds`. Without it, `rounds` stays 3 and the answer stays true. That dough gets kneaded until the power goes out. So every loop needs something that moves it towards its end.

### Three things in one line

Most loops need a start, a question and a step. A [[for-loop|for loop]] keeps the three together:

```cpp body id=count-trays
for (int k = 1; k <= 3; ++k) {
    std::cout << k << ' ';
}
```

```output
1 2 3
```

Read the first line as a sentence. Start with k at 1, go on while k is at most 3, and add 1 after every round.

```widget anatomy id=for-line
code: for (int k = 1; k <= 3; ++k)
because: fragment
piece: for ( | the loop | Three parts follow, with a semicolon after the first and the second.
piece: int k = 1; | the start | Makes a box that counts. This happens once.
piece: k <= 3; | the question | Asked before every round. At the first false, the loop is over.
piece: ++k | the step | Done after every round.
piece: ) | the last bracket | No ; here, or the loop repeats nothing.
```

The box that counts is the [[loop-counter|loop counter]]. It belongs to the loop, and is gone when the loop is over. Its name is often one letter. That is a habit, not a law.

Which loop do you take? Take `for` when you know how many rounds there will be. Take `while` when you wait for something to happen, like dough that has to double.

### Adding things up

Picture a tower of buns: three at the bottom, then two, then one on top. How many buns is that? Let a loop add them up, with k for the size of the row.

```cpp body id=bun-tower
int buns = 0;
for (int k = 3; k > 0; --k) {
    buns += k;
}
std::cout << buns;
```

```output
6
```

`buns` is a [[running-total|running total]]: a box that gets a bit more in every round. It is made in front of the loop, and it starts at 0. Make it inside the loop, and it starts at 0 again in every round. The same idea works for coins, guests and burnt rolls: start at 0, add in every round, and look afterwards.

```widget scene id=loop-trace follows=bun-tower
title: A tower, row by row
step: No buns yet.
  line: 1
  box buns int 0 new
step: The counter starts at 3. 3 is above 0, so in we go.
  line: 2
  box buns int 0
  box k int 3 new
  fork "k > 0?" yes
step: The bottom row brings three buns.
  line: 3
  box buns int 3 write
  box k int 3 read
step: The step makes k 2. The question again: still yes.
  line: 2
  box buns int 3
  box k int 2 write
  fork "k > 0?" yes
step: Two more. That makes 5.
  line: 3
  box buns int 5 write
  box k int 2 read
step: The same with 1, and one bun lands on top.
  line: 3
  box buns int 6 write
  box k int 1 read
step: k becomes 0, and 0 is not above 0. The loop is over, and its counter is gone.
  line: 5
  box buns int 6 read
  box k int 0 gone
  screen 6
```

### One round too many

Programmers love to count from 0. From there, `k < 3` gives three rounds: 0, 1 and 2. Now this one.

```widget predict id=how-often
title: Count the rounds
prompt: What does this print?
code:
  int rounds = 0;
  for (int k = 0; k <= 4; ++k) {
      ++rounds;
  }
  std::cout << rounds;
option: 4
  why: Count them on your fingers, and start with 0.
option: 5 (x)
  why: Yes. 0, 1, 2, 3 and 4. The 0 is a round too.
option: 0
  why: rounds starts at 0, but every round adds one.
```

One round too many or too few is called an [[off-by-one|off-by-one mistake]]. Everybody makes them, and most hide in one small sign. With `k < 4`, the 4 gets no round. With `k <= 4`, it does. The cure is to walk through the first round and the last one by hand.

```widget cell id=one-to-m
title: Add them all
given:
  int m = 5;
  int sum = 0;
task: Add 1, 2, 3 and so on to sum. The last number is m itself. Use a for loop with a counter named k.
ctx: fn void _q(int m, int sum)
start: for (
key:
  for (int k = 1; k <= m; ++k) {
      sum += k;
  }
accept: for (int k = 1; k <= m; ++k) sum += k;
accept: for (int k = 1; k <= m; k++) { sum += k; }
accept: for (int k = 1; k <= m; ++k) { sum = sum + k; }
accept: for (int k = 1; k < m + 1; ++k) { sum += k; }
accept: for (int k = 1; m >= k; ++k) { sum += k; }
accept: for (int k = 0; k <= m; ++k) { sum += k; }
accept: for (int k = 0; k < m + 1; ++k) { sum += k; }
accept: for (int k = 0; k < m; ++k) { sum += k + 1; }
accept: for (int k = 0; k < m; ++k) { sum += (k + 1); }
accept: for (int k = 0; k <= m - 1; ++k) { sum += k + 1; }
accept: for (int k = 0; k < m; ++k) { sum += 1 + k; }
accept: for (int k = 0; k < m; ++k) { sum = sum + k + 1; }
accept: for (int k = 0; k < m; ++k) { sum = sum + (k + 1); }
accept: for (int k = m; k > 0; --k) { sum += k; }
accept: for (int k = m; k >= 1; --k) { sum += k; }
accept: for (int k = 0; k < m; ) { sum += ++k; }
accept: for (int k = 1; k <= m; ) { sum += k++; }
accept: for (int k = 0; k < m; ) { ++k; sum += k; }
accept: for (int k = 1; k <= m; ) { sum += k; ++k; }
reject: for (int k = 1; k < m; ++k) { sum += k; } => structure mismatch
reject: for (int k = 0; k < m; ++k) { sum += k; } => structure mismatch
reject: for (int k = 1, k <= m, ++k) { sum += k; } => structure mismatch
reject: for (k = 1; k <= m; ++k) { sum += k; } => structure mismatch
reject: for (int k = 1; k <= m; ++k) { sum = k; } => structure mismatch
reject: for (int k = 1; k <= m; ++k); { sum += k; } => structure mismatch
reject: for (int k = 1; k <= m; ++k) { sum += k } => missing `;`
reject: for (int k = 0; k < m; ++k) { sum += ++k; } => structure mismatch
coach: ^\s*while\b => A while can do this too. Try it with for.
coach: ^\s*for\s*\([^;()]*, => Semicolons stand between the three parts, not commas.
coach: ^\s*for\s*\(\s*k\b => The counter is new, so it needs a type.
coach: ^\s*for\s*\([^()]*\)\s*; => That ; leaves the loop with nothing to repeat.
coach: ^\s*for\s*\(\s*int\s+(?!k\b)\w => The task calls the counter k.
coach: (\+\+\s*k|k\s*\+\+)\s*\)[\s\S]*(\+\+\s*k|k\s*\+\+) => k grows twice in each round.
coach: ^(?![\s\S]*(k\s*[+-]\s*\d|\d\s*\+\s*k))[\s\S]*(k\s*<\s*m\s*;|m\s*>\s*k\s*;) => That stops one round before m.
coach: int\s+sum => sum is there already. Leave out the int.
coach: sum\s*=\s*\+ => The plus goes first: +=
coach: sum\s*=\s*k\s*; => That throws away what you had. Add to it.
coach: \+=\s*1\s*([;}]|$)|\+\+\s*sum|sum\s*\+\+ => That counts rounds. Add k.
coach: <=\s*5\b => The last number is m.
coach: \{[^}]*$ => The { has no partner yet. Close it with }
coach: (\bk|\+\s*1)\s*\)?\s*\}?\s*$ => The line in the loop needs its own ;
miss: Fill this in: for ( start ; question ; step ) { add to sum }
hint: Start at 1, and go on as long as k is at most m.
says: With 5 for m, that makes 15.
```

You can now repeat a piece of code the right number of times, and add things up on the way. That is the whole of <<qid:cpp_intro_08>>.

```checkpoint
predict: A countdown. What does it print?
  code:
    for (int t = 3; t >= 0; --t) {
        std::cout << t << ' ';
    }
    std::cout << "ding";
  answer: 3 2 1 0 ding
  why: 0 is at least 0, so it still gets its round.
choose: How many rounds does `for (int k = 0; k < 4; ++k)` make?
  ( ) 3 | Do not forget the round with 0.
  (x) 4 | Yes. 0, 1, 2 and 3.
  ( ) 5 | That would need <=. At 4 the answer is false.
spot: This should stop when the buns are gone, but they never run out. Which line is to blame?
  code:
    int buns = 3;
    while (buns > 0) {
        std::cout << "yum ";
        ++buns;
    }
  answer: 4
  why: Every bite makes one more bun. It should take one away.
  why 2: The question is fine. Does the answer ever change?
  because: danger
  fixed: --buns;
```

## Recipes with a name {#intro.functions}

What do 3 buns and 1 cake cost? And 5 buns and 2 cakes? The sum is always the same, and only the numbers change. So write it down once, and give it a name. When a bun gets dearer, there is one line to change, and not a dozen.

```cpp item id=cost-of
int cost(int buns, int cakes) {
    return 2 * buns + 9 * cakes;
}
```

```cpp body id=first-call uses=cost-of
int bill = cost(3, 1);
std::cout << bill;
```

```output
15
```

A [[function]] is a recipe with a name. Values go in, the recipe does its work, and a value comes out. Tap the pieces.

```widget anatomy id=bill-pieces
code:
  int cost(int buns, int cakes) {
      return 2 * buns + 9 * cakes;
  }
piece: int | what comes out | The type of the answer.
piece: cost | the name | You use it to call for the recipe.
piece: (int buns, int cakes) | what goes in | Two boxes with a comma between them. Each has its own type.
piece: { | the start | The steps of the recipe begin here.
piece: return 2 * buns + 9 * cakes; | the answer | return hands it back, and the recipe is over.
piece: } | the end | No ; behind it.
```

The boxes in the parentheses are the [[parameter|parameters]]. What comes back is the [[return-value|return value]]. After `return`, the function stops. A line below it would never get its turn.

A function stands beside `main` in the file, and never inside it. For now, put it above.

### Use the name

A recipe on its own bakes nothing. You have to call for it: write the name, and the values in parentheses. That is a [[function-call|function call]], and whoever makes it is the caller. The values you hand over are the [[argument|arguments]]. They go in by their place, the first to the first box and the second to the second. Hand over 1 and 3 by mistake, and you pay for three cakes.

An argument does not have to be a plain number. A box will do, or a whole sum. C++ works it out first, and hands over the result.

```widget scene id=call follows=first-call
title: Fifteen coins, step by step
step: main comes to the call. It hands over 3 and 1.
  line: 1
  frame main
  expr int bill = {cost(3, 1)};
step: The function gets a tray of its own, with a copy of each value.
  line: 1
  frame main
  frame cost buns=3 cakes=1 new
step: It works out the sum in its return line: 6 plus 9.
  line: 1
  frame main
  frame cost buns=3 cakes=1 read
  expr return {2 * buns + 9 * cakes};
step: 15 goes back to main, into bill. The tray of the function is cleared away.
  line: 1
  frame main bill=15
  frame cost gone
step: Now main goes on with its next line.
  line: 2
  frame main bill=15
  screen 15
```

A call stands for its answer. So it can stand where a value can, also inside a sum: `cost(3, 1) + 1` is 16.

Tasks have words of their own for this. A function "takes" its parameters and "returns" its answer. To "define" a function is to write the recipe. No call is asked for then, so you can leave it out.

### The function gets a copy

In this chapter, each parameter is a new box, filled with a [[copy]] of what you hand over. This is called [[pass-by-value|pass by value]]. It is like a photocopy of a recipe card. You may write on it, spill on it or tear it up. The card in the drawer stays clean.

```widget predict id=one-bite
title: One bite
prompt: What does this print?
code:
  int bite(int buns) {
      --buns;
      return buns;
  }
  int main() {
      int buns = 5;
      bite(buns);
      std::cout << buns;
  }
option: 4
  why: The function took one from its copy. Who catches the 4 that comes back?
option: 5 (x)
  why: Yes. The box in main is another one, still untouched.
option: 1
  why: --buns takes one away. It does not leave one.
```

To use the new value, catch it: `buns = bite(buns);`. Here nobody did, and it was lost. Did it bother you that there were two boxes called `buns`? C++ does not mind. Each belongs to its own function.

```widget cell id=change-back
title: The change
task: A customer pays. Define a function named change that takes two ints, paid and price. Its one line returns what the customer gets back.
ctx: item
start: int change(
key:
  int change(int paid, int price) {
      return paid - price;
  }
accept: int change(int paid, int price) { return (paid - price); }
accept: int change(int paid, int price) { int back = paid - price; return back; }
accept: int change(int paid, int price) { const int back = paid - price; return back; }
accept: int change(int paid, int price) { auto back = paid - price; return back; }
free: back
accept: int change(int paid, int price) { paid = paid - price; return paid; }
accept: int change(int paid, int price) { paid -= price; return paid; }
accept: int change(const int paid, const int price) { return paid - price; }
reject: int change(int paid, int price) { return price - paid; } => structure mismatch
reject: int change(int paid, int price) { paid - price; } => no `return`
reject: int change(int paid, price) { return paid - price; } => structure mismatch
reject: change(int paid, int price) { return paid - price; } => structure mismatch
reject: int change(int paid, int price) { std::cout << paid - price; } => no `return`
reject: int change(int paid, int price) { return paid - price } => missing `;`
reject: int change(int paid, int price); { return paid - price; } => structure mismatch
reject: int change(int paid, int price) { int paid = paid - price; return paid; } => structure mismatch
reject: int change(int paid, int price) { int c = paid - price; return paid; } => structure mismatch
coach: ^\s*change\b => Say first what type comes back.
coach: cout => Do not print it. Hand it back.
coach: (return|=)[\s(]*price\s*-\s*paid => Pay 10 for a bun of 2, and this gives -8. Turn it round.
coach: \(\s*int\s+paid\s*,\s*price => Each box in the parentheses needs its own type.
coach: \(\s*int\s+price\s*,\s*int\s+paid => The task names paid first.
coach: ^[^{]*\)\s*; => That ; comes too early.
coach: ^(?![\s\S]*\breturn\b) => Nothing comes back yet. Which word hands over the answer?
coach: paid\s*-\s*price\s*\)?\s*\}?\s*$ => The line with return needs its own ;
coach: \{[^}]*$ => The { has no partner yet. Close it with }
miss: Fill this in: type name(type box, type box) { return sum; }
hint: It is like cost, with a shorter sum.
says: Correct to the last coin.
```

You can now write a recipe once and call it as often as you like. Try <<qid:cpp_intro_05>>, and come back to <<qid:cpp_intro_10>>.

```checkpoint
choose: What does the word in front of a function's name say?
  (x) The type of what comes back | Yes. For cost that is an int.
  ( ) The type of what goes in | Those types stand in the parentheses.
  ( ) How often you may call it | As often as you like.
predict: What does this print?
  code:
    int with_bag(int price) {
        price = price + 1;
        return price;
    }
    int main() {
        int price = 4;
        int paid = with_bag(price);
        std::cout << paid << ' ';
        std::cout << price;
    }
  answer: 5 4
  why: paid catches the 5. The price in main is another box.
  miss: Which of the two price boxes changes?
fill: The answer never comes back. Which word is missing?
  code:
    int slices(int cakes) {
        [[1]] 8 * cakes;
    }
  blank: return | the word
  wrong: Return => Small letters. For C++, that is another word.
  wrong: std::cout << => That would print it. The caller wants the number itself.
  why: return hands the value back to the caller.
```

## Functions that hand nothing back {#intro.void}

Some helpers hand you something. Others ring the bell, and that is it. For those, C++ has the word [[void]]. It stands where the type of the answer would stand, and it means: nothing comes back.

```cpp item id=service
void ring_bell() {
    std::cout << "Ding!\n";
}

void serve(int guest) {
    ring_bell();
    std::cout << "Tea for guest ";
    std::cout << guest << '\n';
}
```

```cpp body id=first-guest uses=service
serve(4);
```

```output
Ding!
Tea for guest 4
```

`ring_bell` needs nothing to do its work, so its parentheses are empty. You still write them, also in the call.

Printing and returning look alike when you try things out. They are not. Printing shows a value to people. Returning hands it to the program, which can go on with it. `int bill = ring_bell();` makes no sense, and the compiler says so. A good habit is to let one function work out the sum and another one print it. Then you can have the sum without the noise.

### A pile of trays

One function can call another. Each call puts a tray on a pile, with its own boxes on it. The function on top is at work, and those below wait. When it is done, its tray goes, and the one below goes on where it stopped. This pile is the [[call-stack|call stack]].

```widget scene id=stack-of-calls follows=first-guest
title: Who is at work?
step: main calls serve.
  line: 1
  frame main
step: A tray for serve lands on top. Its first line calls ring_bell.
  line: 1
  frame main
  frame serve guest=4 new
  expr {ring_bell();}
step: Another tray. ring_bell works, and two others wait.
  line: 1
  frame main
  frame serve guest=4
  frame ring_bell new
  screen Ding!
step: The bell is done. serve goes on below the call, and prints a line of its own.
  line: 1
  frame main
  frame serve guest=4 read
  frame ring_bell gone
  screen Tea for guest 4
step: serve is done too, and main has nothing left to do.
  frame main
  frame serve gone
```

### Known before it is used

The compiler reads from top to bottom. When it meets a call, it must know the function already. So write a function above the first one that calls it.

```widget spot id=too-early
title: Who is close_up?
prompt: Which line does the compiler refuse?
code:
  int main() {
      close_up();
  }
  void close_up() {
      std::cout << "Lights off\n";
  }
answer: 2
why: Reading from the top, the compiler has not met close_up yet.
why 4: This line only comes too late.
```

There is another way. Copy the first line of the function to the top, with a `;` instead of the braces: `void close_up();`. This is a [[prototype]]. It is a promise that the recipe follows, and in a long program it saves you a lot of shuffling.

One more slip is the [[missing-return|missing return]]. A function with a type in front must hand something back. If it reaches its last brace without doing so, that is undefined behaviour, and you may get only a warning. Only `main` gets away with it.

```widget cell id=tray-label
title: Labels for the trays
task: Define a function named print_label. It takes a char shelf and an int tray, and returns nothing. It prints them side by side, such as B7, and goes down a line.
ctx: item
key:
  void print_label(char shelf, int tray) {
      std::cout << shelf << tray << '\n';
  }
accept: void print_label(char shelf, int tray) { std::cout << shelf << tray << "\n"; }
accept: void print_label(char shelf, int tray) { std::cout << shelf << tray << std::endl; }
accept: void print_label(char shelf, int tray) { std::cout << shelf; std::cout << tray << '\n'; }
accept: void print_label(char shelf, int tray) { std::cout << shelf; std::cout << tray << "\n"; }
accept: void print_label(char shelf, int tray) { std::cout << shelf; std::cout << tray; std::cout << '\n'; }
accept: void print_label(char shelf, int tray) { std::cout << shelf; std::cout << tray; std::cout << "\n"; }
accept: void print_label(char shelf, int tray) { std::cout << shelf << tray; std::cout << '\n'; }
accept: void print_label(char shelf, int tray) { std::cout << shelf << tray; std::cout << "\n"; }
reject: int print_label(char shelf, int tray) { std::cout << shelf << tray << '\n'; } => structure mismatch
reject: print_label(char shelf, int tray) { std::cout << shelf << tray << '\n'; } => structure mismatch
reject: void print_label(char shelf, int tray) { std::cout << shelf << tray; } => structure mismatch
reject: void print_label(char shelf, int tray) { std::cout << "shelf" << "tray" << '\n'; } => structure mismatch
reject: void print_label(char shelf, int tray) { return shelf; } => structure mismatch
reject: void print_label(char shelf, int tray) { std::cout << 'B' << 7 << '\n'; } => structure mismatch
reject: void print_label(char shelf, int tray) { std::cout << shelf << tray << '\n' } => missing `;`
coach: ^\s*(int|char)\b => Nothing comes back, so use another word.
coach: ^\s*print_label\b => Say first what comes back: nothing.
coach: ^[^{]*\)\s*; => That ; comes too early.
coach: print_label\s*\(\s*(char\s+)?shelf\s*,\s*tray => Each box needs its own type.
coach: shelf\s*\+ => A plus does a sum here. Use <<
coach: shelf\s*<<\s*(' '|" ") => No space between them.
coach: \breturn\s+\w => It hands nothing back. It prints.
coach: ["']\s*(shelf|tray) => In quotes, those are only letters.
coach: <<\s*('B'|"B|7) => That fits one tray only. Print the boxes.
coach: (^|[^:\w])cout\b => Put std:: in front of cout.
coach: tray\s*;?\s*\}?\s*$ => Now go down a line, too.
coach: ('\\n'|"\\n"|std::endl)\s*\}?\s*$ => The print line needs its own ;
coach: \{[^}]*$ => The { has no partner yet. Close it with }
miss: Fill this in: void name(type box, type box) { print line }
hint: Look at the first line of serve.
says: Now every tray knows its shelf.
```

You can now write a function that does a job and hands nothing back, and put it where the compiler finds it. That is <<qid:cpp_intro_06>>.

```checkpoint
choose: What does `void` say in `void greet()`?
  ( ) Nothing goes in | The empty parentheses say that.
  (x) Nothing comes back | Yes. It only does something.
  ( ) Nothing happens | A lot can happen.
spot: Two recipes, and one gives a warning. Which line is it?
  code:
    void warn() { std::cout << "Ow!\n"; }
    int triple(int n) { n * 3; }
  answer: 2
  why: It promises an int, but return is missing.
  why 1: void needs no return.
  because: warning
  fixed: int triple(int n) { return n * 3; }
choose: A program calls `int dozens(int n) { return 12 * n; }` and does nothing else. What appears on the screen?
  ( ) The number that dozens works out | It goes back, unprinted.
  (x) Nothing | Yes. Returning is not printing.
  ( ) An error message | It is good C++.
```

## Recap {#intro.recap}

One chapter ago, a loop was something on a jumper.

- Braces refuse what does not fit, and `const` closes a box: <<sec:cpp:intro.declarations|Boxes that refuse to lose anything>>.
- One chain prints many parts: <<sec:cpp:intro.output|Words and values in one line>>.
- Whole numbers divide without a tail, so cast first: <<sec:cpp:intro.division|When 7 / 2 is 3>>.
- `&&` wants both, `||` is happy with one: <<sec:cpp:intro.logic|True, false and joined questions>>.
- At the first yes, an `else if` ladder stops asking: <<sec:cpp:intro.branches|Choosing between values>>.
- A loop asks before every round: <<sec:cpp:intro.loops|Doing it again>>.
- A function gets copies and hands a value back: <<sec:cpp:intro.functions|Recipes with a name>>. Not with `void`: <<sec:cpp:intro.void|Functions that hand nothing back>>.

The Introductory tier has ten questions. Start with <<qid:cpp_intro_01>>.
