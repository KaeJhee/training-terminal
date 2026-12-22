# v5.0.0 Foundations: AUDIT

The audit of all 350 core questions (LEARNING.md 5, L-33 to L-37). For each question: could a careful learner who has read everything in reach, and nothing else, know what is asked and write the answer?

- **Severity** is the one before the fix, by the rubric of LEARNING.md 5.2: S0, S1, S2 or ok. The worst gap decides.
- **Fix**: L the tier lesson, P the prompt, H a hint, B the beginner tier. The section names are headers of the lessons.
- **Done**: `yes`, or `open: ` and the reason. No S0 may be open in any tier, no S1 in Introductory and Amateur (L-36).
- One row per question, in the order of the bank. `tests/audit_check.py` counts the rows (L-35) of every track in `HARD` of `tests/concept_check.py`.

A track starts at its header; its lane edits only the part below that header.

## Python

Before: S0 17, S1 30, S2 3. Open: none. The severities are the first reader's; the second, blind reading of L-37 is not in this table.

The Introductory lesson is rewritten (L-47): 8.1 words a sentence, none over 16. The other four lessons follow the order of their questions, one idea under each header, and what no question needs stands in a last section, EXTRA. Two sections were added that LEARNING.md 5.6 does not list: WHEN SOMETHING IS GIVEN and WHAT A CALL GIVES BACK. All 50 prompts were read again; `py_intro_01` is the only one that stayed as it was. The concept `truthy` is gone from the map: `if` and `filter` are now told with True and False, and no key needs more. The code of all five lessons was run by CPython, and each result in a comment is what it prints.

| id | assumed and untaught | sev | fix | done |
|---|---|---|---|---|
| `py_intro_01` | "string literal" and "binds" in the hints; the variable itself is on page 2 of the beginner tier | S2 | L TEXT AND NUMBERS; H | yes |
| `py_intro_02` | what a list is for ("ordered and mutable") | S1 | L ROWS AND LABELLED VALUES; H | yes |
| `py_intro_03` | "stdout" in hint 2 and in the lesson; the word string | S1 | L TEXT AND NUMBERS; H "the screen" | yes |
| `py_intro_04` | "evaluates", "bound" and "ints" in hint 2; the sum is on page 3 of the beginner tier | S2 | H; P says three lines | yes |
| `py_intro_05` | the comparison signs; "already defined"; "truthy"; how the block is written | S0 | L ASKING QUESTIONS, CHOOSING WITH if, WHEN SOMETHING IS GIVEN; P; H | yes |
| `py_intro_06` | what a dict is for; the word key | S1 | L ROWS AND LABELLED VALUES; P; H | yes |
| `py_intro_07` | + between strings; "concatenating" | S0 | L JOINING TEXT; P "Join ... with +"; H | yes |
| `py_intro_08` | "Given"; that a call gives back a value that you can store; "length" | S1 | L WHEN SOMETHING IS GIVEN, WHAT A CALL GIVES BACK; P; H | yes |
| `py_intro_09` | "integer"; "parses" in hint 2 | S2 | L TEXT AND NUMBERS, CONVERSIONS; P "a whole number"; H | yes |
| `py_intro_10` | the word boolean | S1 | L TRUE, FALSE AND NONE; H | yes |
| `py_am_01` | "Given" | S1 | L Introductory WHEN SOMETHING IS GIVEN; L FOR LOOPS round by round; P; H | yes |
| `py_am_02` | what a parameter is; what "tested with add_two(3, 5)" means | S1 | L FUNCTIONS, one call taken apart; P; H | yes |
| `py_am_03` | "Given"; "immutable, ordered sequences" | S1 | L WHEN SOMETHING IS GIVEN, TUPLES AND UNPACKING; P says which value goes where; H | yes |
| `py_am_04` | the comparison signs; []; .append and the dot; += ; range | S0 | L ASKING QUESTIONS, METHODS: WHAT THE DOT DOES, WHILE LOOPS with a table, FOR LOOPS (range); P; H | yes |
| `py_am_05` | what a parameter is; the notation `<name>` in the prompt | S1 | L FUNCTIONS, F-STRINGS; P without the signs; H | yes |
| `py_am_06` | "Given"; "iterable" was explained by itself | S1 | L WHEN SOMETHING IS GIVEN, FOR LOOPS, ADDING UP AND SORTING; H | yes |
| `py_am_07` | "Given"; True as a value | S1 | L WHEN SOMETHING IS GIVEN, TRUE, FALSE AND NONE, ADDING UP AND SORTING; P; H | yes |
| `py_am_08` | the dot; what .count gives back (it was only named) | S0 | L METHODS: WHAT THE DOT DOES, COUNTING AND CUTTING; P; H | yes |
| `py_am_09` | the dot; what .split gives back (it was only named) | S0 | L METHODS: WHAT THE DOT DOES, COUNTING AND CUTTING; P; H | yes |
| `py_am_10` | why list(...) stands around zip | S0 | L ZIP: TWO LISTS SIDE BY SIDE; P; H | yes |
| `py_int_01` | "Given"; the sign > | S1 | L WHEN SOMETHING IS GIVEN, ASKING QUESTIONS, LIST COMPREHENSIONS; P; H | yes |
| `py_int_02` | where range stops; `**` or what a square is; "1..n" | S0 | L Amateur FOR LOOPS, DICT COMPREHENSIONS; P; H | yes |
| `py_int_03` | what a parameter is; what the brackets do; float | S1 | L Amateur FUNCTIONS, DEFAULT ARGUMENTS; P; H | yes |
| `py_int_04` | the comprehension inside sum( ); the prompt did not say what orders is | S1 | L A LIST OF DICTS, ADDING UP WITHOUT A LIST; P; H | yes |
| `py_int_05` | %; == ; "evens" | S0 | L ASKING QUESTIONS, MAP AND FILTER; P; H without "truthy" | yes |
| `py_int_06` | "Given"; what a lambda is made of | S1 | L WHEN SOMETHING IS GIVEN, LAMBDAS, MAP AND FILTER; P; H | yes |
| `py_int_07` | key= was explained only under an example; the prompt did not say what people is | S1 | L SORTING BY ONE PART, A LIST OF DICTS; P; H | yes |
| `py_int_08` | KeyError was explained only under an example; the dot | S1 | L A KEY THAT MAY BE MISSING, METHODS: WHAT THE DOT DOES; P; H | yes |
| `py_int_09` | "Given"; "intersection" only as a word | S1 | L WHEN SOMETHING IS GIVEN, SETS; P "in both"; H | yes |
| `py_int_10` | "Given"; that $ is plain text | S1 | L WHEN SOMETHING IS GIVEN, F-STRING FORMATTING; P; H | yes |
| `py_exp_01` | == ; returning a comparison; self.x = x; "method" was used and never explained | S1 | L CLASSES, one class taken apart; P says that the values are stored; H | yes |
| `py_exp_02` | a generator expression with an if; ==; the prompt did not say what orders is | S0 | L Intermediate ADDING UP WITHOUT A LIST; P; H | yes |
| `py_exp_03` | "pre-defined"; which value Vehicle takes | S1 | L INHERITANCE, WHEN SOMETHING IS GIVEN; P; H | yes |
| `py_exp_04` | / and why 0 is a problem; "raised" | S1 | L WHEN SOMETHING GOES WRONG; P; H | yes |
| `py_exp_05` | the prompt wrote `__init__(name)` without self and did not say that the name is stored; `<name>` | S1 | L HOW AN OBJECT IS PRINTED; P; H | yes |
| `py_exp_06` | what a parameter is; the line with @ above a method | S1 | L METHODS THAT READ LIKE A VALUE; P; H | yes |
| `py_exp_07` | what a parameter is; "implicit self" | S1 | L METHODS THAT NEED NO OBJECT; P; H | yes |
| `py_exp_08` | "Given"; "(i, item)" | S1 | L ENUMERATE; P; H | yes |
| `py_exp_09` | import | S0 | L IMPORT AND Counter; P; H | yes |
| `py_exp_10` | import; d[key] = value; += ; KeyError | S0 | L IMPORT AND Counter, WRITING INTO A DICT, AND defaultdict; P with the end value of one key; H | yes |
| `py_mas_01` | "desc", "1-indexed", four steps in one sentence; {**d, 'k': v} was only named; two names in a comprehension | S1 | L Intermediate COPYING A DICT WITH ONE MORE KEY, SORTING BY ONE PART, Experienced ENUMERATE; P one step per sentence; H | yes |
| `py_mas_02` | <= or ==; what a factorial is; a base case shown call by call | S0 | L ASKING QUESTIONS, RECURSION; P; H | yes |
| `py_mas_03` | range; "consume", "1..n" | S1 | L Amateur FOR LOOPS, GENERATORS; P; H | yes |
| `py_mas_04` | *a, **kw | S1 | L DECORATORS, FUNCTIONS ARE VALUES; P; H | yes |
| `py_mas_05` | import; "folds", "binary function" | S0 | L Experienced IMPORT AND Counter, REDUCE with a table; H | yes |
| `py_mas_06` | n in d; d[n] = value; "module-level" | S0 | L KEEPING RESULTS: MEMOIZATION, Experienced WRITING INTO A DICT; P; H | yes |
| `py_mas_07` | += ; the prompt did not say that the answer must hold c = make_counter(), nor what the inner function does | S1 | L CLOSURES AND NONLOCAL, Amateur WHILE LOOPS; P; H | yes |
| `py_mas_08` | import; "instantiate"; fields | S0 | L A CLASS FOR A FEW FACTS: namedtuple; P; H | yes |
| `py_mas_09` | import; `make:str` | S0 | L A CLASS FOR A FEW FACTS: dataclass; P; H | yes |
| `py_mas_10` | <; n in d; d[n] = value; "module-level"; what the Fibonacci numbers are | S0 | L KEEPING RESULTS: MEMOIZATION, RECURSION, ASKING QUESTIONS; P; H | yes |

## SQL

Not audited yet.

## JavaScript

Not audited yet.

## Rust

Not audited yet.

## C++

Not audited yet.

## CUDA

Not audited yet.

## HIP

Not audited yet.
