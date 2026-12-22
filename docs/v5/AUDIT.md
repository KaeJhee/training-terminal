# v5.0.0 Foundations: AUDIT

The audit of all 350 core questions (LEARNING.md 5, L-33 to L-37). For each question: could a careful learner who has read everything in reach, and nothing else, know what is asked and write the answer?

- **Severity** is the one before the fix, by the rubric of LEARNING.md 5.2: S0, S1, S2 or ok. The worst gap decides.
- **Fix**: L the tier lesson, P the prompt, H a hint, B the beginner tier. The section names are headers of the lessons.
- **Done**: `yes`, or `open: ` and the reason. No S0 may be open in any tier, no S1 in Introductory and Amateur (L-36).
- One row per question, in the order of the bank. `tests/audit_check.py` counts the rows (L-35) of every track in `HARD` of `tests/concept_check.py`.
- "(2)" in a row: found and fixed after the second blind reading.

A track starts at its header; its lane edits only the part below that header.

**Second reader (L-37).** There have been two blind readings so far. This is the first one, of 2026-12-21. It failed, and it stands here as it was written. The one that counts now comes below it.

After the lanes were joined, a second reader read 40 questions, two of each tier of the four tracks, and wrote the severities down before opening this file.

| Track | severity before the fix differs | severity of the shipped text differs | second reading (L-37) | beginner read (L-47, B52) |
|---|---|---|---|---|
| Python | 3 of 10 | 0 of 10 | open: more than 1 of 10 differs | open: not done |
| SQL | 4 of 10 | 0 of 10 | open: more than 1 of 10 differs | open: not done |
| JavaScript | 2 of 10 | 0 of 10 | open: more than 1 of 10 differs | open: not done |
| Rust | 7 of 10 | 2 of 10 | open: more than 1 of 10 differs | open: not done |

The two of Rust are `rs_exp_09` and `rs_mas_03`: the reader rated them ok, and a word search afterwards made them S2, for the word "implement". TRAITS explains it now, but nobody has read the two blind again.

In 14 of the 16 differences before the fix this table is the stricter one: it counts a basic idea such as the dot or "given" as S0, as 5.2 says. `sql_am_07` was wrong here and is corrected. The reading was not fully blind: the reader had the totals of the lanes, saw old and new lessons side by side, and is no beginner.

**What is compared, decided on 2026-12-22.** L-37 did not say which severity is compared. The rows below hold the one before the fix, so by the letter all four tracks failed. The second reader had proposed to compare the text as it ships. That proposal came after the result was known, and an earlier version of this page left it to the product owner. The lead of the build then decided it, before the reading below began: the text as it ships counts, on a full blind reading.

**The second blind reading, 2026-12-22.** What was read: all 200 questions of the four tracks, in the text that ships (commit b5e86c7). By whom: four fresh AI readers, one per track. They had blind packets with the lessons, the prompts and, after their ratings, the hints: no key, no earlier report, not this page. Each wrote an answer to every question before opening its hints. **200 of 200 first answers passed the checks of the page itself.** With the second answers that some readers gave, 226 of 227 passed. The one that was refused, for `sql_int_10`, was a right answer to the prompt as it stood.

A difference is a question that is not ok: this page called all 200 done. `reader` is the count of the reader, exactly as given. `grader` is the count of a second AI agent for each track, which had the keys, ran the answers and also rated the hints. More than 1 of 10 in either count, and the tier FAILED.

| Track | reading, count of | Introductory | Amateur | Intermediate | Experienced | Master |
|---|---|---|---|---|---|---|
| Python | 2, reader | 2 of 10 FAILED | 0 of 10 | 0 of 10 | 0 of 10 | 1 of 10 |
| Python | 2, grader | 3 of 10 FAILED | 0 of 10 | 1 of 10 | 0 of 10 | 3 of 10 FAILED |
| Python | 3, reader | 0 of 10 | - | - | - | 0 of 10 |
| SQL | 2, reader | 0 of 10 | 0 of 10 | 2 of 10 FAILED | 2 of 10 FAILED | 0 of 10 |
| SQL | 2, grader | 0 of 10 | 0 of 10 | 2 of 10 FAILED | 2 of 10 FAILED | 0 of 10 |
| SQL | 3, reader | - | - | 0 of 10 | 1 of 10 | - |
| JavaScript | 2, reader | 0 of 10 | 3 of 10 FAILED | 0 of 10 | 1 of 10 | 1 of 10 |
| JavaScript | 2, grader | 0 of 10 | 3 of 10 FAILED | 0 of 10 | 3 of 10 FAILED | 1 of 10 |
| JavaScript | 3, reader | - | 0 of 10 | - | 0 of 10 | - |
| Rust | 2, reader | 1 of 10 | 1 of 10 | 1 of 10 | 1 of 10 | 0 of 10 |
| Rust | 2, grader | 2 of 10 FAILED | 5 of 10 FAILED | 4 of 10 FAILED | 3 of 10 FAILED | 5 of 10 FAILED |
| Rust | 3, reader | 0 of 10 | 0 of 10 | 0 of 10 | 0 of 10 | 1 of 10 |

**The first blind reading of C++, CUDA and HIP, 2026-12-22.** What was read: all 150 questions, in the text of commit 374acf3, in the same way: three fresh AI readers, one per track, with blind packets, and a grader for each. **150 of 150 first answers passed the checks of the page itself**, and so did the second answers that some readers gave (174 of 174 in all). Five tiers FAILED all the same.

| Track | reading, count of | Introductory | Amateur | Intermediate | Experienced | Master |
|---|---|---|---|---|---|---|
| C++ | 1, reader | 1 of 10 | 1 of 10 | 0 of 10 | 0 of 10 | 0 of 10 |
| C++ | 1, grader | 1 of 10 | 1 of 10 | 1 of 10 | 2 of 10 FAILED | 1 of 10 |
| C++ | 2, reader | - | - | - | 0 of 10 | - |
| CUDA | 1, reader | 1 of 10 | 0 of 10 | 2 of 10 FAILED | 0 of 10 | 2 of 10 FAILED |
| CUDA | 1, grader | 1 of 10 | 0 of 10 | 2 of 10 FAILED | 0 of 10 | 2 of 10 FAILED |
| CUDA | 2, reader | - | - | 0 of 10 | - | 0 of 10 |
| HIP | 1, reader | 1 of 10 | 5 of 10 FAILED | 0 of 10 | 1 of 10 | 2 of 10 FAILED |
| HIP | 1, grader | 1 of 10 | 5 of 10 FAILED | 1 of 10 | 1 of 10 | 3 of 10 FAILED |
| HIP | 2, reader | - | 0 of 10 | - | - | 0 of 10 |

| Track | blind reading (L-37) | beginner read (L-47, B52) |
|---|---|---|
| Python | closed | read by an AI reader in the role of a beginner on 2026-12-22 |
| SQL | closed | read by an AI reader in the role of a beginner on 2026-12-22 |
| JavaScript | closed | read by an AI reader in the role of a beginner on 2026-12-22 |
| Rust | closed | read by an AI reader in the role of a beginner on 2026-12-22 |
| C++ | closed | read by an AI reader in the role of a beginner on 2026-12-22 |
| CUDA | closed | read by an AI reader in the role of a beginner on 2026-12-22 |
| HIP | closed | read by an AI reader in the role of a beginner on 2026-12-22 |

- The readers gave 16 questions S2, and no S0 or S1. The graders gave 37 questions a severity: 35 S2, and S1 for `sql_int_10` and `js_mas_02`. Ten of the 19 of Rust are one word, "model", which no lesson explained.
- All 37 are fixed, and so is every place where the text led to an answer that is refused: `sql_int_10`, `rs_intro_04`, `rs_int_01` and `rs_int_10`. In the rows below, "(2)" marks what this reading found.
- In the tiers that FAILED, each question was gone through once more, prompt, hints and the lesson that it needs. The one who did that wrote the fixes, so it is no reading.
- **The third reading, 2026-12-22**, of the 11 tiers that FAILED (110 questions, commit 0dd1273), by another AI agent that wrote none of the text: no S0 and no S1, two S2. `sql_exp_03`: a subquery inside a subquery after `HAVING` is told, not shown. `rs_mas_09`: no example of `max_by` with pairs. All 110 of its answers passed the checks of the page. It was not fully blind: its task named the 37 gaps, it saw the rows of Python up to Intermediate here, and it read prompts and hints together. The lead of the build let it count, with that said.
- The beginner read covered the Introductory and Amateur lessons of the four tracks. An AI in that role is no beginner. A real one is still wanted (L-20).
- The packets had lost the question names that a lesson links to ("See ."). The page shows them, so that is no gap.
- **C++, CUDA and HIP, first reading:** the readers gave 16 questions S2 and the graders 22, no S0 and no S1. C++ Experienced fails only in the count of the grader: `cpp_exp_07` and `cpp_exp_10` refused a right answer that keeps a part in a box first. All are fixed; "(1)" in a row marks them, and also what two other checks of the same day found: a professional who read the facts, and a check of the prompts against the grader. The five tiers that FAILED were then gone through question by question, lesson, prompt and hints, by the one who wrote the fixes. So that is no reading.
- **C++, CUDA and HIP, second reading, 2026-12-22**, of those five tiers (50 questions, commit 80effae), by another AI agent that wrote none of the text: all 50 ok. Its 50 first answers, 67 with the second ones, passed the checks of the page. It was not fully blind: its task named the tiers that had failed, and it saw the hints before it rated. The same agent did the beginner read of the Introductory and Amateur lessons of the three tracks. An AI in that role is no beginner, here too.

## Python

Before: S0 18, S1 29, S2 3. Open: none. The severities are the first reader's, but for `py_intro_06`: the signs of a dict were only ever shown, so it is S0.

The Introductory lesson is rewritten (L-47): 8.1 words a sentence, none over 16. The other four lessons follow the order of their questions, one idea under each header, and what no question needs stands in a last section, EXTRA. Two sections were added that LEARNING.md 5.6 does not list: WHEN SOMETHING IS GIVEN and WHAT A CALL GIVES BACK. All 50 prompts were read again; `py_intro_01` is the only one that stayed as it was. The concept `truthy` is gone from the map: `if` and `filter` are now told with True and False, and no key needs more. The code of all five lessons was run by CPython, and each result in a comment is what it prints.

| id | assumed and untaught | sev | fix | done |
|---|---|---|---|---|
| `py_intro_01` | "string literal" and "binds" in the hints; the variable itself is on page 2 of the beginner tier | S2 | L TEXT AND NUMBERS; H | yes |
| `py_intro_02` | what a list is for ("ordered and mutable") | S1 | L ROWS AND LABELLED VALUES; H | yes |
| `py_intro_03` | "stdout" in hint 2 and in the lesson; the word string | S1 | L TEXT AND NUMBERS; H "the screen" | yes |
| `py_intro_04` | "evaluates", "bound" and "ints" in hint 2; the sum is on page 3 of the beginner tier | S2 | H; P says three lines | yes |
| `py_intro_05` | the comparison signs; "already defined"; "truthy"; how the block is written; (2) "statement" | S0 | L ASKING QUESTIONS, CHOOSING WITH if, WHEN SOMETHING IS GIVEN; P; H; (2) P "Use if to print"; L CHOOSING WITH if shows else; H3 | yes |
| `py_intro_06` | what a dict is for; the word key; (2) the comma between two pairs | S0 | L ROWS AND LABELLED VALUES; P; H; (2) L | yes |
| `py_intro_07` | + between strings; "concatenating"; (2) that # in a text starts no comment | S0 | L JOINING TEXT; P "Join ... with +"; H; (2) L JOINING TEXT | yes |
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
| `py_int_02` | where range stops; `**` or what a square is; "1..n"; (2) / in hint 3 | S0 | L Amateur FOR LOOPS, DICT COMPREHENSIONS; P; H; (2) H3 | yes |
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
| `py_mas_01` | "desc", "1-indexed", four steps in one sentence; {**d, 'k': v} was only named; two names in a comprehension; (2) whether the old dicts may change; where the pieces are explained; the name l | S1 | L Intermediate COPYING A DICT WITH ONE MORE KEY, SORTING BY ONE PART, Experienced ENUMERATE; P one step per sentence; H; (2) P; H | yes |
| `py_mas_02` | <= or ==; what a factorial is; a base case shown call by call | S0 | L ASKING QUESTIONS, RECURSION; P; H | yes |
| `py_mas_03` | range; "consume", "1..n"; (2) range with three numbers in hint 3 | S1 | L Amateur FOR LOOPS, GENERATORS; P; H; (2) H3 | yes |
| `py_mas_04` | *a, **kw | S1 | L DECORATORS, FUNCTIONS ARE VALUES; P; H | yes |
| `py_mas_05` | import; "folds", "binary function" | S0 | L Experienced IMPORT AND Counter, REDUCE with a table; H | yes |
| `py_mas_06` | n in d; d[n] = value; "module-level" | S0 | L KEEPING RESULTS: MEMOIZATION, Experienced WRITING INTO A DICT; P; H | yes |
| `py_mas_07` | += ; the prompt did not say that the answer must hold c = make_counter(), nor what the inner function does | S1 | L CLOSURES AND NONLOCAL, Amateur WHILE LOOPS; P; H | yes |
| `py_mas_08` | import; "instantiate"; fields | S0 | L A CLASS FOR A FEW FACTS: namedtuple; P; H | yes |
| `py_mas_09` | import; `make:str`; (2) "type" | S0 | L A CLASS FOR A FEW FACTS: dataclass; P; H; (2) L | yes |
| `py_mas_10` | <; n in d; d[n] = value; "module-level"; what the Fibonacci numbers are; the name lru_cache | S0 | L KEEPING RESULTS: MEMOIZATION, RECURSION, ASKING QUESTIONS, EXTRA; P; H | yes |

## SQL

Lesson sections are named by their header. "Comma" is the comma between two columns after `SELECT`, which no lesson explained; SEVERAL COLUMNS (Introductory) does now.

Before: 30 questions S0, 12 S1, 4 S2, 4 ok. Now: 50 ok. `tests/lessons_sql.py` checks the output printed in the lessons and the prompts.

| id | assumed and untaught | sev | fix | done |
|---|---|---|---|---|
| `sql_intro_01` | quote marks around a table name, though they mean text | S2 | P: no marks | yes |
| `sql_intro_02` | which column to test | S1 | P: names specialty, as in LEARNING.md 7.4 | yes |
| `sql_intro_03` | quote marks around a column name: copied, they show the word name on every row | S1 | P: no marks; L: SEVERAL COLUMNS warns of it; H2: no "Projection" | yes |
| `sql_intro_04` | which table; `SELECT COUNT(*)` was never shown | S1 | P: names it; L: COUNTING ROWS | yes |
| `sql_intro_05` | nothing | ok | P in the words of page 4 | yes |
| `sql_intro_06` | that "work_order" is the table work_orders | S2 | P: names it; L: one row of it is one job | yes |
| `sql_intro_07` | which table; `SELECT DISTINCT` was never shown | S1 | P: names it; L: EACH VALUE ONCE | yes |
| `sql_intro_08` | ascending, `ASC` | S1 | L: SORTING; P: "(A to Z)" | yes |
| `sql_intro_09` | nothing | ok | H2: no conversion remark | yes |
| `sql_intro_10` | `COUNT(*)` together with `WHERE` | S1 | L: COUNTING ROWS: first keep, then count | yes |
| `sql_am_01` | `AND` between two tests; the columns; which years the 1990s are | S0 | L: TWO TESTS AT ONCE; P: make, year, 1990 to 1999 | yes |
| `sql_am_02` | `OR` | S2 | L: TWO TESTS AT ONCE, RANGES AND LISTS | yes |
| `sql_am_03` | nothing | ok | L: the pattern signs in plain words | yes |
| `sql_am_04` | `DESC` | S1 | L: SORTING (Introductory), THE TOP FEW | yes |
| `sql_am_05` | which of `SUM`, `AVG`, `MIN`, `MAX` does what | S1 | L: ONE NUMBER FROM MANY ROWS; P: "do not round" | yes |
| `sql_am_06` | nothing | ok | H2: no remark on NULL | yes |
| `sql_am_07` | the prompt did not name the column phone | S1 | L: why = NULL finds nothing; P: names the column | yes |
| `sql_am_08` | what `LOWER()` does; "ASCII" | S2 | L: SEARCHING IN TEXT; P, H2 in plain words | yes |
| `sql_am_09` | comma; which aggregate is which | S0 | L: SEVERAL COLUMNS, ONE NUMBER FROM MANY ROWS | yes |
| `sql_am_10` | comma; `>=` and its border; `AS`; `CASE` was "the SQL ternary" | S0 | L: MORE THAN, LESS THAN and the section on CASE, taken apart; P | yes |
| `sql_int_01` | comma; foreign key; `table.column` | S0 | L: HOW TABLES POINT AT EACH OTHER, JOIN | yes |
| `sql_int_02` | the column status and the exact text | S1 | P: "whose status is 'Completed'" | yes |
| `sql_int_03` | comma | S0 | L: GROUP BY with its output; P: "For each status" | yes |
| `sql_int_04` | comma; foreign key; `table.column`; that a join can be grouped; (2) whether a mechanic without a job belongs in the answer | S0 | L: HOW TABLES POINT AT EACH OTHER, GROUP BY; (2) P | yes |
| `sql_int_05` | as int_04; `COUNT(column)` skips NULL; the lesson forbade showing a name when you group by the id | S0 | L: LEFT JOIN AND ZEROS; GROUP BY: one id has one name | yes |
| `sql_int_06` | as int_04; `>=` | S0 | L: WHERE OR HAVING; MORE THAN, LESS THAN (Amateur) | yes |
| `sql_int_07` | comma; `DESC`; sorting by a sum | S0 | L: ROUNDING AND SORTING RESULTS; P: "For each status" | yes |
| `sql_int_08` | what the 2 in `ROUND(x, 2)` means | S1 | L: ROUNDING AND SORTING RESULTS | yes |
| `sql_int_09` | comma; foreign key; `table.column` | S0 | L: the list of the three foreign keys, JOINING THREE TABLES | yes |
| `sql_int_10` | comma; (2) the same for a mechanic without a completed job: a right answer with `FILTER` was refused | S0 | L: WHERE OR HAVING: where each one stands; P; (2) P | yes |
| `sql_exp_01` | comma; what revenue is; `ORDER BY` in the brackets; ranking groups; (2) which of the three rankings | S0 | P: "the sum of total_cost"; L: WINDOW FUNCTIONS taken apart, RANKING GROUPS; (2) P | yes |
| `sql_exp_02` | comma; `>`; what revenue is | S0 | L: MORE THAN, LESS THAN (Amateur); P | yes |
| `sql_exp_03` | comma; a subquery after `HAVING`; an aggregate of an aggregate | S0 | L: A QUERY INSIDE A QUERY, in two steps with output; P | yes |
| `sql_exp_04` | comma; `ORDER BY` in the brackets | S0 | L: WINDOW FUNCTIONS; P: which row gets 1 | yes |
| `sql_exp_05` | comma; ranking groups; that the alias is unknown in the brackets | S0 | L: RANKING GROUPS, the table of ties; P | yes |
| `sql_exp_06` | comma; `ORDER BY` in the brackets; (2) which of the three rankings | S0 | L: PARTITION BY with its output and word order; (2) P | yes |
| `sql_exp_07` | comma | S0 | L: COALESCE; P: "the text 'N/A'" | yes |
| `sql_exp_08` | that the first `SELECT` names the column stood only in a hint | S1 | L: UNION | yes |
| `sql_exp_09` | comma; `>=`; `SUM(CASE ...)`, explained only in Master | S0 | L: COUNTING WITH CASE | yes |
| `sql_exp_10` | `EXISTS`; a subquery that looks at the outer row; `AND`; `>=`; foreign key; `table.column`; table alias | S0 | L: EXISTS; JOINING THREE TABLES (Intermediate) has the alias; P: 1 or 0; H3: no alias | yes |
| `sql_mas_01` | comma; `>`; foreign key; `table.column`; that a CTE can be joined | S0 | L: WITH: A STEP WITH A NAME, taken apart; A STEP IN A JOIN; the Intermediate sections | yes |
| `sql_mas_02` | two CTEs; `FROM a, b`; a CTE and a column with one name | S0 | L: TWO STEPS, SIDE BY SIDE; P: says that both are avg_rev | yes |
| `sql_mas_03` | table alias; `AND`; `<` | S0 | L: ONE TABLE TWICE; P: which id is a_id | yes |
| `sql_mas_04` | comma | S0 | L: RUNNING TOTALS with its output; P: words, not code | yes |
| `sql_mas_05` | comma | S0 | L: NTILE with its output; P: words, not code | yes |
| `sql_mas_06` | comma; foreign key; `table.column` | S0 | L: A SUBQUERY FOR EACH ROW | yes |
| `sql_mas_07` | `<`; `+`; the brackets that name the column | S0 | L: WITH RECURSIVE with a table of rounds; CALCULATING WITH COLUMNS | yes |
| `sql_mas_08` | comma | S0 | L: ROWS INTO COLUMNS; P: which column counts what | yes |
| `sql_mas_09` | comma; `*` and `/`; why 100.0 has a point; how to get a percentage | S0 | L: CALCULATING WITH COLUMNS, ONE NUMBER ABOUT ALL ROWS | yes |
| `sql_mas_10` | comma; foreign key; `table.column`; sorting by a sum; `DESC` | S0 | L: the Intermediate sections; P: how "spent" is counted | yes |

The severities are the first reader's.

## JavaScript

Chunk 10. All five lessons are written anew; they were short notes for people who know another language. Amateur starts with FUNCTIONS FROM ZERO, ASKING QUESTIONS, LOOPS and SHORT FUNCTIONS, on which 37 of the 50 questions rest. All prompts and hints are rewritten in plain words; hint 2 names the section to read again. Every result in the lessons is run by `tests/lesson_javascript.mjs`.

| id | assumed and untaught | sev | fix | done |
|---|---|---|---|---|
| `js_intro_01` | `binding` | S2 | P, H: plain words | yes |
| `js_intro_02` | `literal`, `binding` | S2 | P, H: plain words | yes |
| `js_intro_03` | `truthy`, `binding`, `boolean`; "ReferenceError", "truthy" in the hints | S1 | L: Introductory YES OR NO: TRUE AND FALSE. P, H: plain words | yes |
| `js_intro_04` | `stdout`; "stdout" in the prompt | S1 | P, H: plain words | yes |
| `js_intro_05` | `literal`, `binding`; "element", "literal", what an array is for | S1 | L: Introductory AN ARRAY IS A ROW OF VALUES. P, H: plain words | yes |
| `js_intro_06` | "element", counting from 0 | S1 | L: Introductory AN ARRAY IS A ROW OF VALUES. P, H: plain words | yes |
| `js_intro_07` | `binding`; "property, not function" | S1 | L: Introductory HOW MANY ELEMENTS: LENGTH. P, H: plain words | yes |
| `js_intro_08` | `literal`; what an object is for, "literal" | S1 | L: Introductory AN OBJECT HOLDS LABELLED VALUES. P, H: plain words | yes |
| `js_intro_09` | the bracket form in hint 2 | S2 | P, H: plain words | yes |
| `js_intro_10` | `literal`, `binding`; "interpolation", "literal" | S1 | L: Introductory TEXT WITH GAPS: TEMPLATE LITERALS. P, H: plain words | yes |
| `js_am_01` | `callback`, `arrow-function`; the checker refuses a loop, and the prompt did not say so; the word forEach | S0 | L: Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Amateur SHORT FUNCTIONS: THE ARROW. P, H: plain words, the rule is said | yes |
| `js_am_02` | `callback`, `arrow-function`, `comparison`; the ban on loops; "predicate"; the word forEach | S0 | L: Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Amateur SHORT FUNCTIONS: THE ARROW; Amateur ASKING QUESTIONS. P, H: plain words, the rule is said | yes |
| `js_am_03` | `accumulator`, `callback`, `arrow-function`; the ban on loops; "initial accumulator"; the word forEach | S0 | L: Amateur LOOPS; Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Amateur SHORT FUNCTIONS: THE ARROW. P, H: plain words, the rule is said | yes |
| `js_am_04` | `binding`; "bind"; the ban on point[ ] | S1 | P, H: plain words, the rule is said | yes |
| `js_am_05` | `function`, `parameter`, `return-value`, `array-from-length`, `callback-index`, `arrow-function`, `equality`, `conditional-operator`, `callback`; (2) { length: length }, the length from a box | S0 | L: Amateur FUNCTIONS FROM ZERO; Amateur AN ARRAY OF A GIVEN LENGTH; Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Amateur SHORT FUNCTIONS: THE ARROW; Amateur ASKING QUESTIONS. P, H: plain words; (2) L AN ARRAY OF A GIVEN LENGTH; H2 | yes |
| `js_am_06` | concat and push are refused, only a hint said so; the words concat and push | S1 | L: Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Amateur CHANGING IN PLACE. P, H: plain words, the rule is said | yes |
| `js_am_07` | `function`, `parameter`, `return-value`; brackets before * | S0 | L: Amateur FUNCTIONS FROM ZERO; Introductory DOING SUMS. P, H: plain words | yes |
| `js_am_08` | `binding`; "bind", "corresponding properties"; the ban on customer. and customer[ ]; (2) what customer[ ] is | S1 | P, H: plain words, the rule is said; (2) P | yes |
| `js_am_09` | `arrow-function`, `equality`, `callback`; the ban on loops; the word forEach | S0 | L: Amateur SHORT FUNCTIONS: THE ARROW; Amateur ASKING QUESTIONS; Amateur ARRAY METHODS: MAP, FILTER, REDUCE. P, H: plain words, the rule is said | yes |
| `js_am_10` | `function`, `parameter`, `return-value`, `for-loop`, `compound-assignment`, `if-statement`, `comparison`; the rule for a tie, which the checker tests; "class", "vector of scores"; (2) "indices" | S0 | L: Amateur FUNCTIONS FROM ZERO; Amateur LOOPS; Amateur ASKING QUESTIONS. P, H: plain words, the rule is said; (2) L Introductory AN ARRAY IS A ROW OF VALUES; P; H | yes |
| `js_int_01` | `function`, `parameter`, `return-value`, `math-functions`, `accumulator`, `callback`, `arrow-function`, `division`; "numerical stability", "probability distribution" | S0 | L: Amateur FUNCTIONS FROM ZERO; Intermediate MATH FUNCTIONS; Amateur LOOPS; Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Amateur SHORT FUNCTIONS: THE ARROW; Introductory DOING SUMS. P, H: plain words | yes |
| `js_int_02` | `function`, `return-value`, `compound-assignment`, `arrow-function` | S0 | L: Amateur FUNCTIONS FROM ZERO; Amateur LOOPS; Amateur SHORT FUNCTIONS: THE ARROW. P, H: plain words | yes |
| `js_int_03` | `property-assignment`, `compound-assignment` | S0 | L: Intermediate JSON; Amateur LOOPS. P, H: plain words | yes |
| `js_int_04` | `binding`, `function`; "bind", "resolved value" | S0 | L: Amateur FUNCTIONS FROM ZERO. P, H: plain words | yes |
| `js_int_05` | `function`, `vector`, `magnitude`, `for-loop`, `compound-assignment`, `math-functions`, `parameter`, `return-value`, `comparison`, `division` | S0 | L: Amateur FUNCTIONS FROM ZERO; Intermediate VECTORS; Amateur LOOPS; Intermediate MATH FUNCTIONS; Introductory DOING SUMS. P, H: plain words | yes |
| `js_int_06` | `accumulator`, `callback`, `arrow-function`; "shard", "in flight" | S0 | L: Amateur LOOPS; Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Amateur SHORT FUNCTIONS: THE ARROW. P, H: plain words | yes |
| `js_int_07` | `accumulator`, `callback`, `arrow-function`; "samples", "class label" | S0 | L: Amateur LOOPS; Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Amateur SHORT FUNCTIONS: THE ARROW. P, H: plain words | yes |
| `js_int_08` | `function`, `return-value`, `vector`, `accumulator`, `callback-index`, `parameter`, `arrow-function`, `callback` | S0 | L: Amateur FUNCTIONS FROM ZERO; Intermediate VECTORS; Amateur LOOPS; Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Amateur SHORT FUNCTIONS: THE ARROW. P, H: plain words | yes |
| `js_int_09` | `null-value`, `nan`, `if-statement`, `math-functions`, `function`, `parameter`, `return-value`, `arrow-function`, `callback`; "logits", "numerical instability"; `some` stood only in a hint | S0 | L: Amateur DEFAULT ARGUMENTS; Intermediate WHEN SOMETHING GOES WRONG; Amateur ASKING QUESTIONS; Intermediate MATH FUNCTIONS; Amateur FUNCTIONS FROM ZERO; Amateur SHORT FUNCTIONS: THE ARROW; Amateur ARRAY METHODS: MAP, FILTER, REDUCE. P, H: plain words | yes |
| `js_int_10` | `function`, `return-value`, `vector`, `for-loop`, `compound-assignment`, `math-functions`, `parameter`, `comparison`; "element-wise" | S0 | L: Amateur FUNCTIONS FROM ZERO; Intermediate VECTORS; Amateur LOOPS; Intermediate MATH FUNCTIONS; Amateur ASKING QUESTIONS. P, H: plain words | yes |
| `js_exp_01` | `parameter`, `return-value`, `equality` | S0 | L: Amateur FUNCTIONS FROM ZERO; Amateur ASKING QUESTIONS. P, H: plain words | yes |
| `js_exp_02` | `parameter`, `return-value`, `comparison` | S0 | L: Amateur FUNCTIONS FROM ZERO; Amateur ASKING QUESTIONS. P, H: plain words | yes |
| `js_exp_03` | `function`, `callback`, `arrow-function`; (2) Math.round in hint 3 | S0 | L: Amateur FUNCTIONS FROM ZERO; Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Amateur SHORT FUNCTIONS: THE ARROW. P, H: plain words; (2) H3 | yes |
| `js_exp_04` | `binding`, `function`; "Response-like object", "parsed body", "bind"; (2) "the value property" | S0 | L: Amateur FUNCTIONS FROM ZERO. P, H: plain words; (2) P; H3 | yes |
| `js_exp_05` | `parameter`, `return-value`, `division`; * and / before + | S0 | L: Amateur FUNCTIONS FROM ZERO; Introductory DOING SUMS. P, H: plain words | yes |
| `js_exp_06` | `function`, `return-value`, `vector`, `parameter`, `arrow-function`, `callback`; (2) the name hadamard in hint 3 | S0 | L: Amateur FUNCTIONS FROM ZERO; Intermediate VECTORS; Amateur SHORT FUNCTIONS: THE ARROW; Amateur ARRAY METHODS: MAP, FILTER, REDUCE. P, H: plain words; (2) H3 | yes |
| `js_exp_07` | `function`, `return-value`, `accumulator`, `callback`, `parameter`, `arrow-function`, `division` | S0 | L: Amateur FUNCTIONS FROM ZERO; Amateur LOOPS; Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Amateur SHORT FUNCTIONS: THE ARROW; Introductory DOING SUMS. P, H: plain words | yes |
| `js_exp_08` | `function`, `math-functions`, `accumulator`, `parameter`, `return-value`, `arrow-function`, `callback`, `division`; "overflow" had no explanation above the examples | S0 | L: Amateur FUNCTIONS FROM ZERO; Intermediate MATH FUNCTIONS; Amateur LOOPS; Amateur SHORT FUNCTIONS: THE ARROW; Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Introductory DOING SUMS; Experienced SOFTMAX THAT DOES NOT BREAK. P, H: plain words | yes |
| `js_exp_09` | `function`, `vector`, `nested-array`, `math-functions`, `parameter`, `return-value`, `arrow-function`, `callback`, `accumulator`; "ReLU", "linear", "activation" | S0 | L: Amateur FUNCTIONS FROM ZERO; Intermediate VECTORS; Experienced A MATRIX IS AN ARRAY OF ROWS; Intermediate MATH FUNCTIONS; Amateur SHORT FUNCTIONS: THE ARROW; Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Amateur LOOPS; Experienced ONE LAYER OF A NEURAL NETWORK. P, H: plain words | yes |
| `js_exp_10` | `function`, `parameter`, `return-value`, `math-functions` | S0 | L: Amateur FUNCTIONS FROM ZERO; Intermediate MATH FUNCTIONS. P, H: plain words | yes |
| `js_mas_01` | `parameter`, `for-loop`, `comparison`, `compound-assignment`, `function`; "inclusive", "exclusive" | S0 | L: Amateur FUNCTIONS FROM ZERO; Amateur LOOPS; Amateur ASKING QUESTIONS. P, H: plain words | yes |
| `js_mas_02` | `function`, `return-value`, `in-operator`, `conditional-operator`, `undefined`; (2) how an empty object is written; String(p) in hint 3 | S0 | L: Amateur FUNCTIONS FROM ZERO; Master PROXY; Amateur ASKING QUESTIONS; Introductory AN OBJECT HOLDS LABELLED VALUES. P, H: plain words; (2) L PROXY; H | yes |
| `js_mas_03` | `function`, `vector`, `magnitude`, `accumulator`, `math-functions`, `parameter`, `return-value`, `arrow-function`, `division` | S0 | L: Amateur FUNCTIONS FROM ZERO; Intermediate VECTORS; Amateur LOOPS; Intermediate MATH FUNCTIONS; Amateur SHORT FUNCTIONS: THE ARROW; Introductory DOING SUMS. P, H: plain words | yes |
| `js_mas_04` | `function`, `map-object`, `if-statement`, `return-value`, `parameter`, `arrow-function` | S0 | L: Amateur FUNCTIONS FROM ZERO; Master FUNCTIONS AS VALUES; Amateur ASKING QUESTIONS; Amateur SHORT FUNCTIONS: THE ARROW. P, H: plain words | yes |
| `js_mas_05` | `function`, `nested-array`, `callback`, `parameter`, `return-value`, `arrow-function`; "embedding", "token" | S0 | L: Amateur FUNCTIONS FROM ZERO; Experienced A MATRIX IS AN ARRAY OF ROWS; Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Amateur SHORT FUNCTIONS: THE ARROW; Master HOW A MODEL SEARCHES. P, H: plain words | yes |
| `js_mas_06` | `function`, `variance`, `exponent-operator`, `math-functions`, `parameter`, `return-value`, `arrow-function`, `callback`, `division`; divide by n or by n - 1 | S0 | L: Amateur FUNCTIONS FROM ZERO; Master MEAN, SPREAD AND LAYER NORMALISATION; Intermediate MATH FUNCTIONS; Amateur SHORT FUNCTIONS: THE ARROW; Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Introductory DOING SUMS. P, H: plain words, the rule is said | yes |
| `js_mas_07` | `function`, `parameter`, `callback`, `return-value`, `undefined`, `arrow-function`; the prompt wrote out the answer | S0 | L: Amateur FUNCTIONS FROM ZERO; Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Introductory AN OBJECT HOLDS LABELLED VALUES; Amateur SHORT FUNCTIONS: THE ARROW. P, H: plain words | yes |
| `js_mas_08` | `function`, `compare-function`, `array-slice`, `parameter`, `return-value`, `arrow-function`, `callback`; "Ties may be broken": the checker insists on the lower index | S0 | L: Amateur FUNCTIONS FROM ZERO; Master SORTING BY YOUR OWN RULE; Amateur SHORT FUNCTIONS: THE ARROW; Amateur ARRAY METHODS: MAP, FILTER, REDUCE; Master HOW A MODEL SEARCHES. P, H: plain words, the rule is said | yes |
| `js_mas_09` | `function`, `nested-array`, `vector`, `accumulator`, `parameter`, `return-value`, `arrow-function`, `callback` | S0 | L: Amateur FUNCTIONS FROM ZERO; Experienced A MATRIX IS AN ARRAY OF ROWS; Intermediate VECTORS; Amateur LOOPS; Amateur SHORT FUNCTIONS: THE ARROW; Amateur ARRAY METHODS: MAP, FILTER, REDUCE. P, H: plain words | yes |
| `js_mas_10` | `function`, `nested-array`, `for-loop`, `compound-assignment`, `compare-function`, `array-slice`, `math-functions`, `parameter`, `return-value`; the rule for a tie, which two of the three checks need; "dimensionality" | S0 | L: Amateur FUNCTIONS FROM ZERO; Experienced A MATRIX IS AN ARRAY OF ROWS; Amateur LOOPS; Master SORTING BY YOUR OWN RULE; Intermediate MATH FUNCTIONS. P, H: plain words, the rule is said | yes |

## Rust

Before the audit: 36 questions S0, 11 S1, 3 S2, 0 ok. Nothing is open. `rs_intro_04` was S2 here. It is S1, because the prompt did not say that the form with {} is refused.

- All five lessons are rewritten. The code in them and in the third hints is compiled and run by `tests/rust_lessons.py`, which also proves what a lesson says the compiler refuses.
- An idea stands as its id in `src/content/concepts.json`; the fix names the section that explains it now. Every hint 2 names its section.
- Prompts say what the checker insists on: a type that must be written, `_` for a value that stays unnamed, the shape of `next`. Keys and `qa` cases are as they were (L-33).
- Taken out of the lessons, because no question needs it: `let`-`else`, a trait with `async fn`, `RefCell` and the order of drops, `use<..>`, the never type, foreign `extern` blocks. Most of it is in the cheat sheet. A let chain and `impl Iterator` stay as examples that say so.

| id | assumed and untaught | sev | fix | done |
|---|---|---|---|---|
| `rs_intro_01` | `bool`, hint 1 compares with Python | S1 | L Introductory: BINDING VALUES; H | yes |
| `rs_intro_02` | the word literal in hint 2 | S2 | H | yes |
| `rs_intro_03` | what f64 stands for, that the type must be written, although 0.0 is an f64 already | S1 | P, H | yes |
| `rs_intro_04` | what a macro is; the word literals; (2) that the form with {} is refused | S1 | P, H; (2) P | yes |
| `rs_intro_05` | `type-argument`, "growable array", "immutable"; (2) whether the type has to be written | S1 | L Introductory: A ROW OF VALUES: VEC; P, H; (2) P | yes |
| `rs_intro_06` | `str-slice`, hint 1 names the owned type, that the type must be written | S0 | L Introductory: THE TYPE OF A TEXT; P, H | yes |
| `rs_intro_07` | `task-given`, `if-else`, `comparison`, hint 1 compares with C | S0 | L Introductory: BINDING VALUES, CHOOSING WITH IF AND ELSE, ASKING QUESTIONS; P, H; chunk 11: P and CHOOSING WITH IF AND ELSE say "without round brackets", because `(cost > 1000)` is refused | yes |
| `rs_intro_08` | `function`, `parameter`, `return-type` | S0 | L Introductory: FUNCTIONS FROM ZERO; P, H | yes |
| `rs_intro_09` | `match-arm`, `wildcard`, `exhaustive-match` | S0 | L Introductory: CHOOSING WITH MATCH; P, H | yes |
| `rs_intro_10` | "2-tuple" | S2 | P, H | yes |
| `rs_ama_01` | `type-argument`, `associated-function`, `dot-operator` | S0 | L Introductory: A ROW OF VALUES: VEC; Amateur: GROWING A VEC; P, H | yes |
| `rs_ama_02` | `associated-function`, `str-slice`, "heap-allocated", "owned", that mut is refused | S1 | L Introductory: BINDING VALUES; Amateur: GROWING A VEC; Introductory: THE TYPE OF A TEXT; P, H | yes |
| `rs_ama_03` | `task-given`, `type-argument`, `dot-operator`; (2) is_empty in hint 3 | S0 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; Amateur: GROWING A VEC, HOW MANY VALUES: LEN; P, H; (2) H | yes |
| `rs_ama_04` | nothing; hint 2 said prelude and variants | S2 | H | yes |
| `rs_ama_05` | `task-given`, `type-argument`; (2) "model" | S1 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; P, H; (2) L GROWING A VEC, the lines before it | yes |
| `rs_ama_06` | `type-argument`, `match-arm`, `wildcard`, `str-slice`, hint 1 points to another question, that the value must stay unnamed | S0 | L Introductory: A ROW OF VALUES: VEC, CHOOSING WITH MATCH, THE TYPE OF A TEXT; P, H | yes |
| `rs_ama_07` | `type-argument`, `function`, `return-type` | S0 | L Introductory: A ROW OF VALUES: VEC, FUNCTIONS FROM ZERO; P, H | yes |
| `rs_ama_08` | `task-given`, `type-argument`, `dot-operator`, "panics", that only unwrap_or counts; (2) "model" | S0 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; Amateur: GROWING A VEC; P, H; (2) L as `rs_ama_05` | yes |
| `rs_ama_09` | `task-given`, `dot-operator`, `reference`, "logits", "panic"; (2) "model" | S0 | L Introductory: BINDING VALUES; Amateur: GROWING A VEC, A FIRST LOOK AT &; P, H; (2) L as `rs_ama_05` | yes |
| `rs_ama_10` | `task-given`, `match-arm`, `wildcard`, `str-slice`, that the value must stay unnamed; (2) "model" | S0 | L Introductory: BINDING VALUES, CHOOSING WITH MATCH, THE TYPE OF A TEXT; P, H; (2) L as `rs_ama_05` | yes |
| `rs_int_01` | `function`, `parameter`, `return-type`, `dot-operator`, `usize`, `type-argument`; (2) that only len counts, not count | S0 | L Introductory: FUNCTIONS FROM ZERO, A ROW OF VALUES: VEC; Amateur: GROWING A VEC, HOW MANY VALUES: LEN; P, H; (2) P | yes |
| `rs_int_02` | `function`, `parameter`, `dot-operator`, `unit-type`, `type-argument` | S0 | L Introductory: FUNCTIONS FROM ZERO, A ROW OF VALUES: VEC; Amateur: GROWING A VEC; P, H | yes |
| `rs_int_03` | `output-annotation`, `dot-operator`, `type-argument`, "turbofish" | S0 | L Intermediate: ITERATORS; Amateur: GROWING A VEC; Introductory: A ROW OF VALUES: VEC; P, H | yes |
| `rs_int_04` | `task-given`, `output-annotation`, `iter-map`, `dot-operator`, `type-argument`, that the new row needs its type | S0 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; Intermediate: ITERATORS, MAP: CHANGE EVERY VALUE; Amateur: GROWING A VEC; P, H | yes |
| `rs_int_05` | `task-given`, `comparison`, `iter-filter`, `dot-operator`, `type-argument`, "destructure", "deref"; (2) "model" | S0 | L Introductory: BINDING VALUES, ASKING QUESTIONS, A ROW OF VALUES: VEC; Intermediate: FILTER: KEEP SOME VALUES; Amateur: GROWING A VEC; P, H; (2) L as `rs_ama_05` | yes |
| `rs_int_06` | `task-given`, `output-annotation`, `iter-map`, `dot-operator`, `type-argument` | S0 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; Intermediate: ITERATORS, MAP: CHANGE EVERY VALUE; Amateur: GROWING A VEC; P, H | yes |
| `rs_int_07` | `task-given`, `iter-fold`, `dot-operator`, `type-argument`, that the type must be written | S0 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; Intermediate: FOLD: CARRY A VALUE ALONG; Amateur: GROWING A VEC; P, H | yes |
| `rs_int_08` | `debug-format`, how a closure is called; (2) a closure that prints; whether the type has to be written | S1 | L Intermediate: CLOSURES, SHOWING A WHOLE ROW; P, H; (2) L CLOSURES; P | yes |
| `rs_int_09` | `task-given`, `comparison`, `iter-filter`, `dot-operator`, `type-argument` | S0 | L Introductory: BINDING VALUES, ASKING QUESTIONS, A ROW OF VALUES: VEC; Intermediate: FILTER: KEEP SOME VALUES; Amateur: GROWING A VEC; P, H | yes |
| `rs_int_10` | `task-given`, `output-annotation`, `iter-map`, `dot-operator`, `type-argument`; (2) "model"; that move is refused | S0 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; Intermediate: ITERATORS, MAP: CHANGE EVERY VALUE; Amateur: GROWING A VEC; P, H; (2) L as `rs_ama_05`; P | yes |
| `rs_exp_01` | `function`, `return-type`, `required-method`, `self-parameter` | S0 | L Introductory: FUNCTIONS FROM ZERO; Experienced: TRAITS, METHODS: THE IMPL BLOCK; P, H | yes |
| `rs_exp_02` | `return-type`, `associated-function`, `self-parameter`, `function`, that Greeter and Person exist already, the word "implement" | S0 | L Introductory: FUNCTIONS FROM ZERO; Amateur: GROWING A VEC; Experienced: METHODS: THE IMPL BLOCK, TRAITS; P, H | yes |
| `rs_exp_03` | `function`, `parameter`, `return-type` | S0 | L Introductory: FUNCTIONS FROM ZERO; P, H | yes |
| `rs_exp_04` | `struct`, `str-slice`; (2) where the lifetime goes in &str | S0 | L Experienced: STRUCTS; Introductory: THE TYPE OF A TEXT; P, H; (2) L LIFETIMES | yes |
| `rs_exp_05` | `function`, `parameter`, `return-type`, `copy-trait` | S0 | L Introductory: FUNCTIONS FROM ZERO; Experienced: GENERICS AND BOUNDS; P, H | yes |
| `rs_exp_06` | `parameter`, `return-type`, `required-method`, `self-parameter`, `function`, `str-slice` | S0 | L Introductory: FUNCTIONS FROM ZERO, THE TYPE OF A TEXT; Experienced: TRAITS, METHODS: THE IMPL BLOCK; P, H | yes |
| `rs_exp_07` | `comparison`, `function`, `parameter`, `return-type`, `copy-trait`, `partial-ord`, one long sentence | S0 | L Introductory: ASKING QUESTIONS, FUNCTIONS FROM ZERO; Experienced: GENERICS AND BOUNDS; P, H | yes |
| `rs_exp_08` | `task-given`, `parameter`, `self-parameter`, `struct`, `impl-block`, `compound-assignment`, `function`, `dot-operator` | S0 | L Introductory: BINDING VALUES, FUNCTIONS FROM ZERO; Experienced: METHODS: THE IMPL BLOCK, STRUCTS; Amateur: GROWING A VEC; P, H | yes |
| `rs_exp_09` | `task-given`, `comparison`, `self-parameter`, `struct`, `compound-assignment`, `iterator-trait`, `function`, `return-type`, `dot-operator`, `type-argument`, "epoch"; usize, that next has to be one if with an else, and that += is needed, the word "implement"; (2) "training" | S0 | L Introductory: BINDING VALUES, ASKING QUESTIONS, FUNCTIONS FROM ZERO, A ROW OF VALUES: VEC; Experienced: METHODS: THE IMPL BLOCK, STRUCTS, AN ITERATOR OF YOUR OWN, TRAITS; Amateur: GROWING A VEC; P, H; (2) L as `rs_ama_05` | yes |
| `rs_exp_10` | `function`, `parameter`, `return-type`, `parse`, `str-slice`, `dot-operator`, `type-argument`, the path std::num::ParseFloatError, that no type may stand in the call of parse; (2) whether the type may stand after a name | S0 | L Introductory: FUNCTIONS FROM ZERO, THE TYPE OF A TEXT, A ROW OF VALUES: VEC; Experienced: RETURNING RESULTS; Amateur: GROWING A VEC; P, H; (2) P | yes |
| `rs_mas_01` | `type-argument`, `function`, `return-type`; (2) "model" | S0 | L Introductory: A ROW OF VALUES: VEC, FUNCTIONS FROM ZERO; P, H; (2) L as `rs_ama_05` | yes |
| `rs_mas_02` | `function`, "async context" | S0 | L Introductory: FUNCTIONS FROM ZERO; P, H | yes |
| `rs_mas_03` | `task-given`, `associated-function`, `heap`, `trait-object`, `unit-struct`, `type-argument`, the word "implement" | S1 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; Amateur: GROWING A VEC; Master: HEAP AND BOX, ANY TYPE WITH THIS TRAIT: DYN; Experienced: STRUCTS, TRAITS; P, H | yes |
| `rs_mas_04` | `type-argument`, `associated-function`, where the short name Rc comes from; (2) "model" | S1 | L Introductory: A ROW OF VALUES: VEC; Amateur: GROWING A VEC; P, H; (2) L as `rs_ama_05` | yes |
| `rs_mas_05` | `type-argument`, `associated-function`, `thread`, where the short name Arc comes from; (2) "model"; "counting pointers" in hint 1 | S1 | L Introductory: A ROW OF VALUES: VEC; Amateur: GROWING A VEC; Master: SEVERAL OWNERS: RC AND ARC; P, H; (2) L as `rs_ama_05`; H1 | yes |
| `rs_mas_06` | `raw-pointer`, `dereference` | S0 | L Master: RAW POINTERS AND UNSAFE; Intermediate: THE & INSIDE A CLOSURE; P, H | yes |
| `rs_mas_07` | `comparison`, `function`, `parameter`, `return-type`, `visibility`, FFI, "C ABI"; (2) "export" | S0 | L Introductory: ASKING QUESTIONS, FUNCTIONS FROM ZERO; Master: TALKING TO OTHER LANGUAGES: FFI; P, H; (2) P | yes |
| `rs_mas_08` | `type-argument`, `associated-function`, `trait-object`, `fn-trait` | S1 | L Introductory: A ROW OF VALUES: VEC; Amateur: GROWING A VEC; Master: ANY TYPE WITH THIS TRAIT: DYN, CLOSURES IN A BOX; P, H | yes |
| `rs_mas_09` | `enumerate`, `index`, `max-by`, `option-map`, `tuple-pattern`, `dot-operator`, `type-argument`, .unwrap() and NaN, f64::total_cmp(a, b) in the prompt, a form that the checker refuses; (2) "model"; min_by_key in hint 3 | S0 | L Master: PAIRS: ZIP AND ENUMERATE, THE LARGEST VALUE: MAX_BY; Introductory: A ROW OF VALUES: VEC; Amateur: GROWING A VEC; Experienced: RETURNING RESULTS; P, H; (2) L as `rs_ama_05`; H3 | yes |
| `rs_mas_10` | `output-annotation`, `tuple-pattern`, `iter-zip`, `iter-map`, `dot-operator`, `type-argument` | S0 | L Intermediate: ITERATORS, MAP: CHANGE EVERY VALUE; Master: PAIRS: ZIP AND ENUMERATE; Amateur: GROWING A VEC; Introductory: A ROW OF VALUES: VEC; P, H | yes |

## C++

Before the audit: 33 questions S0, 13 S1, 4 S2, 0 ok. The worst gap decides. Nothing is open.

- All five lessons are rewritten, one idea under each header. `tests/cpp_lessons.py` compiles and runs their code with g++, compares each comment with what the program does, proves what a lesson says the compiler refuses, and compiles the 50 third hints.
- An idea stands as its id in `src/content/concepts.json`; the fix names the section that explains it now. Every hint 2 names its section.
- The four sections of LEARNING.md 5.6 are there, and those of 5.7 too: pointers, `*p` and `p[i]` in Amateur (L-51), built-in arrays, `&x`, `auto`, row-major, the heap, threads, bytes, rounding up.
- 232 answers that a reader of the lessons might write were graded. Where the checker refuses one that sounds right, the prompt now rules it out. Keys and `qa` cases are as they were (L-33).
- `cpp_intro_01` to `_04` have coach texts for the usual slips (LQ1); `tests/core_coach.mjs` holds 79 of them.
- Taken out of the lessons, because no question needs it: curly brackets for a single box and narrowing (now an example), the word stride.

| id | assumed and untaught | sev | fix | done |
|---|---|---|---|---|
| `cpp_intro_01` | "fixed at compile time" in hint 2; (1) hint 2 named a page that does not hold the pattern | S2 | B; H; coach texts (LQ1); (1) H2 | yes |
| `cpp_intro_02` | `literal`; "qualifier" and "read-only" in the hints; const had no line of code of its own | S1 | L Introductory: NUMBERS WITH A POINT, VALUES THAT NEVER CHANGE; P; H; coach texts (LQ1) | yes |
| `cpp_intro_03` | "insertion operator", "output stream" in the hints; that two statements are refused | S2 | L Introductory: PRINTING SEVERAL THINGS; P; H; coach texts (LQ1) | yes |
| `cpp_intro_04` | `quote-kinds`; the space inside the text was hidden; "pointer arithmetic" in hint 2 | S1 | L Introductory: TWO KINDS OF QUOTES, PRINTING SEVERAL THINGS; P; H; coach texts (LQ1) | yes |
| `cpp_intro_05` | `function`, `parameter`, `return-value`; the word define; XOR and undefined behaviour in hint 2; that a box for the result is refused | S0 | L Introductory: FUNCTIONS FROM ZERO; P; H | yes |
| `cpp_intro_06` | `function`, `parameter`, `quote-kinds`; "prints Total: , the value" cannot be told apart from its commas; "define", "returns nothing" | S0 | L Introductory: FUNCTIONS FROM ZERO, TWO KINDS OF QUOTES, FUNCTIONS THAT GIVE NOTHING BACK; P; H | yes |
| `cpp_intro_07` | `comparison`, `comparison-result`; "relational operators" in hint 2; that an if is refused | S0 | L Introductory: ASKING QUESTIONS; P; H | yes |
| `cpp_intro_08` | `for-loop`, `loop-counter`, `comparison`, `increment`, `compound-assignment`, `running-total`, `off-by-one`; two tasks and three facts in one sentence; "scopes" in hint 2; that i <= n - 1 is refused | S0 | L Introductory: LOOPS FROM ZERO, ASKING QUESTIONS; P; H | yes |
| `cpp_intro_09` | a sentence of 26 words; how static_cast is written; "numerator" | S1 | L Introductory: DIVIDING; P; H | yes |
| `cpp_intro_10` | `function`, `parameter`, `return-value`, `conditional-operator`, `comparison`; std::max is named and not explained; that an if is refused | S0 | L Introductory: FUNCTIONS FROM ZERO, CHOOSING IN ONE LINE, ASKING QUESTIONS; P; H | yes |
| `cpp_ama_01` | "initializer list"; the form with = was never shown | S2 | L Amateur: A ROW OF VALUES: STD::VECTOR; P; H | yes |
| `cpp_ama_02` | `reference`, `dot-operator`, `push-back` | S0 | L Amateur: A SECOND NAME FOR A BOX, THE DOT; P; H | yes |
| `cpp_ama_03` | that += on a second line is refused | S1 | L Amateur: TEXT: STD::STRING; P; H | yes |
| `cpp_ama_04` | `auto`, `reference`, `quote-kinds`; how `std::vector<std::string>` is read | S0 | L Introductory: TWO KINDS OF QUOTES; Amateur: LOOPS OVER A ROW, A SECOND NAME FOR A BOX; P; H | yes |
| `cpp_ama_05` | `auto`, `reference`, `compound-assignment`, `literal-suffix`; that /= 2 is refused; (1) "biases" in hint 3 | S0 | L Introductory: LOOPS FROM ZERO, NUMBERS WITH A POINT; Amateur: LOOPS OVER A ROW, A SECOND NAME FOR A BOX; P; H; (1) H3 | yes |
| `cpp_ama_06` | `function`, `parameter`, `increment` | S0 | L Introductory: FUNCTIONS FROM ZERO, LOOPS FROM ZERO; Amateur: A SECOND NAME FOR A BOX; H | yes |
| `cpp_ama_07` | `container-size`, `dot-operator`, `auto`; that int is refused | S0 | L Amateur: THE DOT, LOOPS OVER A ROW; P; H | yes |
| `cpp_ama_08` | `iterator`, `half-open-range`, `dot-operator`, `literal-suffix`; the whole call of std::accumulate; "the epoch's summed loss"; (1) that the sum has to stand on the same line | S0 | L Introductory: NUMBERS WITH A POINT; Amateur: ADDING UP A ROW, THE DOT; P; H; (1) P | yes |
| `cpp_ama_09` | `literal-suffix`; "one-hot encoding", three facts in one sentence; that 1 and at() are refused | S1 | L Introductory: NUMBERS WITH A POINT; Amateur: A ROW OF VALUES: STD::VECTOR; P; H | yes |
| `cpp_ama_10` | `dot-operator`, `char`, `quote-kinds`, `auto`; "CSV row", "member function"; that other functions than find are refused | S0 | L Introductory: TWO KINDS OF QUOTES; Amateur: THE DOT, LOOPS OVER A ROW, TEXT: STD::STRING; P; H | yes |
| `cpp_int_01` | `data-member`, `literal-suffix`, `struct`; what a struct is; the order of the members; that 0 and {} are refused for 0.0f | S1 | L Introductory: NUMBERS WITH A POINT; Intermediate: STRUCT: YOUR OWN TYPE; P; H | yes |
| `cpp_int_02` | `access-control`, `parameter`, `data-member`; the form with the colon; "empty body"; that a default for count_ is refused | S0 | L Introductory: FUNCTIONS FROM ZERO; Intermediate: CLASS, STRUCT: YOUR OWN TYPE, CONSTRUCTORS; P; H | yes |
| `cpp_int_03` | `data-member`, `member-function`, `return-value`, `container-size`, `dot-operator`, `struct`; where const stands | S0 | L Introductory: FUNCTIONS FROM ZERO; Amateur: THE DOT; Intermediate: STRUCT: YOUR OWN TYPE, FUNCTIONS INSIDE A STRUCT; P; H | yes |
| `cpp_int_04` | `data-member`, `dot-operator`, `braced-return`, `function`, `parameter`, `return-value`, `struct`; how an operator is written; "component-wise" | S0 | L Introductory: FUNCTIONS FROM ZERO; Amateur: THE DOT; Intermediate: STRUCT: YOUR OWN TYPE, OPERATORS FOR YOUR OWN TYPES; P; H | yes |
| `cpp_int_05` | `data-member`, `member-function`, `parameter`, `row-major`, `return-reference`, `precedence`, `struct`, `return-value`; that at() is refused; (1) that a box for the index is refused | S0 | L Introductory: FUNCTIONS FROM ZERO, DIVIDING; Intermediate: STRUCT: YOUR OWN TYPE, FUNCTIONS INSIDE A STRUCT, A TABLE IN ONE ROW; P; H; (1) P | yes |
| `cpp_int_06` | `struct`; what a destructor looks like; that it stands alone in the struct | S1 | L Intermediate: STRUCT: YOUR OWN TYPE, DESTRUCTORS; P; H | yes |
| `cpp_int_07` | `data-member`, `dot-operator`, `reference`, `quote-kinds`, `function`, `parameter`, `return-value`, `struct`; how operator<< is written; that two statements are refused | S0 | L Introductory: TWO KINDS OF QUOTES, FUNCTIONS FROM ZERO; Amateur: THE DOT, A SECOND NAME FOR A BOX; Intermediate: STRUCT: YOUR OWN TYPE, PRINTING YOUR OWN TYPES; P; H | yes |
| `cpp_int_08` | `data-member`, `compound-assignment`, `auto`, `reference`, `this-pointer`, `function`, `parameter`, `return-value`; which type stands in front | S0 | L Introductory: LOOPS FROM ZERO, FUNCTIONS FROM ZERO; Amateur: LOOPS OVER A ROW, A SECOND NAME FOR A BOX; Intermediate: STRUCT: YOUR OWN TYPE, THE OBJECT ITSELF; P; H | yes |
| `cpp_int_09` | `auto`, `parameter`, `return-value`, `deduced-return-type`, `std-max`, `literal-suffix`; how a lambda is written; that [&] is refused | S0 | L Introductory: FUNCTIONS FROM ZERO, NUMBERS WITH A POINT; Amateur: LOOPS OVER A ROW; Intermediate: LAMBDAS; P; H | yes |
| `cpp_int_10` | `data-member`, `member-function`, `parameter`, `return-value`, `precedence`, `struct`; that a default and another order of the members are refused | S0 | L Introductory: FUNCTIONS FROM ZERO, DIVIDING; Intermediate: STRUCT: YOUR OWN TYPE, FUNCTIONS INSIDE A STRUCT; P; H | yes |
| `cpp_exp_01` | `function`, `parameter`, `return-value` | S0 | L Introductory: FUNCTIONS FROM ZERO; Experienced: TEMPLATES; P; H | yes |
| `cpp_exp_02` | `heap`, `function-call`, `auto`, `struct`; the call of make_unique; "default-constructed" | S1 | L Introductory: FUNCTIONS FROM ZERO; Amateur: LOOPS OVER A ROW; Intermediate: STRUCT: YOUR OWN TYPE; Experienced: SMART POINTERS; P; H | yes |
| `cpp_exp_03` | "rvalue" in hint 2; what a buffer is; that a second line is refused | S2 | L Experienced: MOVE SEMANTICS; P; H | yes |
| `cpp_exp_04` | `data-member`, `dot-operator`, `struct`; "lvalue" in hint 2; "throw"; the order of the pieces | S0 | L Amateur: THE DOT; Intermediate: STRUCT: YOUR OWN TYPE; Experienced: MOVE CONSTRUCTORS; P; H | yes |
| `cpp_exp_05` | `argument`, `auto`; (1) what std::make_shared does stood only in code | S1 | L Introductory: FUNCTIONS FROM ZERO; Amateur: LOOPS OVER A ROW; Experienced: SMART POINTERS; P; H; (1) L SMART POINTERS | yes |
| `cpp_exp_06` | `reference`, `thread`, `mutex`, `block-scope`, `increment`; the line with lock_guard; that `std::lock_guard lock(m)` and { } around the lines are refused | S1 | L Introductory: LOOPS FROM ZERO; Amateur: A SECOND NAME FOR A BOX; Experienced: RAII LOCKS; P; H | yes |
| `cpp_exp_07` | `data-member`, `iterator`, `value-initialisation`, `return-value`, `class-template`, `struct`, `dot-operator`; that T(0) is refused; (1) that a box for the sum is refused | S0 | L Introductory: FUNCTIONS FROM ZERO; Amateur: ADDING UP A ROW, THE DOT; Intermediate: STRUCT: YOUR OWN TYPE; Experienced: A STRUCT WITH AN OPEN TYPE; P; H; (1) P | yes |
| `cpp_exp_08` | `reference`, `dot-operator`, `push-back` | S0 | L Amateur: A SECOND NAME FOR A BOX, THE DOT; Experienced: MOVE SEMANTICS; P; H | yes |
| `cpp_exp_09` | `std-array`, `function`, `iterator`, `inner-product`, `literal-suffix`, `parameter`, `return-value`, `dot-operator` | S0 | L Introductory: FUNCTIONS FROM ZERO, NUMBERS WITH A POINT; Amateur: ADDING UP A ROW, THE DOT; Experienced: AN OPEN NUMBER, MULTIPLY IN PAIRS; P; H | yes |
| `cpp_exp_10` | `reference`, `iterator`, `half-open-range`, `return-value`, `dot-operator`; transform over two rows; "SGD step"; that cbegin() is refused; (1) that a box for the lambda is refused | S0 | L Introductory: FUNCTIONS FROM ZERO; Amateur: A SECOND NAME FOR A BOX, ADDING UP A ROW, THE DOT; Experienced: ALGORITHMS WITH CAPTURES; P; H; (1) P | yes |
| `cpp_mas_01` | `function`, `parameter`, `return-value`, `ceiling-division`, `parentheses`; "cover" | S0 | L Introductory: FUNCTIONS FROM ZERO, DIVIDING; Master: ROUNDING UP, WORK FOR THE COMPILER; P; H | yes |
| `cpp_mas_02` | `sizeof`, `byte`, `equality`; the form static_assert(question, message); whether the full stop belongs to the message | S0 | L Introductory: ASKING QUESTIONS; Master: CHECKS AT COMPILE TIME; P; H | yes |
| `cpp_mas_03` | `type-trait`, `function`, `parameter`, `return-value`; "SFINAE", "activations"; what `= 0` is for | S0 | L Introductory: FUNCTIONS FROM ZERO; Master: CHOOSING CODE BY TYPE, A TEMPLATE FOR SOME TYPES ONLY; P; H | yes |
| `cpp_mas_04` | `function`, `type-trait`, `return-value`, `literal-suffix`, `scientific-notation`; "layer norm" | S0 | L Introductory: FUNCTIONS FROM ZERO, NUMBERS WITH A POINT; Master: CHOOSING CODE BY TYPE; P; H | yes |
| `cpp_mas_05` | `data-member`, `alignment`, `byte`, `built-in-array`, `struct`; where alignas stands; "activations"; that first values are refused | S1 | L Amateur: BUILT-IN ARRAYS; Intermediate: STRUCT: YOUR OWN TYPE; Master: WHERE DATA STARTS, CHECKS AT COMPILE TIME; P; H | yes |
| `cpp_mas_06` | `row-major`, `parentheses`; "contiguously", "scale"; (1) that a cast is refused; the lesson said that a std::size_t box is enough for a big index | S1 | L Introductory: DIVIDING; Intermediate: A TABLE IN ONE ROW; Master: A TABLE WITH MORE THAN TWO SIDES; P; H; (1) L A TABLE WITH MORE THAN TWO SIDES; P | yes |
| `cpp_mas_07` | `reallocation`, `dot-operator`, `push-back`; "capacity" | S1 | L Amateur: THE DOT; Master: ROOM FOR MORE; P; H | yes |
| `cpp_mas_08` | `pointer`, `intrinsic`, `function-call`; the order of _mm256_storeu_ps(to, value); (1) "AVX" | S0 | L Introductory: FUNCTIONS FROM ZERO; Amateur: POINTERS; Master: EIGHT NUMBERS AT ONCE; P; H; (1) L EIGHT NUMBERS AT ONCE | yes |
| `cpp_mas_09` | `pointer`, `pointer-indexing`, `row-major`, `for-loop`, `loop-counter`, `comparison`, `compound-assignment`, `increment`; "matmul"; loops inside loops | S0 | L Introductory: LOOPS FROM ZERO, ASKING QUESTIONS; Amateur: POINTERS; Intermediate: A TABLE IN ONE ROW; Master: THE ORDER OF LOOPS; P; H | yes |
| `cpp_mas_10` | `function`, `parameter`, `std-count`, `iterator`, `half-open-range`, `char`, `quote-kinds`, `return-value`, `dot-operator`; "tokens"; that a box for the result is refused | S0 | L Introductory: FUNCTIONS FROM ZERO, TWO KINDS OF QUOTES; Amateur: ADDING UP A ROW, THE DOT; Master: LOOKING AT TEXT; P; H | yes |

## CUDA

Before: 25 questions S0, 10 S1, 11 S2, 4 ok. Nothing is open. The severities are the first reader's (chunk 9), with the C++ ideas counted.

- All five lessons are rewritten: one idea under each header, in the order of the questions. The Introductory one has 8.5 words a sentence, none over 16. No code or table in any of the five is wider than 41 columns.
- `C++` in a row: the idea is explained by a C++ lesson up to Intermediate, written in the same chunk. `tests/concept_check.py` (K1) holds the two tracks together.
- An idea stands as its id in `src/content/concepts.json`; the fix names the section that explains it now. Every hint 2 names its section.
- Prompts say what the checker insists on: a size written with sizeof inside the call, a loop or a sum without a help variable, the order of two lines. Keys and `qa` cases are as they were (L-33).
- Words that were only decoration are gone from the prompts: batch, gradient, activations, partial loss, forward pass.
- Work for each byte (the roofline), Nsight and cuBLAS stand behind the `---` now, because no question needs them. nvcc only warns when a kernel writes to constant memory, and it turns a float into a `__half` without a call too, so no lesson says that either is refused.
- `tests/cuda_lessons.py` compiles all code of the lessons and hints with nvcc, checks the arithmetic in the text and what the lessons say is refused. No machine here has a GPU, so no lesson says what a kernel prints.
- `cuda_bx_05` of the exam needs to know what a function is: C++ Introductory, FUNCTIONS FROM ZERO.

| id | assumed and untaught | sev | fix | done |
|---|---|---|---|---|
| `cuda_intro_01` | `cpp:parameter`; `pointer` was taught by the beginner tier only; "qualifier" in hint 1 | S0 | C++; L Introductory: WRITING A KERNEL; P, H | yes |
| `cuda_intro_02` | nothing; what an element and an index are was said in passing | ok | L Introductory: FINDING YOUR PLACE; P, H | yes |
| `cuda_intro_03` | nothing; the prompt did not say that the names are given | ok | L Introductory: THE LAUNCH; P, H | yes |
| `cuda_intro_04` | `cpp:function`, `cpp:parameter`, `cpp:return-value`; "qualifier" in hint 1; (1) the type that comes back | S0 | C++; L Introductory: HELPERS FOR THE GPU; P "only GPU code", H; (1) P | yes |
| `cuda_intro_05` | "ceiling division" in the prompt, `cpp:parentheses`; that only the form with the sum first counts | S1 | C++; L Introductory: HOW MANY BLOCKS; P, H | yes |
| `cuda_intro_06` | `cpp:return-value`; `error-status` was in Amateur; "surface", "faults" | S0 | C++; L Introductory: WAITING FOR THE GPU; P two steps, H | yes |
| `cuda_intro_07` | `dim3-variable` | S1 | L Introductory: TWO OR THREE SIZES: DIM3; P, H | yes |
| `cuda_intro_08` | which of row and column is y; "matrix" | S2 | L Introductory: ROWS AND COLUMNS; P, H | yes |
| `cuda_intro_09` | `cpp:comparison`, `cpp:conditional-operator`, `cpp:function`; what relu does; "qualifiers" in hint 1 | S0 | C++; L Introductory: ONE FUNCTION FOR BOTH SIDES; P says what it does and which form counts, H | yes |
| `cuda_intro_10` | `dim3-variable`; one sentence with five facts; that help variables and 16 are refused; (1) that only one form of rounding up counts | S1 | L Introductory: TWO OR THREE SIZES: DIM3, COVERING AN IMAGE; P, H; (1) P | yes |
| `cuda_ama_01` | `cpp:if-else`, `cpp:comparison`, `cpp:parameter`, `const-pointer` | S0 | C++; L Amateur: THE SPARE THREADS, ROWS THAT ARE ONLY READ; P, H | yes |
| `cuda_ama_02` | `byte`; that the size must be written with sizeof, inside the call | S1 | L Amateur: COUNTING IN BYTES, MAKING ROOM: CUDAMALLOC; P, H | yes |
| `cuda_ama_03` | `byte`; "batch"; that the size must be written with sizeof | S2 | L Amateur: COUNTING IN BYTES, COPYING IN AND BACK; P, H | yes |
| `cuda_ama_04` | `byte`; "model", "predictions" | S2 | L Amateur: COPYING IN AND BACK; P, H | yes |
| `cuda_ama_05` | `cpp:if-else`, `cpp:equality`, `cerr`, cudaGetErrorString, `cpp:quote-kinds`; that two lines to std::cerr are refused | S0 | C++; L Amateur: DID IT WORK: ERRORS; P, H | yes |
| `cuda_ama_06` | the order of the three values of cudaMemset; `byte`; "gradient buffer" | S1 | L Amateur: FILLING WITH ZEROS; P, H | yes |
| `cuda_ama_07` | `cpp:if-else`, `cpp:comparison`, `cpp:compound-assignment`, `cpp:parameter`; "in place", "activations" | S0 | C++; L Amateur: THE SPARE THREADS, CHANGING A ROW IN PLACE; P, H | yes |
| `cuda_ama_08` | `cpp:if-else`, `cpp:comparison`, `cpp:parameter`; "applies ReLU" | S0 | C++; L Amateur: CHANGING A ROW IN PLACE; P, H | yes |
| `cuda_ama_09` | how cudaMallocManaged is called; `byte`; "migrates" | S1 | L Amateur: ONE POINTER FOR BOTH SIDES; P, H | yes |
| `cuda_ama_10` | `cpp:if-else`, `cpp:row-major`, `cpp:comparison`, `cpp:compound-assignment`, `cpp:parameter`, `const-pointer` | S0 | C++; L Amateur: A MATRIX IN ONE ROW, ROWS THAT ARE ONLY READ; P, H | yes |
| `cuda_int_01` | `cpp:built-in-array`; "on-chip" | S0 | C++; L Intermediate: MEMORY FOR ONE BLOCK; P, H | yes |
| `cuda_int_02` | `const-pointer`; three facts in one sentence | S2 | L Intermediate: WAITING FOR THE BLOCK; P, H | yes |
| `cuda_int_03` | `cpp:built-in-array`; "file scope"; that start values and 3 x 3 are refused | S0 | C++; L Intermediate: CONSTANT MEMORY; P, H | yes |
| `cuda_int_04` | "symbol"; `const-pointer`, `byte`; (1) which sizeof; that a pointer has the size of an address | S2 | L Intermediate: CONSTANT MEMORY; P, H; (1) L CONSTANT MEMORY, in an example; P | yes |
| `cuda_int_05` | `cpp:for-loop`, `cpp:loop-counter`, `cpp:increment`, `cpp:comparison`, `cpp:compound-assignment`, `cpp:running-total`, `matmul`, `two-dim-array` | S0 | C++; L Intermediate: MULTIPLYING TWO MATRICES, TABLES WITH TWO BRACKETS; P, H | yes |
| `cuda_int_06` | `cpp:row-major`, `two-dim-array`, `matmul`; how row and column become one index; that row, col, tx, ty are given; (1) brackets around a row that is a sum | S0 | C++; L Intermediate: TILE BY TILE, TABLES WITH TWO BRACKETS; P, H; (1) L TILE BY TILE | yes |
| `cuda_int_07` | `byte`; the word extern | S2 | L Intermediate: A SIZE KNOWN ONLY AT THE LAUNCH; P, H | yes |
| `cuda_int_08` | "softmax"; `byte` | S2 | L Intermediate: A SIZE KNOWN ONLY AT THE LAUNCH; P, H | yes |
| `cuda_int_09` | `two-dim-array`: which bracket holds the rows; "transpose", "bank" | S0 | L Intermediate: TABLES WITH TWO BRACKETS, ONE EXTRA COLUMN: BANK CONFLICTS; P, H | yes |
| `cuda_int_10` | `cpp:for-loop`, `cpp:loop-counter`, `cpp:comparison`, `cpp:compound-assignment`; "stride"; that a help variable is refused | S0 | C++; L Intermediate: STEPPING OVER THE GRID; P, H | yes |
| `cuda_exp_01` | nothing; the lane was explained in one sentence | ok | L Experienced: WARPS AND LANES; P, H | yes |
| `cuda_exp_02` | `cpp:row-major`; "offset", "unit-stride" in hint 2 | S0 | C++; L Experienced: READING SIDE BY SIDE; P, H | yes |
| `cuda_exp_03` | `stream-create`; "handle", "opaque" | S1 | L Experienced: QUEUES FOR THE GPU: STREAMS; P, H | yes |
| `cuda_exp_04` | nothing; that the third value cannot be left out stood in hint 2 | ok | L Experienced: QUEUES FOR THE GPU: STREAMS; P, H | yes |
| `cuda_exp_05` | `const-pointer`; "batch", "overlaps" | S2 | L Experienced: COPIES THAT DO NOT WAIT; P, H | yes |
| `cuda_exp_06` | `byte`; "page-locked" | S2 | L Experienced: COPIES THAT DO NOT WAIT; P, H | yes |
| `cuda_exp_07` | occupancy was explained with "SM" and "resident"; the order of the five values | S1 | L Experienced: HOW FULL IS THE GPU: OCCUPANCY; P, H | yes |
| `cuda_exp_08` | `cpp:parameter` | S0 | C++; L Experienced: HOW FULL IS THE GPU: OCCUPANCY; P, H | yes |
| `cuda_exp_09` | the order of the values of cudaEventElapsedTime; "forward pass" | S1 | L Experienced: TIMING THE GPU: EVENTS; P, H | yes |
| `cuda_exp_10` | `reinterpret-cast`, `const-pointer`, `byte`; "transaction" | S0 | L Experienced: SEVERAL NUMBERS IN ONE READ; P, H | yes |
| `cuda_mas_01` | `cpp:for-loop`, `cpp:comparison`, `cpp:compound-assignment`; "partial loss"; what 0xffffffff is | S0 | C++; L Master: LANES THAT TALK: SHUFFLES, ADDING UP A WARP; P, H | yes |
| `cuda_mas_02` | `cpp:if-else`, `cpp:equality`; "race"; the two values of atomicAdd | S0 | C++; L Master: MANY THREADS, ONE NUMBER: ATOMICS; P, H | yes |
| `cuda_mas_03` | `cpp:for-loop`, `cpp:if-else`, `cpp:comparison`, `cpp:compound-assignment`; unsigned int; one sentence of 45 words; (1) that the number of threads must be a power of 2 | S0 | C++; L Master: ADDING UP A BLOCK; P, H; (1) L ADDING UP A BLOCK; P | yes |
| `cuda_mas_04` | `fragment-type`, `cpp:row-major`, `cpp:namespace`, `matmul` | S0 | C++; L Master: TENSOR CORES; Intermediate: MULTIPLYING TWO MATRICES; P, H | yes |
| `cuda_mas_05` | `fragment-type`, `fill-fragment` | S0 | L Master: TENSOR CORES, WORKING WITH FRAGMENTS; P, H | yes |
| `cuda_mas_06` | `matmul`; "accumulates" | S2 | L Master: WORKING WITH FRAGMENTS; P, H | yes |
| `cuda_mas_07` | `flop`, `integer-overflow`, `matmul`, `cpp:literal`; n^3 where ^ is no power; that round brackets are refused; (1) the sign ^ in hint 2 | S1 | C++; L Master: COUNTING THE WORK; P, H; (1) H2 | yes |
| `cuda_mas_08` | `cpp:function-call`; "intrinsic" | S0 | C++; L Master: SMALL FLOATS; P, H | yes |
| `cuda_mas_09` | "softmax"; what 0xffffffff is | S2 | L Master: LANES THAT TALK: SHUFFLES, THE SAME ANSWER ON EVERY LANE; P, H | yes |
| `cuda_mas_10` | `cpp:for-loop`, `cpp:comparison`, `cpp:compound-assignment`; "butterfly", "softmax"; (1) m was the mask in the lesson and is the value here | S0 | C++; L Master: THE SAME ANSWER ON EVERY LANE, ADDING UP A WARP; P, H; (1) L LANES THAT TALK: SHUFFLES | yes |

## HIP

Before: S0 20, S1 8, S2 11, ok 11. Nothing is open. The severities are the first reader's (chunk 9), with the C++ and CUDA ideas counted, and one added while the lessons were written (`hip_ama_02`).

- All five lessons are rewritten in the voice of LEARNING.md 7, one idea under each header, in the order of the questions. The Introductory one has 10.1 words a sentence, none over 22. No code or table in any of the five is wider than 41 columns.
- `C++` or `CUDA` in a row: the idea is explained by a lesson of that track up to Intermediate, written in the same chunk. `tests/concept_check.py` (K1) holds the three tracks together.
- Every hint 2 names its section. Hint 3 is the near miss, and it shows no call that the lessons do not have.
- Prompts say what the checker insists on: the type, the order of two lines, `off > 0`, `1u`, the form of a rounding division, and that `auto` does not count in `hip_mas_03`. The opening of the Introductory lesson says it for all tasks: sizes with sizeof, and a box is declared and filled in one line. Keys and `qa` cases are as they were (L-33).
- What no question needs is gone or stands behind the `---`: the build commands, pinned flags in detail, `__launch_bounds__`, `__AMDGCN_WAVEFRONT_SIZE`, the second lane of a mask, finding a row in a pitched image.
- `tests/hip_lessons.py` compiles all code of the lessons and third hints, the HIP blocks with AMD's compiler for gfx942 and the CUDA blocks with nvcc, and works out again each number in the tables. No machine here has a GPU, so no lesson says what a kernel prints.
- `hip_beg_06` and `hip_bx_06` need to know what a function is and gives back: C++ Introductory, FUNCTIONS FROM ZERO.

| id | assumed and untaught | sev | fix | done |
|---|---|---|---|---|
| `hip_intro_01` | `cuda:byte`; "evaluates", [[nodiscard]] in hint 2 | S2 | CUDA Amateur; L Introductory: ERRORS: STATUS VALUES AND HIP_CHECK; P two sentences, H | yes |
| `hip_intro_02` | nothing; what a stream is came after its first use | ok | L Introductory: LAUNCHING WITH THE MACRO, the five places as a list; P, H | yes |
| `hip_intro_03` | `cuda:byte`; one long prompt with three facts about names; what a flag is | S1 | CUDA Amateur; L Introductory: PINNED HOST MEMORY; P task first, then the CUDA line; H | yes |
| `hip_intro_04` | `cpp:parentheses`; "modulo"; (1) whether a box for the index counts | S1 | C++; L Introductory: WAVES IN A 2-D BLOCK (why the sum needs brackets); P "the rest"; H; (1) P | yes |
| `hip_intro_05` | the reason came before the task; what a cast is, only in passing | S2 | L Introductory: THROWING A STATUS AWAY ON PURPOSE; P says no HIP_CHECK; H | yes |
| `hip_intro_06` | "stream" in hint 3 | S2 | L Introductory: LAUNCH ERRORS as two questions; P two lines in order; H | yes |
| `hip_intro_07` | `cpp:constexpr`, a C++ Master word, in prompt and hint | S1 | L Introductory: WAVEFRONTS without the word; P, H | yes |
| `hip_intro_08` | the reason came before the task; "device-side object" | S2 | L Introductory: ASKING FROM THE HOST, the three things in the call; P, H | yes |
| `hip_intro_09` | `cpp:function`, `cpp:parameter`, `cpp:return-value`, `cpp:parentheses`; "qualifiers" in hints 1 and 2 | S0 | C++; L Introductory: ONE HELPER FOR BOTH SIDES; P, H | yes |
| `hip_intro_10` | nothing | ok | P with the CUDA line; H | yes |
| `hip_ama_01` | `cpp:parameter`; why no check against the end is needed; (1) the same for the place | S0 | C++; L Amateur: THE NUMBER OF MY WAVE with a table of threads; P, H; (1) P | yes |
| `hip_ama_02` | what a bit is was never said | S2 | L Amateur: A MASK: ONE BIT FOR EACH LANE, WHICH LANES ARE RUNNING; P, H | yes |
| `hip_ama_03` | `cpp:comparison`, `cpp:literal-suffix`; (1) the same for the mask | S0 | C++; L Amateur: THE BALLOT: ASK THE WHOLE WAVE; P, H; (1) P | yes |
| `hip_ama_04` | `cuda:byte`; "pages", "stages" in the hints; (1) the type long in hint 3 | S2 | CUDA Amateur; L Amateur: MANAGED MEMORY, MOVED IN TIME; P two lines, H; (1) H3 | yes |
| `hip_ama_05` | `cuda:byte` | S2 | CUDA Amateur; L Amateur: LAUNCHING WITH LDS AND A STREAM; P one fact in a sentence, H | yes |
| `hip_ama_06` | `cpp:parentheses`; that only a sum before the division counts | S1 | C++; L Amateur: HOW MANY WAVES A BLOCK HAS; P "add first, then divide"; H | yes |
| `hip_ama_07` | `cuda:byte`; "histogram"; that only sizeof(unsigned int) counts | S2 | CUDA Amateur; L Amateur: A STREAM OF YOUR OWN; P without the word and with the type; H | yes |
| `hip_ama_08` | `cpp:address`: & on an ordinary box; (1) what may stand in sizeof | S1 | C++; L Amateur: SETTING A GPU VARIABLE FROM THE HOST (a row is an address already, a box is not); P, H; (1) P | yes |
| `hip_ama_09` | `cpp:built-in-array`, `cpp:address`: & on one place of a row; (1) "nothing is lost with the ending _block" in hint 2 could be read two ways | S0 | C++; L Amateur: ATOMICS, the lost addition step by step; P, H; (1) H2 | yes |
| `hip_ama_10` | `cpp:if-else`, `cpp:equality`; "reduction" before Intermediate explains it | S0 | C++; L Amateur: ONE RESULT PER WAVE; P says that no barrier is asked for; H | yes |
| `hip_int_01` | `cpp:built-in-array`, `cuda:byte`; how much a KiB is | S0 | C++, CUDA Amateur; L Intermediate: HOW MUCH LDS A BLOCK HAS; P, H | yes |
| `hip_int_02` | `cpp:built-in-array`; "constant" for a plain number | S0 | C++; L Intermediate: A PLACE FOR EACH WAVE; P with both wave sizes, H | yes |
| `hip_int_03` | `cpp:for-loop`, `cpp:if-else`, `cpp:compound-assignment`, `cpp:comparison`; "argmin", "halving" in one long sentence | S0 | C++; L Intermediate: ADDING UP A WAVE, THE BEST VALUE AND ITS PLACE; P one step in a sentence, in the order that counts; H | yes |
| `hip_int_04` | `cpp:comparison`, `cpp:literal-suffix`; "residual" | S0 | C++; L Intermediate: COUNTING IN THE WHOLE BLOCK; P, H | yes |
| `hip_int_05` | `any-vote`: __any_sync stood only in an example; `cpp:equality` | S0 | L Intermediate: THE 64-BIT MASK RULE; C++; P, H | yes |
| `hip_int_06` | `cpp:compound-assignment`; `shuffle-xor` came one tier later; what ~ does; (1) "turns every bit into a 1" in hint 2 is not what ~ does | S0 | C++; L Intermediate: THE 64-BIT MASK RULE says what the shuffle is and explains ~; P "you need not know yet"; H; (1) H2 | yes |
| `hip_int_07` | `cpp:struct`; "ABI-versioned function" in hint 2 | S2 | C++; L Intermediate: DEVICE PROPERTIES; P, H | yes |
| `hip_int_08` | `printf` and %s, used and never explained; `cpp:data-member`, `cpp:dot-operator` | S0 | L Intermediate: PRINTING WITH PRINTF; C++; P, H | yes |
| `hip_int_09` | nothing; "inclusive scan" in hint 2 | ok | L Intermediate: ONE LANE TELLS ALL; P says that total is given and that the width is left out; H | yes |
| `hip_int_10` | `cpp:if-else`, `cpp:equality`, `cpp:compound-assignment`, `cuda:byte`; that the declaration and the call are one line | S0 | C++, CUDA Amateur; L Intermediate: ERROR CODES WITH NEW NAMES, with the word deprecated; P, H | yes |
| `hip_exp_01` | nothing; four facts in one sentence | ok | L Experienced: TIMING WITH EVENTS; P three steps, H | yes |
| `hip_exp_02` | nothing; "the current error" | ok | L Experienced: LOOKING AT AN ERROR WITHOUT TAKING IT; P, H | yes |
| `hip_exp_03` | nothing; hint 2 quoted the C++ standard; (1) the 2ull and the - 1 of hint 3 | ok | L Experienced: THE BIT OF ONE LANE, a shift drawn; P names the shift; H; (1) H3 | yes |
| `hip_exp_04` | nothing; & was explained two sections later | ok | L Experienced: READY-MADE MASKS, MY RANK with one lane worked out; P names both masks; H | yes |
| `hip_exp_05` | nothing | ok | L Experienced: THE LEADER: THE LOWEST LANE; P, H | yes |
| `hip_exp_06` | nothing; "serialize" in hint 2, a call with a priority in hint 3 | ok | L Experienced: STREAMS THAT DO NOT WAIT; P, H | yes |
| `hip_exp_07` | `cuda:byte` | S2 | CUDA Amateur; L Experienced: PITCHED IMAGES, what the call fills and what you say; P, H | yes |
| `hip_exp_08` | `cpp:comparison` | S0 | C++; L Experienced: A BALLOT WITH A MASK (new); P, H | yes |
| `hip_exp_09` | `cpp:for-loop`, `cpp:compound-assignment`, `cpp:comparison`; "OR-s into" | S0 | C++; L Experienced: BUTTERFLIES round by round, COMBINING BITS: OR AND AND (new); P, H | yes |
| `hip_exp_10` | `cpp:data-member`, `cpp:dot-operator`, `cpp:parentheses` | S1 | C++; L Experienced: WAVE ARITHMETIC ON THE HOST; P "add first, then divide"; H | yes |
| `hip_mas_01` | `cpp:if-else`, `cpp:equality`, `cpp:dereference`: `*counter` in the prompt | S0 | C++; L Master: ONE ATOMIC FOR A WHOLE WAVE with numbers, and why tail has no &; P two steps, "the number that counter points to"; H | yes |
| `hip_mas_02` | `cpp:template` is above the reach | S1 | L Master: TEMPLATE KERNELS AND THE MACRO opens with what a template is; P, H | yes |
| `hip_mas_03` | `cpp:namespace`; that auto does not count | S1 | L Master: COOPERATIVE GROUPS: TILES explains cg:: and auto; P "write the type"; H | yes |
| `hip_mas_04` | `cpp:comparison`, `cpp:dot-operator`, `cpp:literal-suffix`; "compaction slot"; six steps in one sentence; (1) which of - and & goes first | S0 | C++; L Master: ASKING A TILE, THE BITS BELOW MY OWN drawn; P two lines, H; (1) L THE BITS BELOW MY OWN | yes |
| `hip_mas_05` | `cpp:if-else`, `cpp:equality`; `*total`; (1) "unsigned" without int | S0 | C++; L Master: FINISHING WHAT HIPIFY STARTED, with threadIdx.x & 31 explained; P, H; (1) P | yes |
| `hip_mas_06` | nothing; "elect a leader" in hint 2, a call never shown in hint 3 | ok | L Master: LANES WITH THE SAME VALUE; P, H | yes |
| `hip_mas_07` | nothing | ok | L Master: ADDING UP IN ONE CALL; P, H | yes |
| `hip_mas_08` | `cpp:for-loop`, `cpp:comparison`, `cpp:compound-assignment`, `cpp:if-else`; "Hillis-Steele" in hint 2; (1) that d is doubled with *= | S0 | C++; L Master: RUNNING TOTALS: THE WAVE SCAN; P one step in a sentence, H; (1) P | yes |
| `hip_mas_09` | `cuda:byte`; two meanings of tile | S2 | CUDA Amateur; L Master: LDS BUDGETS FOR TILES says so; P squares, H | yes |
| `hip_mas_10` | `cpp:if-else`, `cpp:equality`, `cpp:dereference`: `*done`; 60 words in one sentence; that 1u counts and 1 does not | S0 | C++; L Master: TELLING THE HOST THAT YOU ARE DONE, three fences and three steps; P three steps and the u, H | yes |
