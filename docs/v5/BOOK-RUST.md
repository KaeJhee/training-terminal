# v5.0.0 Foundations: the Rust book and glossary (editorial spec)

Section owner: BOOK-RUST. Base: `cd77534`. Requirement ids start with **RS**.
This file holds only what differs from [BOOK-CPP.md](BOOK-CPP.md). Everything it does not mention is as there: promise (with "Rust" for "C++"), voice (B10-B17), block shape, fence syntax, widgets, glossary fields (B20-B28), leak rules (B30-B36), reviews (B51, B52), files and `final` (B60-B64). Where that file says "C++", "CppEngine" or "g++", read "Rust", "RustEngine" and "rustc", unless section 6 says otherwise.

| id | What differs | Check |
|---|---|---|
| RS1 | The language is Rust, edition 2024, on stable rustc 1.85 or later. No nightly feature, no crate from outside the standard library, no `let` chain (they need 1.88). | section 6 |
| RS2 | 60 sections: 54 with text to learn from, 6 recaps. Target **17,000 words** with the welcome page. The hard limits of B2 stay (14,000 to 20,000; a section may miss by 20%, a chapter by 10%). | the word table of `build.py` |
| RS3 | Out of scope, and said so on the last page: writing macros, modules over several files, tests, const generics, `Pin`, streams, writing an async runtime, inline assembly. `RefCell`, `Weak` and channels are named once and not taught. No core question needs any of them. | reviewer reads the last page against this row |
| RS9 | **The five refusals.** `int.ownership`, `int.copies`, `int.borrowing`, `int.exclusive` and `int.borrow-rules` say no five times in a row, and that is where people stop. So each of the five ends, just before its checkpoint, with one line that starts "What this saved you from:" (without the "just" of an earlier plan: it is a banned word, B13). 4.1: two owners who both clear the same row away. 4.2: a change to the copy that quietly changes the first text too. 4.3: a function that keeps or empties a row it was only asked to read. 4.4: a row that changes while nobody at the call can see it. 4.5: a reader who looks at a row that has just been moved to a longer shelf. | review |
| RS10 | A checkpoint has at least one item in which the reader produces something: a `predict`, a `fill` or a `spot`. Only `beg.program` has none, because no code has been shown yet. | the last column of section 1 |
| RS4 | The book never compares Rust with another language. Our reader has not met one. The one exception is `mas.ffi`, which is about calling from C. | review |

## 1. Table of contents

Section ids, columns and widget names as in BOOK-CPP.md section 3. Slugs that mean the same as in the C++ book are the same (B57): all of chapter 1, and `intro.branches`, `intro.loops`, `intro.functions`, `ama.growing`, `ama.strings`, `exp.errors`. In *Questions*, the ones in **bold** are the `for` of `book.json` (B65), the others are "try this next" or "where this leads". A cell shows its key. A piece of more than 34 characters stands on one line here, because a table cannot do otherwise; **in the book it is written as in 6.6**, where every piece is laid out for a phone and compiled.

If the widgets of a section outgrow its prose (B3), the second predict goes first, then the second spot; never the cell and never the first scene.

Totals: 60 sections, 199 concepts (106 from the terminal, 93 new), 16,190 words in sections + 660 in recaps + 150 on the welcome page = **17,000**. Widgets as built: 50 scenes, 16 anatomies, 37 predicts, 34 spots, 43 cells, 22 blocks that stop on purpose and 2 that draw a warning, and a checkpoint in every section but the recaps.

### Chapter 1: Absolute Beginner (`beg`, 2,800 words)

From nothing to a program that stores a value, changes it and makes a choice.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 1.1 | `beg.program`<br>What a program is | Say in order what happens between typing a line and seeing its result. | program, run-order, source-code, compiler, run-program | 240 | scene `from-text-to-screen` (5 steps, `tile`): the text, the compiler reading it, a program coming out, the program printing; the last step has a typo and stops at the compiler | none | choose: who turns your text into a program? (the compiler); choose: the last line has a typo, what does the first line print? (nothing, the program was never built) |
| 1.2 | `beg.printing`<br>Putting words on the screen | Write one line that prints a text, and end it properly. | println, string-literal, semicolon, statement, print-macro | 300 | anatomy: `println!("The ferry is in");`, whose piece `(...)` says once "round brackets, also called parentheses"; from then on the book says round brackets; predict: `print!("Low");` and `println!("tide");` give `Lowtide`; cell: print `Low tide at six` | **`rs_intro_04`** | choose: how many lines two `println!` make (two); fill: the mark that belongs to `println` (`!`); spot: a text without its closing quote |
| 1.3 | `beg.first-program`<br>Your first program, piece by piece | Name every piece of a five-line program and say where it starts. | main-function, braces, comment | 290 | anatomy: a whole program, `fn main() { ... }` with a comment and one print line; predict: three print lines, the middle one behind `//`; spot: the print line that lacks its `;` (never the last one, see 6.4) | none | choose: where does the computer start? (at `main`); choose: what does it do with a comment? (skips it); spot: the first of two print lines has no `;` |
| 1.4 | `beg.variables`<br>What a variable is | Make a variable, name its parts, and print what it holds through a hole in the text. | binding, let, name, keyword, placeholder, task-words, task-given | 370 | anatomy: `let boats = 7;`; scene `two-boxes` (3 steps, `box`): two boxes appear, one is read into the hole; predict: the same program with a 5 in the box; predict: `println!("boats")` against a hole; cell: `let buoys = 9;` | `rs_intro_01`, `rs_intro_02` | choose: which piece of `let ropes = 24;` is the label? (`ropes`); predict: two boxes, one hole; spot: a name that starts with a digit |
| 1.5 | `beg.types`<br>Kinds of value | Pick the type for a whole number, a number with a point and a yes or no, and write it down. | type, i32, annotation, type-inference, f64, bool | 330 | scene `shapes` (4 steps, `box`): three boxes of different shape; a 2.5 is turned away from an `i32` box, nothing is cut off; predict: `println!("{}", 2.0)` shows `2`; cell: `let depth: f64 = 3.5;` | **`rs_intro_01`**, **`rs_intro_03`** | choose: the type for a depth in metres (`f64`); choose: what `let n: i32 = 6.5;` does (the compiler refuses it); fill: the sign between name and type (`:`) |
| 1.6 | `beg.changing`<br>Changing what is in the box | Say why a box is closed at first, open it with `mut`, and give it a value worked out from its old one. | immutable, mut, assignment, compound-assignment | 330 | block with `error=` E0384; scene `slate` (4 steps, `box`): the right side first, then the old value is wiped; predict: `k = k + 3; k += 2; k -= 1;`; cell: given `let mut crabs = 6;`, add 4 to it | **`rs_intro_02`**, `rs_exp_08` | predict: the value after three changes; choose: what `mut` allows (a later line may put a new value in); spot: the second line that changes a box made without `mut` |
| 1.7 | `beg.math`<br>Doing sums | Write a sum that Rust works out the way you meant. | arithmetic-operator, expression, precedence | 240 | scene `reduce` (4 steps, `expr`): `2 + 3 * 4` shrinks one sum at a time, then `(2 + 3) * 4`; cell: the ferry fare, 3 for each person and 2 for the boat, `let cost = people * 3 + 2;`, given `let people = 4;`; predict: `20 - 3 * 4` | `rs_intro_08` | predict: `19 - 2 * 5` (9; an 8 would repeat the predict above); choose: where the round brackets go to make `2 + 4 * 3` give 18; choose: which sign goes first in `9 + 2 * 5` |
| 1.8 | `beg.decisions`<br>Asking a question | Run a line only when something is true, and another line when it is not. | condition, comparison, equality, if-else | 320 | scene `fork` (4 steps, `fork`): the question comes out false and the other road lights up; predict: one value and three questions, just below, on and above the edge; spot: `if wind = 9`; cell: print `stay in` when `wind` is above 8 | `rs_intro_07` | predict: the branch taken when the value sits on the edge; spot: one `=` in the question (rustc refuses it); choose: what `!=` asks (are they different?) |
| 1.9 | `beg.errors`<br>When the compiler says no | Read an error message, find the line, and fix the first mistake first. | compile-error, error-code, warning, run-time | 280 | anatomy (`because: fragment`): one real rustc message with its code, place and help line; spot: three broken programs of four lines (missing `;`, misspelt name, missing quote) | none | choose: which of five errors to fix first (the top one); spot: the misspelt name; choose: what a warning means (the program is built, have a look) |
| 1.10 | `beg.recap`<br>Recap | Recall the chapter on one screen. | none new | 100 | none | the ten `rs_beg_*` items and the exam | none |

### Chapter 2: Introductory (`intro`, 2,830 words)

Numbers, text, rows, loops, functions and `match`.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 2.1 | `intro.numbers`<br>Numbers that do not mix | Divide whole numbers knowingly, and turn one kind of number into another on purpose. | integer-division, remainder, type-conversion, overflow, literal-suffix | 300 | scene `sharing` (4 steps, `tile`): 17 crabs on 5 plates, 2 left over, then the same sum with `as f64`; predict: `17 / 5` and `17 % 5`; block with `error=` E0277 (`2 * 1.5`); cell: `let share: f64 = kilos as f64 / 4.0;` | none | predict: `23 / 6` and `23 % 6`; choose: where `as f64` must stand (on the whole number, before the division); choose: what `big as u8` gives when `big` is 300 (44: the top is cut off, without a word) |
| 2.2 | `intro.branches`<br>Choosing between values | Join two questions, and let an `if` hand back a value. | comparison-result, logical-operators, else-if, if-expression, block-value | 340 | scene `lamps` (4 steps, `tile`): `&&`, `\|\|` and `!` on two harbour lights; predict: an `else if` ladder; spot: a `;` behind a value in the braces; cell: `let flag = if wind > 8 { "red" } else { "green" };` | **`rs_intro_07`**, `rs_exp_07` | predict: `5 > 5` (false); fill: the sign for "both must be true" (`&&`); choose: why the two values need the same type (one box, one type) |
| 2.3 | `intro.text`<br>Words that shout | Say what the `!` means, write the type of a text, and print names inside the braces. | macro, str-slice, escape, inline-argument | 270 | anatomy: `let ferry: &str = "Tern";`; predict: `println!("thief: {thief}")`; spot: single quotes round a word; cell: print `Tern sails at 8` through a hole (a longer text does not fit a phone) | **`rs_intro_06`**, `rs_intro_04`, `rs_intro_09` | choose: what `!` says (a macro: Rust writes code from it); fill: the type of a text in quotes (`&str`); choose: how many lines a text with two `\n` makes (three) |
| 2.4 | `intro.tuples`<br>Two things in one box | Put a few values in one box, read them by place, and unpack them. | tuple, tuple-field, destructuring | 240 | scene `parcel` (3 steps, `object`): a pair is made, `.1` is read, the pair is unpacked into two boxes; predict: `tide.1`; spot: `tide.2` on a pair; cell: `let tide = ("high", 6);` | **`rs_intro_10`**, `rs_mas_09` | choose: the place of the first value (0); predict: two boxes after `let (a, b) = (4, 7);`; choose: may the values have different types? (yes) |
| 2.5 | `intro.vectors`<br>A row of moorings | Make a row, read its type aloud, reach one value, and say what happens past the end. | vec, type-argument, index, out-of-range, panic, debug-format | 330 | scene `row` (4 steps, `row`): a row is filled, one place is read, one is changed; block with `error="index out of bounds"`, which stops while it runs; predict: `{:?}` of a row; spot: `boats[2]` in a row of two; cell: `let depths = vec![2.5, 4.0, 3.5];` | **`rs_intro_05`**, `rs_ama_03` | predict: `row[1]` in the row 7, 4, 9 (4); choose: how to read `Vec<f64>` aloud (a Vec of f64); choose: what a place past the end does (the program stops with a message) |
| 2.6 | `intro.loops`<br>Doing it again | Write a loop that runs the right number of times and adds things up. | for-loop, range, while-loop, loop-break, running-total | 350 | anatomy: `for trip in 1..4 {`; scene `loop-trace` (6 steps, `box`): the counter and a total, round by round; predict: `1..4` against `1..=4`; cell: add every number of `0..5` to `sum` | `rs_exp_09` | predict: the rounds of `0..3` (0, 1, 2); choose: how often `for k in 2..6` runs (4); spot: `total = 5;` in a loop, where `+=` is meant (the `while` that never ends, `because: danger`, is a spot in the section itself) |
| 2.7 | `intro.functions`<br>Jobs with a name | Define a function that takes values and gives one back, then call it. | function, parameter, argument, return-type, return-value, function-call | 350 | anatomy: `fn fare(people: i32) -> i32 { people * 3 + 2 }`; scene `call` (5 steps, `frame`): the value is copied in, the last line comes back; predict: a call inside a sum; cell: `fn change(paid: i32, price: i32) -> i32 { paid - price }` | **`rs_intro_08`**, `rs_ama_07`, `rs_int_01` | choose: what `->` announces (the type that comes back); predict: a call with two arguments; fill: the type behind the colon of a parameter |
| 2.8 | `intro.unit`<br>The semicolon that eats the answer | Tell a function that hands something back from one that does not, and say how long a name counts. | unit-type, lost-value, block-scope, shadowing | 230 | block with `error=` E0308 (a `;` behind the last value); scene `braces` (4 steps, `box`): an inner box with the same name comes and goes; predict: a name used again with a second `let`; cell: `fn ring(times: i32)` that prints `ding` and the number | `rs_int_02` | spot: the `;` that throws the answer away; choose: what a function without `->` gives back (nothing worth keeping, written `()`); predict: the outer box after the inner braces close |
| 2.9 | `intro.match`<br>One value, many cases | Write a `match` that covers every case. | match, match-arm, pattern, or-pattern, wildcard, exhaustive-match | 320 | anatomy: a three-arm `match` on the number of flags; scene `sorter` (4 steps, `tile`): the value goes down the arms and stops at the first that fits; block with `error=` E0004; cell: `let crew = match wind { 0 => 1, 1..=5 => 2, _ => 4 };` | **`rs_intro_09`**, `rs_ama_06` | predict: a value that two arms fit (the upper one wins); choose: what `_` takes (all that is left); spot: the arm of a `match` that has to take all the rest |
| 2.10 | `intro.recap`<br>Recap | Recall the chapter on one screen. | none new | 100 | none | the ten `rs_intro_*` questions | none |

### Chapter 3: Amateur (`ama`, 2,530 words)

Rows that grow, text you own, and values that may be missing.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 3.1 | `ama.growing`<br>Rows that grow | Start with an empty row, add to it, and tell `::` from the dot. | empty-vec, associated-function, method, dot-operator, vec-push | 330 | scene `grow` (5 steps, `row`, `meter`): an empty row, two pushes, a longer shelf when the old one is full; predict: `{:?}` after two pushes; spot: a `push` on a row made without `mut`; cell: given `let mut pots = vec![4];`, push 6 and then 2 | **`rs_ama_01`**, `rs_int_02` | choose: what stands before `::` (the type), and before the dot (a value); predict: the row after three pushes; choose: where `push` puts the value (at the end) |
| 3.2 | `ama.counting`<br>How many, and the last one | Count a row, reach its last value, and keep `usize` apart from `i32`. | length, usize, usize-underflow | 290 | scene `last-place` (3 steps, `row`): four values, places 0 to 3, so the last place is the length minus 1; predict: `len` and the last value; spot: an `i32` used as a place (E0277); cell: `let last = pots[pots.len() - 1];` | **`rs_ama_03`**, `rs_int_01`, `rs_exp_09` | predict: the length of a row of three; choose: the type of a length (`usize`); choose: `len() - 1` on an empty row (a normal test build stops there; a release build goes on with a giant number. The text says both) |
| 3.3 | `ama.strings`<br>Text of your own | Make a `String`, let it grow, build one with `format!`, and say what `len` counts. | owned-string, to-string, push-str, format-macro, utf-8 | 340 | scene `chalk` (4 steps, `stack`, `heap`): the text in the program against the text you own, which grows. **The first use of these two parts:** the caption calls them "the desk" and "the big shed", and the prose says in one sentence each what they are for; predict: `"é".len()` is 2 (typed as one character, slip 55); spot: `String` expected, `&str` found (E0308); cell: `let sign = format!("{} is open", place);` | **`rs_ama_02`**, `rs_exp_01`, `rs_exp_02` | choose: which of the two can grow (`String`); predict: a text after `push_str`; choose: what `len` counts on a text (bytes) |
| 3.4 | `ama.option`<br>Maybe a crab | Read `Some` and `None`, and say why the compiler makes you look first. | option, no-null | 300 | scene `pots` (4 steps, `object`): a pot with a crab, an empty pot, and the empty pot added to a number by mistake; block with `error=` E0369 (`pot + 1`); predict: `{:?}` of `Some(3)`; cell: `let pot: Option<i32> = None;` | **`rs_ama_04`**, `rs_exp_09` | choose: how to read `Option<i32>` (maybe an i32); choose: why `pot + 1` is refused (a pot is not a number); fill: the word for the empty one (`None`) |
| 3.5 | `ama.opening`<br>Lifting the lid | Open an `Option` with `if let` when one case matters, with `match` when both do. | if-let, option-match, let-else | 340 | anatomy: `if let Some(kilos) = pot {`; scene `lid` (4 steps, `fork`): the same lines with a full pot and an empty one; predict: a `match` whose `Some` arm works with the value; cell: `let sold = match pot { Some(k) => k * 2, None => 0 };` | **`rs_ama_05`**, **`rs_ama_06`**, **`rs_ama_10`**, `rs_exp_09` | predict: `if let` on `None` (prints nothing); choose: when `Some(_)` will do (the value is not needed); spot: the `match` that forgets `None` |
| 3.6 | `ama.fallback`<br>A spare, or a gamble | Take a value out with a fallback, and know what `unwrap` and `expect` risk. | unwrap-or, unwrap, expect | 260 | scene `spare` (3 steps, `object`): `unwrap_or` on a full pot and on an empty one; block with `error=` (`unwrap` on `None`, while it runs); predict: `unwrap_or` on `Some(4)`; cell: `let crew = answer.unwrap_or(2);` | **`rs_ama_08`**, `rs_mas_09` | predict: `unwrap_or(5)` on a `None` (5); choose: what `unwrap` does with `None` (the program stops); choose: what the text in `expect("no crew")` is for (it is shown when the program stops) |
| 3.7 | `ama.first`<br>The first one, if there is one | Ask a row for a value without risking a stop, and read the `&` in the answer. | reference, first-element | 290 | scene `look` (4 steps, `row`, `label`): `first` puts a tag on the first value, the row keeps it; predict: `.get(9)` on a short row; spot: `row[0]` on a row that may be empty; cell: `let third = depths.get(2);` | **`rs_ama_09`**, `rs_int_01` | choose: what `&` says (this is only borrowed); choose: `first` on an empty row (`None`); predict: `{:?}` of `get(1)` |
| 3.8 | `ama.result`<br>It worked, or here is why not | Return a `Result`, and deal with both answers. | result, error-value, early-return | 280 | scene `two-letters` (4 steps, `object`): the same function answers `Ok` and `Err`; predict: which arm runs; spot: a bare number where `Ok` is needed (E0308); cell: `fn load_boat(people: i32) -> Result<i32, String>` with room for 8, `Err` above that | **`rs_ama_07`**, `rs_exp_10` | choose: how to read `Result<i32, String>` (an i32, or a String that says why not); predict: the `Err` arm; fill: the word round the good answer (`Ok`) |
| 3.9 | `ama.recap`<br>Recap | Recall the chapter on one screen. | none new | 100 | none | the ten `rs_ama_*` questions | none |

### Chapter 4: Intermediate (`int`, 3,070 words)

Who owns a value, who may borrow it, and how to work on a whole row.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 4.1 | `int.ownership`<br>One owner | Say who owns a value, when it moves, and when it is cleared away. | ownership, move, moved-from, drop | 340 | scene `sold` (5 steps, `stack`, `heap`): the row lies on the heap, one box owns it, a second `let` takes it over, the brace closes; block with `error=` E0382; predict: a moved box that gets a new value; spot: the read after a move. The text says that `println!` only looks and takes nothing (slip 51) | `rs_int_08` | choose: how many owners a row has (one); spot: the line that uses a moved row; choose: when a value is cleared away (when its owner's braces close) |
| 4.2 | `int.copies`<br>Small things copy themselves | Predict whether `let b = a;` moves or copies, and ask for a copy when you need one. | copy-trait, clone | 270 | scene `two-ways` (4 steps, `stack`, `heap`): a number is copied, a String is moved; predict: both numbers after `b += 1`; spot: a String used after it was given away; cell: `let spare = list.clone();` | `rs_exp_05`, `rs_exp_07` | choose: which of four types copy themselves (`i32`, `f64`, `bool`; not `String`); predict: a number passed to a function; choose: what `clone` does (makes a second value, when you ask) |
| 4.3 | `int.borrowing`<br>Lend it to read | Lend a row to a function that only looks, and keep it. | shared-borrow, borrow-parameter, slice-type, array | 340 | scene `loan` (4 steps, `label`, `row`): the function's name is a tag on your row, the tag goes, the row stays; anatomy: `fn deepest(row: &[f64]) -> f64 {`; predict: `deepest(&[2.5, 4.0])`, a row of fixed length, met here for the first time; spot: the call without its `&` (E0308); cell: `fn is_long(log: &Vec<f64>) -> bool { log.len() > 9 }` | **`rs_int_01`**, `rs_int_04`, `rs_exp_04` | choose: who owns the row during a loan (you do); fill: the sign in the call (`&`); choose: why take `&[f64]` (rows, arrays and parts of them all fit) |
| 4.4 | `int.exclusive`<br>Lend it to change | Lend a row to a function that changes it, write `&mut` in the parameter and in the call, and say why `pots.push(6)` needs neither (slip 52). | exclusive-borrow | 290 | scene `one-pencil` (4 steps, `label`, `row`): the function holds the only tag and changes the row; spot: a `push` through a plain `&` (E0596); predict: the row after the call; cell: `fn drop_first(log: &mut Vec<f64>) { log.remove(0); }` | **`rs_int_02`**, `rs_exp_08` | choose: the three places when your own function changes the row (`let mut`, the parameter, the call); predict: a row changed by a function; spot: the call that says `&` and should say `&mut` |
| 4.5 | `int.borrow-rules`<br>Many readers or one writer | Say why Rust refuses a loan, and end the other loan sooner. | borrow-rule, loan-end | 290 | scene `chart` (5 steps, `label`, `row`): two readers share a chart, a writer waits, the last read ends the loans, the writer starts; block with `error=` E0502, then the same lines in a better order; predict: what the lines show when the last read comes first (an answer in the words of the screen, because the gate runs it) | `rs_int_08`, `rs_exp_04` | choose: which mix is allowed (many `&`, or one `&mut`); choose: when a loan ends (after its last use); spot: the write between two reads |
| 4.6 | `int.closures`<br>Instructions on a note | Write a closure, let it use the names around it, give it what it needs with `move`, and hand one to `.map` on an `Option`. | closure, capture, move-closure, option-map | 380 | anatomy: `let add_toll = \|fare\| fare + 2;`; scene `note` (4 steps, `object`, `label`): the closure holds a loan, with `move` it holds the thing itself; predict: a closure that uses a box beside it; predict: `.map` on `Some(3)` and on `None`; spot: a row used after a `move` closure took it; cell: `let is_deep = \|m: f64\| m > limit;` | **`rs_int_08`**, `rs_int_10`, `rs_mas_08` | choose: what stands between the bars (what goes in); predict: `Some(4).map(\|n\| n + 1)` with `{:?}`; choose: when `move` is needed (the closure outlives the boxes around it) |
| 4.7 | `int.iterators`<br>Walking the row | Walk along a row with `.iter()`, finish with `sum` or `count`, and name the type of the result. | iterator, lazy-iterator, iter-consumer, output-annotation, into-iter | 300 | scene `walk` (5 steps, `row`, `label`): the walker hands out one value after another, then `None`; predict: `count` and `sum` on one row; spot: a `sum` that nobody gave a type (E0283); cell: `let kilos: f64 = catch.iter().sum();` | **`rs_int_03`**, `rs_int_07` | choose: which step does the work (the last one); predict: a sum; choose: what `for x in row` does to `row` (takes it; write `&row` to keep it) |
| 4.8 | `int.map`<br>The same change for each | Turn a row into a new row, and take the `&` off a borrowed value. | iter-map, closure-reference, dereference | 300 | scene `stamp` (4 steps, two `row` parts): each value passes under the closure into a new row; predict: old and new row; block with `warn=`: a `map` that nobody collects ("unused `Map` that must be used"); cell: `let ropes: Vec<f64> = depths.iter().map(\|m\| m + 0.5).collect();` | **`rs_int_04`**, **`rs_int_06`**, **`rs_int_10`**, `rs_mas_10` | predict: a `map` that subtracts 1; choose: what `.iter()` hands to the closure (a reference, not the value); fill: the last step that makes a row (`collect`) |
| 4.9 | `int.filter`<br>Only the ones that pass | Keep the values that pass a test, and count the `&` signs in the bars. | iter-filter, double-reference | 250 | scene `sieve` (4 steps, `row`): each value meets the question, some drop out; anatomy: `.filter(\|&&m\| m < 2.0)`; spot: one `&` too few (E0308); predict: a `filter` that keeps the even numbers | **`rs_int_05`**, **`rs_int_09`** | predict: how many pass; choose: why there are two `&` (`iter` lends, `filter` lends once more); choose: what the closure must answer (true or false) |
| 4.10 | `int.fold`<br>Carrying a total along | Carry a running value through a row, whatever the sum is. | iter-fold, accumulator | 210 | scene `carry` (5 steps, `row`, `box`): the running value meets one value after another; predict: a `fold` that keeps the largest; cell: `let left = trips.iter().fold(50, \|fuel, &t\| fuel - t);` | **`rs_int_07`** | predict: a `fold` that multiplies from 1; choose: what the first name in the bars is (the running value); choose: what an empty row gives (the start value) |
| 4.11 | `int.recap`<br>Recap | Recall the chapter on one screen. | none new | 100 | none | the ten `rs_int_*` questions | none |

### Chapter 5: Experienced (`exp`, 2,870 words)

Types of your own, the promises they make, and functions for many types.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 5.1 | `exp.structs`<br>Your own kind of box | Group values under one name and read a field. | struct, field, derive, unit-struct | 280 | scene `drawing` (3 steps, `object`): one boat built, one field changed, one read; block with `error=` E0277 (`{:?}` without `derive`), then `Crew` with it; cell: `struct Buoy { depth: f64, lit: bool }` | `rs_exp_04`, `rs_exp_08` | choose: how to read a field (`boat.seats`); predict: one field of two boats; spot: the boat built with a field left out (E0063) |
| 5.2 | `exp.methods`<br>What a boat can do | Write a method that reads, one that changes, and a `new` that builds. | impl-block, self-parameter, constructor-function | 300 | scene `who-is-asking` (3 steps, `object`, `expr`): `takes(5)` called on two boats; block: `Hold` with `new` and `take_on(&mut self, ..)`; spot: a change through `&self` (E0594, `stops elsewhere`); cell: `impl Tank { fn burn(&mut self, litres: f64) -> bool { ... } }`, whose task gives the question of the `if` | **`rs_exp_08`**, `rs_exp_01`, `rs_exp_09` | choose: what `&self` stands for (the value before the dot, on loan); predict: one method on two values; choose: the method that needs `&mut self` |
| 5.3 | `exp.enums`<br>One of these, no other | Make a type with a fixed set of cases, let a case carry a value, and `match` on it. | enum, variant | 270 | anatomy: `enum Signal { Calm, Fog, Wind(i32) }`; block: a `match` that takes the number out of `Wind`; scene `flags` (3 steps, `tile`): the same match, arm by arm; spot: a new case, `Ice`, that an old `match` forgets (E0004) | `rs_ama_04`, `rs_ama_07` | choose: how `Option` is made (an enum with two cases); predict: a `match` on `Wind(9)`; choose: what the compiler says when a case is missing (it names it) |
| 5.4 | `exp.traits`<br>A promise with a name | Write a trait, keep it for a type, and give a method a default. | trait, required-method, trait-impl, default-method | 400 | `trait Loud` with the default method `times` first and `call` second (the other order is a near copy of rs_exp_01, B31), kept by `Gull { fish: i32 }`; scene `promise` (4 steps, `tile`, `object`); `trait Kind`, a default that hands back a `&str`; spot: the `impl` that forgets a method (E0046); cell: `impl Loud for Foghorn { ... }` that writes both methods | **`rs_exp_01`**, **`rs_exp_02`**, **`rs_exp_06`**, `rs_mas_03` | choose: the `;` in a trait says (every type must write this one); predict: which text a call gives; fill: the word between trait and type (`for`) |
| 5.5 | `exp.generics`<br>A locker for anything | Write one function that takes a value of any type and hands it on. | generic-parameter, monomorphisation | 270 | block: `fn swap<T>(p: (T, T)) -> (T, T)`, called with two types; anatomy: its head; scene `lockers` (4 steps, `tile`, `expr`): two calls, two finished functions, all before the program runs; predict: one function, two types; cell: `fn keep_left<L, R>(left: L, right: R) -> L { left }` | **`rs_exp_03`**, `rs_exp_05`, `rs_exp_07` | choose: who decides what `T` is (the caller); choose: when the real functions are written (while compiling); predict: a call with two texts |
| 5.6 | `exp.bounds`<br>Any type that can | Ask of `T` what the function needs: `Copy`, `PartialOrd`, or both. | trait-bound, partial-ord, where-clause | 300 | block with `error=` E0369 (`>` on a bare `T`), then `more` with the bound; scene `gate` (4 steps, `tile`): types line up, one lacks the promise and is turned away; spot: the bound that is missing (E0382, `stops elsewhere`: the head is the line to mend); block: `is_between` with `where`; cell: `fn fits<T: PartialOrd>(size: T, room: T) -> bool { size <= room }` | **`rs_exp_05`**, **`rs_exp_07`** | choose: what `T: Copy` says (the value may be used twice); fill: the sign that joins two bounds (`+`); spot: the call with a type that breaks the promise |
| 5.7 | `exp.lifetimes`<br>How long a loan lasts | Read `'a`, and tie a struct to the text it borrows. | lifetime, lifetime-elision, static-lifetime, dangling-reference | 340 | block with `error=` E0106; `struct Entry<'a> { metres: f64, place: &'a str }` (the loan second: the other order is a near copy of rs_exp_04, B31); block with `error=` E0597, and scene `permit` (4 steps, `label`, `box`) on it; cell: a struct `Chart` that borrows a `Vec<f64>` | **`rs_exp_04`** | choose: what `'a` does (names a loan, it changes nothing); choose: who must live longer (the text); spot: the field that lacks its lifetime |
| 5.8 | `exp.own-iterator`<br>Something that can be walked | Make a type that hands out values one by one. | iterator-trait, associated-type | 300 | block: `Countdown`, walked with a `for`; scene `rounds` (5 steps, `object`): each `next` gives one value, the last one gives `None`; predict: `sum` on your own type; spot: the `next` that never changes `self` (`because: wrong result`, walked with `take(3)`) | **`rs_exp_09`** | choose: what `next` answers when it is done (`None`); fill: the word that names the type of the values (`Item`); choose: the first two values |
| 5.9 | `exp.errors`<br>Passing the bad news on | Turn a text into a number, and hand an error to the caller with `?`. | parse, path, question-mark | 310 | block: a good text and a bad one with `parse`; block `two_days` with two `?`; scene `relay` (6 steps, `frame`): `Ok` goes on, `Err` leaves the function at the `?`; spot: a `?` in a function that returns an `i32` (E0277); cell: `fn seats(s: &str) -> Result<i32, std::num::ParseIntError> { let n: i32 = s.parse()?; Ok(n * 2) }` | **`rs_exp_10`** | choose: what `?` does with `Err` (returns it at once); predict: `"12".parse::<i32>()` with `{:?}`; choose: which function may use `?` on a `Result` |
| 5.10 | `exp.recap`<br>Recap | Recall the chapter on one screen. | none new | 100 | none | the ten `rs_exp_*` questions | none |

### Chapter 6: Master (`mas`, 2,750 words)

Values behind a pointer, several owners, work that waits, and the edge of the language.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 6.1 | `mas.box`<br>The big shed | Say what lies on the stack and what on the heap, and put one value on the heap. | stack, heap, box | 270 | the prose introduces the type with the words of the glossary entry ("With a capital B ..."); scene `shed` (4 steps, `stack`, `heap`): a ticket on the desk, the thing in the shed, both gone at the brace; spot: a type that contains itself (E0072, `stops elsewhere`), and the `Box` that cures it; cell: `let anchor: Box<f64> = Box::new(12.5);` | `rs_mas_03`, `rs_mas_08` | predict: `*b + 1` when `b` is `Box::new(4)` (5); choose: what lies in the box of `let` (an address); choose: what a `Box` costs (one step more to reach the value; it makes nothing faster) |
| 6.2 | `mas.trait-objects`<br>Anything that keeps the promise | Store different types behind one trait, closures among them. | trait-object, fn-trait | 330 | `Loud` and `Gull` again, and a new `Siren` with a field (a `Foghorn` has none, so its `Box` would hold nothing on the heap); block with `error=` E0308: two types in one plain row; block and scene `mixed-row` (3 steps, `row`, `heap`): two types behind two addresses, one call each; anatomy: `Vec<Box<dyn Loud>>`; block: a closure in a `Box`; cell: `let rule: Box<dyn Fn(i32) -> bool> = Box::new(\|w\| w < 9);` | **`rs_mas_03`**, **`rs_mas_08`** | choose: when it is decided which method runs (while the program runs); fill: the word before the trait (`dyn`); choose: what `Fn(i32) -> bool` says (takes an i32, answers true or false) |
| 6.3 | `mas.rc`<br>Three keys to one shed | Give one value several owners and follow the count. | use-declaration, rc, reference-count, rc-cycle | 270 | block: `Rc::strong_count` after a clone and a `drop`; scene `keys` (5 steps, `stack`, `heap`, `meter`): owners come and go, at 0 the value goes; spot: a change through an `Rc` (E0596); cell: `let mine = Rc::clone(&chart);`, given `chart` | **`rs_mas_04`**, `rs_mas_05` | predict: the count after two clones; choose: what `Rc::clone` copies (the handle, not the value); choose: when the value goes (with the last owner) |
| 6.4 | `mas.threads`<br>Two rowers | Start a second line of work, share data with `Arc`, and lock what changes. | thread, join, arc, send-sync, mutex | 400 | block: `spawn` and `join`; block with `error=` E0277 (an `Rc` sent to a thread); block: a total behind a `Mutex`, two threads; scene `rowers` (4 steps, `lane`, `expr`): one has the lock, the other waits, both are joined; spot: a thread that borrows a box that may be gone (E0373). The text says when the lock opens: when its guard is dropped, not after its last use (slip 50) | **`rs_mas_05`** | predict: two threads that each add 3 under the lock, both joined (6); choose: what the A in `Arc` protects (the count, not the value); choose: which bug safe Rust rules out (a data race, not every mix-up in time) |
| 6.5 | `mas.async`<br>Waiting for the tide | Write an `async fn`, await it, and say who runs a future. | async-function, future, await, async-runtime, crate | 330 | block with `warn=`: a call without `.await` ("unused implementer of"); block (`body async`): three prints in their order; scene `tide` (5 steps, `lane`) on it: a call makes a future, nothing happens, `.await` starts it, the wait lets others work; spot: `.await` in an ordinary function (E0728, `stops elsewhere`); cell: `let depth = read_depth().await;` | **`rs_mas_01`**, **`rs_mas_02`** | choose: what a call of an `async fn` gives (a future); choose: when its lines run (when it is awaited or given to a runtime); fill: the word behind the dot that starts it (`await`). No predict: the gate runs one in an ordinary function. The text says who drives a future: a runtime, from a crate; the standard library has none |
| 6.6 | `mas.raw-pointers`<br>Past the last lamp | Make a raw pointer, read through it in `unsafe`, and say what you promised. | raw-pointer, unsafe-block | 260 | block with `error=` E0133, then the same in `unsafe`; scene `beyond` (3 steps, `box`, `label`): a number, the bare address, the reading step in its block; predict: a `*const f64` that gets another address; cell: `let m = unsafe { *at };`, given the pointer `at` | **`rs_mas_06`** | fill: the word in front of the braces (`unsafe`); choose: which step needs no `unsafe` (making the address from a loan; reading behind it and moving it with `add` both do); choose: what `unsafe` turns off (nothing: it allows a few more actions, and you check them) |
| 6.7 | `mas.ffi`<br>Speaking harbour | Write a function that a program in another language can call. | ffi, visibility, extern-c, no-mangle | 230 | anatomy: `#[unsafe(no_mangle)]`, `pub extern "C" fn knots(`; scene `radio` (4 steps, `expr`, `tile`): the name `knots` as the compiler would store it, then with `no_mangle`; a call by that name finds nothing the first time and the function the second; spot: the attribute without `unsafe(...)` in edition 2024 | **`rs_mas_07`** | fill: the text behind `extern` (`"C"`); choose: what `no_mangle` keeps (the name); choose: why `unsafe` stands there (the compiler cannot see who else uses the name) |
| 6.8 | `mas.pairs`<br>Two rows in step | Walk two rows together, or one row with its places, and take each pair apart. | iter-zip, enumerate, tuple-pattern, dot-product | 260 | block: `zip` in a `for`; scene `zip` (5 steps, two `row` parts): pairs, products, a total; block: `enumerate` in a `for`; cell: `let bill: i32 = many.iter().zip(price.iter()).map(\|(n, p)\| n * p + 1).sum();` (each line has 1 for the bag) | **`rs_mas_10`**, `rs_mas_09` | predict: how many pairs come from 4 and 2 values (2); choose: which half of a pair from `enumerate` is the place (the first); fill: the pattern that takes a pair apart |
| 6.9 | `mas.largest`<br>The highest tide | Find the largest number with a point, and where it stands. | max-by, float-ordering, nan | 300 | block with `error=` E0277 (`.max()` on `f64`); block: `max_by` with `total_cmp` (the row needs its type written out, or the method is not found); scene `contest` (4 steps, `row`, `tile`): the best so far moves along, on a tie the later one wins; spot: `partial_cmp(...).unwrap()` in a row that holds `f64::NAN` (it stops at that line, so no `because:`). No number in a question rests on where a NaN from a sum ends up (slip 46) | **`rs_mas_09`** | choose: why `max` is refused for `f64` (NaN has no place in the order); choose: what `max_by` gives for an empty row (`None`); predict: the largest of three tides |
| 6.10 | `mas.recap`<br>Recap | Recall the chapter on one screen, and say goodbye to the book. | none new | 160 | none | the ten `rs_mas_*` questions | none |

## 2. Every question has a home

Worked out by a script from `concepts.json`: each concept that a core question assumes has one home, and no home is in a later chapter than the question's tier. 50 questions, 0 missing, 0 late; the same for the 10 tier items and the 36 exam questions, which all rest on chapter 1. Two lines open a section before all their words are taught: `rs_intro_04` opens `beg.printing`, and `macro` and `task-words` come later (2.3 and 1.4). That is allowed, because the prompt says what to type.

The script only knows what somebody listed. I also read the 50 keys, prompts and hints for ideas that no list names. They have homes too:

| Idea without a concept id | Who meets it | Where the book says it |
|---|---|---|
| an attribute, `#[...]` | `rs_mas_07` | `exp.structs`, with `derive`: a note to the compiler |
| `&str` as the type a method returns | `rs_exp_06` | `exp.traits` shows one and says that the `&` is a loan; `exp.lifetimes` says why no `'a` is needed |
| `_` inside a pattern | `rs_ama_06`, `rs_ama_10`, `rs_mas_09` | `intro.match` (alone), `ama.opening` (in `Some(_)`), `mas.pairs` (in a pair) |
| a type with two pairs of angle brackets | `rs_mas_08` | read aloud from the inside out: `intro.vectors`, then `mas.trait-objects` |
| `as` with a pointer type | `rs_mas_06` | `mas.raw-pointers`; `as` itself is in `intro.numbers` |
| an `if` as the last line of a function | `rs_exp_07`, `rs_mas_07` | `intro.functions`, after `intro.branches` |
| `impl Trait for Type` for a trait from the library | `rs_exp_09` | `exp.own-iterator`, with `exp.traits` before it |
| several lines in one answer | `rs_int_08`, `rs_mas_04`, `rs_mas_06` | every section from `beg.variables` on |

| Question | Concepts and their homes |
|---|---|
| `rs_intro_01` | task-words, binding, let, name (`beg.variables`); semicolon (`beg.printing`); bool (`beg.types`) |
| `rs_intro_02` | task-words, binding, let, name (`beg.variables`); mut (`beg.changing`); semicolon (`beg.printing`); i32 (`beg.types`) |
| `rs_intro_03` | task-words, binding, let, name (`beg.variables`); annotation, f64 (`beg.types`) |
| `rs_intro_04` | task-words (`beg.variables`); println, string-literal, semicolon (`beg.printing`); macro (`intro.text`) |
| `rs_intro_05` | binding, let, name (`beg.variables`); mut (`beg.changing`); vec, type-argument (`intro.vectors`); macro (`intro.text`); i32 (`beg.types`) |
| `rs_intro_06` | task-words, binding, let, name (`beg.variables`); annotation (`beg.types`); str-slice (`intro.text`); string-literal (`beg.printing`) |
| `rs_intro_07` | task-given, binding (`beg.variables`); if-else, comparison (`beg.decisions`); println, string-literal, semicolon (`beg.printing`) |
| `rs_intro_08` | function, parameter, return-type, return-value (`intro.functions`); i32 (`beg.types`); arithmetic-operator (`beg.math`) |
| `rs_intro_09` | task-words, binding, let (`beg.variables`); i32 (`beg.types`); match, match-arm, wildcard, exhaustive-match (`intro.match`); string-literal (`beg.printing`) |
| `rs_intro_10` | task-words, binding, let, name (`beg.variables`); tuple (`intro.tuples`) |
| `rs_ama_01` | let (`beg.variables`); mut (`beg.changing`); vec, type-argument (`intro.vectors`); empty-vec, associated-function, dot-operator, vec-push (`ama.growing`) |
| `rs_ama_02` | let, name (`beg.variables`); string-literal (`beg.printing`); str-slice (`intro.text`); owned-string (`ama.strings`); associated-function (`ama.growing`) |
| `rs_ama_03` | task-given, task-words, let (`beg.variables`); vec, type-argument (`intro.vectors`); length, usize (`ama.counting`); dot-operator (`ama.growing`) |
| `rs_ama_04` | task-words, let, name (`beg.variables`); option (`ama.option`) |
| `rs_ama_05` | task-given, placeholder (`beg.variables`); option (`ama.option`); type-argument (`intro.vectors`); f64 (`beg.types`); if-let (`ama.opening`); println (`beg.printing`) |
| `rs_ama_06` | let (`beg.variables`); option (`ama.option`); type-argument (`intro.vectors`); match, match-arm, wildcard (`intro.match`); str-slice (`intro.text`); string-literal (`beg.printing`) |
| `rs_ama_07` | function, return-type, return-value (`intro.functions`); result (`ama.result`); type-argument (`intro.vectors`); owned-string (`ama.strings`); i32 (`beg.types`) |
| `rs_ama_08` | task-given, let (`beg.variables`); option (`ama.option`); type-argument (`intro.vectors`); f64 (`beg.types`); unwrap-or (`ama.fallback`); dot-operator (`ama.growing`) |
| `rs_ama_09` | task-given, let (`beg.variables`); vec, type-argument (`intro.vectors`); reference (`ama.first`); option (`ama.option`); f64 (`beg.types`); dot-operator (`ama.growing`) |
| `rs_ama_10` | task-given, let (`beg.variables`); option (`ama.option`); f64 (`beg.types`); match, match-arm, wildcard (`intro.match`); str-slice (`intro.text`); string-literal (`beg.printing`); type-argument (`intro.vectors`) |
| `rs_int_01` | function, parameter, return-type, return-value (`intro.functions`); reference (`ama.first`); vec, type-argument (`intro.vectors`); length, usize (`ama.counting`); dot-operator (`ama.growing`) |
| `rs_int_02` | function, parameter (`intro.functions`); exclusive-borrow (`int.exclusive`); vec, type-argument (`intro.vectors`); dot-operator, vec-push (`ama.growing`); unit-type (`intro.unit`) |
| `rs_int_03` | task-words, let (`beg.variables`); annotation, i32 (`beg.types`); vec, type-argument (`intro.vectors`); iterator, iter-consumer, output-annotation (`int.iterators`); dot-operator (`ama.growing`) |
| `rs_int_04` | task-given (`beg.variables`); reference (`ama.first`); iterator, iter-consumer, output-annotation (`int.iterators`); iter-map, closure-reference (`int.map`); closure (`int.closures`); dot-operator (`ama.growing`); type-argument (`intro.vectors`) |
| `rs_int_05` | task-given (`beg.variables`); reference (`ama.first`); iterator, iter-consumer (`int.iterators`); iter-filter, double-reference (`int.filter`); closure (`int.closures`); comparison (`beg.decisions`); dot-operator (`ama.growing`); type-argument (`intro.vectors`) |
| `rs_int_06` | task-given (`beg.variables`); reference (`ama.first`); iterator, iter-consumer, output-annotation (`int.iterators`); iter-map, closure-reference (`int.map`); closure (`int.closures`); dot-operator (`ama.growing`); type-argument (`intro.vectors`) |
| `rs_int_07` | task-given (`beg.variables`); reference (`ama.first`); annotation, f64 (`beg.types`); iterator (`int.iterators`); iter-fold (`int.fold`); closure (`int.closures`); closure-reference (`int.map`); dot-operator (`ama.growing`); type-argument (`intro.vectors`) |
| `rs_int_08` | let (`beg.variables`); vec, debug-format (`intro.vectors`); f64 (`beg.types`); closure, capture, move-closure (`int.closures`); ownership (`int.ownership`); println (`beg.printing`) |
| `rs_int_09` | task-given (`beg.variables`); reference (`ama.first`); iterator, iter-consumer (`int.iterators`); iter-filter, double-reference (`int.filter`); closure (`int.closures`); comparison (`beg.decisions`); dot-operator (`ama.growing`); type-argument (`intro.vectors`) |
| `rs_int_10` | task-given (`beg.variables`); iterator, iter-consumer, output-annotation (`int.iterators`); iter-map, closure-reference (`int.map`); closure, capture (`int.closures`); dot-operator (`ama.growing`); type-argument (`intro.vectors`) |
| `rs_exp_01` | trait, required-method (`exp.traits`); function, return-type (`intro.functions`); self-parameter (`exp.methods`); owned-string (`ama.strings`); semicolon (`beg.printing`) |
| `rs_exp_02` | function, return-type, return-value (`intro.functions`); trait, trait-impl (`exp.traits`); self-parameter (`exp.methods`); owned-string (`ama.strings`); associated-function (`ama.growing`); string-literal (`beg.printing`) |
| `rs_exp_03` | function, parameter, return-type, return-value (`intro.functions`); generic-parameter (`exp.generics`) |
| `rs_exp_04` | struct (`exp.structs`); lifetime (`exp.lifetimes`); reference (`ama.first`); str-slice (`intro.text`); name (`beg.variables`) |
| `rs_exp_05` | function, parameter, return-type, return-value (`intro.functions`); generic-parameter (`exp.generics`); trait-bound (`exp.bounds`); copy-trait (`int.copies`); tuple (`intro.tuples`) |
| `rs_exp_06` | function, parameter, return-type, return-value (`intro.functions`); trait, required-method, default-method (`exp.traits`); self-parameter (`exp.methods`); reference (`ama.first`); str-slice (`intro.text`) |
| `rs_exp_07` | function, parameter, return-type (`intro.functions`); generic-parameter (`exp.generics`); trait-bound, partial-ord (`exp.bounds`); copy-trait (`int.copies`); if-expression (`intro.branches`); comparison (`beg.decisions`) |
| `rs_exp_08` | function, parameter (`intro.functions`); task-given (`beg.variables`); struct (`exp.structs`); impl-block, self-parameter (`exp.methods`); exclusive-borrow (`int.exclusive`); f64 (`beg.types`); compound-assignment (`beg.changing`); dot-operator (`ama.growing`) |
| `rs_exp_09` | function, return-type (`intro.functions`); task-given (`beg.variables`); struct (`exp.structs`); iterator-trait (`exp.own-iterator`); self-parameter (`exp.methods`); comparison (`beg.decisions`); compound-assignment (`beg.changing`); dot-operator (`ama.growing`); usize (`ama.counting`) |
| `rs_exp_10` | function, parameter, return-type (`intro.functions`); reference (`ama.first`); str-slice (`intro.text`); result (`ama.result`); parse, question-mark (`exp.errors`); dot-operator (`ama.growing`); type-argument (`intro.vectors`) |
| `rs_mas_01` | function, return-type, return-value (`intro.functions`); async-function (`mas.async`); vec, type-argument (`intro.vectors`); f64 (`beg.types`) |
| `rs_mas_02` | function (`intro.functions`); async-function, await (`mas.async`); task-words, let (`beg.variables`); vec (`intro.vectors`) |
| `rs_mas_03` | task-given (`beg.variables`); trait, trait-impl (`exp.traits`); unit-struct (`exp.structs`); annotation (`beg.types`); heap, box (`mas.box`); trait-object (`mas.trait-objects`); associated-function (`ama.growing`); type-argument (`intro.vectors`) |
| `rs_mas_04` | task-words, let (`beg.variables`); vec, type-argument (`intro.vectors`); f64 (`beg.types`); rc, use-declaration (`mas.rc`); reference (`ama.first`); associated-function (`ama.growing`) |
| `rs_mas_05` | task-words, let (`beg.variables`); vec, type-argument (`intro.vectors`); f64 (`beg.types`); thread, arc (`mas.threads`); associated-function (`ama.growing`); use-declaration (`mas.rc`) |
| `rs_mas_06` | task-words, let (`beg.variables`); i32 (`beg.types`); reference (`ama.first`); raw-pointer, unsafe-block (`mas.raw-pointers`); dereference (`int.map`) |
| `rs_mas_07` | extern-c, no-mangle, visibility (`mas.ffi`); function, parameter, return-type, return-value (`intro.functions`); f64 (`beg.types`); if-expression (`intro.branches`); comparison (`beg.decisions`) |
| `rs_mas_08` | let (`beg.variables`); vec, type-argument (`intro.vectors`); f64 (`beg.types`); box (`mas.box`); trait-object, fn-trait (`mas.trait-objects`); closure (`int.closures`); associated-function (`ama.growing`); arithmetic-operator (`beg.math`) |
| `rs_mas_09` | enumerate, tuple-pattern (`mas.pairs`); index (`intro.vectors`); max-by, float-ordering (`mas.largest`); tuple-field (`intro.tuples`); unwrap (`ama.fallback`); closure, option-map (`int.closures`); dot-operator (`ama.growing`) |
| `rs_mas_10` | reference (`ama.first`); iterator, iter-consumer, output-annotation (`int.iterators`); iter-zip, tuple-pattern (`mas.pairs`); iter-map (`int.map`); closure (`int.closures`); dot-operator (`ama.growing`); type-argument (`intro.vectors`) |

## 3. Glossary terms

`src/content/glossary/rust/terms.json` holds this list. The 18 beginner entries are there already. They keep their ids and texts; their `section` now names a book section. In the def of `task-words`, `mut` and `mutable` became links, because `mut` is explained one section later. Four aliases moved to the entry that owns the word: `box` (now the entry `box`), `type` and `types` (`type`), `braces` (`braces`), `digits` (dropped). So:

- The entry `box` begins with the difference: "With a capital B: a type that keeps one value on the heap. The box in this book's pictures is a variable." Until it is written, `glossary box` finds nothing; it must be there before the release.
- `async-runtime` is shown as "async runtime". Plain "runtime" would open `run-time` (B22 ignores the hyphen).
- `common_words` in `book.json`: let, type, name, names, box, move, drop, match, field, path, future. They are everyday words, so the first-use lint skips them. A writer who uses one of them in its Rust sense before its home section still breaks B11; the reviewer looks for that.

| Section | Terms: id (shown as; also covers) |
|---|---|
| `beg.program` | 3: program (also source-code, run-program), run-order, compiler |
| `beg.printing` | 3: println (`println!`; also print-macro), string-literal (text in quotes; also escape @ intro.text), semicolon (also statement) |
| `beg.first-program` | 3: main-function (`main`), braces, comment |
| `beg.variables` | 6: binding (variable), let (`let`), name, keyword, placeholder (placeholder (`{}`); also inline-argument @ intro.text), task-words (task words; also task-given) |
| `beg.types` | 5: type, i32 (`i32`), annotation (writing the type; also type-inference), f64 (`f64`), bool (`bool`; also comparison-result @ intro.branches) |
| `beg.changing` | 3: immutable (immutable), mut (`mut`), assignment (also compound-assignment) |
| `beg.math` | 3: arithmetic-operator (plus, minus, times), expression, precedence |
| `beg.decisions` | 3: condition, comparison (also equality), if-else (`if` / `else`; also else-if @ intro.branches) |
| `beg.errors` | 3: compile-error (also error-code), warning, run-time |
| `intro.numbers` | 5: integer-division, remainder, type-conversion (`as`), overflow (also usize-underflow @ ama.counting), literal-suffix |
| `intro.branches` | 2: logical-operators (and, or, not), if-expression (also block-value) |
| `intro.text` | 2: macro (also format-macro @ ama.strings), str-slice (`&str`) |
| `intro.tuples` | 2: tuple (also tuple-field), destructuring (also tuple-pattern @ mas.pairs) |
| `intro.vectors` | 5: vec (`Vec`; also empty-vec @ ama.growing, vec-push @ ama.growing), type-argument (type in angle brackets), index (also out-of-range), panic, debug-format (`{:?}`) |
| `intro.loops` | 4: for-loop (`for` loop), range, while-loop (`while` loop; also loop-break), running-total |
| `intro.functions` | 4: function, parameter (also argument), return-value (also return-type, early-return @ ama.result), function-call |
| `intro.unit` | 3: unit-type (unit (`()`); also lost-value), block-scope (scope), shadowing |
| `intro.match` | 4: match (`match`; also match-arm, option-match @ ama.opening), pattern (also or-pattern), wildcard (`_`), exhaustive-match |
| `ama.growing` | 2: associated-function (associated function (`::`)), method (also dot-operator) |
| `ama.counting` | 2: length (`len`), usize (`usize`) |
| `ama.strings` | 2: owned-string (`String`; also to-string, push-str), utf-8 (UTF-8) |
| `ama.option` | 1: option (`Option`; also no-null) |
| `ama.opening` | 1: if-let (`if let`; also let-else) |
| `ama.fallback` | 2: unwrap-or (`unwrap_or`), unwrap (`unwrap`; also expect) |
| `ama.first` | 2: reference (reference (`&`); also shared-borrow @ int.borrowing, borrow-parameter @ int.borrowing, dangling-reference @ exp.lifetimes), first-element (`first` and `get`) |
| `ama.result` | 1: result (`Result`; also error-value) |
| `int.ownership` | 3: ownership, move (also moved-from), drop |
| `int.copies` | 2: copy-trait (`Copy`), clone (`clone`) |
| `int.borrowing` | 2: slice-type (slice (`&[T]`)), array |
| `int.exclusive` | 1: exclusive-borrow (`&mut`) |
| `int.borrow-rules` | 1: borrow-rule (also loan-end) |
| `int.closures` | 4: closure, capture, move-closure (`move`), option-map (`map` on an `Option`) |
| `int.iterators` | 3: iterator (also into-iter), lazy-iterator, iter-consumer (`sum`, `count`, `collect`; also output-annotation) |
| `int.map` | 2: iter-map (`map`; also closure-reference), dereference (dereference (`*`)) |
| `int.filter` | 1: iter-filter (`filter`; also double-reference) |
| `int.fold` | 1: iter-fold (`fold`; also accumulator) |
| `exp.structs` | 3: struct (`struct`; also unit-struct), field, derive (`derive`) |
| `exp.methods` | 3: impl-block (`impl` block), self-parameter (`self`), constructor-function (`new`) |
| `exp.enums` | 1: enum (`enum`; also variant) |
| `exp.traits` | 3: trait (also required-method), trait-impl (`impl Trait for Type`), default-method |
| `exp.generics` | 2: generic-parameter, monomorphisation |
| `exp.bounds` | 2: trait-bound (also where-clause), partial-ord (`PartialOrd`) |
| `exp.lifetimes` | 2: lifetime (lifetime (`'a`); also lifetime-elision), static-lifetime (`'static`) |
| `exp.own-iterator` | 2: iterator-trait (`Iterator`), associated-type |
| `exp.errors` | 3: parse (`parse`), path, question-mark (`?`) |
| `mas.box` | 3: stack, heap, box (`Box`) |
| `mas.trait-objects` | 2: trait-object (trait object (`dyn`)), fn-trait (`Fn`) |
| `mas.rc` | 2: use-declaration (`use`), rc (`Rc`; also reference-count, rc-cycle) |
| `mas.threads` | 4: thread (also join), arc (`Arc`), send-sync (`Send` and `Sync`), mutex (`Mutex`) |
| `mas.async` | 5: async-function (`async fn`), future, await (`.await`), async-runtime (async runtime), crate |
| `mas.raw-pointers` | 2: raw-pointer, unsafe-block (`unsafe`) |
| `mas.ffi` | 3: ffi (FFI), visibility (`pub`), extern-c (`extern "C"`; also no-mangle) |
| `mas.pairs` | 2: iter-zip (`zip`; also dot-product), enumerate (`enumerate`) |
| `mas.largest` | 2: max-by (`max_by`), float-ordering (ordering of `f64`; also nan) |

142 entries: 32 in `beg`, 31 in `intro`, 13 in `ama`, 20 in `int`, 21 in `exp`, 25 in `mas`.

## 4. Slips: what Rust books say, and what is true

For writers and for the technical review (B51, item 8). I read each right-hand side in the official documentation on 26 Dec 2026. *Source* names the page: `book` is The Rust Programming Language, `ref` the Reference, `std` the library documentation, `nomicon` the Rustonomicon, `edition` the Edition Guide. "6.5" means that a program in section 6.5 shows it as well.

| # | Often written | Say instead | Source |
|---|---|---|---|
| 1 | a variable without `mut` is a constant | it is closed after its first value. `const` is another thing: its type is always written, and its value is known while compiling | book 3.1 |
| 2 | a second `let` changes the variable | it makes a new variable with the same name; the new one may have another type | book 3.1 |
| 3 | `println!` is a function | it is a macro, and the `!` says so | book 1.2 |
| 4 | the last line of a function is returned | the last expression is, if no `;` follows it. With a `;` the function gives back `()` | book 3.3 |
| 5 | `{}` shows the number as you typed it | `{}` shows `2.0` as `2`; `{:?}` shows `2.0`. The value is an `f64` all the same | 6.5 |
| 6 | an `i32` that gets too big wraps round, or: always stops the program | a debug build stops with a panic, a release build wraps. Relying on the wrap is a mistake; `checked_add` and `wrapping_add` say what you mean | book 3.2, ref operators |
| 7 | whole numbers round when they divide | the part behind the point is cut off, towards zero: `-7 / 2` is `-3`. `%` takes the sign of the left number: `-7 % 3` is `-1` | ref operators, 6.5 |
| 8 | `as` checks that the number fits | it never complains. A large whole number loses its top part, an `f64` stops at the edge of the new type, and NaN becomes 0 | ref operators, 6.5 |
| 9 | a place past the end gives `None`, or: anything can happen | `row[9]` panics; `row.get(9)` gives `None` | std Vec, slice |
| 10 | a `Vec` doubles when it is full | how much it grows is not promised | std Vec |
| 11 | `usize` has 64 bits | it is as wide as an address on that machine: 8 bytes on most, 4 on some | std usize |
| 12 | `len` of a text counts letters | it counts bytes. `"é"` can be 2 | std String, 6.5 |
| 13 | a `char` is one byte, or one letter as people see it | it is one Unicode scalar value and takes 4 bytes; some letters that people see are made of several | std char |
| 14 | a text in quotes and a `String` are the same thing | the first is a `&str`, on loan from the program itself; the second owns its text and can grow | book 4.3, 8.2 |
| 15 | Rust has no null at all | there is no null value in ordinary Rust, and `Option` does its job. A raw pointer can be null | book 6.1, std ptr |
| 16 | a `match` always needs `_` | it needs an answer for every value. When the arms cover all of them, `_` is not needed | book 6.2 |
| 17 | `unwrap` handles the error | it stops the program when there is no value | std Option |
| 18 | a panic closes the program | it stops the thread it happens in, and by default cleans up on the way. When that is the main thread, the program ends | std `panic!`, book 9.1 |
| 19 | `?` works only with `Result` | also with `Option`, in a function that returns an `Option`. On an error it also converts it to the function's error type, if there is a conversion | book 9.2 |
| 20 | a move takes the data to another place | only the small part in the box is copied over (for a `Vec`: address, length, room). The row on the heap stays where it is, and the old name may no longer be used | book 4.1 |
| 21 | a move costs nothing | a move and a copy can both copy bytes; the compiler often leaves that out | std Copy |
| 22 | a moved variable is gone | it cannot be read. If it is `mut`, it can be given a new value and used again | 6.5 |
| 23 | everything on the stack copies itself | a type copies itself only if it is `Copy`. A struct of two numbers moves, until somebody derives `Copy` for it | std Copy, 6.5 |
| 24 | `clone` is slow, or: always copies everything | it depends on the type. `Rc::clone` only raises a count | std Clone, book 15.4 |
| 25 | a loan lasts until the closing brace | it lasts until its last use | book 4.2 |
| 26 | a program may have only one `&mut` | one at a time for the same value, and no `&` to it meanwhile | book 4.2 |
| 27 | nothing can change behind a `&` | not through an ordinary `&`. Some types, such as `Mutex`, `Cell` and `RefCell`, allow a change through a shared reference by rules of their own | book 15.5 |
| 28 | Rust programs cannot leak memory | they can, for example with two `Rc` that own each other. A leak is not unsafe | book 15.6, std forget |
| 29 | `for x in row` only looks at the row | it takes the row over. Write `for x in &row` to keep it | std iter, 6.5 |
| 30 | `map` does the work | `map` only prepares it. Nothing happens until a last step such as `collect` or `sum` asks for values | book 13.2, 6.5 |
| 31 | an iterator is faster (or slower) than a loop | they come out about the same. Choose the one that reads better | book 13.4 |
| 32 | a closure without `move` always borrows | it takes as little as its body needs: a loan to read, a loan to write, or the value itself | book 13.1 |
| 33 | a lifetime makes a value live longer | it only describes how long loans last, so that the compiler can compare them | book 10.3 |
| 34 | every `&` in a function's head needs a lifetime | for the usual shapes the compiler fills it in | book 10.3 |
| 35 | `T: 'static` means that the value lives until the end | it means that the value holds no loan that could run out. An owned `String` passes | Rust by Example, "Static" |
| 36 | generics make a program slower | one real function is made for each type while compiling. The price is compile time and a larger program | book 10.1 |
| 37 | a trait is a class that you inherit from | a trait is a list of what a type promises: methods, and sometimes a type (`type Item`); it holds no fields. A default method is only a ready-made answer | book 10.2 |
| 38 | `dyn` and generics are two spellings of the same thing | with `dyn`, the method is found while the program runs; with generics, while it is compiled. A row of mixed types takes `dyn`, or an enum if all the kinds are known | book 18.2 |
| 39 | a `Box` makes a value faster | it only puts it on the heap, one step further away | book 15.1 |
| 40 | `Arc` makes a value safe to change from several threads | it makes the shared ownership safe. To change the value, put a `Mutex` inside | std Arc |
| 41 | Rust has no race conditions | safe Rust has no **data** races. Things can still happen in the wrong order, and two threads can wait for each other for ever | nomicon races, book 16.3 |
| 42 | an `async fn` starts when it is called, on another thread | the call only makes a future. It runs when it is awaited, and a runtime drives it. The standard library brings none | book 17.1 |
| 43 | `unsafe` switches the checks off | it allows a short list of extra actions. The borrow checker still works inside. Give no number: the Book says five, the Reference lists more, and one of them is the attribute of 6.7 | book 20.1, ref unsafety |
| 44 | making a raw pointer is unsafe | making one from a loan is safe. Reading or writing behind it needs `unsafe`, and so does moving it with `add` | book 20.1, 6.5 |
| 45 | `no_mangle` makes a function callable from C | it keeps the name. `extern "C"` settles how the call is made. In edition 2024 it is written `#[unsafe(no_mangle)]` | ref abi, edition |
| 46 | `total_cmp` puts every NaN at the top | a positive NaN above all numbers, a negative one below them. The sign of a NaN that comes out of a sum is not promised: `0.0 / 0.0` gave a negative one on the test machine. So a NaN may win the contest or lose it | std f64 |
| 47 | `max_by` gives the first of two equal values | the last one | std Iterator, 6.5 |
| 48 | `zip` needs two rows of the same length | it stops with the shorter one | std Iterator, 6.5 |
| 49 | if it compiles, it is right | the compiler rules out whole kinds of mistakes. A wrong sum compiles very well | book 9.1 for a start: a panic compiles |
| 50 | a lock opens after its last use, as a loan ends | it opens when its guard is dropped, usually at the closing brace. Readers will carry slip 25 over to 6.4 | std MutexGuard, 6.5 |
| 51 | `println!` takes the value | it only looks at it. Say so in 4.1, or the reader fears every print | std `println!` |
| 52 | to change something you always write `&mut` in three places | a method call does it for you: `pots.push(6)` needs only `let mut`. Without this line 4.4 contradicts 3.1 | book 5.3 |
| 53 | a thread can never borrow; you always need `Arc` | `std::thread::scope` lets it, because it waits for its threads | std thread, 6.5 |
| 54 | `let _ = value;` keeps the value | the value is dropped at once; a name such as `_kept` keeps it to the brace | ref patterns, 6.5 |
| 55 | `"é"` always has 2 bytes | 2 or 3: it can be typed as one character or as an e with an accent behind it. The file of the section holds the first form | std String, 6.5 |

Style, not facts: "fighting the borrow checker" is banned (B13: a refusal is not a fight and not the reader's fault), and so are "zero-cost", "blazingly fast" and "fearless".

## 5. The world of the examples

**Pinch** is a small harbour at the end of a long road. It is named after its crabs. Everything in it rusts, apart from the language. (That joke is used once, on the welcome page.) The crab is also a nod to Ferris, the crab that Rust people have as a mascot; one sentence in the last recap says so.

It is ours alone: the C++ book has a bakery, the Rust lessons and exam have a garage, the beginner glossary has a kitchen. So no bread, no ovens, no cars, no bays, no tyres, no lifts and no shop. I searched the template and `src/content`: harbours occur nowhere but in one exam question of the SQL track (a table of boats). No question about machine learning is retold as a harbour story.

| Who | What they are like | What they are for |
|---|---|---|
| Marit | harbour master. Writes everything down, in ink. | the log book: `let`, closed boxes, types, borrowing |
| Odd | builds boats, says little. Lends nothing without a note. | ownership, `&mut`, structs. He is called Odd; the number of his boats is even, and that joke is made once |
| Juno | twelve, asks what the reader is thinking | every "but why?" in the text |
| Tamsin | rows the ferry, the Tern, whether anybody is on board or not | loops, functions, iterators, threads |
| Gustav | a gull. What is not tied down is his. | moves: what he has, you no longer have |

Things: moorings (a row), crab pots (`Option`), the log book, the slate with today's tide, signal flags, the foghorn, the big shed, the ferry fare. Numbers stay sensible: wind is 0 to 12, as sailors count it (one line in 1.8 says so); depth is in metres, crabs in kilos, the ferry has 8 seats.

**One picture per idea.** A writer who needs another one asks first, so that the book does not have two. The last column is said in the text when it matters.

| Idea | Picture | Where it stops being true |
|---|---|---|
| variable | a fish box with a label | putting a number into a second box leaves the first one full (4.2) |
| no `mut` | the lid is nailed down | nobody hammers while the program runs: the compiler checks it before |
| `if`, `match` | the harbour lights; flags sorted into pigeonholes | |
| macro | Marit writes "the usual" in the log book, and everybody knows which nine jobs she means | |
| row (`Vec`) | moorings along the jetty, counted from 0 | sailors count from 1, computers do not |
| function | a job with a name on Marit's board | |
| `Option` | a crab pot that you have to open | a real pot can hold ten crabs, this one holds one value or none |
| stack and heap, from 3.3 on | small things on the desk; the big shed, with a ticket on the desk | the words stack and heap wait for 6.1 |
| `Result` | a reply by letter: the goods, or the reason why not | |
| ownership and move | a boat has one owner on the list. Sold is sold. | the row on the heap does not travel, only the papers do |
| `&` | anyone may look at the chart on the wall | |
| `&mut` | one person at a time has the pencil | |
| end of a loan | they have looked for the last time | not when they leave the room (slip 25) |
| closure | instructions on a note, left on the door | with `move` the note comes with the thing itself |
| iterator | Tamsin walks the jetty, one mooring at a time, and only when asked | |
| struct, enum | a drawing for a boat; a set of flags, one flown at a time | |
| trait | a promise that hangs on the wall: "whoever signs this can make a noise" | a trait has no things, only abilities |
| generics | a locker that takes anything, and is built for each size that somebody asks for | |
| lifetime | the date on a permit | writing a later date does not make the pier last longer |
| `Rc` | three keys to one shed. The last one out clears it. | |
| thread, `Mutex` | two rowers; one key to the boathouse | |
| `async` | waiting for the tide with the kettle on | waiting is not a second rower |
| `unsafe` | past the last lamp: nobody has checked the planks but you | |
| `extern "C"` | the radio words that every ship knows | |

**Humour** as in chapter 1 of the C++ book: dry, at most one joke on a screen, on the harbour or on computers, never on the reader and never inside an error explanation. Gustav appears at most twice in a chapter.

**Words that are Rust terms.** The harbour is full of them. Before its home section, use the right-hand word:

| Do not say | before | Say |
|---|---|---|
| crate (for a box of fish) | ever; a crate is a package (6.5) | box, basket |
| thread, stack, heap | 6.4, 6.1 | rope, pile |
| borrow, lend, loan | 3.7 | look at, give for a while. In 1 to 3.6 nobody lends anything |
| owner, own | 3.3 (text of your own), 4.1 | whose |
| drop, move | 4.1 | leave, put, row over |
| trait, field, method | their sections | habit, part, tool |
| pattern, range, slice, path, future | their sections | shape, from ... to, piece, way, later |
| panic | 2.5 | the program stops |
| return (for coming back) | 2.7 | come back |
| lock, key | 6.4 | tie up; the word key is free for the three keys of 6.3 |

**Code that comes back.** A block may only use blocks of its own section (B41), so each section writes these again, letter for letter:

| Item | First in | Again in |
|---|---|---|
| `struct Boat { seats: i32, afloat: bool }` | 5.1 | 5.2, 6.1 |
| `enum Signal { Calm, Fog, Wind(i32) }` | 5.3 | nowhere |
| `trait Loud { fn times(&self) -> i32 { 1 } fn call(&self) -> String; }`, kept by `Gull { fish: i32 }` | 5.4 | 6.2 |
| `let depths = vec![2.5, 4.0, 3.5];` | 2.5 | 3.7, 4.3, 4.8 |
| `let pots = vec![4, 6, 2];` | 3.1 | 3.2, 4.10 |

## 6. The code gate for this track

### 6.1 Block kinds

| Kind | Compiled as | Must |
|---|---|---|
| `body` | the `item` blocks named in `uses=`, then `fn main() { ... }` round the code | build without a warning; with an `output` fence: exit code 0 and exactly that output |
| `body async` | the same, but the code stands in `async fn page()`, and `main` runs `block_on(page())` with the little runtime of 6.7 in front, which the gate has | as `body`. The page shows the label "inside an async function" |
| `item` | at the top level of the file | build without a warning |
| `program` | as written | build, run, match |
| any with `error="E0384 cannot assign twice"` | as above | fail. The first error has that code, and its text holds the phrase. A mistake that has no code (a missing `;`) gives the phrase alone. The phrase has 8 characters or more, the number counted |
| any with `warn="unused implementer of"` | as above, without `-D warnings` | build, and give a warning whose text holds the phrase. The name of the lint is not in that text. With an `output` it runs as well |
| `body` with `error="index out of bounds"` for a panic | as `body` | build, stop while it runs, and say the phrase. An `output` fence below it holds what was printed before, and is required if anything was (B71) |
| `danger` | as `body` | build, and never run. Used for the `while` without an end in 2.6; a `spot` says it as `because: danger` |

- RS5. **Flags:** `--edition 2024 -D warnings -A unused_variables -A unused_assignments -A dead_code`, in a normal build, so sums are checked. `unused_mut` stays an error: a `mut` too many would teach a false habit. Blocks with `error=` or `warn=` drop `-D warnings`. There is no second run without the checks: a program that ends well with them cannot have overflowed, and `no-room-below` in 6.5 is about exactly that difference.
- RS6. **Version.** The gate names its rustc in the log. The text of a message changes between versions, its code hardly ever does. So the prose quotes at most the phrase of the `error=`, and a phrase is short. An `anatomy` of a whole message (1.9) is checked against the version of the gate, and a newer compiler that words it otherwise is a notice, not a failure.
- RS7. **Comments that state a result (B45)** need a Rust reader of tokens. The C++ one takes the `'a` of a lifetime for an open quote, and knows neither `r"..."` nor nested `/* */`.
- RS8. The outputs that can differ (addresses, thread order, the order of a `HashMap`) have no `output` fence. Threads are always joined before anything is printed.

### 6.2 Cells

A cell is graded by `RustEngine`, as the questions are, and the output comes from rustc. The first cell of the book says so (R84). What a cell needs from the engine:

- `accept` lines. The page grades a Rust cell against each accepted line in turn.
- names. A cell fixes every name in its task. It uses no `free_names`.
- `ctx` as in `tests/rust_compile_gate.py`: `item`, or the head of a function such as `fn _q(wind: i32)`.
- There is no `vary` cell: `RustEngine` cuts nothing into tokens (B76). Where a reader should play with a number, the section has a predict with another number.
- types. The engine takes `let boats: i32 = 7;` for the key `let boats = 7;`, and `let depth = 3.5;` for `let depth: f64 = 3.5;`. When writing the type is the point (1.5), the cell needs `needs: : f64`. A closure whose key has a type in the bars, such as `|m: f64|` in 4.6, is refused even when it equals the key; its cell needs a line `closure: f64` (B76).
- `crabs = crabs + 4;` is refused for the key `crabs += 4;`. Cell 1.6 lists it under `accept`.
- In chapters `beg` and `intro`, a refusal needs a coach line for each of: no `let`, no `!`, no `;`, `=` for `==`, round brackets round the question of an `if` (rustc only warns, so the reply says "Rust needs no brackets there"), a decimal comma, a missing `.0`, capital letters.

### 6.3 Names and near copies (B30-B34 for Rust)

- **Reserved** (B32), worked out from the 50 keys: `shop_open counter rate values shop_name double label position scores greeting count maybe_first load score first_logit status add_five total doubled positive ss weights print_weights high scaled Greeter greet Person identity Doc same_type Activation apply name larger Accumulator add EpochIter parse_lr load_checkpoint layer Relu table table_ref relu layers predicted dot`. The book declares none of them. Free: names of one letter, `Item` and `next` (the library asks for them), and calls such as `.count()` and `.map()`. The leak test derives the list (`Item` and `next` are left out in `tests/lib/book_langs.mjs`); this copy is for writers.
- **Near copies** (B31). 36 of the 50 keys have 14 tokens or more. I graded all 451 pieces of code in the tables of section 1 against the 50 questions with the page's engine: 0 passes. By a rough count of my own (names masked, numbers kept) none is over 0.90. The closest are the cells of `mas.pairs` (0.89), `intro.functions` and `int.iterators` (0.86). As a control, all 50 keys pass their own question, and 33 of the 34 one-line cell keys pass themselves; the other is `is_deep` (6.2). The real test may count a little differently; then change the sum, not only the names.
- These sections teach exactly the shape of a question, so B33 needs care: `ama.growing`, `ama.opening`, `int.map`, `int.filter`, `int.fold`, `exp.bounds`, `exp.own-iterator`, `mas.trait-objects`, `mas.largest`. The planned cells already differ in what they do. `exp.own-iterator` and `mas.largest` have no cell, because every useful one would be the key with other names. `mas.threads` has none either: it would be too long for a phone.

### 6.4 Traps for authors

- A last `println!` in `main` compiles without its `;`. So "the line that lacks its semicolon" is never the last one.
- rustc works out constant code before the program runs: `let a = [1, 2]; a[5]` and `255u8 + 1` do not compile at all. A block that should stop while it runs uses a `Vec`, or a value that comes out of a function.
- `300 as u8` is refused as well (the literal does not fit). Put the 300 in a box first.
- `if (wind > 8)` is a warning (`unused_parens`), so with `-D warnings` it breaks a block.
- `2.0` prints as `2`. Use `{:?}`, or a number such as 2.5, unless that is the point.
- What a value prints when `main` itself ends comes after the gate's own end mark, and the output is refused. Put a value whose `drop` prints between braces of its own.
- A phrase is compared with `number message`, and the message starts right behind the number: `E0277 Ord` finds nothing when other words stand between them. Then leave the number out.
- An `f64` sum can print `0.30000000000000004`. Stay with halves and quarters: `3.5 * 3.28` and `10.0 * 1.944` both print a tail.
- `sort` does not work on `f64`; rows of numbers with a point are sorted nowhere in the book.
- A phone shows **34** characters (B80), and the browser test refuses more. Chains stand one step a line; the head of a function breaks behind its first round bracket. 6.6 shows each long piece as the book writes it.
- A `let` with a NaN: use `f64::NAN`, never a sum that ends in one (slip 46).

### 6.5 What rustc says

Each block was built with the compiler named in 6.8. The phrases may be used in `error=` and `warn=`. Every block stands inside `fn main() {` and `}` with nothing else round it, items too. Flags: `--edition 2024`.

```rust probe id=closed error="E0384 cannot assign twice to immutable variable"
let depth = 3;
println!("{}", depth);
depth = 4;
println!("{}", depth);
```

```rust probe id=no-bang error="`println`"
println("tide");
```

```rust probe id=no-semicolon error="expected `;`, found keyword `let`"
let nets = 4
let ropes = 2;
```

```rust probe id=misspelt error="E0425 cannot find value `bots` in this scope"
let boats = 7;
println!("{}", bots);
```

```rust probe id=wrong-box error="E0308 mismatched types"
let n: i32 = 2.5;
```

```rust probe id=one-equals error="E0308 mismatched types"
let wind = 9;
if wind = 9 { println!("stay in"); }
```

```rust probe id=mixed-numbers error="E0277 cannot multiply `{integer}` by `{float}`"
println!("{}", 2 * 1.5);
```

```rust probe id=no-third error="E0609 no field `2` on type"
let tide = ("high", 6);
println!("{}", tide.2);
```

```rust probe id=eaten error="E0308 mismatched types"
fn feet(m: i32) -> i32 { m * 3; }
println!("{}", feet(2));
```

```rust probe id=not-all error="E0004 non-exhaustive patterns"
let flags = 2;
let crew = match flags { 0 => 1, 1 => 2 };
println!("{}", crew);
```

```rust probe id=plain-hole error="E0277 `Vec<{integer}>` doesn't implement `std::fmt::Display`"
println!("{}", vec![1, 2]);
```

```rust probe id=past-the-end error="index out of bounds: the len is 4 but the index is 4"
let moorings = vec![3, 0, 7, 1];
println!("{}", moorings[4]);
```

```rust probe id=wrong-place error="E0277 the type `[{integer}]` cannot be indexed by `i32`"
let pots = vec![4, 6, 2];
let place: i32 = 1;
println!("{}", pots[place]);
```

```rust probe id=no-room-below error="attempt to subtract with overflow"
let pots: Vec<i32> = Vec::new();
println!("{}", pots.len() - 1);
```

```rust probe id=pot-plus-one error="E0369 cannot add `{integer}` to `Option<i32>`"
let pot: Option<i32> = Some(3);
println!("{:?}", pot + 1);
```

```rust probe id=empty-pot error="called `Option::unwrap()` on a `None` value"
let pot: Option<i32> = None;
println!("{}", pot.unwrap());
```

```rust probe id=sold error="E0382 borrow of moved value: `boats`"
let boats = vec![2, 4];
let yours = boats;
println!("{:?} {:?}", yours, boats);
```

```rust probe id=two-numbers error="E0382 borrow of moved value: `p`"
struct Pair { a: i32, b: i32 }
let p = Pair { a: 1, b: 2 };
let q = p;
println!("{} {}", q.a, p.b);
```

```rust probe id=for-takes error="E0382 borrow of moved value: `boats`"
let boats = vec![2, 4];
for b in boats { println!("{}", b); }
println!("{:?}", boats);
```

```rust probe id=only-look error="E0596 cannot borrow `*log` as mutable, as it is behind a `&` reference"
fn note(log: &Vec<f64>) { log.push(1.5); }
note(&vec![2.0]);
```

```rust probe id=reader-and-writer error="E0502 cannot borrow `chart` as mutable because it is also borrowed as immutable"
let mut chart = vec![3, 5];
let view = &chart;
chart.push(8);
println!("{:?}", view);
```

```rust probe id=reader-then-writer
let mut chart = vec![3, 5];
let view = &chart;
println!("{:?}", view);
chart.push(8);
println!("{:?}", chart);
```

```output
[3, 5]
[3, 5, 8]
```

```rust probe id=outlived error="E0597 `depth` does not live long enough"
let view;
{
    let depth = 4;
    view = &depth;
}
println!("{}", view);
```

```rust probe id=which-sum error="E0283 type annotations needed"
let sum = vec![1.5, 2.0].iter().sum();
println!("{}", sum);
```

```rust probe id=lazy warn="unused `Map` that must be used"
vec![1, 2].iter().map(|x| x + 1);
```

```rust probe id=one-and-too-few error="E0308 mismatched types"
let depths = vec![2.5, 4.0];
println!("{}", depths.iter().filter(|&m| m < 3.0).count());
```

```rust probe id=no-derive error="E0277 `Boat` doesn't implement `Debug`"
struct Boat { seats: i32 }
println!("{:?}", Boat { seats: 8 });
```

```rust probe id=left-out error="E0063 missing field `afloat` in initializer of `Boat`"
struct Boat { seats: i32, afloat: bool }
let tern = Boat { seats: 8 };
```

```rust probe id=self-to-read error="E0594 cannot assign to `self.litres`, which is behind a `&` reference"
struct Tank { litres: f64 }
impl Tank { fn burn(&self) { self.litres -= 1.0; } }
```

```rust probe id=broken-promise error="E0046 not all trait items implemented, missing: `call`"
trait Loud { fn call(&self) -> String; }
struct Gull;
impl Loud for Gull {}
```

```rust probe id=used-twice error="E0382 use of moved value: `x`"
fn both<T>(x: T) -> (T, T) { (x, x) }
```

```rust probe id=which-is-more error="E0369 binary operation `>` cannot be applied to type `T`"
fn more<T>(a: T, b: T) -> bool { a > b }
```

```rust probe id=no-date error="E0106 missing lifetime specifier"
struct Entry { place: &str }
```

```rust probe id=not-a-result error="E0277 the `?` operator can only be used in a function that returns `Result` or `Option`"
fn seats(s: &str) -> i32 { let n: i32 = s.parse()?; n }
```

```rust probe id=box-in-box error="E0072 recursive type `Buoy` has infinite size"
struct Buoy { next_one: Option<Buoy> }
```

```rust probe id=two-kinds error="E0308 mismatched types"
struct Gull;
struct Foghorn;
let row = vec![Gull, Foghorn];
```

```rust probe id=rc-abroad error="E0277 `Rc<Vec<i32>>` cannot be sent between threads safely"
let chart = std::rc::Rc::new(vec![1, 2]);
std::thread::spawn(move || println!("{}", chart.len()));
```

```rust probe id=may-outlive error="E0373 closure may outlive the current function, but it borrows `chart`"
let chart = vec![1, 2];
std::thread::spawn(|| println!("{}", chart.len()));
```

```rust probe id=await-outside error="E0728 `await` is only allowed inside `async` functions and blocks"
async fn read_depth() -> f64 { 3.5 }
fn show() { let d = read_depth().await; }
```

```rust probe id=not-awaited warn="unused implementer of `Future` that must be used"
async fn read_depth() -> f64 { 3.5 }
read_depth();
```

```rust probe id=no-unsafe error="E0133 dereference of raw pointer is unsafe and requires unsafe"
let d = 3.5;
let at = &d as *const f64;
println!("{}", *at);
```

```rust probe id=step-aside error="E0133 call to unsafe function"
let d = 3.5;
let at = &d as *const f64;
let next = at.add(1);
```

```rust probe id=old-attribute error="unsafe attribute used without unsafe"
#[no_mangle]
pub extern "C" fn knots(ms: f64) -> f64 { ms * 1.944 }
```

```rust probe id=no-order error="Ord` is not satisfied"
let tides = vec![2.5, 4.0];
println!("{:?}", tides.into_iter().max());
```

```rust probe id=brackets warn="unnecessary parentheses around `if` condition"
let wind = 9;
if (wind > 8) { println!("stay in"); }
```

```rust probe id=big-literal error="literal out of range for `u8`"
println!("{}", 300 as u8);
```

The numbers and the rest of the slips, in one program that runs:

```rust probe id=facts
#[derive(Debug)]
struct Pair { a: i32, b: i32 }
let big = 300;
println!("{} {:?}", 2.0, 2.0);
println!("{} {} {}", -7 / 2, -7 % 3, big as u8);
println!("{} {} {}", 3.99 as i32, -1.5 as u8, f64::NAN as i32);
println!("{} {}", "é".len(), "é".chars().count());
let mut boats = vec![2, 4];
let yours = boats;
boats = vec![9];
println!("{:?} {:?}", yours, boats);
let p = Pair { a: 1, b: 2 };
let q = p;
println!("{:?}", q);
let row = [("low", 1), ("first", 5), ("second", 5)];
println!("{:?}", row.iter().max_by(|x, y| x.1.cmp(&y.1)));
println!("{}", [1, 2, 3].iter().zip([10, 20].iter()).count());
println!("{:?}", [1.5, f64::NAN, 4.0].into_iter().max_by(|x: &f64, y| x.total_cmp(y)).map(|m| m.is_nan()));
println!("{:?} {:?}", Some(4).map(|n| n + 1), vec![7].get(9));
```

```output
2 2.0
-3 -1 44
3 0 0
2 1
[2, 4] [9]
Pair { a: 1, b: 2 }
Some(("second", 5))
2
Some(true)
Some(5) None
```

Slips 50 and 53 to 55:

```rust probe id=more-facts
struct Bell;
impl Drop for Bell {
    fn drop(&mut self) {
        println!("gone");
    }
}
let _ = Bell;
println!("next");
{
    let _kept = Bell;
    println!("kept");
}
let lock = std::sync::Mutex::new(7);
let guard = lock.lock().unwrap();
println!("{}", *guard);
println!("{}", lock.try_lock().is_err());
let log = vec![1, 2];
std::thread::scope(|s| {
    s.spawn(|| println!("{}", log.len()));
});
println!("{} {}", "\u{e9}".len(), "e\u{301}".len());
```

```output
gone
next
kept
gone
7
true
2
2 3
```

Two threads and one lock (6.4), joined before anything is printed:

```rust probe id=two-rowers
use std::sync::{Arc, Mutex};
let strokes = Arc::new(Mutex::new(0));
let mut rowers = vec![];
for _ in 0..2 {
    let mine = Arc::clone(&strokes);
    rowers.push(std::thread::spawn(move || {
        for _ in 0..100 { *mine.lock().unwrap() += 1; }
    }));
}
for r in rowers { r.join().unwrap(); }
println!("{}", *strokes.lock().unwrap());
```

```output
200
```

### 6.6 The planned cells in one program

They compile together, with stand-ins for what a cell gets as given. It proves that no key in section 1 is wrong Rust, not that it is a good cell. **This is also the layout of the book:** no line of a key or an anatomy has more than 34 characters. Only the `println!` lines that test them here are longer; they are not in the book.

```rust probe id=cells
trait Loud {
    fn call(&self) -> String;
    fn times(&self) -> i32 { 1 }
}
struct Foghorn;
struct Gull;
impl Loud for Gull {
    fn call(&self) -> String {
        String::from("mine")
    }
}
impl Loud for Foghorn {
    fn call(&self) -> String {
        String::from("ooo")
    }
    fn times(&self) -> i32 { 3 }
}
struct Boat {
    seats: i32, afloat: bool
}
struct Buoy {
    depth: f64, lit: bool
}
enum Signal {
    Calm, Fog, Wind(i32)
}
struct Hold { kilos: f64 }
impl Hold {
    fn take_on(
        &mut self, kilos: f64
    ) {
        self.kilos += kilos;
    }
}
struct Tank { litres: f64 }
impl Tank {
    fn burn(
        &mut self, litres: f64
    ) -> bool {
        if self.litres < litres {
            return false;
        }
        self.litres -= litres;
        true
    }
}
struct Chart<'a> {
    depths: &'a Vec<f64>
}
struct Entry<'a> {
    place: &'a str, metres: f64
}
struct Countdown { left: i32 }
impl Iterator for Countdown {
    type Item = i32;
    fn next(
        &mut self
    ) -> Option<i32> {
        if self.left == 0 {
            return None;
        }
        self.left -= 1;
        Some(self.left + 1)
    }
}
fn fare(people: i32) -> i32 {
    people * 3 + 2
}
fn change(
    paid: i32, price: i32
) -> i32 {
    paid - price
}
fn ring(times: i32) {
    println!("ding {}", times);
}
fn load_boat(
    people: i32
) -> Result<i32, String> {
    if people > 8 {
        Err(String::from("full"))
    } else {
        Ok(people)
    }
}
fn deepest(row: &[f64]) -> f64 {
    let mut best = 0.0;
    for &m in row {
        if m > best { best = m; }
    }
    best
}
fn is_long(
    log: &Vec<f64>
) -> bool {
    log.len() > 9
}
fn drop_first(
    log: &mut Vec<f64>
) {
    log.remove(0);
}
fn swap_two<T>(
    pair: (T, T)
) -> (T, T) {
    (pair.1, pair.0)
}
fn keep_left<L, R>(
    left: L, right: R
) -> L {
    left
}
fn fits<T: PartialOrd>(
    size: T, room: T
) -> bool {
    size <= room
}
fn seats(
    s: &str
) -> Result<
    i32, std::num::ParseIntError
> {
    let n: i32 = s.parse()?;
    Ok(n * 2)
}
#[unsafe(no_mangle)]
pub extern "C" fn knots(
    ms: f64
) -> f64 {
    ms * 1.944
}

println!("Low tide at six");
let (wind, kilos, place) = (9, 10, "Pinch");
let buoys = 9;
let people = 4;
let cost = people * 3 + 2;
let depth: f64 = 3.5;
let mut crabs = 6;
crabs += 4;
if wind > 8 {
    println!("stay in");
}
let share: f64 =
    kilos as f64 / 4.0;
let flag = if wind > 8 {
    "red"
} else {
    "green"
};
let ferry: &str = "Tern";
println!("The {} leaves at {}", ferry, 8);
let tide = ("high", 6);
let depths = vec![2.5, 4.0, 3.5];
let mut sum = 0;
for k in 0..5 {
    sum += k;
}
let crew = match wind {
    0 => 1, 1..=5 => 2, _ => 4
};
println!("{} {} {} {} {} {} {} {} {}", buoys, cost, depth, crabs, share, flag, tide.1, sum, crew);
println!("{} {}", fare(4), change(20, 14));
ring(2);
let mut pots = vec![4];
pots.push(6);
pots.push(2);
let last = pots[pots.len() - 1];
let sign =
    format!("{} is open", place);
let pot: Option<i32> = None;
let sold = match pot {
    Some(k) => k * 2, None => 0
};
let answer = Some(3);
let crew = answer.unwrap_or(2);
let third = depths.get(2);
println!("{} {} {} {} {:?} {:?}", last, sign, sold, crew, third, load_boat(9));
let list = String::from("rope");
let spare = list.clone();
let mut log = vec![1.5, 2.5];
drop_first(&mut log);
println!("{} {} {} {:?} {} {}", list, spare, is_long(&log), log, deepest(&depths), deepest(&[2.5, 4.0]));
let limit = 3.0;
let is_deep = |m: f64| m > limit;
let add_toll = |fare| fare + 2;
let catch = vec![1.5, 2.5];
let kilos: f64 =
    catch.iter().sum();
let ropes: Vec<f64> = depths
    .iter()
    .map(|m| m + 0.5)
    .collect();
let trips = vec![10, 15];
let left = trips.iter().fold(
    50, |fuel, &t| fuel - t
);
println!("{} {} {} {:?} {}", is_deep(4.0), add_toll(3), kilos, ropes, left);
let low = depths
    .iter()
    .filter(|&&m| m < 3.0)
    .count();
println!("{} {:?}", low, Some(3).map(|n| n + 1));
let mut tank = Tank { litres: 5.0 };
println!("{} {} {}", tank.burn(4.0), tank.burn(4.0), tank.litres);
let mut hold = Hold { kilos: 1.5 };
hold.take_on(2.0);
let tern = Boat { seats: 8, afloat: true };
let gust = match Signal::Wind(9) {
    Signal::Wind(w) => w, _ => 0
};
println!("{} {} {} {}", hold.kilos, tern.seats, tern.afloat, gust);
let buoy = Buoy { depth: 2.5, lit: true };
let chart = Chart { depths: &depths };
let entry = Entry { place: "pier", metres: 3.5 };
println!("{} {} {} {} {}", buoy.depth, buoy.lit, chart.depths.len(), entry.place, entry.metres);
println!("{:?} {} {} {:?}", swap_two((1, 2)), keep_left("a", 3), fits(2, 3), seats("12"));
for n in (Countdown { left: 2 }) { println!("{}", n); }
let anchor: Box<f64> =
    Box::new(12.5);
let row: Vec<Box<dyn Loud>> =
    vec![
        Box::new(Foghorn),
        Box::new(Gull)
    ];
for x in &row { println!("{} {}", x.call(), x.times()); }
let rule: Box<dyn Fn(i32) -> bool>
    = Box::new(|w| w < 9);
let shared = std::rc::Rc::new(vec![1, 2]);
let mine = std::rc::Rc::clone(&shared);
let at = &depth as *const f64;
let m = unsafe { *at };
println!("{} {} {} {} {}", anchor, rule(wind), mine.len(), m, knots(1.0));
let (many, price) = (vec![2, 3], vec![5, 4]);
let bill: i32 = many.iter()
    .zip(price.iter())
    .map(|(n, p)| n * p + 1)
    .sum();
println!("{}", bill);
```

```output
Low tide at six
stay in
The Tern leaves at 8
9 14 3.5 10 2.5 red 6 10 4
14 6
ding 2
2 Pinch is open 0 3 Some(3.5) Err("full")
rope rope false [2.5] 4 4
true 5 4 [3.0, 4.5, 4.0] 25
1 Some(4)
true false 1
3.5 8 true 9
2.5 true 3 pier 3.5
(2, 1) a true Ok(24)
2
1
ooo 3
mine 1
12.5 false 2 3.5 1.944
24
```

### 6.7 The little runtime for `body async`

It stands in front of the code and is never shown. It is enough for futures that are ready at once, and the book has no others.

```rust probe id=runtime
fn block_on<F: std::future::Future>(f: F) -> F::Output {
    let mut f = std::pin::pin!(f);
    let mut cx = std::task::Context::from_waker(std::task::Waker::noop());
    loop {
        if let std::task::Poll::Ready(v) = f.as_mut().poll(&mut cx) { return v; }
        std::thread::yield_now();
    }
}
async fn read_depth() -> f64 { println!("reading"); 3.5 }
async fn page() {
    let later = read_depth();
    println!("nothing yet");
    let depth = later.await;
    println!("{}", depth);
}
block_on(page());
```

```output
nothing yet
reading
3.5
```

### 6.8 Where it runs

`tests/book_gate.py --book rust`, in the CI job `rust`, after the question gate. Without a local rustc: `--godbolt --cache DIR`, as `tests/beginner_gate.py` does it (compiler id `r1990`, `GodboltRust`). It sends committed book code only. On 27 December 2026 all 51 programs of 6.5 to 6.7, as committed, did what this file says, on rustc 1.99.0. (The message about a missing `!` is worded differently in different versions, so its phrase is only the name.)

### 6.9 Diagrams

The parts of READER.md 5.5 carry the book. Two things are special for Rust:

- **A box whose value moved out.** `gone` would say that the box is destroyed; it is not (slip 22). The mark is `moved`: the box stays, hollow and dashed, and the screen reader says "moved out".
- **Loans.** `label chart -> depths` is a loan to read. For `&mut` the label carries the mark `write` in every step in which the loan lives, so that the two kinds look different.

B49 compares the last step with real values: for Rust with `{:?}`, so an `f64` box says `2.0`, and a box that has moved is skipped.

### 6.10 What the tools have

All that this file asks for. The rules, the keys and the fences are in [BOOK-CPP.md](BOOK-CPP.md) 9.1 and 9.2; where this file differs, that one is right.

## 7. Three writers

| Writer | Files | Words | Glossary entries | Reads besides this file |
|---|---|---|---|---|
| A | `00-welcome.md`, `01-beg.md`, `02-intro.md` | 150 + 2,800 + 2,830 = 5,780 | 63 (18 are written) | chapter 1 of the C++ book in full; the Rust beginner pages |
| B | `03-ama.md`, `04-int.md` | 2,530 + 3,070 = 5,600 | 33 | C++ chapter 1 and one section of chapter 3; the Amateur and Intermediate lessons |
| C | `05-exp.md`, `06-mas.md` | 2,870 + 2,750 = 5,620 | 46 | C++ chapter 1 and one section of chapter 5; the Experienced and Master lessons |

They write at the same time, so nobody waits for the chapter before. What holds in its place:

1. **The concept column of section 1 is the contract.** A writer may use every concept of an earlier section as known, by its glossary id, and must teach every concept of their own rows. Nothing else is known. If you need more, ask; do not explain it twice.
2. **Pictures, people and names** come from section 5. Nobody invents a second picture for an idea of somebody else.
3. **Forms.** A value is printed with `println!("{}", boats)` from 1.4 and with `{boats}` only from 2.3. Whole rows are printed with `{:?}` from 2.5. Every `let` that starts from a number has no type, unless the type is the point.

| Writer | May rely on | Must leave ready for the next | Must not use yet |
|---|---|---|---|
| A | nothing: the reader has never seen code | the box and its nailed lid; a loop over a range or a `Vec`; a function with a type behind every parameter; `match` with `_`; `{:?}`; "the program stops" for a panic | any `&` but the one in `&str` ("read `&str` as one word for now"); methods and the dot, apart from `.0` and `.1`; `String`; `Option` |
| B | chapters 1 and 2 | 3.7 explains `&` on a value; from then on it may be used. Chapter 4 leaves the rule "many readers or one writer", closures with `\|x\|`, and chains that end in `collect` or `sum` | struct, enum and trait. `Option` and `Result` are "types with two shapes"; that they are enums is told in 5.3. The words generic and lifetime |
| C | chapters 1 to 4 | for the last recap: a goodbye, the list of RS3, and where to go on | |

**The seams.** Six places need two writers to say the same thing:

- 2.3 (A) says "read `&str` as one word". 3.3 (B) says that such a text is only on loan from the program, without explaining loans. 3.7 (B) explains `&`. 5.7 (C) puts the `'a` in.
- 2.9 (A) calls `=>` "gives". B and C keep that word.
- 3.5 (B) opens an `Option` with `match`; 5.3 (C) shows that the same `match` works on a type of your own.
- 3.3 (B) draws `stack` and `heap` for the first time and introduces "the desk" and "the big shed". 4.1 (B) repeats the two pictures in half a sentence. 6.1 (C) gives them their names. The captions of 3.3 and 4.1 may link the words to the glossary.
- 4.5 (B) shows a loan and a change that meet. A loan of something that is gone waits for 5.7 (C), where `'a` explains it; 4.5 does not mention it.
- 3.6 (B) leaves `.map` on an `Option` alone; 4.6 (B) teaches it, because it needs a closure.

**Order of work.** Chapter 1 is read by the PO before the others are merged, as for C++. B and C can start at once.

## 8. Open points, with the default I chose

| # | Question | Default |
|---|---|---|
| RQ1 | Chapter 1 teaches `if`, `f64` and `bool`, which the terminal has in the Introductory tier. | Kept, as the frame in BOOK-CPP.md 9 says. No beginner item needs them, so nothing depends on it. |
| RQ2 | Structs and enums come in chapter 5, after ownership. Most Rust books have them earlier. | The tiers decide: no question before Experienced needs a struct. Ownership is shown with a `Vec` and a `String`. |
| RQ3 | `&Vec<f64>` in the questions; Clippy prefers `&[f64]`. | 4.3 shows both, says which one is usual, and that the questions ask for the first. |
| RQ4 | Async needs a runtime that the reader does not have. | The book says so, names crates and Cargo in one paragraph, and names Tokio as one example. |
| RQ5 | How does a reader run Rust at home? | One paragraph in 1.3: rustup, or the Rust Playground in the browser. No link, no steps, because both change. |
| RQ6 | Other books may choose a harbour as well. | None does: the seven worlds stand side by side in [BOOK-CPP.md](BOOK-CPP.md) 9.3. |
