# v5.0.0 Foundations: LEARNING

What Absolute Beginner teaches, in what order, with which words, and how we prove that no question assumes something untaught. Base: `d6ea028`. Requirement ids are `L-n`; each has an acceptance check. The contracts as finally adopted, the decisions F1-F13 and the build plan are in [README.md](README.md). This file owns what is taught, the wording, the concept map (4), the audit (5) and the exam pool (6). The item schema is `ENGINEERING.md` 4.1; the C++ concept, section and glossary ids are `BOOK-CPP.md` 3 and 6.

Contents: 0 decisions, contract problems, open questions. 1 the beginner and the principles. 2 the C++ tier in full. 3 the other six tracks. 4 the concept map. 5 the audit. 6 the exam pool. 7 authoring checklist and voice. 8 work estimate.

---

## 0. Main decisions, contract problems, open questions

### 0.1 Decisions made in this section

| # | Decision | Why |
|---|---|---|
| LD1 | C++ Absolute Beginner ends at one line: `int tire_count = 8;`. No functions, `if`, loops, `const`, `double` or `bool`. | Ten items cannot carry more under the cap of two focus ideas per item (L-4). Those ideas go into a longer Introductory lesson (5.6). |
| LD2 | Guided formats come first. Item 9 maps the words of a task to code; item 10 is the first `write`. | Fading (S3). |
| LD3 | A beginner `write` item shows coach text, never the raw engine message. | Measured: `CppEngine` answers `int tire_count;` with "structure mismatch: first difference near ...". A beginner cannot use that. |
| LD4 | Exam pool: 36 items per track = 6 groups x (3 typed + 3 with options). | Six even groups for a draw of 12, and enough left over that a retake is new. |
| LD5 | A concept id is the same in the map, the book and the glossary. C++ uses the ids of `BOOK-CPP.md`, which now include the four of 4.6. | Three lists would drift apart. |
| LD6 | The box comparison (F12) stays, always with one rule attached: "room for one thing; a new value replaces the old one". | The box helps with one assignment and hurts with two (S7). |
| LD7 | Concept data for questions lives in `concepts.json`, not in a new bank field. | 350 bank edits would collide with v4.5.0 fixes and add weight to the inline script. |

### 0.2 Contract problems (all three replacements are adopted, README section 3)

| Contract | Evidence | Replacement |
|---|---|---|
| **C6**: "at that tier or earlier" is ambiguous for a specialization. | `TRACK_META.cuda.requires` and `TRACK_META.hip.requires` guarantee C++ Intermediate and CUDA Intermediate, but F4 lets their beginner tiers assume only C++ Beginner and Introductory. One rule is wrong in one of the two cases. | The `reach` table in 4.2. With C++ Beginner and Introductory alone, `hip_intro_01` would fail, because `sizeof` is taught in CUDA Amateur and not in the HIP lesson. |
| **C6**: "a test fails on an untaught concept" can be satisfied by a map that is simply wrong. | A lexical scan over all 350 keys (5.5) shows that a token can appear in a lesson and never be explained: `float*` does. | Two more checks: each `taught` entry names a section that must contain a `probe` text, and a token lint catches keys whose concepts were not tagged (4.5). |
| **C4**: `write` uses "the track's own existing engine". | Right for the verdict. The messages are written for people who code (LD3), and `cmdStart` awaits Python's engine, a 10 MB download, before it shows anything. | Keep the engine's verdict; let the item's `coach` rules choose the text (2.2); let guided items run while an engine loads (L-9). |

### 0.3 Open questions, with the default used here

| # | Question | Default |
|---|---|---|
| LQ1 | Should coach text also cover the first Introductory questions? | Yes, in v5.0.0: `cpp_intro_01` to `_04`, and the first five of each other track. It changes only the text after a failed grade. `src/content/coach/<track>.json`, `[[regex, say], ...]` as in a beginner item, in the content bundle; without a text that fits, the grader's own detail stays (`tests/core_coach.mjs`, `tests/asks.mjs`). |
| LQ2 | Can a beginner get stuck on an item? | No. `show` works after 2 misses in every format, `write` included, and prints the answer and why. The learner still enters it to finish the item. |
| LQ3 | A raw-pointer section in the C++ Amateur lesson? It would serve C++ Master, CUDA and HIP at once (5.7). | Yes, and it is required (L-51): L-30 does not let the book alone teach `pointer` for `cpp_mas_08` and `cpp_mas_09`. The CUDA and HIP beginner tiers teach pointers themselves either way. |
| LQ4 | HIP learners have cleared CUDA Intermediate. Do they need GPU-from-zero? | F4 says yes. C3 marks the tier cleared once any HIP core item is done, and the exam is the fast way past. The first page says so in one line. |

---

## 1. The beginner, and how we teach

### 1.1 Who the beginner is

| They | So we |
|---|---|
| Have never written code. They type messages and use apps. | Explain `;`, `_`, `\` and quote marks as keys, and say where a line ends. |
| May be on a phone. | Keep code lines at 37 characters or fewer; accept curly quotes with a note (`ENGINEERING.md` 5.1). |
| Are afraid of breaking something. | Say what is right first, then the one thing to change. Never "wrong" alone. |
| Read `=` as "equals" from school. | Say "put the value on the right into the box on the left". |
| Think the computer guesses what they meant. | Say on page 1 that it does exactly what each line says. |
| Do not know task words: declare, initialize, print, given. | Teach them as vocabulary (page 4), because the core prompts use them. |

They need no maths beyond adding small whole numbers, and nothing to install.

Not the audience: people who already code in another language. They take the exam (F2), or their first core answer clears the tier (C3).

### 1.2 What "ready for Introductory" means

After the C++ tier a learner can do six things. Each is an exam group (6.2).

1. Say what a statement does, and in what order lines run.
2. Print text.
3. Make a variable with a type, a name and a first value.
4. Tell a legal name from an illegal one, and a number from text.
5. Follow a value as it changes over three or four lines.
6. Turn "Declare an int variable named X and initialize it to N." into a line, unaided.

### 1.3 Principles and their sources

| # | Principle | In the product | Source and how strong it is |
|---|---|---|---|
| S1 | **Read before write, one skill at a time.** | Item order in 2.1; `write` is last. | [Xie et al. 2019](https://faculty.washington.edu/ajko/papers/Xie2019IntroCSTheoryOfInstruction.pdf): teaching tracing, syntax, patterns and writing in steps raised practice completion and lowered post-test errors. Exploratory study. |
| S2 | **Worked examples with labelled pieces.** | Every page and type-along names each piece. | [A semester study, 2020](https://link.springer.com/article/10.1186/s40594-020-00222-7) with 265 students (abstract read, not the full text). Gains on first assessments; exam effects small or mixed. Ready-made subgoal labels for a first course: [workshop materials, 2019](https://par.nsf.gov/servlets/purl/10301535) (materials only, no results). |
| S3 | **Fade the help**: whole line, line with gaps, blank line. | Items 4, 6 and 10 use one line shape. | [Renkl et al. 2002](https://typeset.io/pdf/from-example-study-to-problem-solving-smooth-transitions-15tfd8h0l4.pdf). Tested mainly on probability and physics, not code. |
| S4 | **Predict, then see.** | Items 2, 7, 8. | PRIMM, [Sentance, Waite, Kallia 2019](https://eprints.gla.ac.uk/229013): 13 schools, 493 pupils aged 11-14, positive learning results against a control group. |
| S5 | **Small constrained tasks teach as much as blank-page writing, in less time.** | Gaps and choices instead of ten `write` items. | Parsons problems, [Ericson, Margulieux, Rick 2017](https://doi.org/10.1145/3141880.3141895), read as reported in a [later review](https://par.nsf.gov/servlets/purl/10432947). We do not ship drag-to-order: it is weak with a keyboard or a screen reader. |
| S6 | **Typing practice helps syntax, but does not clearly beat other practice.** | Only 2 of 10 items are type-along. | For: [Edwards et al. 2020](https://edwardsjohnmartin.github.io/publications/papers/edwards2020syntax.pdf). Against: a [2025 randomized trial](https://icer2025.acm.org/details/icer-2025-papers/29/A-Randomized-Controlled-Trial-of-Syntax-Exercises-in-an-Introductory-Python-Course) with no significant difference. |
| S7 | **Fix the known flaw of the box.** | LD6, page 3, item 8 and its feedback. | [Hermans et al. 2018](https://www.felienne.com/wp-content/uploads/2018/08/box-label-vars.pdf), 496 novices: the box group did better with one assignment, the label group with two, mainly for text values. |
| S8 | **Aim wrong answers at real misconceptions.** | Every wrong choice maps to a row of 1.4. | [Qian and Lehman 2017](https://dblp.uni-trier.de/rec/journals/jeric/QianL17.html) (review); [progmiscon.org](https://luce.si.usi.ch/assets/publications/chiodiniCuratedInventoryProgramming2021.pdf), an inventory of 198. |
| S9 | **Few wrong options.** | 3 or 4 choices, never a trick. | [Harms et al. 2016](https://profiles.wustl.edu/en/publications/distractors-in-parsons-problems-decrease-learning-efficiency-for-/): distractors cut success by 26% and added 14% time for young novices. A 2024 study found they help post-test scores, so we keep a few. |
| S10 | **Feedback in plain words, kind, with a next step.** | 2.2 and 7. | [Becker et al. 2019, summarised](https://neverworkintheory.org/2021/09/02/compiler-error-messages-considered-unhelpful.html): readable, low load, positive tone, hints. |

I read Xie and Hermans at the source; the others through abstracts, reviews and summaries. The numbers above are theirs.

I found no study of novice misconceptions about GPUs. The CUDA and HIP outlines rest on S1-S5 and on how existing courses explain threads: many workers, one small slice each.

### 1.4 Misconceptions the C++ tier must catch

| Id | The learner thinks | Caught by |
|---|---|---|
| M1 | Lines run together, or in the order that makes sense | item 2 |
| M2 | Each print starts on its own line | item 2 |
| M3 | `;` is decoration | items 3, 5 |
| M4 | `=` means "is equal to", so either side will do | items 6, 9 |
| M5 | `"name"` and `name` are the same | item 7 |
| M6 | A variable keeps every value it was given | item 8 |
| M7 | `cars = cars + 1` is impossible, or is stored as a sum | item 8 |
| M8 | `"6"` is a number | item 9 |
| M9 | The computer forgives small spelling or capital-letter slips | items 6, 10 |

### 1.5 Requirements

| Id | Requirement | Acceptance check |
|---|---|---|
| L-1 | Each track has 10 graded items and 2-4 read pages. Item 10 is `write`. Between 1 and 3 items are `type_along`. | Content lint. |
| L-2 | A concept is explained before it is needed. For each item, every id in `concepts` and `assumes` was explained on an earlier page of the tier or in the item's own prompt or pieces. | Order test, check K3 in 4.5. |
| L-3 | Every tier concept is needed by at least one item and one exam item, unless it is marked `aware` (explained, not tested). | Check K4. |
| L-4 | At most 2 concepts in `concepts` per item (`cout` and `insertion-operator` count as one). A page explains at most 8 concepts in at most 170 words of prose. | Lint. |
| L-5 | Every item has exactly 3 hints: a nudge, the idea, a near miss on other data. No hint gives the answer. | `answer_leak` grades hint code against the tier's `write` items and all core questions; lint for the count. |
| L-6 | Every wrong choice and listed wrong answer of a tier item has its own feedback: what they did, why it matters, one next step. Exam items have only the item's `why` (L-45). | Lint: `say` and an option's `why` are 12-260 characters and have no banned word (7.3). |
| L-7 | No code on a beginner page, item or hint passes a core question. | `answer_leak`, extended to the new content. |
| L-8 | A right answer gets a sentence that teaches or connects, not only praise. | Lint: the item's `why` has at least 40 characters. |
| L-9 | A learner can finish items 1-9 with no engine loaded. | Browser test, Python, jsDelivr blocked: items 1-9 pass; item 10 uses today's degraded path. |
| L-10 | Code lines of items, exam items and pages are at most 37 characters, an error above that. Page lines are at most 41 columns, the indent included. | Lint. The pages of 2.3 to 2.9 pass it. |
| L-11 | After 2 misses every beginner item offers `show`; showing never completes the item. | Browser test, one item per format. |

---

## 2. C++ Absolute Beginner, in full

This is the reference. Texts are final copy; colour tags are added at build time.

### 2.1 Concepts and order

Ids are the book's (`BOOK-CPP.md` section 3), so map, book and glossary share one name. The four marked + came from this tier (4.6).

| # | Concept id | What the learner knows after it | Explained | Needed by items |
|---|---|---|---|---|
| 1 | `program` | a program is a list of instructions | page 1 | 1 |
| 2 | `run-order` + | lines run top to bottom, one at a time | page 1 | 2, 8 |
| 3 | `statement` | one instruction is a statement | page 1 | 1, 2 |
| 4 | `cout` | `std::cout` is the screen | page 1 | 1, 2, 3, 7, 8 |
| 5 | `insertion-operator` | `<<` sends something there | page 1 | 1, 2, 3, 7, 8 |
| 6 | `string-literal` | text goes between double quotes | page 1 | 1, 2, 3, 7, 9 |
| 7 | `semicolon` | a statement ends with `;` | page 1 | 1, 3, 4, 5, 10 |
| 8 | `compiler` | a tool reads the whole program before it runs | page 2 | 5 |
| 9 | `std-prefix` | `std::` means "from the standard toolbox" | item 1 | 1 |
| 10 | `newline` | `\n` moves to the next line | item 3 | 3 |
| 11 | `variable` | a labelled box that holds one value | page 2 | 4 to 7 |
| 12 | `type` | the kind of thing a box holds | page 2 | 4, 5, 6, 9, 10 |
| 13 | `int` | the type for whole numbers | page 2 | 4, 5, 6, 9, 10 |
| 14 | `initialisation` | `=` puts the first value, on the right, into the box on the left | page 2 | 4 to 10 |
| 15 | `name` | letters, digits, underscores; exact spelling | page 2 | 4, 5, 6, 9, 10 |
| 16 | `variable-use` + | the bare name means the value inside | page 3 | 7, 8 |
| 17 | `assignment` | a new value replaces the old one | page 3 | 8 |
| 18 | `arithmetic-operator` | `+ - *`; the right side is worked out first | page 3 | 8 |
| 19 | `comment` | `//` starts a note the computer skips | page 3 | `aware` |
| 20 | `task-words` + | named, initialize, print | page 4 | 9, 10 |
| 21 | `declaration` | to declare is to make a new box: type and name | page 4 | 9, 10 |
| 22 | `task-given` + | "given int x" means the box already exists | page 4 | `aware` |

Order on screen: page 1, items 1-3, page 2, items 4-6, page 3, items 7-8, page 4, items 9-10.

| Item | Format | Help left |
|---|---|---|
| 1 | type_along | whole line shown, every piece named |
| 2 | predict, options | reading only |
| 3 | fill_gap | two small pieces missing |
| 4 | type_along | a new line shape, shown whole |
| 5 | spot_mistake | find what is missing |
| 6 | fill_gap | the two pieces that carry the meaning are missing |
| 7 | predict, options | reading only |
| 8 | predict, typed | follow four lines |
| 9 | choose | from task words to code |
| 10 | write | none |

### 2.2 Item shape

The shape of an item and its token rule are `ENGINEERING.md` 4.1 and 5.1; nothing is defined twice. `concepts` holds what the item is about (at most 2, except that `cout` and `insertion-operator` count as one); `assumes` holds what else it needs. These five fields exist because of this content:

| Id | Field | Why |
|---|---|---|
| L-12 | `coach`: `[[regex, say], ...]` on `type_along` and `write`, tried in order after a failed grade: on `write` against the text as typed, on `type_along` against the folded text (`ENGINEERING.md` 5.1), so curly quotes never get "no opening quote mark". The first match replaces the default text. On `type_along` the default names the first piece that differs (E67). | LD3. On `write`, the engine's own message is never shown in this tier. |
| L-13 | `miss`: the text when no `coach` or `wrong` entry matches (per blank in `fill_gap`; on the item for `type_along`, `write` and typed `predict`). On `type_along` it is the last resort, after the engine's own text. | "Not yet. Look at the hint" teaches nothing. |
| L-14 | `wrong[].input` may be a list of strings. A typed `predict` has `wrong` and `miss` too, as `cpp_beg_08` shows. | Same feedback for `Int` and `INT`. |
| L-15 | `raw: true` on a blank: compare it exactly, not as tokens. | A gap inside quote marks (`\n`) or a lone quote mark is not a run of tokens. |
| L-16 | `whys` may hold `null` for the right line; the right option needs no `why`. The item's `why` covers both. | No text is written twice. |

Where an option describes the screen in words ("Two lines: Oil, then TiresBrakes"), the code gate compares the real output with `run.stdout`, not with the option text.

*Accept for L-12 to L-16:* the JSON of 2.4 to 2.10 and of 6.5 is committed in build chunk 1 as the lints' passing fixture; `build.py --check` and `guided_qa` load it unchanged and pass. A `coach` regex has no nested quantifier, repeats no group that holds a `|` or a `?`, holds nothing that JavaScript reads differently from Python (`\Z`, `\A`, `{,n}`), and runs on at most 500 characters, in at most 100 ms.

**L-48, true coach texts.** A coach text that says a part is right ("is right", "are right", "Everything is", "Good, that is") may only match input where that part is right. *Accept:* `guided_qa` holds at least 5 near misses per such text, each with the text it must get; 2.12 is that list for item 10, and items 1 and 4 have their own (`std::cout "Hello, garage!"`, `door_count = 2`, `int door_count 2` and `int doorcount = 2` never get the "everything" text).

### 2.3 The first screen, and page 1 before item 1: `cpp_beg_r1`

**L-49.** This block comes before page 1, in every track, the first time a learner enters a beginner tier on this device. `ENGINEERING.md` E71 says where it sits on the first screen. Leaving before page 1 is read stores nothing, so the block comes again next time. *Accept:* browser test: the block is printed once, before any page, and each of its three words works on item 1.

```text
  You type at the bottom and press Enter.
  Three words help at every question:
  `hint` gives you a nudge, `show` shows
  the answer after two tries, `back` goes
  back. You cannot break anything. Press
  Enter to start.
```

Then page 1:

```text
# WHAT A PROGRAM IS

  A program is a list of instructions for
  a computer, like a job card for a
  mechanic. The computer does the first
  line, then the next one, from top to
  bottom. It does exactly what each line
  says. It never guesses what you meant.

  In C++ one instruction is called a
  statement. Here is one:

      std::cout << "Lights on";

  It shows the words Lights on.
  Programmers call that printing, but no
  paper is used.

      std::cout     the screen
      <<            send this to it
      "Lights on"   the text to show
      ;             the end

  The quote marks say where the text
  starts and stops. They are not shown.
  The semicolon ends the statement, the
  way a full stop ends a sentence.

  A full program has a few more lines
  around yours. Here you type only the
  line that matters.
```

### 2.4 Items 1-3

```json
{
  "id": "cpp_beg_01",
  "fmt": "type_along",
  "concepts": ["program", "statement"],
  "assumes": ["cout", "insertion-operator", "string-literal", "semicolon", "std-prefix"],
  "prompt": "Your first line of C++. Type it exactly as shown, then press Enter.",
  "steps": [
    {
      "line": "std::cout << \"Hello, garage!\";",
      "parts": [
        ["std::cout", "the screen. std:: means it comes from the standard toolbox that every C++ has"],
        ["<<", "send what follows to the screen"],
        ["\"Hello, garage!\"", "the text to show, between straight double quotes"],
        [";", "the end of the statement"]
      ]
    }
  ],
  "coach": [
    ["^\\s*S(td|TD)|Cout|COUT", "Small letters all the way: std::cout. Big and small letters are different in C++."],
    ["^\\s*cout\\b", "Good, that is the right word. It lives in the standard toolbox, so it needs std:: in front."],
    ["std\\s*(:|;;|;)\\s*cout", "Two colons sit between std and cout, with no space."],
    [">>", "The arrows point the other way. They point at the screen, because the text travels to it: <<"],
    ["cout\\s*<\\s*\"", "One arrow is missing. It is two < signs side by side: <<"],
    ["'", "Text goes between double quotes, the mark with two strokes: \""],
    ["cout\\s*\"", "The two arrows are missing. They go between std::cout and the text: <<"],
    ["<<\\s*\"[^\"]*$", "The text has no closing quote mark. Put one right after the !"],
    ["^[^\"]*<<\\s*[A-Za-z][^\"<(]*\"[^\"]*$", "The text has no opening quote mark. Put one right before the H."],
    ["^\\s*std::cout\\s*<<\\s*\"Hello, garage!\"\\s*$", "Everything is right except the very end. What closes a statement?"]
  ],
  "miss": "Compare your line with the one above, one piece at a time, from the left.",
  "why": "That is a real C++ statement. In a program it shows Hello, garage! on the screen.",
  "hints": [
    "Work from left to right. There are four pieces, and each one has a label above.",
    "The text needs a quote mark on both sides, and the line ends with a semicolon.",
    "`std::cout << \"Good morning\";` has the same four pieces, with other words inside the quotes."
  ],
  "run": {"stdout": "Hello, garage!"}
}
```

```json
{
  "id": "cpp_beg_02",
  "fmt": "predict",
  "concepts": ["run-order"],
  "assumes": ["cout", "insertion-operator", "string-literal", "statement"],
  "prompt": "Two statements this time. What will the screen show? Take a guess first. A wrong guess teaches just as much.",
  "code": ["std::cout << \"Open\";", "std::cout << \"Late\";"],
  "options": [
    {
      "text": "Open, then Late on a new line",
      "why": "Many people expect this. The order is right, but C++ does not start a new line by itself. Where does the second text land?"
    },
    {"text": "OpenLate", "ok": true},
    {"text": "LateOpen", "why": "The computer works from the top line down, so Open is sent first. What comes right after it?"},
    {"text": "Late", "why": "Both lines run. The second one does not wipe the first; it adds to it. So what do you see in the end?"}
  ],
  "why": "Yes. Top line first, then the next, with no space or new line unless you ask for one. The next item shows how to ask.",
  "hints": [
    "Pretend you are the computer. Do line 1 completely, then line 2.",
    "The screen shows exactly what sits between the quotes. Is there a space or a new line in there?",
    "`std::cout << \"Tea\";` and then `std::cout << \"pot\";` would show Teapot."
  ],
  "run": {"stdout": "OpenLate"}
}
```

```json
{
  "id": "cpp_beg_03",
  "fmt": "fill_gap",
  "concepts": ["newline", "semicolon"],
  "assumes": ["cout", "insertion-operator", "string-literal"],
  "prompt": "To move to the next line, put \\n inside the quotes. It is a backslash and a small n, short for new line. It is not shown; it only moves you down.\nFill the two gaps, so this shows Lights on and then moves to a new line.",
  "code": ["std::cout << \"Lights on[[1]]\"[[2]]"],
  "blanks": [
    {
      "accept": ["\\n"],
      "label": "new line mark",
      "raw": true,
      "wrong": [
        {"input": "/n", "say": "So close. The slash leans the other way: a backslash goes from top left to bottom right."},
        {"input": "n", "say": "A plain n would be shown as the letter n. Put a backslash in front to give it its special meaning."},
        {"input": "\\N", "say": "The backslash is right. Now a small n, not a capital one."},
        {"input": "\\", "say": "Good start. The backslash needs its letter: n, for new line."}
      ],
      "miss": "This gap needs the two characters that mean new line: a backslash, then a small n."
    },
    {
      "accept": [";"],
      "label": "end mark",
      "wrong": [
        {"input": ":", "say": "That is a colon, two dots. The end of a statement is a dot above a comma."},
        {"input": [".", ","], "say": "Good thinking: a sentence would end that way. C++ uses another mark for it, the semicolon."}
      ],
      "miss": "This gap is the end of the statement. Which mark closes every statement?"
    }
  ],
  "why": "Right. The next thing printed will start on a fresh line, because you asked for it.",
  "hints": [
    "Gap 1 is inside the quotes, gap 2 is at the very end of the line.",
    "New line is a backslash followed by n. A statement always ends with the same mark.",
    "`std::cout << \"Closed\\n\";` shows Closed and moves down. Look at what sits just before the last quote mark, and just after it."
  ],
  "run": {"stdout": "Lights on\n"}
}
```

### 2.5 Page 2, before item 4: `cpp_beg_r2`

```text
# A VARIABLE IS A LABELLED BOX

  Programs need to remember things: how
  many cars came in, how many are done.
  Each fact goes into a variable.

  Picture a box with a label on the front
  and room for one thing inside.

      int van_total = 6;

      int         what kind of thing fits
      van_total   the label
      =           put in the box
      6           the thing inside
      ;           the end

  int is short for integer, a whole
  number: 0, 7, 250 or -3. The kind of
  thing a box holds is called its type.
  The label is also called the name.

  In maths, = says two things are equal.
  Here it is an action: put the value on
  the right into the box on the left.

  You choose the name, with a few rules:

      letters, digits, _ (underscore)
      no spaces, no digit at the start
      Van and van are different boxes

  Before a C++ program runs, a tool
  called the compiler reads all of it. If
  a piece is missing, it stops and points
  close to the spot. That happens to
  every programmer. It is there to help
  you.
```

### 2.6 Items 4-6

```json
{
  "id": "cpp_beg_04",
  "fmt": "type_along",
  "concepts": ["variable", "int"],
  "assumes": ["initialisation", "name", "semicolon", "type"],
  "prompt": "Make your first box. Type this line, and read what each piece does as you go.",
  "steps": [
    {
      "line": "int door_count = 2;",
      "parts": [
        ["int", "the type: this box holds a whole number"],
        ["door_count", "the name, so you can find the box again"],
        ["=", "put the value on the right into the box"],
        ["2", "the value that goes in"],
        [";", "the end of the statement"]
      ]
    }
  ],
  "coach": [
    ["^\\s*I(nt|NT)\\b", "The type is written in small letters: int."],
    ["door\\s+count|door-count", "A name is one word, with no space or dash. The underscore _ joins the two parts: door_count."],
    ["==", "Just one = here. One = puts a value in the box."],
    ["\"|=\\s*[Tt]wo\\b", "Write the number as a plain digit, with no quote marks."],
    ["^\\s*int\\s+door_count\\s*=\\s*2\\s*$", "Everything is there except the end of the statement."]
  ],
  "miss": "Compare your line with the one above, one piece at a time, from the left.",
  "why": "You made a variable. From this line on, door_count means 2 in the program.",
  "hints": [
    "Five pieces: the type, the name, =, the value, and the end mark.",
    "On most keyboards the underscore _ is on the dash key: hold Shift.",
    "`int window_count = 9;` makes another box. The shape is the same; only the name and the value change."
  ],
  "run": {"post": ["std::cout << door_count;"], "stdout": "2"}
}
```

```json
{
  "id": "cpp_beg_05",
  "fmt": "spot_mistake",
  "concepts": ["compiler", "semicolon"],
  "assumes": ["variable", "int", "initialisation", "name", "type"],
  "prompt": "You are the compiler now. Two of these lines are fine and one has a mistake. Type the number of the line with the mistake.",
  "code": ["int lift_count = 3;", "int tool_count = 12", "int van_count = 1;"],
  "target": "line",
  "answer": 2,
  "fix": "int tool_count = 12;",
  "whys": [
    "Line 1 has all five pieces: type, name, =, value and the end mark. Look for a line where one of the five is missing.",
    null,
    "Line 3 is complete. It is short only because the number is short. Count the pieces in each line, up to the last one."
  ],
  "why": "Good eye. Line 2 has no semicolon, so the compiler thinks the statement is still going. It often points at the line after, so when a message looks odd, check the line above it.",
  "hints": [
    "Do not look at the numbers or the names. Look at the shape of each line.",
    "Each line needs five pieces: type, name, =, value, end mark.",
    "In `int fan_count = 4` the last piece is missing. One line above has the same problem."
  ],
  "run": {"post": ["std::cout << tool_count;"], "stdout": "12"}
}
```

```json
{
  "id": "cpp_beg_06",
  "fmt": "fill_gap",
  "concepts": ["int", "initialisation"],
  "assumes": ["variable", "name", "type"],
  "prompt": "The car has 5 seats, a whole number. Fill the gaps to make the box and put 5 in it.",
  "code": ["[[1]] seat_count [[2]] 5;"],
  "blanks": [
    {
      "accept": ["int", "long", "short", "unsigned", "unsigned int", "long long", "auto", "signed", "long int", "unsigned long", "long long int", "short int", "signed int", "const int", "int const"],
      "label": "the type",
      "wrong": [
        {"input": ["Int", "INT"], "say": "Right word. Write it in small letters."},
        {"input": ["integer", "Integer", "number", "whole"], "say": "Right idea. C++ uses the short form of integer, three letters long."},
        {
          "input": ["box", "variable", "var", "let"],
          "say": "It is a box, yes. But C++ wants to know what kind of thing goes in. Which type holds whole numbers?"
        },
        {"input": ["std::cout", "cout"], "say": "That one shows things on the screen. Here you are making a box, so start with its type."}
      ],
      "miss": "Gap 1 is the type: what kind of thing fits in the box. Here it is a whole number."
    },
    {
      "accept": ["="],
      "label": "the sign that fills the box",
      "wrong": [
        {"input": "==", "say": "One = is enough. One = puts the value in. Two together ask a question, and you will meet that later."},
        {"input": [":", "<<", "<-"], "say": "Good thinking: something goes into the box. C++ writes that with the sign you know from maths."},
        {"input": ["is", "equals"], "say": "Said out loud, yes. In C++ it is one sign on your keyboard."}
      ],
      "miss": "Gap 2 puts the 5 into the box. Which sign did that in the lines you saw before?"
    }
  ],
  "why": "Exactly. Say it like this: make a whole-number box called seat_count and put 5 in it.",
  "hints": [
    "Gap 1 says what fits in the box. Gap 2 puts the value in.",
    "The type for whole numbers has three letters. The sign in the middle is an action, not a fact.",
    "`int mirror_count = 3;` has both missing pieces, in the same places."
  ],
  "run": {"post": ["std::cout << seat_count;"], "stdout": "5"}
}
```

### 2.7 Page 3, before item 7: `cpp_beg_r3`

```text
# USING THE BOX

  To use what is in a box, write its name
  without quote marks.

      int key_total = 4;
      std::cout << key_total;   // 4

  With quote marks it is only text, and
  you would see the word key_total
  instead.

  See the // above? It starts a comment,
  a note for people. The computer skips
  everything after it on that line. Here,
  comments show you the result.

  You can put a new value in the same
  box:

      key_total = 9;

  No int this time, because the box
  exists already. There is room for one
  thing, so 9 goes in and the old 4 is
  gone.

  The right side is always worked out
  first:

      key_total = key_total + 1;

  Read the box (9), add 1, put the answer
  (10) back in. + adds, - takes away and
  * multiplies.
```

### 2.8 Items 7-8

```json
{
  "id": "cpp_beg_07",
  "fmt": "predict",
  "concepts": ["variable-use", "string-literal"],
  "assumes": ["variable", "cout", "insertion-operator", "initialisation"],
  "prompt": "Look closely at the second line. What will the screen show?",
  "code": ["int lift_count = 3;", "std::cout << \"lift_count\";"],
  "options": [
    {"text": "3", "why": "It would be 3 without the quote marks. With them, C++ does not look in the box. It treats what is inside as plain text."},
    {"text": "lift_count", "ok": true},
    {
      "text": "\"lift_count\", quote marks included",
      "why": "Nearly. The quote marks only say where the text starts and stops. They never reach the screen."
    },
    {"text": "Nothing", "why": "Something does show. std::cout sends whatever follows << to the screen, and here that is text."}
  ],
  "why": "Yes. Quote marks mean: show these letters. No quote marks means: look in the box. Mixing them up is a very common slip.",
  "hints": [
    "Is lift_count on line 2 the name of a box, or is it text?",
    "Anything between double quotes is shown letter by letter.",
    "`std::cout << \"key\";` shows key, even when there is a box called key."
  ],
  "run": {"stdout": "lift_count"}
}
```

```json
{
  "id": "cpp_beg_08",
  "fmt": "predict",
  "concepts": ["assignment", "arithmetic-operator"],
  "assumes": ["run-order", "variable-use", "initialisation", "cout", "insertion-operator"],
  "prompt": "Follow the box line by line. Type what the screen shows at the end.",
  "code": ["int cars = 2;", "cars = 5;", "cars = cars + 1;", "std::cout << cars;"],
  "expect": "6",
  "wrong": [
    {
      "input": "2",
      "say": "2 was the first value. Line 2 put something else in, and there is room for only one thing. What is in the box after line 2?"
    },
    {"input": "5", "say": "Right up to line 2. Line 3 changes the box once more: read it, add 1, put the answer back."},
    {"input": "3", "say": "You added 1 to the first value. By the time line 3 runs, line 2 has already replaced it."},
    {"input": ["7", "8"], "say": "It looks as if you added the 2 and the 5. The box does not collect values. Each new one replaces the old one."},
    {"input": "1", "say": "Line 3 does more than put 1 in. It reads the box first, then adds 1 to what it finds."},
    {"input": "cars", "say": "There are no quote marks around cars on line 4, so C++ looks in the box. What is in there?"},
    {"input": ["cars = 6", "cars = 6;", "cars=6", "cars=6;", "cars: 6", "cars 6", "6 cars"], "say": "You followed the box all the way. The screen shows only what is inside it, never its name."},
    {"input": "6;", "say": "The semicolon ends the statement in the code. It never reaches the screen, so leave it out."},
    {"input": ["error", "Error", "an error", "error message", "an error message", "An error message", "nothing", "Nothing"], "say": "C++ can read all four lines. A box may get a new value as often as you like. What is in it at the end?"},
    {"input": ["six", "Six"], "say": "Write it the way the screen shows it: with a digit, not as a word."},
    {"input": ["5+1", "5 + 1", "51", "cars + 1", "cars+1"], "say": "The adding is done before the box is filled, so one number comes out. Which one?"},
    {
      "input": ["256", "2 5 6", "2, 5, 6", "2,5,6"],
      "say": "You followed every step correctly. But only the last line prints, and it prints once. What is in the box by then?"
    }
  ],
  "miss": "Take some paper and draw one box. After each line, cross out the old number and write the new one. What is left?",
  "why": "Yes: 2, then 5, then 6. Following values line by line is called tracing, and you will use it every day.",
  "hints": [
    "Draw one box on paper. Update it after every line.",
    "The box holds one value. On line 3, do the right side first, then put the answer back in.",
    "With `int fans = 1;` then `fans = 8;` then `fans = fans + 1;` the box ends up holding 9."
  ],
  "run": {"stdout": "6"}
}
```

### 2.9 Page 4, before item 9: `cpp_beg_r4`

```text
# READING A TASK

  From here on you get tasks in words. A
  few words come back again and again.

      declare      make a new box: write
                   its type and its name
      named        use exactly this name
      initialize   put the first value
                   in, on the same line
      print        show it on the screen
      given int x  the box x is there
                   already: do not make
                   it again

  Read this task and find the pieces:

  Declare an int variable named
  mirror_count and initialize it to 5.

      int            the type
      mirror_count   the name
      = 5            the first value
      ;              you add this one

      int mirror_count = 5;

  The task never mentions the semicolon.
  It trusts you to add it.
```

### 2.10 Items 9-10

```json
{
  "id": "cpp_beg_09",
  "fmt": "choose",
  "concepts": ["task-words", "name"],
  "assumes": ["int", "initialisation", "string-literal", "type", "declaration"],
  "prompt": "The task says: Declare an int variable named car_count and initialize it to 6.\nWhich line does that?",
  "options": [
    {"text": "car_count int = 6;", "why": "All the right pieces, in another order. C++ wants the type first, then the name."},
    {
      "text": "int car_count = \"6\";",
      "why": "The quote marks turn 6 into text, and an int box holds only whole numbers. How do you write a plain number?"
    },
    {"text": "int car_count = 6;", "ok": true},
    {"text": "int 6 = car_count;", "why": "= moves the right side into the left side. So the box has to be on the left and the value on the right."}
  ],
  "why": "Yes. Type, name, =, value, semicolon. Next you write one yourself, and you have seen every piece of it.",
  "hints": [
    "Find the type in the task first. It is the first thing in the line.",
    "The order is type, name, =, value, semicolon. Numbers have no quote marks.",
    "Declare an int variable named fan_count and initialize it to 2 becomes `int fan_count = 2;`."
  ],
  "run": {"post": ["std::cout << car_count;"], "stdout": "6"}
}
```

```json
{
  "id": "cpp_beg_10",
  "fmt": "write",
  "concepts": ["task-words"],
  "assumes": ["int", "name", "initialisation", "semicolon", "type", "declaration"],
  "q": {
    "id": "cpp_beg_10",
    "prompt": "Your turn, with no help on the line. Declare an int variable named tire_count and initialize it to 8.\nThis time Enter only starts a new line, because real code can have many. When you are done, press CHECK or Ctrl+Enter.",
    "ctx": {"kind": "fn", "sig": "void _q()"},
    "assertion": {
      "type": "pattern",
      "structure": "int tire_count = 8;",
      "structure_alts": [],
      "required": [],
      "forbidden": ["'"],
      "decl_types": {"tire_count": {"type": "int", "deduce": "int prvalue"}},
      "init": {},
      "counts": {},
      "free_names": []
    },
    "hints": [
      "Read the task again and pick out three things: the type, the name, the value.",
      "The order is type, name, =, value, semicolon. The task does not mention the semicolon, but C++ needs it.",
      "`int belt_count = 3;` does the same job for another box. Change the name and the value."
    ]
  },
  "coach": [
    ["[“”‘’；]", "Your keyboard typed a curly quote or a wide semicolon. This task needs no quotes, and the semicolon is the plain one."],
    ["^\\s*//[^\\n]*\\s*$", "Everything after // is a note that the computer skips. Take the // away and your line counts."],
    ["\\bmain\\s*\\(", "Good, that is what a full program looks like. Here, type only the line inside the braces."],
    ["^\\s*int\\s+tire_count\\s*=\\s*8\\s*;\\s*\\S", "Your first line is right. Send only that line."],
    ["==", "One = is enough. One = puts the value in the box."],
    ["[\"']\\s*8|8\\s*[\"']", "8 is a number, so it needs no quote marks. An int box holds whole numbers, not text."],
    ["[\"']", "No quote marks in this line. Only text gets them, never a type or a name."],
    [
      "^\\s*tire_count\\s*=\\s*8\\s*;?\\s*$",
      "The name and the value are right. But the box does not exist yet, so start the line with its type. Which type holds whole numbers?"
    ],
    ["^\\s*tire_count\\s*=", "The box does not exist yet, so start the line with its type. Then check the value."],
    ["^\\s*tire_count\\b", "The type comes first, then the name. What is the type in this task?"],
    ["^\\s*(declare|Declare)\\b", "The task says declare, but that word is for you, not for the compiler. Start with the type."],
    [
      "^\\s*(Int|INT|integer|Integer|number|let|var)\\b",
      "The line starts with the type, and C++ spells this one int, in small letters."
    ],
    ["^\\s*(double|float|long|short|char|bool)\\b", "That is a real type, but the task asks for an int."],
    ["^\\s*int\\s*=", "The type is in the right place. The name is missing. What name does the task give?"],
    ["^\\s*(?:int\\s+\\d|\\d+\\s*=)", "The box goes on the left of = and the value on the right. Turn them around."],
    ["^\\s*int\\s+tire(\\s+|-)count", "A name cannot have a space or a dash in it. Join the two words with an underscore, as the task does."],
    [
      "^\\s*int\\s+tire_count\\s*;?\\s*$",
      "You made the box, but you have not put a value in it. The task also says initialize: put the first value in, on the same line."
    ],
    ["^\\s*int\\s+tire_count\\s*;", "Close. The task wants one statement: make the box and put the value in on the same line."],
    ["^\\s*int\\s+tire_count\\s+\\d", "The sign that puts the value in the box is missing: ="],
    ["^\\s*int\\s+(?!tire_count\\b)[A-Za-z_]", "Check the name. It has to match the task letter for letter, small letters and underscore included."],
    ["^\\s*int\\s+tire_count\\s*:", "Good order. The sign between the name and the value is =, not a colon."],
    ["=\\s*(?!int\\b)[A-Za-z]", "Write the number with a digit."],
    ["[:,.]\\s*$", "Look at the very last mark. A statement ends with a semicolon, the dot above a comma."],
    ["^\\s*int\\s+tire_count\\s*=\\s*(?!8\\s*;)-?\\d[\\w.]*\\s*;", "The shape is right. Check the value: copy the whole number from the task."],
    ["^\\s*int\\s+tire_count\\s*=\\s*8\\s*$", "Nearly there. One mark is missing at the very end. What closes every statement?"]
  ],
  "miss": "Not yet. Use this pattern and fill it from left to right: type name = value;",
  "why": "You wrote C++ from a plain sentence, with no help. The next tier starts with a task just like this one."
}
```

### 2.11 Checks that this tier does its job

| Id | Requirement | Acceptance check |
|---|---|---|
| L-50 | Enter changes its meaning at the first `write` item, and the learner is told. Item 10 of every track ends its prompt with the two sentences of `cpp_beg_10` ("This time Enter only starts a new line ... press CHECK or Ctrl+Enter."). The first core question repeats it for RUN and SUBMIT (`ENGINEERING.md` E36). | Lint on the 7 prompts; browser test on item 10 and on `cpp_intro_01`. |
| L-17 | `cpp_intro_01` differs from item 10 only in name and value. | Replace `tire_count` with `bay_count` and `8` with `4` in the item 10 key; the result is the `cpp_intro_01` key. |
| L-18 | Every wrong answer to a beginner `write` item gets coach text. | Run the list in 2.12 and compare. Python: `tests/coach_rows/python.json`, run by `tests/beginner_python.py`. SQL: `tests/coach_rows/sql.json`, run by `tests/beginner_sql.py`. JavaScript: `tests/coach_rows/javascript.json`, run by `tests/beginner_javascript.mjs`. Rust: `tests/coach_rows/rust.json`, run by `tests/beginner_rust.py`. CUDA: `tests/coach_rows/cuda.json`, run by `tests/beginner_cuda.mjs`. HIP: `tests/coach_rows/hip.json`, run by `tests/beginner_hip.mjs`. |
| L-19 | Item 10 accepts all six `qa.accept` spellings of `cpp_intro_01`, renamed. | `pattern_qa`-style loop. |
| L-20 | At least 4 of 5 people who have never coded finish the tier alone, then answer `cpp_intro_01` in at most 2 tries. | A hallway test before release, notes in the PR. If it was not done, the release notes say so. |

### 2.12 Item 10: what each wrong answer gets

I ran these through `CppEngine` at the base commit and through the `coach` list above. All of them fail the grade, so the coach text is what the learner sees. Accepted: `int tire_count = 8;`, `int tire_count=8;`, `int tire_count{8};`, `int tire_count(8);`, `int tire_count = {8};`, `auto tire_count = 8;`, `int tire_count = 8;;`. The engine also accepts `const int tire_count = 8;` and `int tire_count = 4 + 4;`, which is fine here.

| Typed | Coach text |
|---|---|
| `int tire_count = 8` | Nearly there. One mark is missing at the very end. What closes every statement? |
| `int tire_count;` | You made the box, but you have not put a value in it. The task also says initialize: put the first value in, on the same line. |
| `tire_count = 8;` | The name and the value are right. But the box does not exist yet, so start the line with its type. Which type holds whole numbers? |
| `int = 8;` | The type is in the right place. The name is missing. What name does the task give? |
| `int tire_count = "8";` | 8 is a number, so it needs no quote marks. An int box holds whole numbers, not text. |
| `int Tire_Count = 8;` | Check the name. It has to match the task letter for letter, small letters and underscore included. |
| `int tirecount = 8;` | Check the name. It has to match the task letter for letter, small letters and underscore included. |
| `int tire count = 8;` | A name cannot have a space or a dash in it. Join the two words with an underscore, as the task does. |
| `int tire-count = 8;` | A name cannot have a space or a dash in it. Join the two words with an underscore, as the task does. |
| `Int tire_count = 8;` | The line starts with the type, and C++ spells this one int, in small letters. |
| `integer tire_count = 8;` | The line starts with the type, and C++ spells this one int, in small letters. |
| `int tire_count == 8;` | One = is enough. One = puts the value in the box. |
| `int 8 = tire_count;` | The box goes on the left of = and the value on the right. Turn them around. |
| `8 = tire_count;` | The box goes on the left of = and the value on the right. Turn them around. |
| `double tire_count = 8;` | That is a real type, but the task asks for an int. |
| `int tire_count = 4;` | The shape is right. Check the value: copy the whole number from the task. |
| `int tire_count = 8.0;` | The shape is right. Check the value: copy the whole number from the task. |
| `int tire_count: 8;` | Good order. The sign between the name and the value is =, not a colon. |
| `int tire_count = 8:` | Look at the very last mark. A statement ends with a semicolon, the dot above a comma. |
| `tire_count int = 8;` | The type comes first, then the name. What is the type in this task? |
| `tire_count: int = 8;` | The type comes first, then the name. What is the type in this task? |
| `int tire_count = eight;` | Write the number with a digit. |
| `int car_count = 6;` | Check the name. It has to match the task letter for letter, small letters and underscore included. |
| `int tire_count; tire_count = 8;` | Close. The task wants one statement: make the box and put the value in on the same line. |
| `let tire_count = 8;` | The line starts with the type, and C++ spells this one int, in small letters. |
| `declare int tire_count = 8;` | The task says declare, but that word is for you, not for the compiler. Start with the type. |
| `// int tire_count = 8;` | Everything after // is a note that the computer skips. Take the // away and your line counts. |
| `int “tire_count” = 8;` | Your keyboard typed a curly quote or a wide semicolon. This task needs no quotes, and the semicolon is the plain one. |
| `int tire_count = 8；` | Your keyboard typed a curly quote or a wide semicolon. This task needs no quotes, and the semicolon is the plain one. |
| `std::cout << 8;` | (else) Not yet. Use this pattern and fill it from left to right: type name = value; |
| `8` | (else) Not yet. Use this pattern and fill it from left to right: type name = value; |
| `8;` | (else) Not yet. Use this pattern and fill it from left to right: type name = value; |
| `tire_count` | The type comes first, then the name. What is the type in this task? |
| `int tire_count 8;` | The sign that puts the value in the box is missing: = |
| `int main() { int tire_count = 8; }` | Good, that is what a full program looks like. Here, type only the line inside the braces. |
| `tire_count = 4;` | The box does not exist yet, so start the line with its type. Then check the value. |
| `int tire_count = 8;\nstd::cout << tire_count;` | Your first line is right. Send only that line. |
| `int tire_count = 8\nstd::cout << tire_count;` | (else) Not yet. Use this pattern and fill it from left to right: type name = value; |
| `int tire_count = ;` | (else) Not yet. Use this pattern and fill it from left to right: type name = value; |
| `int tire_count = 80;` | The shape is right. Check the value: copy the whole number from the task. |
| `int tire_count = '8';` | 8 is a number, so it needs no quote marks. An int box holds whole numbers, not text. |
| `int 'tire_count' = 8;` | No quote marks in this line. Only text gets them, never a type or a name. |
| `int tire_count = 6` | (else) Not yet. Use this pattern and fill it from left to right: type name = value; |
| `int tire_count = {8;` | (else) Not yet. Use this pattern and fill it from left to right: type name = value; |
| `int tire_count = = 8;` | (else) Not yet. Use this pattern and fill it from left to right: type name = value; |
| `int tire_count = int 8;` | (else) Not yet. Use this pattern and fill it from left to right: type name = value; |
| `string tire_count = 6;` | (else) Not yet. Use this pattern and fill it from left to right: type name = value; |
| `// tires\nint tire_count = 6;` | (else) Not yet. Use this pattern and fill it from left to right: type name = value; |

I also checked every code line, option, filled gap and hint of section 2 against all 50 C++ core questions and against item 10: none passes.

---

## 3. The other six tracks

Where an idea is the same as in C++, the id is the same (`run-order`, `name`, `variable-use`). Concept ids are bare inside their track (`thread`) and written `cuda:thread` from outside.

Same shape as C++: pages between items, formats from guided to `write`, item 10 worded like the first Introductory question. "Answer" is the accepted answer, or the right choice. Authors expand each row into the 2.2 fields, using section 2 as the model for pieces, feedback and hints.

In SQL items 1, 3 and 7 the small table is drawn in `code` lines and captioned "a small table we made up for this page", because the real database has no `tools` table. A gap that is a lone quote mark uses `raw` (L-15).

Rules for all six:

| Id | Requirement | Acceptance check |
|---|---|---|
| L-21 | Rows below are binding for concept, format and order. Wording, names and numbers may change if the leak check forces it. | Review against this section. |
| L-22 | Items are written for the track's own language, not translated from C++. Each track has at least one item on the slip that is typical for it (marked T). | Review. |
| L-23 | Item 10 of each track, with name and value swapped, answers that track's first core question, or stops one new idea short of it (SQL: `*`; Rust: `true`; CUDA: a second parameter; HIP: see 3.6). | Review; the named gap is taught in item 5 or in the Introductory lesson. |

### 3.1 Python (`py_beg_*`, bare ids)

Concepts, in order: `program`, `run-order`, `print`, `string-literal` (quotes), `line-end` (one instruction per line, no end mark), `variable`, `initialisation` (`=` as an action), `name`, `variable-use`, `number` (whole numbers, no quotes), `assignment`, `arithmetic-operator`, `text-vs-number`, `error-message` (Python stops and names the line), `comment` (aware), `task-words` (define, set, assign, store, print).

| Page | Before | Outline |
|---|---|---|
| 1 What a program is | 1 | a list of instructions, top to bottom; `print('Lights on')` in labelled pieces; the brackets hold what you hand over; when Python cannot read a line it stops, prints an error message and names the line |
| 2 A variable is a labelled box | 4 | `van_total = 6`; `=` is an action; naming rules; room for one thing; no type to write, Python looks at the value |
| 3 Using the box | 7 | name without quotes; new value replaces old; right side first; `#` notes |
| 4 Reading a task | 9 | define, set, assign and store all mean `name = value`; print means `print(...)` |

| Item | Format | Concept | Task, and answer |
|---|---|---|---|
| 1 | type_along | print, string-literal | `print('Hello, garage!')` |
| 2 | predict (choose) | run-order | `print('Open')` then `print('Late')`. Answer: Open and Late on two lines. T: unlike C++, `print` moves down by itself. |
| 3 | fill_gap | print | `print[[1]]'Lights on'[[2]]`. Answer: `(` and `)` |
| 4 | type_along | variable, initialisation | `door_count = 2` |
| 5 | spot_mistake | string-literal, error-message | `bay = 3` / `shop_city = 'Reno` / `van = 1`. Answer: line 2, the closing quote is missing |
| 6 | fill_gap | initialisation, number | Put the whole number 5 in: `seat_count [[1]] [[2]]`. Answer: `=`, `5`. T: `'5'` gets "that is text" |
| 7 | predict (choose) | variable-use, string-literal | `cars = 3` then `print('cars')`. Answer: cars |
| 8 | predict (type) | assignment, arithmetic-operator | `cars = 2`, `cars = 5`, `cars = cars + 1`, `print(cars)`. Answer: `6` |
| 9 | choose | text-vs-number, task-words | "Set lift_count to the number 7." Answer: `lift_count = 7`, not `'7'`, not `7 = lift_count`, not `lift count = 7` |
| 10 | write | task-words, name | "Define a variable tire_brand and set it to 'Apex'." Answer: `tire_brand = 'Apex'` |

### 3.2 SQL (`sql_beg_*`, bare ids)

Concepts: `table` (a grid of facts), `row`, `column`, `query` (a question that gets a table back), `select`, `from`, `star`, `keywords` (fixed words; capitals are a habit, not a rule), `clause-order`, `where`, `equals`, `string-literal` (single quotes, exact capitals), `number`, `schema` (the `schema` command lists tables and columns), `semicolon` (aware), `task-words` (select, all columns, find, return).

| Page | Before | Outline |
|---|---|---|
| 1 A table is a grid | 1 | a three-row `tools` table drawn in the terminal, captioned as made up; row = one thing, column = one fact about each thing |
| 2 Asking for columns | 2 | `SELECT name FROM tools;` in labelled pieces; `*` means every column; SELECT comes before FROM; the answer is a table too; type `schema` to see the real tables, which are others than `tools` |
| 3 Keeping some rows | 7 | `WHERE` comes last, as a yes/no test on every row; text in single quotes, numbers bare |
| 4 Reading a task | 9 | which words name the table, the columns and the test |

| Item | Format | Concept | Task, and answer |
|---|---|---|---|
| 1 | choose | row, column (assumes table) | In the drawn table, what is one row? Answer: everything we know about one tool |
| 2 | type_along | select, from | `SELECT name FROM mechanics;` |
| 3 | predict (choose) | column, query | `SELECT price FROM tools;` on the drawn table. Answer: the three prices, one under another |
| 4 | fill_gap | select, from | `[[1]] status [[2]] work_orders;`. Answer: `SELECT`, `FROM`, any capitals |
| 5 | type_along | star | `SELECT * FROM mechanics;` |
| 6 | spot_mistake | keywords | Three whole queries: `SELECT make FROM vehicles;` / `SELECT phone FORM customers;` / `SELECT * FROM mechanics;`. Answer: line 2, FROM is misspelled. No WHERE yet: page 3 explains it |
| 7 | predict (type) | where, equals | How many rows of `tools` pass `WHERE price = 20`? Answer: `2` |
| 8 | fill_gap | where, string-literal (assumes clause-order) | `SELECT * FROM mechanics` / `WHERE specialty = [[1]]Brakes[[2]];`. Answer: `'`, `'`. T: capitals inside the quotes count |
| 9 | choose | number, task-words (assumes string-literal) | "Find all vehicles from the year 1998. Show all columns." Which test comes after `SELECT * FROM vehicles`? Answer: `WHERE year = 1998`, not `WHERE 1998`, not `WHERE year = '98'` |
| 10 | write | task-words | "Select only the model column from the vehicles table." Answer: `SELECT model FROM vehicles;`. `SELECT model make FROM vehicles;` is refused, though SQLite returns the same rows: the second name is a heading there, and the learner asked for two columns |

Checked in sqlite3 at the base commit: none of the queries in items 2, 4, 5, 8 and 10 returns the rows of any of the 50 SQL keys.

### 3.3 JavaScript (`js_beg_*`, bare ids)

Concepts: `program`, `run-order`, `console-log` (the dot: `log` belongs to `console`), `string-literal`, `line-end` (a semicolon is optional here), `variable`, `const`, `let`, `initialisation`, `name`, `variable-use`, `number`, `assignment`, `arithmetic-operator`, `text-vs-number`, `comment` (aware), `task-words`.

| Page | Before | Outline |
|---|---|---|
| 1 What a program is | 1 | instructions in order; `console.log('Lights on')` in labelled pieces |
| 2 A variable is a labelled box | 4 | `const van_total = 6`; `const` makes a box whose value stays; `let` one that may change; naming rules |
| 3 Using the box | 7 | name without quotes; `let` and a new value; right side first; `//` notes |
| 4 Reading a task | 9 | define, set, print; "is provided" means the box is there already |

| Item | Format | Concept | Task, and answer |
|---|---|---|---|
| 1 | type_along | console-log, string-literal | `console.log('Hello, garage!')` |
| 2 | predict (choose) | run-order | two `console.log` lines. Answer: two lines on the screen |
| 3 | fill_gap | console-log | `console.[[1]]('Lights on'[[2]]`. Answer: `log`, `)`. T: `print` gets "JavaScript has another word for it. It is on page 1, after the dot." |
| 4 | type_along | variable, const | `const door_count = 2` |
| 5 | spot_mistake | const, name | `const bays = 3` / `Const vans = 1` / `const lifts = 2`. Answer: line 2, the capital C |
| 6 | fill_gap | initialisation, number | `[[1]] seat_count = [[2]]`, five seats. Answer: `const`, `let` or `var`; `5`. Page 2 teaches the first two; `var` works, and item 10 and the exam take it too, so it is not a miss. |
| 7 | predict (choose) | variable-use, string-literal | `const cars = 3` then `console.log('cars')`. Answer: cars |
| 8 | predict (type) | assignment, arithmetic-operator (assumes let) | `let cars = 2`, `cars = 5`, `cars = cars + 1`, `console.log(cars)`. Answer: `6` |
| 9 | choose | let, const | "The number of open jobs changes all day." Which line starts it right? Answer: `let open_jobs = 4` |
| 10 | write | task-words | "Define a variable tire_brand and set it to 'Apex'." Answer: `const tire_brand = 'Apex'` (`let` and `var` too). Without one of them it is refused with a text of its own: the page would run it, but define means a new box |

### 3.4 Rust (`rs_beg_*`, bare ids)

Concepts: `program`, `run-order`, `println` (the `!`), `string-literal` (double quotes only), `semicolon`, `compiler`, `binding` (a variable), `let`, `name`, `placeholder` (`{}`), `immutable`, `mut`, `assignment`, `arithmetic-operator`, `i32`, `annotation` (`: i32`), `comment` (aware), `task-words` (bind = make a variable).

| Page | Before | Outline |
|---|---|---|
| 1 What a program is | 1 | instructions in order; `println!("Lights on");` in labelled pieces; the compiler reads first and explains well |
| 2 A variable is a labelled box | 4 | `let van_total = 6;`; Rust people say bind; once filled, the box is closed |
| 3 Boxes that change | 6 | `let mut`; new value replaces old; right side first; `{}` is a hole that the value drops into |
| 4 Reading a task | 9 | bind, mutable, of type; `let seats: i32 = 5;`; `i32` is a whole number |

| Item | Format | Concept | Task, and answer |
|---|---|---|---|
| 1 | type_along | println, string-literal | `println!("Hello, garage!");` |
| 2 | predict (choose) | run-order | two `println!` lines. Answer: two lines on the screen |
| 3 | fill_gap | println, semicolon | `println[[1]]("Lights on")[[2]]`. Answer: `!`, `;` |
| 4 | type_along | binding, let | `let door_count = 2;` |
| 5 | spot_mistake | println, compiler | `println!("Bay open");` / `println("Car is in");` / `println!("Bay closed");` (item 2 has the lines Open and Late, L-42). Answer: line 2. T: no `!` |
| 6 | fill_gap | immutable, mut | "Make a box that can change, then replace the 10 with 30." `let [[1]] fuel = 10;` / `fuel [[2]] 30;`. Answer: `mut`, `=`. `+=` gets "That adds 30 to the 10. The task says replace." |
| 7 | predict (choose) | placeholder | `let bays = 3;` then `println!("bays: {}", bays);`. Answer: bays: 3 |
| 8 | predict (type) | assignment, arithmetic-operator | `let mut cars = 2;`, `cars = 5;`, `cars = cars + 1;`, `println!("{}", cars);`. Answer: `6` |
| 9 | choose | i32, annotation | "Bind seats, of type i32, to 5." Answer: `let seats: i32 = 5;`, not `let i32 seats = 5;`, not `i32 seats = 5;` |
| 10 | write | task-words | "Bind a variable named spare_count to 8." Answer: `let spare_count = 8;` |

### 3.5 CUDA (`cuda_beg_*`, bare ids)

Assumes C++ Absolute Beginner and Introductory only: variables, arithmetic, functions, `void`, `for`. Pointers are **not** assumed: no C++ lesson up to Intermediate explains a raw pointer, and `cuda_intro_01` needs `float* out` (5.4). So this tier teaches it.

Concepts: `cpu-gpu`, `thread` (one worker), `same-code` (every worker runs the same function on its own piece), `data-row` (many numbers in a row, places counted from 0), `pointer` (`float* out` says where the row starts; `out[2]` is place 2), `host-device`, `kernel`, `global` (`__global__ void`), `block`, `grid`, `block-size` (`blockDim.x`), `thread-index`, `block-index`, `global-index`, `component` (the dot: `blockIdx.x` is the number called x in the small bundle `blockIdx`), `launch-read` (`<<<blocks, threads>>>`), `task-words` (kernel, launch, takes, empty body).

| Page | Before | Outline |
|---|---|---|
| 1 One fast worker, or thousands | 1 | CPU: a few very fast workers. GPU: thousands of slower ones. A thread is one worker; a kernel is the job card that all of them get |
| 2 A row of numbers | 2 | shelf places 0, 1, 2; `float*` as "where the shelf starts" (this `*` is not "multiply", which C++ page 3 taught; it belongs to the type); `out[2]`; a kernel in labelled pieces |
| 3 Teams | 6 | threads come in blocks, blocks make a grid. "Your normal program runs on the CPU, called the host. The GPU is called the device. One line on the host starts the kernel: `wash<<<4, 128>>>(out, n);`, 4 teams of 128." The launch line is read aloud; item 9 then uses other numbers |
| 4 Which one is mine? | 7 | "blockIdx is a small bundle of numbers. The dot picks one: `blockIdx.x` is the one called x. For a single row of data you only need x." Then: earlier teams times team size, plus my place in the team |

| Item | Format | Concept | Task, and answer |
|---|---|---|---|
| 1 | choose | cpu-gpu, same-code | Which job suits a GPU? Answer: make two million pixels brighter, each on its own |
| 2 | predict (type) | data-row, pointer | `out` starts a row holding 4, 7, 9, 1. What is `out[2]`? Answer: `9`. T: `7` means counting from 1 |
| 3 | type_along | pointer | `out[0] = 1.5f;` with the `f` labelled |
| 4 | type_along | kernel, global | `__global__ void warm_up() {}` |
| 5 | spot_mistake | global | `__global__ void fade() {}` / `_global_ void dim_all() {}` / `__global__ void glow() {}`. Answer: line 2, two underscores on each side |
| 6 | predict (type) | block, grid | 4 blocks of 128 threads. How many threads? Answer: `512` |
| 7 | predict (type) | global-index | "You are in block number 2, at place number 5 of that block. Each block has 128 threads. Blocks and places are counted from 0. Which place in the whole row is yours?" ("element" is not taught.) Answer: `261`. T: `133` means counting blocks from 1 |
| 8 | fill_gap | block-size, thread-index (assumes block-index, component) | `int spot = blockIdx.x * [[1]]` / `+ [[2]];`. Answer: `blockDim.x`, `threadIdx.x` |
| 9 | choose | launch-read, host-device | `polish<<<6, 256>>>(out, n);` is one line of the program on the host. What does it do? Answer: it starts polish on the device, with 6 blocks of 256 threads each. Not "6 threads", not "runs polish 6 times on the CPU" |
| 10 | write | kernel, task-words | "Declare a kernel named reset that takes int* data, with an empty body." Answer: `__global__ void reset(int* data) {}` |

### 3.6 HIP (`hip_beg_*`, bare ids)

GPU-from-zero again (F4), in AMD's words, assuming only C++ Absolute Beginner and Introductory. Numbers, names and questions differ from CUDA's. Page 1 opens with: "Been through CUDA? You know most of this. Type start hip beginner exam."

Concepts: `cpu-gpu`, `thread`, `same-code`, `data-row`, `pointer`, `hip-name` (HIP is AMD's C++ for GPUs; ROCm is its toolbox), `kernel`, `global`, `host-device`, `block`, `grid`, `block-size`, `grid-size` (`gridDim.x` counts the teams), `block-index`, `thread-index`, `component` (the dot, as in CUDA), `global-index`, `wave` (the hardware moves a block in groups, 64 threads on this track's GPU), `launch-read`, `task-words`.

| Page | Before | Outline |
|---|---|---|
| 1 A crew of thousands | 1 | CPU and GPU; thread; kernel; what HIP and ROCm are; a very small kernel in labelled pieces, because item 2 types one |
| 2 A row of numbers | 3 | as CUDA page 2, with temperatures of parked cars, the note on `*` included |
| 3 Blocks, the grid and waves | 5 | teams, all teams, and the groups of 64 that move in step, said to be a fact of this track's GPU, named on the page as AMD's Instinct MI300 (gfx942) (some other AMD GPUs have waves of 32); host and device, and the one line on the host that starts the kernel, with other names and numbers than CUDA page 3: `cool<<<3, 192>>>(temps, n);`, 3 teams of 192 |
| 4 Which one is mine? | 7 | the four names, `gridDim.x` with them (not on page 3: the dot is explained here); the dot, as on CUDA page 4; the index worked out for one thread, then as code |

| Item | Format | Concept | Task, and answer |
|---|---|---|---|
| 1 | choose | kernel, same-code | What is a kernel? Answer: one function that the GPU runs in many threads at once |
| 2 | type_along | kernel, global | `__global__ void warm_lights() {}` |
| 3 | predict (type) | data-row, pointer | `temps` starts a row holding 21, 19, 30, 24. What is `temps[3]`? Answer: `24` |
| 4 | fill_gap | global, pointer | `[[1]] void cool(float* temps) {` / `float first = temps[[[2]]]; }`, reading the first place. Answer: `__global__`, `0`. T: `1` gets "places start at 0" |
| 5 | predict (type) | block, grid | 6 blocks of 64 threads. How many threads? Answer: `384` |
| 6 | choose | host-device, launch-read | Which part runs on the CPU? Answer: the line that launches the kernel |
| 7 | spot_mistake | block-size, grid-size (assumes block-index, thread-index, component) | "Three facts for one thread. One line reads the wrong number." `int team = blockIdx.x;` / `int seat = threadIdx.x;` / `int team_size = gridDim.x;`. Answer: line 3, `gridDim` counts teams. It compiles, so it carries a signed `proof` (`ENGINEERING.md` E94) |
| 8 | fill_gap | global-index (assumes block-index, thread-index, component) | `int spot = [[1]] * blockDim.x` / `+ [[2]];`. Answer: `blockIdx.x`, `threadIdx.x` |
| 9 | predict (type) | wave | a block of 256 threads, waves of 64. How many waves? Answer: `4` |
| 10 | write | kernel, task-words | "Declare a kernel named park that takes int* slots, with an empty body." Answer: `__global__ void park(int* slots) {}` |

HIP Introductory starts with porting (`hipMalloc`, `HIP_CHECK`) and assumes CUDA Intermediate, which the unlock rule guarantees. The beginner tier therefore ends at a kernel, not at `hip_intro_01`. This is the one track where item 10 does not resemble the first core question. `tests/beginner_hip.mjs` checks instead that its key, with the names changed, is that of CUDA's item 10.

Checked with `CudaEngine`, `HipEngine` and `CppEngine` at the base commit: none of the full lines in 3.5 and 3.6 passes a CUDA, HIP or C++ core question.

---

## 4. The concept map

### 4.1 File and schema

`src/content/concepts.json`. This section owns the shape; `ENGINEERING.md` 4.3 only links here. It is a build and test input and is not shipped to the page.

```text
{ "v": 1,
  "reach": { ... 4.2 ... },
  "tracks": { "cpp": {
      "comparison": {
        "label": "comparison signs",
        "tier": "introductory",
        "taught": [
          { "kind": "lesson", "ref": "introductory#ASKING QUESTIONS", "probe": "at least 3: 3 itself counts" },
          { "kind": "book",   "ref": "beg.decisions", "probe": "A comparison puts a sign between two values" } ],
        "tokens": ["<", ">", "<=", ">="] } } },
  "assumes": { "cpp_intro_07": ["task-given", "bool", "comparison", ...] } }
```

| Field | Meaning |
|---|---|
| `tier` | the first tier where a place inside the terminal teaches it (page, item or lesson). Checked against `taught`, not trusted. When no such place exists yet: the tier it belongs to. |
| `taught` | every place that explains it: `page`, `beg` (an item: its prompt and named pieces; its `why` only for later items), `lesson` (tier and header, `introductory#TOP` for the text under the title), `book`. A lesson is what `concepts` prints. The examples below its `---` and the cheat sheet show, they do not explain, so they are no places. Nothing explains it: an empty list, or only the book. |
| `probe` | a text that must appear in that place, colour tags left out, line breaks read as spaces. It stops a map from claiming what the text does not say. It quotes the words that explain, at least two of them: a sign alone also stands in every example. Required on every entry; empty only for a book section whose text is not written yet. |
| `aware` | optional, `true`: a beginner concept that is explained and not tested (L-3), so K4 skips it. |
| `jargon` (top level) | word to concept id, the list K7 uses (7.3). A list of ids where the tracks explain the word under different ids; one of them is enough. |
| `tokens` | optional: code tokens that prove a key needs this concept (4.5, K5). A sign counts as a whole sign, and `<` and `>` only with a space on both sides. |
| `assumes` | per question or item: everything a learner must already know to read the prompt and write the answer. |

### 4.2 Reach: what counts as taught earlier

| Question in | May assume |
|---|---|
| any track, Absolute Beginner | earlier pages and items of that tier. **CUDA and HIP also:** C++ Absolute Beginner and Introductory |
| python, sql, javascript, rust, cpp, core tier T | that track's Absolute Beginner, and its core tiers up to T |
| cuda, core tier T | cuda as above, **and C++ up to Intermediate** (`TRACK_META.cuda.requires`) |
| hip, core tier T | hip as above, **CUDA up to Intermediate, and C++ up to Intermediate** |

The core rows matter. Example: `hip_intro_01` needs `sizeof`. The HIP Introductory lesson only says to use it; the CUDA Amateur lesson teaches it. Without the CUDA row the check would be red for a question that is fine.

### 4.3 What one concept is, and its name

| Id | Rule | Acceptance check |
|---|---|---|
| L-24 | One concept is one thing a learner can get wrong on its own, that can be explained in 150 words or fewer. If two ideas are always missed together, they are one. If a question can need one without the other, they are two. | Review. `<` and `<=` are one (`comparison`); using one bay too many (`off-by-one`) is another. |
| L-25 | Concepts are ideas, not questions or functions of a library, unless a key must contain that function (`accumulate`, `std-move`). | Review: every concept is assumed by a question or item, or is needed by a concept that is. |
| L-26 | Id: kebab-case, a noun, British spelling as in the book, 2-32 characters, no tier or track in it. Never renamed after release; a merge leaves an alias. | Lint `^[a-z][a-z0-9-]{1,31}$`. |
| L-27 | The id is also the glossary id, or an alias of a glossary entry. | Book spec B28. |
| L-28 | Written bare inside its track, `cpp:pointer` from another track. A specialization reuses the base track's id and never copies it, unless it has to teach the idea again: in its beginner tier, or because the base track teaches it only in a tier above the reach of 4.2 (`ceiling-division` is C++ Master, `stream` is CUDA Experienced). Its home in the CUDA or HIP book is a further `book` place on the same row, `"ref": "hip:intro.memory"` (B84). | Lint: no id exists in two of `cpp`, `cuda` and `hip`, except where a beginner tier must teach it again (`pointer`, `task-words`, `thread`, and the CUDA ids that the HIP beginner tier repeats) or the base track is out of reach (`byte`, `ceiling-division`; from CUDA to HIP the warp, stream, event and atomic ids); those are listed by name in the test. |
| L-29 | For a core question `assumes` lists 3-10 ids. It includes words used in the prompt, not only pieces of the answer. An idea that nothing in reach explains is never left out while there is room, also a basic one in a late tier; when ten are full, an id that is explained in reach leaves first, unless no other question lists it (L-25). | Lint and review; K5 for ideas with a token. |
| L-30 | A book section alone does not count as taught, because the book is optional and six tracks have none. It is a failure, not a notice. (C6 as adopted, README section 3.) | K1, with a concept whose only place is `book`. |

Expected size: C++ 224 ids (`BOOK-CPP.md` section 3), of which 145 are in the table below; other tracks 75-130 each (SQL has 76: JSON, upsert and STRICT tables are taught, but no question needs them, L-25).

### 4.4 The C++ list, beginner to master

The 145 concepts that the ten beginner items and the 50 core questions need. The book spec lists the other 79, which support the text. "Today" is my reading of the five C++ tier lessons at the base commit, before any audit work: **31 are explained nowhere** in them and 43 are thin.

| Tier (book chapter) | Concept ids: book section, first needed by. **Bold** = no lesson explains it today; *italic* = thin (used or named, not explained for a newcomer) |
|---|---|
| Absolute Beginner, 32 | `beg.program`: *program* (beg_01), *compiler* (beg_05), **run-order** + (beg_02)<br>`beg.printing`: *statement* (beg_01), *semicolon* (intro_01), *cout* (intro_03), *insertion-operator* (intro_03), *string-literal* (intro_03), *newline* (intro_03), *std-prefix* (intro_03)<br>`beg.first-program`: *comment* (beg_r3)<br>`beg.variables`: *variable* (beg_04), *type* (beg_04), *int* (intro_01), *name* (intro_01), *declaration* (intro_01), *initialisation* (intro_01), **variable-use** + (beg_07), **task-words** + (intro_01), **task-given** + (intro_04)<br>`beg.types`: double (intro_02), bool (intro_07), **char** (ama_10), *literal* (intro_02)<br>`beg.changing`: **assignment** (ama_09), **compound-assignment** (intro_08), **increment** (intro_08)<br>`beg.math`: *arithmetic-operator* (intro_05), **precedence** (int_10), **parentheses** (mas_01)<br>`beg.decisions`: **comparison** (intro_07), **equality** (mas_02) |
| Introductory, 19 | `intro.declarations`: const (intro_02), float (ama_08), *literal-suffix* (ama_05), **scientific-notation** (mas_04)<br>`intro.output`: output-chain (intro_04), **quote-kinds** (intro_04)<br>`intro.division`: integer-division (intro_09), type-conversion (intro_09), static-cast (intro_09)<br>`intro.logic`: **comparison-result** (intro_07)<br>`intro.branches`: conditional-operator (intro_10)<br>`intro.loops`: *for-loop* (intro_08), **loop-counter** (intro_08), *off-by-one* (intro_08), **running-total** (intro_08)<br>`intro.functions`: *function* (intro_05), *parameter* (intro_05), *return-value* (intro_05)<br>`intro.void`: void (intro_06) |
| Amateur, 25 | `ama.vectors`: vector (ama_01), *element-type* (ama_01), index (ama_09), brace-or-parenthesis (ama_01)<br>`ama.growing`: push-back (ama_02), **dot-operator** (ama_02), container-size (ama_07), size-t (ama_07)<br>`ama.strings`: std-string (ama_03), concatenation (ama_03), string-find (ama_10), npos (ama_10)<br>`ama.references`: *reference* (ama_02), pass-by-reference (ama_06), const-reference (ama_04)<br>`ama.range-for`: range-for (ama_04), **auto** (ama_04)<br>`ama.algorithms`: **iterator** (ama_08), **half-open-range** (ama_08), accumulate (ama_08), **std-max** (int_09)<br>`ama.pointers`: **pointer** (mas_08), *built-in-array* (mas_05), **pointer-indexing** (mas_09)<br>`ama.headers`: *header* (ama_08) |
| Intermediate, 22 | `int.structs`: struct (int_01), *data-member* (int_01), default-member-initialiser (int_01)<br>`int.member-functions`: *member-function* (int_03), const-member-function (int_03)<br>`int.classes`: class (int_02), access-control (int_02), constructor (int_02), member-initialiser-list (int_02)<br>`int.lifetime`: destructor (int_06), *raii* (int_06)<br>`int.grids`: **row-major** (int_05), *return-reference* (int_05)<br>`int.operators`: operator-overloading (int_04), non-member-function (int_04), *braced-return* (int_04)<br>`int.streams`: *ostream* (int_07), stream-operator (int_07)<br>`int.compound`: *this-pointer* (int_08), return-self (int_08)<br>`int.lambdas`: lambda (int_09), deduced-return-type (int_09) |
| Experienced, 24 | `exp.templates`: template (exp_01), type-parameter (exp_01)<br>`exp.class-templates`: *class-template* (exp_07), **value-initialisation** (exp_07), *std-array* (exp_09), non-type-parameter (exp_09), **inner-product** (exp_09)<br>`exp.heap`: **heap** (exp_02)<br>`exp.unique-ptr`: unique-ptr (exp_02), make-unique (exp_02), std-move (exp_03), move-only (exp_08)<br>`exp.move`: move-semantics (exp_03), moved-from (exp_03)<br>`exp.errors`: *noexcept* (exp_04)<br>`exp.move-constructor`: rvalue-reference (exp_04), move-constructor (exp_04)<br>`exp.shared-ptr`: shared-ptr (exp_05), make-shared (exp_05)<br>`exp.threads`: **thread** (exp_06), *mutex* (exp_06), lock-guard (exp_06)<br>`exp.transform`: capture-by-value (exp_10), transform (exp_10) |
| Master, 23 | `mas.constexpr`: constexpr (mas_01), **ceiling-division** (mas_01)<br>`mas.static-assert`: **byte** (mas_02), *sizeof* (mas_02), static-assert (mas_02)<br>`mas.type-traits`: *type-trait* (mas_03), if-constexpr (mas_04)<br>`mas.sfinae`: substitution-failure (mas_03), enable-if (mas_03)<br>`mas.alignment`: *alignment* (mas_05), alignas (mas_05)<br>`mas.flat-index`: horner-form (mas_06), chw-hwc (mas_06)<br>`mas.capacity`: capacity (mas_07), reserve (mas_07)<br>`mas.views`: string-view (mas_10), *std-count* (mas_10)<br>`mas.cache`: cache-line (mas_09), loop-order (mas_09)<br>`mas.simd`: simd (mas_08), vector-register (mas_08), intrinsic (mas_08), unaligned-load (mas_08) |

`concepts.json` has replaced this table as the record of today, and it is stricter: an idea that is only named, or only seen in code, has no place there. Of the ids above, the lessons and pages leave 55 without a place, among them `function`, `struct`, `for-loop`, `conditional-operator`, `reference` and `data-member`. Three ids left `assumes`, because their questions can be answered without them: `header` (`cpp_ama_08`), `npos` (`cpp_ama_10`) and `cache-line` (`cpp_mas_09`). Four of the other 79 joined, because a prompt or key needs them: `argument`, `function-call`, `block-scope`, `reallocation`.

So 12 beginner-level ideas and 19 later ones have no explanation in the terminal today. The beginner tier supplies five of the first group (`run-order`, `variable-use`, `task-words`, `task-given`, `assignment`) and gives 17 of the thin ones a proper explanation. The rest is the work list for the C++ audit (5.6 for Introductory, 5.7 for the later tiers).

### 4.5 The checks

`tests/concept_check.py` (E64) runs these. Each failure prints the question, the concept and the place that would fix it.

| Id | Check | Fails when |
|---|---|---|
| K1 | taught in reach | an assumed concept has no page, item or lesson place within the reach of 4.2 |
| K2 | places are real | a `ref` does not exist, or its text does not contain the `probe`. A `book` ref must be a section id in `book.json`, which lists all 60 from chunk 1; that the section's text holds the probe is a notice until `book.json` says `final: true` (B62) |
| K3 | order inside the beginner tier | an item needs a concept explained only on a later page or item |
| K4 | nothing taught for nothing | a beginner concept, not `aware`, is needed by no item or by no exam item |
| K5 | under-tagging | the key (or `expected_query`, `fallback_expected`) contains a token of a concept that the question does not list, for example `static_cast` without `static-cast`. Two concepts with one token: one of them is enough, also when only the listed one is in reach (`cuda:byte-count` answers for `sizeof` in a HIP question, although C++ explains it in Master). In CUDA and HIP a token of a base track counts only where that idea is out of reach; else each loop and dot would need an id. A question that lists 10 ids already (L-29) is not asked for an eleventh that is explained in reach. Text in quotes and comments are not code, and a number is one piece: the point in `0.5` is no `.` |
| K6 | complete | a core id, beginner item or pool item has no `assumes`; a count other than 350, 70 and 252 |
| K7 | words | a prompt or hint of an Introductory question uses a word from the jargon list (7.3) whose concept is not in its `assumes`, or no place in reach that explains the concept says the word; or an Introductory lesson uses such a word before the line that holds the `probe` of its concept (L-47). A word of 7.3 without its line in `jargon` is a broken map |

| Id | Requirement | Acceptance check |
|---|---|---|
| L-31 | K1-K7 are hard failures for a track from the merge of its audit chunk (`HARD` in the test). Before that they print a notice. A map that is broken is an error from the start: its shape, an id or a place that does not exist, L-26, L-28, L-29. The one exception is the book probe in K2, which waits for `final: true`. | CI log. |
| L-32 | The check has teeth. | Four mutations each turn it red: delete the ASKING QUESTIONS section; move page 3 after item 8; drop `static-cast` from `cpp_intro_09`; change a `probe` word in the lesson. The test makes them on copies in memory at every full run, with one more for each rule in the C++ part, and joint ones: C++ or CUDA forgets what a HIP question needs, a CUDA beginner item leans on C++ Amateur, a HIP one on CUDA; and in each of the seven tracks a lesson section is emptied, a line of `assumes` is missing, and an idea is not listed though the key has its token. |

### 4.6 Four ids this tier brought to the book's list

`BOOK-CPP.md` section 3 has them, with these homes.

| Id | Meaning | Home in the book |
|---|---|---|
| `run-order` | lines run from top to bottom, one at a time | `beg.program` |
| `variable-use` | a bare name means the value; with quote marks it is text | `beg.variables`, under "Quotes change everything" |
| `task-words` | named, initialize, print, define, "returns nothing" | `beg.variables`, a small box |
| `task-given` | "given int bay": it exists already, do not declare it | the same box |

`task-given` is not a detail: 14 of the 70 Introductory prompts say "given", "provided" or "already", and nothing explains it today.

### 4.7 Worked example: the ten Introductory C++ questions

```json
{
  "cpp_intro_01": ["task-words", "declaration", "variable", "type", "int", "name", "initialisation", "semicolon"],
  "cpp_intro_02": ["task-words", "declaration", "double", "const", "name", "initialisation", "literal", "semicolon"],
  "cpp_intro_03": ["task-words", "cout", "insertion-operator", "std-prefix", "string-literal", "newline", "semicolon"],
  "cpp_intro_04": ["task-given", "output-chain", "cout", "string-literal", "variable-use", "newline", "quote-kinds", "semicolon"],
  "cpp_intro_05": ["function", "parameter", "return-value", "int", "name", "variable-use", "arithmetic-operator"],
  "cpp_intro_06": ["function", "parameter", "void", "int", "cout", "output-chain", "string-literal", "variable-use", "newline"],
  "cpp_intro_07": ["task-given", "declaration", "bool", "comparison", "comparison-result", "initialisation"],
  "cpp_intro_08": ["task-given", "for-loop", "loop-counter", "comparison", "increment", "compound-assignment", "running-total", "off-by-one"],
  "cpp_intro_09": ["task-given", "declaration", "double", "integer-division", "type-conversion", "static-cast"],
  "cpp_intro_10": ["function", "parameter", "return-value", "conditional-operator", "comparison"]
}
```

What the map shows at once: `cpp_intro_05` is the first question about functions and needs three ideas that the lesson covers in two sentences; `cpp_intro_08` needs five loop ideas that rest on one line of code.

---

## 5. The audit of all 350 questions

### 5.1 The question behind the audit

For each question: **could a careful learner who has read everything in reach, and nothing else, know what is asked and write the answer?** Hints may help, but the answer must not depend on them, because a hint costs the learner's first-try record.

### 5.2 Rubric

| Severity | Meaning | Must be fixed |
|---|---|---|
| S0 | The answer needs something that is explained nowhere in reach. A sign or word that is **used in an example but never explained** is S0, in every tier. | Before release |
| S1 | It is explained, but only in passing, or the prompt uses an unexplained word or leaves out a fact (a table or column name). Most careful learners would lose a try. | Before release in the first two tiers; else listed with a reason |
| S2 | Clear enough; a hint or a word could be plainer. | Fixed when the text is touched anyway |
| ok | Nothing to do. | |

Steps per question, in this order:

1. Read only the prompt. Write down every word a newcomer may not know.
2. Read the key. Write down every sign, word and habit it needs (K5 finds the ones you forget).
3. Look each one up in reach: explained, thin, or missing. "Appears in an example" is missing.
4. Fill `assumes`. Give the severity.
5. Choose the smallest fix from 5.3 and write it in one line.
6. Read the three hints: does any of them bring in a new unexplained word?

### 5.3 Which fix for which problem

| Problem | Fix | Never |
|---|---|---|
| The idea is missing or thin in reach | **L**: add it to the tier lesson, before the first question that needs it | put the teaching in a hint |
| The idea belongs before the first tier | **B**: the beginner tier teaches it | |
| The prompt uses jargon, hides a needed fact, or packs several steps into one sentence | **P**: rewrite the prompt | change what is accepted |
| The learner is stuck in the middle, or a hint compares with a language they do not know | **H**: rewrite the hint | give the answer |
| Two untaught ideas in one question, and the lesson cannot carry them | **M**: move or replace the question. Last resort: it changes share codes | in v5.0.0 without the integrator |

| Id | Requirement | Acceptance check |
|---|---|---|
| L-33 | Fixes change prompts, hints and lessons only. Ids, order, tiers, keys, setup, `qa` cases and required names stay. | `tests/audit_check.py`: E96 (`tests/core_ids.sha256`), and `tests/core_answers.sha256`, one hash per question over everything but `prompt`, `hint`, `hints` and `coach`: assertion, `expected_query`, `setup`, `qa`, the hidden checks of `PYTHON_HIDDEN` and the JavaScript solutions. Taken before the audit, and equal to v4.5.0. |
| L-34 | A rewritten prompt asks for exactly the same answers. | The full existing suites pass with no changed expectation. |
| L-35 | Every one of the 350 has a row in the audit table (`docs/v5/AUDIT.md`): id, assumed and untaught, severity, fix, done. | K6, and a row count (`tests/audit_check.py`, for the tracks in `HARD`). |
| L-36 | At release: no S0 anywhere, no S1 in Introductory and Amateur, and every other open S1 has a reason. | The table; K1 green. |
| L-37 | A second reader who did not write the fix audits the questions again, blind. If more than 1 of the 10 of a tier differs by a severity step, the whole tier is redone, and a new reader reads it. **Compared is the severity of the text as it ships, on a full blind reading.** Decided by the lead of the build on 2026-12-22, before that reading began and after a first reading, 10 of every 50, had failed on the severity before the fix. Why: the severity before the fix describes a text that no learner will meet. | The tables in `docs/v5/AUDIT.md`, which keep the failed first reading. A reading is closed only when every tier has at most 1 of 10 different (`tests/audit_check.py`); notes in the PR. A track that nobody has read yet has one row there, `open: ` and the reason, and no counts. |

### 5.4 Result: the 70 Introductory questions

Judged against the lessons as they are at the base commit. Fix codes as above; **B** alone means the new beginner tier solves it with no other change.

#### Python

| Question | Assumed but not taught | Sev | Fix in one line |
|---|---|---|---|
| `py_intro_01` | variable, text in quotes, `=` as an action | S0 | B |
| `py_intro_02` | what a list is for | S1 | L: open COLLECTIONS with "a list is a row of values under one name" |
| `py_intro_03` | `print`, taught only in the last lesson section, with the word stdout | S1 | B; H2: say "the screen", not "stdout" |
| `py_intro_04` | adding, using a variable's value, an answer of three lines | S0 | B; L: add one line of arithmetic |
| `py_intro_05` | the sign `>`; `if` is taught, "truthy" is not | S0 | L: ASKING QUESTIONS (5.6); H2: "true" for "truthy" |
| `py_intro_06` | what a dict is for; "key" | S1 | L: "a dict is a set of labelled values; the label is the key" |
| `py_intro_07` | joining text with `+` is in no lesson; "concatenating" | S0 | L: add JOINING TEXT; P: "by joining (concatenating) ..." |
| `py_intro_08` | "Given"; storing what a function gives back | S1 | B for "given"; L: one sentence and `n = len(bays)` |
| `py_intro_09` | none; `int('42000')` is shown | S2 | H2: "reads" for "parses" |
| `py_intro_10` | the word boolean | S2 | L: "True and False are called booleans" |

#### SQL

| Question | Assumed but not taught | Sev | Fix in one line |
|---|---|---|---|
| `sql_intro_01` | table and column, in one sentence for experts | S1 | B |
| `sql_intro_02` | the column name `specialty` is not in the prompt, and the lesson never mentions the `schema` command | S0 | P: as in 7.4, which names the column; B teaches `schema` |
| `sql_intro_03` | none after B | S2 | H2: drop the word "Projection" |
| `sql_intro_04` | `SELECT COUNT(*)` is described, never shown; the table is not named | S1 | L: add the example; P: "Count the rows in the vehicles table." |
| `sql_intro_05` | none | ok | |
| `sql_intro_06` | "work_order" in the prompt, `work_orders` in the table | S2 | P: "from the work_orders table" |
| `sql_intro_07` | `SELECT DISTINCT` is described, never shown; the table is not named | S1 | L: add the example; P: "... vehicle make in the vehicles table" |
| `sql_intro_08` | "ascending"; `ASC` is not in the lesson | S1 | L: one line on ASC and DESC; P: "ascending (A to Z)" |
| `sql_intro_09` | none | ok | |
| `sql_intro_10` | COUNT together with WHERE | S1 | L: one example that joins the two, on another table |

#### JavaScript

| Question | Assumed but not taught | Sev | Fix in one line |
|---|---|---|---|
| `js_intro_01` | variable, text in quotes, `=` as an action | S0 | B |
| `js_intro_02` | number against text | S1 | B |
| `js_intro_03` | "throws a ReferenceError" in H2 | S2 | H2: "stops with an error" |
| `js_intro_04` | "stdout" in the prompt | S1 | P: "Print the string 'Shop open' with console.log." |
| `js_intro_05` | what an array is for; "ordered, mutable" | S1 | L: open with "an array is a row of values under one name" |
| `js_intro_06` | "element"; counting from 0 is one word in brackets | S1 | L: say what element and index mean, with positions 0, 1, 2 drawn |
| `js_intro_07` | "property, not function" | S1 | L: "a property is a fact the array carries; you read it, you do not run it" |
| `js_intro_08` | what an object is for; "property" | S1 | L: "an object holds labelled values about one thing" |
| `js_intro_09` | none after the fix for 08 | S2 | H2: drop the bracket form |
| `js_intro_10` | "template literal" and "interpolation" are in the prompt; the lesson explains them for people who know `+` on text | S1 | P: "Using a template literal (backticks) ... insert shop_name with ${...}"; L: one line on joining text |

#### Rust

| Question | Assumed but not taught | Sev | Fix in one line |
|---|---|---|---|
| `rs_intro_01` | variable, "bind", booleans; H1 compares with Python | S0 | B; H1: "true and false are written in small letters" |
| `rs_intro_02` | that a value can change at all | S1 | B |
| `rs_intro_03` | what `f64` stands for | S1 | L: "f64: a number with decimals, 64 bits of room" |
| `rs_intro_04` | "macro" | S2 | B; H1: "Printing uses a word that ends in !" |
| `rs_intro_05` | reading `Vec<i32>`: the angle brackets | S1 | L: "read it as: a list of i32"; P: "Define a Vec<i32> named values ..." without "immutable" |
| `rs_intro_06` | `&` is explained nowhere before this | S0 | L: "text in quotes has the type &str. Treat it as one word for now; Amateur explains the &" |
| `rs_intro_07` | the sign `>`; `if` as a statement is never shown; H1 compares with C | S0 | L: ASKING QUESTIONS with a two-branch example; H1 without C |
| `rs_intro_08` | function, parameter, return value, `->`: one line of code for all | S0 | L: FUNCTIONS FROM ZERO (5.6) |
| `rs_intro_09` | `=>` is seen only in Example 4, and `_` nowhere | S0 | L: a match with `=>` and `_`, on another variable |
| `rs_intro_10` | "2-tuple" | S2 | P: "Bind a tuple of two numbers named position to (3, 5)." |

#### C++

| Question | Assumed but not taught | Sev | Fix in one line |
|---|---|---|---|
| `cpp_intro_01` | variable, `int`, `=`, `;`, "declare", "initialize" | S0 | B |
| `cpp_intro_02` | none after B; `const` has one sentence, and its example comes much later | S1 | L: one `const double` line; H1: "Which word" for "Which qualifier" |
| `cpp_intro_03` | quote marks, `<<`, `\n` for a newcomer | S1 | B; H1: drop "insertion operator" |
| `cpp_intro_04` | "Given int bay"; `"` against `'` | S1 | B for "given"; L: two quote kinds; P: say that there is a space after Bay; H2: "+ does not join text and a number" |
| `cpp_intro_05` | function, parameter, return value: two sentences for all | S0 | L: FUNCTIONS FROM ZERO; H2: drop XOR and undefined behaviour |
| `cpp_intro_06` | the same, plus "returns nothing". The prompt says "prints Total: , the value and a newline", so the comma and the space cannot be told apart from the text; only `"Total: "` passes | S0 | L: the same section, second half; P: as in 7.4, with an example output |
| `cpp_intro_07` | comparison signs are in no C++ lesson | S0 | L: ASKING QUESTIONS; H2: "The signs > and < give true or false" |
| `cpp_intro_08` | `+=` is in no lesson; `++` and the three loop parts are not explained; adding up a total | S0 | L: LOOPS FROM ZERO; P: split into two sentences |
| `cpp_intro_09` | none; the prompt is one 26-word sentence | S1 | P: two sentences; H3: "cast done" for "cast the numerator" |
| `cpp_intro_10` | the sign `>`; `std::max` is named and not explained | S0 | L: ASKING QUESTIONS; P: "(do not use the ready-made std::max)" |

#### CUDA

| Question | Assumed but not taught | Sev | Fix in one line |
|---|---|---|---|
| `cuda_intro_01` | raw pointers (`float*`): in no C++ lesson up to Intermediate and in no CUDA lesson | S0 | B; L: one line on `float* out` in EXECUTION SPACES |
| `cuda_intro_02` | none; the prompt spells out the formula | ok | |
| `cuda_intro_03` | none; "passing" is learned in B | ok | |
| `cuda_intro_04` | "qualifier" in H1 | S2 | H1: "needs a word in front" |
| `cuda_intro_05` | "ceiling division"; the lesson says "rounded up" | S2 | P: "(divide and round up)" |
| `cuda_intro_06` | that a runtime call gives back a `cudaError_t`; the type is not in the lesson | S1 | L: one sentence and one line of code |
| `cuda_intro_07` | making a variable with values in parentheses; "tile" | S1 | L: "dim3 tile(8, 8) makes one box with three sizes: x 8, y 8, z 1" |
| `cuda_intro_08` | which of row and column is y | S2 | P: "(y counts rows, x counts columns)" |
| `cuda_intro_09` | what relu does | S2 | P: "relu keeps positive numbers and turns the rest into 0" |
| `cuda_intro_10` | none; one 40-word sentence with five facts | S1 | P: three short sentences |

#### HIP

| Question | Assumed but not taught | Sev | Fix in one line |
|---|---|---|---|
| `hip_intro_01` | none: `sizeof` and `&d_w` come from CUDA Amateur, `HIP_CHECK` from the lesson | ok | |
| `hip_intro_02` | none | ok | |
| `hip_intro_03` | none; one long prompt with three naming facts | S1 | P: first the task, then the CUDA line, then the two names |
| `hip_intro_04` | "modulo" | S2 | P: "the remainder of that index divided by warpSize" |
| `hip_intro_05` | none; the reason comes before the task | S2 | P: task first, reason after |
| `hip_intro_06` | none | ok | |
| `hip_intro_07` | "constexpr" is a C++ Master word, outside the reach | S1 | P: "warpSize is known only when the program runs, so ..." |
| `hip_intro_08` | none | S2 | P: task first, reason after |
| `hip_intro_09` | none | ok | |
| `hip_intro_10` | none | ok | |

**Totals**

| Track | S0 | S1 | S2 | ok |
|---|---|---|---|---|
| Python | 4 | 4 | 2 | 0 |
| SQL | 1 | 5 | 2 | 2 |
| JavaScript | 1 | 7 | 2 | 0 |
| Rust | 5 | 3 | 2 | 0 |
| C++ | 6 | 4 | 0 | 0 |
| CUDA | 1 | 3 | 4 | 2 |
| HIP | 0 | 2 | 3 | 5 |
| **All 70** | **18** | **28** | **15** | **9** |

The audit lanes grade every row again with the rule for examples; three rows moved from S1 to S0 because of it so far.

What the totals say:

- **The beginner tier alone clears 6 of the 70**, and is part of the fix for others. The rest needs lesson and prompt work.
- C++ and Rust are the hardest starts: 11 of the 18 S0 rows. The cause is the same in both, functions and comparisons taken as known.
- HIP is in the best shape, because its lesson is about three times as long as the others and was written against its questions.

### 5.5 What a script can and cannot find

I scanned all 350 keys for names and signs that occur in neither the prompt nor any lesson in reach. It flagged 23 questions; most are harmless (a free name, a number suffix). Four are real, all Introductory: `+=` in `cpp_intro_08`, `ASC` in `sql_intro_08`, the column `specialty` in `sql_intro_02` and the table `vehicles` in `sql_intro_07`. One needs a look: `hipStreamNonBlocking` in `hip_exp_06`. The scan said nothing about functions, comparisons, `&str` or raw pointers, because those tokens appear somewhere. So K5 is a net under the audit, not a replacement for reading.

### 5.6 The Introductory lessons: rewritten, with new sections

The lessons are read right after the beginner tier, so they must continue in its voice. Today's C++ lesson says "turns the whole program into machine code", "braces refuse narrowing", "the standard output stream" and "Integer division truncates".

| Id | Requirement | Acceptance check |
|---|---|---|
| L-47 | The Introductory lesson of each of the seven tracks is rewritten to section 7, sections below included. It uses a jargon word only after the line that explains it, and no word banned in 7.3 without its explanation. For example: "double holds a number with a decimal point, like 0.08." "7 / 2 between whole numbers gives 3. The part after the point is thrown away." HIP's lesson continues from CUDA Intermediate, so nothing of CUDA is taught again; it was rewritten in the same voice in chunk 11, with the two new sections THROWING A STATUS AWAY ON PURPOSE and ONE HELPER FOR BOTH SIDES. Its code and tables, above the examples, are at most 41 columns wide, indent included: that is the terminal at 375 px, and a longer line breaks in the middle of a number or a table. | K7 over the lesson text; L-38 and the width (`tests/audit_check.py`); the beginner read of B52, by someone who did not write it, before the audit chunk merges. The table below gives sizes, not text: the text gets the same read. |

Each new section goes before the first question that needs it. No example may pass a question.

| Section | Tracks | Content | Words |
|---|---|---|---|
| ASKING QUESTIONS | python, rust, cpp | `>`, `<`, `>=`, `<=`, `==`, `!=` each with a true and a false case; the result is true or false and can go in a box; the border case spelled out | 90 each |
| FUNCTIONS FROM ZERO | rust, cpp | a function is a recipe with a name; what goes in (parameter), what comes out (return value); one function taken apart piece by piece, then used; for C++ also one that gives nothing back (`void`) | 170 each |
| LOOPS FROM ZERO | cpp | `++` and `+=` first; then the three parts of `for`; a table with one row per round, showing the counter and the total | 150 |
| WHEN SOMETHING IS GIVEN | python | "given" and "already defined": the line has run, use the name; the check runs the answer again with another value | 70 |
| WHAT A CALL GIVES BACK | python | a call returns a value and `=` keeps it; `len` and the word length | 80 |
| JOINING TEXT | python, javascript | `+` between texts; a space must be typed; text and a number do not join by themselves in Python | 60 each |
| ROWS AND LABELLED VALUES | python, javascript | what a list or array is for, positions from 0; what a dict or object is for | 100 each |
| SEVERAL COLUMNS, SORTING, COUNTING ROWS and EACH VALUE ONCE | sql | the comma between two columns; ASC and DESC; an example with its output for COUNT, COUNT with WHERE, and DISTINCT | 330 |
| TWO TESTS AT ONCE; MORE THAN, LESS THAN (in Amateur) | sql | AND and OR; `>`, `>=`, `<`, `<=` with the border case. SQL needs them one tier later than the other tracks | 190 |
| TWO KINDS OF QUOTES | cpp | `"text"` and `'x'`; `'\n'` is one character | 40 |
| Match, `Vec<i32>`, `&str` | rust | one arm per line with `=>` and `_`; how to read the angle brackets; `&str` as one word for now | 120 |
| WRITING A KERNEL, FINDING YOUR PLACE, THE LAUNCH, HELPERS FOR THE GPU, ONE FUNCTION FOR BOTH SIDES, HOW MANY BLOCKS, WAITING FOR THE GPU, TWO OR THREE SIZES: DIM3, ROWS AND COLUMNS, COVERING AN IMAGE | cuda, the whole lesson rewritten | one question each; `float* out`, `cudaError_t` and `dim3` with round brackets are explained | 1,200 |
| YES OR NO, DOING SUMS | javascript | `true` and `false`; `/`, and which sign comes first | 100 |
| FUNCTIONS FROM ZERO, ASKING QUESTIONS, LOOPS, SHORT FUNCTIONS | javascript, at the start of **Amateur** | no Introductory question needs them, and 37 of the 50 questions rest on them; a table with one row per round for a loop, for `map` and for `reduce` | 650 |

About 1,700 new words in all, on top of the rewritten text. (Chunk 10 needed more. Its Introductory lessons have, above the `---` line and with their examples, 1,017 words in Python, 657 in SQL, 985 in JavaScript and 1,205 in Rust.) The C++ lesson grows by about 450 words, on top of the 500-700 the plan names. That is long for one screen, so the lesson is split under clear headers and hint 2 of each question names its header. (Chunk 11: 1,700 words above the `---` line, with code and tables, in 12 sections. `void` has a section of its own, FUNCTIONS THAT GIVE NOTHING BACK, and so has `if`, which no C++ question needs before Master, but CUDA and HIP do from Amateur on. The C++ questions of 5.7 are done under the headers named in `concepts.json`.)

### 5.7 Head start for the later C++ tiers

Reading the lessons for 4.4 already found these. The C++ audit lane starts here.

| Questions | Not explained in reach | Fix |
|---|---|---|
| `cpp_ama_02`, `_07`, `_10` | the dot in `queue.push_back(7)`: calling a function that belongs to a value | L in Amateur, STD::VECTOR |
| `cpp_ama_04`, `_05`, `_07` | `auto` is used throughout and never explained | L in RANGE-FOR AND REFERENCES |
| `cpp_ama_08` | `begin()` and `end()`; "a range" | L in STD::ACCUMULATE: the end is one past the last |
| `cpp_int_05` | row-major storage: first explained in Master | L in Intermediate |
| `cpp_int_09` | `std::max` | L in Amateur or in LAMBDAS |
| `cpp_exp_02` | heap | L in SMART POINTERS |
| `cpp_exp_06` | thread, and why a lock is needed | L in RAII LOCKS |
| `cpp_exp_07` | `T{}` | L in TEMPLATES |
| `cpp_exp_09` | `std::inner_product`, `std::array<float, N>` as a parameter | L; the prompt already gives the call |
| `cpp_mas_01`, `_02` | rounding up with `(n + tile - 1) / tile`; byte | L in COMPILE TIME |
| `cpp_mas_04` | the notation `1e-6f` and `1e-12` | L in Introductory, beside the decimal types: "1e-3 means 1 with the point moved 3 places left: 0.001." |
| `cpp_mas_08`, `_09` | raw pointers | L in Amateur, after references (L-51) |

**L-51.** The C++ Amateur lesson gets a section on raw pointers, `*p` and `p[i]`, in the C++ audit chunk. Without it K1 is red for `cpp_mas_08` and `cpp_mas_09` (L-30). *Accept:* K1 finds `pointer` and `pointer-indexing` in the Amateur lesson.

---

## 6. The exam pool

`ENGINEERING.md` 7 owns the draw (one item per group in rounds, at least 5 typed), the states and the storage; its 4.2 fixes the file. This section owns what is in the pool, its size included.

### 6.1 Rules

| Id | Requirement | Acceptance check |
|---|---|---|
| L-40 | Each track has 36 pool items: 6 groups of 6, and in each group 3 typed (`fill_gap`, or `predict` with `expect`) and 3 with options (`choose`, `predict` with `options`, `spot_mistake`). C5 asks for 30; 36 is what makes 6 even groups and a fresh retake. | Lint. |
| L-41 | Every concept of the tier that is not `aware` is needed by at least one pool item. | Concept test, K4. |
| L-42 | A pool item shares no prompt, no code line and no option set with a tier item, a page, a hint, a book checkpoint or another pool item. New numbers alone do not make it new: change the names, the values and what is asked. Another text in quotes does not make it new either. A short standard question that names nothing of the code ("What does the screen show?") may come again with other code. This holds between tracks too: a question whose names, values and texts are those of another track's question is not written for this language (L-22), and who learns both has answered it already. | Text test, plus the near-copy tool at 0.90, and between the ready tracks at most 70% of the names, values and texts in common: `tests/lib/exam_copies.mjs`, run by `guided_qa` (section 11; a note until the track is `ready`) and, against the book's checkpoints, by `answer_leak`. |
| L-43 | A pool item needs nothing that the tier did not teach, and tests one idea. A learner who fails it must know which idea it was. | Concept test; review. |
| L-44 | One right answer: the prompt rules out every other answer that would also work, or `accept` lists it. No trick: no two options that a careful learner could both defend, no mistake that hides in look-alike letters (`l` and `1`). | A second reader answers all 36 without the key; any miss is discussed. Lint for SQL, CUDA and HIP: a `predict` whose `expect` is a whole number says `Type only the number.` in its prompt. |
| L-45 | No hints and no per-item feedback. `why` is still written: a later release can show it, and it forces the author to say what is tested. It is never shown in v5.0.0. | Lint; browser test. |
| L-46 | Every typed answer can be given in at most 12 characters, so the exam is not a typing test. A gap may also accept a longer spelling, such as `long long int`. | Lint. |

**Can someone pass by guessing?** No. The draw has at least 5 typed items, so at most 7 with options, and a pass needs 10.

### 6.2 C++ blueprint

| Group | Label shown on a failed attempt | Concepts | Pool: fill_gap / predict typed | Pool: choose / predict options / spot_mistake |
|---|---|---|---|---|
| `steps` | How a program runs | program, run-order, statement, compiler | 1 / 2 | 1 / 1 / 1 |
| `printing` | Showing text | cout, insertion-operator, string-literal, newline, std-prefix | 2 / 1 | 1 / 1 / 1 |
| `making` | Making a variable | variable, type, int, initialisation, semicolon | 3 / 0 | 1 / 0 / 2 |
| `names` | Names and values | name, int, string-literal | 1 / 2 | 2 / 0 / 1 |
| `changing` | Using and changing a value | variable-use, assignment, arithmetic-operator | 0 / 3 | 0 / 2 / 1 |
| `tasks` | Reading a task | task-words, declaration, initialisation | 3 / 0 | 3 / 0 / 0 |
| **Total** | | | **10 / 8** = 18 typed | **8 / 4 / 6** = 18 with options |

### 6.3 How a pool item differs from a tier item

| | Tier item | Pool item |
|---|---|---|
| Purpose | teach | check |
| Formats | all six | no `type_along` (it shows its answer), no `write` (it can depend on a download) |
| Help | labelled pieces, 3 hints, feedback, `show` | none |
| Code | 1 to 4 lines | 1 to 5 lines |
| Distractors | the most common misconception, explained | the same misconceptions, in a new setting |
| Wording | "make the box and put 5 in it" | task words: "Declare ... and initialize it" |

### 6.4 What a failed attempt points to

Each group carries `read` references. C++ uses book sections first, then the page; other tracks use the page.

| Group | Book section | Page and items |
|---|---|---|
| `steps` | `cpp:beg.program`, `cpp:beg.first-program` | pages 1 and 2, items 1, 2, 5 |
| `printing` | `cpp:beg.printing` | page 1, items 1, 3 |
| `making` | `cpp:beg.variables` | page 2, items 4, 5, 6 |
| `names` | `cpp:beg.variables`, `cpp:beg.types` | page 2, items 4, 7 |
| `changing` | `cpp:beg.changing`, `cpp:beg.math` | page 3, items 7, 8 |
| `tasks` | `cpp:beg.variables` | page 4, items 9, 10 |

The other tracks use the same six group ids, with these exceptions: SQL has `tables`, `columns`, `rows`, `values`, `order`, `tasks`; CUDA and HIP have `gpu`, `numbers`, `kernels`, `teams`, `index`, `launch`.

### 6.5 Twelve finished C++ pool items

Two per group, one typed and one with options. Together they are one valid exam. The other 24 are in `src/content/beginner/cpp/exam.json`; the text here, the fixture and that file must agree (`guided_qa`, section `fixture`). `pre` and `post` in `run` are lines the code gate adds around the item.

```json
[
  {
    "id": "cpp_bx_01", "group": "steps", "fmt": "predict", "concepts": ["run-order"], "assumes": ["cout", "string-literal"],
    "prompt": "What does the screen show?",
    "code": ["std::cout << \"C\";", "std::cout << \"A\";", "std::cout << \"B\";"],
    "expect": "CAB",
    "why": "Lines run from top to bottom, and nothing puts the letters in alphabetical order.",
    "run": {"stdout": "CAB"}
  },
  {
    "id": "cpp_bx_02", "group": "steps", "fmt": "choose", "concepts": ["compiler"], "assumes": ["program", "statement"],
    "prompt": "A program has 20 lines. Line 9 has no semicolon at the end. What happens?",
    "options": [
      {"text": "Lines 1 to 8 run, then it stops"},
      {"text": "The compiler stops, and nothing runs", "ok": true},
      {"text": "Line 9 is skipped and the rest runs"},
      {"text": "The computer adds the semicolon itself"}
    ],
    "why": "The compiler reads the whole program first. If a piece is missing, there is nothing to run yet."
  },
  {
    "id": "cpp_bx_03", "group": "printing", "fmt": "fill_gap", "concepts": ["cout", "insertion-operator", "std-prefix"], "assumes": ["string-literal", "semicolon"],
    "prompt": "Make this line show the words Wash bay free on the screen.",
    "code": ["[[1]]::cout [[2]] \"Wash bay free\";"],
    "blanks": [
      {"accept": ["std"], "label": "the toolbox"},
      {"accept": ["<<"], "label": "the arrows"}
    ],
    "why": "cout lives in the standard toolbox, std, and << sends the text to it.",
    "run": {"stdout": "Wash bay free"}
  },
  {
    "id": "cpp_bx_04", "group": "printing", "fmt": "predict", "concepts": ["newline"], "assumes": ["run-order", "cout", "string-literal"],
    "prompt": "What does the screen show?",
    "code": ["std::cout << \"Oil\\n\";", "std::cout << \"Tires\";", "std::cout << \"Brakes\";"],
    "options": [
      {"text": "Three lines: Oil, Tires, Brakes"},
      {"text": "Two lines: Oil, then TiresBrakes", "ok": true},
      {"text": "One line: OilTiresBrakes"},
      {"text": "One line: Oil\\nTiresBrakes"}
    ],
    "why": "Only the first text has \\n in it, so only Oil is followed by a new line.",
    "run": {"stdout": "Oil\nTiresBrakes"}
  },
  {
    "id": "cpp_bx_05", "group": "making", "fmt": "fill_gap", "concepts": ["int", "initialisation"], "assumes": ["variable", "type", "name", "semicolon"],
    "prompt": "Make a whole-number variable called ramp_total that starts at 11.",
    "code": ["[[1]] ramp_total [[2]] 11[[3]]"],
    "blanks": [
      {"accept": ["int", "long", "short", "unsigned", "unsigned int", "long long", "auto", "signed", "long int", "unsigned long", "long long int", "short int", "signed int", "const int", "int const"], "label": "the type"},
      {"accept": ["="], "label": "the sign that fills the box"},
      {"accept": [";"], "label": "the end mark"}
    ],
    "why": "Type, name, =, value, semicolon: the five pieces of every such line.",
    "run": {"post": ["std::cout << ramp_total;"], "stdout": "11"}
  },
  {
    "id": "cpp_bx_06", "group": "making", "fmt": "spot_mistake", "concepts": ["initialisation", "type"], "assumes": ["int", "name", "semicolon"],
    "prompt": "One line has a mistake. Which one?",
    "code": ["int jack_count = 4;", "int fuse_count = 0;", "int 15 = hose_count;", "int lamp_count = 22;"],
    "target": "line", "answer": 3, "fix": "int hose_count = 15;",
    "why": "The box goes on the left of = and the value on the right. Zero on line 2 is a perfectly good value.",
    "run": {"post": ["std::cout << hose_count;"], "stdout": "15"}
  },
  {
    "id": "cpp_bx_07", "group": "names", "fmt": "fill_gap", "concepts": ["name"], "assumes": ["variable-use", "cout", "int", "initialisation"],
    "prompt": "Line 2 should show what is in the box. Write the box's name in the gap.",
    "code": ["int Bay_Total = 7;", "std::cout << [[1]];"],
    "blanks": [{"accept": ["Bay_Total"], "label": "what to show"}],
    "why": "A name must match letter for letter, capitals and underscore included, and has no quote marks.",
    "run": {"stdout": "7"}
  },
  {
    "id": "cpp_bx_08", "group": "names", "fmt": "choose", "concepts": ["name"], "assumes": ["int"],
    "prompt": "Which of these can be the name of a variable?",
    "options": [
      {"text": "2nd_shift"},
      {"text": "second shift"},
      {"text": "second_shift", "ok": true},
      {"text": "second-shift"}
    ],
    "why": "No digit at the start, no space, no dash. The underscore is allowed."
  },
  {
    "id": "cpp_bx_09", "group": "changing", "fmt": "predict", "concepts": ["assignment", "arithmetic-operator"], "assumes": ["variable-use", "run-order", "initialisation"],
    "prompt": "What does the screen show?",
    "code": ["int fuel = 40;", "fuel = fuel - 10;", "fuel = fuel - 5;", "std::cout << fuel;"],
    "expect": "25",
    "why": "40, then 30, then 25. Each line reads the box and puts the new value back.",
    "run": {"stdout": "25"}
  },
  {
    "id": "cpp_bx_10", "group": "changing", "fmt": "predict", "concepts": ["variable-use", "string-literal"], "assumes": ["assignment", "cout"],
    "prompt": "What does the screen show?",
    "code": ["int level = 1;", "level = 6;", "std::cout << \"level \";", "std::cout << level;"],
    "options": [
      {"text": "level 1"},
      {"text": "level 6", "ok": true},
      {"text": "level level"},
      {"text": "6 6"}
    ],
    "why": "Line 3 shows text, line 4 shows what is in the box, and by then that is 6.",
    "run": {"stdout": "level 6"}
  },
  {
    "id": "cpp_bx_11", "group": "tasks", "fmt": "fill_gap", "concepts": ["task-words", "declaration"], "assumes": ["int", "name", "initialisation"],
    "prompt": "Declare an int variable named nut_count and initialize it to 30.",
    "code": ["int [[1]] = [[2]];"],
    "blanks": [
      {"accept": ["nut_count"], "label": "the name"},
      {"accept": ["30"], "label": "the first value"}
    ],
    "why": "named gives the name, initialize gives the first value.",
    "run": {"post": ["std::cout << nut_count;"], "stdout": "30"}
  },
  {
    "id": "cpp_bx_12", "group": "tasks", "fmt": "choose", "concepts": ["task-words", "declaration"], "assumes": ["int", "assignment", "initialisation"],
    "prompt": "Which task does this line answer?\nint wheel_total = 16;",
    "options": [
      {"text": "Print the value of wheel_total."},
      {"text": "wheel_total already exists. Change it to 16."},
      {"text": "Declare an int variable named wheel_total and initialize it to 16.", "ok": true},
      {"text": "Declare an int variable named 16 and initialize it to wheel_total."}
    ],
    "why": "The int at the front makes a new box, so this is declare and initialize, not a change to an old box."
  }
]
```

---

## 7. Authoring checklist and voice

### 7.1 Checklist for one item

- [ ] One idea in focus. I can say it in one sentence.
- [ ] Every concept in `concepts` and `assumes` was explained earlier; I looked, I did not assume.
- [ ] The prompt says what to do in its first two sentences.
- [ ] Every word would be understood by someone who has only read the pages before it.
- [ ] Code lines are 37 characters or fewer, and every correct line compiles or runs.
- [ ] The answer is unique, or every other right answer is in `accept`.
- [ ] Each wrong option is something a real beginner would believe (1.4), and I can name what.
- [ ] Each wrong answer has its own text: what is right, what happened, one next step. It does not give the answer.
- [ ] The three hints go from a nudge, to the idea, to a near miss with other names and values.
- [ ] `why` teaches one thing.
- [ ] No code here passes a core question, an exam item or a `write` item.
- [ ] I read it aloud. Nothing sounds like a manual.

### 7.2 Voice

A friendly coach who works in a garage: calm, exact, on the learner's side.

| Do | Do not |
|---|---|
| Short sentences. One idea each. | Two ideas joined by a semicolon |
| "you", "the computer", "the box" | "the user", "one", "we will now" |
| Say what is right first | Open with "Wrong", "Incorrect", "Oops" |
| Everyday comparisons, one per idea: box, label, job card, recipe, shelf | Mix two comparisons for the same idea |
| Name the mark and describe it once: "the semicolon, a dot above a comma" | Assume the key can be found |
| Praise the action: "Good eye. Line 2 has no semicolon." | Praise the person or shout: "You're a genius!!!" |
| Say that mistakes are normal, once per page at most | Joke about the learner's mistake |
| British spelling in prose, as in the lessons; "initialize" in tasks, because the core prompts use it | Mix the two in one sentence |

| Id | Requirement | Acceptance check |
|---|---|---|
| L-38 | Beginner texts average 14 words a sentence or fewer, and none is over 25. | Lint over pages, prompts and feedback. |
| L-39 | No banned word (7.3) in beginner texts, group labels, page titles and options written in words (an option that is code may hold `std::string`). | Lint. |

### 7.3 Words

**Banned in beginner texts:** simply, obviously, easy, trivial, of course, incorrect, invalid, syntax, literal, expression, operator, parameter, argument, instantiate, stdout, token, string (say text), and "just" when it means "it is easy".

**Allowed only after the page that explains them:** program, statement, compiler, variable, type, name, declare, initialize, print, comment.

**Jargon list for K7** (Introductory prompts and hints; each needs its concept in `assumes`): bind, literal, qualifier, macro, mutable, truthy, concatenate, interpolation, parse, stdout, scope, exhaustive, slice, stream, constexpr, modulo, ascending, projection. For lesson text also: narrowing, truncate, operand, expression, initialiser, machine code, standard output.

### 7.4 Before and after

| Where | Before | After |
|---|---|---|
| Prompt, `sql_intro_02` | Find all mechanics who specialize in 'Engines' (all columns). | Find all mechanics whose specialty is 'Engines'. Show all columns. |
| Prompt, `cpp_intro_06` | Define a function named print_total that takes an int total, prints Total: , the value and a newline with std::cout, and returns nothing. | Define a function named print_total that takes an int total and returns nothing. It uses std::cout to print the text "Total: " (with a space after the colon), then the value, then a newline. For total = 3 the output is Total: 3. |
| Prompt, `cpp_intro_08` | Given int n and int total (already 0), add every integer from 0 up to n - 1 to total with a classic for loop over int i. | int n and int total are given, and total is already 0. Write a classic for loop with int i that goes from 0 up to n - 1 and adds each i to total. |
| Prompt, `cuda_intro_10` | Given int w, int h and dim3 block (16 x 16), declare dim3 grid covering a w x h image (x from w and block.x, y from h and block.y, each by ceiling division), then launch conv2d<<<grid, block>>>(img, w, h). | An image is w wide and h high, and dim3 block (16 x 16) is given. First declare dim3 grid with enough blocks to cover it: divide w by block.x and h by block.y, and round up. Then launch conv2d<<<grid, block>>>(img, w, h). |
| Hint, `rs_intro_01` | Rust spells boolean literals differently from Python. Check the case of the value. | true and false are written in small letters, with no quote marks. |
| Hint, `cpp_intro_05` | ... Falling off the end of a non-void function is undefined behaviour, and ^ is XOR, not a power. | int name(int p) { return p + 1; } takes a number in and gives a number back. To multiply, write the name twice with * in between. |
| Lesson, Python | Lists are ordered and mutable. Dictionaries map keys to values. | A list is a row of values under one name. They keep their order. A dict is a set of labelled values: you look one up by its label, called the key. |
| Feedback, `write` | structure mismatch: first difference near `tire_count = 8;` | The name and the value are right. But the box does not exist yet, so start the line with its type. Which type holds whole numbers? |

---

## 8. Amount of writing, and order

| Content | Count | Words, estimated |
|---|---|---|
| Read pages | 26 (C++ done here) | 3,500 |
| Tier items, 7 x 10 | 70 (C++ done here) | 17,000 |
| Exam pool, 7 x 36 | 252 (12 done here) | 12,000 |
| Introductory lessons: rewritten (L-47), and new sections (5.6) | 7 lessons, 9 sections | 5,500 |
| Glossary terms for the six tracks without a book (`ENGINEERING.md` E87) | about 96 entries | 5,000 |
| Prompt and hint fixes, all tiers | about 150 rows, judged from the 70 | 5,000 |
| `concepts.json` | 7 tracks, 700-1,000 ids | data |

Chunks, their order and their estimates are in [README.md](README.md) section 4. Inside them: finish the C++ pool first, because it tests the format; then the other tracks from section 3; the map and the audit last, when the beginner text exists to be cited. If an audit chunk runs over, cut in this order: later-tier S2 fixes, then later-tier S1 fixes with a written reason. Never cut S0 fixes, L-47 or the Introductory work.
