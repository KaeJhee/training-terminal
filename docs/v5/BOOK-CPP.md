# v5.0.0 Foundations: the C++ book and glossary (editorial spec)

Section owner: BOOK-CPP. Base: `d6ea028` (v4.5.0 Checkpoint B). Requirement ids start with **B**.
Sibling sections own the engine and storage (E..), the learning tier, exam and concept map (L..) and the reader and all fence syntax (R..). [README.md](README.md) has the contracts and the build plan. This file owns the C++ section ids, concept ids and glossary ids.
This file says what the book contains, how it must read, and how we prove that it is right.

## 1. Promise and scope

**The promise, printed on the first page of the book:**
"You need no experience. We explain each word before we use it. Each section takes a few minutes, and you try something in every one. By the last page you can read and write the kind of C++ that the exercises beside it ask for."

| id | Requirement | Acceptance check |
|---|---|---|
| B1 | The language is C++17, as compiled by the track's own gate (`FLAGS['cpp']` in `tests/cpp_compile_gate.py`: `-std=c++17 -pedantic-errors`). C++20 is named once, for concepts, as the plainer future spelling. | Every code block passes B40. `co_await`, `requires`, `<=>` and `std::print` occur in no block. |
| B2 | Six chapters, one per tier, 54 sections, target **18,285 words** (table in section 3). Hard limits for the whole book: 14,000 to 20,000. A section may miss its own target by 20%, a chapter by 10%. | `build.py` prints words per section and chapter (B3), and `--check` fails outside the limits once `final` is true (B62). |
| B3 | "Words" means running prose: everything outside fences, headings and tables. Text inside widgets (step captions, piece notes, questions, feedback; not code) is counted apart and stays at or under the section's prose. Of the `coach` replies of a cell only the longest counts: a reader sees one at a time, and only after that slip. The welcome page counts too. The samples in section 5 measure 366 + 300 and 385 + 257 (prose + widget text). | Same report, second column. |
| B4 | The book teaches everything the 50 `cpp_*` questions need, at the question's tier or earlier. Section 4 is the proof table. This is a promise of the book, not of the path in the terminal: there a page, an item or a lesson must teach it as well (LEARNING.md L-30). | Every concept that `concepts.json` lists for a C++ question has a `book` place in a chapter no later than its tier (K2). |
| B5 | Every chapter is readable at any time (F13). The book never prints a graded question's answer, whether or not the question is locked. | B30-B36. |
| B6 | Out of scope, and said so on the last page: inheritance and virtual functions, writing iterators, `std::variant`, file input, build systems, modules, coroutines. No core question needs them. `std::cin` is also left out, because the page cannot run it. | Reviewer reads the last page against this list. |

### 1.1 What the lessons leave out today

I read the five tier lessons, the cheatsheet and all 50 questions. These are needed by a key, a prompt or a hint, and no tier lesson explains them. The book gives each one a home. That is not enough for the concept check: the book is optional, so a concept taught only there fails (LEARNING.md L-30), and the audit adds the lines the lessons lack (LEARNING.md 5.6 and 5.7; pointers are L-51).

| Missing | Who needs it | Home in the book |
|---|---|---|
| A whole program: `#include`, `main` | every question (the grader wraps the answer, so learners never see it) | `beg.first-program` |
| Raw pointers and `p[i]` | `cpp_mas_08`, `cpp_mas_09`; `cuda_intro_01` takes `float* out` | `ama.pointers` |
| `+=` and `++` as things to learn | `cpp_intro_08`, `cpp_ama_06` | `beg.changing` |
| `if` / `else` as a taught form, `while` | hints and later lessons (`while` is only in the cheatsheet) | `beg.decisions`, `intro.loops` |
| What `begin()` and `end()` are | `cpp_ama_08`, `cpp_exp_07`, `cpp_exp_09`, `cpp_exp_10`, `cpp_mas_10` | `ama.algorithms` |
| `std::max` and its same-type rule | `cpp_int_09` | `ama.algorithms`, `int.lambdas` |
| Row-major order (first explained in the Master lesson) | `cpp_int_05`, two tiers earlier | `int.grids` |
| What a thread is | `cpp_exp_06` | `exp.threads` |
| `std::inner_product`, `T{}` | `cpp_exp_09`, `cpp_exp_07` (hints only) | `exp.class-templates` |
| `sizeof` counts bytes | `cpp_mas_02` (hint only) | `mas.static-assert` |
| Undefined behaviour | hints from `cpp_intro_05` on | `beg.errors` |

## 2. Voice

| id | Rule | Check |
|---|---|---|
| B10 | Friendly coach (F12, C9). Speak to "you". Short, everyday words. Average sentence at most 14 words in chapters 1-2 and 18 later; no sentence over 30. A sentence ends at `.`, `!` or `?`, not at a colon. | `build.py` prints the averages per section; over the limit is a notice, an error once `final` (E85). |
| B11 | One new idea at a time. Show it, name it, then use it. A word from the glossary appears in prose for the first time in its home section, in bold inside `[[...]]`. | First-use lint: a glossary title or alias, also in the plural, in the prose or a heading of an earlier section is an error. The welcome page may use the words of the first section. Everyday words that are also terms (type, name, object, copy, index, run, this) go in `common_words` in `book.json`; reviewers approve that list. |
| B12 | One setting runs through the book: a small bakery (loaves, trays, ovens, orders). One comparison per idea, and it says where it stops being true when that matters. | Beginner-reader review (B52). |
| B13 | No "simply", "just", "obviously", "easy", "of course". Never blame the reader. A mistake is normal, and gets its reason. | Word lint for the five; the rest in review. |
| B14 | Section shape: hook (everyday, 1-3 sentences), smallest working code, its result, take it apart, one common mistake, try it, "You can now" line, checkpoint. | Lint: every section has at least one compiled block, one interactive widget besides the checkpoint, one line starting "You can now", and one checkpoint as its last fence. |
| B15 | Each chapter ends with a recap: one screen, no new ideas, five to eight one-line reminders that link to their sections, and a "try these next" list of that tier's questions. | Lint: section id `<chapter>.recap`, no fence but `text`. |
| B16 | Spelling follows the existing lessons (initialise, colour). C++ keywords and library names stand in backticks. | Review. |
| B17 | Machine learning appears only as a passing example, and is never needed to follow the text (CLAUDE.md). | Review. |

## 3. Table of contents

**Section ids** are `<chapter>.<slug>`, chapter one of `beg intro ama int exp mas`. The full reference is `cpp:<id>`, for example `cpp:ama.pointers`. Ids are permanent, because bookmarks and progress store them; the number on screen (2.3) is worked out from the order and is never stored. A removed section's id is never used again. Pattern: `(beg|intro|ama|int|exp|mas)\.[a-z0-9-]+`, at most 40 characters, so storage and link checks must allow the dot.

How to read the tables. *Concepts* are the ids first taught there (each id has exactly one home). *Questions* are linked as "try this next"; a Master question may be linked early, as "where this leads". *Checkpoint* gives the kind, the question and the answer; `predict`, `choose`, `fill` and `spot` are the GuidedEngine formats predict, choose, fill_gap and spot_mistake (C4).

Totals: 54 sections, 224 concepts, 17,430 words in sections + 705 in recaps + 150 on the welcome page = **18,285**. Planned widgets: 51 scenes, 17 anatomies, 44 predicts, 28 spots, 33 cells, and a checkpoint in every section.

### Chapter 1: Absolute Beginner (`beg`, 2,880 words)

From nothing to a program that stores a value, changes it and makes a choice.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 1.1 | `beg.program`<br>What a program is | Say in order what happens between typing code and seeing a result. | program, run-order, source-code, compiler, run-program | 250 | scene `from-code-to-screen` (5 steps): a text file, the compiler reading it, a program coming out, the program printing; the last step shows a typo stopping at the compiler | none | choose: who turns your text into a program? (the compiler); choose: when is a typo found? (before the program runs) |
| 1.2 | `beg.printing`<br>Putting words on the screen | Write one statement that prints a line of text, and end it properly. | statement, semicolon, cout, insertion-operator, string-literal, newline, std-prefix | 330 | anatomy: `std::cout << "Fresh bread\n";`; predict: two prints with no `\n` between them; cell: print `Good morning` and a newline | `cpp_intro_03` | predict: the output of two prints without a newline; fill: the sign between `std::cout` and the text (`<<`); spot: a text missing its closing quote |
| 1.3 | `beg.first-program`<br>Your first program, piece by piece | See the frame around the one line you know: name every piece of a five-line program and say in which order it runs. | include, main-function, braces, comment | 330 | anatomy: every piece of a complete program that prints one greeting; predict: two print statements, which line shows first; spot: the statement with no `;` | none | choose: where does a program start? (at `main`); spot: the line that lacks its semicolon; choose: what does the computer do with a comment? (skips it) |
| 1.4 | `beg.variables`<br>What a variable is | Make a variable, name each part of the line, and print what it holds. | variable, type, int, name, declaration, initialisation, uninitialised, variable-use, task-words, task-given | 380 | anatomy: `int loaves = 12;`; scene `two-boxes` (3 steps): boxes appear, then one is read; cell (vary): change the 12, see the output; predict: `loaves` with and without quotes; cell: make `trays` holding 6 | `cpp_intro_01` | written in full in section 5.1 |
| 1.5 | `beg.types`<br>Kinds of value | Pick the right type for a whole number, a decimal, a yes/no and a single letter. | double, bool, char, literal | 300 | scene `shapes` (4 steps): four boxes of different shape, a decimal losing its tail in an `int` box; predict: what `int slices = 7.9;` keeps; cell: a box for 2.5 named `flour_kg`, whose type the reader picks | `cpp_intro_01`, `cpp_intro_02` | choose: the type for a weight in kilos (`double`); choose: the type for "is the oven on?" (`bool`); choose: what `int coins = 9.99;` keeps (9; with choices, so each wrong one gets its reason) |
| 1.6 | `beg.changing`<br>Changing what is in the box | Give a variable a new value, also one worked out from its old value. | assignment, compound-assignment, increment | 290 | scene `replace` (4 steps): the right side is worked out first, then the old value is replaced; predict: the value after `k = k + 3; k += 2; ++k;`; cell: add 5 to `eggs`, with `+=` in the hint (CppEngine takes `eggs = eggs + 5;` for the same, so the cell does too) | `cpp_intro_08`, `cpp_ama_06` | predict: the value after three changes; choose: what `=` does (stores the right side in the left); spot: the line that makes the same variable twice |
| 1.7 | `beg.math`<br>Doing sums | Write a sum C++ works out the way you meant. | expression, arithmetic-operator, precedence, parentheses | 270 | scene `reduce` (4 steps): `2 + 3 * 4` shrinking one sum at a time, then `(2 + 3) * 4`; cell (vary): the till, with the number of loaves and the bag to change; predict: `10 - 2 * 3`; cell: the cost of 3 buns and 1 cake | `cpp_intro_05` | choose: `20 - 4 * 2` (12), since the widget has asked `10 - 2 * 3`; choose: where the parentheses go to make it 24; choose: which sign works first, `+` or `*` |
| 1.8 | `beg.decisions`<br>Asking a question | Run a line only when something is true, and another line when it is not. | condition, comparison, if-else, equality | 330 | scene `fork` (4 steps): the question comes out true or false and one road lights up; predict: one value and three conditions, just below, on and above its edge; spot: `=` where `==` was meant; cell: print `hot` when `degrees` is above 200 | `cpp_intro_07` | predict: the branch taken when the value sits on the edge; spot: `if (k = 3)`, below a line with a rightful `=`; choose: what `!=` asks (are they different?) |
| 1.9 | `beg.errors`<br>When the compiler says no | Read an error message, find the line, and fix the first mistake first. | compile-error, warning, undefined-behaviour | 290 | anatomy: one real g++ message (file, line, column, what went wrong); spot: three broken four-line programs (missing `;`, misspelt name, missing quote) | none | choose: which of five errors to fix first (the top one); spot: the misspelt name; choose: what undefined behaviour means (C++ promises nothing about the result) |
| 1.10 | `beg.recap`<br>Recap | Recall the chapter on one screen. | none new | 110 | none | the ten `cpp_beg_*` items and the exam | none |

### Chapter 2: Introductory (`intro`, 2,660 words)

Values, output, decisions, loops and functions, properly.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 2.1 | `intro.declarations`<br>Boxes that refuse to lose anything | Choose between `=`, `{}` and `const`, and write a `float` literal. | list-initialisation, narrowing, const, float, literal-suffix, scientific-notation ("1e-3 means 1 with the point moved 3 places left: 0.001") | 330 | scene `narrow` (3 steps): braces turning 3.7 away from an `int` box; predict: which of three declarations compiles; cell: a read-only `double` named `oven_max` | `cpp_intro_01`, `cpp_intro_02` | choose: which line does not compile (`int k{3.7};`); choose: what `const` stops; fill: the suffix that makes `2.5` a `float` (`f`) |
| 2.2 | `intro.output`<br>Words and values in one line | Print text and values in one chain, with the spaces where you want them. | output-chain, quote-kinds, flush | 280 | anatomy: a four-part chain; predict: a chain with a missing space; spot: single quotes around a word; cell: print `Oven `, `oven_no` and a newline | `cpp_intro_03`, `cpp_intro_04` | predict: the exact output of a chain; spot: `'Oven'`; choose: does `"Oven" + 4` join text and number? (no) |
| 2.3 | `intro.division`<br>When 7 / 2 is 3 | Get a decimal answer from two whole numbers. | integer-division, remainder, type-conversion, static-cast | 320 | scene `sharing` (4 steps): 7 rolls onto 2 plates with 1 left, then the same sum after a cast; predict: a cast before and a cast after the division; cell: average rolls per tray, printed | `cpp_intro_09` | predict: `11 / 4` and `11 % 4` (2 and 3), since the title and the text give away 7 and 2; choose: where the cast must go (on one operand, before dividing); spot: the average that casts too late |
| 2.4 | `intro.logic`<br>True, false and joined questions | Store the answer to a question, and join two questions into one. | comparison-result, logical-operators, boundary | 270 | scene `truth` (4 steps): `&&`, `\|\|` and `!` on two lamps; predict: `>=` against `>` at the edge; cell: a `bool` named `too_hot` that joins two questions (one question alone is `cpp_intro_07` with other names) | `cpp_intro_07` | predict: `5 > 5` (false); fill: the operator for "both must be true" (`&&`); choose: what a `bool` holds after a comparison |
| 2.5 | `intro.branches`<br>Choosing between values | Pick one of several paths, and pick one of two values in a single expression. | else-if, conditional-operator, block-scope | 290 | scene `fork-value` (3 steps): `?:` handing back one of two values; predict: an `else if` ladder; spot: a variable used outside its braces; cell: the cooler of two oven temperatures | `cpp_intro_10` | predict: `8 > 5 ? 1 : 2` (1); choose: which part of `?:` is used when the question is false; spot: the name that no longer exists after `}` |
| 2.6 | `intro.loops`<br>Doing it again | Write a loop that runs the right number of times and adds things up. | while-loop, for-loop, loop-counter, off-by-one, running-total | 400 | anatomy: a `for` header; scene `loop-trace` (7 steps): counter and running total changing pass by pass; predict: how often `k <= 4` runs from 0; cell: add 1 to `m` into `sum` | `cpp_intro_08` | predict: the output of a countdown; choose: passes made by `for (int k = 0; k < 4; ++k)` (4); spot: the loop that never ends |
| 2.7 | `intro.functions`<br>Recipes with a name | Define a function that takes values and gives one back, then call it. | function, parameter, argument, return-value, function-call, pass-by-value | 390 | anatomy: a two-parameter function; scene `call` (5 steps): values copied into parameters, the body runs, one value comes back; predict: does the caller's variable change; cell: `change(paid, price)` (the card of `function` shows `perimeter`) | `cpp_intro_05`, `cpp_intro_10` | choose: what the word before the function's name says (what comes back); predict: a caller's variable after passing it by value; fill: the missing `return` |
| 2.8 | `intro.void`<br>Functions that hand nothing back | Tell printing from returning, and put functions in an order that compiles. | void, prototype, call-stack, missing-return | 280 | scene `stack-of-calls` (5 steps): `main` calls, a frame goes on top, the frame comes off (it follows the one line that calls, so that the scene fits on a phone); spot: a call above its function; cell: a `void` function that prints a tray label from a `char` and an `int` | `cpp_intro_06` | choose: what `void` says (nothing comes back); spot: the non-`void` function with no `return`; choose: does this function print or return? |
| 2.9 | `intro.recap`<br>Recap | Recall the chapter on one screen. | none new | 100 | none | the ten `cpp_intro_*` questions | none |

### Chapter 3: Amateur (`ama`, 2,790 words)

Many values at once: vectors, strings, references, algorithms, pointers.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 3.1 | `ama.vectors`<br>A row of boxes | Make a vector two ways and reach one element by its position. | vector, element-type, index, brace-or-parenthesis, out-of-range | 380 | scene `row` (4 steps): a row filled by braces, a row filled by count and value, one box written by index; predict: `{4, 1}` against `(4, 1)`; cell: five `double` zeros, then set one | `cpp_ama_01`, `cpp_ama_09` | choose: how many elements two vectors have (not predict: `size()` comes in 3.2); choose: the index of the first element (0); spot: the index one past the end |
| 3.2 | `ama.growing`<br>Rows that grow | Add to a vector, count it, walk along it by index, and compare the count safely. | push-back, dot-operator, container-size, size-t, reallocation | 300 | scene `grow` (5 steps): a full row, a longer shelf, elements carried over, the new one added; predict: the size after two `push_back` calls; cell: append 21 to `ages` | `cpp_ama_02`, `cpp_ama_07` | predict: `size()` after three appends; choose: the type `size()` returns (`std::size_t`); spot: `size() - 1` on an empty vector |
| 3.3 | `ama.strings`<br>Text you can work with | Join strings, find a character and cut out a part. | std-string, concatenation, string-find, npos, substring | 330 | scene `letters` (4 steps): a position under each letter, `find` stopping at the first match; predict: `find` when the letter is absent; cell: join `street`, `", "` and `town` | `cpp_ama_03`, `cpp_ama_10` | predict: the position of the first `r` in `crumb` (1); choose: what `find` gives when nothing matches (`std::string::npos`); spot: two bare texts joined with `+` |
| 3.4 | `ama.references`<br>A second name for the same box | Let a function change the caller's variable, or read it without a copy. | reference, pass-by-reference, const-reference, dangling-reference | 350 | scene `two-labels` (4 steps): one box, two labels, a write through either; then the same call with a copy; predict: the caller's value after each version; cell: `empty_tray(int& buns)` that stores 0 | `cpp_ama_06` | predict: the caller's `int` after a by-reference call; choose: the parameter for reading a long string (`const std::string&`); spot: a reference returned to a local variable |
| 3.5 | `ama.range-for`<br>Visiting every element | Choose between a copy, a reference and a read-only reference in a loop. | range-for, auto, loop-copy | 300 | scene `walk` (4 steps): the loop name moving along the row, as a copy above it or a label on each box; predict: the vector after `auto` and after `auto&`; cell: add 2 to every element of `ages` in place | `cpp_ama_04`, `cpp_ama_05` | predict: a vector after a by-copy loop (unchanged); fill: the symbol that makes the write stick (`&`); choose: the form for printing long strings |
| 3.6 | `ama.algorithms`<br>Let the library do the loop | Read `begin()` and `end()`, sort a vector and total it with the right start value. | iterator, half-open-range, accumulate, standard-algorithm, std-max | 360 | scene `fold` (5 steps): a marker (its label is `here`) walking from `begin` to `end` while a total grows; predict: adding 0.5 four times from `0` and from `0.0`; cell: total the `int` elements of `votes` | `cpp_ama_08` | predict: the total that starts from `0` with decimals; choose: where `end()` points (one past the last); spot: the start value of the wrong type |
| 3.7 | `ama.pointers`<br>Addresses and pointers | Say what an address is, follow a pointer, and index through one. | address, pointer, dereference, nullptr, built-in-array, pointer-indexing | 400 | scene `arrow` (5 steps): numbered shelves, a box holding another box's number, a write through the arrow; scene `walk-pointer` (3 steps): `p[0]`, `p[1]` along a row; predict: a value after `*p = 9`; spot: following `nullptr` | `cpp_mas_08`, `cpp_mas_09` | predict: `x` after a write through `p`; choose: what `&x` gives (its address); choose: `p[2]` is (the third element from `p`) |
| 3.8 | `ama.headers`<br>Where std:: comes from | Pick the header a name needs and build a program from the command line. | header, namespace, using-declaration, build-command | 270 | anatomy: `g++ -std=c++17 -Wall -Wextra main.cpp -o bakery`; spot: a program missing `<numeric>`; cell: below a given `using std::cout;`, print a `std::max` (CppEngine drops a complete `using` line, so it cannot ask for one) | `cpp_ama_08` | choose: the header for `std::accumulate` (`<numeric>`); choose: what `-Wall` asks for (more warnings); spot: a bare `cout` with no `using` |
| 3.9 | `ama.recap`<br>Recap | Recall the chapter on one screen. | none new | 100 | none | the ten `cpp_ama_*` questions | none |

### Chapter 4: Intermediate (`int`, 2,970 words)

Your own types, from the first struct to operators and lambdas.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 4.1 | `int.structs`<br>Your own kind of box | Group fields into one type and give each a sensible default. | struct, data-member, aggregate-initialisation, default-member-initialiser | 310 | anatomy: a two-field struct; scene `box-of-boxes` (3 steps): one object, its fields, one field written; predict: fields left out of the braces; cell: `struct Bun` with `int grams = 60` | `cpp_int_01` | predict: a field with a default when no value is given; fill: the character after the closing brace (`;`); choose: how to reach a field (`object.field`) |
| 4.2 | `int.member-functions`<br>Functions that belong to a type | Write a member function and promise when it will not change the object. | member-function, implicit-object, const-member-function | 330 | scene `who-is-asking` (4 steps): the same function called on two objects reads two sets of fields; spot: a non-`const` getter called through a `const` reference; cell: `grams_left() const` | `cpp_int_03`, `cpp_int_10` | choose: what the trailing `const` promises; spot: the getter that needs `const`; predict: one function called on two objects |
| 4.3 | `int.classes`<br>Keeping the inside safe | Build an object that cannot start out wrong. | class, access-control, constructor, member-initialiser-list, explicit, invariant | 410 | first a class without a constructor, then the constructor by itself; anatomy: a constructor with an initialiser list; scene `build` (4 steps): members built in declaration order before the body runs; spot: outside code touching a `private` member; cell: `class Till` with two private members, `notes_` and `coins_` (one member would be the key of `cpp_int_02` under other names, B31) | `cpp_int_02` | choose: how `struct` and `class` differ (only in default access); choose: when the initialiser list runs (before the body); spot: assignment to a `private` member |
| 4.4 | `int.lifetime`<br>Clean-up you cannot forget | Predict when an object dies and use that to release something. | object-lifetime, destructor, destruction-order, raii | 350 | scene `scope` (5 steps): objects appear, the brace closes, destructors run last-in first-out; predict: the output of two objects in one scope; cell: `struct Door` that prints when it goes | `cpp_int_06` | predict: the order of three messages; choose: who calls a destructor (the closing brace); fill: the character before the destructor's name (`~`) |
| 4.5 | `int.grids`<br>A table in one row | Turn a row and a column into one index and hand back a writable element. | row-major, return-reference | 310 | scene `unroll` (5 steps): a 3 by 4 table unrolled into 12 boxes, one cell tracked by `row * width + col`; predict: the flat index of row 1, column 2 in a 2 by 3 table (another sum than the checkpoint); spot: the version that returns a copy | `cpp_int_05`, `cpp_mas_06` | predict: that flat index in a 3 by 4 table (9); choose: why return `double&` (so the caller can write); spot: row and column swapped |
| 4.6 | `int.operators`<br>Teaching + to your type | Write a two-sided operator as an ordinary function. | overloading, operator-overloading, non-member-function, braced-return | 290 | anatomy: an `operator-` signature for a `Money` type; predict: which function `a - b` calls; cell: `operator*` for `Money` and an `int` | `cpp_int_04` | choose: the name of the function behind `a - b` (`operator-`); fill: the missing `const` and `&`; choose: why the function sits outside the struct |
| 4.7 | `int.streams`<br>Printing your own type | Make `<<` understand your type and keep the chain going. | ostream, stream-operator | 270 | scene `chain` (4 steps): the stream handed along a chain and handed back each time; spot: the version that forgets `return`; predict: a chain with two objects | `cpp_int_07` | choose: why the stream is returned; fill: the type of the first parameter (`std::ostream&`); predict: one chained line |
| 4.8 | `int.compound`<br>Changing yourself, then handing yourself back | Write an operator that updates the object and can be chained. | this-pointer, return-self | 290 | scene `self` (4 steps): `this` as an arrow back to the object, `*this` as the object; predict: `(a += 2) += 3`; spot: a loop variable that is a copy | `cpp_int_08` | choose: what `*this` is (the object itself); predict: a chained update; spot: the missing `&` in the return type |
| 4.9 | `int.lambdas`<br>Small functions without a name | Store a small function in a variable and hand it to an algorithm. | lambda, capture-list, deduced-return-type, function-as-value | 310 | anatomy: a lambda that halves a value; predict: a sort with a `>` lambda; spot: `std::max(0, 1.5f)`; cell: a lambda `to_grams` from kilograms | `cpp_int_09` | choose: what the empty `[]` means (it takes nothing from outside); predict: a lambda call; spot: two arguments of different types given to `std::max` |
| 4.10 | `int.recap`<br>Recap | Recall the chapter on one screen. | none new | 100 | none | the ten `cpp_int_*` questions | none |

### Chapter 5: Experienced (`exp`, 3,540 words)

One recipe for many types, and who owns what.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 5.1 | `exp.templates`<br>One recipe, many types | Write one function that works for every type that supports what it does. | template, type-parameter, argument-deduction, instantiation | 330 | scene `stamp` (4 steps): two calls, two stamped-out functions; anatomy: the template header; predict: which `T` each call picks; cell: a template named `triple` | `cpp_exp_01` | choose: when the compiler writes the real function (when a call needs it); choose: `T` for `2.5f` (`float`; not predict, because nothing prints a type); spot: a call with a type that has no `+` |
| 5.2 | `exp.class-templates`<br>Containers for any type | Write a type with a type inside it, and a length the compiler knows. | class-template, value-initialisation, std-array, non-type-parameter, inner-product | 360 | scene `fit` (3 steps): `std::array` sizes as part of the type; predict: a `double` total started from `T{}`; scene `pairs` (4 steps): multiply pairs, add them up | `cpp_exp_07`, `cpp_exp_09` | choose: the value of `int{}` (0); choose: are `std::array<int, 3>` and `std::array<int, 4>` one type? (no); predict: a small inner product |
| 5.3 | `exp.heap`<br>Shelves you must hand back | Say when an object needs the heap and what goes wrong with bare `new`. | stack, heap, new-delete, memory-leak, double-delete | 330 | scene `leak` (5 steps): an object on the heap, the arrow lost, the object left behind; spot: the `return` that skips `delete`; predict: how many objects are left | `cpp_exp_02` | choose: what happens to the heap object when its pointer goes out of scope (it stays); spot: the leaking path; choose: deleting twice is (undefined behaviour) |
| 5.4 | `exp.unique-ptr`<br>One owner: std::unique_ptr | Give a heap object exactly one owner and hand it over on purpose. | ownership, unique-ptr, make-unique, arrow-operator, std-move, move-only | 420 | scene `one-key` (4 steps): owner, object, brace closes, object gone; anatomy: a `make_unique` line; predict: the output of a hand-over; spot: a copy of a `unique_ptr`; cell: own a `Mixer` | `cpp_exp_02`, `cpp_exp_08` | written in full in section 5.2 (the chapter keeps its order and questions; its object is a `Cake`, so that code fits 34 characters) |
| 5.5 | `exp.move`<br>Moving instead of copying | Tell a copy from a move and know what is left behind. | lvalue, rvalue, move-semantics, moved-from | 360 | scene `carry` (5 steps): copying every box against handing over the shelf; predict: the new owner's size after a move; spot: reading a moved-from string | `cpp_exp_03`, `cpp_exp_08` | choose: what `std::move` does by itself (it only gives permission); spot: the read after a move; choose: two safe things to do with a moved-from object (assign to it, destroy it) |
| 5.6 | `exp.errors`<br>When something goes wrong | Follow an exception out of a function and see why clean-up still happens. | exception, try-catch, stack-unwinding, noexcept | 300 | scene `unwind` (5 steps): a throw, frames coming off, destructors running, the catch; predict: which lines print; spot: the call that jumps over the manual clean-up | `cpp_exp_04`, `cpp_exp_06` | predict: the output of a throw past a destructor; choose: what `noexcept` promises (no exception leaves this function); choose: when destructors run during a throw |
| 5.7 | `exp.move-constructor`<br>A type that moves | Write a move constructor and say why vectors care about `noexcept`. | rvalue-reference, move-constructor, move-if-noexcept, rule-of-zero | 350 | scene `regrow` (5 steps): a vector growing, elements moved when the move cannot throw, copied when it might; anatomy: the head of a move constructor; spot: a member copied because `std::move` is missing | `cpp_exp_04` | choose: what a `T&&` parameter accepts in a move constructor (a value you may take from); spot: the member that is copied; choose: when to write none of these (when the members already do it) |
| 5.8 | `exp.shared-ptr`<br>Several owners | Share one object and know when it goes away. | shared-ptr, make-shared, reference-count, weak-ptr | 290 | scene `count` (5 steps): owners joining and leaving, the count reaching 0; predict: `use_count()` after a copy; spot: two objects that keep each other alive | `cpp_exp_05` | predict: the count after one copy and one goodbye; choose: when the object is destroyed (when the last owner goes); choose: which to reach for first (`unique_ptr`) |
| 5.9 | `exp.threads`<br>Two cooks, one bowl | See how two threads lose an update and lock it properly. | thread, data-race, critical-section, mutex, lock-guard | 380 | scene `lost-update` (6 steps): two threads read 5, both write 6; scene `locked` (4 steps): the second one waits; spot: a lock with no name; cell: guard a `push_back` into `orders` | `cpp_exp_06` | choose: what a data race is; spot: the unnamed `lock_guard`; choose: when the lock opens again (at the closing brace) |
| 5.10 | `exp.transform`<br>Lambdas that remember | Capture a value and apply it to one row or two. | capture-by-value, capture-by-reference, transform | 320 | scene `zip` (5 steps): two rows walked together into an output row; predict: a lambda's result after the captured variable changes; spot: a used name missing from `[]` | `cpp_exp_10` | predict: a by-value capture after a change; fill: the capture list; choose: where the results go when the output is the first row's `begin()` (back into the first row) |
| 5.11 | `exp.recap`<br>Recap | Recall the chapter on one screen. | none new | 100 | none | the ten `cpp_exp_*` questions | none |

### Chapter 6: Master (`mas`, 3,295 words)

Work done at compile time, and data laid out for speed.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 6.1 | `mas.constexpr`<br>Work done before the program runs | Write a function the compiler can run, and round a division up. | constexpr, constant-expression, ceiling-division | 310 | scene `early` (4 steps): the call replaced by its answer during compilation; predict: one call at compile time, one at run time, for a number of buns that fits exactly and one that does not (the checkpoint has the 10 items); cell: a `constexpr` function from dozens to eggs (the card of `constexpr` shows `to_seconds`) | `cpp_mas_01` | predict: how many groups of 4 hold 10 items (3); choose: can a `constexpr` function also run later? (yes); spot: a run-time value used as an array size |
| 6.2 | `mas.static-assert`<br>Checks that cost nothing | Stop the build when an assumption is false. | byte, sizeof, static-assert | 250 | scene `ruler` (3 steps): bytes under a `char`, an `int` and a `double`; predict: does the build stop; cell: assert that `double` is 8 bytes | `cpp_mas_02` | choose: the unit `sizeof` counts in (bytes); choose: when `static_assert` checks (while compiling); spot: the condition that is only known at run time |
| 6.3 | `mas.type-traits`<br>Asking about a type | Take a different path for a different type, with only one path compiled. | type-trait, if-constexpr, discarded-branch | 300 | scene `cut` (3 steps): the branch not taken falling away for each `T`; predict: which text a call returns; spot: a plain `if` whose other branch cannot compile | `cpp_mas_04` | choose: what `std::is_same_v<T, int>` gives (`true` or `false`); predict: the branch kept for `double`; choose: when the choice is made (while compiling) |
| 6.4 | `mas.sfinae`<br>Functions that step aside | Read an `enable_if_t` header and say for which types it exists. | overload-resolution, substitution-failure, enable-if, concepts | 370 | scene `line-up` (5 steps): candidates lining up for a call, one failing to form and stepping out; anatomy: an integer-only template header; predict: does a call with `9.0` compile | `cpp_mas_03` | choose: what happens to a candidate whose signature cannot form (it is ignored); choose: a mistake in the body of the function that was chosen (an error); spot: the condition the wrong way round |
| 6.5 | `mas.alignment`<br>Where data may sit | Predict padding and ask for a stricter alignment. | alignment, padding, alignas | 280 | scene `shelf-marks` (4 steps): fields placed on allowed marks, gaps appearing; predict: `sizeof` of a struct with a `char`, an `int` and a `char` (12; the text has the `char` and the `int`); spot: `alignas` in the wrong place | `cpp_mas_05` | predict: the size of an `int` and a `char`, whose gap is at the end (8 on common machines); choose: where `alignas` goes in a struct (between `struct` and the name); choose: what padding is (unused bytes) |
| 6.6 | `mas.flat-index`<br>Three numbers, one position | Fold any number of indices into one offset without memorising a formula. | tensor, horner-form, stride, chw-hwc | 350 | scene `fold-index` (6 steps): start with the outermost index, times the next size, plus the next index; predict: an offset in a 2 by 3 by 4 block; scene `planes` (3 steps): CHW against HWC | `cpp_mas_06` | predict: the offset of (1, 2, 3) in 2 by 3 by 4 (23); choose: the neighbour in memory (the last index plus 1); spot: the index multiplied by its own size |
| 6.7 | `mas.capacity`<br>Room before you need it | Prepare space for a known number of elements without adding any. | capacity, reserve, resize | 270 | scene `room` (5 steps): size and capacity bars during appends, with and without `reserve`; predict: size after `reserve(100)`; spot: `resize` followed by `push_back` | `cpp_mas_07` | predict: size after `reserve(100)` (0); choose: `resize(5)` on an empty vector leaves (5 elements); spot: the loop that ends with twice the elements |
| 6.8 | `mas.views`<br>Looking without copying | Read someone else's text for free and never outlive it. | string-view, non-owning-view, std-count | 290 | scene `window` (4 steps): a window sliding over a string, then the string dying; predict: a count of one letter; spot: a view of a temporary | `cpp_mas_10` | choose: what a view holds (a pointer and a length); spot: the view that outlives its text; predict: `std::count` on a short word |
| 6.9 | `mas.cache`<br>Why loop order matters | Order loops so memory is read in the order it is stored. | cache, cache-line, locality, loop-order | 350 | scene `lines` (6 steps): a 4 by 16 table of floats walked along rows, then down columns, on a toy cache that holds one line, counting fetches (4 against 64); spot: the index that makes the inner loop jump (one line, so that its repair is one line) | `cpp_mas_09` | choose: which walk fetches fewer lines (along the rows; nothing prints it); choose: floats in a 64-byte line (16); choose: which index belongs in the innermost loop (the one whose neighbours touch) |
| 6.10 | `mas.simd`<br>Eight at a time | Read an AVX load, work, store sequence. | simd, vector-register, intrinsic, unaligned-load | 330 | scene `lanes` (5 steps): eight numbers loaded, one instruction, eight stored; anatomy: `_mm256_loadu_ps`; spot: an aligned load from any old address | `cpp_mas_08` | choose: floats in a `__m256` (8); choose: what the `u` in `loadu` allows (any address); predict: a load, subtract, store on eight numbers |
| 6.11 | `mas.recap`<br>Recap | Recall the chapter on one screen, and say goodbye to the book. | none new | 195 | none | the ten `cpp_mas_*` questions | none |


## 4. Every question has a home

Each concept a C++ question needs, with the section that teaches it. I checked by script that every concept has one home and that no home is in a later chapter than the question's tier: 50 questions, 0 missing, 0 late. The script only compares lists made by the author, so it cannot find a concept nobody listed (`scientific-notation` was one, found in review); K5 of LEARNING.md 4.5 reads the keys for that. What each question assumes is `concepts.json` (LEARNING.md 4.7 for the first ten); this table is about the homes.

| Question | Concepts and their homes |
|---|---|
| `cpp_intro_01` | declaration, initialisation, name, int (`beg.variables`); semicolon (`beg.printing`) |
| `cpp_intro_02` | declaration (`beg.variables`); double, literal (`beg.types`); const (`intro.declarations`) |
| `cpp_intro_03` | cout, insertion-operator, string-literal, newline, std-prefix (`beg.printing`) |
| `cpp_intro_04` | output-chain, quote-kinds (`intro.output`); insertion-operator, newline (`beg.printing`) |
| `cpp_intro_05` | function, parameter, return-value (`intro.functions`); arithmetic-operator (`beg.math`) |
| `cpp_intro_06` | void (`intro.void`); function, parameter (`intro.functions`); output-chain (`intro.output`) |
| `cpp_intro_07` | bool (`beg.types`); comparison (`beg.decisions`); comparison-result (`intro.logic`); declaration (`beg.variables`) |
| `cpp_intro_08` | for-loop, loop-counter, running-total, off-by-one (`intro.loops`); compound-assignment, increment (`beg.changing`) |
| `cpp_intro_09` | integer-division, static-cast, type-conversion (`intro.division`); double (`beg.types`) |
| `cpp_intro_10` | function, return-value (`intro.functions`); conditional-operator (`intro.branches`); comparison (`beg.decisions`) |
| `cpp_ama_01` | vector, element-type, brace-or-parenthesis (`ama.vectors`) |
| `cpp_ama_02` | vector (`ama.vectors`); push-back, dot-operator (`ama.growing`); reference (`ama.references`) |
| `cpp_ama_03` | std-string, concatenation (`ama.strings`); string-literal (`beg.printing`) |
| `cpp_ama_04` | range-for, auto (`ama.range-for`); const-reference (`ama.references`); output-chain (`intro.output`); std-string (`ama.strings`) |
| `cpp_ama_05` | range-for, auto (`ama.range-for`); reference (`ama.references`); compound-assignment (`beg.changing`); literal-suffix (`intro.declarations`) |
| `cpp_ama_06` | function (`intro.functions`); void (`intro.void`); pass-by-reference (`ama.references`); increment (`beg.changing`) |
| `cpp_ama_07` | container-size, size-t (`ama.growing`); auto (`ama.range-for`); const-reference (`ama.references`) |
| `cpp_ama_08` | accumulate, iterator, half-open-range (`ama.algorithms`); literal-suffix, float (`intro.declarations`); header (`ama.headers`) |
| `cpp_ama_09` | vector, brace-or-parenthesis, index (`ama.vectors`); assignment (`beg.changing`); float (`intro.declarations`) |
| `cpp_ama_10` | string-find, npos (`ama.strings`); auto (`ama.range-for`); char (`beg.types`); const-reference (`ama.references`) |
| `cpp_int_01` | struct, data-member, default-member-initialiser (`int.structs`); float (`intro.declarations`) |
| `cpp_int_02` | class, access-control, constructor, member-initialiser-list (`int.classes`) |
| `cpp_int_03` | member-function, const-member-function (`int.member-functions`); container-size, size-t (`ama.growing`) |
| `cpp_int_04` | operator-overloading, non-member-function, braced-return (`int.operators`); const-reference (`ama.references`) |
| `cpp_int_05` | member-function (`int.member-functions`); row-major, return-reference (`int.grids`); index (`ama.vectors`) |
| `cpp_int_06` | struct (`int.structs`); destructor, raii (`int.lifetime`); cout (`beg.printing`) |
| `cpp_int_07` | ostream, stream-operator (`int.streams`); pass-by-reference, const-reference (`ama.references`); output-chain (`intro.output`) |
| `cpp_int_08` | operator-overloading (`int.operators`); compound-assignment (`beg.changing`); range-for (`ama.range-for`); this-pointer, return-self (`int.compound`) |
| `cpp_int_09` | lambda, deduced-return-type (`int.lambdas`); auto (`ama.range-for`); std-max (`ama.algorithms`); literal-suffix (`intro.declarations`) |
| `cpp_int_10` | struct, data-member (`int.structs`); const-member-function (`int.member-functions`); precedence (`beg.math`) |
| `cpp_exp_01` | template, type-parameter (`exp.templates`); const-reference (`ama.references`); function (`intro.functions`) |
| `cpp_exp_02` | unique-ptr, make-unique (`exp.unique-ptr`); heap (`exp.heap`); auto (`ama.range-for`) |
| `cpp_exp_03` | std-move (`exp.unique-ptr`); move-semantics, moved-from (`exp.move`); vector (`ama.vectors`) |
| `cpp_exp_04` | move-constructor, rvalue-reference (`exp.move-constructor`); noexcept (`exp.errors`); member-initialiser-list (`int.classes`); std-move (`exp.unique-ptr`) |
| `cpp_exp_05` | shared-ptr, make-shared (`exp.shared-ptr`); constructor (`int.classes`) |
| `cpp_exp_06` | mutex, lock-guard, thread (`exp.threads`); raii (`int.lifetime`); increment (`beg.changing`) |
| `cpp_exp_07` | class-template, value-initialisation (`exp.class-templates`); const-member-function (`int.member-functions`); accumulate (`ama.algorithms`) |
| `cpp_exp_08` | unique-ptr, move-only, std-move (`exp.unique-ptr`); push-back (`ama.growing`) |
| `cpp_exp_09` | non-type-parameter, std-array, inner-product (`exp.class-templates`); size-t (`ama.growing`) |
| `cpp_exp_10` | transform, capture-by-value (`exp.transform`); lambda (`int.lambdas`); iterator (`ama.algorithms`) |
| `cpp_mas_01` | constexpr, ceiling-division (`mas.constexpr`); integer-division (`intro.division`); parentheses (`beg.math`) |
| `cpp_mas_02` | static-assert, sizeof, byte (`mas.static-assert`); equality (`beg.decisions`) |
| `cpp_mas_03` | template (`exp.templates`); enable-if, substitution-failure (`mas.sfinae`); type-trait (`mas.type-traits`) |
| `cpp_mas_04` | if-constexpr, type-trait (`mas.type-traits`); template (`exp.templates`); literal-suffix, scientific-notation (`intro.declarations`) |
| `cpp_mas_05` | alignas, alignment (`mas.alignment`); struct (`int.structs`); built-in-array (`ama.pointers`) |
| `cpp_mas_06` | horner-form, chw-hwc (`mas.flat-index`); row-major (`int.grids`); size-t (`ama.growing`) |
| `cpp_mas_07` | reserve, capacity (`mas.capacity`); push-back (`ama.growing`); vector (`ama.vectors`) |
| `cpp_mas_08` | simd, vector-register, intrinsic, unaligned-load (`mas.simd`); pointer (`ama.pointers`) |
| `cpp_mas_09` | loop-order, cache-line (`mas.cache`); for-loop (`intro.loops`); pointer-indexing (`ama.pointers`); row-major (`int.grids`) |
| `cpp_mas_10` | string-view, std-count (`mas.views`); iterator (`ama.algorithms`); char (`beg.types`); size-t (`ama.growing`) |

**B65, the "Read more" section.** `book.json` names, for each section, the core questions whose "Read more" line and `book` command open it, in the field `for` (B60, E84). Each core question is in exactly one. It is the home of the first concept in its row above, except:

| Questions | Section |
|---|---|
| `cpp_intro_02`, `_07`, `_10` | `intro.declarations`, `intro.logic`, `intro.branches` |
| `cpp_ama_02`, `_06` | `ama.growing`, `ama.references` |
| `cpp_int_05`, `_06`, `_08`, `_10` | `int.grids`, `int.lifetime`, `int.compound`, `int.member-functions` |
| `cpp_exp_03`, `cpp_mas_03` | `exp.move`, `mas.sfinae` |

*Check:* `build.py`: 50 questions, each once, no section later than the question's tier.

The other concepts in section 3 (for example `call-stack`, `exception`, `padding`) are taught because the hints, the lessons or the next section lean on them.

## 5. Two sections in full: the quality bar

**READER.md section 5 owns the fence syntax.** A summary, so that the examples can be read here:

| Fence | Meaning |
|---|---|
| ```` ```cpp body id=x ```` | statements, compiled inside `main` (kinds in B40) |
| ```` ```output ```` | the exact output of the block above it, checked by the gate |
| ```` ```widget <kind> id=x ```` | `anatomy`, `scene`, `predict`, `spot` or `cell`; `key: value` lines, two-space indent for lists and code |
| ```` ```checkpoint ```` | two or three questions, each choice with its own feedback; `(x)` marks the right choice |
| `[[term]]`, `[[term\|shown text]]` | glossary card |
| `<<qid:cpp_intro_01>>` | question link, as in the lessons |

In a `scene`, each `step` lists the **whole** picture for that step, so any step can be shown on its own, a screen reader reads the caption, and reduced motion needs no animation. Marks after a part say what changed: `new`, `read`, `write`, `gone`.

### 5.1 `beg.variables`

<!-- SAMPLE A BEGIN -->
````markdown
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
````
<!-- SAMPLE A END -->

### 5.2 `exp.unique-ptr`

<!-- SAMPLE B BEGIN -->
````markdown
## One owner: std::unique_ptr {#exp.unique-ptr}

The bakery has a store cupboard with one key. Whoever holds the key looks after the cupboard, and empties it before going home. There is only one key, so nobody has to ask whose job it is.

Holding that key is called [[ownership]]. In the last section nobody was sure who should `delete` the object. It was missed, or done twice. [[unique-ptr|std::unique_ptr]] is the key: a small object that owns one thing on the heap and deletes it when the owner itself goes away.

Here is something to own. It tells us when it is destroyed.

```cpp item id=oven-timer
struct OvenTimer {
    explicit OvenTimer(int m) : minutes(m) {}
    ~OvenTimer() {
        std::cout << "timer gone after " << minutes << '\n';
    }
    int minutes;
};
```

And here is one owner, inside a pair of braces:

```cpp body id=one-owner uses=oven-timer
{
    auto timer = std::make_unique<OvenTimer>(25);
    std::cout << "baking for " << timer->minutes << '\n';
}
std::cout << "kitchen closed\n";
```

```output
baking for 25
timer gone after 25
kitchen closed
```

There is no `delete` anywhere, yet the timer is gone before the last line. `timer` is an ordinary local variable, so its destructor runs at the closing brace. That destructor deletes the `OvenTimer`. It is the clean-up you met with destructors, now looking after the heap.

```widget scene id=one-key follows=one-owner
title: One key, one cupboard
step: make_unique builds an OvenTimer on the heap. timer, on the stack, points at it and owns it.
  line: 2
  stack timer -> A new
  heap A OvenTimer minutes=25 new
step: The arrow follows the pointer to the object and reads minutes.
  line: 3
  stack timer -> A
  heap A OvenTimer minutes=25 read
  screen baking for 25
step: The brace closes. timer is destroyed, and it deletes what it owns.
  line: 4
  stack timer gone
  heap A OvenTimer minutes=25 gone
  screen timer gone after 25
step: Nothing is left on the heap.
  line: 5
  screen kitchen closed
```

```widget anatomy id=make-line uses=oven-timer
code: auto timer = std::make_unique<OvenTimer>(25);
piece: auto | the type, worked out for you | Here it is std::unique_ptr<OvenTimer>. The right side already says so.
piece: timer = | the owner | A variable on the stack. It gets what the right side makes.
piece: std::make_unique | the maker | Builds the object on the heap and gives you its only owner.
piece: <OvenTimer> | what to build | The type of the object.
piece: (25); | how to build it | These values go to OvenTimer's constructor.
```

To reach the object, use `timer->minutes` for a member, or `*timer` for the whole thing, as with a plain pointer.

### You cannot copy a key

Suppose two owners held the same object. Both would delete it, and deleting twice is undefined behaviour. So C++ refuses the copy before your program ever runs:

```cpp body error="use of deleted function" id=no-copy uses=oven-timer
auto timer = std::make_unique<OvenTimer>(25);
auto second = timer;
```

"Deleted function" sounds odd. It means the authors of `unique_ptr` switched copying off on purpose.

### Handing the key over

You can still give the key away. You say so out loud, with [[std-move|std::move]]:

```cpp item id=look-or-take uses=oven-timer
void show(const OvenTimer& t) {
    std::cout << "showing " << t.minutes << '\n';
}
void recycle(std::unique_ptr<OvenTimer> t) {
    std::cout << "taking " << t->minutes << '\n';
}
```

```cpp body id=hand-over uses=oven-timer,look-or-take
auto timer = std::make_unique<OvenTimer>(10);
show(*timer);
recycle(std::move(timer));
if (timer == nullptr) { std::cout << "hands empty\n"; }
```

```output
showing 10
taking 10
timer gone after 10
hands empty
```

Look at the two functions. `show` takes a `const` reference, so it only looks. `recycle` takes a `unique_ptr` by value, so it becomes the owner, and the timer dies when it is done. You can read who owns what from the first line of each function.

`std::move` does not move anything by itself. It says "you may take this". The new owner does the taking. After that, `timer` holds `nullptr`, so do not follow it until you give it something new.

### Do you need one?

Often you do not. `OvenTimer timer(25);` is shorter, and it cleans up too. Reach for `unique_ptr` when an object must stay after its braces close and returning it will not do, or when it is too big for the stack. It costs almost nothing: on common compilers it is the same size as a plain pointer.

### Your turn

```widget cell id=own-a-mixer
task: Make a variable mixer that owns a new Mixer built from 3, using std::make_unique.
ctx: fn void _q()
given:
  struct Mixer {
    explicit Mixer(int s) : speed(s) {}
    int speed;
  };
start: auto mixer =
key: auto mixer = std::make_unique<Mixer>(3);
accept: std::unique_ptr<Mixer> mixer = std::make_unique<Mixer>(3);
reject: Mixer* mixer = new Mixer(3); => raw `new`
hint: The type to build goes in angle brackets, and the 3 goes in the round ones.
```

You can now give a heap object one owner, look at it without taking it, and hand it over. Try <<qid:cpp_exp_02>>, then <<qid:cpp_exp_08>>.

```checkpoint
choose: When is the object behind a unique_ptr deleted?
  ( ) When you call delete | You never write delete here. Doing it yourself would delete twice.
  (x) When its owner is destroyed | Yes. The owner's destructor does it, on every way out.
  ( ) When the program ends | It happens much sooner, at the owner's closing brace.
spot: Which line does not compile?
  given:
    struct Mixer {
      explicit Mixer(int s) : speed(s) {}
      int speed;
    };
  code:
    auto big = std::make_unique<Mixer>(9);
    auto spare = big;
    auto last = std::move(big);
  answer: 2
  why: Line 2 asks for a copy. Line 3 hands the key over, which is allowed.
choose: You write a function that only reads a Mixer. What should it take?
  ( ) std::unique_ptr<Mixer> | That would take the key away from the caller.
  (x) const Mixer& | Yes. It looks, and leaves the owner alone.
  ( ) Mixer* that it deletes | Then two places would delete the same object.
```
````
<!-- SAMPLE B END -->

**Why these set the bar.** Each starts from the everyday picture, shows running code before any term, and has one mistake taught by a real warning or error. Every token used has been explained by that point: 5.1 uses one `<<` per statement because chains come in `intro.output`, and leans on `beg.printing` and `beg.first-program`, which come before it. I graded both samples against all C++, CUDA and HIP questions with the page's own engines: 0 passes (section 7); the editor's later additions to 5.1 (the `vary` cell, the coach lines) add no new spelling beyond `int loaves = 12;`. Chunk 12 put both samples and the entries of 6.2 through the parser, g++ 13.3 (Compiler Explorer) and the leak test, and corrected what failed; `tests/fixtures/book` holds the same text, and `tests/book_gate.py` compares the two.

## 6. Glossary

**Files:** `src/content/glossary/cpp/<chapter>.md`, one per chapter, joined and built like the book into a separately loaded file (C7). 161 entries. READER.md R125 owns the markup; the fields are fixed here, for all seven tracks. The other six tracks started with their beginner terms (E87); their books bring the rest (section 9).

| id | Field | Rule | Check |
|---|---|---|---|
| B20 | `id` | kebab-case. Equal to the concept id where there is one, so concept map, book and glossary share one name. | unique; `[a-z0-9-]+` |
| B21 | `term` | the spelling shown, for example `std::unique_ptr` | required |
| B22 | `also` | words that lead here: other names, with and without `std::`, folded concepts. An alias may carry its own section (`ceiling division @ mas.constexpr`). `glossary <word>` ignores case, spaces, `-`, `_` and a leading `std::`. | an alias belongs to one entry only, and its own section is never earlier than the entry's |
| B23 | `section` | the home section; tapping opens it | must exist in the book. A track without a book names a beginner item or page instead (`sql_beg_02`), which must exist in its `items.json` |
| B24 | `def` | at most 45 words, first sentence at most 20 and enough on its own. Uses no term from a later section unless it is linked. | word count; first-use lint |
| B25 | `example`, with optional `kind` and `given` | at most 4 lines. `kind: item`, `body` (the default) or `danger`, compiled as in B40: a function, a constructor or a template is an `item`. `given:` is setup in front that the card does not show, so a C++ example has none: a reader must see where each name comes from | gate |
| B26 | `questions` | ids of core questions that use it, worked out by the build from the concept map; authors do not type them. A locked question is shown as locked. | build |
| B27 | `see` | 0-3 related ids | must exist; an entry does not list itself |
| B28 | Coverage | every concept id is an entry id or an alias, and every `[[...]]` in the book resolves | `[[...]]`: build error; a concept without an entry: notice, an error once `final` (E85) |

### 6.1 The term list

Sorted by home section, so each writer sees their own terms. "Also covers" lists the concept ids folded into the entry; they resolve as aliases.

| Section | Terms: id (shown as; also covers) |
|---|---|
| `beg.program` | 2: program (also run-program, source-code, run-order), compiler (also build-command @ ama.headers) |
| `beg.printing` | 7: statement, semicolon, cout (`std::cout`; also flush @ intro.output), insertion-operator (insertion operator (`<<`); also output-chain @ intro.output), string-literal (also quote-kinds @ intro.output), newline (newline (`\n`), as the section writes it: inside quotes), std-prefix (`std::`) |
| `beg.first-program` | 4: include (`#include`), main-function (`main`), braces, comment |
| `beg.variables` | 8: variable (also variable-use), type, int (`int`), name, declaration (also prototype @ intro.void), initialisation (also uninitialised), keyword, task-words (task words; also task-given) |
| `beg.types` | 4: double (`double`), bool (`bool`; also comparison-result @ intro.logic), char (`char`), literal (also literal-suffix @ intro.declarations, scientific-notation @ intro.declarations) |
| `beg.changing` | 2: assignment (also compound-assignment), increment |
| `beg.math` | 2: expression (also arithmetic-operator), precedence (also parentheses) |
| `beg.decisions` | 3: condition, comparison (also equality, boundary @ intro.logic), if-else (`if` / `else`; also else-if @ intro.branches) |
| `beg.errors` | 4: compile-error, warning, undefined-behaviour, run-time |
| `intro.declarations` | 3: list-initialisation (also narrowing), const (`const`), float (`float`) |
| `intro.output` | 0: its ideas extend earlier entries |
| `intro.division` | 4: integer-division (also ceiling-division @ mas.constexpr), remainder, type-conversion, static-cast (`static_cast`) |
| `intro.logic` | 1: logical-operators |
| `intro.branches` | 2: conditional-operator (conditional operator (`?:`)), block-scope (scope) |
| `intro.loops` | 4: while-loop (`while` loop), for-loop (`for` loop; also loop-counter), off-by-one, running-total |
| `intro.functions` | 6: function, parameter (also argument), return-value (also missing-return @ intro.void, braced-return @ int.operators), function-call, pass-by-value, copy |
| `intro.void` | 2: void (`void`), call-stack |
| `ama.vectors` | 2: vector (`std::vector`; also brace-or-parenthesis, element-type), index (also out-of-range) |
| `ama.growing` | 5: push-back (`push_back`), dot-operator (dot (`.`)), container-size, size-t (`std::size_t`), reallocation |
| `ama.strings` | 2: std-string (`std::string`; also concatenation, substring), string-find (`find` and `npos`; also npos) |
| `ama.references` | 2: reference (also return-reference @ int.grids, dangling-reference, pass-by-reference), const-reference |
| `ama.range-for` | 2: range-for (range-based `for`; also loop-copy), auto (`auto`) |
| `ama.algorithms` | 4: iterator (also half-open-range), accumulate (`std::accumulate`), standard-algorithm, std-max (`std::max`) |
| `ama.pointers` | 5: address (address (`&x`)), pointer (also pointer-indexing), dereference (dereference (`*p`)), nullptr (`nullptr`), built-in-array (built-in array) |
| `ama.headers` | 2: header, namespace (also using-declaration) |
| `int.structs` | 4: struct (`struct`; also aggregate-initialisation), data-member, default-member-initialiser (default member initialiser), object |
| `int.member-functions` | 2: member-function (also implicit-object), const-member-function (const member function) |
| `int.classes` | 6: class (`class`), access-control, constructor, member-initialiser-list, explicit (`explicit`), invariant |
| `int.lifetime` | 3: object-lifetime, destructor (also destruction-order), raii (RAII) |
| `int.grids` | 1: row-major (row-major order) |
| `int.operators` | 3: overloading (also overload-resolution @ mas.sfinae), operator-overloading (also non-member-function), temporary |
| `int.streams` | 1: ostream (`std::ostream`; also stream-operator) |
| `int.compound` | 1: this-pointer (`this`; also return-self) |
| `int.lambdas` | 2: lambda (also function-as-value, deduced-return-type), capture-list (also capture-by-value @ exp.transform, capture-by-reference @ exp.transform) |
| `exp.templates` | 3: template (also type-parameter), argument-deduction, instantiation |
| `exp.class-templates` | 5: class-template, value-initialisation, std-array (`std::array`), non-type-parameter, inner-product (`std::inner_product`) |
| `exp.heap` | 4: stack, heap, new-delete (`new` and `delete`; also double-delete), memory-leak |
| `exp.unique-ptr` | 4: ownership, unique-ptr (`std::unique_ptr`; also move-only, make-unique), arrow-operator (arrow (`->`)), std-move (`std::move`) |
| `exp.move` | 3: rvalue (lvalue and rvalue; also lvalue), move-semantics, moved-from |
| `exp.errors` | 3: exception (also try-catch), stack-unwinding, noexcept (`noexcept`; also move-if-noexcept @ exp.move-constructor) |
| `exp.move-constructor` | 3: rvalue-reference, move-constructor, rule-of-zero (rule of zero) |
| `exp.shared-ptr` | 3: shared-ptr (`std::shared_ptr`; also make-shared), reference-count, weak-ptr (`std::weak_ptr`) |
| `exp.threads` | 4: thread, data-race, mutex (`std::mutex`; also critical-section), lock-guard (`std::lock_guard`) |
| `exp.transform` | 1: transform (`std::transform`) |
| `mas.constexpr` | 1: constexpr (`constexpr`; also constant-expression) |
| `mas.static-assert` | 3: byte, sizeof (`sizeof`), static-assert (`static_assert`) |
| `mas.type-traits` | 2: type-trait, if-constexpr (`if constexpr`; also discarded-branch) |
| `mas.sfinae` | 3: substitution-failure (SFINAE), enable-if (`std::enable_if_t`), concepts (concepts (C++20)) |
| `mas.alignment` | 3: alignment, padding, alignas (`alignas`) |
| `mas.flat-index` | 4: tensor, horner-form, stride, chw-hwc (CHW and HWC) |
| `mas.capacity` | 2: capacity, reserve (`reserve`; also resize) |
| `mas.views` | 2: string-view (`std::string_view`; also non-owning-view), std-count (`std::count`) |
| `mas.cache` | 1: cache (also locality, loop-order, cache-line) |
| `mas.simd` | 2: simd (SIMD; also vector-register), intrinsic (also unaligned-load) |

### 6.2 Fifteen entries in full

```text
id: variable
term: variable
also: variables, box
section: beg.variables
def: A labelled box in your program that holds one value. It has a type, a name and a value, and the value can change.
example:
  int loaves = 12;
see: declaration, type, assignment

id: declaration
term: declaration
also: declare, prototype @ intro.void, forward declaration
section: beg.variables
def: A line that tells the compiler a name exists and what type it has. `int loaves = 12;` declares loaves. A [[function]] can be declared first and written later.
example:
  int loaves = 12;
see: initialisation, function

id: type
term: type
also: types, data type
section: beg.variables
def: What kind of value fits in a box: a whole number, a decimal, a letter, some text. The compiler checks it before the program runs, and it never changes.
example:
  int eggs = 24;
  double flour_kg = 1.5;
see: int, double, bool

id: undefined-behaviour
term: undefined behaviour
also: UB, undefined behavior
section: beg.errors
def: Code that breaks a rule the compiler need not check. C++ then promises nothing: it may crash, print rubbish or seem to work. Reading a variable that never got a value is one case.
kind: danger
example:
  int rolls;               // no value yet
  int twice = rolls * 2;   // undefined behaviour
see: initialisation, index, nullptr

id: integer-division
term: integer division
also: whole-number division, truncation, ceiling division @ mas.constexpr
section: intro.division
def: Dividing one whole number by another drops everything after the point, so 7 / 2 is 3. Turn one side into a double first to keep the decimals.
example:
  int plates = 7 / 2;      // 3
  double each = 7.0 / 2;   // 3.5
see: remainder, static-cast

id: function
term: function
also: functions
section: intro.functions
def: A recipe with a name. It takes values, does some work and can hand one value back. You write it once and call it as often as you like.
kind: item
example:
  int perimeter(int w, int h) { return 2 * (w + h); }
  int fence = perimeter(3, 4);   // 14
see: parameter, return-value, void

id: reference
term: reference
also: &, pass by reference, dangling reference
section: ama.references
def: A second name for a box that already exists. Writing through it changes the original. It must be tied to a variable when it is made, and it must not outlive that variable.
example:
  int buns = 8;
  int& same = buns;
  same = 5;
  int now = buns;   // 5
see: const-reference, pointer, copy

id: pointer
term: pointer
also: pointers, raw pointer, T*, pointer indexing
section: ama.pointers
def: A box that holds the address of another box. `*p` follows it to the value. It may hold `nullptr`, which means "points at nothing" and must not be followed.
example:
  int buns = 8;
  int* p = &buns;
  *p = 9;
  int now = buns;   // 9
see: address, nullptr, unique-ptr

id: constructor
term: constructor
also: constructors, ctor
section: int.classes
def: The function that runs when an object is made. It has the type's own name and no return type. Its job is to leave the object ready to use.
kind: item
example:
  struct Till {
      explicit Till(int coins) : coins(coins) {}
      int coins;
  };
see: member-initialiser-list, destructor, explicit

id: raii
term: RAII
also: resource acquisition is initialization, scope-bound clean-up
section: int.lifetime
def: Tie a resource to an object: the constructor takes it, the destructor gives it back. Clean-up then happens on every way out, even when an error is thrown. The letters matter less than the habit.
example:
  {
      std::vector<int> ages(100);   // memory taken
  }                                 // memory given back
see: destructor, unique-ptr, lock-guard

id: template
term: template
also: templates, function template, type parameter, typename
section: exp.templates
def: A recipe with a blank for the type. The compiler fills the blank and writes the real function when you use it. It must make sense for the type you give it.
kind: item
example:
  template <typename T>
  T triple(T v) { return v + v + v; }
see: argument-deduction, instantiation, class-template

id: std-move
term: std::move
also: move
section: exp.unique-ptr
def: Permission to take a value's insides instead of copying them. It moves nothing by itself. Afterwards, only give the old variable a new value or let it go.
example:
  std::string label = "rye";
  std::string kept = std::move(label);
see: move-semantics, moved-from, unique-ptr

id: data-race
term: data race
also: race
section: exp.threads
def: Two threads use one variable at the same time, at least one writes, and nothing makes them take turns. The result is undefined behaviour. A mutex makes them take turns.
kind: item
example:
  void arrive(std::mutex& door, int& guests) {
    std::lock_guard<std::mutex> hold(door);
    guests += 1;
  }
see: mutex, lock-guard, thread

id: constexpr
term: constexpr
also: compile-time constant, constant expression
section: mas.constexpr
def: Marks a value worked out before the program runs, or a function the compiler can run that early. Such a function also works at run time.
kind: item
example:
  constexpr int to_seconds(int m) { return m * 60; }
  constexpr int oven_time = to_seconds(2);   // 120
  int shelf[oven_time];
see: static-assert, run-time

id: cache
term: cache
also: cache line @ mas.cache, locality, loop order
section: mas.cache
def: Small, fast memory beside the processor. It fetches a whole line, usually 64 bytes, at a time. Loops that use neighbours in order get most values for free.
given: std::vector<double> readings{1.5, 2.5};
example:
  double sum = 0.0;
  // neighbours, in order
  for (double x : readings) { sum += x; }
see: capacity, simd, stride
```

The shipped entries of `constexpr` and `cache` also explain the words folded into them (constant expression, compile time; cache line, locality, loop order), because each of those opens the card. `move` is no alias in the shipped entry of `std-move`: it is an everyday word, and B11 would ban it from chapters 1 to 4. The glossary finds `std::move` for it anyway (B22).

`race condition` is not an alias of `data-race`: correctly locked code can still have a race condition.

## 7. No leaked answers

`tests/answer_leak.mjs` grades every lesson block, hint and `reveal_why` against every question of its track; HIP lessons also face CUDA and C++, and have a near-copy bar of 0.90 (`lessonNearCopies`, with `maskedTokens` and `dice` from `tests/lib/near_copy.mjs`). The book must pass the same test, over more kinds of text.

I measured the present C++ lessons with that near-copy tool. Three lesson lines score **1.000**, meaning a C++ key with only the names changed: `cpp_intro_09` (`tier-introductory.md`), `cpp_ama_03` (`tier-amateur.md`) and `cpp_mas_06` (`tier-master.md`). They do not pass the grader, so CI is right to be green, but a flat 0.90 bar would fail short items for being ordinary C++. The rules below are set with that in mind.

| id | Rule | Check |
|---|---|---|
| B30 | No piece of book or glossary code passes any `cpp`, `cuda` or `hip` question, or any `write` item of the C++ beginner tier. Pieces: each block, with and without comments; the blocks of one section joined; every cell's start, key and accepts; every widget's and checkpoint's code, whole and line by line; glossary examples; `text` fences and outputs; each inline backtick span of two tokens or more, and the spans of one paragraph joined, also in headings and widget titles. Code is also read statement by statement, one to three in a row at each level of braces, so an answer beside other code on its line is found. | `answer_leak.mjs --track cpp` gains a `book` source reading `build.py --dump-book cpp`. 0 passes. The `type_along` items are exempt: they show their own answer. |
| B31 | Near copies: a run of whole lines may not score over 0.90 (masked) against a C++ key of **14 tokens or more**. Shorter keys, such as `int x = 4;`, are exempt from the score, not from B32. Every name that the code itself declares is masked, also a function, a type and a variable that looks called, as in `std::vector<int> v(3);`. | same script. A Horner offset for three indices is over the bar, so `mas.flat-index` works in steps and shows a four-index product. |
| B32 | Reserved names. The book declares nothing named: `bay_count tax_rate square print_total in_stock total ratio max_of bays full increment one_hot comma Point Counter count_ Tensor1D Vec2 Matrix Logger Grad relu Neuron forward add layer Layer owned Buffer table Embedding lock Tensor dot tile_count scale epsilon Lane8 idx activations va vb vsum count_tokens`, and no member function named `size`, `at` or `sum`. Inline code counts, and so do `#define`, `typedef`, the values of an `enum` and every name behind a comma. | The script derives the list from the names that the keys, preludes and heads of the C++ bank declare, and compares; a name added to the bank is reserved the same day. Free in the bank's own code: parameters, names of one letter, and the fields `data rows cols weight bias`. |
| B33 | Where a section teaches the shape a question asks for, it uses another type, value and purpose, as the third rung of the hint ladder does (a cube for a square). Reviewers ask: could a reader get the answer by changing names alone? For keys of 14 tokens or more the answer must be no, and B31 finds new names for what the key declares. | review, with B31 |
| B34 | The exam pool stays secret. No exam item's code (6 tokens or more) or prompt appears in the book, the glossary or a checkpoint. | the same script: exact match after collapsing spaces and case, and as a run of whole lines; for prompts the rule of B35 (many exam items ask "What does this print?") |
| B35 | The book says where an idea is asked ("the first Introductory question asks for this") and never quotes the prompt or the expected values. | review; prompt text of 8 words or more in a row is an error, in every text: headings, titles, `text` fences, outputs and comments too |
| B36 | The words "correct answer" and "solution" never sit beside a `<<qid:...>>` link. | lint |

## 8. Every code block compiles

### 8.1 Block kinds

There is one parser: `build.py`. `build.py --dump-book cpp` writes JSON: `blocks` (`section, id, file, line, kind, uses, code, output, error, warn, flags, threads`), `widgets`, `items` (the questions as GuidedEngine items), `prose` (paragraphs, list lines, headings, titles), `texts` (`text` fences), `glossary`, `words` (B3) and `page` (READER.md 4). The gate, the leak test and the page all read that. `--content DIR` reads another folder with `books/` and `glossary/`; the two samples live in `tests/fixtures/book`. No test parses the markdown a second time.

| id | Kind | Compiled as | Must |
|---|---|---|---|
| B40 | `body` | the `given` text, then `int main() { ... }` around the code | compile with no warning; with an `output` fence: run, exit 0, print exactly that |
| | `item` | at namespace scope | compile with no warning |
| | `program` | as written, with its own `#include` lines | compile, run, match |
| | any with `error="phrase"` | as above | **fail**, and the first error contains the phrase |
| | `danger` | as `body` | compile, print the `warn="..."` warning if one is given, and never be run. The page marks it "do not do this". |

- B41. `uses=a,b` puts earlier `item` blocks of the same section in front, in document order. A block may lean only on blocks it names, so each one is complete.
- B42. There is no "not compiled" kind for C++. A fragment that cannot compile is prose or an `anatomy` marked `because: fragment` (B53). Commands and compiler messages use `text` fences.
- B43. **Flags.** All: `-std=c++17 -pedantic-errors -Wall -Wextra -Werror -Wno-unused-variable -Wno-unused-but-set-variable -Wno-unused-parameter`. Runs add `-O1 -g -pthread -fsanitize=address,undefined -fno-sanitize-recover=all`; a block marked `threads` runs once more with `-fsanitize=thread` instead. `flags=avx2` on a block adds `-mavx2`, which the runner supports; a widget, a question or a card whose code holds `_mm256_...` gets it without asking (a block does not, so that `mas.simd` can show the error without the switch). `danger` and `error` blocks drop `-Werror`. Blocks that expect a warning are compiled to an object file, because `-fsyntax-only` (the question gate's mode) never reaches the pass that finds an uninitialised variable. Local g++ runs under `setarch -R`, which the sanitizers need on new kernels; Compiler Explorer cannot run `-fsanitize=thread`, so that run happens in CI only. Headers are `HEADERS_CPP` plus `<thread>` and `<stdexcept>`, except for `program`, which must bring its own. From `ama.headers` on, the text names the header of each tool in its blocks, in that section or before it, so that a reader can build them at home (`book_guards.py`).
- B44. **Outputs** are compared character by character after dropping one final newline and the blanks at the end of each line, which a reader cannot see: `std::cout << i << ' '` in a loop is fine. A run has 10 seconds. A block whose output can differ (addresses, thread order, times) may not have an `output` fence; it says so in prose.
- B45. No comment in a block states a result the gate does not check. `// 3.5` beside an expression is allowed only when an `output` fence prints that value, or in a glossary example. There only the form `type name = expr;   // value` counts: the gate checks that variable, for an `item` from a `main` it adds. Any other comment that states a result is an error: a number, a quoted text, `true`, `false`, `nullptr` or `{1, 2}` at its start or after a word or sign like `is`, `now`, `result`, `prints`, `=`, `->` or `:`, in `//` and in `/* */`. A `danger` example never runs, so it states none. The code of a widget states none either, but for a task cell whose `output` shows that value: in a question it would give the answer away.

### 8.2 Widgets

| id | Widget | What the gate proves |
|---|---|---|
| B46 | `predict` (all kinds) | The code is run; the option marked `(x)` or the `answer` must equal the real output. If the marked option says "error" or "not compile", and the program does not print that very text, the code must not compile. Each `accept` of a typed answer is the output but for blanks, quotes and capitals. Outputs of several lines are compared with every run of blanks as one space. Code that holds a template, an `#include` or a function with a body stands at namespace scope (so a program that runs then brings its own `main`); other code in `main`. A `fill` of a checkpoint must compile with every accepted text. |
| B47 | `spot` | The code fails to compile at the marked line, or the item names another reason in `because:` (`warning`, `danger`, `wrong result`), and its `fixed:` version compiles. Without `fixed:`, that line is taken out and the rest must compile, so it is the only one that fails. The compiler may name the next line instead, if its first error says that something was "expected" (a missing `;`). `wrong result`: both versions run and print different things. |
| B48 | `cell` | The key and every `accept` compile and give the same output if one is recorded; the `accept` lines become `structure_alts` (R81). Each passes CppEngine and each `reject` fails with its message, in Node. In chapters `beg` and `intro`, every `reject` also gets a `coach` or `miss` text, and that text is what the reader sees. A reply says only what is true of the code as typed: `tests/fixtures/book_replies.json` lists what readers typed and how each reply starts, and `book_cells.mjs` holds the cells to it. A task never asks for a name that is a word of the glossary, such as `cast` for votes (`book_guards.py`). A `vary` cell is run as R83 says. |
| B49 | `scene` with `follows=<block>` | The numbers in the last step's `box` parts are checked against that block's variables at the end of its scope, and each `screen` against a line of its output: they come in order, and the last one is the last line. Scenes without `follows` are checked by hand (B51). |
| B53 | `anatomy` | Its code compiles with no warning, at namespace scope or in `main` as in B46. `uses=` on the fence and `given:` put code in front; the page does not show it. Code that cannot stand alone, such as the head of a loop, says `because: fragment`; then it must fail to compile, and the gate counts it for the reviewer (B51). |

**A C++ cell does not run C++.** The page has no compiler. The cell is graded by CppEngine, exactly as the track's questions are, and then shows output that the gate recorded from g++. The button says CHECK, not RUN, and the first cell in the book explains it: "This page reads your code; it does not run it. The output below was recorded from a real compiler." What a wrong answer shows is R81; it is never "your C++ is wrong".

### 8.3 Where it runs

- B50. `tests/book_gate.py --book cpp` reuses the `Backend`, cache and flag helpers of `tests/cpp_compile_gate.py` and adds link and run. It runs in the CI job `cpp` (g++ 13.3 on `ubuntu-24.04`), after the question gate. Locally, `--godbolt --cache DIR` works as it does for questions: only public book code is sent. A self-test holds good and bad examples of each kind, so the gate is seen to fail. `--dry-run` needs no compiler: it does every other check, and the self-test with the compiler results recorded in `tests/fixtures/book_gate_selftest.json` (`--godbolt --record` writes them).

### 8.4 Technical review checklist (B51)

One reviewer, not the writer, goes through each section with this list and writes "yes" or a finding for every line.

1. Every sentence is true for C++17 as the standard says, not only on one machine. If it is only usual, it says "on common compilers" or "usually".
2. Each `scene` was traced by hand, step by step, against the code. Each `anatomy` marked `fragment` was read as C++.
3. Each analogy holds for the case shown, and nothing later contradicts it.
4. Every error or warning text comes from the gate's log and not from memory.
5. No term is used before its home section (B11 lint clean, and read for meaning).
6. The "common mistake" really is common, and the fix is shown.
7. Links go to questions that use the idea; glossary links point to the right entry.
8. None of these slips is present:

| Often written | Say instead |
|---|---|
| `int` is 32 bits | on common machines; the standard promises at least 16 |
| `std::move` moves the object | it gives permission; the constructor or assignment does the moving |
| a moved-from object is empty | valid but unspecified; only some types, such as `unique_ptr`, promise more |
| going past the end throws an error | `v[i]` is undefined behaviour; `v.at(i)` throws |
| an `int` that gets too big wraps round | overflow of a signed type is undefined; unsigned types wrap |
| the vector doubles its capacity | how much it grows is up to the library |
| `reserve(n)` gives capacity `n` | at least `n` |
| `make_shared` uses one allocation | it is recommended and is what common libraries do |
| `inline`, `constexpr` or `noexcept` makes code faster | say what it allows or promises |
| a reference is a pointer | a second name; how it is stored is the compiler's business |
| `struct` is for data and `class` for objects | only the default access differs |
| members are built in initialiser-list order | in the order they are declared |
| `const` means known at compile time | it means read-only through this name; `constexpr` means compile time |
| `string_view` is safe because it is read-only | it can outlive its text |
| an uninitialised variable holds what was in memory before | reading it is undefined: the compiler need not look there at all |
| `double` for a price | money is counted in whole cents; use a weight or a length as the example |
| the compiler stops at the line without `;` | it may name the next line |

### 8.5 Beginner-reader review (B52)

A second reviewer plays someone who has never coded. They read only the chapters so far, in order, and note every word they could not explain, every step that jumps, and every checkpoint they could answer without understanding or could not answer from the text. A chapter is done when no such note is open. For chapter 1, the reviewer also answers each checkpoint using only the section it belongs to.

## 9. The other six books

They ship in v5.0.0, with the C++ book: there is one release (product owner, 22 December 2026). The same frame: `src/content/books/<track>/`, six chapters, the same section ids scheme, widgets, glossary schema, leak rules, reviews and `final` switch. What changes per track is the engine behind cells and the gate behind blocks.

| Track | Prose target | Cells | Block gate | Diagrams it leans on |
|---|---|---|---|---|
| python | 16,000 | run in Pyodide (offered as a button: it is a large download) | CPython, output compared | names and lists, call frames |
| sql | 13,000 | run in the SQL worker | the page's SQLite (`tests/page_sqlite.py`) on the seeded tables | tables that filter, join and group live |
| javascript | 16,000 | run in the JS worker | Node; a cell also in the page's own worker | boxes, closures, the event loop |
| rust | 17,000 | checked by RustEngine, recorded output | `rustc`, edition 2024 | moves and borrows |
| cuda | 15,000 | checked by CudaEngine | nvcc 12.9; an `output` by g++ and `tests/lib/gpu_on_cpu.h` (B72) | thread grids, tiles, warps |
| hip | 12,000 | checked by HipEngine | ROCm 10.0 `amdclang++`, `HIP_CHECK` prelude; an `output` as for cuda | wavefronts, lane masks |

Together with C++ that is about 107,000 words, inside the plan's 80-120k.

Chapter themes (drawn from the present tier lessons, with the from-zero chapter added):

| Track | 1 Absolute Beginner | 2 Introductory | 3 Amateur | 4 Intermediate | 5 Experienced | 6 Master |
|---|---|---|---|---|---|---|
| python | programs, names, numbers, text, `print`, `if` | lists and dicts, conversions, conditions | loops, functions, tuples, f-strings | comprehensions, lambdas, sets, defaults | classes, inheritance, exceptions, collections | generators, closures, decorators, memoization |
| sql | what a table is: rows, columns, `SELECT`, `WHERE` | choosing, comparing, sorting, counting | ranges, patterns, `NULL`, `CASE`, aggregates | joins, groups, `HAVING` | windows, subqueries, unions | CTEs, recursion, pivots, JSON, upsert |
| javascript | programs, `let`, numbers, text, `console.log`, `if` | arrays, objects, template literals | `map`/`filter`/`reduce`, destructuring, spread | closures, `async`, errors, JSON | classes, promises, vectors | generators, proxies, typed arrays |
| rust | programs, `let`, `mut`, numbers, `println!`, `if` | tuples, arrays, `match`, functions | `Vec`, `String`, `Option`, `Result` | ownership, borrowing, iterators, closures | traits, generics, lifetimes | async, smart pointers, unsafe and FFI |
| cuda | why a GPU, host and device, arrays and pointers, many threads doing one job | kernels, launch, finding your element, how many blocks | bounds, copying memory, error checks | shared memory, barriers, tiles | warps, coalescing, streams | shuffles, atomics, tensor cores, profiling |
| hip | why a GPU, CUDA and HIP side by side, arrays and pointers, waves of threads | runtime API, launching, errors, wavefronts | 64-bit masks, streams, symbols, atomics | LDS, shuffles, what hipify leaves | events, lane masks, ranks | wave scans, cooperative groups, LDS budgets |

- B55. CUDA and HIP assume only C++ Absolute Beginner and Introductory (F4). So their first chapter teaches the array, the pointer, `p[i]` and `const float*` from zero, and may link to `cpp:ama.pointers` but not lean on it.
- B56. Until a book is `final`, `book` in its track prints the lessons and then says "The <track> book is not ready yet. Its lessons are above." (C7, R23). No text names a later version. No empty book file ships.
- B57. A section id that means the same in two tracks uses the same slug (`beg.variables`, `beg.decisions`, `beg.errors`), so that the books can link to each other: `<<sec:python:beg.variables|the Python book>>`. A link to a book that is not switched on is plain text on the page.

### 9.1 What is different for a writer

The files, fences, widgets and rules are those of sections 2 to 8. These points change with the language.

- B70. **Fences.** The language word is `python`, `sql`, `js`, `rust`, `cuda` or `hip`; the kinds are `body`, `item`, `program` and `danger`. `flags=` and `threads` are for C++ only. `warn=` needs a compiler, so not in Python, SQL and JavaScript; with one, a `body` that runs may have it too ("The compiler warns:"). A phrase in `error=` or `warn=` has 8 characters or more; in Rust it may start with the number, `error="E0382 borrow of moved value"`. `body async` is for Rust: the gate puts it in an async function and waits for it. A `program` in Rust, CUDA and HIP has its own `main`; a `body` gets one.
- B71. **Code that stops while it runs.** In Python, SQL, JavaScript and Rust an `error="phrase"` block may have an `output` fence below it: what the screen shows before it stops. It is required when something is printed. A phrase with double quotes in it stands in single quotes: `error='can only concatenate str (not "int") to str'`. A message of the compiler has none, and neither has a Python or JavaScript `SyntaxError` in the program itself, because then nothing ran. One that `JSON.parse` or `eval` throws comes while the program runs, so what was printed before it is shown.
- B72. **CUDA and HIP outputs.** No machine of this project has a GPU. The GPU compiler accepts every block first; then g++ runs it with `tests/lib/gpu_on_cpu.h`, a stand-in that has blocks, threads, barriers, `__shared__` memory, shuffles, votes, atomics, copies and streams. It runs three times: in order, with the threads and blocks backwards, and with each thread by itself, so that it sees what the others wrote only behind a barrier (atomics are always seen). An output that differs is refused, and so are two threads that write different values to one place, a barrier or a warp call that only some threads reach, a mask that leaves out lanes that call, a block of more than 1024 threads, and managed memory that the CPU reads before it waits. Fresh memory and `__shared__` memory hold rubbish, and an `...Async` copy arrives at the next wait. The page says in the first cell that no GPU ran the code. It keeps the two memories apart: a kernel that gets `&n` of a CPU variable, a CPU line that reads the card's memory, a copy in the wrong direction and an index outside the memory all stop the gate. In HIP every call that returns a status stands in `HIP_CHECK(...)`, or the compiler refuses the block. What the stand-in cannot run (textures, cooperative groups, tensor cores, timings) gets no `output` fence; the gate says so by name.
- B73. **Everything that prints is shown.** In Python, SQL and JavaScript a block without `output` must print nothing, and nothing may go to stderr alone. Python runs twice with other hash seeds, JavaScript once more in another time zone and language when the code asks for the date or the local form of a number: an output that differs is refused. In Python and SQL each block starts from nothing: an earlier block is there only with `uses=`. A SQL block runs on the site's own tables, freshly made.
- B74. **SQL outputs.** One line for each row, values with ` | ` between them, `NULL` as `NULL`, numbers as the page shows them (`3`, not `3.0`). With the names of the columns and a line of `-` and `+` below them, the page draws a real table, and the gate checks the names too.
- B75. **`run` cells** (Python, SQL, JavaScript). With `expect` a cell needs `task` and `key`: one program that prints it. The key is for the gate only and is not in the book's file. The starting code must end, and must not do the task already: a cell cannot start with an endless loop, so the text invites the reader to make one. With `key` a cell may have `accept:` and `reject:` programs, which the gate runs, and `coach:` and `miss:` lines, which the reader sees after a wrong try (a `coach` line also below an error). `tests/fixtures/book_replies.<track>.json` holds what readers typed and how each reply starts; the gate runs it. A cell with neither is for playing, and must run. JavaScript cells run in the page's own worker: it does not wait for a timer, so `await` it, and it shows `[1,2,3]` where Node shows `[ 1, 2, 3 ]`; blanks do not count there. What the page does not have is refused: `require`, `process` and `Buffer` in JavaScript, threads, processes, sockets and `asyncio.run` in Python.
- B76. **`task` and `vary` cells.** Rust, CUDA and HIP have `task`. `vary` needs an engine that cuts code into tokens: C++, CUDA and HIP. In Rust `closure: f64 | &f64` in a `task` cell gives the types between the bars of each closure of the key.
- B77. **`spot` in SQL.** The gate points at the line with the word that SQLite names. Without `fixed:` the rest must run without the line, or with the line in another place (`FROM` behind `WHERE`). A `predict` that asks how many rows come back says `asks: rows` and is answered by a number; one that asks which columns come back says `asks: columns` and is answered by their names. For a whole number the page also takes the word (`five`), and with `asks: rows` the word `rows` behind it (`5 rows`); build.py adds these forms.
- B78. **Glossary examples** in Python, JavaScript and Rust may also say what a line prints: `print("Open")   # Open`. `name = expr` with its value behind the comment sign works in all of them; SQL has no value comments; its example may be the drawn picture of a table. Entries that were there before the book name a beginner item as their `section`; that is a notice until `final`, and then each names a book section. The result of a printing line may stand on the line below it, when there is no room behind it. An example that must stop has `error:` with a phrase of the message (not in C++); the page does not show the phrase, so the text or a comment says that it stops.
- B79. **Leaks.** Each book is graded against the questions of its own track; CUDA and HIP books against C++, CUDA and HIP. B32 reserves the names of functions and types that the answers define; in Python, SQL, JavaScript and Rust a value may be called `total`.
- B80. **Code width.** A phone of 375 px shows 34 characters. Longer lines are a notice, and the browser test refuses them in a written section (WRITTEN, READER.md 9).
- B81. **Own tables.** `src/content/books/sql/world.sql` holds `CREATE` and `INSERT` statements, at most 6000 characters. The worker and the gate run it behind the site's own tables, before each block, cell and widget. Scenes may show its tables, and a name may not be the name of a site table.
- B82. **HIP: 64 lanes.** `32`, `31` or `0xffffffff` beside the name of a lane, a mask or a wave is an error. Only a `spot` and a `danger` block may show that mistake.
- B83. **More reasons in `because:`.** `wrong result` needs an `output`: what the code shows once the line is `fixed` (not in C++). `stops elsewhere`: the marked line is the mistake, and the program or the message stops at another one. `endless` (Python, SQL, JavaScript): the code never ends, and the fixed one does. A `fill` whose prompt says that something shows or prints needs an `output` too.
- B84. **Borrowed ideas.** CUDA and HIP teach ideas that have their row in the map of C++ or CUDA (L-28: no second row). Their home in this book is a place on that row, `{"kind": "book", "ref": "hip:intro.memory", "probe": ""}`. K2, B28 and B63 read it as a place of the HIP book.
- B85. **Probes.** Whoever writes a section also fills the empty `probe` of its book places in `concepts.json`: a few words that stand in the finished text and in no other section by accident. Until then K2 gives a notice, and a book with `final: true` gives an error.

### 9.2 The gate

`python tests/book_gate.py --book <track>` checks `src/content` and the fixture book of the track. `tests/book_bench.py` holds one bench per language and one set of rules for all six; `tests/book_bench_selftest.py` holds good and bad examples of each kind. Python, SQL and JavaScript need nothing but Python and Node, so `--dry-run` runs their books too. Rust, CUDA and HIP need `--godbolt --cache DIR` or a compiler; `--dry-run` uses `tests/fixtures/book_gate_selftest.<track>.json` for the self-test and checks the rest of the book as far as it goes without one. `--reasons` prints why each bad example is refused.

The fixture books, two sections per track in `tests/fixtures/book/books/<track>` and `glossary/<track>`, show every kind once. `node tests/lib/book_site.mjs --serve 8790 --all` opens them in a browser, and `--content src/content` the real drafts.

### 9.3 The seven worlds

A reader who opens a second book should be somewhere else. No two books share a place, a person or an animal, and a writer takes no word from another row. A new name is searched here and in all plans first. The plan of each book has its world in full; where this table and a plan disagree, change both. `tests/book_set.py` knows the jokes and exercises that once stood in two books.

| Book | Place | People | Animal | Words that are taken |
|---|---|---|---|---|
| cpp | a small bakery (B12) | the baker, without a name; "your cousin" with a second bakery | none | bread, loaves, trays, ovens, orders, recipes, chalkboard |
| python | the cloakroom of a small theatre in Little Wending | Mrs Thimble, Pip, Mr Bellows; Olive, Hugo, Maud, Ravi, Ingrid, Tomas | Monty, a tortoise | tags, numbered hooks, shelf, register, claim ticket, the late curtain |
| sql | the lost property office of the Mirrow line, a small railway | Odile Plum, Bram Tully, Ines Varga, Wilf Oakes; Mr Finch, Captain Moss, Ada Lund, Reverend Dole, Mrs Quince | a parrot that two people claim | stations, finds, claims, clerks, crowns, the slip across the counter |
| javascript | the Grand Pigeon, a small hotel by the sea | Mabel, Igor, Theo, Mrs Pettigrew; Bell and Reed as guests | Semicolon, a cat | corridor, drawers, the breakfast slip, night safe, doorman, lift |
| rust | Pinch, a small harbour | Marit, Odd, Juno, Tamsin | Gustav, a gull | boats, moorings, crab pots, log book, ferry, tides, signal flags |
| cuda | a postal sorting hall, at night | Mrs Quill, Barnaby, Ida, Mr Penhaligon | Parcel, a dog | post, letters, stamps, chutes, the tub, teams of sorters |
| hip | the football ground of Ditchwater Rovers | Mrs Okonkwo, Bernard, Young Tim | none; there is a robot | fans, cards, stands, scarves, turnstile, tea hut, whistle |

The lessons and the exams have a garage and the beginner glossary a kitchen: no book uses those either. Some small things stand in two places and mean different ones (the umbrella, a slip of paper, a counter); that is fine as long as the picture for an idea is not the same. Two pictures are shared on purpose: a warp is a *bench of 32* in the CUDA book and a wave is a *bench of 64* in the HIP book.

## 10. Writing chunks

**Before W1:** the reader's markdown parser, `--dump-book`, `tests/book_gate.py` (B50) and the book part of `answer_leak.mjs` (B30-B34) are merged and green on the two samples from section 5. They are the chunk "Book tools" in README section 4. Without them a writer cannot prove anything.

- B60. Files: `src/content/books/cpp/book.json`: `title`, `final`, `common_words`, and `chapters`, each with its `tier` and its `sections` as `{"id", "title", "for", "words"}` (B65; `words` is the target of section 3, for B2). **It is written in build chunk 1 with all 60 section ids and titles of section 3**, so that `read` references, `<<sec:...>>` links and `concepts.json` can be checked, and "Read more" lines shown, before the text exists. Later changes to it go through the integrator. Text: `00-welcome.md`, `01-beg.md`, `02-intro.md`, `03-ama.md`, `04-int.md`, `05-exp.md`, `06-mas.md`, and the glossary parts `src/content/glossary/cpp/<chapter>.md`. `src/content/glossary/cpp/terms.json` holds the list of 6.1 as `{section: {entry: [folded concepts]}}`, so that `[[...]]` can be checked before the entry is written; an entry must be in it. One writer per file, so parallel writers never meet. The text knows `##`, `###`, paragraphs, `- ` lists, backticks, the links of R65 and fences. Other markdown (bold, italics, numbered or nested lists, tables, rules, `[text](url)`, indented fences) and text above the first `##` of a chapter are errors, because the page would show them as typed or not at all.
- B61. Each writer also writes the glossary entries for their own sections, in their chapter's part file. The term list in 6.1 is fixed; a writer who needs another term asks the integrator.
- B62. `final` in `book.json` works as it does in `tests/hip_bank.json`: while it is `false`, missing chapters, words under target, links to unwritten sections and concept probes not yet in the text (K2) are notices (E85), and the page shows "being written" for them. W5 sets it to `true`; after that they are errors. The release needs `true`.

| Part | Holds | Agents |
|---|---|---|
| W1 | Chapter 1, the welcome page, its 36 glossary entries. Samples 5.1 and 5.2 compiled and corrected first. The PO reads chapter 1 before W2 starts (default if there is no answer in a day: go on). | 1 writer, 2 reviewers, 1 fixer |
| W2 | Chapters 2 and 3 in parallel, 22 + 24 entries | 2 writers, 2 reviewers, 1 fixer |
| W3 | Chapters 4 and 5 in parallel, 23 + 33 entries | 2 writers, 2 reviewers, 1 fixer |
| W4 | Chapter 6, 23 entries | 1 writer, 2 reviewers, 1 fixer |
| W5 | The whole book read in one pass: order of ideas, repeated jokes and comparisons, links, glossary against text, the leak and gate runs, `final: true` | 2 readers, 1 fixer |

The chunks these parts belong to, and their estimates, are in README section 4. Every chunk ends with a green branch, because `final` is still `false`.

- B63. **What a chunk hands back**, with the command output and not a summary of it:
  1. the files changed, and the word table from `build.py --check` for its sections;
  2. the last lines of `book_gate.py` (blocks compiled, run, expected failures) and of `answer_leak.mjs --track cpp` (pieces, gradings, passes, highest near-copy score and where);
  3. the list of concept ids taught, compared with section 3: none missing, none extra;
  4. both reviews with every finding and what was done about it;
  5. anything the writer was not sure is true, with the place in the text. An empty list needs the words "none".
- B64. A writer reads: this file's sections 1, 2, 5, 7, 8, their own rows of sections 3 and 6.1, the chapter before theirs (its recap if not yet written), and their tier's lesson. Not the whole book, and not the question bank: the leak test covers that.

## 11. Contract problems (all resolved; README section 3)

| id | Problem | Evidence | Replacement |
|---|---|---|---|
| BP1 | C6 and F4 meet a hole: raw pointers are taught nowhere, yet two C++ Master keys and the first CUDA question need them. | `grep pointer` in the five C++ tier lessons finds three lines: "two string literals are pointers", the words "smart pointers", and the `string_view` sentence. None says what a pointer is. `cuda_intro_01` asks for `float* out`. | The C++ book teaches them in `ama.pointers`, and the C++ Amateur lesson gets a section on them, because a book alone does not satisfy C6 (L-30, L-51). The CUDA and HIP beginner tiers must teach arrays and pointers **themselves** (F4 allows them only C++ beginner and introductory). |
| BP2 | F11's "live code cells" cannot run C++. | CLAUDE.md: C++ is pattern-matched, "no compiler in the page". | A C++ cell is checked by CppEngine and shows recorded output (8.2). Same for Rust, CUDA and HIP. Python, SQL and JavaScript cells do run. |
| BP3 | C6 says "concept lists"; one list for map, book and glossary is needed, or three will drift. | 224 C++ concepts here, 161 glossary entries. | The concept id is the glossary id. Folded concepts are aliases (B20, B28). `concepts.json` holds the ids, the book sections name them, and the build compares. |
| BP4 | C5's exam pool and the book's checkpoints could repeat each other. | About 150 checkpoint questions here, 30 or more exam items there, on the same ideas. | B34: no shared code or prompt, tested. |

## 12. Open questions, with the default I chose

| # | Question | Default |
|---|---|---|
| BQ1 | British or American spelling? The lessons say "initialise", the prompts "initialize". | British prose in the book, as in the lessons; both spellings work as glossary aliases. |
| BQ2 | May local gate runs send book code to Compiler Explorer? | Yes, as `cpp_compile_gate.py --godbolt` already does with public snippets. CI never does. |
| BQ3 | Should the C++ beginner tier's "read" pages repeat chapter 1? | No. They are short summaries that link to the section. Chapter 1 has nine sections; L.. maps its ten items onto them. |
| BQ4 | Do the three lesson lines that score 1.000 need changing? | Yes, a small change in the audit (another shape, not only other names). They pass every test today, so it does not block v5.0.0. |
| BQ5 | Is a printed or downloadable book wanted? | Not in v5.0.0. |

## 13. Size

Prose about 110 KB, code and widget text about 130 KB, glossary about 45 KB: roughly 290 KB of source. The page file is larger, because it holds coloured code and a plain copy of each widget: the two samples come to 28 bytes a word, so the whole book to 485 to 540 KB, 120 to 160 KB compressed. The budget is E83. It loads only when the book opens (C7), so the first page does not grow.
