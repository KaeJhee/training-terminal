## What a program is {#beg.program}

Pip's first job comes on a slip of paper. "Take the lady's coat to hook 7. Hang it up." Pip does exactly that. The lady is still in it, because nobody wrote that she should take it off first.

A computer is like Pip on the first day. It does what the list says, and not what you meant. A [[program]] is such a list of instructions, written for a computer.

You write the list as text, in a language made for the job. Ours is Python. It is named after a comedy show, Monty Python's Flying Circus, and not after the snake. Here is a program of two lines. Below it stands what the computer put on the screen.

```python body id=first-lines
print('Doors open at six')
print('Show starts at seven')
```

```output
Doors open at six
Show starts at seven
```

You can read most of that already. The next section explains the signs around the words.

### From your text to the screen

Who reads those two lines? Another program does, and it is called Python as well. Its job title is [[interpreter]].

It works in two rounds. First it reads your whole text. Only then does it start with line 1, go on with line 2, and so on. This is the [[run-order|run order]]: from top to bottom, one line at a time, unless a line says otherwise. Letting Python do all that is called running the program.

```widget scene id=from-line-to-screen
title: Two lines on their way to the screen
step: You type two lines. So far they are only text, like a list on a kitchen table.
  tile "your text" "two lines" new
step: Python reads all of it, down to the last sign. The screen is still empty.
  tile "your text" "two lines" read
  tile Python "reads everything" new
step: Nothing is missing. So Python starts at the top and does line 1.
  tile "your text" "two lines"
  tile Python "does line 1"
  screen Doors open at six
step: Then it does line 2. These words appear below the first ones.
  tile "your text" "two lines"
  tile Python "does line 2"
  screen Show starts at seven
step: Now line 2 has lost a quote mark. Python finds that while it reads, and stops. Not even line 1 runs.
  expr print('Show starts at {seven)}
  tile Python "stops here"
```

### One slip, and nothing runs

Many people expect the good lines to run, up to the slip. They do not. If Python cannot read your text to its end, it does none of it. You get a message that says where it got stuck.

That sounds strict. But Mrs Thimble also reads a list to the end before anybody runs off with a coat.

You can now say what happens between typing a line and seeing its result.

```checkpoint
choose: A program has four lines. In which order does Python do them?
  ( ) The shortest one first | Length does not count. The place does.
  ( ) All four at once | One at a time. A line may need what an earlier one did.
  (x) From top to bottom | Yes. Line 1, line 2, line 3, line 4.
choose: The last of ten lines lacks a quote mark. What do the nine good lines put on the screen?
  ( ) Nine results | They would, if Python started before it had read everything.
  (x) Nothing at all | Yes. Python reads the whole text first, and it stops there.
  ( ) Nine results, and a guess for the last line | Python runs no guesses.
```

## Putting words on the screen {#beg.printing}

A board hangs beside the cloakroom. On it stands what people have left behind. This evening it is one hat.

```python body id=board
print('Lost: one hat')
```

```output
Lost: one hat
```

The word [[print]] tells Python to show something. It uses no paper. Early computers did type their answers on paper, and the word has stayed. Tap the pieces.

```widget anatomy id=board-line
code: print('Lost: one hat')
piece: print | the tool | Shows something on the screen. Write it in small letters.
piece: ( | the opening bracket | Here comes what you want to show.
piece: 'Lost: one hat' | the text | It starts at the first quote mark and ends at the second.
piece: ) | the closing bracket | That was all of it.
```

The round brackets, also called parentheses, hold what you want to show. Here that is a piece of text between quote marks. The marks only say where the text starts and ends, so they are not shown. Programmers call such a text a [[string-literal|string]]. This book says "text". In a cloakroom, string is for tying on tags.

Python copies your text sign by sign, typing slips included. Write Lots: one hat, and that is what everybody will read. (One sign, the [[newline|backslash]], does a job of its own. It has to wait for chapter 2.)

With nothing between the brackets, `print()` shows an empty line. That is handy when a board gets crowded, and wasteful when it does not.

No full stop follows, and no semicolon. The [[line-end|end of the line]] is the end of the instruction. The next instruction gets a new line.

```widget predict id=hat-and-coat
prompt: What does this print?
code:
  print('hat')
  print('coat')
option: hatcoat
  why: Each `print` starts on a line of its own.
option: hat coat
  why: They do not share a line. Each `print` gets its own.
option: hat ⏎ coat (x)
  why: Yes. After each `print`, Python goes down a line by itself.
```

### Which quote marks?

Single marks or double ones, Python takes both. But a text has to end with the same mark that started it. This book mostly uses single ones. Now and then they get in the way.

```widget spot id=olives-hat
title: One of these texts ends too early
prompt: Python refuses this program. Which line does it stumble over?
code:
  print('Found tonight:')
  print('Olive's hat')
  print('Thank you')
answer: 2
why: The apostrophe looks like a closing mark. For Python the text is Olive, and then comes a mess.
fixed: print("Olive's hat")
```

So put a text with an apostrophe in double marks. Then Python waits for the second double mark, and the apostrophe is only an apostrophe.

### Your turn

Here you can really run Python. If a message comes back, nothing is broken. Look at your brackets and quote marks, and run it again. There is more about messages in <<sec:python:beg.errors|When Python stops>>.

```widget cell id=one-glove
title: Change the board
task: Make the board say Found: one glove
code: print('Lost: one hat')
key: print('Found: one glove')
expect: Found: one glove
coach: ^\s*(Print|PRINT)\b => Small letters: print.
coach: ^\s*print\s*[^\s(] => Round brackets go around the text.
coach: ^\s*print\s*\(\s*[^\s'")] => The text needs quote marks around it.
coach: ^\s*print\s*\(\s*(['"])[^'"]*\)?\s*$ => The text started with a quote mark. It has to end with the same one.
coach: ^\s*print\s*\(\s*('[^']*"|"[^"]*')\s*\)?\s*$ => The text has to end with the same mark that started it.
coach: ^\s*print\s*\(\s*('[^']*'|"[^"]*")\s*$ => One bracket is still open.
coach: [Ff]ound:one => A space goes behind the colon.
coach: found|Glove|One|GLOVE|FOUND => Letter for letter, and capitals count: Found: one glove.
coach: hat|Lost => There is still something about the lost hat in it.
miss: Compare letter by letter: Found: one glove.
hint: Only the words between the quote marks change.
```

You can now print a line of text. Next to this book there are exercises, in tiers from first steps to hard. One of the first asks for a line like this: <<qid:py_intro_03>>.

```checkpoint
predict: What does this print?
  code:
    print('Two scarves')
    print("One boot")
  ( ) 'Two scarves' ⏎ "One boot" | The quote marks are for Python. They are not shown.
  (x) Two scarves ⏎ One boot | Yes. Two lines, and no quote marks.
  ( ) Two scarves One boot | The second `print` starts on a new line.
fill: Which mark closes this text, so that the board says Maud's scarf?
  code: print("Maud's scarf[[1]])
  output: Maud's scarf
  blank: " | the closing mark
  wrong: ' => That is the other kind. Look at the mark in front of Maud.
  wrong: "" => One is enough.
  why: The text started with a double mark, so it ends with one.
spot: Which line is not finished?
  code:
    print('Hats on the left')
    print('Coats up here'
    print('No live animals')
  answer: 2
  why: Its bracket is open and never closes.
```

## A name for a thing {#beg.variables}

Every coat gets a tag on a string. From then on nobody has to say "the long green one with the torn pocket". The tag will do. In Python, you can tie a tag to a value.

```python body id=first-tag
umbrellas = 12
print(umbrellas)
```

```output
12
```

Read the first line aloud: "Tie the tag umbrellas to 12." The word on the tag is the [[name]]. A name that stands for a value is called a [[variable]].

Why not write `print(12)` and be done? Because a program often needs the same number in five places. With a name you write the 12 once. If it changes, you change one line, and the other places follow.

The exercises picture a box with a label. That works well for numbers. A tag works for everything, and in chapter 3 you will be glad of it.

```widget anatomy id=tag-line
code: umbrellas = 12
piece: umbrellas | the name | What stands on the tag. You choose it.
piece: = | the equals sign | Ties the name on its left to the value on its right.
piece: 12 | the value | The thing that gets the tag.
```

At school, `=` says that two sides are equal. Here it does something. It takes the value on the right and ties the name on the left to it. If there is no such name yet, this line makes it. That is how a name gets its [[initialisation|first value]].

In the second line, `umbrellas` has no quote marks. So Python follows the tag and shows the value it is tied to. That is [[variable-use|using a variable]].

```python body id=number-and-text
umbrellas = 12
colour = 'green'
print(colour)
```

```output
green
```

```widget scene id=two-tags follows=number-and-text
title: Two values, two tags
step: A number, and a tag tied to it.
  line: 1
  row "a number" 12
  label umbrellas -> "a number" new
step: A text gets a tag as well. The first tag has not moved.
  line: 2
  row "a number" 12
  label umbrellas -> "a number"
  row "a text" 'green'
  label colour -> "a text" new
step: The last line asks for colour. Python follows that tag.
  line: 3
  row "a number" 12
  label umbrellas -> "a number"
  row "a text" 'green'
  label colour -> "a text" read
  screen green
```

```widget predict id=with-and-without
title: With quote marks and without
prompt: What does this print?
code:
  umbrellas = 12
  print('umbrellas')
  print(umbrellas)
option: 12 ⏎ 12
  why: In quote marks, the word is only letters. Python does not look for a tag.
option: umbrellas ⏎ umbrellas
  why: The last line has no quote marks, so Python follows the tag.
option: umbrellas ⏎ 12 (x)
  why: Yes. First the word itself, then the value that the name stands for.
```

```widget cell id=change-it
title: Change the 12, then run it
code:
  umbrellas = 12
  print(umbrellas)
```

### Names that work

Use letters, digits and `_`, which is called an underscore. A name cannot start with a digit, and it has no spaces: write `lost_hats`. Capitals count, so `hats` and `Hats` are two names. A few words belong to Python itself, and `if` is one of them. These are the [[keyword|keywords]], and they cannot be names.

### Words you will meet in tasks

Exercises use a few [[task-words|task words]]. "Define", "set", "assign" and "store" all want the same kind of line: a name, an equals sign, a value. "Named" gives you the name, letter for letter.

```widget cell id=seven-gloves
title: Seven gloves, no two alike
task: Give the number 7 the name gloves. Then print it on a second line, by its name.
code: gloves =
key:
  gloves = 7
  print(gloves)
expect: 7
coach: ^\s*7\s*= => The other way round: the name goes on the left.
coach: print\s*\(\s*['"]\s*gloves => With quote marks it is only a word. Take them away in the print line.
coach: ^\s*gloves\s*=\s*7\s*$ => The tag is tied. Now print it, on a line of its own.
coach: ^\s*gloves\s*=\s*7[ \t]*print => Each instruction gets a line of its own.
coach: ^\s*gloves\s*=\s*seven => Write the number with a digit.
coach: Gloves|\bglove\b => Letter for letter: gloves, both times.
coach: ^\s*gloves\s*=\s*(\n|print|$) => The value is still missing behind the equals sign.
miss: First tie the name to the number. Then print the name.
hint: It has the same shape as the two lines about the umbrellas.
```

You can now give a value a name, and print what the name stands for. The first question of the Introductory tier asks for such a name: <<qid:py_intro_01>>.

```checkpoint
choose: Which piece of `coats = 5` is the name?
  (x) coats | Yes. It stands on the left, and you choose it.
  ( ) = | That sign does the tying.
  ( ) 5 | That is the value.
predict: What does this print?
  code:
    hats = 4
    scarves = 9
    print(hats)
  answer: 4
  wrong: 9 => Which name stands between the brackets?
  wrong: hats => Without quote marks, Python follows the tag.
  why: The last line asks for `hats`, and `hats` is tied to 4.
spot: One of these names is not allowed. Which line is it?
  code:
    shelf_1 = 'hats'
    2nd_shelf = 'coats'
    Shelf = 'bags'
  answer: 2
  why: A name cannot start with a digit. `second_shelf` would be fine.
```

## Moving the tag {#beg.changing}

It has started to rain in Little Wending. Three more umbrellas come in, on top of the twelve. There are always more umbrellas than anything else.

```python body id=three-more
umbrellas = 12
umbrellas = umbrellas + 3
print(umbrellas)
```

```output
15
```

The `+` adds, as you would hope. But how can something equal itself plus three? It does not. The `=` is an action, and it has an order. First Python works out the right side. Then it ties the name on the left to the answer. This is called [[assignment]], the first time and every time after.

```widget scene id=retie follows=three-more
title: The tag moves, the number does not
step: The tag umbrellas is tied to 12.
  line: 1
  row "a number" 12
  label umbrellas -> "a number" new
step: The right side goes first. Python finds 12, and works out 15.
  line: 2
  row "a number" 12!read
  label umbrellas -> "a number"
  row "the answer" 15!new
step: Now the tag moves. The 12 is still a 12. It has only lost its tag.
  line: 2
  row "a number" 12
  row "the answer" 15
  label umbrellas -> "the answer" new
step: From here on, umbrellas means 15.
  line: 3
  row "the answer" 15
  label umbrellas -> "the answer" read
  screen 15
```

So a name does not remember its past. After the second line, nothing in the program can tell you that there were ever twelve. The umbrellas do not mind, but you might. If you still need the old number, tie a second name to it before you move the first.

A sum like that comes up all the time, so there is a shorter way to write it: `umbrellas += 3`. Read it as "add 3 to umbrellas". With `-=` you take something away.

```python body id=one-goes-home
umbrellas = 15
umbrellas -= 1
print(umbrellas)
```

```output
14
```

```widget predict id=bags-come-in
title: Follow the tag
prompt: What does this print?
code:
  bags = 3
  bags = bags + 2
  bags += 4
  print(bags)
option: 3
  why: Two lines have moved the tag since then.
option: 4
  why: The last change adds 4 to what was there.
option: 9 (x)
  why: Yes. 3, then 5, then 9.
```

### A note in the margin

Mrs Thimble writes small notes beside her lists. You can do that too. Start a note with `#`, and Python skips the rest of that line. It is called a [[comment]], and it is for people. A good one says why a line is there. What the line does, anybody can read in the line itself. (Between quote marks, `#` is an ordinary sign.)

### Too early

Python does the lines in order, so what stands further down has not happened yet. A name works from the line that makes it, and not one line sooner.

```widget spot id=too-early
title: Somebody was too fast
prompt: Which line makes Python stop?
code:
  coats = 8
  print(coats)
  print(hats)
  hats = 4
answer: 3
why: Nobody has made the name `hats` yet. That happens one line later.
```

```widget cell id=four-hats
title: Four hats come in
task: Four more hats arrive. Add them to hats, in one line below the note.
code:
  hats = 6
  # a coach party
  print(hats)
key:
  hats = 6
  # a coach party
  hats += 4
  print(hats)
expect: 10
coach: =\s*\+\s*4 => The plus goes first: +=. The other way round ties hats to 4.
coach: \+\s+=\s*4 => No space inside +=
coach: print\s*\(\s*hats\s*\)[\s\S]*(\+=|hats\s*=\s*(hats|4)) => That comes after the print. It has to stand above it.
coach: \n\s*hats\s*=\s*4\b => That forgets the 6.
coach: \n\s*(hats\s*\+\s*4|4\s*\+\s*hats)\s*(\n|$) => That works out 10, and then nobody keeps it.
coach: #.*(\+=|hats\s*=) => Python skips a line that starts with #. Use a new line.
coach: Hats => Small letters: hats.
miss: One line between the note and the print: the name, a sign, and a 4.
hint: The short sign is +=.
```

If you wrote `print(hats + 4)`, the screen is right. But the tag has not moved: `hats` is still 6.

You can now move a name to a new value, also to one worked out from the old value. In <<qid:py_intro_04>>, a name gets its value from two other names.

```checkpoint
predict: What does this print?
  code:
    boots = 10
    boots -= 2
    boots = boots + 1
    boots += 5
    print(boots)
  answer: 14
  why: 10, then 8, then 9, then 14.
choose: What does `=` do in `coats = 6`?
  ( ) It asks whether `coats` is 6 | A question looks different, as you will see soon.
  ( ) It prints 6 | Only `print` shows something here.
  (x) It ties the name `coats` to 6 | Yes, whatever came before.
choose: What does Python do with a line that starts with `#`?
  ( ) It prints the line | Only `print` does that.
  ( ) It stops with a message | Nothing is wrong with a note.
  (x) It skips the line | Yes. The note is for people.
```

## Kinds of value {#beg.types}

There is an umbrella in the stand, and a painting of an umbrella on the wall. From across the room they look alike. Only one of them helps in the rain.

```python body id=twins
print(7)
print('7')
```

```output
7
7
```

On the screen, these two are alike as well. For Python they are two kinds of value. The first is a [[number|whole number]]: digits, with nothing around them. The second is a text that looks like a number. This is about [[text-vs-number|text or number]], and it matters as soon as you want to add something.

```python body id=add-one error='TypeError: can only concatenate str (not "int") to str'
hooks = 7
painted = '7'
print(hooks + 1)
print(painted + 1)
```

```output
8
```

```widget scene id=same-looks follows=add-one
title: Add 1 to each
step: Two tags. One value is a number, the other is a text.
  line: 2
  row "a number" 7
  label hooks -> "a number" new
  row "a text" '7'
  label painted -> "a text" new
step: 7 is a number, so Python adds 1 and prints 8.
  line: 3
  row "a number" 7
  label hooks -> "a number" read
  row "a text" '7'
  label painted -> "a text"
  screen 8
step: '7' is a text. A text plus 1 makes no sense to Python, so it stops here.
  line: 4
  row "a number" 7
  label hooks -> "a number"
  row "a text" '7'
  label painted -> "a text" read
  screen 8
```

The last words of the message are the ones that count. "[[concatenation|Concatenate]]" means glue together, `str` is Python's short word for text, and `int` is a whole number. So it says: "To a text, I can only glue another text, and not a number."

### Ask for the kind

The word for a kind of value is [[type]]. You know two of them now. `int` is a whole number, short for integer. `str` is a text, short for string. A third one is [[float]], a number with a point in it, such as `2.5`. Write a point there, and no comma.

Why does Python care? Because the same sign can mean different things. Between two numbers, `+` adds. Between two texts, it glues. With one of each, Python would have to pick for you, and it prefers to stop.

If you are not sure what you have, put `type` in front of it, with round brackets:

```widget predict id=which-kind
prompt: What does this print?
code: print(type('7'))
option: <class 'str'> (x)
  why: Yes. Read "class" as "kind", and `str` as "text".
option: <class 'int'>
  why: That would be the 7 without quote marks.
option: 7
  why: The question was about its kind, not about the value.
```

```widget cell id=two-more-kilos
title: Five kilos and two more
task: This program stops. Take two small marks away, so that it prints 7.
code:
  kilos = '5'
  print(kilos + 2)
key:
  kilos = 5
  print(kilos + 2)
expect: 7
coach: ['"]\s*5\s*['"][\s\S]*['"]\s*2\s*['"] => Now both are text, and Python glues them. You want two numbers.
coach: ['"]\s*(kilos[^'"\n]*|2)\s*['"] => The print line needs no quote marks. It was fine before.
coach: ['"]\s*5\s*['"] => The 5 is still a text. What makes it one?
coach: =\s*(5['"]|['"]5) => One quote mark is left.
coach: =\s*5\. => 5.0 is a float, so the sum is one too. Write 5, without a point.
miss: Only the 5 changes. It should be a number.
hint: A number has no quote marks.
```

You can now tell a whole number, a `float` and a text apart. One of the exercises hands you a number that is still a text: <<qid:py_intro_09>>. The cure is in <<sec:python:intro.conversions|Text that looks like a number>>.

```checkpoint
choose: A suitcase weighs `2.5` kilos. What kind of value is that?
  ( ) int | Those are the whole ones.
  ( ) str | There are no quote marks around it.
  (x) float | Yes. It has a point in it.
choose: Which of these is a text?
  ( ) 250 | Only digits, so it is a whole number.
  ( ) 2.50 | A number with a point.
  (x) '250' | Yes. The quote marks make it one.
spot: Which line stops the program?
  code:
    coats = 40
    bags = '3'
    print(coats + 1)
    print(bags + 1)
  answer: 4
  why: `bags` is tied to a text, so Python cannot add 1. The slip itself is on line 2.
  why 2: The quote marks are allowed here. The trouble starts later.
```

## Doing sums {#beg.math}

Three suitcases stand in front of the shelf, 20 kilos each. On top of them lies a bag of 4. The shelf carries 70. Will it hold?

```python body id=on-the-shelf
suitcase = 20
kilos = 3 * suitcase + 4
print(kilos)
```

```output
64
```

It will, with 6 to spare, as long as nobody brings a trombone.

The part `3 * suitcase + 4` is an [[expression]]. That is a piece of code that Python works out until one value is left. You can write one behind an `=`, or between the brackets of `print`.

The signs are the [[arithmetic-operator|signs for sums]]. You have met `+` and `-`. Times is a star, `*`, because a keyboard has no times sign. The slash, `/`, divides.

### Who goes first?

Python does not go through a sum from left to right like a sentence. `*` and `/` go before `+` and `-`, as at school. That ranking is called [[precedence]]. If two of these four have the same rank, the left one goes first.

Round brackets beat the ranking. What stands inside them is worked out first. If a pair stands inside another pair, the inner one goes first.

```widget scene id=sum-shrinks
title: Two sums get shorter
step: The star goes first, although it stands last.
  expr 10 + {2 * 5}
step: 2 * 5 has become 10. The answer will be 20.
  expr {10 + 10}
step: With brackets, the plus goes first.
  expr {(10 + 2)} * 5
step: 10 + 2 has become 12. The answer will be 60.
  expr {12 * 5}
```

Brackets are for people too. If a sum makes you stop and think, put a pair in, even where Python does not need it. Nobody has ever been asked to leave for a spare pair of brackets.

### The slash and its point

```widget predict id=six-by-three
title: Six hats, three hooks
prompt: What does this print?
code: print(6 / 3)
option: 2
  why: The size is right. But the slash hands you another kind of number.
option: 2.0 (x)
  why: Yes. The slash gives a float, even when nothing is left over.
option: 6 / 3
  why: There are no quote marks, so Python works it out.
```

A [[division]] with `/` gives a `float`. The point is there even when nobody needs it. It does no harm, but it looks odd on a list of hats. For whole answers there is another sign, and it waits in <<sec:python:intro.division|Sharing out>>.

### Your turn

What is left behind has to be paid for: some coins a day, and five more for the form. Mrs Thimble likes forms.

```widget cell id=the-fee
title: Three days late
task: The fee is per_day for each of the days, and the price of the form on top. Write that sum where the 0 is now. Use the names.
code:
  per_day = 2
  days = 3
  form = 5
  fee = 0
  print(fee)
key:
  per_day = 2
  days = 3
  form = 5
  fee = per_day * days + form
  print(fee)
expect: 11
coach: \*\s*\(\s*(days\s*\+\s*form|form\s*\+\s*days)\s*\)|\(\s*(days\s*\+\s*form|form\s*\+\s*days)\s*\)\s*\* => These brackets charge for the form as if it were a day.
coach: \*\s*\(\s*(per_day\s*\+\s*form|form\s*\+\s*per_day)\s*\)|\(\s*(per_day\s*\+\s*form|form\s*\+\s*per_day)\s*\)\s*\* => These brackets charge for the form every day.
coach: fee\s*=[^\n]*\bx\b => Times is a star in Python: *
coach: fee\s*=\s*(per_day\s*days|days\s*per_day) => A sign is missing between the first two names.
coach: fee\s*=\s*(per_day\s*\+\s*days|days\s*\+\s*per_day) => Three days at 2 coins each. Which sign does "each" ask for?
coach: fee\s*=\s*(per_day\s*\*\s*days|days\s*\*\s*per_day)\s*(\n|$) => The days are right. The form is missing.
coach: fee\s*=\s*0\s*(\n|$) => The 0 is still there. Your sum goes where it stands.
coach: fee\s*=\s*['"] => No quote marks: Python should work it out.
miss: First per_day times days, then the form.
hint: It has the same shape as the sum about the suitcases.
```

You can now write a sum that Python works out the way you meant it. Three lines of that kind make up <<qid:py_intro_04>>.

```checkpoint
choose: What does `print(20 - 2 * 6)` show?
  ( ) 108 | The star goes before the minus.
  ( ) 20 - 2 * 6 | Without quote marks, Python works it out.
  (x) 8 | Yes. `2 * 6` is 12, and 20 less 12 is 8.
choose: Where do the brackets go, to get 15 out of 1 + 2 * 5?
  (x) (1 + 2) * 5 | Yes. 3 times 5.
  ( ) 1 + (2 * 5) | Python does that anyway: 11.
  ( ) (1 + 2 * 5) | Around everything, they change nothing.
predict: What does this print?
  code: print(8 / 4)
  answer: 2.0
  wrong: 2 => The size is right. What does the slash bring along?
  why: The slash gives a float, so the point is there.
```

## Asking a question {#beg.decisions}

Pip can carry 20 kilos. Above that, there is a trolley. So each suitcase brings a question with it, and the program has to choose.

```python body id=too-heavy
kilos = 23
if kilos > 20:
    print('Fetch the trolley')
else:
    print('Pip takes it')
print('Next, please')
```

```output
Fetch the trolley
Next, please
```

Read it aloud: "If kilos is above 20, print Fetch the trolley, else print Pip takes it." The part between `if` and the colon is the [[condition]]. It is a question that is answered with yes or no.

Such a fork is called an [[if-statement|if statement]]. On a yes, the line below `if` runs. On a no, the line below `else` runs. Never both.

The last line stands at the left edge again. It belongs to neither road, so it runs after a yes and after a no. The next suitcase does not care who carried the last one.

```widget anatomy id=the-question
given: kilos = 23
code:
  if kilos > 20:
      print('Fetch the trolley')
piece: if | the word | A question follows.
piece: kilos > 20 | the condition | Is kilos above 20?
piece: : | the colon | The question ends. Below comes what to do on a yes.
piece: print('Fetch the trolley') | what to do on a yes | It stands four spaces in, so it belongs to the question.
```

```widget scene id=fork follows=too-heavy
title: Two roads, and one is taken
step: The suitcase weighs 23 kilos.
  line: 1
  tile kilos 23 new
step: Python comes to the question. The road splits.
  line: 2
  fork "kilos > 20?" open
step: 23 is above 20, so the first road is taken. The line below else is skipped.
  line: 3
  fork "kilos > 20?" yes
  screen Fetch the trolley
step: Both roads end here. This line also runs after a no.
  line: 6
  tile kilos 23
  screen Next, please
```

Often there is nothing to do on a no. Then you leave out `else` and its line, and Python goes on below.

### Four spaces

The spaces at the start of a line are its [[indentation]]. In Python they are no decoration. They say which lines belong to the question. Four of them is the custom, and this book keeps to it.

A road can have more than one line. Every line that stands four spaces in belongs to it. The first line back at the edge does not.

```python body id=two-lines-in
bags = 3
if bags > 2:
    print('Two hooks, please')
    print('And a hand')
```

```output
Two hooks, please
And a hand
```

```widget spot id=out-of-line
title: One line is out of line
prompt: Python refuses this program. Which line should move?
code:
  coats = 52
  if coats > 50:
  print('No more hooks')
answer: 3
why: It belongs to the question, so it stands four spaces in. Python calls this an IndentationError.
```

### Six ways to compare

A [[comparison]] puts a sign between two values.

- `>` and `<` ask: is it above, is it below?
- `>=` and `<=` ask: at least, at most?
- `==` asks: are they equal? And `!=` asks: are they different?

Texts can be compared with `==` as well. Then every letter counts, and so do capitals: `'Hat' == 'hat'` is a no.

Mind the edge. 20 is not above 20, but it is at least 20. Many slips in programs sit right there, so try your question with the number on the edge.

```widget predict id=on-the-edge
title: Exactly twenty bags
prompt: One of these three questions gets a yes. What does this print?
code:
  bags = 20
  if bags > 20:
      print('too many')
  if bags >= 20:
      print('full')
  if bags < 20:
      print('room')
option: too many
  why: That asks for more than 20.
option: full (x)
  why: Yes. "At least 20" lets the 20 in.
option: room
  why: 20 is not below 20.
```

One `=` ties a tag, and two of them ask. Everybody mixes them up at some point. If you write `if bags = 3:`, Python refuses the whole program, and asks whether you meant `==`.

```widget cell id=shelf-is-full
title: Is the shelf full?
task: Below the first line, ask whether bags is above 20. If it is, print Full.
code: bags = 25
key:
  bags = 25
  if bags > 20:
      print('Full')
expect: Full
coach: \bIf\b|\bIF\b => Small letters: if.
coach: if\b[^\n:=]*[^=!<>:\n]=[^=] => One = ties a tag. To ask "above", write >
coach: \bif\b[^\n:]*(\n|$) => The question ends with a colon.
coach: \bif\b[^\n]*:\s*\n(print|Print) => The print line belongs to the question. Move it four spaces in.
coach: if\s+bags\s*<|if\s+20\s*> => That asks whether bags is below 20.
coach: full => Full, with a capital F.
coach: print\s*\(\s*Full => Text needs quote marks.
coach: ^\s*bags\s*=\s*25\s*$ => Two lines are missing: the question, and what to do on a yes.
miss: First if, the question and a colon. Below it, four spaces in, the print.
hint: It has the shape of the first three lines about the suitcase.
```

With `>=` it prints Full too. Only a shelf with exactly 20 bags would tell you the difference.

You can now let a program choose. That is what <<qid:py_intro_05>> is about.

```checkpoint
predict: What does this print?
  code:
    kilos = 20
    if kilos > 20:
        print('trolley')
    else:
        print('Pip')
  answer: Pip
  wrong: trolley => Try the edge itself: is 20 above 20?
  why: 20 is not above 20, so the `else` road is taken.
spot: Which line lacks a sign at its end?
  code:
    hooks = 0
    if hooks == 0
        print('No room')
    print('Good night')
  answer: 2
  why: A question ends with a colon.
  fixed: if hooks == 0:
choose: What happens to a program with the line `if bags = 3:` in it?
  ( ) The answer is always yes | Not in Python. It does not get that far.
  ( ) `bags` becomes 3 | It would, without the word `if`.
  (x) Python refuses it, and nothing runs | Yes. The question needs two signs: `==`.
```

## When Python stops {#beg.errors}

Python will stop on you. Often. It stops on everybody, and it likes to do so five minutes before the curtain. A message is not a school report. It is more like a claim ticket: it tells you which shelf to look on.

```python body id=misspelt error="NameError: name 'umbrelas' is not defined. Did you mean: 'umbrellas'?"
umbrellas = 12
print(umbrelas)
```

When you press Run on this page, you get the last line of the message, because the news is there. The place is folded away below it, and there your program is called `<exec>`. Elsewhere you get the whole of it at once, and it looks worse than it is. Tap its pieces. (Two long lines are folded here, to fit a phone.)

```widget anatomy id=read-the-message
title: Read it from the bottom up
code:
  Traceback (most recent call last):
    File "coats.py", line 2,
    in <module>
      print(umbrelas)
            ^^^^^^^^
  NameError: name 'umbrelas'
  is not defined.
  Did you mean: 'umbrellas'?
because: fragment
piece: Traceback (most recent call last): | the heading | How Python got to that line.
piece: File "coats.py", line 2, | the place | The file and the line. Look there second.
piece: in <module> | which part | The program itself. Skip it for now.
piece: print(umbrelas) | the line | As you wrote it.
piece: ^^^^^^^^ | the finger | It points at the trouble.
piece: NameError: | the name of the error | Start reading here.
piece: name 'umbrelas' | what it tripped over | Spelt as you typed it.
piece: is not defined. | what is wrong | Nobody has made a name like that.
piece: Did you mean: 'umbrellas'? | a guess | Not every message has one. This one is right.
```

This kind of [[error-message|error message]] is called a traceback. It traces the way back to the line that failed. So read the last line first. Then look for the line number above it. Then look at your own line, slowly, sign by sign. In most cases you will groan and mend it.

### Two kinds of trouble

A [[syntax-error|SyntaxError]] is a slip in the writing. A bracket is missing, or a quote mark, or the colon after a question. Python cannot read the text, so nothing runs. The line it names is where it got stuck. The slip itself is usually on that line, or a little above it.

An [[exception]] comes later, while the program is running. The writing was fine, but one line could not do its job. What the lines above have printed stays on the screen.

You have met two of them already. A `NameError` is a name that Python does not know at that moment. It may be misspelt, or made too late. A `TypeError` is a value of the wrong kind, like a text plus 1.

```python body id=stops-late error="NameError: name 'hat' is not defined"
print('one coat')
print('one scarf')
print(hat)
print('one bag')
```

```output
one coat
one scarf
```

```widget scene id=two-kinds follows=stops-late
title: Before the start, or on the way
step: Suppose line 4 had lost its bracket. Python would find that while reading, before any line runs.
  expr print({'one bag'}
  tile Python "SyntaxError"
step: But it has both. So Python starts, and two lines do their job.
  line: 2
  tile Python "running"
  screen one scarf
step: In line 3, hat is a name, and nobody made it. Python stops.
  line: 3
  tile Python "NameError"
  screen one scarf
step: Line 4 never gets its turn. Both lines stay on the screen.
  line: 4
  tile Python "has stopped"
  screen one scarf
```

### Three rounds

Mend one thing at a time, and run it again. There may be a second slip behind the first, and Python tells you about one at a time. You are not getting worse. You are getting further.

Now you are Python.

```widget spot id=round-one
title: Round 1
prompt: Which line has the slip?
code:
  hats = 4
  print(hats
  print('Thank you')
answer: 2
why: The message is `SyntaxError: '(' was never closed`.
fixed: print(hats)
```

```widget spot id=round-two
title: Round 2
prompt: Which line has the slip?
code:
  print('Row A')
  print('Row B)
  print('Row C')
answer: 2
why: The text has no closing quote mark. Python looked for one up to the end of the line.
fixed: print('Row B')
```

```widget spot id=round-three
title: Round 3
prompt: Which line has the slip?
code:
  scarves = 6
  print('On the shelf:')
  print(scarfs)
answer: 3
why: Both spellings are good English. Python knows the one on line 1.
fixed: print(scarves)
```

You can now read a message from Python, and find the line it is about.

```checkpoint
choose: Line 3 of 4 stops with a `NameError`. What is on the screen?
  ( ) Only the message | That is so with a SyntaxError.
  (x) What lines 1 and 2 printed, and then the message | Yes. What is printed stays printed.
  ( ) What lines 1, 2 and 4 printed | After the stop, no line runs any more.
choose: A long message appears. Where do you start?
  ( ) At the top | That only says how Python got there.
  ( ) At your first line of code | Read the message first. It knows the line.
  (x) At the last line | Yes. It says what is wrong.
spot: Which line stops with a `NameError`?
  code:
    boots = 2
    Coats = 5
    print(boots)
    print(coats)
  answer: 4
  why: The name is `Coats`. For Python, `coats` is another one.
  why 2: A capital letter is allowed. It is part of the name.
```

## Recap {#beg.recap}

One chapter ago, Python was a snake.

- Python reads your whole text first, and then goes from top to bottom: <<sec:python:beg.program>>.
- `print` shows a text, without its quote marks: <<sec:python:beg.printing>>.
- `=` ties the name on the left to the value on the right: <<sec:python:beg.variables>>.
- The right side goes first, and `+=` adds: <<sec:python:beg.changing>>.
- `7` is a number, and `'7'` is a text: <<sec:python:beg.types>>.
- `*` goes before `+`, and `/` brings a point: <<sec:python:beg.math>>.
- Four spaces say what belongs to an `if`: <<sec:python:beg.decisions>>.
- Read the last line of a message first: <<sec:python:beg.errors>>.

The Absolute Beginner tier has ten short exercises and an exam. The first one, <<qid:py_beg_01>>, takes a minute.
