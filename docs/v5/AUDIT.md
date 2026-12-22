# v5.0.0 Foundations: AUDIT

The audit of all 350 core questions (LEARNING.md 5, L-33 to L-37). For each question: could a careful learner who has read everything in reach, and nothing else, know what is asked and write the answer?

- **Severity** is the one before the fix, by the rubric of LEARNING.md 5.2: S0, S1, S2 or ok. The worst gap decides.
- **Fix**: L the tier lesson, P the prompt, H a hint, B the beginner tier. The section names are headers of the lessons.
- **Done**: `yes`, or `open: ` and the reason. No S0 may be open in any tier, no S1 in Introductory and Amateur (L-36).
- One row per question, in the order of the bank. `tests/audit_check.py` counts the rows (L-35) of every track in `HARD` of `tests/concept_check.py`.

A track starts at its header; its lane edits only the part below that header.

## Python

Not audited yet.

## SQL

Not audited yet.

## JavaScript

Not audited yet.

## Rust

Before the audit: 36 questions S0, 10 S1, 4 S2, 0 ok. Nothing is open.

- All five lessons are rewritten. The code in them and in the third hints is compiled and run by `tests/rust_lessons.py`, which also proves what a lesson says the compiler refuses.
- An idea stands as its id in `src/content/concepts.json`; the fix names the section that explains it now. Every hint 2 names its section.
- Prompts say what the checker insists on: a type that must be written, `_` for a value that stays unnamed, the shape of `next`. Keys and `qa` cases are as they were (L-33).
- Taken out of the lessons, because no question needs it: `let`-`else`, a trait with `async fn`, `RefCell` and the order of drops, `use<..>`, the never type, foreign `extern` blocks. Most of it is in the cheat sheet. A let chain and `impl Iterator` stay as examples that say so.

| id | assumed and untaught | sev | fix | done |
|---|---|---|---|---|
| `rs_intro_01` | `bool`, hint 1 compares with Python | S1 | L Introductory: BINDING VALUES; H | yes |
| `rs_intro_02` | the word literal in hint 2 | S2 | H | yes |
| `rs_intro_03` | what f64 stands for, that the type must be written, although 0.0 is an f64 already | S1 | P, H | yes |
| `rs_intro_04` | what a macro is; the word literals | S2 | P, H | yes |
| `rs_intro_05` | `type-argument`, "growable array", "immutable" | S1 | L Introductory: A ROW OF VALUES: VEC; P, H | yes |
| `rs_intro_06` | `str-slice`, hint 1 names the owned type, that the type must be written | S0 | L Introductory: THE TYPE OF A TEXT; P, H | yes |
| `rs_intro_07` | `task-given`, `if-else`, `comparison`, hint 1 compares with C | S0 | L Introductory: BINDING VALUES, CHOOSING WITH IF AND ELSE, ASKING QUESTIONS; P, H | yes |
| `rs_intro_08` | `function`, `parameter`, `return-type` | S0 | L Introductory: FUNCTIONS FROM ZERO; P, H | yes |
| `rs_intro_09` | `match-arm`, `wildcard`, `exhaustive-match` | S0 | L Introductory: CHOOSING WITH MATCH; P, H | yes |
| `rs_intro_10` | "2-tuple" | S2 | P, H | yes |
| `rs_ama_01` | `type-argument`, `associated-function`, `dot-operator` | S0 | L Introductory: A ROW OF VALUES: VEC; Amateur: GROWING A VEC; P, H | yes |
| `rs_ama_02` | `associated-function`, `str-slice`, "heap-allocated", "owned" | S1 | L Amateur: GROWING A VEC; Introductory: THE TYPE OF A TEXT; P, H | yes |
| `rs_ama_03` | `task-given`, `type-argument`, `dot-operator` | S0 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; Amateur: GROWING A VEC; P, H | yes |
| `rs_ama_04` | nothing; hint 2 said prelude and variants | S2 | H | yes |
| `rs_ama_05` | `task-given`, `type-argument` | S1 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; P, H | yes |
| `rs_ama_06` | `type-argument`, `match-arm`, `wildcard`, `str-slice`, hint 1 points to another question, that the value must stay unnamed | S0 | L Introductory: A ROW OF VALUES: VEC, CHOOSING WITH MATCH, THE TYPE OF A TEXT; P, H | yes |
| `rs_ama_07` | `type-argument`, `function`, `return-type` | S0 | L Introductory: A ROW OF VALUES: VEC, FUNCTIONS FROM ZERO; P, H | yes |
| `rs_ama_08` | `task-given`, `type-argument`, `dot-operator`, "panics", that only unwrap_or counts | S0 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; Amateur: GROWING A VEC; P, H | yes |
| `rs_ama_09` | `task-given`, `dot-operator`, `reference`, "logits", "panic" | S0 | L Introductory: BINDING VALUES; Amateur: GROWING A VEC, A FIRST LOOK AT &; P, H | yes |
| `rs_ama_10` | `task-given`, `match-arm`, `wildcard`, `str-slice`, that the value must stay unnamed | S0 | L Introductory: BINDING VALUES, CHOOSING WITH MATCH, THE TYPE OF A TEXT; P, H | yes |
| `rs_int_01` | `function`, `parameter`, `return-type`, `dot-operator`, `usize`, `type-argument` | S0 | L Introductory: FUNCTIONS FROM ZERO, A ROW OF VALUES: VEC; Amateur: GROWING A VEC; P, H | yes |
| `rs_int_02` | `function`, `parameter`, `dot-operator`, `unit-type`, `type-argument` | S0 | L Introductory: FUNCTIONS FROM ZERO, A ROW OF VALUES: VEC; Amateur: GROWING A VEC; P, H | yes |
| `rs_int_03` | `output-annotation`, `dot-operator`, `type-argument`, "turbofish" | S0 | L Intermediate: ITERATORS; Amateur: GROWING A VEC; Introductory: A ROW OF VALUES: VEC; P, H | yes |
| `rs_int_04` | `task-given`, `output-annotation`, `iter-map`, `dot-operator`, `type-argument`, that the new row needs its type | S0 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; Intermediate: ITERATORS, MAP: CHANGE EVERY VALUE; Amateur: GROWING A VEC; P, H | yes |
| `rs_int_05` | `task-given`, `comparison`, `iter-filter`, `dot-operator`, `type-argument`, "destructure", "deref" | S0 | L Introductory: BINDING VALUES, ASKING QUESTIONS, A ROW OF VALUES: VEC; Intermediate: FILTER: KEEP SOME VALUES; Amateur: GROWING A VEC; P, H | yes |
| `rs_int_06` | `task-given`, `output-annotation`, `iter-map`, `dot-operator`, `type-argument` | S0 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; Intermediate: ITERATORS, MAP: CHANGE EVERY VALUE; Amateur: GROWING A VEC; P, H | yes |
| `rs_int_07` | `task-given`, `iter-fold`, `dot-operator`, `type-argument` | S0 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; Intermediate: FOLD: CARRY A VALUE ALONG; Amateur: GROWING A VEC; P, H | yes |
| `rs_int_08` | `debug-format`, how a closure is called | S1 | L Intermediate: CLOSURES; P, H | yes |
| `rs_int_09` | `task-given`, `comparison`, `iter-filter`, `dot-operator`, `type-argument` | S0 | L Introductory: BINDING VALUES, ASKING QUESTIONS, A ROW OF VALUES: VEC; Intermediate: FILTER: KEEP SOME VALUES; Amateur: GROWING A VEC; P, H | yes |
| `rs_int_10` | `task-given`, `output-annotation`, `iter-map`, `dot-operator`, `type-argument` | S0 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; Intermediate: ITERATORS, MAP: CHANGE EVERY VALUE; Amateur: GROWING A VEC; P, H | yes |
| `rs_exp_01` | `function`, `return-type`, `required-method`, `self-parameter` | S0 | L Introductory: FUNCTIONS FROM ZERO; Experienced: TRAITS, METHODS: THE IMPL BLOCK; P, H | yes |
| `rs_exp_02` | `return-type`, `associated-function`, `self-parameter`, `function`, that Greeter and Person exist already | S0 | L Introductory: FUNCTIONS FROM ZERO; Amateur: GROWING A VEC; Experienced: METHODS: THE IMPL BLOCK; P, H | yes |
| `rs_exp_03` | `function`, `parameter`, `return-type` | S0 | L Introductory: FUNCTIONS FROM ZERO; P, H | yes |
| `rs_exp_04` | `struct`, `str-slice` | S0 | L Experienced: STRUCTS; Introductory: THE TYPE OF A TEXT; P, H | yes |
| `rs_exp_05` | `function`, `parameter`, `return-type`, `copy-trait` | S0 | L Introductory: FUNCTIONS FROM ZERO; Experienced: GENERICS AND BOUNDS; P, H | yes |
| `rs_exp_06` | `parameter`, `return-type`, `required-method`, `self-parameter`, `function`, `str-slice` | S0 | L Introductory: FUNCTIONS FROM ZERO, THE TYPE OF A TEXT; Experienced: TRAITS, METHODS: THE IMPL BLOCK; P, H | yes |
| `rs_exp_07` | `comparison`, `function`, `parameter`, `return-type`, `copy-trait`, `partial-ord`, one long sentence | S0 | L Introductory: ASKING QUESTIONS, FUNCTIONS FROM ZERO; Experienced: GENERICS AND BOUNDS; P, H | yes |
| `rs_exp_08` | `task-given`, `parameter`, `self-parameter`, `struct`, `impl-block`, `compound-assignment`, `function`, `dot-operator` | S0 | L Introductory: BINDING VALUES, FUNCTIONS FROM ZERO; Experienced: METHODS: THE IMPL BLOCK, STRUCTS; Amateur: GROWING A VEC; P, H | yes |
| `rs_exp_09` | `task-given`, `comparison`, `self-parameter`, `struct`, `compound-assignment`, `iterator-trait`, `function`, `return-type`, `dot-operator`, `type-argument`, "epoch"; usize, that next has to be one if with an else, and that += is needed | S0 | L Introductory: BINDING VALUES, ASKING QUESTIONS, FUNCTIONS FROM ZERO, A ROW OF VALUES: VEC; Experienced: METHODS: THE IMPL BLOCK, STRUCTS, AN ITERATOR OF YOUR OWN; Amateur: GROWING A VEC; P, H | yes |
| `rs_exp_10` | `function`, `parameter`, `return-type`, `parse`, `str-slice`, `dot-operator`, `type-argument`, the path std::num::ParseFloatError | S0 | L Introductory: FUNCTIONS FROM ZERO, THE TYPE OF A TEXT, A ROW OF VALUES: VEC; Experienced: RETURNING RESULTS; Amateur: GROWING A VEC; P, H | yes |
| `rs_mas_01` | `type-argument`, `function`, `return-type` | S0 | L Introductory: A ROW OF VALUES: VEC, FUNCTIONS FROM ZERO; P, H | yes |
| `rs_mas_02` | `function`, "async context" | S0 | L Introductory: FUNCTIONS FROM ZERO; P, H | yes |
| `rs_mas_03` | `task-given`, `associated-function`, `heap`, `trait-object`, `unit-struct`, `type-argument` | S1 | L Introductory: BINDING VALUES, A ROW OF VALUES: VEC; Amateur: GROWING A VEC; Master: HEAP AND BOX, ANY TYPE WITH THIS TRAIT: DYN; Experienced: STRUCTS; P, H | yes |
| `rs_mas_04` | `type-argument`, `associated-function`, where the short name Rc comes from | S1 | L Introductory: A ROW OF VALUES: VEC; Amateur: GROWING A VEC; P, H | yes |
| `rs_mas_05` | `type-argument`, `associated-function`, `thread`, where the short name Arc comes from | S1 | L Introductory: A ROW OF VALUES: VEC; Amateur: GROWING A VEC; Master: SEVERAL OWNERS: RC AND ARC; P, H | yes |
| `rs_mas_06` | `raw-pointer`, `dereference` | S0 | L Master: RAW POINTERS AND UNSAFE; Intermediate: THE & INSIDE A CLOSURE; P, H | yes |
| `rs_mas_07` | `comparison`, `function`, `parameter`, `return-type`, `visibility`, FFI, "C ABI" | S0 | L Introductory: ASKING QUESTIONS, FUNCTIONS FROM ZERO; Master: TALKING TO OTHER LANGUAGES: FFI; P, H | yes |
| `rs_mas_08` | `type-argument`, `associated-function`, `trait-object`, `fn-trait` | S1 | L Introductory: A ROW OF VALUES: VEC; Amateur: GROWING A VEC; Master: ANY TYPE WITH THIS TRAIT: DYN, CLOSURES IN A BOX; P, H | yes |
| `rs_mas_09` | `enumerate`, `index`, `max-by`, `option-map`, `tuple-pattern`, `dot-operator`, `type-argument`, .unwrap() and NaN, f64::total_cmp(a, b) in the prompt, a form that the checker refuses | S0 | L Master: PAIRS: ZIP AND ENUMERATE, THE LARGEST VALUE: MAX_BY; Introductory: A ROW OF VALUES: VEC; Amateur: GROWING A VEC; Experienced: RETURNING RESULTS; P, H | yes |
| `rs_mas_10` | `output-annotation`, `tuple-pattern`, `iter-zip`, `iter-map`, `dot-operator`, `type-argument` | S0 | L Intermediate: ITERATORS, MAP: CHANGE EVERY VALUE; Master: PAIRS: ZIP AND ENUMERATE; Amateur: GROWING A VEC; Introductory: A ROW OF VALUES: VEC; P, H | yes |

## C++

Not audited yet.

## CUDA

Not audited yet.

## HIP

Not audited yet.
