# v5.0.0 Foundations: the JavaScript book (editorial spec)

This file holds only what differs from [BOOK-CPP.md](BOOK-CPP.md). Everything it does not mention is as there: the voice (B10-B17), the shape of a section, the glossary fields (B20-B28), the leak rules (B30-B36), the widgets (B46-B53), the reviews, the hand-back (B63) and `final`. The C++ book as built is the model for tone, length and rhythm.

Rules of this file have the prefix **BJ**. Statements about what the page does today were tried on commit `cd77534`.

## 1. What is different

| Id | Difference from the C++ book |
|---|---|
| BJ1 | **The page really runs the code.** A cell is a small JavaScript program that runs in the reader's browser, in the worker of the track. The first cell (in `beg.program`) says: "This page really runs what you type, inside your own browser. You cannot break anything. If a program never ends, the page stops it." It replaces the sentence of R84. |
| BJ2 | Each run starts with empty memory. A cell cannot use a box made in another cell, and `beg.variables` says so once. `beg.printing` says once "round brackets, also called parentheses"; after that they are round brackets. |
| BJ3 | The reader sees true error messages. `beg.errors` treats them as help. Browsers word them differently, so the text quotes the **kind** (`ReferenceError`), which the page shows in front of the message, and never says "you will see exactly this". |
| BJ4 | Code style, as in the lessons: no semicolons, single quotes, names in `snake_case`, class names with a capital, two blanks of indent. A line that would start with `(`, `[` or a backtick gets a `;` in front, and the first such line (`ama.unpacking`) says why. A line has at most **34** characters (B80), also in a widget; a longer one is broken behind a bracket, a comma or `=>`. |
| BJ5 | No `var` outside `int.scope`, no `==` outside `beg.decisions`, no `new Array(n)`, no `for...in`, no `eval`. |
| BJ6 | Whole program = one block. There is no `main`, no header and no build, so the C++ sections about them have no counterpart, and chapter 1 has nine sections. |
| BJ7 | The language is the one all large browsers have had since 2022. Newer tools (`Object.groupBy`, `toSorted`) are named in a sentence at most and never used in a block. |
| BJ8 | Budget **16,170 words**: 16,020 in 60 sections (670 of them in six recaps) and 150 on the welcome page. Tolerances as in BOOK-CPP.md: section 20%, chapter 10%. |

Left out on purpose, so that nobody adds it in passing: `switch`, regular expressions, `Date`, modules (`import` and `export` are named in `mas.recap`), the page itself (DOM, clicks), private `#fields`, symbols, decorators, workers, TypeScript. `mas.recap` names four of them as a next step. `??` and `?.` may be named in `intro.logic`; no question needs them.

**What the lessons leave out today.** A search of the five tier lessons finds none of these, and the questions or their hints lean on them: `&&`, `||`, `else if`, `%`, `typeof`, text methods, how far a name can be seen, `setTimeout`, the event loop, the kinds of error. The book gives each a home (marked `*` below). As in C++, the book is optional, so a concept that a question assumes must also be taught by a lesson or page; all 107 of those already are (`concept_check.py`: 0 failures), and none of the 87 new concepts is assumed by a question.

## 2. The running world

**The Grand Pigeon**, a small hotel by the sea. It is not grand. It has twelve rooms, one lift that works on some days, and one bell.

| Who or what | Is | Stands for |
|---|---|---|
| Mabel | owner and receptionist; does one thing at a time and never drops a note | the thread; the event loop |
| Igor | night porter; remembers everything | closures; memoisation |
| Theo | cook; slow, reliable, burns toast about once a week | promises; errors |
| Mrs Pettigrew | has lived in room 7 for nineteen years; complains with precision | edge cases, `undefined`, NaN |
| Semicolon | the hotel cat; turns up at the end of every line. The hotel runs without her. Mostly. | the optional semicolon |
| the ground floor | is floor 0, as in Britain | counting from 0 |
| corridor, bells, floors | rows of things | arrays |
| a guest, a room, the lift | things with labelled drawers | objects, later classes |
| the breakfast slip | you order, you hold a slip, the eggs come later | promise and `await` |
| the night safe, the minibar | one per guest, only its own guest gets in | private boxes |
| the key board with its lamps | which key hangs where; one lamp lit | `Map`; one-hot |
| the doorman | answers in place of the hotel | Proxy |
| the egg cooker, the egg carton | one egg at a time; twelve fixed places | generator; typed array |
| breakfast ratings | porridge, eggs, kippers, from 0 to 5 | vectors, distance, softmax, search |

- BJ10. The jokes come from the hotel being modest, and never from the reader's mistake. At most one a section. Semicolon the cat appears at most six times in the whole book, once per chapter.
- BJ11. One comparison for one idea, kept to the end: a **box** is a variable, a **drawer** is a property, a **corridor** is an array, a **slip** is a promise. A box never becomes a drawer.
- BJ12. No bakery, garage, tickets, wires, bulbs, fuses or mechanics, and no boxes called scores or points: they belong to the C++ book, the lessons, the ten beginner items and the exam. No person of the C++ book appears. The names, places and animals of all seven books: BOOK-CPP.md 9.3. The cat is this book's alone.
- BJ13. Comparisons with limits. The slip is not the eggs, and it is never used twice for a second portion: a settled promise keeps its answer. The doorman does not lock the back door: whoever has the object itself walks past him. The lift that "stops only at certain points" is the picture for stored decimals; it is not used for whole numbers.

## 3. Table of contents

Columns and rules as in BOOK-CPP.md section 3. A star marks a concept that is new in `concepts.json`; the others are there already. The outputs and errors were tried in `src/js-worker.js` (section 6.5).

Totals: 60 sections, 194 concepts (107 old, 87 new), 15,350 words in sections + 670 in recaps + 150 on the welcome page = **16,170**. Planned widgets: 53 scenes, 8 anatomies, 67 predicts, 24 spots, 54 cells, and a checkpoint in every section but the recaps.

The first and the last sections of a chapter carry its story. Where the check says that widgets hold more words than the prose of a section (B3), the second predict goes first, then the second spot; never the cell, never the first scene.

### Chapter 1: Absolute Beginner (`beg`, 2,440 words)

From nothing to a program that stores a value, changes it and makes a choice, on a page that really runs it.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 1.1 | `beg.program`<br>What a program is | Say in order what happens between typing code and seeing a result. | program, run-order, source-code*, run-program*, js-engine* | 230 | scene `from-code-to-screen` (4 steps): the text, the browser reading all of it, the lines running from the top, the screen; cell: a two-line program that is already written, to run once and then to change | none | choose: who reads your text? (the JavaScript part of your browser); choose: which line runs first? (the top one); choose: what does the page do with the program you typed? (it runs it, here, on your own machine) |
| 1.2 | `beg.printing`<br>Putting words on the screen | Write one line that prints a text, and add a note for people. | console-log, string-literal, line-end, comment | 310 | anatomy: `console.log('No vacancies')`, piece by piece; predict: two prints with a comment between them; cell: print `Ring twice for Igor`; spot: the text with no closing quote | `js_intro_04` | predict: two prints, where the second is behind `//` (one line shows); spot: the missing closing quote; fill: what stands in front of the dot (`console`) |
| 1.3 | `beg.variables`<br>What a variable is | Make a variable, name each part of the line, and print what it holds. | variable, const, name, number, initialisation, variable-use, task-words, keyword* | 360 | anatomy: `const rooms = 12`; scene `two-boxes` (3 steps): two boxes appear, then one is read; predict: `rooms` with and without quotes; cell: make `umbrellas` holding 5 and print it | `js_intro_01` | choose: what `const stairs = 40` makes (a box called stairs that holds 40); spot: the name with a space in it; predict: a name in quotes (the name itself) |
| 1.4 | `beg.changing`<br>Changing what is in the box | Give a box a new value, also one worked out from its old value, and know which boxes refuse. | let, assignment, compound-assignment | 290 | scene `replace` (4 steps): the right side is worked out first, then the old value is gone; predict: `let towels = 8`, then `towels = towels - 3`, then `towels += 10` (15); cell: two more guests arrive, with `+=` in the hint; spot: a second `let` for the same name | none | predict: the value after three changes; choose: what `=` does (puts the right side into the box on the left); choose: when a line that changes a `const` box is stopped (when that line runs; the lines above it have run) |
| 1.5 | `beg.types`<br>Kinds of value | Tell a number, a text and a true/false apart, and ask JavaScript which one it has. | boolean, text-vs-number, literal, type*, decimal*, typeof* | 280 | scene `kinds` (4 steps): one box takes a number, a text and a true/false in turn, and its small type label changes with the value; predict: `'5' + 1` (51); cell: print `typeof '12'` and `typeof 12`. The text says what `typeof` cannot tell apart: it calls an array and `null` an `object` (slip 57) | `js_intro_02`, `js_intro_03` | choose: the kind of `'false'` (text); predict: `'2' + '2'` (22); choose: how many number types does JavaScript have for 3 and 3.5? (one for both) |
| 1.6 | `beg.math`<br>Doing sums | Write a sum JavaScript works out the way you meant. | arithmetic-operator, division, precedence, expression*, remainder* | 250 | scene `reduce` (4 steps): `4 + 2 * 3` shrinks one sum at a time, then `(4 + 2) * 3`; predict: `7 / 2` (3.5) and `7 % 2` (1); cell: the bill for 3 nights at 45 and one bath at 6, in one line | none | predict: `30 - 5 * 2` (20); choose: where the brackets go to make it 50; choose: what `17 % 5` gives (2, what is left over). The text stays with numbers from 0 up; below zero see slip 59 |
| 1.7 | `beg.decisions`<br>Asking a question | Run a line only when something is true, and another line when it is not. | comparison, equality, if-statement, condition*, else-branch*, loose-equality*, boundary* | 330 | scene `fork` (4 steps): the question comes out true or false and one road lights up; predict: `steps > 10` with 9, 10 and 11; spot: `=` where `===` was meant, on a box made with `let` (`because: wrong result`); cell: print `take the stairs` when `lift_works` is false, else `going up` | none | predict: the branch taken when the value sits on the edge; spot: `if (floor = 3)`, below `let floor = 2` (with `const` it would be a `TypeError` and no wrong result); choose: what `'3' === 3` gives (false: a text is not a number) |
| 1.8 | `beg.errors`<br>When JavaScript says no | Tell a program that never starts from one that stops half-way, find the line, and fix the first mistake first. | error-message*, syntax-error*, reference-error*, type-error*, run-time* | 290 | scene `two-moments` (4 steps): the whole text is read before line 1 runs, so a missing quote prints nothing; a misspelt name prints the lines above it first; anatomy: one real message (kind, name, what went wrong), a fragment; predict: two prints with a misspelt name in the second (the first text, then the error); spot: three broken programs of four lines | none | choose: a quote is missing in the last line, how many lines run? (none); choose: a name is misspelt in the last line, how many lines run? (all above it); spot: the misspelt name |
| 1.9 | `beg.recap`<br>Recap | Recall the chapter on one screen. | none new | 100 | none | none | none |

### Chapter 2: Introductory (`intro`, 2,260 words)

Many values under one name, text that contains values, better questions, and your own functions.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 2.1 | `intro.arrays`<br>A corridor of rooms | Put several values in one box, in order, and take one out by its number. | array, index, element* | 320 | anatomy: `['Pettigrew', 'Bell', 'Reed']`; scene `ground-floor` (4 steps): a row with cells 0, 1 and 2, and the bracket pointing at one of them; predict: `corridor[1]` (the second); cell: print the first guest of `corridor` | `js_intro_05`, `js_intro_06` | predict: `keys[2]` of four keys; choose: the number of the first element (0); spot: round brackets where square ones belong |
| 2.2 | `intro.length`<br>How many, and one too far | Ask an array for its length, reach its last element, and recognise a room that does not exist. | array-length, undefined, last-element*, out-of-range* | 230 | scene `one-too-far` (4 steps): length 3, last cell 2, and a finger on cell 3 with nothing in it; predict: `floors[floors.length]` (undefined); cell: print the last bell, whatever the length is | `js_intro_07` | predict: `bells.length` after one element more; choose: the last index of 8 elements (7); choose: what reading one too far does (gives `undefined`; no error) |
| 2.3 | `intro.objects`<br>One thing with labelled drawers | Keep facts that belong together in one object, and read one by its label. | object, property, key*, dot-notation*, nested-data* | 360 | anatomy: an object for the lift with two properties; scene `drawers` (3 steps): an object part, one drawer opens, its value goes to the screen; predict: a misspelt key (undefined, and no error); cell: add a third property to a guest and print it | `js_intro_08`, `js_intro_09` | fill: the sign between a key and its value (`:`); predict: `hotel.owner.pet`, two dots deep; spot: the missing comma between two properties |
| 2.4 | `intro.text`<br>What text can do | Join, measure and change text, and turn a text into a number. | concatenation*, method-call*, string-length*, string-methods*, escape*, type-conversion* | 270 | scene `text-stays` (3 steps): `toUpperCase()` hands back a new text, the old one is unchanged; predict: `'room ' + 1 + 2` (room 12); cell: shout a sign in capitals with an exclamation mark; spot: an apostrophe that ends the text early | none | predict: `'Reed'.length` (4); choose: what `sign.toUpperCase()` does to `sign` (nothing); choose: `Number('12') + 1` (13) |
| 2.5 | `intro.templates`<br>Text with holes in it | Put values into the middle of a text without a row of plus signs. | template-literal, interpolation | 260 | anatomy: a template with one hole; predict: the same text in backticks and in quotes; cell: `Room 7 has 2 beds` out of two boxes, by template | `js_intro_10` | choose: how a hole begins (`${`); predict: a sum inside the hole; choose: why the screen shows the hole itself (quote marks at the ends). Fill and spot questions of a checkpoint cannot hold a template literal (E66) |
| 2.6 | `intro.logic`<br>Better questions | Join two questions, ask several in a row, and choose between two values in one line. | conditional-operator, logical-operators*, else-if*, truthy*, short-circuit* | 350 | scene `three-doors` (4 steps): `if`, `else if`, `else`, and the first true door wins; predict: `\|\|` and `&&` with one true and one false; predict: `if ('0')` and `if (0)`; cell: `open` or `shut` with `? :`, for 17 and for 18, the two sides of the edge. That `&&` and `\|\|` stop as soon as the answer is known gets one sentence and no question | none | choose: which row holds only values that count as false (`0`, `''`, `undefined`, `false`; the others hold `'0'` or `[]`). `null` and `NaN` have not been met: the full list stands in `int.numbers`; predict: an `else if` chain with a value two tests accept (the first); fill: the sign between the two values of `? :` |
| 2.7 | `intro.functions`<br>Teaching the hotel a trick | Give a few lines a name, hand values in, and get one value back. | function, parameter, return-value, argument*, function-call*, missing-return* | 380 | anatomy, on three lines: `function nights_cost(nights) {`, `return nights * 45` and `}`; scene `there-and-back` (5 steps): the call, a frame with its own box, the return value going back into the line that called; predict: a function that prints and one that returns; cell: write `beds_for(rooms)`, two beds a room; spot: the missing `return` | none | predict: the printed result of a function without `return` (undefined); choose: the difference between `ring` and `ring()` (the function itself, and its result); predict: a line below `return` (it never runs) |
| 2.8 | `intro.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | none | none |

### Chapter 3: Amateur (`ama`, 2,980 words)

Work on every element of a list: by loop first (`ama.loops`, `ama.best`, no arrow in either), then with the short tools.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 3.1 | `ama.loops`<br>Doing it again | Repeat lines a known number of times, or until something changes, and keep a tally. | for-loop, accumulator, loop-counter*, while-loop*, off-by-one*, endless-loop* | 360 | scene `wake-up-round` (6 steps): the counter, the test, the body and the step, with a tally filling; predict: `i < 3` and `i <= 3`; cell: add the stairs of all floors; spot: the loop whose counter never changes (`because: endless`); below the cell the text says: take the `i++` out and press Run, the page stops the loop after 3 seconds. (The gate refuses a cell that starts with an endless loop); the text explains `i <= bells.length` | none | predict: the last number a loop prints; choose: when the test is asked (before every round); spot: `tally = ` where `+=` was meant (a tally made inside the loop has no repair of one line) |
| 3.2 | `ama.best`<br>Finding the loudest room | Walk along an array, remember the best so far, and remember where it was. | argmax, for-of* | 270 | scene `best-so-far` (5 steps): a row of noise levels, a finger moving, the best and its place changing twice; predict: `for (const r of rooms)` gives values and not numbers; cell: the lowest level; spot: a best-so-far that starts at 0 for readings that are all below zero | `js_am_10` | predict: the place of the largest of four; choose: what happens on a tie with `>` (the first one stays); choose: a safe first best (the first element) |
| 3.3 | `ama.arrows`<br>Short functions with an arrow | Write a small function in one line, and hand a function around like any other value. | arrow-function, function-value, function-expression*, implicit-return* | 280 | scene `shrinking` (4 steps): one function in four spellings, the last with an arrow; predict: `const f = n => { n + 1 }` called with 1 (undefined); cell: the arrow that adds a tip of 2 | none | predict: an arrow with braces and no `return`; choose: which spelling gives back an object (round brackets around the braces); fill: the arrow (`=>`) |
| 3.4 | `ama.map`<br>One for every room | Make a new array with one result for each element. | array-map, callback, callback-index | 310 | scene `map` (5 steps): each cell goes through the function, a second row fills, the first row stays; predict: a map with the index (`r + i`); cell: prices with breakfast, 9 more each; the text names the braces that lack `return` | `js_am_01` | predict: the length of the new array (always the same); choose: who calls the callback (map does, once for each element); fill: the second thing map hands over (the index) |
| 3.5 | `ama.filter`<br>Only the ones that fit | Keep the elements that pass a test, and hand the result on to the next step. | array-filter, method-chaining | 260 | scene `sieve` (4 steps): each cell meets the question, two pass; predict: a filter on objects; cell: the rooms from 5 to 8; cell: first filter, then map, in one chain | `js_am_02`, `js_am_09` | predict: a filter nobody passes (length 0); choose: which step runs first in a chain (the left one, on the whole array); spot: a map used where a filter was meant |
| 3.6 | `ama.reduce`<br>From many to one | Fold an array into one value, and say what the start value is for. | array-reduce, start-value* | 300 | scene `snowball` (5 steps): the running value goes along the row and shrinks (a pot of tea: adding up is `js_am_03`); predict: a reduce that joins texts, from an empty text; cell: the longest corridor, by reduce with `? :`; spot: the missing start value on an array that may be empty | `js_am_03` | predict: reduce with a start of 100; choose: an empty array and no start value (an error); choose: what the callback must give back (the new running value) |
| 3.7 | `ama.unpacking`<br>Opening the parcel | Take several values out of an array or an object in one line. | array-destructuring, object-destructuring | 300 | scene `parcel` (4 steps): an array goes by position, an object goes by name; predict: `const [, second] = keys`; cell: take two values out of the lift; the text says that a name the object lacks gives `undefined` | `js_am_04`, `js_am_08` | fill: the brackets for an array and for an object; predict: swapping two boxes in one line, with a semicolon in front of it; choose: does unpacking change the object? (no) |
| 3.8 | `ama.defaults`<br>When nobody says | Give a parameter a value for the calls that leave it out. | default-parameter, null-value | 230 | scene `nothing-said` (4 steps): a call with the value, a call without it, a call with `null`; predict: the default for `undefined` and for `null`; cell: a wake-up call that rings 3 times if nobody says otherwise | `js_am_07` | predict: a call that hands over 0 (0 stays); choose: when the default is worked out (at each call that needs it); choose: `null` and `undefined` (empty on purpose; nothing given) |
| 3.9 | `ama.spread`<br>Two boxes, one corridor | Know when two names mean the same array, and make a real copy when you need one. | spread, mutable, shared-reference*, shallow-copy*, array-push* | 330 | scene `two-names` (5 steps): two boxes lead to one row, a push through one shows through the other, then a spread copy goes its own way; predict: the first array after a push through the second name; cell: one list out of two, with a new course between them; a block that runs: the copy shares the object inside | `js_am_06` | predict: push on a `const` array (allowed); choose: what `const` protects (the box; the corridor it leads to can change); spot: the plain `=` where a copy was wanted |
| 3.10 | `ama.building`<br>Building a list from nothing | Make an array of a given length by rule, and light exactly one lamp in it. | array-from-length, one-hot | 250 | scene `one-lamp` (4 steps): the key board with five lamps, one of them lit; predict, on two lines: `Array.from({ length: 4 },` and `(_, i) => i * 10)`; cell: the numbers of the rooms on floor 3, 301 to 306 | `js_am_05` | predict: a rule that ignores the index; choose: how many ones a one-hot row holds (one); choose: what `_` says (I am not going to use this one) |
| 3.11 | `ama.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | none | none |

### Chapter 4: Intermediate (`int`, 3,450 words)

Functions that remember, objects in the post, the first sums of machine learning, and as one block at the end: work that takes time, and mistakes caught in the air.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 4.1 | `int.scope`<br>Who can see which box | Say where a name is known, and what happens when two boxes have the same name. | shadowing, block-scope*, var-keyword*, global-variable* | 270 | scene `rooms-with-doors` (4 steps): the outer frame, an inner frame with its own box of the same name, and the inner one gone; predict: the outer value after an inner `let` of the same name; predict: `var` inside an `if`, read below it; spot: a box used outside its braces | none | predict: an inner assignment without `let` (the outer box changes); choose: what a misspelt name on the left of `=` does (in old-style code a new global box; in modules and classes an error); choose: the word to avoid in new code (`var`) |
| 4.2 | `int.closures`<br>The porter who remembers | Make a function that keeps a box of its own between calls. | closure, factory-function*, private-state* | 320 | scene `night-safe` (6 steps): the outer function returns, its box stays because the inner function holds on to it, and two calls make two boxes; predict: two minibar tallies used in turn; cell: a safe that counts down from the number of tries it is given | `js_int_02` | predict: the box made inside the function itself, so it starts again each time (it has no repair of one line, so it is no spot); choose: what the inner function keeps (the box itself and not a copy of its value); choose: two calls of the outer function make how many boxes? (two) |
| 4.3 | `int.objects`<br>Drawers without a fixed label | Change an object, reach a drawer whose label is in a box, and visit every drawer. | property-assignment, bracket-property, object-iteration | 240 | scene `label-in-a-box` (4 steps): `bill[item]` looks into the box `item` first; predict: `bill.item` and `bill[item]`; cell: print each drink with its price from `Object.entries`; spot: the dot where the bracket was needed | `js_int_07` | predict: `Object.keys(bill).length`; choose: what `Object.entries` gives (an array of pairs); predict: a price raised with `+=` |
| 4.4 | `int.json`<br>Posting an object | Turn a value into text and back, and know what gets lost on the way. | json, json-limits* | 250 | scene `letter` (4 steps): an object, the text, the post, a new object that is equal in content and is not the same one; the text says: this `SyntaxError` is about the text you gave to `JSON.parse`; your program was fine and was running; predict: `typeof` of the text; cell: read a letter, change one value, write it again; predict: what is left of a property holding `undefined` | `js_int_03` | spot: single quotes inside a JSON text; choose: what a date comes back as (a text); choose: which value has no place in JSON (a function) |
| 4.5 | `int.numbers`<br>Numbers with a sense of humour | Use the Math tools, and stop being surprised by 0.1 + 0.2 and NaN. | math-functions, exponent-operator, nan, infinity*, floating-point* | 260 | predict: `0.1 + 0.2 === 0.3` (false); scene `nearest-stop` (4 steps): the lift stops only at certain points, and 0.1 is between two of them; cell: round two prices to whole cents (12.346 gives 12.35 and 3.124 gives 3.12, so rounding up alone fails; not 1.005, see slip 61); the full list of what counts as false, now with `null` and `NaN`; predict: `NaN === NaN` (false) | none | choose: how to ask whether a value is NaN (`Number.isNaN`); predict: `1 / 0` in a template (Infinity); predict: `2 ** 5` (32) |
| 4.6 | `int.vectors`<br>A guest in three numbers | Describe a thing as a row of numbers, and measure how well two rows agree. | vector, dot-product | 230 | scene `pair-by-pair` (4 steps): two rows, one product at a time, a sum; predict: the score of two tiny rows; cell: the bill as amounts times prices, by a plain loop | `js_int_08` | predict: a dot product with a zero in it; choose: when a dot product is defined (rows of the same length); choose: what a large positive score says (the rows point the same way, or are long) |
| 4.7 | `int.distance`<br>Near and alike | Tell how far apart two rows are, and whether they point the same way. | magnitude, euclidean-distance, cosine-similarity | 290 | scene `two-arrows` (4 steps): a grid with a walk, its length on foot and in a straight line, and the walk made twice as long; predict: `Math.hypot(3, 4)` (5); cell: how far the bar is from the lift, in steps; predict: the angle score of a row and its double (1) | `js_int_05`, `js_int_10` | choose: two guests with the same taste where one marks everything twice as high (angle score 1, distance not 0); choose: the length of a row of zeros (0, so an angle score would divide by zero); predict: the length of `[6, 8]` (10) |
| 4.8 | `int.softmax`<br>From scores to shares | Turn any row of scores into shares that are above zero and add up to 1. | softmax, probability-distribution*, exponential* | 300 | first what `Math.exp` does: multiply by about 2.7 once for each step up, and the result is always above zero; predict: `Math.exp(0)` (1); scene `shares` (4 steps): scores for porridge, eggs and kippers, their powers, the sum, three meters; predict: the shares of two equal scores (0.5 and 0.5); cell: plain shares of positive votes first, and why votes below zero break them | `js_int_01` | choose: what the shares add up to (1); choose: what adding 10 to every score does (nothing); choose: which dish has the largest share (the one with the largest score) |
| 4.9 | `int.promises`<br>The breakfast slip | Hold a promise for a value that is not there yet, and wait for it. | promise, await, async-function, timer*, top-level-await*, forgotten-await* | 340 | the function `after(ms, dish)`, shown whole: a timer that fills a slip; scene `slip` (6 steps): an order goes out, a slip comes back at once, the slip is waiting, then it holds the eggs; predict: the text of a promise put into a template (the slip and not the eggs); cell: wait for the cook and print the dish; spot: the forgotten `await` | `js_int_04` | choose: what an async function always gives back (a promise); choose: what `await` pauses (this function; the rest of the page goes on); choose: when the line below an `await` runs |
| 4.10 | `int.event-loop`<br>One receptionist, many bells | Say in which order lines, timers and waiting work run, when only one thing can run at a time. | call-stack*, event-loop*, task-queue*, blocking* | 280 | scene `front-desk` (7 steps): the stack, the tray of notes, a timer ringing behind the desk, and the note that waits until the desk is free; predict: a print, a timer of 0, a print, with an awaited timer last, by `after` of the section before (first, third, second; shown as a block with its output); cell: two wake-up calls set in the wrong order; choose the order by changing the times | none | choose: when a timer of 0 rings (after the running code has finished); choose: what a long loop does to the timers (they wait); choose: two timers of 20 and 10 |
| 4.11 | `int.together`<br>All the breakfasts at once | Start several waits together and collect the answers in order. | promise-all, concurrency* | 250 | scene `three-slips` (5 steps): three lanes that start together, the middle one ready first, the answers still in the order asked; predict: the order of the answers when the last is fastest; cell: toast and tea together, on one line of output | `js_int_06` | choose: three waits of 2 seconds, started together (about 2 seconds); choose: one of the three fails (the whole wait fails, the other two still run on); spot: the array of promises nobody waits for |
| 4.12 | `int.errors`<br>Catching what falls | Keep a program going when a step fails, and say clearly what went wrong. | try-catch, throw*, rejection*, error-object* | 290 | scene `falling-tray` (5 steps): the throw leaves the function, skips the lines below it and lands in the catch; predict: three prints around a throw; cell: read a broken order note and print `Theo cannot read this` in place of an error; spot: `await` missing in front of the call, so the catch misses it (no `because`: Node stops at that very line, and a page goes on in silence, so the question may not say that the program stops) | `js_int_09` | predict: which prints run; choose: what `catch` receives (the error, with its message); choose: an order that fails while nobody waits for it (the `try` around it catches nothing) |
| 4.13 | `int.recap`<br>Recap | Recall the chapter on one screen. | none new | 130 | none | none | none |

### Chapter 5: Experienced (`exp`, 2,540 words)

Plans for objects, promises in a row, and a neural layer in a few lines.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 5.1 | `exp.classes`<br>The floor plan | Describe a kind of object once, and make as many as you like. | class, constructor, this, method, new-keyword*, instance*, lost-this* | 370 | anatomy: a class `Lift` with a floor and one method; scene `two-lifts` (6 steps): one plan, two objects with their own floors, a call where `this` is the lift in front of the dot; predict: two objects after one call; cell: a class `Minibar` with `take()`; spot: a method handed over as a bare function, so `this` is lost (`because: stops elsewhere`) | `js_exp_01` | choose: what `this` is (the object in front of the dot of the call); predict: `typeof Lift` (function); spot: the missing `new` |
| 5.2 | `exp.inheritance`<br>A suite is a room, and more | Build a plan on top of another one, and change only what differs. | inheritance, super | 270 | scene `looking-up` (5 steps): the call looks in the suite, then in the room, and stops at the first find; predict: a method both have; cell: a `Suite` that adds a bath to what the room says, for two numbers of beds; spot: `this` used before `super(...)` | `js_exp_02` | choose: a child without a constructor (it uses the parent's); predict: `super.describe()` with one word added; choose: when to use a plain property instead (when the two are not a kind of each other) |
| 5.3 | `exp.accessors`<br>A drawer that does sums | Offer a value that is worked out each time it is read, and check a value before it is stored. | accessor | 220 | scene `worked-out` (4 steps): the read runs a function, nothing is stored; predict: the getter after the property under it changed; cell: a `Stay` with nights, and `weeks` as a getter; the nights change after the visit is made, so a stored number fails; spot: brackets behind a getter | `js_exp_05` | choose: how a getter is read (with no brackets); predict: a setter that refuses numbers below zero; choose: writing to a getter that has no setter (nothing happens in old-style code; an error in modules and classes) |
| 5.4 | `exp.then`<br>One slip after another | Line up steps after a promise, and put one catch under them all. | then-chaining, resolved-promise, promise-catch*, microtask* | 310 | scene `relay` (6 steps): each `then` gives a new slip that holds what its callback returned; predict: a print, a `then` on a finished promise, a print, and a timer, all awaited (1, 3, 2, then the timer); cell: from a room number to a sentence in two steps; spot: the callback with braces and no `return`; predict: a callback whose parameter hides the outer box of the same name | `js_exp_03`, `js_mas_07` | predict: the value at the end of three steps; choose: which steps a failure skips (every `then` up to the next `catch`); choose: when a `then` callback runs (never at once; after the running code) |
| 5.5 | `exp.fetch`<br>Asking another machine | Ask for data over the network in two waits, and notice an answer that says no. | fetch-body, http-status* | 250 | scene `two-waits` (5 steps): the envelope arrives with a number on it, the letter inside takes a second wait; cell: read a pretend letter with `ok` and `json()`; predict: an answer of 404 (no error is thrown); spot: the second `await` that was forgotten | `js_exp_04` | choose: an answer comes with the number 204, what is `ok`? (true); choose: what fetch itself fails on (no connection at all); choose: why this page only pretends (it has no network inside your code) |
| 5.6 | `exp.element-wise`<br>Row by row | Work on two rows place by place, and boil a row down to its average. | element-wise, mean | 240 | scene `zip` (4 steps): cell 0 meets cell 0, and the third row fills; predict: the gap between two rows; cell: the larger of the two ratings at each place; spot: the average divided before everything was added | `js_exp_06`, `js_exp_07` | predict: an average of three; choose: the average of an empty row (0 divided by 0, so NaN); choose: rows of different length, walking along the longer one (the missing cells give NaN; along the shorter one the rest is left out without a word, and the text says both) |
| 5.7 | `exp.stable-softmax`<br>Shares without an explosion | Say why large scores break the plain recipe, and use the trick that repairs it. | stable-softmax, overflow* | 230 | scene `too-loud` (5 steps): e to the 800 is Infinity, Infinity divided by itself is NaN; the largest score goes down to 0 first, and the shares stay the same; predict: `Math.exp(1000)` in a template (Infinity); cell: the same two scores after the shift | `js_exp_08` | choose: which number is taken away from all of them (the largest); choose: what it does to the shares (nothing); predict: the scores 802 and 800 after the shift (0 and -2) |
| 5.8 | `exp.layer`<br>A committee of opinions | Read a table made of rows inside a row, and work out one layer of a neural network by hand. | nested-array, linear-layer, relu* | 300 | scene `committee` (6 steps): one row of weights meets the input, the bias is added, a result below zero becomes 0, then the next row; predict: `plan[1][0]`; cell: one single opinion from three weights and a bias | `js_exp_09` | predict: a sum below zero after relu (0); choose: how many results a layer with 4 rows gives (4); choose: what training changes (the weights and the biases) |
| 5.9 | `exp.loss`<br>How surprised were you? | Punish a confident wrong guess more than a careful one, with one logarithm. | cross-entropy, logarithm* | 260 | first what `Math.log` does: the way back from `Math.exp`, how many steps up was it?; predict: `Math.log(Math.exp(3))` (3); scene `surprise` (4 steps): the guess for what really came: 0.9, 0.5, 0.1, and the penalty that grows; predict: the penalty of a guess of 1, printed with `toFixed(2)` (0.00; bare it is `-0`); cell: penalties for three guesses, rounded to two places | `js_exp_10` | choose: which guess counts (the one for what really happened); choose: the penalty for a guess of 0 (Infinity); choose: is a lower number better? (yes) |
| 5.10 | `exp.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | none | none |

### Chapter 6: Master (`mas`, 2,350 words)

The tools under the libraries, and one small search engine at the end.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 6.1 | `mas.generators`<br>One egg at a time | Write a function that hands out values one by one and waits in between. | generator, yield, iterator*, lazy* | 300 | scene `egg-cooker` (6 steps): the call only makes the cooker, `next` runs to the first `yield`, the frame sleeps, the next call goes on from there; predict: a generator read twice (the second time it is empty); cell: room numbers without end, of which a loop takes the first four; spot: the missing star | `js_mas_01` | choose: what the call itself runs (nothing of the body); predict: `next()` after the last value; choose: why an endless generator is safe (it works only when asked) |
| 6.2 | `mas.proxy`<br>The doorman | Put a doorman in front of an object, who answers the questions put to it. | proxy, proxy-trap, in-operator | 300 | scene `doorman` (5 steps): a read stops at the doorman, who looks inside or answers himself; predict: a write through the doorman, read from the object behind him; cell: a guest book that answers `no such guest`; predict: `'pool' in hotel` | `js_mas_02` | choose: a question the doorman has no rule for (it goes through); choose: is the object copied? (no); predict: `'toString' in {}` (true: it is inherited) |
| 6.3 | `mas.typed-arrays`<br>The egg carton | Store many numbers in a small fixed space, and know what the smaller size costs. | typed-array, float32-rounding* | 230 | scene `carton` (4 steps): twelve places of four bytes, 0.1 pressed into one and coming out a little different; predict: `Math.fround(0.5) === 0.5` and the same with 0.1 (true, false); cell: fill a carton with half steps and print its size in bytes; predict: a write past the end (nothing happens) | `js_mas_03` | choose: what a new carton holds (zeros); choose: `push` on a carton (there is none); choose: bytes for 1000 places (4000) |
| 6.4 | `mas.wrapping`<br>Asking Igor twice | Wrap a slow function so that it remembers the answers it has given. | map-object, memoisation, wrapper-function* | 320 | scene `key-board` (6 steps): the first question goes to the slow function, the answer goes on the board, the second question stops at the board; predict: how often the inner function ran; cell: a wrapper that counts calls; spot: a test that asks whether the stored value is truthy, so a stored 0 is worked out again | `js_mas_04` | predict: `map.get` of a key that is not there (undefined); choose: two objects with the same contents as keys (two keys); choose: which functions may be wrapped so (those that give the same answer for the same question) |
| 6.5 | `mas.sorting`<br>Putting things in order | Sort numbers and objects by your own rule, and take the first few. | compare-function, array-slice, top-k, sort-in-place*, default-sort* | 300 | predict: `[10, 9, 1].sort()` ([1,10,9]); scene `which-first` (5 steps): the rule gets two, its sign says who goes first; cell: guests by the length of their stay, longest first; spot: a rule that gives true or false; predict: the old name after sorting through a new one | `js_mas_08` | choose: `a - b` or `b - a` for the largest first (`b - a`); predict: `slice(1, 3)` of five; choose: how to keep the old order (sort a copy) |
| 6.6 | `mas.normalising`<br>The hard marker and the soft marker | Put rows with different habits on the same scale. | variance, layer-normalisation, standard-deviation* | 230 | scene `two-markers` (6 steps): two rows of marks, each less its average, then divided by its spread, and the rows are the same; predict: the average of a row after the shift (0); cell: the spread of four marks, step by step | `js_mas_06` | choose: the spread of four equal marks (0); choose: why a tiny number is added below the line (it prevents a division by zero); choose: what stays the same (the order of the marks) |
| 6.7 | `mas.embeddings`<br>Words as rows of numbers | Fetch rows of numbers by their index, and send a row through a table. | embedding-lookup, matrix-vector, token* | 240 | scene `pigeon-holes` (5 steps): a sentence, its word numbers, one row fetched for each, and the same word giving the same row; predict: `shelf[2]` in a table of rows; cell: look three words up in a small word list; predict: how many results a table of 3 rows and 2 columns gives (3) | `js_mas_05`, `js_mas_09` | choose: the same number twice (the same row twice); choose: the length the input row must have (the number of columns); choose: where the numbers come from (training) |
| 6.8 | `mas.search`<br>Guests like you | Join four old ideas into one search: score every row, sort, take the first few, answer. | semantic-search* | 260 | scene `guests-like-you` (6 steps): one new guest, a score for each old guest, the distances in order, the smallest first, the best two names; cell: a finished small search over five guests, whose taste row the reader changes; predict: the best guest for a row that equals one of them | `js_mas_10` | choose: which steps a search has, in order; choose: why the scores are sorted together with their places (a sorted score alone does not say whose it is); choose: a guest has rated nothing, and you use the angle score (skip the row: its length is 0, and you cannot divide by it). The text adds: with distance it works, and says little |
| 6.9 | `mas.recap`<br>Recap | Recall the chapter, look back at the whole road, and choose what to learn next. | none new | 170 | none | none | none |

Notes for the writers, where the row is too short:

- `beg.printing`: the page prints an array as `[1,2]`; Node and the browser's console print it with blanks. `intro.arrays` says so in one sentence.
- `beg.changing`: the refused `const` is a *running* error. The lines above it have printed. This is the first time the reader sees a program stop half-way.
- `beg.decisions`: `else if` waits for `intro.logic`.
- `intro.text` meets `NaN` (`Number('12 rooms')`) and links ahead to it; its home is `int.numbers`. The page prints it as `NaN`.
- `ama.best`: the book keeps a best **value** with `for...of` and moves the place along by hand. The loop with an index over one array that returns the place is the question itself (`js_am_10`), so it is described in words and in the scene.
- `ama.building`: the one lit lamp is a scene and a sentence; the rule that lights it is not written out (`js_am_05`).
- `int.vectors`, `int.distance`, `int.softmax`, `exp.element-wise`, `exp.stable-softmax`, `exp.layer`, `exp.loss`, `mas.normalising`, `mas.embeddings`, `mas.search`: each of these recipes is a question. The book works them out **in steps on given numbers**, one step to a block, and leaves the function that joins them to the reader. Two steps of one recipe may not stand in one block. `mas.search` shows its whole program with distance in place of cosine, on objects with a guest in them and not on two bare arrays. With distance the best guest has the **smallest** score.
- `int.closures`: the example counts **down** and refuses at zero, so it is not the question's counter.
- `exp.fetch`: the worker has no network. The section builds a small pretend answer with `ok`, `status` and `json()` and says that it is pretend.
- `mas.wrapping`: the memory is taught on one function with one number; the general wrapper is `js_mas_04`. The wrapper that is written out counts calls and remembers nothing.
- `mas.proxy`: the doorman answers with a text; the default of 0 is `js_mas_02`.

## 4. Every question has a home

A script compared the lists of section 3 with `assumes` in `concepts.json`: 60 sections, 194 concepts, each with one home; 50 questions, each in one `for`; 0 concepts missing, **0 homes later than the question's tier**. Inside a chapter, one concept comes one section after the question's own: `task-words` for `js_intro_04` (it is explained in `beg.variables`, the next section). Like the C++ script it cannot find a concept that nobody listed; K5 does that.

| Question | "Read more" (`for`) | Concepts and their homes |
|---|---|---|
| `js_intro_01` | `beg.variables` | task-words, variable, const, name, initialisation (`beg.variables`); string-literal (`beg.printing`) |
| `js_intro_02` | `beg.types` | task-words, variable, const, name, initialisation, number (`beg.variables`); text-vs-number (`beg.types`) |
| `js_intro_03` | `beg.types` | task-words, variable, const, name, initialisation (`beg.variables`); boolean (`beg.types`) |
| `js_intro_04` | `beg.printing` | task-words (`beg.variables`); console-log, string-literal (`beg.printing`) |
| `js_intro_05` | `intro.arrays` | task-words, variable, const, name, initialisation (`beg.variables`); string-literal (`beg.printing`); array (`intro.arrays`) |
| `js_intro_06` | `intro.arrays` | task-words, variable, const, initialisation (`beg.variables`); array, index (`intro.arrays`) |
| `js_intro_07` | `intro.length` | task-words, variable, const, initialisation (`beg.variables`); array (`intro.arrays`); array-length (`intro.length`) |
| `js_intro_08` | `intro.objects` | task-words, variable, const, initialisation, number (`beg.variables`); string-literal (`beg.printing`); object, property (`intro.objects`) |
| `js_intro_09` | `intro.objects` | task-words, variable, const, initialisation (`beg.variables`); object, property (`intro.objects`) |
| `js_intro_10` | `intro.templates` | task-words, variable, const, initialisation, variable-use (`beg.variables`); string-literal (`beg.printing`); template-literal, interpolation (`intro.templates`); literal (`beg.types`) |
| `js_am_01` | `ama.map` | task-words, const (`beg.variables`); array (`intro.arrays`); array-map, callback (`ama.map`); arrow-function (`ama.arrows`); arithmetic-operator (`beg.math`) |
| `js_am_02` | `ama.filter` | task-words, const (`beg.variables`); array (`intro.arrays`); array-filter (`ama.filter`); callback (`ama.map`); arrow-function (`ama.arrows`); comparison (`beg.decisions`) |
| `js_am_03` | `ama.reduce` | task-words, const (`beg.variables`); array (`intro.arrays`); array-reduce (`ama.reduce`); accumulator (`ama.loops`); callback (`ama.map`); arrow-function (`ama.arrows`); arithmetic-operator (`beg.math`) |
| `js_am_04` | `ama.unpacking` | task-words, const (`beg.variables`); array, index (`intro.arrays`); array-destructuring (`ama.unpacking`) |
| `js_am_05` | `ama.building` | function, parameter, return-value (`intro.functions`); one-hot, array-from-length (`ama.building`); callback-index, callback (`ama.map`); arrow-function (`ama.arrows`); equality (`beg.decisions`); conditional-operator (`intro.logic`) |
| `js_am_06` | `ama.spread` | task-words, const (`beg.variables`); array (`intro.arrays`); spread (`ama.spread`) |
| `js_am_07` | `ama.defaults` | function, parameter, return-value (`intro.functions`); default-parameter (`ama.defaults`); arithmetic-operator, precedence (`beg.math`) |
| `js_am_08` | `ama.unpacking` | task-words, const (`beg.variables`); object, property (`intro.objects`); object-destructuring (`ama.unpacking`) |
| `js_am_09` | `ama.filter` | task-words, const (`beg.variables`); object, property (`intro.objects`); array-filter, method-chaining (`ama.filter`); array-map, callback (`ama.map`); arrow-function (`ama.arrows`); equality (`beg.decisions`) |
| `js_am_10` | `ama.best` | function, parameter, return-value (`intro.functions`); argmax (`ama.best`); index (`intro.arrays`); array-length (`intro.length`); for-loop (`ama.loops`); compound-assignment (`beg.changing`); if-statement, comparison (`beg.decisions`) |
| `js_int_01` | `int.softmax` | function, parameter, return-value (`intro.functions`); softmax (`int.softmax`); math-functions (`int.numbers`); array-reduce (`ama.reduce`); accumulator (`ama.loops`); callback (`ama.map`); arrow-function (`ama.arrows`); division (`beg.math`) |
| `js_int_02` | `int.closures` | function, return-value (`intro.functions`); closure (`int.closures`); let, compound-assignment (`beg.changing`); arrow-function (`ama.arrows`) |
| `js_int_03` | `int.json` | task-words, const (`beg.variables`); json (`int.json`); string-literal (`beg.printing`); object, property (`intro.objects`); property-assignment (`int.objects`); mutable (`ama.spread`); compound-assignment (`beg.changing`) |
| `js_int_04` | `int.promises` | const (`beg.variables`); function (`intro.functions`); promise, await (`int.promises`) |
| `js_int_05` | `int.distance` | function, parameter, return-value (`intro.functions`); vector, dot-product (`int.vectors`); magnitude, cosine-similarity (`int.distance`); for-loop (`ama.loops`); math-functions (`int.numbers`); division (`beg.math`) |
| `js_int_06` | `int.together` | const (`beg.variables`); async-function, promise, await (`int.promises`); promise-all (`int.together`); array-reduce (`ama.reduce`); accumulator (`ama.loops`); callback (`ama.map`); arrow-function (`ama.arrows`) |
| `js_int_07` | `int.objects` | task-words, const (`beg.variables`); object (`intro.objects`); object-iteration (`int.objects`); array-reduce (`ama.reduce`); accumulator (`ama.loops`); callback (`ama.map`); arrow-function (`ama.arrows`) |
| `js_int_08` | `int.vectors` | function, parameter, return-value (`intro.functions`); vector, dot-product (`int.vectors`); array-reduce (`ama.reduce`); accumulator (`ama.loops`); callback-index, callback (`ama.map`); arrow-function (`ama.arrows`) |
| `js_int_09` | `int.errors` | function, parameter, return-value (`intro.functions`); try-catch (`int.errors`); null-value (`ama.defaults`); nan, math-functions (`int.numbers`); if-statement (`beg.decisions`); arrow-function (`ama.arrows`); callback (`ama.map`) |
| `js_int_10` | `int.distance` | function, parameter, return-value (`intro.functions`); vector (`int.vectors`); euclidean-distance (`int.distance`); for-loop (`ama.loops`); compound-assignment (`beg.changing`); index (`intro.arrays`); math-functions (`int.numbers`); comparison (`beg.decisions`) |
| `js_exp_01` | `exp.classes` | class, constructor, this, method (`exp.classes`); parameter, return-value (`intro.functions`); property (`intro.objects`); equality (`beg.decisions`); string-literal (`beg.printing`) |
| `js_exp_02` | `exp.inheritance` | class, constructor, this, method (`exp.classes`); inheritance, super (`exp.inheritance`); parameter, return-value (`intro.functions`); property (`intro.objects`); comparison (`beg.decisions`) |
| `js_exp_03` | `exp.then` | const (`beg.variables`); function (`intro.functions`); promise (`int.promises`); then-chaining (`exp.then`); callback (`ama.map`); arrow-function (`ama.arrows`); arithmetic-operator (`beg.math`) |
| `js_exp_04` | `exp.fetch` | const (`beg.variables`); function (`intro.functions`); promise, await (`int.promises`); fetch-body (`exp.fetch`); method (`exp.classes`); property (`intro.objects`) |
| `js_exp_05` | `exp.accessors` | class, constructor, this (`exp.classes`); parameter, return-value (`intro.functions`); accessor (`exp.accessors`); arithmetic-operator, division, precedence (`beg.math`) |
| `js_exp_06` | `exp.element-wise` | function, parameter, return-value (`intro.functions`); vector (`int.vectors`); element-wise (`exp.element-wise`); array-map, callback-index, callback (`ama.map`); index (`intro.arrays`); arrow-function (`ama.arrows`) |
| `js_exp_07` | `exp.element-wise` | function, parameter, return-value (`intro.functions`); mean (`exp.element-wise`); array-reduce (`ama.reduce`); accumulator (`ama.loops`); callback (`ama.map`); arrow-function (`ama.arrows`); array-length (`intro.length`); division (`beg.math`) |
| `js_exp_08` | `exp.stable-softmax` | function, parameter, return-value (`intro.functions`); softmax (`int.softmax`); stable-softmax (`exp.stable-softmax`); math-functions (`int.numbers`); accumulator (`ama.loops`); arrow-function (`ama.arrows`); callback (`ama.map`); division (`beg.math`) |
| `js_exp_09` | `exp.layer` | function, parameter, return-value (`intro.functions`); linear-layer, nested-array (`exp.layer`); vector (`int.vectors`); math-functions (`int.numbers`); arrow-function (`ama.arrows`); callback (`ama.map`); accumulator (`ama.loops`) |
| `js_exp_10` | `exp.loss` | function, parameter, return-value (`intro.functions`); index (`intro.arrays`); cross-entropy (`exp.loss`); math-functions (`int.numbers`) |
| `js_mas_01` | `mas.generators` | function, parameter (`intro.functions`); generator, yield (`mas.generators`); for-loop (`ama.loops`); comparison (`beg.decisions`); compound-assignment (`beg.changing`) |
| `js_mas_02` | `mas.proxy` | function, return-value (`intro.functions`); object (`intro.objects`); proxy, proxy-trap, in-operator (`mas.proxy`); bracket-property (`int.objects`); undefined (`intro.length`); conditional-operator (`intro.logic`) |
| `js_mas_03` | `mas.typed-arrays` | function, parameter, return-value (`intro.functions`); typed-array (`mas.typed-arrays`); vector (`int.vectors`); magnitude (`int.distance`); accumulator (`ama.loops`); math-functions (`int.numbers`); arrow-function (`ama.arrows`); division (`beg.math`) |
| `js_mas_04` | `mas.wrapping` | function, parameter, return-value (`intro.functions`); memoisation, map-object (`mas.wrapping`); function-value, arrow-function (`ama.arrows`); closure (`int.closures`); if-statement (`beg.decisions`) |
| `js_mas_05` | `mas.embeddings` | function, parameter, return-value (`intro.functions`); embedding-lookup (`mas.embeddings`); nested-array (`exp.layer`); index (`intro.arrays`); array-map, callback (`ama.map`); arrow-function (`ama.arrows`) |
| `js_mas_06` | `mas.normalising` | function, parameter, return-value (`intro.functions`); layer-normalisation, variance (`mas.normalising`); exponent-operator, math-functions (`int.numbers`); arrow-function (`ama.arrows`); callback (`ama.map`); division (`beg.math`) |
| `js_mas_07` | `exp.then` | function, parameter, return-value (`intro.functions`); resolved-promise, then-chaining (`exp.then`); callback (`ama.map`); closure (`int.closures`); shadowing (`int.scope`); undefined (`intro.length`); arrow-function (`ama.arrows`) |
| `js_mas_08` | `mas.sorting` | function, parameter, return-value (`intro.functions`); top-k, compare-function, array-slice (`mas.sorting`); index (`intro.arrays`); callback-index, callback (`ama.map`); arrow-function (`ama.arrows`) |
| `js_mas_09` | `mas.embeddings` | function, parameter, return-value (`intro.functions`); matrix-vector (`mas.embeddings`); nested-array (`exp.layer`); vector (`int.vectors`); callback-index, callback (`ama.map`); accumulator (`ama.loops`); arrow-function (`ama.arrows`) |
| `js_mas_10` | `mas.search` | function, parameter, return-value (`intro.functions`); cosine-similarity (`int.distance`); nested-array (`exp.layer`); for-loop (`ama.loops`); compound-assignment (`beg.changing`); compare-function, array-slice (`mas.sorting`); math-functions (`int.numbers`) |

*Check:* `build.py` (E84): 50 questions, each once, no section later than the tier. The short ids are irregular: Amateur questions are `js_am_NN`, the chapter is `ama`.

## 5. Glossary

144 entries, one part per chapter. The 17 entries of `src/content/glossary/javascript/beg.md` stay, with their ids; they are the voice to match. When the book arrives they change as follows:

| Entry | Change |
|---|---|
| all 17 | `section:` names a book section and no longer a beginner page (the script of section 8 does this row and the next three) |
| `text-vs-number` | the alias `type` goes: `type` is an entry of its own (B22) |
| `variable` | the alias `var` goes: `var-keyword` shows it from chapter 4 on; its last sentence links there |
| `number` | `def` says "a decimal point"; link `[[decimal]]` (B11) |
| `boolean`, `division`, `precedence` and the other 90 old concepts | get their entry or alias from the list below |

`@` means that the folded word has its own, later section.

| Section | Entries (also covers) |
|---|---|
| `beg.program` | 3: program (also run-program, source-code), run-order, js-engine |
| `beg.printing` | 4: console-log, string-literal (also escape @ intro.text), line-end, comment |
| `beg.variables` | 8: variable, const, name, number, initialisation, variable-use, task-words, keyword |
| `beg.changing` | 2: let, assignment (also compound-assignment) |
| `beg.types` | 6: type, boolean, text-vs-number, decimal, typeof, literal |
| `beg.math` | 4: arithmetic-operator (also division), expression, precedence, remainder |
| `beg.decisions` | 4: condition (also boundary), comparison, equality (also loose-equality), if-statement (also else-branch, else-if @ intro.logic) |
| `beg.errors` | 5: error-message, syntax-error, reference-error, type-error, run-time |
| `intro.arrays` | 2: array (also element), index (also last-element @ intro.length) |
| `intro.length` | 2: array-length, undefined (also out-of-range) |
| `intro.objects` | 2: object (also nested-data), property (also key, dot-notation) |
| `intro.text` | 4: concatenation, string-methods (also string-length), method-call, type-conversion |
| `intro.templates` | 1: template-literal (also interpolation) |
| `intro.logic` | 3: conditional-operator, logical-operators (also short-circuit), truthy |
| `intro.functions` | 3: function (also function-call), parameter (also argument), return-value (also missing-return) |
| `ama.loops` | 4: for-loop (also loop-counter), accumulator, while-loop (also endless-loop), off-by-one |
| `ama.best` | 2: argmax, for-of |
| `ama.arrows` | 2: arrow-function (also implicit-return), function-value (also function-expression) |
| `ama.map` | 2: array-map (also callback-index), callback |
| `ama.filter` | 2: array-filter, method-chaining |
| `ama.reduce` | 1: array-reduce (also start-value) |
| `ama.unpacking` | 2: array-destructuring, object-destructuring |
| `ama.defaults` | 2: default-parameter, null-value |
| `ama.spread` | 3: spread (also shallow-copy), mutable (also shared-reference), array-push |
| `ama.building` | 2: array-from-length, one-hot |
| `int.scope` | 3: block-scope (also global-variable), shadowing, var-keyword |
| `int.closures` | 2: closure (also private-state), factory-function |
| `int.objects` | 2: bracket-property (also property-assignment), object-iteration |
| `int.json` | 1: json (also json-limits) |
| `int.numbers` | 4: math-functions, exponent-operator, nan (also infinity), floating-point |
| `int.vectors` | 2: vector, dot-product |
| `int.distance` | 3: magnitude, euclidean-distance, cosine-similarity |
| `int.softmax` | 3: softmax, probability-distribution, exponential |
| `int.promises` | 4: promise, await (also top-level-await, forgotten-await), async-function, timer |
| `int.event-loop` | 2: call-stack (also blocking), event-loop (also task-queue) |
| `int.together` | 2: promise-all, concurrency |
| `int.errors` | 3: try-catch, throw (also error-object), rejection |
| `exp.classes` | 4: class (also instance), constructor (also new-keyword), this (also lost-this), method |
| `exp.inheritance` | 2: inheritance, super |
| `exp.accessors` | 1: accessor |
| `exp.then` | 3: then-chaining (also promise-catch), resolved-promise, microtask |
| `exp.fetch` | 1: fetch-body (also http-status) |
| `exp.element-wise` | 2: element-wise, mean |
| `exp.stable-softmax` | 2: stable-softmax, overflow |
| `exp.layer` | 3: nested-array, linear-layer, relu |
| `exp.loss` | 2: cross-entropy, logarithm |
| `mas.generators` | 3: generator (also lazy), yield, iterator |
| `mas.proxy` | 2: proxy (also proxy-trap), in-operator |
| `mas.typed-arrays` | 1: typed-array (also float32-rounding) |
| `mas.wrapping` | 3: map-object, memoisation, wrapper-function |
| `mas.sorting` | 4: compare-function (also default-sort), sort-in-place, array-slice, top-k |
| `mas.normalising` | 2: variance (also standard-deviation), layer-normalisation |
| `mas.embeddings` | 2: embedding-lookup (also token), matrix-vector |
| `mas.search` | 1: semantic-search |

Words for people who come from elsewhere, as `also`: string (`string-literal`), list (`array`), dictionary and hash (`object`), lambda (`arrow-function`), ternary (`conditional-operator`), decorator (`wrapper-function`), caching (`memoisation`), rest and three dots (`spread`), falsy (`truthy`), Euclid (`euclidean-distance`), nullish (`null-value`), async (`async-function`), prototype (`inheritance`).

Examples follow the shape of the 17: up to four lines, with `// value` behind an expression, a `console.log` or a new box; `tests/lesson_javascript.mjs` already knows how to check that form.

`common_words` (words that are also English and get no first-use check): type, name, object, key, index, copy, run, this, class, method, text, number, element, super, return, let, mean, note, box.

## 6. What the code gate must do

The gate is `tests/book_gate.py --book javascript` (class `JavaScript` in `tests/book_bench.py`): Node, no compiler, no network. The shared rules are B70 to B83 in BOOK-CPP.md 9.1. This section says what they mean for this language.

### 6.1 Blocks

| Id | Rule |
|---|---|
| BJ20 | A block runs in Node as a plain script, as the page runs it, or as a module when it has an `await` at its top level. A **cell** also runs in the page's own `src/js-worker.js`, and both must show the same, blanks and quote marks aside. |
| BJ21 | Kinds: `body` (the default) and `danger` (read, not run; the page marks it "do not do this"). `uses=a,b` puts earlier `item` blocks of the section in front. |
| BJ22 | A block without `error=` ends without an error. If it prints, it has an `output` fence with exactly that (B73). |
| BJ23 | `error="TypeError"` names the **kind**, or a longer phrase of 8 characters or more. The `output` fence holds what was printed before. A `SyntaxError` in the program itself has none, because nothing ran. The one exception is `JSON.parse`: it throws a `SyntaxError` while the program runs, and the lines above it have printed (`int.json`, `int.errors`). |
| BJ24 | A block should do the same in strict code, because readers paste it into modules. Where the two differ (`int.scope`, `exp.accessors`), the text says so. There is no mark for it, and the gate does not run a block twice for it: the reviewer looks. |
| BJ25 | A block that starts a timer or a promise ends with an `await` on it: the page sends its output when the program ends, so a timer nobody waits for would show nothing. In a cell the gate finds it, because Node goes on and the page does not. |
| BJ26 | No `output` for times, random numbers or dates. Timers differ by at least 10 ms. |
| BJ27 | Only features in browsers of 2022 (BJ7): no `groupBy`, `toSorted`, `toReversed`, `withResolvers` in code (review). Names of Node alone (`require`, `process`, `Buffer`, `module`) are refused. |
| BJ28 | B45 for this language: a comment that states a result is checked as in a glossary example, or is an error. |
| BJ29 | The reviewer reads each block once more as pasted: no line may join the line above it by accident (a line that begins with `(`, `[`, a backtick, `+`, `-` or `/`). |

### 6.2 Widgets

| Id | Widget | What the gate proves |
|---|---|---|
| BJ30 | `predict` | The code is run and the marked option equals the output. An option "an error" wants an error; "Nothing" wants no output. |
| BJ31 | `spot` | Without `because:` the program stops at the marked line. Otherwise `because:` is `wrong result` (with `output:`, what the repaired code shows), `stops elsewhere` (the marked line is the mistake, a later one stops), `danger` or `endless`, each with `fixed:`. The kind of the error stands in `why:`, never in `because:`. |
| BJ32 | `fill` | Every accepted text gives a program that runs and prints the same. |
| BJ33 | `cell` | The keys are `code`, `title`, `task`, `expect`, `key`, `hint`, `accept`, `reject`, `coach`, `miss`. The key and each `accept` print `expect`, each `reject` does not. In chapters 1 and 2 every cell with a task has `miss` and at least one `coach`. |
| BJ34 | endless loops | A cell may not start with one. The reader meets it in `ama.loops` as a `spot` with `because: endless`, and makes one by a change that the text invites; the page stops it after 3 seconds. |
| BJ35 | `scene` with `follows` | As B49. |
| BJ36 | `anatomy` | The code runs without an error, or says `because: fragment`. |

A free cell (the reader may type anything) is an ordinary `run` cell with `code` and without `key`. It must run.

### 6.3 Leaks

B30 to B36 hold, with JavaScript as the only bank. The Python bank need not be compared: another grammar.

- BJ40. Pieces are **graded by running them** against the 50 core questions and against the ten beginner items' `write` form. Because answers are run, a book block passes only if it declares the name the question asks for. So the list of reserved names does most of the work, and the near-copy score (0.90, keys of 14 tokens or more) does the rest. Both need a tokeniser that knows templates, regular expressions and `=>`.
- BJ41. Reserved names are derived from the keys (`tests/js_solutions.json`), the `setup`, `reference` and test texts. On this commit: `SportsCar Temperature Vehicle WorkOrder _in_flight _shard above_threshold all_mechanics argmax backup best body cache calls car car_make class_correct cos cosine_sim counts cross_entropy customer default_dict delayed_increment dot doubled embed euclidean exps fake_fetch fast fetch_checkpoint_a fetch_checkpoint_b fetch_checkpoint_c fetch_score first_mechanic garage_name greeting layer_norm logits mag make_counter matvec mean mechanics memoize name nearest normalize_f32 obj one_hot open_costs open_jobs orders out parts phone point predict_logits primary probs range_gen raw result retrieved safe_predict scaled scores shop_is_open shop_name slow softmax stable_softmax stddev sum tiny_forward tire_brand top_k total total_correct total_mb total_with_tax variance vec_add vec_mean vehicle_count vehicles`. Names of one letter are free, as in C++.
- BJ42. The tempting ones, with what the book uses: `total` and `sum` → `tally`; `best` → `top`; `cache` → `memo`; `mean` → `average`; `result` → `answer`; `body` → `letter`; `out` → `row`; `greeting` → `sign`; `name` → `guest`; `counts` → `beds`. As a property, `name` is allowed (`{ name: 'Igor' }`), as a box it is not.

### 6.4 The self-test

`tests/book_bench_selftest.py` holds good and bad examples for each rule; `python tests/book_gate.py --book javascript --reasons` prints why each bad one is refused.

### 6.5 What was run for this file

46 small programs, in the page's worker under Node 24 (8 of them, and the changed ones, on 27 Dec 2026). They cover the outputs and errors named in section 3 (small sums, indexes and definitions aside) and the slips marked "run": all as written here. They are in [book-javascript/facts.txt](book-javascript/facts.txt), run with `node docs/v5/book-javascript/facts.mjs . docs/v5/book-javascript/facts.txt`. One of them once recorded a defect, that the page printed `null` for `NaN` and `1 / 0`; it is repaired.

## 7. Slips

For the technical reviewer (B51), in place of the C++ list. Every line was compared with the page of MDN named behind it (`developer.mozilla.org/en-US/docs/Web/JavaScript/`, unless another start is given) and, where a program can show it, run.

| # | Often written | Say instead | Source |
|---|---|---|---|
| 1 | JavaScript reads your program line by line, so the lines above a typo still run | True for a misspelt **name**. A missing quote or bracket is found before line 1 runs, and nothing is printed. | `Reference/Statements/const`, run |
| 2 | A `const` value cannot change | The **box** cannot get another value. An array or object in it can change. | `Reference/Statements/const` |
| 3 | `let` and `const` do not exist before their line | They exist from the start of the block and refuse to be used until their line has run (a `ReferenceError`). | `Reference/Statements/const` |
| 4 | Semicolons are optional | Most are. A line that begins with `(`, `[` or a backtick continues the line above it. | `Reference/Lexical_grammar` |
| 5 | You can break a line wherever you like | Not behind `return`: the function then returns `undefined`. | `Reference/Lexical_grammar` |
| 6 | An unknown name always stops the program | Reading it does. Writing to it makes a global box in old-style code, and is an error in strict code (modules, classes). | `Reference/Strict_mode` |
| 7 | `var` is the old spelling of `let` | `var` ignores the braces of a block, and in a loop all rounds share one box. | `Guide/Closures` |
| 8 | `=>` is a shorter way to write `function` | It also has no `this` of its own, and cannot be used with `new`. | `Reference/Functions/Arrow_functions` |
| 9 | `n => { room: n }` gives an object | The braces are a block; it gives `undefined`. Write `n => ({ room: n })`. | `Reference/Functions/Arrow_functions` |
| 10 | JavaScript has whole numbers and decimals | Both are the type `number`, stored in 64 bits. Whole numbers are exact up to 2 to the 53 less 1. | `Reference/Global_Objects/Number` |
| 11 | `0.1 + 0.2` is a bug of JavaScript | It is how nearly all languages store decimals. Money is counted in whole cents. | `Reference/Global_Objects/Number` |
| 12 | NaN is a text that says "not a number", or another type | It is a value of the type `number`, and it is not equal to itself. Ask with `Number.isNaN`. | `Reference/Global_Objects/Number`, `Reference/Operators/Strict_equality` |
| 13 | Dividing by zero is an error | It gives `Infinity`, and `0 / 0` gives `NaN`. | `Reference/Global_Objects/Number`, run |
| 14 | `==` compares values and `===` compares values and types | `==` first converts one side, or both, by its own rules: `true == '1'` is true, `null == 0` is false. The book uses `===`. For objects both ask whether it is the **same** object. | `Reference/Operators/Strict_equality` |
| 15 | `+` turns text into a number | With a text on one side, `+` joins. `-`, `*` and `/` convert. `Number('5')` says it openly. | run |
| 16 | An empty array, or `'0'`, counts as false | Both count as true. Only `false`, `0`, `-0`, `0n`, `''`, `null`, `undefined` and `NaN` do not (and one relic, `document.all`). | `developer.mozilla.org/en-US/docs/Glossary/Truthy` |
| 17 | Reading past the end of an array is an error | It gives `undefined`. The error comes one step later, when you use that value. | `Reference/Global_Objects/Array/length`, run |
| 18 | `length` counts the elements | It is larger than the highest index. With gaps in the array it is more than the number of elements. | `Reference/Global_Objects/Array/length` |
| 19 | `length` of a text counts its letters | It counts units of 16 bits. Many emoji count as two or more. | `Reference/Global_Objects/String/length` |
| 20 | Text methods change the text | They give a new one. A text never changes. | run |
| 21 | `undefined` and `null` are the same | `undefined`: nothing was given. `null`: empty, on purpose. `===` tells them apart. | `Reference/Operators/Strict_equality` |
| 22 | A default value steps in for every empty value | Only for a missing argument or `undefined`. `null`, `0` and `''` are kept. It is worked out anew at each call. | `Reference/Functions/Default_parameters` |
| 23 | `[...rooms]` makes a full copy | One level deep. Objects inside are shared. | `Reference/Operators/Spread_syntax` |
| 24 | Arrays and objects are passed by reference | The function gets its own box that leads to the same array. A new value in that box changes nothing outside; a `push` does. | run |
| 25 | `sort()` puts numbers in order | Without a rule it compares them as text: 10 comes before 9. | `Reference/Global_Objects/Array/sort` |
| 26 | `sort()` gives a sorted copy | It sorts the array itself and gives back the same one. | `Reference/Global_Objects/Array/sort` |
| 27 | The rule for `sort` says whether `a` is larger | It gives a number: below 0, `a` first; above 0, `b` first. True and false do not work in every browser. | `Reference/Global_Objects/Array/sort` |
| 28 | The start value of `reduce` may be left out | Then an empty array is an error. The book always gives one. | `Reference/Global_Objects/Array/reduce` |
| 29 | `forEach` waits for `await` | It does not, and it cannot be stopped with `break`. Use `for...of`. | `Reference/Global_Objects/Array/forEach` |
| 30 | `map` and `filter` are faster than a loop | They are shorter to read. The book makes no promise about speed. | no source claims it; say nothing |
| 31 | `await` stops the program | It pauses the function it stands in. Everything else goes on. | `Reference/Operators/await` |
| 32 | `await` works everywhere | In `async` functions and at the top level of a module. In the cells of this page too, because the page wraps the code. | `Reference/Operators/await` |
| 33 | `async` runs the function in the background, or in another thread | It runs at once, on the same thread, until its first `await`. | `Reference/Execution_model` |
| 34 | `Promise.all` starts the jobs, or runs them in parallel | They were started by the calls in front of it. It waits for all. The waits overlap; the JavaScript itself takes turns. | `Reference/Global_Objects/Promise/all` |
| 35 | When one of them fails, `Promise.all` stops the others | It reports the failure at once. The others run on, and their answers are dropped. | `Reference/Global_Objects/Promise/all` |
| 36 | `setTimeout(f, 0)` runs `f` at once, and 1000 means exactly one second | It runs after the current code at the earliest. The number is the shortest wait. | `developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout` |
| 37 | A `then` on a finished promise runs at once | It runs after the current code, and before the timers. | `Reference/Global_Objects/Promise/then`, `Reference/Execution_model` |
| 38 | `try` and `catch` catch every error inside the braces | Not the failure of a promise that was not awaited there. | `Reference/Operators/await`, run |
| 39 | `fetch` fails when the page does not exist | A 404 is an answer. `fetch` fails when there is none; look at `ok`. | `developer.mozilla.org/en-US/docs/Web/API/Window/fetch` |
| 40 | A closure stores the value | It keeps the box. If the box changes, the function sees the new value. | `Guide/Closures` |
| 41 | `this` is the object in which the function was written | In a method it is what stands in front of the dot of the **call**. Handed over bare, the method loses it. An arrow takes `this` from around it. | `Reference/Operators/this` |
| 42 | Classes work as in Java or C++ | Methods are looked up along a chain of objects while the program runs. No types are declared. | `Guide/Introduction` |
| 43 | A child class must have a constructor | Without one it uses the parent's. With one, `super(...)` comes before the first `this`. | `Reference/Operators/super`, run |
| 44 | A getter stores a value | It runs a function at each read. Writing to one without a setter does nothing, or is an error in strict code. | `Reference/Strict_mode`, run |
| 45 | JSON is a JavaScript object | It is a text. Its keys and texts take double quotes. | `Reference/Global_Objects/JSON/stringify` |
| 46 | `JSON.parse(JSON.stringify(x))` copies everything | Functions and `undefined` go missing, `NaN` becomes `null`, a date becomes a text. | `Reference/Global_Objects/JSON/stringify`, run |
| 47 | Calling a generator starts it | The call only makes it. The body runs at the first `next()`. | `Reference/Statements/function*` |
| 48 | A generator can be looped over again | Once it is finished, it stays finished. Call the function again for a new one. | `Reference/Statements/function*`, run |
| 49 | A Proxy is a protected copy | It is no copy. What it lets through reaches the object, and whoever holds the object goes around it. | `Reference/Global_Objects/Proxy` |
| 50 | `in` tells whether the object has this property itself | It also finds inherited ones (`'toString' in {}`), and in an array it asks for places and not for values. Use `Object.hasOwn`. | `Reference/Operators/in` |
| 51 | A `Map` is an object with another spelling | Keys may be any value; two objects with equal contents are two keys. It keeps the order in which keys were added. | `Reference/Global_Objects/Map` |
| 52 | A `Float32Array` is a faster array | It is no array: fixed length, no `push`, numbers rounded to 32 bits, writes past the end ignored. Smaller is certain, faster depends. | `Guide/Typed_arrays`, `Reference/Global_Objects/TypedArray` |
| 53 | Softmax gives the probability that the answer is right | It gives shares that add up to 1. Whether they deserve trust is another question. | reviewer |
| 54 | Cosine similarity goes from 0 to 1 | From -1 to 1. It is 0 to 1 only when no number is below zero, as with the ratings of the hotel. A row of zeros has none. | reviewer |
| 55 | Token = word | A token is often a part of a word. The small word list of `mas.embeddings` says that it simplifies. | reviewer |
| 56 | Layer normalisation makes the values lie between -1 and 1 | It gives an average of 0 and a spread of 1, or a little less because of the tiny number below the line. Single values may be larger. Layers in real models then scale and shift the row with trained numbers. | reviewer |
| 57 | `typeof` tells you what a thing is | It calls `null` and every array an `object`. Ask for an array with `Array.isArray`. | `Reference/Operators/typeof`, run |
| 58 | A `SyntaxError` means that nothing ran | True for your own program. `JSON.parse` throws one about the **text** you gave it, while your program is running. | `Reference/Global_Objects/JSON/parse`, run |
| 59 | `n % 2 === 1` finds the odd numbers | Not below zero: `-7 % 2` is -1. `n % 2 !== 0` finds them all. (In Python `-7 % 2` is 1; the two books each say "in this language".) | `Reference/Operators/Remainder`, run |
| 60 | `Number('')` is NaN, like any text without a number | It is 0. | `Reference/Global_Objects/Number`, run |
| 61 | `toFixed(2)` rounds the number, and `Math.round(x * 100) / 100` always rounds a half up | `toFixed` gives a **text**. And `Math.round(1.005 * 100) / 100` is 1, because 1.005 is stored a little lower. Choose the prices of the example with care. | `Reference/Global_Objects/Number/toFixed`, run |
| 62 | There is one spread (standard deviation) | This book divides by n. Many calculators and spreadsheets divide by n - 1 and show a larger number. `mas.normalising` says so in one sentence. | reviewer |

## 8. Files, data and the three writers

### 8.1 The data is in place

`src/content/books/javascript/book.json` (60 ids with titles, word targets and `for`), `src/content/glossary/javascript/terms.json` (144 entries), and in `concepts.json` 87 new rows and a book place for each of the 107 old ones. `probe` is empty for all book places. Each writer fills in the ones of their chapters from the finished text (K2).

### 8.2 The split

| Writer | Chapters | Words | Files | Entries |
|---|---|---|---|---|
| W-A | 1 and 2, and the welcome page | 4,700 + 150 | `00-welcome.md`, `01-beg.md`, `02-intro.md`, glossary `beg.md`, `intro.md` | 53 (17 of them exist) |
| W-B | 3 and 4 | 6,430 | `03-ama.md`, `04-int.md`, glossary `ama.md`, `int.md` | 53 |
| W-C | 5 and 6 | 4,890 | `05-exp.md`, `06-mas.md`, glossary `exp.md`, `mas.md` | 38 |

The three write at the same time and do not wait for each other. Each reads sections 1, 2, 6, 7 and 8 of this file, their own rows of sections 3 and 5, and BOOK-CPP.md sections 2, 5 and 7. What is promised to them:

**W-A** relies on nothing. Fixes for all others: the words box, drawer, corridor; `undefined` as "nothing there"; the template as the usual way to print a sentence from `intro.templates` on.

**W-B may rely on** chapters 1 and 2 as in section 3. The reader can make boxes, print, compare, use `if`, `else if` and `? :`, read an array and an object, call text methods, write a `function` with parameters and `return`, and read the kinds of error. The reader has **not** seen: an arrow, any loop, `push`, `Math`, `new`, `this`. A timer or a promise before `int.promises`, a `catch` before `int.errors`, and an arrow before `ama.arrows` are errors of order.

**W-C may rely on** chapters 1 to 4. Arrows, `for`, `for...of`, `while`, map, filter, reduce, unpacking, defaults, spread, `Array.from`, closures, `Object.entries`, `Math`, `try`, `throw new Error(...)`, `await`, `Promise.all`, vectors, distance, angle score, softmax. `new` has been seen in `new Promise(...)` and `new Error(...)` as "a word explained in chapter 5". The reader has **not** seen: classes, `then`, a table of rows, `Map`, `sort`, `slice`.

**Bridges**, fixed here so that both sides match:

| From | To | What stands on each side |
|---|---|---|
| `int.promises` | `int.event-loop`, `int.together`, `exp.then` | the timer function `after(ms, dish)` gives a promise for a dish. It is shown whole in `int.promises` and reused with the same text in the other three |
| `int.softmax` | `exp.stable-softmax`, `exp.loss` | `Math.exp` as "multiply by about 2.7 once for each step up"; `exp.loss` turns it round: "how many steps up was it?" |
| `int.closures` | `mas.wrapping` | the night safe; `mas.wrapping` recalls it in one sentence |
| `int.vectors` | `exp.layer`, `mas.search` | the ratings `[porridge, eggs, kippers]`, from 0 to 5 |
| `int.softmax` | `exp.stable-softmax`, `exp.loss` | the shares of the three dishes |
| `exp.classes` | `mas.proxy` | the lift |

A writer who needs another concept, term, section or name asks the integrator; `book.json`, `terms.json` and `concepts.json` have one owner.

### 8.3 Order of work

1. The tools of section 9, and the data in place. 2. W-A, W-B and W-C at once. 3. Per writer one technical reviewer (sections 6 and 7 of this file) and one beginner reader (B52). 4. One pass over the whole book by one reader, for repeated jokes and the bridges. 5. `final: true`.

## 9. What the book needs from the tools

All of T1 to T8 is there: the chapter `am`, the sizes, `run` cells with `key`, `accept`, `reject`, `coach` and `miss`, a gate and a leak test for JavaScript, colours, and the sentence under the first cell. The page's worker prints `NaN`, `Infinity`, `-0`, functions, maps, sets, typed arrays and `undefined` as they are, and an error keeps its kind (`ReferenceError: ...`). The rules, the keys and the fences are in [BOOK-CPP.md](BOOK-CPP.md) 9.1 and 9.2; where this file differs, that one is right.

No new scene part is needed: `stack` draws the call stack, `tile` the notes on the tray, `lane` the slips, `grid` the lamps and the walk, `object` with `->` the two names for one array.

## 10. Open questions, with the default I chose

| # | Question | Default |
|---|---|---|
| JQ1 | Does the book teach `function` first or the arrow first? | `function` first (`intro.functions`), then the arrow as a shorter form (`ama.arrows`). Keys use both. |
| JQ2 | Does the page run cells in strict mode? | No, as now: the questions are graded that way. Every block works in both (BJ24). |
| JQ3 | Is the machine-learning part (ten sections) too much for a reader for pleasure? | It stays, because 17 questions ask for it; each section starts from breakfast ratings and holds at most one formula, in words. |
| JQ4 | 60 sections is the upper limit. If one must go? | `exp.loss` joins `exp.stable-softmax`; no other pair can join without a long section. |
| JQ5 | Where does the asynchronous part stand? | At the end of chapter 4, as one block (promises, event loop, together, errors). The Math tools of `int.numbers` are used at once by vectors, distance and softmax. |
