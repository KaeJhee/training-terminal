# v5.0.0 Foundations: the Python book (editorial spec)

Section owner: BOOK-PYTHON. Base: `cd77534`. Requirement ids start with **PY**.
This file holds only what differs from [BOOK-CPP.md](BOOK-CPP.md). Everything that is not mentioned here holds as written there, with "Python" for "C++": the promise (1), voice and section shape (B10-B17), the meaning of the table columns (3), the glossary fields (B20-B28), the leak rules (7), both reviews (B51, B52), the hand-back (B63) and what a writer reads (B64, with this file added). Fence syntax is [READER.md](READER.md) 5. The C++ chapters are the model for length, rhythm and humour. Read one before you write.

The data that goes with this file is in `src/content` (section 9).

## 1. Promise and scope

| id | Requirement | Acceptance check |
|---|---|---|
| PY1 | The language is **Python 3.14**, the version of the page (Pyodide 314.0.8, which reports 3.14.2) and of the gate (CPython 3.14). A feature younger than 3.9 is named with its version, because the reader's own computer may hold an older Python. | Every block passes section 8. |
| PY2 | Six chapters, 60 sections with the recaps, **16,030 words**: 150 on the welcome page, 2,470 + 2,330 + 3,240 + 2,750 + 2,610 + 2,480 in the chapters. The limits of B2 hold: 20% for a section, 10% for a chapter, 14,000 to 20,000 for the book. | the word table of `build.py` |
| PY3 | The book teaches everything the 50 `py_*` questions need, at their tier or earlier (section 4). | K2 |
| PY4 | Reading never needs the Python download. A cell is an extra: whatever it shows, a scene, a predict or an `output` in the same section shows as well. | review: read a chapter without pressing Run |
| PY5 | Out of scope, and said so on the last page: `input()` and files (the page has no keyboard for a program and no disk), installing packages, several files, `async`, threads, `with`, `match`, regular expressions, testing tools. No core question needs them. | the last page against this list |

**The welcome page** (150 words) says what BOOK-CPP.md's says, and three things of its own: the setting (the cloakroom of section 7), that the cells are real ("Press Run and Python does what you typed. The first Run fetches Python, about 10 MB"), and that no part of the book needs them.

### 1.1 Where the book teaches earlier than the terminal

The lessons teach some ideas in the tier whose question needs them. The book brings these forward, because a later idea leans on them. That is allowed: a home may be earlier than a question's tier, never later.

| Idea | Terminal | Book | Why |
|---|---|---|---|
| `/`, brackets in a sum, decimals | Experienced, Intermediate, Introductory | `beg.math`, `beg.types` | nobody gets far with sums without them |
| errors with names, `NameError` | Introductory | `beg.errors` | the first Run of a cell may show one |
| `+=` | Amateur | `beg.changing` | loops lean on it |
| `d[key] = value` | Experienced | `intro.dicts` | a register that cannot grow is odd |
| `%` | Intermediate | `intro.division` | belongs beside `//` |
| functions as values | Master | `int.lambdas` | `map`, `filter` and `key=` make no sense without it |
| `in` | Master | `int.dict-tools` | belongs beside `.get` |

### 1.2 What the lessons do not teach, and a Python reader needs

These have a home in the book and nowhere else (the new rows of `concepts.json`). The most important one is the second.

- How to read a traceback (`beg.errors`).
- Two names for one list, and what a function can do to yours (`ama.sharing`, `ama.frames`). Most "impossible" beginner bugs in Python are this one.
- `and`, `or`, `not` (`intro.truth`), `elif`, and what counts as false (`intro.branches`).
- Slices, `join`, `.strip()`, and that a text never changes (`ama.strings`).
- Tools that hand out their values once (`ama.zip`, again in `int.map-filter` and `mas.generators`).
- The default list that all calls share (`int.defaults`), and why `0.1 + 0.2` is odd (`int.formatting`).

## 2. Voice, where Python differs

| id | Rule | Check |
|---|---|---|
| PY10 | **A name is a tag, not a box.** The picture of the book is a tag on a string, tied to a thing. `umbrellas = 12` ties the tag `umbrellas` to 12. `umbrellas = umbrellas + 1` ties it to another number. No sentence, caption or card says that a list is "in" a variable or that `=` copies. The tier pages and lessons speak of a labelled box, and they stay as they are. The glossary entry `variable` is read beside both, so it names both pictures (section 5). So `beg.variables` says once: "The exercises picture a box with a label. That works well for numbers. A tag works for everything, and in chapter 3 you will be glad of it." | review; the word "box" stands only in that sentence |
| PY11 | Things stand on a shelf, facts in the register, a tag is on a thing. A `label` in a scene is a tag. | review |
| PY12 | Single quote marks in code, as in the lessons. Double ones when the text holds an apostrophe, and in the section that explains the choice. | review |
| PY13 | Four spaces, two blank lines nowhere, no semicolons. Code lines have at most **34** characters (B80), also in a widget: inside a method that leaves 26, so choose short names. A long line is broken inside its brackets. | notice B80; the browser test |
| PY13a | Too many widgets for the prose of a section (B3)? The second predict goes first, then the second spot. Never the cell, never the first scene. | the word table |
| PY14 | "Error" is not a scolding. The reader will see Python's own words, so the text quotes them and says them again in plain English. | review |
| PY15 | Say "text" and give "string" as the word programmers use, in `beg.printing`. After that, "text". Say "round brackets", "square brackets" and "curly braces". `beg.printing` says once: "round brackets, also called parentheses". | review |

## 3. Table of contents

Totals: 60 sections, 163 concepts (105 from `concepts.json`, 58 new), 135 glossary entries. The section ids are permanent once merged. `beg.program`, `beg.printing`, `beg.variables`, `beg.changing`, `beg.math`, `beg.types`, `beg.decisions` and `beg.errors` mean the same as in the C++ book (B57), and so does each `recap`.

55 outputs and errors behind these tables were run on CPython 3.14.4 on 26 Dec 2026, and all came out as written; the changed ones and the slips 52 to 62 on 27 Dec. That covers the exact ones, not every row; the gate runs the writer's real code. What a widget row calls "words" is an option that describes the output, because the exact text can differ from run to run.

Widgets: 43 scenes, 20 anatomies, 61 predicts, 37 spots, 52 cells, and a checkpoint in every section that is not a recap. A question with options has three of them, and the right one stands in each place about equally often.

### Chapter 1: Absolute Beginner (`beg`, 2,470 words)

From nothing to a program that names a value, changes it and makes a choice.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 1.1 | `beg.program`<br>What a program is | Say in order what happens between typing two lines and seeing their result. | program, run-order, interpreter | 240 | scene `from-line-to-screen` (5 steps): two typed lines; Python reads the whole text; the first line prints; the second prints; the last step shows a text with a lost quote mark, where not even line 1 runs | none | choose: in which order do the lines run? (top to bottom); choose: the last of ten lines lacks a quote mark, what is printed? (nothing: Python reads everything first) |
| 1.2 | `beg.printing`<br>Putting words on the screen | Write a line that prints a text, with quote marks that match. | print, string-literal, line-end, quote-kinds | 300 | anatomy: `print('Lost: one hat')`; predict: two `print` lines, one below the other or side by side; spot: `'Olive's hat'`, where the text ends too early; cell: print `Found: one glove` (the first cell of the book: a sentence below it says that this page really runs the code, section 9) | `py_intro_03` | predict: the output of two prints; fill: the closing quote of a text that opened with `"`; spot: the line with no closing bracket |
| 1.3 | `beg.variables`<br>A name for a thing | Tie a name to a value, name each part of the line, and print what the name stands for. | variable, initialisation, name, variable-use, task-words, keyword | 350 | anatomy: `umbrellas = 12`; scene `two-tags` (3 steps): a tag is tied to 12, a second tag to `'green'`, then one is read; predict: `umbrellas` with and without quote marks; cell: change the 12; cell: name 7 `gloves` and print it | `py_intro_01` | choose: which piece of `coats = 5` is the name?; predict: which of two names is printed; spot: the name that starts with a digit (`2nd_shelf`) |
| 1.4 | `beg.changing`<br>Moving the tag | Give a name a new value, also one worked out from the old value. | assignment, compound-assignment, comment | 270 | scene `retie` (4 steps): the right side is worked out first, then the tag moves to the new number, and the old number itself has not changed; predict: `bags` after `= 3`, `= bags + 2`, `+= 4`; spot: a name used one line before it exists; cell: four hats arrive, in one line | `py_intro_04` | predict: a name after three changes; choose: what `=` does; choose: what Python does with a line that starts with `#` (skips it) |
| 1.5 | `beg.types`<br>Kinds of value | Tell a whole number, a decimal and a text apart, also when they look the same on the screen. | number, float, text-vs-number, type | 270 | scene `same-looks` (3 steps): 7 and `'7'` print alike, then 1 is added to each (`+` is known from `beg.changing`) and only one survives; predict: what `print(type('7'))` calls it; cell: repair a program by taking two quote marks away | `py_intro_04`, `py_intro_09` | choose: the kind of value for a case of 2.5 kilos (`float`); choose: which of three values is text (`'250'`); spot: the sum that stops with a `TypeError` |
| 1.6 | `beg.math`<br>Doing sums | Write a sum that Python works out the way you meant. | arithmetic-operator, division, precedence, parentheses, expression | 280 | scene `sum-shrinks` (4 steps): `10 + 2 * 5` one sum at a time, then `(10 + 2) * 5`; predict: `print(6 / 3)`, which shows `2.0`; cell: the fee for 3 days at 2 coins plus 5 for the form, with names | `py_intro_04` | choose: `20 - 2 * 6` (8); choose: where the brackets go to get 15 out of `1 + 2 * 5`; predict: `print(8 / 4)` (`2.0`) |
| 1.7 | `beg.decisions`<br>Asking a question | Run a line only when something is true, and another line when it is not. | condition, comparison, if-statement, indentation, else-branch, equality | 350 | anatomy: `if bags > 20:` and the line below it; scene `fork` (4 steps): the question comes out, one road lights up; predict: one value and three questions, below, on and above the edge; spot: the line that should stand four spaces in; cell: print `Full` when `bags` is above 20 | `py_intro_05` | predict: the branch taken on the edge; spot: the missing colon; choose: what happens to `if bags = 3:` (Python refuses the whole program) |
| 1.8 | `beg.errors`<br>When Python stops | Read an error message from its last line up, and tell a slip in the writing from a slip while running. | error-message, syntax-error, exception, traceback | 310 | anatomy: a real message for a misspelt name, with its `Did you mean`; scene `two-kinds` (4 steps): a `SyntaxError` before line 1 runs, a `NameError` after two lines have printed (the page shows both lines above the message); spot: three rounds (bracket, quote mark, misspelt name) | none | choose: what is on the screen when line 3 of 4 stops with a `NameError` (what lines 1 and 2 printed, then the message); choose: which line of the message to read first (the last); spot: the misspelt name |
| 1.9 | `beg.recap`<br>Recap | Recall the chapter on one screen. | none | 100 | none | none | none |

### Chapter 2: Introductory (`intro`, 2,330 words)

Lists, labelled values, tools that answer, and questions with more than two answers.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 2.1 | `intro.lists`<br>A shelf in order | Make a list, reach one place on it from either end, and put something else there. | list, index, negative-index, out-of-range, list-store | 320 | scene `shelf` (4 steps): a row of three, `[0]` read, `[-1]` read, `[1]` replaced; predict: `shelf[1]`; spot: `shelf[3]` on a shelf of three; cell: a list of three finds, then print the last | `py_intro_02` | choose: the number of the first place (0); predict: a list after one place was replaced; spot: the line that stops with an `IndexError` |
| 2.2 | `intro.calls`<br>Tools that answer | Call a tool, hand it something, and keep the answer it gives back. | function-call, argument, return-value, length, task-given | 280 | anatomy: `on_shelf = len(shelf)`; scene `ask-and-answer` (4 steps): the list goes in, a number comes back, `=` ties a name to it; predict: `len('top hat')`; cell: a given list of fees, keep its length and print it | `py_intro_08` | choose: what a line with only `len(shelf)` shows (nothing: the answer is dropped); predict: `len` of a list of four; choose: what "Given a list shelf" asks you to type (nothing, it is there already) |
| 2.3 | `intro.dicts`<br>The register | Look a value up by its key, replace it, and add a new pair. | dict, dict-lookup, dict-store, missing-key | 320 | anatomy: a dict with two pairs; scene `register` (4 steps): one line read, one replaced, one added; predict: how many pairs there are after writing to a key that exists; spot: `['Colour']` where the key is `'colour'`; cell: add the pair `'owner'` | `py_intro_06` | predict: a value after it was replaced; choose: what happens when you read a key that is not there (`KeyError`); fill: the sign between key and value (`:`) |
| 2.4 | `intro.text`<br>Gluing text | Join texts with the spaces where you want them, and break a line on purpose. | concatenation, newline | 250 | scene `glue` (3 steps): two texts, no gap, then a text that brings its own space; predict: a joined sign without a space; spot: a text plus a number; cell: join `colour`, a gap and `thing` into `label`, and print it | `py_intro_07` | predict: `'lost' + 'hat'`; fill: the text that puts a gap between two words (`' '`); choose: what `\n` inside a text does |
| 2.5 | `intro.conversions`<br>Text that looks like a number | Turn text into a number and back, and say when that cannot work. | type-conversion | 260 | scene `three-doors` (4 steps): `'42'` through `int`, 42 through `str`, `'2.5'` through `float`, and `'seven'` turned away; predict: `int(7.9)`; spot: `int('2 bags')`; cell: add two numbers that arrive as text | `py_intro_09` | predict: `int('3') + int('4')` (7); choose: `int(9.99)` (9, the rest is cut off); choose: `int('9.99')` (a `ValueError`: that text is no whole number) |
| 2.6 | `intro.division`<br>Sharing out | Divide into whole groups and say what is left over. | floor-division, remainder | 220 | scene `stands` (4 steps): 17 umbrellas into stands of 5, 3 full stands, 2 left; predict: `14 // 4` and `14 % 4`; cell: 130 minutes as hours and minutes | `py_int_05` | predict: `23 % 6` (5); choose: which question is true for even numbers only (`n % 2 == 0`); choose: `8 / 2` against `8 // 2` (`4.0` and `4`) |
| 2.7 | `intro.truth`<br>True and False | Keep the answer to a question, and join two questions into one. | bool, comparison-result, logical-operators, chained-comparison | 310 | scene `answer-kept` (3 steps): the comparison becomes `False`, then a name is tied to it; predict: `print(3 > 3)`; predict: two questions joined by `and`, the same two by `or`; spot: `true` with a small letter; cell: is each of two suitcases (20 and 23 kilos) above 20? Two, so that the opposite question and a typed answer are both caught. `5 < kilos < 20` is shown as the short form of two questions with `and` | `py_intro_10` | predict: `print(5 >= 5)`; choose: `'True'` against `True` (one is text); fill: the word for "both must be true" (`and`) |
| 2.8 | `intro.branches`<br>More than two roads | Pick one of several paths, and know what counts as nothing. | elif, truthiness, none-value | 280 | scene `ladder` (4 steps): questions asked from the top, the first yes wins, the rest are not asked; predict: a value that fits two rungs; spot: `if colour == 'red' or 'blue':`, which is always true (`because: wrong result`); cell: print small, medium or large for a number of kilos. `None` comes last, beside `0`, `''` and an empty list: what counts as nothing | `py_intro_05` | predict: an `elif` ladder; choose: what `if shelf:` asks when `shelf` is a list (is anything on it?); choose: what `None` says about the owner of the tortoise (no value: nobody is written down) |
| 2.9 | `intro.recap`<br>Recap | Recall the chapter on one screen. | none | 90 | none | none | none |

### Chapter 3: Amateur (`ama`, 3,240 words)

Work that repeats, work that has a name, and one suitcase with two tags.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 3.1 | `ama.for`<br>Once for every hat | Do a job once for each value of a list, and add things up on the way. | for-loop, iterable, range, off-by-one, running-total | 380 | anatomy: `for thing in shelf:` and its block; scene `loop-trace` (5 steps): the tag `w` moves along the weights while `kilos` grows; predict: what `range(2, 5)` gives; cell: print `Lost:` and the thing for each of three | `py_am_01` | predict: a loop over two texts; choose: how many rounds `range(4)` makes (4: 0, 1, 2, 3); predict: the start at 0 that stands inside the loop (no spot: moving a line is no repair of one line) |
| 3.2 | `ama.methods`<br>What the dot does | Call a method that belongs to a value, and know which ones change the list itself. | dot-operator, list-append, empty-list, list-count, in-place | 300 | scene `append` (5 steps): an empty shelf, two things put at its end, the call itself handing back `None`, and the longer list; predict: `.count` with a small and a capital letter; spot: `shelf = shelf.append('hat')` (`because: wrong result`); cell: put two things on an empty shelf and print it | `py_am_08`, `py_am_04` | predict: a list after two appends; choose: what `.append` hands back (`None`: it changes the list itself); spot: the line that throws the shelf away |
| 3.3 | `ama.while`<br>Until the curtain goes up | Repeat for as long as a question is true, and make sure that it stops. | while-loop, loop-counter, endless-loop, break | 290 | scene `rounds` (7 steps): question, block, count, question again; predict: a countdown by twos; spot: the loop whose counter goes the wrong way (`because: endless`); cell: `while True:` with a `break` that comes too late; the number in its question changes, so that the loop stops when two bags are left. The text below it says: ask for `bags == 9` and press Run, the page stops the loop after 5 seconds. (The gate refuses a cell that starts with an endless loop) | `py_am_04` | predict: the last number that is printed; choose: where the counter must change (inside the block); choose: `for` or `while` when a list is there already (`for`) |
| 3.4 | `ama.sharing`<br>Two tags, one suitcase | Predict what happens to a list that has two names, and make a real copy when you need one. | alias, mutable, list-copy, identity | 300 | scene `one-suitcase` (4 steps): a list with one tag, a second tag tied to the same list, a scarf added through one and seen through the other; predict: the same with two numbers; cell: repair a backup that is no backup | none | predict: a list after a change through its other name; choose: which line makes a copy (`spare = list(shelf)`); choose: what `a is b` asks (one thing, or two that look alike?) |
| 3.5 | `ama.functions`<br>A job with a name | Write a function that takes values and gives one back, then call it. | function, parameter, missing-return | 380 | anatomy: a two-line function with one parameter; scene `call` (5 steps): the value goes in, the block runs, the answer comes back to the line that asked; predict: a `def` that nobody calls; spot: `print` where `return` was meant (the caller gets `None`; `because: wrong result`); cell: `fee(days)` that returns 2 coins a day plus 5 | `py_am_02` | choose: when the lines of a function run (when it is called); predict: a call inside a `print`; choose: what a function without `return` gives back (`None`) |
| 3.6 | `ama.frames`<br>What happens inside stays inside | Say which names a function can see, and when it changes something of yours. | local-name, call-stack, passing-objects | 290 | scene `frames` (5 steps): a call gets a basket with its own names, a second basket goes on top, both are emptied; predict: a name changed inside and printed outside; predict: a list appended to inside and printed outside; spot: a local name used after the call | `py_am_02` | predict: the outer number after the call (unchanged); choose: why the caller's list did change (both names lead to the same list); spot: the line that stops with a `NameError` |
| 3.7 | `ama.tuples`<br>The claim ticket | Keep a few values together for good, and take them apart in one line. | tuple, unpacking | 220 | anatomy: `colour, place = ticket`; predict: two names swapped in one line; spot: three values for two names; cell: unpack a ticket and print both parts | `py_am_03` | predict: the second name after unpacking; choose: what makes `5,` a tuple (the comma); spot: the line that tries to change a tuple |
| 3.8 | `ama.fstrings`<br>Filling in the blanks | Put values into a text without gluing. | f-string | 190 | anatomy: `f'{thing} on shelf {place}'`; predict: the same text without its `f`; cell: print `3 umbrellas for Olive` from two names | `py_am_05` | predict: a sum inside the braces; fill: the letter in front of the quote mark (`f`); choose: what happens to a number in the braces (Python turns it into text for you) |
| 3.9 | `ama.strings`<br>Cutting and tidying text | Split a text into pieces, take a part of it, and join pieces again. | string-split, string-join, slice, string-methods, immutable | 280 | scene `between-the-letters` (4 steps): positions under the letters, a slice from 1 up to 4; predict: `'programme'[0:7]` (`program`); spot: `tag.upper()` alone on a line, whose answer is dropped (`because: wrong result`); cell: split `wig/cane/cape`, join the pieces again with `', '` and print the line | `py_am_09` | predict: a slice (`'umbrella'[0:3]`); choose: what kind the pieces of a split are (texts, digits too); choose: what `.upper()` does to the old text (nothing, texts never change) |
| 3.10 | `ama.totals`<br>Adding up and sorting | Add up, sort and find the largest with tools that are there already. | sum, sorted, reverse-sort, keyword-argument, min-max | 270 | predict: `sorted` against the old list afterwards; anatomy: `sorted(kilos, reverse=True)`; spot: `in_order = kilos.sort()`, which ties the name to `None` (`because: wrong result`); cell: print the three lightest cases | `py_am_06`, `py_am_07` | predict: `sorted([3, 1, 2])`; choose: how `sorted(x)` and `x.sort()` differ (a new list; the list itself); choose: which comes first, `'Zebra'` or `'apple'` (capitals first) |
| 3.11 | `ama.zip`<br>Two lists, one zipper | Walk through two lists side by side, and know that some tools hand out their values only once. | zip, list-call, lazy-iterator | 240 | scene `zipper` (4 steps): first with first, second with second, the longer list left over; predict: `zip` with three and two; predict: `list(...)` twice on the same zip; cell: print each owner with their thing | `py_am_10` | predict: how many pairs come out of 4 and 2; choose: what `list(...)` around `zip` does (collects the pairs); choose: the second time you empty the same zip (nothing is left) |
| 3.12 | `ama.recap`<br>Recap | Recall the chapter on one screen. | none | 100 | none | none | none |

### Chapter 4: Intermediate (`int`, 2,750 words)

Whole jobs on one line, and what the line really does.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 4.1 | `int.comprehensions`<br>A new list in one line | Rewrite a loop with an append as one line, with a filter at its end. | list-comprehension, comprehension-filter | 300 | scene `folding` (5 steps): the four-line loop, its pieces moving into one line; anatomy: the finished line; predict: a comprehension with an `if`; cell: from a list of kilos, a list with one kilo more for each | `py_int_01` | predict: a comprehension that drops one value; choose: for each value, which comes first, the filter at the end or the front part? (the filter); spot: the filter that stands in front of `for` |
| 4.2 | `int.dict-comprehensions`<br>A new dict in one line | Build a dict from a range or a list, and walk through its pairs. | dict-comprehension, power, dict-items | 250 | anatomy: a dict comprehension from things to the length of their names; predict: two values that make the same key; predict: `2 ** 3`; cell: turn a dict round, places first | `py_int_02` | predict: a small dict; fill: the sign between key and value (`:`); choose: what `.items()` hands out (pairs) |
| 4.3 | `int.records`<br>One dict for each find | Read and add up one part of many dicts. | list-of-dicts, generator-expression | 260 | scene `cards` (4 steps): a stack of register cards, one key read from each, a total growing; predict: a sum over two cards; spot: `finds['thing']` on the list instead of on one card; cell: add up the kilos of the cards from shelf 2 | `py_int_04`, `py_exp_02` | predict: `finds[0]['thing']`; choose: what leaving out the square brackets inside `sum(...)` changes (no list is made on the way); spot: the line that asks the list for a key |
| 4.4 | `int.defaults`<br>What you may leave out | Give a parameter a value to fall back on, and never a list. | default-argument, mutable-default | 270 | scene `one-list-for-all` (5 steps): the default list is made once, at the `def`, and two calls write into it; before it, predict: the second call, so that the scene explains a surprise; spot: a parameter without a default behind one that has it; cell: `fee(days, per_day=2)` | `py_int_03` | predict: a call with and one without the second value; choose: when a default is worked out (once, when Python runs the `def`); choose: the safe default for a list (`None`, and make the list inside) |
| 4.5 | `int.lambdas`<br>Small functions without a name | Write a one-line function where a tool asks for one. | lambda, function-as-value, conditional-expression | 260 | first the choice alone, in two lines, `slip = ('heavy' if kilos > 20` and `else 'light')`, then a function without a name, then the two together; anatomy: `lambda kilos: kilos * 2`; predict: a function handed over without brackets and called later; spot: `return` inside a lambda; cell: a lambda that says `'heavy'` or `'light'` | `py_int_05`, `py_int_06` | choose: what `fee` without brackets is (the function itself); predict: a lambda call; choose: which value `'heavy' if kilos > 20 else 'light'` gives for 20 |
| 4.6 | `int.map-filter`<br>Every one, or only some | Use `map` and `filter`, and read them as a comprehension. | map, filter | 250 | scene `belt` (5 steps): values pass a gate one by one, some fall off; predict: the kind of what `map` hands back, by `print(type(longer).__name__)` (`map`, not `list`); predict: a `filter`; cell: keep the things with more than four letters | `py_int_05`, `py_int_06` | predict: `list(map(len, ['hat', 'coat']))`; choose: which of the two can make the list shorter (`filter`); choose: the comprehension that does the same |
| 4.7 | `int.sort-key`<br>Sorting by one part | Tell `sorted` what to compare. | sort-key, stable-sort | 250 | scene `key-tags` (4 steps): each card gets a number from the key function, the cards are ordered by it, the numbers go; predict: `sorted(things, key=len)` with a tie; spot: `key=len(left)`, which calls too early; cell: sort finds by kilos, lightest first, and print the things | `py_int_07` | predict: things sorted by length; choose: what comes out, the numbers or the cards (the cards); choose: two cards with the same key (they keep their old order) |
| 4.8 | `int.dict-tools`<br>Asking politely | Ask for a key that may be missing, and copy a dict with one more line. | membership, dict-get, dict-merge | 270 | scene `three-ways` (4 steps): `in`, `.get` with a value to fall back on, and square brackets on the same missing key; predict: the length of the dict after `.get`; cell: print where the trombone is, or `not here`; predict: `{**card, 'hook': 9}` when `hook` is there already | `py_int_08`, `py_mas_01` | predict: `.get` with a missing key; choose: does `.get` add the key? (no); choose: which pair wins when a key comes twice (the last) |
| 4.9 | `int.sets`<br>Who was here on both days | Keep each value once, and compare two groups. | set, set-intersection, set-operations, hashable | 270 | scene `two-circles` (4 steps): two groups, both, either, only the first (drawn with `tile`); predict: `len({'hat', 'hat', 'coat'})`; spot: `seen = {}` used as a set (that is an empty dict, so the line with `.add` stops; `because: stops elsewhere`); cell: the sorted list of owners who came on both days | `py_int_09` | predict: `sorted` of an intersection; choose: how to make an empty set (`set()`); choose: why `sorted` stands around it (a set keeps no order) |
| 4.10 | `int.formatting`<br>Showing numbers nicely | Show a number with two decimals, and say why 0.1 + 0.2 is odd. | format-spec, float-rounding, round | 270 | anatomy: `f'{kilos:.2f} kg'`; predict: `print(0.1 + 0.2 == 0.3)`; predict: `round(2.5)` (2); cell: print a weight with one decimal | `py_int_10` | predict: `f'{3:.2f}'`; choose: what `:.2f` changes (the text that is shown, not the number); choose: how to keep money (whole cents) |
| 4.11 | `int.recap`<br>Recap | Recall the chapter on one screen. | none | 100 | none | none | none |

### Chapter 5: Experienced (`exp`, 2,610 words)

Your own kinds of thing, trouble that you see coming, and a cupboard full of tools.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 5.1 | `exp.classes`<br>A form for every find | Describe a kind of thing once, then make as many as you like. | class, instance, attribute, constructor, self | 380 | anatomy: a class with `__init__` and two attributes; scene `fill-the-form` (5 steps): an empty form, `self` as the form being filled in, two fields written, a name tied to the result; predict: two objects, one changed; spot: `kilos = kilos` where `self.kilos = kilos` was meant (`because: stops elsewhere`); cell: make a `Find` and print its `thing` | `py_exp_01` | choose: what `self` is (the object that is being worked on); predict: an attribute after a change; choose: how many values `Find('hat', 1)` hands over (two, Python adds the object) |
| 5.2 | `exp.methods`<br>What a find can do | Give a class a method, and return the answer to a question. | method | 270 | scene `who-is-asking` (4 steps): the same method on two objects reads two forms; spot: a method without `self`, and the message about 0 arguments and 1 given (`because: stops elsewhere`); predict: a method that returns a comparison; cell: a method `is_heavy` | `py_exp_01` | predict: one method called on two objects; choose: `case.is_heavy` without brackets (the method itself, not its answer); fill: the first parameter of a method (`self`) |
| 5.3 | `exp.display`<br>How a find introduces itself | Choose the words that `print` shows for your object. | dunder-method, repr | 260 | the text says in words what `print` shows for an object with no `__str__` (its class and a place in memory, which changes from run to run, so no output); predict: a list with one find in it, whose class has `__str__` and `__repr__`; scene `asks-by-itself` (3 steps): `print` asks `str`, `str` asks `__str__`; spot: a `__str__` that prints and returns nothing (`because: stops elsewhere`); cell: a `Find` that prints as `hat (1 kg)` | `py_exp_05` | predict: `print` of an object with `__str__`; choose: what `__str__` must do (return a text); choose: which one a list uses for the things in it (`__repr__`) |
| 5.4 | `exp.properties`<br>Methods in disguise | Read a worked-out value without brackets, and write a method that needs no object. | property, static-method | 280 | anatomy: the two lines `@property` and `def fee(self):`. The text says: "Read `@property` as a label on the method below it. Chapter 6 shows what a label does."; predict: a property read before and after its attribute changes; spot: brackets behind a property (`'int' object is not callable`); cell: a static method `tidy(text)` in a class `Tag`, which takes the spaces off both ends. One call is on an object, so the cell fails without `@staticmethod` | `py_exp_06`, `py_exp_07` | choose: when a property is worked out (each time it is read); choose: which parameter a static method lacks (`self`); predict: a property |
| 5.5 | `exp.inheritance`<br>The same, but with a handle | Build a class on another one, and change only what differs. | inheritance, override, super | 270 | scene `look-up` (4 steps): Python looks for a method in the child, then in the parent; predict: an overridden method; spot: a child `__init__` that forgets the parent's (`because: stops elsewhere`); cell: a class `Umbrella` built on `Find` with one more method, called twice, so that changing the field shows | `py_exp_03` | choose: where Python looks first (in the child); predict: a method that only the parent has; choose: what `super().__init__(...)` does (runs the parent's version on this object) |
| 5.6 | `exp.exceptions`<br>Trouble you see coming | Catch the error you expect, and only that one. | try-except, raise | 320 | scene `jump` (5 steps): a line stops, the rest of the `try` block is skipped, `except` runs, the program goes on; predict: which lines print; spot: an `except` that names another error (`because: stops elsewhere`); cell: three texts, one of them vague; the program goes on after it | `py_exp_04` | predict: the output when the first line of the `try` stops; choose: why `except:` with no name is a bad habit (it hides mistakes you did not expect); choose: when the lines after the stopped one run (never) |
| 5.7 | `exp.counter`<br>The counter on the counter | Fetch a tool from a module, and count how often each value comes up. | import, module, counter | 250 | anatomy: `from collections import Counter`; predict: a Counter asked for something it never saw (0); spot: a tool used above its `import`; cell: count the colours of a day's umbrellas and print the most common one | `py_exp_09` | choose: after `from collections import Counter`, which name can you use? (`Counter`, not `collections`); predict: one count; choose: a Counter and a missing key (0, no error) |
| 5.8 | `exp.grouping`<br>A shelf for each colour | Sort things into groups without making each group first. | defaultdict | 240 | scene `new-shelf` (5 steps): a missing key gets an empty list, the thing goes in, the next one finds the list there; predict: `len` after reading a missing key (reading adds it); cell: group finds by their first letter | `py_exp_10` | predict: a group; choose: what `defaultdict(list)` puts behind a new key (an empty list); choose: the same with a plain dict (`KeyError`) |
| 5.9 | `exp.enumerate`<br>Numbers on the hooks | Get each value with its position, and build a longer job from small steps. | enumerate | 240 | scene `hooks` (4 steps): positions handed out beside the values; predict: `start=1`; spot: pairs unpacked the wrong way round (`because: wrong result`); cell: print a numbered list of three finds | `py_exp_08`, `py_mas_01` | predict: the first pair; choose: the number of the first pair (0, unless you say `start=1`); choose: the order of steps for a numbered list, heaviest first (sort, then number) |
| 5.10 | `exp.recap`<br>Recap | Recall the chapter on one screen. | none | 100 | none | none | none |

### Chapter 6: Master (`mas`, 2,480 words)

Functions that call themselves, wait, remember and wrap each other. In the middle stands one restful section, `mas.small-classes`, before the three that lean on each other: closure, star arguments, decorator.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 6.1 | `mas.recursion`<br>A suitcase in a suitcase | Write a function that calls itself and is sure to stop. | recursion, base-case, isinstance | 330 | scene `unpack` (6 steps): a list inside a list, a call for each inner case, the answers coming back up; predict: the number of hats in a nested list; spot: the version with no way to stop (`RecursionError`); cell: count the things in a nested list | `py_mas_02` | choose: what a function that calls itself needs first (a case that it answers at once); predict: a small nested sum; spot: the call that does not get smaller |
| 6.2 | `mas.memo`<br>Never work it out twice | Keep answers in a dict, and look there first. | memoisation, module-level | 300 | scene `notebook` (5 steps): asked, not found, worked out, written down, found the second time; predict: how often `working` is printed for the same question; spot: the dict made inside the function (`because: wrong result`); cell: ways to climb the stairs to the balcony, 1 or 3 steps at a time | `py_mas_06`, `py_mas_10` | choose: where the dict must be made (outside the function); predict: the second call; choose: what the second call skips (the work: the answer is read from the dict) |
| 6.3 | `mas.generators`<br>One at a time, please | Write a function that hands out values one by one and waits in between. | generator, next-value | 320 | scene `hand-out` (6 steps): the call makes a generator and runs nothing, each request runs up to the next `yield`; predict: the order of `made` and `first`; predict: `list` twice on one generator; cell: a generator that hands out shelf numbers by twos | `py_mas_03` | choose: when the first line of a generator runs (when a value is asked for); predict: `list` of a small generator; choose: what the second `list` finds (nothing) |
| 6.4 | `mas.small-classes`<br>Forms that fill themselves in | Make a small class with named fields in a few lines. | namedtuple, dataclass, annotation | 300 | anatomy: a `@dataclass` with two fields, a label once more, as in `exp.properties`; predict: `print` of a dataclass object; spot: a namedtuple field changed; predict: a text handed over where the note says `int` (it is accepted: the note is not checked); cell: a dataclass `Ticket` with two fields | `py_mas_08`, `py_mas_09` | choose: which of the two can be changed afterwards (the dataclass, unless it is frozen); choose: does Python check that `kilos` is an int? (no; `@dataclass` only uses the line to know that there is a field); predict: one field |
| 6.5 | `mas.closures`<br>A function with a pocket | Return a function that remembers something from the call that made it. | closure, nonlocal | 310 | scene `pocket` (5 steps): the outer call ends, the inner function keeps the name it uses; predict: two ticket machines with their own numbers; spot: `+=` without `nonlocal` (`UnboundLocalError`); cell: a machine that hands out numbers from a start you choose, in steps of 10 | `py_mas_07` | predict: the third call; choose: when `nonlocal` is needed (to tie the outer name to something new, not to read it); choose: does the pocket hold a copy? (no, the name itself is looked up at the call) |
| 6.6 | `mas.star-arguments`<br>However many come | Accept any number of arguments and pass them on. | star-arguments | 210 | anatomy: `def show(*things, **notes):`; predict: what lands in `things`; predict: a list spread out with `*`; cell: a function that adds up as many weights as you give it | `py_mas_04` | choose: what kind `things` is (a tuple); predict: `len(things)`; choose: where `place=3` ends up (in the dict `notes`) |
| 6.7 | `mas.decorators`<br>Gift wrapping | Wrap a function in another one, and read `@` as what it is. | decorator, wraps | 320 | the text opens with the labels the reader has seen, `@property` and `@dataclass`, and shows the long way, `ask = polite(ask)`, before the `@`; scene `wrap` (5 steps): a function goes in, a new one comes out, the old name is tied to the new one, a call runs through both; anatomy: `@polite` above a `def`; predict: the order of the printed lines (the decorator's own line comes first and once, at the `def`); spot: a wrapper that forgets to return the answer; cell: a decorator that adds `!` to a text, used on two functions | `py_mas_04` | choose: what `@polite` above `def ask` is short for (`ask = polite(ask)`); predict: a decorated call; choose: what `@cache` from functools does (keeps the answers for you) |
| 6.8 | `mas.reduce`<br>From many to one | Fold a list into one value, two at a time. | reduce | 200 | scene `fold` (4 steps): the first two, the answer with the third, the answer with the fourth; predict: a `reduce` that keeps the longer word; cell: multiply a list of numbers | `py_mas_05` | predict: a small `reduce`; choose: what the first parameter holds (the answer so far); choose: when to use `sum` instead (to add up numbers) |
| 6.9 | `mas.recap`<br>Recap | Recall the chapter on one screen, and say goodbye to the book. | none | 190 | none | none | none |

## 4. Every question has a home

Checked by script against the `assumes` lists of `concepts.json`: 50 questions, 0 concepts without a home, 0 homes in a later chapter than the question's tier. Three concepts come after the "Read more" section of their question, but not after its tier: `task-words` for `py_intro_03`, `task-given` for `py_intro_05`, and `decorator` for `py_mas_09`, where `mas.small-classes` calls `@dataclass` a label and links ahead. The bold section is the "Read more" home (`for` in `book.json`, B65); each question has exactly one.

| Question | Read more | Concepts and their homes |
|---|---|---|
| `py_intro_01` | **`beg.variables`** | task-words, variable, name, initialisation (`beg.variables`); string-literal (`beg.printing`) |
| `py_intro_02` | **`intro.lists`** | task-words, name, initialisation (`beg.variables`); list (`intro.lists`); string-literal (`beg.printing`) |
| `py_intro_03` | **`beg.printing`** | task-words (`beg.variables`); print, string-literal (`beg.printing`) |
| `py_intro_04` | **`beg.math`** | task-words, initialisation, variable-use (`beg.variables`); number (`beg.types`); line-end (`beg.printing`); arithmetic-operator (`beg.math`) |
| `py_intro_05` | **`beg.decisions`** | task-given (`intro.calls`); variable-use (`beg.variables`); if-statement, comparison, indentation (`beg.decisions`); print, string-literal (`beg.printing`) |
| `py_intro_06` | **`intro.dicts`** | task-words, name, initialisation (`beg.variables`); dict (`intro.dicts`); string-literal (`beg.printing`); number (`beg.types`) |
| `py_intro_07` | **`intro.text`** | task-words, name, initialisation (`beg.variables`); string-literal (`beg.printing`); concatenation (`intro.text`) |
| `py_intro_08` | **`intro.calls`** | task-given, length, return-value (`intro.calls`); task-words, variable-use, initialisation (`beg.variables`); list (`intro.lists`) |
| `py_intro_09` | **`intro.conversions`** | task-words, initialisation (`beg.variables`); string-literal (`beg.printing`); text-vs-number (`beg.types`); type-conversion (`intro.conversions`); return-value (`intro.calls`) |
| `py_intro_10` | **`intro.truth`** | task-words, name, initialisation (`beg.variables`); bool (`intro.truth`) |
| `py_am_01` | **`ama.for`** | task-given (`intro.calls`); list (`intro.lists`); for-loop (`ama.for`); indentation (`beg.decisions`); variable-use (`beg.variables`); print (`beg.printing`) |
| `py_am_02` | **`ama.functions`** | function, parameter (`ama.functions`); return-value (`intro.calls`); indentation (`beg.decisions`); arithmetic-operator (`beg.math`) |
| `py_am_03` | **`ama.tuples`** | task-given (`intro.calls`); tuple, unpacking (`ama.tuples`); name, initialisation (`beg.variables`); line-end (`beg.printing`) |
| `py_am_04` | **`ama.while`** | task-given (`intro.calls`); while-loop, loop-counter (`ama.while`); comparison, indentation (`beg.decisions`); empty-list, dot-operator, list-append (`ama.methods`); compound-assignment (`beg.changing`); range (`ama.for`) |
| `py_am_05` | **`ama.fstrings`** | function, parameter (`ama.functions`); return-value (`intro.calls`); indentation (`beg.decisions`); f-string (`ama.fstrings`) |
| `py_am_06` | **`ama.totals`** | task-given, return-value (`intro.calls`); list (`intro.lists`); iterable (`ama.for`); sum (`ama.totals`); initialisation (`beg.variables`) |
| `py_am_07` | **`ama.totals`** | task-given (`intro.calls`); list (`intro.lists`); sorted, reverse-sort, keyword-argument (`ama.totals`); bool (`intro.truth`) |
| `py_am_08` | **`ama.methods`** | task-given, return-value (`intro.calls`); list (`intro.lists`); string-literal (`beg.printing`); dot-operator, list-count (`ama.methods`) |
| `py_am_09` | **`ama.strings`** | task-given, return-value (`intro.calls`); list (`intro.lists`); string-literal (`beg.printing`); dot-operator (`ama.methods`); string-split (`ama.strings`) |
| `py_am_10` | **`ama.zip`** | task-given (`intro.calls`); list (`intro.lists`); tuple (`ama.tuples`); zip, list-call (`ama.zip`); iterable (`ama.for`) |
| `py_int_01` | **`int.comprehensions`** | task-given (`intro.calls`); list (`intro.lists`); list-comprehension, comprehension-filter (`int.comprehensions`); comparison (`beg.decisions`) |
| `py_int_02` | **`int.dict-comprehensions`** | task-given (`intro.calls`); dict (`intro.dicts`); dict-comprehension, power (`int.dict-comprehensions`); range (`ama.for`); arithmetic-operator (`beg.math`) |
| `py_int_03` | **`int.defaults`** | function, parameter (`ama.functions`); default-argument (`int.defaults`); return-value (`intro.calls`); float (`beg.types`); parentheses, arithmetic-operator (`beg.math`) |
| `py_int_04` | **`int.records`** | task-given (`intro.calls`); list (`intro.lists`); dict, dict-lookup (`intro.dicts`); sum (`ama.totals`); generator-expression (`int.records`) |
| `py_int_05` | **`int.map-filter`** | task-given (`intro.calls`); list (`intro.lists`); filter (`int.map-filter`); lambda (`int.lambdas`); remainder (`intro.division`); equality (`beg.decisions`); list-call (`ama.zip`) |
| `py_int_06` | **`int.map-filter`** | task-given (`intro.calls`); list (`intro.lists`); map (`int.map-filter`); lambda (`int.lambdas`); arithmetic-operator (`beg.math`); list-call (`ama.zip`) |
| `py_int_07` | **`int.sort-key`** | list (`intro.lists`); dict, dict-lookup (`intro.dicts`); sorted, keyword-argument (`ama.totals`); sort-key (`int.sort-key`); lambda (`int.lambdas`) |
| `py_int_08` | **`int.dict-tools`** | task-given (`intro.calls`); dict, dict-lookup, missing-key (`intro.dicts`); dot-operator (`ama.methods`); dict-get (`int.dict-tools`) |
| `py_int_09` | **`int.sets`** | task-given (`intro.calls`); set, set-intersection (`int.sets`); list (`intro.lists`); sorted (`ama.totals`) |
| `py_int_10` | **`int.formatting`** | task-given (`intro.calls`); f-string (`ama.fstrings`); format-spec (`int.formatting`); variable-use (`beg.variables`); string-literal (`beg.printing`) |
| `py_exp_01` | **`exp.methods`** | class, constructor, self, attribute (`exp.classes`); method (`exp.methods`); parameter (`ama.functions`); return-value (`intro.calls`); equality (`beg.decisions`); comparison-result, bool (`intro.truth`) |
| `py_exp_02` | **`int.records`** | list (`intro.lists`); dict, dict-lookup (`intro.dicts`); sum (`ama.totals`); generator-expression (`int.records`); comprehension-filter (`int.comprehensions`); equality (`beg.decisions`) |
| `py_exp_03` | **`exp.inheritance`** | task-given, return-value (`intro.calls`); class, self (`exp.classes`); inheritance (`exp.inheritance`); method (`exp.methods`); bool (`intro.truth`) |
| `py_exp_04` | **`exp.exceptions`** | function, parameter (`ama.functions`); return-value (`intro.calls`); indentation (`beg.decisions`); division (`beg.math`); none-value (`intro.branches`); exception (`beg.errors`); try-except (`exp.exceptions`) |
| `py_exp_05` | **`exp.display`** | parameter (`ama.functions`); class, constructor, self, attribute, instance (`exp.classes`); dunder-method (`exp.display`); return-value (`intro.calls`); f-string (`ama.fstrings`) |
| `py_exp_06` | **`exp.properties`** | parameter (`ama.functions`); class, constructor, self, attribute (`exp.classes`); property (`exp.properties`); return-value (`intro.calls`); float (`beg.types`); arithmetic-operator (`beg.math`) |
| `py_exp_07` | **`exp.properties`** | class (`exp.classes`); dot-operator (`ama.methods`); static-method (`exp.properties`); parameter (`ama.functions`); return-value (`intro.calls`); arithmetic-operator (`beg.math`) |
| `py_exp_08` | **`exp.enumerate`** | task-given (`intro.calls`); list, index (`intro.lists`); tuple (`ama.tuples`); enumerate (`exp.enumerate`); list-call (`ama.zip`) |
| `py_exp_09` | **`exp.counter`** | import, counter (`exp.counter`); list (`intro.lists`); iterable (`ama.for`); dict (`intro.dicts`) |
| `py_exp_10` | **`exp.grouping`** | task-given (`intro.calls`); list (`intro.lists`); import (`exp.counter`); dict, missing-key, dict-store (`intro.dicts`); defaultdict (`exp.grouping`); for-loop (`ama.for`); indentation (`beg.decisions`); compound-assignment (`beg.changing`) |
| `py_mas_01` | **`exp.enumerate`** | function, parameter (`ama.functions`); sorted, reverse-sort (`ama.totals`); sort-key (`int.sort-key`); lambda (`int.lambdas`); list-comprehension (`int.comprehensions`); unpacking (`ama.tuples`); enumerate (`exp.enumerate`); dict-merge (`int.dict-tools`) |
| `py_mas_02` | **`mas.recursion`** | function, parameter (`ama.functions`); return-value (`intro.calls`); recursion (`mas.recursion`); if-statement, comparison (`beg.decisions`); arithmetic-operator (`beg.math`) |
| `py_mas_03` | **`mas.generators`** | function, parameter (`ama.functions`); generator (`mas.generators`); for-loop, range (`ama.for`); list-call (`ama.zip`); arithmetic-operator (`beg.math`) |
| `py_mas_04` | **`mas.decorators`** | function, parameter (`ama.functions`); return-value (`intro.calls`); function-as-value (`int.lambdas`); closure (`mas.closures`); decorator (`mas.decorators`); star-arguments (`mas.star-arguments`); arithmetic-operator (`beg.math`) |
| `py_mas_05` | **`mas.reduce`** | import (`exp.counter`); list (`intro.lists`); lambda, function-as-value (`int.lambdas`); reduce (`mas.reduce`); arithmetic-operator (`beg.math`) |
| `py_mas_06` | **`mas.memo`** | function, parameter (`ama.functions`); return-value (`intro.calls`); memoisation, module-level (`mas.memo`); dict, dict-lookup, dict-store (`intro.dicts`); membership (`int.dict-tools`); if-statement (`beg.decisions`) |
| `py_mas_07` | **`mas.closures`** | function (`ama.functions`); return-value (`intro.calls`); function-as-value (`int.lambdas`); closure, nonlocal (`mas.closures`); compound-assignment (`beg.changing`); list (`intro.lists`) |
| `py_mas_08` | **`mas.small-classes`** | import (`exp.counter`); string-literal (`beg.printing`); namedtuple (`mas.small-classes`); instance, attribute (`exp.classes`); list (`intro.lists`) |
| `py_mas_09` | **`mas.small-classes`** | import (`exp.counter`); class, instance, attribute (`exp.classes`); decorator (`mas.decorators`); dataclass, annotation (`mas.small-classes`); list (`intro.lists`) |
| `py_mas_10` | **`mas.memo`** | function, parameter (`ama.functions`); recursion (`mas.recursion`); memoisation, module-level (`mas.memo`); membership (`int.dict-tools`); dict-lookup, dict-store (`intro.dicts`); if-statement, comparison (`beg.decisions`) |

Four choices that are not the first concept of the row: `py_intro_04` opens `beg.math` (the question is a sum), `py_intro_05` opens `beg.decisions` and not `intro.branches`, `py_exp_02` shares `int.records` with `py_int_04`, and `py_mas_01` opens `exp.enumerate`, whose last part builds a longer job from small steps.

## 5. The term list

135 entries. "Also" lists the concept ids that are folded into an entry. The same list is `terms.json`. A writer who needs another term asks the integrator (B61).

| Section | Entries, and what is folded into them |
|---|---|
| `beg.program` | `program`; `run-order`; `interpreter` |
| `beg.printing` | `print`; `string-literal` (also quote-kinds); `line-end` |
| `beg.variables` | `variable`; `initialisation`; `name`; `variable-use`; `task-words` (also task-given @ intro.calls); `keyword` |
| `beg.changing` | `assignment` (also compound-assignment); `comment` |
| `beg.math` | `arithmetic-operator`; `division`; `precedence` (also parentheses); `expression` |
| `beg.types` | `number`; `float` (also float-rounding @ int.formatting); `text-vs-number`; `type` (also isinstance @ mas.recursion) |
| `beg.decisions` | `condition` (also truthiness @ intro.branches); `comparison` (also equality, chained-comparison @ intro.truth); `if-statement` (also else-branch, elif @ intro.branches); `indentation` |
| `beg.errors` | `error-message` (also traceback); `syntax-error`; `exception` |
| `intro.lists` | `list` (also list-store, empty-list @ ama.methods); `index` (also negative-index, out-of-range) |
| `intro.calls` | `function-call`; `argument`; `return-value` (also missing-return @ ama.functions); `length` |
| `intro.dicts` | `dict` (also dict-lookup, dict-store, dict-items @ int.dict-comprehensions); `missing-key` |
| `intro.text` | `concatenation`; `newline` |
| `intro.conversions` | `type-conversion` |
| `intro.division` | `floor-division`; `remainder` |
| `intro.truth` | `bool` (also comparison-result); `logical-operators` |
| `intro.branches` | `none-value` |
| `ama.for` | `for-loop`; `iterable`; `range`; `off-by-one`; `running-total` |
| `ama.methods` | `dot-operator`; `list-append`; `list-count`; `in-place` |
| `ama.while` | `while-loop` (also loop-counter); `endless-loop`; `break` |
| `ama.sharing` | `alias` (also passing-objects @ ama.frames); `mutable`; `list-copy`; `identity` |
| `ama.functions` | `function`; `parameter` |
| `ama.frames` | `local-name`; `call-stack` |
| `ama.tuples` | `tuple`; `unpacking` |
| `ama.fstrings` | `f-string` |
| `ama.strings` | `string-split`; `string-join`; `slice`; `string-methods`; `immutable` |
| `ama.totals` | `sum`; `sorted` (also reverse-sort); `keyword-argument`; `min-max` |
| `ama.zip` | `zip`; `lazy-iterator` (also list-call) |
| `int.comprehensions` | `list-comprehension` (also comprehension-filter) |
| `int.dict-comprehensions` | `dict-comprehension`; `power` |
| `int.records` | `list-of-dicts`; `generator-expression` |
| `int.defaults` | `default-argument` (also mutable-default) |
| `int.lambdas` | `lambda`; `function-as-value`; `conditional-expression` |
| `int.map-filter` | `map`; `filter` |
| `int.sort-key` | `sort-key`; `stable-sort` |
| `int.dict-tools` | `membership`; `dict-get`; `dict-merge` |
| `int.sets` | `set`; `set-intersection` (also set-operations); `hashable` |
| `int.formatting` | `format-spec`; `round` |
| `exp.classes` | `class`; `instance`; `attribute`; `constructor`; `self` |
| `exp.methods` | `method` |
| `exp.display` | `dunder-method`; `repr` |
| `exp.properties` | `property`; `static-method` |
| `exp.inheritance` | `inheritance`; `override`; `super` |
| `exp.exceptions` | `try-except`; `raise` |
| `exp.counter` | `import`; `module`; `counter` |
| `exp.grouping` | `defaultdict` |
| `exp.enumerate` | `enumerate` |
| `mas.recursion` | `recursion`; `base-case` |
| `mas.memo` | `memoisation`; `module-level` |
| `mas.generators` | `generator`; `next-value` |
| `mas.closures` | `closure`; `nonlocal` |
| `mas.star-arguments` | `star-arguments` |
| `mas.decorators` | `decorator`; `wraps` |
| `mas.reduce` | `reduce` |
| `mas.small-classes` | `namedtuple`; `dataclass`; `annotation` |

**The sixteen entries that exist** (`glossary/python/beg.md`) keep their ids and have their sections already. Writer 1 then goes through them:

- `variable`, `initialisation`, `variable-use`, `assignment` speak of a box. They are read beside the book and beside the tier pages, so they must be true for both. `variable` begins: "A name for a value. The exercises draw it as a box with a label, the book as a tag." Writer 1 rewrites these four.
- `error-message` says to read the last line first. Keep that.
- Five aliases move to an entry of their own: `new line` to `newline`, `SyntaxError` to `syntax-error`, `sum` to `sum`, `type` to `type`, `set` to `set`. Tasks also use "set" for "store a value", so the entry `set` names that meaning in its last sentence and lists `task-words` under `see`.

**`common_words`** in `book.json` are everyday words that are also terms (B11): type, name, list, set, map, filter, class, sum, number, comment, copy, counter, length, index, object, method, module, digit, digits. Reviewers approve the list. `function` and `key` are not on it: say "tool" and "label" before their sections.

**Examples** follow the form of the present entries: `print(x)   # value`. For Python the gate of B45 reads that form.

## 6. What Python books get wrong

This replaces the table in BOOK-CPP.md 8.4, point 8. The other seven points of that checklist hold, with "Python 3.14 as the documentation says" for "C++17 as the standard says". Where a row says *doc*, the claim was read on docs.python.org/3.14 on 26 Dec 2026, on the page named; the snippets were run on CPython 3.14.4.

| # | Section | Often written | Say instead | Proof |
|---|---|---|---|---|
| 1 | `beg.variables` | A variable is a box that holds a value. | A name leads to a thing. Two names can lead to the same one, and `=` never copies. | `b = a` for a list, then `a is b`: `True`. doc: reference/executionmodel ("Names refer to objects"), faq/programming |
| 2 | `beg.program` | Python reads and runs one line at a time, so a typo in the last line shows up last. | It reads the whole text first. After a `SyntaxError` nothing has run. | `print('one')` above `print('two` prints nothing. doc: tutorial/errors |
| 3 | `beg.program` | Python is not compiled. | CPython turns the text into an inner form (bytecode) and runs that. Say "Python reads your text", and leave it there. | doc: glossary, "bytecode" and "interpreted" |
| 4 | `beg.program` | Python is named after the snake. | After Monty Python's Flying Circus. | doc: faq/general |
| 5 | `beg.math` | `/` gives a decimal only when it has to. | `/` always gives a float: `6 / 3` is `2.0`. | doc: tutorial/introduction |
| 6 | `intro.division` | `//` cuts off what is behind the point. | It rounds down. Below zero that differs: `-7 // 2` is `-4`, while `int(-3.5)` is `-3`. | doc: library/stdtypes ("rounded towards minus infinity") |
| 7 | `intro.conversions` | `int()` rounds. | It cuts towards zero: `int(7.9)` is 7, `int(-2.7)` is -2. | doc: library/functions, `int` |
| 8 | `intro.conversions` | `int()` turns any number in quotes into a whole number. | The text must be a whole number. `int('7.9')` stops with a `ValueError`; use `float` first. | run |
| 9 | `int.formatting` | `round(2.5)` is 3. | It is 2. On a tie `round` goes to the even neighbour. | `round(2.5), round(3.5)`: `2 4`. doc: library/functions, `round` |
| 10 | `int.formatting` | `0.1 + 0.2` shows a bug in Python. | Most decimals have no exact form in binary, in any language that uses the hardware's floats. Compare rounded values, count money in whole cents. | `0.1 + 0.2 == 0.3`: `False`. doc: tutorial/floatingpoint |
| 11 | `int.formatting` | `:.2f` rounds the number. | It makes a text with two decimals. The number stays as it is. | `x = 2.345; f'{x:.2f}'; x` |
| 12 | `intro.branches` | `bool('False')` is `False`. | Every text that is not empty counts as true, also `'False'` and a single space. | run. doc: library/stdtypes, truth value testing |
| 13 | `intro.branches` | `and` and `or` give `True` or `False`. | They hand back one of the two values: `3 and 5` is 5, `0 or 'x'` is `'x'`. Inside an `if` that makes no difference. | doc: library/stdtypes |
| 14 | `intro.branches` | `if colour == 'red' or 'blue'` asks for two colours. | It is always true, because `'blue'` alone counts as true. Write both comparisons, or `in ('red', 'blue')`. | run |
| 15 | `ama.sharing` | `is` is the friendly spelling of `==`. | `is` asks whether two names lead to one thing. Use it for `None`. For numbers and texts it may say yes or no as Python likes, and warns. | `x is 5`: `SyntaxWarning`; `257 is int('257')` by two names: `False`. doc: faq/programming, identity tests |
| 16 | `ama.sharing` | `+=` is always short for `x = x + ...`. | For numbers and texts, yes. A list is changed itself, so its other names see it. `b = b + [1]` makes a new list. | doc: reference/simple_stmts ("performed in-place") |
| 17 | `ama.sharing` | `list(x)` copies everything. | It copies one layer. Lists inside are shared. | `a = [[1]]; b = list(a); b[0].append(2); a`: `[[1, 2]]` |
| 18 | `ama.frames` | Python passes by value. Or: Python passes by reference. | Neither. The parameter becomes one more name for the thing you handed over. Tying it to something new changes nothing for you; changing the thing does. | doc: faq/programming ("passed by assignment") |
| 19 | `ama.for` | `range(1, 5)` includes 5. | It stops before 5. | doc: tutorial/controlflow ("never part of the generated sequence") |
| 20 | `ama.for` | `range` makes a list. | It is a small thing that knows its start and stop. `list(range(3))` makes the list. | `isinstance(range(3), list)`: `False`. doc: library/functions |
| 21 | `ama.for` | You can take things out of a list while you loop over it. | The loop then skips some. Build a new list, or walk over a copy. | removing 2 in a loop over `[1, 2, 2, 3]` leaves `[1, 2, 3]`. doc: tutorial/controlflow |
| 22 | `ama.methods`, `ama.totals` | `x = x.append(y)`, `x = x.sort()`. | Methods that change a list hand back `None`. `sorted(x)` gives a new list and leaves the old one alone. | doc: tutorial/datastructures, library/stdtypes |
| 23 | `ama.functions` | A function without `return` returns nothing. | It gives back `None`. That is a value, and you can print it. | doc: tutorial/controlflow |
| 24 | `ama.tuples` | The round brackets make a tuple. | The comma does. `(5)` is the number 5, `(5,)` and `5,` are tuples. | doc: library/stdtypes, tuples |
| 25 | `ama.tuples` | A tuple can never change. | Its places cannot get other things. A list that stands in one can still grow. | `t = ('a', [1]); t[1].append(2)` works. doc: reference/datamodel |
| 26 | `ama.strings` | `.upper()` turns the text into capitals. | It gives back a new text. The old one is as it was. | doc: library/stdtypes ("Return a copy") |
| 27 | `ama.strings` | `.rstrip('.txt')` takes off the ending. | It takes off any of these characters: `'INV-text.txt'` becomes `INV-te`. Use `.removesuffix('.txt')` (3.9). | doc: library/stdtypes ("not a prefix") |
| 28 | `ama.zip` | `zip` complains about lists of different length. | It stops at the shorter one and says nothing, unless you write `strict=True` (3.10). | doc: library/functions, `zip` |
| 29 | `ama.zip`, `int.map-filter` | `zip`, `map` and `filter` give a list. | They hand out values one by one, once. The second `list(...)` on the same one is empty. | `m = map(str, [1, 2]); list(m), list(m)`: `['1', '2'] []` |
| 30 | `int.defaults` | A default is worked out at each call. | Once, when Python runs the `def`. So all calls share a default list. | `def f(x, seen=[])`: `[1]`, then `[1, 2]`. doc: tutorial/controlflow, reference/compound_stmts |
| 31 | `int.lambdas` | A lambda is a faster kind of function. | It is an ordinary function that holds one expression. | doc: reference/expressions, lambdas |
| 32 | `int.dict-tools` | Dicts have no order. | They keep the order in which keys were added, guaranteed since 3.7. Writing to an old key does not move it. | doc: library/stdtypes |
| 33 | `int.dict-tools` | `.get(key, 0)` puts the key in the dict. | It only answers. The dict stays as it was. | doc: library/stdtypes |
| 34 | `int.sets` | `{}` is an empty set. | It is an empty dict. An empty set is `set()`. | `type({})`: `<class 'dict'>` |
| 35 | `int.sets` | A set keeps its order, or sorts itself. | It has no order that you can count on. The order of texts can change from one run to the next. | doc: library/stdtypes ("unordered collection") |
| 36 | `exp.classes` | `__init__` makes the object. | The object is there already when `__init__` runs. It fills the object in. | doc: reference/datamodel ("Called after the instance has been created") |
| 37 | `exp.classes` | `self` is a word of the language. | It is an ordinary name that everybody uses for the first parameter. | doc: tutorial/classes ("nothing more than a convention") |
| 38 | `exp.classes` | A name with an underscore in front is private. | It is a request: please leave this alone. Python lets you in. | doc: tutorial/classes, private variables |
| 39 | `exp.display` | `__str__` decides how an object looks everywhere. | A list shows the things in it by `__repr__`. | `print([x])` for a class with only `__str__`: `[<__main__...` |
| 40 | `exp.properties` | A property stores its value. | It is worked out each time you read it. | run |
| 41 | `exp.inheritance` | `super()` is the parent. | It reaches the next class in line. With one parent, that is the parent. | doc: library/functions, `super` ("parent or sibling") |
| 42 | `exp.exceptions` | `except:` catches errors, so it makes a program safe. | It catches everything, also the signal that somebody wants to stop the program, and it hides your own slips. Name the error. | doc: tutorial/errors, reference/compound_stmts |
| 43 | `exp.counter` | A Counter stops with a `KeyError` like a dict. | It answers 0 for what it never saw, and does not add it. | doc: library/collections |
| 44 | `exp.grouping` | A defaultdict fills in keys whenever you ask. | Only with square brackets. Reading that way does add the key. `.get` gives `None` and adds nothing. | `d.get('q')`, `len(d)`: 0; `d['q']`, `len(d)`: 1. doc: library/collections |
| 45 | `mas.recursion` | Python allows 1,000 calls inside each other. | There is a limit, and it can differ. 1,000 is the usual setting. Do not print the depth. | doc: library/sys |
| 46 | `mas.memo` | `lru_cache` keeps every answer. | It keeps the last 128 unless you say otherwise. `cache` (3.9) keeps all. | doc: library/functools |
| 47 | `mas.generators` | Calling a generator function runs it. | The call only makes the generator. The first line runs when the first value is asked for. | `made` is printed before `start`. doc: reference/expressions, yield |
| 48 | `mas.closures` | A closure copies the value it needs. | It keeps the name, and looks at it when it is called. | `[lambda: n for n in range(3)]`: every one gives 2. doc: faq/programming |
| 49 | `mas.closures` | An inner function needs `nonlocal` to see an outer name. | Only to tie that name to something new. Reading works without it. | doc: reference/simple_stmts |
| 50 | `mas.small-classes` | `kilos: int` makes sure that `kilos` is an int. | Python does not check it while running. It is a note for people and tools. In a dataclass the note makes the field: without it there is no field, and no error. | `Ticket('two')` is accepted. With `kilos = 0` and no note, `Ticket('hat')` prints `Ticket(thing='hat')`, and `Ticket('hat', 3)` is a `TypeError`. doc: library/typing ("does not enforce"), library/dataclasses |
| 51 | `mas.small-classes` | A dataclass cannot be changed. | It can, unless you write `@dataclass(frozen=True)`. A namedtuple cannot. | doc: library/dataclasses |
| 52 | `ama.totals` | `sum`, `list` or `max` is a good name for a value. | Python allows it, and the tool of that name is gone for the rest of the program. `list(...)` is this book's way to copy, so this one hurts. | `sum = 5`, then `sum([1, 2])`: `TypeError: 'int' object is not callable` |
| 53 | `ama.totals` | `sorted` puts numbers in order, also when they are texts. | Texts go letter by letter: `sorted(['10', '9'])` is `['10', '9']`. Texts and numbers together are a `TypeError`. | run |
| 54 | `ama.strings` | `split()` is short for `split(' ')`. | Two blanks in a row: `split()` gives `['hat', 'coat']`, `split(' ')` gives `['hat', '', 'coat']`. | run. doc: library/stdtypes |
| 55 | `ama.sharing` | `[[0] * 2] * 2` makes two rows. | It is one inner list, twice. A change in one row shows in the other. | set `[0][0]` to 1: `[[1, 0], [1, 0]]`. doc: faq/programming |
| 56 | `int.dict-tools` | A loop over a dict gives its values, and you may add keys on the way. | It gives the keys. Adding one inside the loop stops the program. | `RuntimeError: dictionary changed size during iteration` |
| 57 | `exp.classes` | A list written in the class body belongs to each object. | All objects share it. Make the list in `__init__`. | `a.notes.append('x')`, then `b.notes`: `['x']`. doc: tutorial/classes |
| 58 | `mas.small-classes` | `things: list = []` gives each dataclass object an empty list. | Python refuses it. Write `field(default_factory=list)`. | `ValueError: mutable default`. doc: library/dataclasses |
| 59 | `mas.recursion` | `isinstance(x, int)` finds the numbers only. | `True` and `False` pass too. Leave them out of the nested list. | `isinstance(True, int)`: `True` |
| 60 | `mas.reduce` | `reduce` is there like `sum`. | It has to be fetched: `from functools import reduce`. | `NameError` without it |
| 61 | `exp.counter` | `from collections import Counter` lets you write `collections.Counter`. | It ties the name `Counter` only. | `NameError: name 'collections' is not defined` |
| 62 | `intro.division` | `%` gives the same everywhere. | In Python `-7 % 2` is 1, in JavaScript it is -1. The two books must not contradict each other: each says "in this language". | run |

## 7. The world of examples

**The cloakroom of a small theatre in Little Wending.** Coats, hats and umbrellas come in, get a tag, stand on a shelf and are written in a register. After the show somebody comes for them, or nobody does. What is left behind stays, for a small fee a day. That is a list, a dict, a tuple, a loop and a class before anyone has said "data". A `Find` is something that was found under the seats. None of these people, places or running jokes occurs in the C++ book, the tier pages, the exams, the lessons, the 50 questions or the plans of the other books (searched on 27 Dec 2026). The lost property office of a railway belongs to the SQL book.

| Who | What they are for |
|---|---|
| Mrs Thimble | has run the cloakroom for thirty years and writes everything down. She is right, and never cross. |
| Pip | the new helper, who fetches things and asks what the reader would ask. On the last page Pip learns that `pip` is also the name of the tool that fetches extra packages. Not a word about it before. |
| Mr Bellows | the stage manager. His announcements are in capitals (`.upper()`). |
| Monty | the tortoise. His owner is `None`. The language is named after Monty Python, and the tortoise was here first. |
| Olive, Hugo, Maud, Ravi, Ingrid, Tomas | people who have left something behind |

| Thing | Idea it carries |
|---|---|
| a tag on a string | a name (PY10) |
| the shelf | a list; the numbered hooks for the coats are `enumerate` |
| the register | a dict; one card in it is a record |
| the claim ticket | a tuple: nobody may change it |
| the blank form and the filled-in form | class and object |
| gift wrapping | a decorator: the same thing, with something around it |
| a pocket | a closure: the function takes a name along |
| a suitcase in a suitcase | recursion |

| id | Rule | Check |
|---|---|---|
| PY20 | Numbers are bags, days, whole kilos and whole coins. No money with decimals: `int.formatting` says why. | review |
| PY21 | Running jokes have a quota for the whole book: the curtain is late (4), umbrellas are always the most (5), the trombone that nobody claims (6, claimed in `mas.recap`), single gloves (3), "the counter on the counter" (1, in `exp.counter`). At most one joke a section beside them. | the writer counts, the integrator adds up |
| PY22 | No cars, garages or repair orders (lessons and questions), no bakery (C++ book), no wash bay, mops, tow fee, keys in a drawer or coffee (exams), no railway, station or lost property office (SQL book), no cat (JavaScript book) and no dog (CUDA book). No name of a person from another text: Kris, Alex, Sam, Alice, Bob, Dave, Emily, Frank, Ana, Bo, Kim, Boris, Lee. The names, places and animals of all seven books: BOOK-CPP.md 9.3. | search |
| PY23 | A joke never carries the explanation, and never makes fun of somebody who left something behind or got an error. | review |

**Names that the 50 keys use** and that no code in the book gives to a variable, function, class or attribute (parameters and one-letter names are free). Taken from the setups and keys by `ast`:

`add` `add_two` `ages` `amount` `by_age` `cache` `car` `Car` `common` `coords` `cost` `count` `count_up_to` `counts` `csv` `customer` `desc` `double` `doubled` `evens` `factorial` `fib` `garage_name` `grand_total` `greet` `groups` `high` `indexed` `info` `inner` `is_fast` `is_open` `items` `keys` `label` `make` `make_counter` `MathKit` `Mechanic` `mechanics` `memo_sq` `msg` `names` `nums` `open_count` `open_total` `Order` `orders` `pairs` `parts` `people` `Point` `price` `prices` `rank_revenue` `rate` `result` `safe_div` `sorted_m` `SportsCar` `squares` `statuses` `tax` `total` `total_with_tax` `val` `value` `vehicles` `Vehicle` `words` `WorkOrder` `wrapper` `year` `_cache`

The attribute names `.cost`, `.id`, `.make`, `.name` and `.status` are taken too. Use instead: `umbrellas`, `bags`, `kilos`, `shelf`, `finds`, `register`, `owner`, `colour`, `thing`, `days`, `fee`, `coins`, `Find`, `Ticket`, `Form`, and `wrapped` for the function inside a decorator.

## 8. The code gate for Python

The rules of BOOK-CPP.md 8 with a real run in place of a compile. The gate is local: CPython 3.14, no network, nothing goes to Compiler Explorer.

| id | Rule |
|---|---|
| PY30 | Every block runs in a fresh process (`python -X utf8 -s -P`, no `PYTHON...` variables of the computer; `-I` is not used, because it ignores the hash seed), in an empty temporary folder, stdin closed, 10 s limit. It runs with the hash seeds 1 and 2, and both outputs must agree. That can still pass by luck, so a set is always printed through `sorted(...)`. A warning is an error in a block that runs. |
| PY31 | Kinds: `body` runs as a module. `item` is a `def` or `class` that later blocks and widgets put in front with `uses=`. `danger` is compiled and never run. With `error="phrase"` (8 characters or more) the block must stop, and the last line of the traceback must hold the phrase; an `output` fence then holds what was printed before that. There is no kind `program`: every Python file is one. |
| PY32 | An `output` fence equals stdout, byte for byte (LF, one line end at the close). A `body` that prints has one. |
| PY33 | Not allowed in a block: `input()`, files, network, `time`, `random` without a seed, `id()`, the default look of an object (`<... object at 0x...>`), a printed set of two or more texts (use `sorted`), the number of the recursion limit. The hash seeds of PY30 catch most of it, the rest is a list of names read by `ast`. |
| PY34 | `predict`: the code runs, and the option marked `(x)` or the `answer` equals the output. If the marked option says "error", the program must stop, with the error it names. A typed `answer` needs a program that runs to its end: for one that stops, use options, or `choose` in a checkpoint. What changes from run to run (`<map object at 0x...>`) cannot be asked; print `type(...).__name__`. |
| PY35 | `spot`: the marked line is the line that CPython names, in a `SyntaxError` or in the last frame of the traceback, and the `fixed:` version runs. Otherwise the item says `because:` with `wrong result` (and an `output`), `stops elsewhere` (the program stops at a later line, as with a forgotten `self`), `danger` or `endless`, each with `fixed:` (B83). Careful: for a missing `:` or an empty `if` body CPython may name the next line. |
| PY36 | `fill`: with every accepted text the code runs and prints `expect`. With a listed wrong one it must not. A prompt that says what the screen shows needs `output:`. |
| PY37 | `cell`: the start `code` ends and does not print `expect` already. A cell that starts with an endless loop is refused, also with a `task`: the reader makes one by a change that the text invites. The gate needs a solution (`key`, B75) and checks that it does. |
| PY38 | `scene`: `follows=` as in B48. For rows and tags the gate compares the last value of each name with the scene's last step by `repr`, and two names on one row must be `is` the same. |
| PY39 | `# value` beside an expression is a claim. In a glossary example the forms `expr   # value` and `print(expr)   # value` are run and compared; in a block the value must stand in the `output` fence. |
| PY40 | Real words of Python are quoted from a run, never from memory. 3.14 words several messages differently from older books, for example `cannot use 'list' as a set element (unhashable type: 'list')`. |
| PY41 | The page test runs the `key` of every cell once in Pyodide, and its output equals the gate's. |
| PY42 | Leaks (BOOK-CPP.md 7): each block, `fixed:`, `key` and glossary example is graded against the 50 questions with their setups and against the write items of the Python tier. It must pass none. Near copies: `tokenize`, names and literals masked, keys of 14 tokens or more, limit 0.90. 24 of the 50 keys are that long. Reserved names (section 7): by `ast`, stores only. |

What the page does today was tried with this sample's cell on 26 Dec 2026 (Pyodide, Python 3.14.2): a right answer says "Yes", a wrong one shows both outputs, `NameError` and `SyntaxError` show their last line (since then also what was printed before it), `while True` stops after 5 s with "Is there a loop that never ends?", endless recursion gives `RecursionError`. `input()` ends in `OSError: [Errno 29] I/O error`, so no cell and no text may invite it.

### 8.1 Sample section

`ama.sharing` in the form a writer hands in. Its three blocks were run on CPython 3.14.4, it parses, and it measures 284 words. In the page the scene draws two tags under one row, on a 375 px screen too.

````markdown
## Two tags, one suitcase {#ama.sharing}

Pip is new, and Pip is careful. A suitcase comes in, and Pip ties a tag to it. Ten minutes later Pip ties on a second tag, to be safe. The register now says two suitcases. There is still only one.

Python can do the same to a list.

```python body id=second-tag
shelf = ['hat', 'coat']
spare = shelf
spare.append('scarf')
print(shelf)
```

```output
['hat', 'coat', 'scarf']
```

Nobody touched `shelf`, and yet a scarf is on it. The second line made no new list. It tied a second name to the list that was there. A second name for the same thing is called an [[alias]].

```widget scene id=one-suitcase follows=second-tag
title: One list, two tags
step: One list, and one tag on it.
  line: 1
  row "the list" hat coat
  label shelf -> "the list" new
step: The second line makes no list. It ties another tag to the same one.
  line: 2
  row "the list" hat coat
  label shelf -> "the list"
  label spare -> "the list" new
step: A scarf goes in. Python finds the list by the tag spare.
  line: 3
  row "the list" hat coat scarf!new
  label shelf -> "the list"
  label spare -> "the list" read
step: Now look by the other tag. It is the same list, so the scarf is there too.
  line: 4
  row "the list" hat coat scarf
  label shelf -> "the list" read
  label spare -> "the list"
  screen ['hat', 'coat', 'scarf']
```

### Why numbers never did this

You have given numbers two names before, and nothing odd happened. Try it.

```widget predict id=two-numbers
prompt: What does this print?
code:
  bags = 3
  more = bags
  more += 1
  print(bags, more)
option: 4 4
  why: That is how a list behaves. Can a 3 turn into a 4?
option: 3 4 (x)
  why: Yes. The tag more moves on to a 4. The tag bags stays where it was.
option: 3 3
  why: The third line did something. It gave more a new number.
```

A number never changes. When you add 1, you get another number, and the tag moves over to it. Texts are like that too. A list is different, because it can change while its tags stay on. The word for that is [[mutable]]. Dicts are mutable as well.

### A second suitcase

Sometimes you do want two lists. Then ask for one: `list(...)` makes a new list with the same things in it. That is a [[list-copy|copy of a list]].

```python body id=real-copy
shelf = ['hat', 'coat']
spare = list(shelf)
spare.append('scarf')
print(shelf)
print(spare)
```

```output
['hat', 'coat']
['hat', 'coat', 'scarf']
```

The copy goes one layer deep. If a list lies inside your list, both copies lead to that same inner one.

```widget cell id=backup
title: A backup that is no backup
task: Pip wants to remember the shelf as it was this morning. Change one line, so that the program prints ['hat'].
code:
  shelf = ['hat']
  morning = shelf
  shelf.append('coat')
  print(morning)
expect:
  ['hat']
key:
  shelf = ['hat']
  morning = list(shelf)
  shelf.append('coat')
  print(morning)
hint: The second line only ties a tag. You want a second list.
```

### One thing, or two that look alike?

Two black umbrellas can look the same and still be two umbrellas. Python has a question for each case. `==` asks whether two things look alike. `is` asks whether two names lead to one and the same thing. That is called [[identity]].

```python body id=look-alikes
mine = ['umbrella']
yours = ['umbrella']
print(mine == yours)
print(mine is yours)
```

```output
True
False
```

You will nearly always want `==`. The usual place for `is` is the question `owner is None`, because there is only one `None`.

You can now say when a change shows up under another name, and make a real copy when it should not.

```checkpoint
predict: What does this print?
  code:
    found = ['key', 'glove']
    todo = found
    todo.append('trombone')
    print(len(found))
  answer: 3
  why: There is one list with two names. The trombone is in it, whichever name you use.
choose: Which line makes a second list?
  ( ) `spare = shelf` | That ties a second tag to the first list.
  (x) `spare = list(shelf)` | Yes. The new list has the same things in it.
  ( ) `spare is shelf` | That is a question. It makes nothing.
choose: What does `a is b` ask?
  ( ) Do they look alike? | That is the question of the two equals signs.
  (x) Do both names lead to the same thing? | Yes. Two tags, one suitcase.
  ( ) Is a text the same as a number? | Python has no sign for that one.
```
````

## 9. Data and tools

The data is in place: `src/content/books/python/book.json`, `src/content/glossary/python/terms.json`, and a place in the book for all 163 concepts in `concepts.json`. `probe` is empty until the text is there; each writer fills in those of their sections (K2).

The tools have what this book asked for: the 60 sections, the gate, the leak test and the preview for Python, `key:` on a run cell, `because: endless`, colours, the sentence under the first cell, `error="..."` against the last line of the traceback, and `coach:` with `miss:` on a run cell. The rules, the keys and the fences are in [BOOK-CPP.md](BOOK-CPP.md) 9.1 and 9.2; where this file differs, that one is right.

A scene with names as tags needs nothing new: `row "the list" hat coat` with `label shelf -> "the list"` works today. A single value is a row with one cell and its tag below. The widget `box` is not used in this book (PY10).

## 10. Three writers

| Writer | Chapters | Words | Sections | May rely on |
|---|---|---|---|---|
| 1 | welcome, 1, 2 | 4,950 | 18 | nothing. Also rewrites the four entries of section 5. |
| 2 | 3, 4 | 5,990 | 23 | every concept of chapters 1 and 2 as section 3 homes it: lists by index and `shelf[1] = ...`, dicts with `d[key]`, `len`, `int()` and `str()`, `/ // %`, `if elif else`, `and or not`. Not yet known: `append` and `.count` (`ama.methods`), f-strings (`ama.fstrings`), `sum` and `sorted` (`ama.totals`) |
| 3 | 5, 6 | 5,090 | 19 | the same, and chapters 3 and 4: `for`, `def`, `return`, tuples, f-strings, comprehensions, `lambda`, `key=`, `.get`, sets, tags and sharing |

All three start at the same time. What they may rely on is the table of contents, not each other's text: a concept with a home in an earlier chapter is known, under the term of section 5, with the picture of section 7. Nobody says "as you saw with the umbrellas"; say `[section title](#id)` instead. Three hand-overs need the same picture on both sides:

- **The tag** (writer 1, `beg.variables`): one thing, a string, a tag. Writer 2 ties a second tag to the same thing in `ama.sharing`.
- **The form** (writer 3, `exp.classes`) is the grown-up version of the record in `int.records` (writer 2): one card with the fields `thing`, `owner`, `days`. Both use these three fields.
- **Once only** (writer 2, `ama.zip` and `int.map-filter`): "It hands them out one by one, and then it is empty." Writer 3 uses the same words in `mas.generators`.

Each writer hands in chapter files, the glossary file of the chapter and the counts of PY21. The integrator owns `book.json`, `terms.json`, `concepts.json` and the welcome page's last check.

## 11. Open questions, with the default I chose

| # | Question | Default |
|---|---|---|
| PYQ1 | Tag or box? The tier pages say "labelled box", the documentation says "names refer to objects". | Tag, with one bridging sentence (PY10). A box gives a wrong forecast in `ama.sharing`, `ama.frames` and `int.defaults`. |
| PYQ2 | Are 16,030 words enough for 60 sections? The C++ book has more words for as many sections. | Yes. Python needs less text about types and memory. If a chapter runs over, the first section to shorten is `mas.small-classes`. |
| PYQ3 | Several chapters teach beyond the 50 questions (1.2). | Kept: they are what a reader trips over in the first week. |
| PYQ4 | The setting has a Pip, and packages are out of scope. | One joke and one sentence on the last page. |
| PYQ6 | Cloakroom or lost property office? The SQL book has checked its queries on the tables of a lost property office. | Cloakroom. The objects are the same (tag, hook, shelf, register, ticket), so no code name changed. |
| PYQ5 | Has a person who never coded read the sample? | No. The product owner judges clarity and fun after chapter 1, before chapters 3 to 6 are polished. |
