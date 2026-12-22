# v5.0.0 Foundations: AUDIT

One row for each core question (LEARNING.md 5, L-35). **Assumed, not taught** is what a learner who has read everything in reach could not know before the audit. **Before** is the worst severity of 5.2, **Fix** names the lesson section (L), prompt (P) or hint (H) that closes the gap, and **Now** is the severity that is left. Each track has its own section, and each lane edits only its own.

## SQL

Lesson sections are named by their header. "Comma" is the comma between two columns after `SELECT`, which no lesson explained; SEVERAL COLUMNS (Introductory) does now.

Before: 30 questions S0, 11 S1, 4 S2, 5 ok. Now: 50 ok. `tests/lessons_sql.py` checks this table, the output printed in the lessons, the prompts and the pins of L-33.

| Question | Assumed, not taught | Before | Fix | Now |
|---|---|---|---|---|
| `sql_intro_01` | quote marks around a table name, though they mean text | S2 | P: no marks | ok |
| `sql_intro_02` | which column to test | S1 | P: names specialty, as in LEARNING.md 7.4 | ok |
| `sql_intro_03` | quote marks around a column name: copied, they show the word name on every row | S1 | P: no marks; L: SEVERAL COLUMNS warns of it; H2: no "Projection" | ok |
| `sql_intro_04` | which table; `SELECT COUNT(*)` was never shown | S1 | P: names it; L: COUNTING, SHOWN | ok |
| `sql_intro_05` | nothing | ok | P in the words of page 4 | ok |
| `sql_intro_06` | that "work_order" is the table work_orders | S2 | P: names it; L: one row of it is one job | ok |
| `sql_intro_07` | which table; `SELECT DISTINCT` was never shown | S1 | P: names it; L: EACH VALUE ONCE | ok |
| `sql_intro_08` | ascending, `ASC` | S1 | L: SORTING; P: "(A to Z)" | ok |
| `sql_intro_09` | nothing | ok | H2: no conversion remark | ok |
| `sql_intro_10` | `COUNT(*)` together with `WHERE` | S1 | L: COUNTING, SHOWN: first keep, then count | ok |
| `sql_am_01` | `AND` between two tests; the columns; which years the 1990s are | S0 | L: TWO TESTS AT ONCE; P: make, year, 1990 to 1999 | ok |
| `sql_am_02` | `OR` | S2 | L: TWO TESTS AT ONCE, RANGES AND LISTS | ok |
| `sql_am_03` | nothing | ok | L: the pattern signs in plain words | ok |
| `sql_am_04` | `DESC` | S1 | L: SORTING (Introductory), THE TOP FEW | ok |
| `sql_am_05` | which of `SUM`, `AVG`, `MIN`, `MAX` does what | S1 | L: ONE NUMBER FROM MANY ROWS; P: "do not round" | ok |
| `sql_am_06` | nothing | ok | H2: no remark on NULL | ok |
| `sql_am_07` | nothing | ok | L: why = NULL finds nothing; P: names the column | ok |
| `sql_am_08` | what `LOWER()` does; "ASCII" | S2 | L: SEARCHING IN TEXT; P, H2 in plain words | ok |
| `sql_am_09` | comma; which aggregate is which | S0 | L: SEVERAL COLUMNS, ONE NUMBER FROM MANY ROWS | ok |
| `sql_am_10` | comma; `>=` and its border; `AS`; `CASE` was "the SQL ternary" | S0 | L: MORE THAN, LESS THAN and the section on CASE, taken apart; P | ok |
| `sql_int_01` | comma; foreign key; `table.column` | S0 | L: HOW TABLES POINT AT EACH OTHER, JOIN | ok |
| `sql_int_02` | the column status and the exact text | S1 | P: "whose status is 'Completed'" | ok |
| `sql_int_03` | comma | S0 | L: GROUP BY with its output; P: "For each status" | ok |
| `sql_int_04` | comma; foreign key; `table.column`; that a join can be grouped | S0 | L: HOW TABLES POINT AT EACH OTHER, GROUP BY | ok |
| `sql_int_05` | as int_04; `COUNT(column)` skips NULL; the lesson forbade showing a name when you group by the id | S0 | L: LEFT JOIN AND ZEROS; GROUP BY: one id has one name | ok |
| `sql_int_06` | as int_04; `>=` | S0 | L: WHERE OR HAVING; MORE THAN, LESS THAN (Amateur) | ok |
| `sql_int_07` | comma; `DESC`; sorting by a sum | S0 | L: ROUNDING AND SORTING RESULTS; P: "For each status" | ok |
| `sql_int_08` | what the 2 in `ROUND(x, 2)` means | S1 | L: ROUNDING AND SORTING RESULTS | ok |
| `sql_int_09` | comma; foreign key; `table.column` | S0 | L: the list of the three foreign keys, JOINING THREE TABLES | ok |
| `sql_int_10` | comma | S0 | L: WHERE OR HAVING: where each one stands; P | ok |
| `sql_exp_01` | comma; what revenue is; `ORDER BY` in the brackets; ranking groups | S0 | P: "the sum of total_cost"; L: WINDOW FUNCTIONS taken apart, RANKING GROUPS | ok |
| `sql_exp_02` | comma; `>`; what revenue is | S0 | L: MORE THAN, LESS THAN (Amateur); P | ok |
| `sql_exp_03` | comma; a subquery after `HAVING`; an aggregate of an aggregate | S0 | L: A QUERY INSIDE A QUERY, in two steps with output; P | ok |
| `sql_exp_04` | comma; `ORDER BY` in the brackets | S0 | L: WINDOW FUNCTIONS; P: which row gets 1 | ok |
| `sql_exp_05` | comma; ranking groups; that the alias is unknown in the brackets | S0 | L: RANKING GROUPS, the table of ties; P | ok |
| `sql_exp_06` | comma; `ORDER BY` in the brackets | S0 | L: PARTITION BY with its output and word order | ok |
| `sql_exp_07` | comma | S0 | L: COALESCE; P: "the text 'N/A'" | ok |
| `sql_exp_08` | that the first `SELECT` names the column stood only in a hint | S1 | L: UNION | ok |
| `sql_exp_09` | comma; `>=`; `SUM(CASE ...)`, explained only in Master | S0 | L: COUNTING WITH CASE | ok |
| `sql_exp_10` | `EXISTS`; a subquery that looks at the outer row; `AND`; `>=`; foreign key; `table.column`; table alias | S0 | L: EXISTS; JOINING THREE TABLES (Intermediate) has the alias; P: 1 or 0; H3: no alias | ok |
| `sql_mas_01` | comma; `>`; foreign key; `table.column`; that a CTE can be joined | S0 | L: WITH: A STEP WITH A NAME, taken apart; the Intermediate sections | ok |
| `sql_mas_02` | two CTEs; `FROM a, b`; a CTE and a column with one name | S0 | L: TWO STEPS, SIDE BY SIDE; P: says that both are avg_rev | ok |
| `sql_mas_03` | table alias; `AND`; `<` | S0 | L: ONE TABLE TWICE; P: which id is a_id | ok |
| `sql_mas_04` | comma | S0 | L: RUNNING TOTALS with its output; P: words, not code | ok |
| `sql_mas_05` | comma | S0 | L: NTILE with its output; P: words, not code | ok |
| `sql_mas_06` | comma; foreign key; `table.column` | S0 | L: A SUBQUERY FOR EACH ROW | ok |
| `sql_mas_07` | `<`; `+`; the brackets that name the column | S0 | L: WITH RECURSIVE with a table of rounds; CALCULATING WITH COLUMNS | ok |
| `sql_mas_08` | comma | S0 | L: ROWS INTO COLUMNS; P: which column counts what | ok |
| `sql_mas_09` | comma; `*` and `/`; why 100.0 has a point; how to get a percentage | S0 | L: CALCULATING WITH COLUMNS, ONE NUMBER ABOUT ALL ROWS | ok |
| `sql_mas_10` | comma; foreign key; `table.column`; sorting by a sum; `DESC` | S0 | L: the Intermediate sections; P: how "spent" is counted | ok |

The severities are one reader's. The blind second reading of L-37 (10 of the 50) is not done yet. It should start with `sql_exp_03`, `sql_exp_10`, `sql_mas_01` and `sql_mas_02`, which put the most ideas into one query.
