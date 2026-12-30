#!/usr/bin/env python3
"""tests/book_guards.py - the lints of the books are seen to fail (docs/v5/READER.md 4, 5; BOOK-CPP.md 2, 6-8).

The two sample sections under tests/fixtures/book are broken in one way at a time:

  parser   build.py must name the rule (R65, R70-R74, R81-R83, R90, R95, R100, R105, R110, B10-B62)
  map      the real concepts.json reaches the glossary cards of all seven tracks and the question index
  build    with the samples as src/content, `python build.py` writes books/book-cpp.json; without
           them the page gets nothing new
  gate     tests/book_gate.py --dry-run finds cells, scenes and questions that are wrong (B48, B49, R95)
  leak     tests/answer_leak.mjs finds copied, renamed and quoted answers (B30-B35)
  others   the same four for the fixture books of Python, SQL, JavaScript, Rust, CUDA and HIP
  course   a book in two languages beside the tracks: its lists, `lang:` and the build (docs/data/ENGINEERING.md 3)
  world    its files and tables, what a cell finds of them, and answers of more than one line (4)
  wiring   a course that the page or sw.js does not know, and a book-reader.js that is not that of src/
  steps    the steps of a guided project: their lints, and what their checks say of right and wrong programs (11)

It works in .tmp/book_guards/, a copy of the repo. A name (`wiring`) runs those cases alone. Exit 0 when every case behaves, 1 otherwise.
"""
from __future__ import annotations

import contextlib
import html
import importlib.util
import io
import itertools
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import beginner_guards as bg
import page_sqlite
from beginner_guards import REPO, check

sys.path.insert(0, str(REPO / "tests" / "lib"))
import step_checks  # noqa: E402

bg.TREE = REPO / ".tmp" / "book_guards"
FIXTURE = REPO / "tests" / "fixtures" / "book"
TEXTS = {f.relative_to(FIXTURE).as_posix(): f.read_text(encoding="utf-8").replace("\r\n", "\n")
         for f in sorted(FIXTURE.rglob("*.md")) if f.parent.name in ("cpp", "widgets")}
OTHERS = {t: {f.relative_to(FIXTURE).as_posix(): f.read_text(encoding="utf-8").replace("\r\n", "\n")
              for part in ("books", "glossary") for f in sorted((FIXTURE / part / t).iterdir())}
          for t in ("python", "sql", "javascript", "rust", "cuda", "hip")}
COURSE = {f.relative_to(FIXTURE).as_posix(): f.read_text(encoding="utf-8").replace("\r\n", "\n")
          for part in ("books", "glossary") for f in sorted((FIXTURE / part / "data").rglob("*")) if f.is_file()}
BEG, INTRO, AMA, INT, EXP, MAS = (f"books/cpp/{n}.md" for n in ("01-beg", "02-intro", "03-ama", "04-int", "05-exp", "06-mas"))
G, WELCOME = "glossary/cpp/", "books/cpp/00-welcome.md"

spec = importlib.util.spec_from_file_location("ghost_build", REPO / "build.py")
b = importlib.util.module_from_spec(spec)
sys.modules["ghost_build"] = b
spec.loader.exec_module(b)

SRC = REPO / "src" / "content"
TITLES = b.book_titles(SRC)
CORE = list(dict.fromkeys(re.findall(
    r'"id":\s*"(cpp_(?:intro|ama|int|exp|mas)_\d+)"', (REPO / "src" / "index.template.html").read_text(encoding="utf-8"))))

SHELF = "  box rolls int 30\n  screen 12\n"
LONG = "one " * 31
RECAP = ("## Chapter recap {#beg.recap}\n\n" + "".join(f"- A box: <<sec:cpp:beg.{s}>>.\n" for s in (
    "program", "printing", "variables", "first-program", "arithmetic")) + "- Try next: <<qid:cpp_intro_01>>.\n")

FILL = ("fill: Fill it.\n  code: int [[1]] = 1;\n  blank: eggs | the name\n  why: It is a name.\n"
        "choose: Which?\n  (x) one | Yes.\n  ( ) two | That is not it.\n")
CHECK = TEXTS[BEG][TEXTS[BEG].index("choose: In `int eggs"):].removesuffix("```\n")
WORDS = "A few words are taken."

NO_QUESTIONS = ("## What a variable is {#beg.variables}\n\nWords.\n\n```widget cell id=aa\ntask: Make it.\nkey: int a = 4;\n"
                r"coach: ^\s*\s*\s*\s*\s*\s*\s*auto\b => Write the type." + "\nmiss: Try again.\n```\n")

# (rule, what is broken, file, old text, new text[, part of the message]); an old text of "" appends. The part of
# the message is there where the same broken text would also break another check with the same tag.
MUTATIONS = [
    ("R65", "a glossary id that does not exist", BEG, "[[variable]]", "[[varable]]"),
    ("R65", "a section that does not exist", BEG, "<<qid:cpp_intro_01>>", "<<sec:cpp:beg.varables>>"),
    ("R65", "a section link without a track", BEG, "<<qid:cpp_intro_01>>", "<<sec:beg.printing>>"),
    ("R65", "a question that does not exist", BEG, "<<qid:cpp_intro_01>>", "<<qid:cpp_intro_99>>"),
    ("R65", "a backtick without its partner", BEG, "write `burnt_loaves`, not", "write `burnt_loaves, not"),
    ("R65", "a glossary id in a piece", BEG, "a whole number.\npiece: loaves", "a whole number. | intt\npiece: loaves"),
    ("R70", "an unknown widget kind", BEG, "```widget anatomy", "```widget anatmy"),
    ("R70", "an unknown key", BEG, "prompt: What does the second", "question: What does the second", "unknown key `question`"),
    ("R70", "a key twice", BEG, "ctx: fn void _q()\n", "ctx: fn void _q()\nctx: item\n"),
    ("R70", "a key that is missing", BEG, "prompt: What does the second line print?\n", "", "missing key `prompt`"),
    ("R70", "a tab", BEG, "  box loaves int 12 new", "\tbox loaves int 12 new"),
    ("R70", "a line that is neither key nor indented", BEG, "start: int\n", "start: int\nMake it.\n"),
    ("R70", "a cell that mixes two forms", BEG, "start: int\n", "start: int\ncode: int a = 1;\n"),
    ("R70", "a fence that never closes", BEG, "match a name.\n```", "match a name.\n"),
    ("R70", "a fence that never closes, at the end", BEG, "", "\n```text\nwords\n", "never closes"),
    ("R70", "a link inside a widget", BEG, "You choose it.\npiece", "You choose it, see [[name]].\npiece"),
    ("R71", "an id in capitals", BEG, "id=loaves-line", "id=Loaves"),
    ("R71", "an id twice in a section", BEG, "id=quotes", "id=two-boxes"),
    ("R70", "a scene without a title (R72)", BEG, "title: Two boxes on a shelf\n", ""),
    ("R71", "an id of the checkpoint", BEG, "id=quotes", "id=check-1", "belongs to a question"),
    ("R73", "a code line of 61 characters", BEG, "int rolls = 30;\nstd", "int rolls = 30;" + " " * 40 + "// ten\nstd"),
    ("B13", "a banned word in a widget (R74)", BEG, "That is what the box holds.", "That is simply what it holds."),
    ("B11", "a later term in a widget (R74)", BEG, "That is what the box holds.", "That is what the pointer holds."),
    ("R81", "a first cell without `miss`", BEG, "miss: Fill this from left to right: type name = value;\n", ""),
    ("R81", "a coach pattern that can hang", BEG, r"^\s*auto\b", r"^(\w+)+!"),
    ("R70", "an `accept` below its key in a cell that is no `run` cell", BEG, "accept: int trays{6};", "accept:\n  int trays{6};", "takes one line of text"),
    ("R70", "a value on the line and below it", BEG, "start: int\n", "start: int\n  trays\n", "one line, or a block"),
    ("R70", "a number on a key that takes none", BEG, "start: int\n", "start 2: int\n", "takes no number"),
    ("R70", "a second line where one is allowed", BEG, "ctx: fn void _q()\n", "ctx: fn void _q()\n  more\n", "takes one line of text"),
    ("R70", "a step without its caption", BEG, "step: The second line makes another box. The first one has not changed.", "step:", "has no text"),
    ("R70", "four hints", BEG, "hint: Type, name", "hint: One.\nhint: Two.\nhint: Three.\nhint: Type, name", "at most 3 hints"),
    ("R70", "an attribute twice", BEG, "body id=first-box", "body id=first-box id=box-two", "there twice"),
    ("R70", "an attribute that nobody knows", BEG, "body id=first-box", "body size=2 id=first-box", "size= is unknown"),
    ("R70", "`=>` without its text", BEG, "reject: trays = 6; => structure mismatch", "reject: trays = 6;", "typed => text"),
    ("R70", "`ctx` of another kind", BEG, "ctx: fn void _q()\n", "ctx: main\n", "`ctx` is"),
    ("R82", "a slot without a range", BEG, "{{n:int 0..999=12}}", "{{n:int}}"),
    ("R82", "a first value outside its range", BEG, "0..999=12", "20..999=12"),
    ("R82", "a slot in a text", BEG, "int loaves = {{n:int 0..999=12}};", 'std::printf("{{n:int 0..999=12}}");', "a whole number of its own"),
    ("R82", "a slot in a comment", BEG, "int loaves = {{n:int 0..999=12}};", "int loaves = 1; // {{n:int 0..999=12}}", "a whole number of its own"),
    ("R82", "a slot with a suffix", BEG, "{{n:int 0..999=12}}", "{{n:int 0..999=12}}u", "a whole number of its own"),
    ("R82", "a slot in a `#` line", BEG, "int loaves = {{n:int 0..999=12}};", "#define LOAVES {{n:int 0..999=12}}", "a whole number of its own"),
    ("R83", "an output with a division", BEG, "output: {{n}}", "output: {{n/2}}"),
    ("R83", "a sum that leaves int", BEG, "output: {{n}}", "output: {{n*3000000}}"),
    ("R90", "a semicolon with no piece", BEG, "piece: ; | the semicolon | Ends the statement, like a full stop.\n", ""),
    ("R90", "pieces out of order", BEG, "piece: 12 | the value", "piece: 13 | the value"),
    ("R90", "one piece", BEG, TEXTS[BEG][TEXTS[BEG].index("piece: int |"):TEXTS[BEG].index("```\n\nThe [[name]]")],
     "piece: int loaves = 12; | the line | Makes a box.\n", "1 pieces"),
    ("R90", "`because` with another word", BEG, "code: int loaves = 12;\npiece", "because: danger\ncode: int loaves = 12;\npiece", "fragment"),
    ("R70", "a piece without its meaning", BEG, "piece: = | the equals sign | Puts the value on the right into the box on the left.",
     "piece: = | the equals sign", "a piece is"),
    ("R95", "a predict without an answer", BEG, "std::cout << cakes;\n  answer: 3\n", "std::cout << cakes;\n", "choices or an `answer`"),
    ("R95", "a right choice without its reason", BEG, "(x) eggs | Yes. The name is the label.", "(x) eggs", "no `why`"),
    ("R70", "a loose line in a checkpoint", BEG, "predict: What does this print?", "Words.\npredict: What does this print?", "a checkpoint holds"),
    ("R70", "a blank without its name", BEG, CHECK, FILL.replace("eggs | the name", "eggs"), "a blank is"),
    ("R110", "a filled line that the page cannot compare", BEG, CHECK, FILL.replace("[[1]] = 1;", "[[1]] = 1;  // so"), "E66"),
    ("R95", "two right choices", BEG, "option: 12\n", "option: 12 (x)\n"),
    ("R95", "a mistake on a line that is not there", BEG, "answer: 2\n  why: A name", "answer: 4\n  why: A name"),
    ("E77.1", "two choices with one text", BEG, "option: Nothing, it is an error", "option: 12"),
    ("R100", "a name twice in one step", BEG, SHELF, SHELF.replace("rolls", "loaves")),
    ("R100", "an unknown part", BEG, SHELF, SHELF.replace("box rolls", "bag rolls")),
    ("R100", "a box without its value", BEG, SHELF, SHELF.replace("int 30", "30")),
    ("R100", "nine parts", BEG, SHELF, SHELF + "".join(f"  box b{k} int {k}\n" for k in range(6))),
    ("R100", "a caption of 31 words", BEG, "step: The last line looks inside loaves.", "step: " + LONG),
    ("R100", "a scene of one step", BEG, TEXTS[BEG][TEXTS[BEG].index("step: The second line"):TEXTS[BEG].index("  screen 12\n") + 12], "",
     "1 steps"),
    ("R100", "a grid with a place outside it", BEG, SHELF, SHELF + "  grid shelf 3x4 at=9,9\n", "not a whole part"),
    ("R100", "a lit cell outside its grid", BEG, SHELF, SHELF + "  grid shelf 3x4 on=0,8-12\n", "not a whole part"),
    ("R100", "a list of cells with spaces for commas", BEG, SHELF, SHELF + "  grid shelf 3x4 seen=0;3\n", "not a whole part"),
    ("R100", "groups of nothing", BEG, SHELF, SHELF + "  grid shelf 3x4 groups=0\n", "not a whole part"),
    ("R100", "a meter that is more than full", BEG, SHELF, SHELF + "  meter shelf 9/3\n", "not a whole part"),
    ("R100", "two screens in one step", BEG, SHELF, SHELF + "  screen 12\n  screen 13\n", "two `screen` parts"),
    ("R100", "a lit part inside a lit part", BEG, SHELF, SHELF + "  expr {a {b} c}\n", "between spaces"),
    ("R100", "an arrow to nothing", EXP, "stack timer -> A new", "stack timer -> B new"),
    ("R100", "a table before the SQL book (R107)", BEG, SHELF, SHELF + "  table rolls\n"),
    ("R100", "a list of the code that would lose its braces", BEG, SHELF, SHELF + "  expr {row} = { 4, 7 };\n", "loses its braces"),
    ("R100", "a mark that stands loose behind a row", BEG, SHELF, SHELF + "  row shelf _ _ new\n", "a mark hangs on its cell"),
    ("R100", "a part that goes under another name than it had", EXP, "stack timer gone", "stack all gone", "the step before does not show it"),
    ("R105", "a scene that follows nothing", BEG, "follows=two-lines", "follows=two-line", "only a scene follows"),
    ("R105", "a `line` that the block does not have", BEG, SHELF, SHELF + "  line: 4\n", "`line:`"),
    ("R110", "a checkpoint of one question", EXP, TEXTS[EXP][TEXTS[EXP].index("spot: Which line"):].removesuffix("```\n"), ""),
    ("R110", "a checkpoint of four questions", BEG, "spot: Which name", "choose: Which?\n  (x) one | Yes.\n  ( ) two | That is not it.\n"
     "spot: Which name", "4 questions"),
    ("R110", "a blank with no mark", BEG, CHECK, FILL.replace("[[1]]", "eggs"), "must hold [[1]]"),
    ("R110", "`wrong 2` for the only blank", BEG, CHECK, FILL.replace("  why: It is", "  wrong 2: egg => One letter is missing.\n  why: It is"),
     "name one of the 1 blanks"),
    ("R110", "two `miss` for one blank", BEG, CHECK, FILL.replace("  why: It is", "  miss: One.\n  miss 1: Two.\n  why: It is"),
     "one `miss`"),
    ("B40", "`output` under a `danger` block", BEG, "std::cout << rolls;\n```", "std::cout << rolls;\n```\n\n```output\n0\n```"),
    ("B40", "an unknown block kind", BEG, "cpp body id=first-box", "cpp main id=first-box", "the kind of a block"),
    ("B40", "`warn` without `danger`", BEG, "cpp body id=first-box", 'cpp body warn="x" id=first-box', "`warn=`"),
    ("B40", "an empty block", BEG, "int loaves = 12;\nstd::cout << loaves;\n```\n\n```output", "```\n\n```output", "empty"),
    ("B41", "`uses` of a piece widget that is no item", EXP, "id=make-line uses=oven-timer", "id=make-line uses=one-owner"),
    ("B41", "`uses` on another widget", BEG, "widget predict id=quotes", "widget predict id=quotes uses=first-box", "`uses=` is for"),
    ("B43", "a flag that nobody knows", BEG, "cpp body id=first-box", "cpp body flags=avx512 id=first-box"),
    ("B41", "`uses` of a block that is no item", EXP, "id=no-copy uses=oven-timer", "id=no-copy uses=one-owner"),
    ("B42", "a fence that nothing compiles", BEG, "```cpp body id=first-box", "```c++ body id=first-box"),
    ("B45", "a comment with a result that no output shows", BEG, "int rolls = 30;\n", "int rolls = 30;  // 31\n"),
    *(("B45", f"the comment {c} over a block that prints 12", BEG, "int loaves = 12;\nstd::cout << loaves;\n```\n\n```output",
       f"int loaves = 12;\nstd::cout << loaves;  {c}\n```\n\n```output")
      for c in ("/* 31 */", "// now 31", "// is 31", "// == 31", "// result: 31", "// {1, 2}", "// .5", "// nullptr", "// loaves is 31",
                "// prints 31", "// prints the total")),
    ("B45", "a result in the code of a `predict`", BEG, 'std::cout << "loaves";', 'std::cout << "loaves";  // prints loaves', "nothing here checks"),
    ("B45", "a result in the code of a `spot`", BEG, "int Oven = 1;", "int Oven = 1;  // 99", "nothing here checks"),
    ("B45", "a result in a piece widget", BEG, "code: int loaves = 12;\npiece", "code: int loaves = 12; // 12\npiece", "nothing here checks"),
    ("B45", "a result in a `vary` cell", BEG, "std::cout << loaves;\noutput: {{n}}", "std::cout << loaves; // 12\noutput: {{n}}", "nothing here checks"),
    ("B45", "a result in the key of a cell", BEG, "key: int trays = 6;", "key: int trays = 6; // 6", "nothing here checks"),
    ("B47", "`because` without the corrected line", EXP, "  answer: 2\n", "  answer: 2\n  because: danger\n"),
    ("B48", "a cell with output inside another function", EXP, "ctx: fn void _q()\n", "ctx: fn void _r()\noutput: 3\n"),
    ("B13", "a banned word", BEG, "A few words are taken.", "Of course, a few words are taken."),
    ("B13", "a banned word in a heading", BEG, "### Quotes change everything", "### Quotes simply change everything"),
    ("B13", "a banned word in `def`", G + "beg.md", "def: A line that tells", "def: Simply a line that tells"),
    ("B11", "a later term in a heading", BEG, "### Quotes change everything", "### Quotes and a pointer"),
    ("B11", "a later term in the plural of a word in s", BEG, WORDS, "A few words, like classes, are taken.", "'class'"),
    ("B11", "a later term in the plural of a word in y", BEG, WORDS, "Two temporaries are made.", "'temporary'"),
    ("B36", "\"correct answer\" beside a question in a heading", BEG, "### Quotes change everything",
     "### The correct answer to <<qid:cpp_intro_01>>"),
    ("R65", "an unclosed colour in a heading", BEG, "### Quotes change", "### Quotes <<amber>>change", "unclosed"),
    ("R65", "an unclosed colour in a paragraph", BEG, WORDS, "A <<amber>>few words are taken.", "unclosed"),
    ("R65", "an unclosed colour in `def`", G + "beg.md", "def: A line that tells", "def: A <<amber>>line that tells", "unclosed"),
    ("B11", "a later term without a link", BEG, "A few words are taken.", "A few words, like pointer, are taken."),
    ("B11", "a home section that never links its term", BEG, "Making a box is called a [[declaration]].", "Making a box."),
    ("B14", "a section without its checkpoint", EXP, "```checkpoint", "```text"),
    ("B14", "a section without \"You can now\"", BEG, "You can now make", "You make"),
    ("B14", "text behind the checkpoint", BEG, "", "\nOne more line.\n"),
    ("B15", "a recap of four reminders", BEG, "", "\n" + RECAP.replace("- A box: <<sec:cpp:beg.printing>>.\n", "")),
    ("B15", "a recap with code", BEG, "", "\n" + RECAP + "\n```cpp body id=aa\nint a = 1;\n```\n"),
    ("B36", "\"correct answer\" beside a question", BEG, "asks for exactly this:", "has this correct answer:"),
    ("B60", "another title than book.json", BEG, "## What a variable is {", "## What a variable does {"),
    ("B60", "a section of another chapter", BEG, "{#beg.variables}", "{#intro.output}"),
    ("B60", "a section twice", BEG, "", "\n## What a variable is {#beg.variables}\n"),
    ("B60", "a table", BEG, "Tap each piece", "| a | b |\n\nTap each piece"),
    ("B60", "text before the first section", BEG, "## What a variable is {", "Hello there.\n\n## What a variable is {", "before the first"),
    ("B60", "a heading before the first section", BEG, "## What a variable is {", "### Hello\n\n## What a variable is {", "before the first"),
    ("B60", "a chapter in the wrong order", BEG, "", "\n## Putting words on the screen {#beg.printing}\n", "after a section that follows it"),
    *(("B60", f"{what} that the page would show as typed", BEG, WORDS, text, part) for what, text, part in (
        ("bold", "A few **words** are taken.", "as typed"), ("italics", "A few *words* are taken.", "as typed"),
        ("a link", "A few [words](x.html) are taken.", "as typed"), ("a numbered list", "Do this:\n\n1. one\n2. two", "1. one"),
        ("a rule", "One.\n\n---\n\nTwo.", "---"), ("another fence", "~~~\nint a;\n~~~", "~~~"),
        ("a list in a list", "- one\n  - two", "  - two"), ("an indented fence", "- one\n  ```cpp body id=zz\n  int a;\n  ```", "```cpp"))),
    ("B60", "bold in a widget", BEG, "That is what the box holds.", "That is what the **box** holds.", "as typed"),
    ("B60", "bold in `def`", G + "beg.md", "def: A line that tells", "def: A **line** that tells"),
    ("B20", "an entry twice", G + "beg.md", "id: declaration", "id: variable"),
    ("B22", "an alias of two entries", G + "beg.md", "also: declare,", "also: declare, variable,"),
    ("B22", "an alias at home before its entry", G + "exp.md", "also: move\n", "also: move @ beg.variables\n"),
    ("B23", "an entry in no section", G + "ama.md", "section: ama.pointers", "section: ama.pointer"),
    ("B24", "a definition of 60 words", G + "ama.md", "id: pointer\nterm: pointer", "id: pointer\nterm: pointer"),
    ("B25", "an example of five lines", G + "exp.md", "    guests += 1;\n", "    guests += 1;\n    guests += 1;\n"),
    ("B27", "`see` to no entry", G + "beg.md", "see: initialisation, function", "see: initialisation, functoin"),
    ("B27", "`see` to four entries", G + "beg.md", "see: initialisation, function", "see: initialisation, function, int, char"),
    ("B27", "`see` to one entry twice", G + "beg.md", "see: initialisation, function", "see: function, function"),
    ("B45", "a result in a `danger` example", G + "beg.md", "// undefined behaviour", "// 99", "danger"),
    ("B45", "an example result in words", G + "mas.md", "// 120", "// is 120"),
    ("B45", "an example result in another form", G + "mas.md", "constexpr int oven_time = to_seconds(2);", "to_seconds(2);"),
    ("B61", "an entry in another chapter's file", G + "ama.md", "section: ama.pointers", "section: beg.variables", "so to beg.md"),
    ("B61", "an entry that is not planned", G + "ama.md", "id: pointer\n", "id: pointer-two\n", "terms.json"),
    ("R70", "an entry without a definition", G + "beg.md", "def: A line that tells", "dif: A line that tells"),
    ("R125", "a line before the first entry", G + "beg.md", "id: variable", "Words.\n\nid: variable"),
    ("R65", "a definition that links nowhere", G + "beg.md", "[[function]]", "[[functoin]]"),
]


def lint(texts: dict[str, str], *, final: bool = False, common: list[str] | None = None,
         concepts: dict | None = None, qids: set[str] = frozenset()) -> tuple[list, list, dict]:
    """(errors, notices, what read_book gives) for the samples in `texts`."""
    root = bg.TREE / "mutated"
    if root.exists():
        shutil.rmtree(root)
    for rel, text in texts.items():
        (root / rel).parent.mkdir(parents=True, exist_ok=True)
        (root / rel).write_bytes(text.encode("utf-8"))
    errors: list[str] = []
    notices: list[str] = []
    book = b.lint_book("cpp", SRC / "books" / "cpp", core_ids=CORE, errors=errors, notices=[])
    book["final"] = final
    if common is not None:
        book["common_words"] = common
    out = b.read_book("cpp", book, root, b.Links(TITLES), valid_qids={*CORE, *qids}, concepts=concepts or {}, errors=errors,
                      notices=notices, fallback=SRC)
    return errors, notices, out


def changed(*rows: tuple[str, str, str]) -> dict[str, str]:
    texts = dict(TEXTS)
    for rel, old, new in rows:
        if old not in texts[rel]:
            check(False, f"the sample {rel} still holds {old!r}")
        texts[rel] = texts[rel].replace(old, new, 1) if old else texts[rel] + new
    return texts


def parser_cases() -> None:
    errors, notices, out = lint(TEXTS)
    check(not errors and out["written"], "the samples are clean", "\n".join(errors))
    check(any("[R73]" in n and "a phone shows 34" in n for n in notices), "R73: a line of 35 to 60 characters is a notice")
    check(any("[B62]" in n for n in notices), "B62: sections not written are a notice")
    for rule, what, rel, old, new, *part in MUTATIONS:
        if rule == "B24":
            old, new = "def: ", "def: " + "word " * 60
        errors, _, _ = lint(changed((rel, old, new)))
        check(any(f"[{rule}]" in e and all(x in e for x in part) for e in errors), f"{rule}: {what} is red", "\n".join(errors) or "no error")
    errors, _, _ = lint({**TEXTS, G + "other.md": TEXTS[G + "ama.md"]})
    check(any("[B61]" in e and "named after its chapter" in e for e in errors), "B61: a glossary part of no chapter is red", "\n".join(errors))
    # What only a finished book must have: a notice now, an error with `final`.
    whole = {f"books/cpp/{k:02d}-{stem}.md": "".join(
        f"## {title} {{#{sid}}}\n\nOne line.\n\n" for sid, (_, title) in TITLES["cpp"].items() if sid.startswith(stem + "."))
        for k, stem in enumerate(b.BOOK_CHAPTERS, 1)}
    fine = lint({**TEXTS, WELCOME: "Hello. " + "You can read this page. " * 30})
    check(not fine[0] and not any("welcome:" in n for n in fine[1]) and ["0", "welcome", 151, 0, 4.9] in fine[2]["words"]
          and fine[2]["page"]["welcome"], "B2, B3: a welcome page of 151 words is clean and counted", "\n".join(fine[0] + fine[1]))
    for rule, what, text, part in (
            ("B13", "a banned word", "Of course.", "Of course"), ("B11", "a later term", "Like a pointer.", "the welcome page"),
            ("B60", "a fence", "```text\nx\n```", "outside a section"), ("B60", "a section", "## Hello {#beg.hello}", "no sections")):
        errors, _, _ = lint({**TEXTS, WELCOME: text})
        check(any(f"[{rule}]" in e and part in e for e in errors), f"{rule}: {what} on the welcome page is red", "\n".join(errors))
    for rule, what, rows in (("B62", "a section that is not written", []),
                             ("B10", "a sentence of 31 words", [(BEG, "A few words are taken.", LONG + ".")]),
                             ("B2", "a section of half its planned words", [(BEG, TEXTS[BEG][TEXTS[BEG].index("### Quotes"):
                                                                            TEXTS[BEG].index("### Your turn")], "")])):
        now, later = lint(changed(*rows)), lint(changed(*rows), final=True)
        check(not any(f"[{rule}]" in e for e in now[0]) and any(f"[{rule}]" in n for n in now[1])
              and any(f"[{rule}]" in e for e in later[0]), f"{rule}: {what} is a notice, and red in a finished book",
              "\n".join(now[0] + later[0]))
    # The same for rules that need more than one changed line: (rule, what, texts, concepts, part of the message).
    long_miss = ("Fill this from left to right. " * 70).strip()
    for rule, what, texts, concepts, part in (
            ("B10", "a sentence of 32 words with a colon in it", changed((BEG, WORDS, "one " * 16 + "end: " + "two " * 14 + "end.")), {},
             "a sentence of 32"),
            ("B10", "a section with 25 words in most sentences", changed((BEG, WORDS, ("one " * 24 + "end. ") * 40)), {}, "words a sentence"),
            ("B10", "a welcome page with long sentences", {**TEXTS, WELCOME: ("one " * 24 + "end. ") * 6}, {}, "welcome: [B10]"),
            ("B2", "a welcome page of 25 words", {**TEXTS, WELCOME: "one " * 25}, {}, "welcome: [B2]"),
            ("B2", "a chapter of a few words", whole, {}, "the chapter has"),
            ("B2", "a book of a few words", whole, {}, "words, must be 14000"),
            ("B3", "a section with more text in widgets than outside", changed(
                (BEG, "miss: Fill this from left to right: type name = value;", "miss: " + long_miss)), {}, "in widgets"),
            ("B28", "a concept without an entry", TEXTS, {"no-such-idea": {}}, "'no-such-idea'"),
            ("B62", "the other sections of a chapter", TEXTS, {}, "sections not written: beg.program"),
            ("B62", "entries that are not written", TEXTS, {}, "planned entries"),
            ("B62", "a link to a section that is not written", changed((BEG, "<<qid:cpp_intro_01>>", "<<sec:cpp:beg.printing>>")), {},
             "links to beg.printing")):
        now, later = lint(texts, concepts=concepts), lint(texts, final=True, concepts=concepts)
        has = lambda rows: any(f"[{rule}]" in x and part in x for x in rows)
        check(not has(now[0]) and has(now[1]) and has(later[0]), f"{rule}: {what} is a notice, and red in a finished book",
              "\n".join(now[0] + later[0]))
    replies = "".join(f"coach: zz{k} => {'Fill this from left to right. ' * 10}\n" for k in range(12))
    check(not any("in widgets" in n for n in lint(changed((BEG, "miss: Fill this from left", replies + "miss: Fill this from left")))[1]),
          "B3: of the coach replies of a cell only the longest counts")
    everyday = changed((BEG, "A few words are taken.", "A copy of a few words is taken."))
    check(not lint(everyday)[0] and any("[B11] 'copy'" in e for e in lint(everyday, common=[])[0]),
          "B11: everyday words pass only while they are in `common_words`")
    page = out["page"]
    sections = [s for c in page["chapters"] for s in c["sections"]]
    blocks = [x for s in sections for x in s["blocks"]]
    titles = {x["kind"]: x["title"] for x in blocks if x["t"] == "w"}
    check(page["schema"] == 1 and len(page["chapters"]) == 6 and len(sections) == 60 and sum(bool(s["blocks"]) for s in sections) == 2,
          "R60: the page JSON has 6 chapters and 60 sections, 2 of them written")
    check(titles["anatomy"] == "Tap a piece to see what it does" and titles["predict"] == "What does this print?"
          and titles["scene"] in ("Two boxes on a shelf", "One key, one cupboard"), "R72: every widget has a title", str(titles))
    check(all(x["text"].strip() for x in blocks if x["t"] in ("w", "check")), "R64: every widget has its plain text")
    text = json.dumps(page)
    check(not re.search(r'missing `;`|structure mismatch|data-qid|<script|"reject"|"file"', text),
          "R25, R81: no engine message, gate field or data-qid is in the page JSON")
    whys = [q["whys"] for x in blocks if x["t"] == "check" for q in x["d"] if q["fmt"] == "spot_mistake"]
    check(all(None in w and b.WHY_OTHER_LINE in w for w in whys) and len(whys) == 2, "R95: lines without a `why` get the default")


def shipped_cases() -> None:
    """The chapters under src/content that are written: whole, inside the limits, and teaching the concepts of
    BOOK-CPP.md section 3, none missing and none extra (B63)."""
    texts = {f.relative_to(SRC).as_posix(): f.read_text(encoding="utf-8").replace("\r\n", "\n")
             for part in ("books", "glossary") for f in sorted((SRC / part / "cpp").glob("*.md"))}
    items = b.beginner_item_ids(SRC)
    terms = json.loads((SRC / "glossary" / "cpp" / "terms.json").read_text(encoding="utf-8"))
    written = [stem for k, stem in enumerate(b.BOOK_CHAPTERS, 1) if f"books/cpp/{k:02d}-{stem}.md" in texts]
    # Of another chapter, or of the book as a whole: open until that part is written.
    later = re.compile(r"links to (\w+)\.|sections not written: (\w+)\.|planned entries not written|book: \[B2\]")

    def faults(now: dict[str, str]) -> list[str]:
        errors, _, out = lint(now, final=True, qids=items)
        rows = [e for e in errors if not ((m := later.search(e)) and not set(filter(None, m.groups())) & set(written))]
        have = {e["id"] for e in out["dump"]["glossary"]}
        for stem in written:
            for sid in (s for s in TITLES["cpp"] if s.startswith(stem + ".")):
                text = " ".join(x["text"] for x in out["dump"]["prose"] if x["section"] == sid)
                rows += [f"{sid}: no words" for _ in range(not text)]
                rows += [f"{sid}: the entry {t} is not written" for t in terms.get(sid, {}) if t not in have]
        return rows

    check("beg" in written and WELCOME in texts, "B60: the welcome page and chapter 1 are written")
    check(not (rows := faults(texts)), "B62: the written chapters pass every rule of a finished book", "\n".join(rows))
    spec = (REPO / "docs" / "v5" / "BOOK-CPP.md").read_text(encoding="utf-8")
    for sid, cell in re.findall(r"^\| \d\.\d+ \| `([a-z.-]+)`<br>[^|]*\|[^|]*\| ([^|]*) \|", spec, re.M):
        if sid.partition(".")[0] in written:
            planned = set() if cell == "none new" else set(re.sub(r" \(.*?\)", "", cell).split(", "))
            # An idea folded into an entry is taught at home, or in the section it names (`literal-suffix @ intro.declarations`).
            taught = set(terms.get(sid, {})) | {a.partition(" @ ")[0] for home, rows in terms.items() for also in rows.values()
                                                for a in also if (a.partition(" @ ")[2] or home) == sid}
            check(planned <= taught and taught - planned <= {"keyword", "run-time", "copy", "object", "temporary"}, f"B63: {sid} teaches what section 3 lists",
                  f"missing {sorted(planned - taught)}, extra {sorted(taught - planned)}")
    # A card of one section promises the idea to a later one (`capture-by-value @ exp.transform` on the card of
    # chapter 4): that section, once written, has to open it. Two chapters can be written by two people.
    late = [a.split(" @ ") for rows in terms.values() for also in rows.values() for a in also if " @ " in a]

    def unopened(now: dict[str, str]) -> list[str]:
        body = {m[1]: m[2] for rel, t in now.items() if rel.startswith("books/")
                for m in re.finditer(r"^## [^\n]*\{#([\w.-]+)\}\n(.*?)(?=^## |\Z)", t, re.M | re.S)}
        return [f"{idea} in {sid}" for idea, sid in late if sid in body and not re.search(rf"\[\[{idea}[\]|]", body[sid])]

    check(len(late) > 10 and not (rows := unopened(texts)), "B63: each idea a card promises to a later section is opened there", str(rows))
    check(unopened({**texts, EXP: texts[EXP].replace("[[capture-by-value|", "[[capture-list|")}) == ["capture-by-value in exp.transform"],
          "B63: an idea of a card of chapter 4 that chapter 5 never opens is red")
    # From the section about headers on, a program of the book can be built at home: each tool of its code has its
    # header in the text by then. A tool that this table does not know is red too.
    tools = {h: names.split() for h, names in {
        "iostream": "cout boolalpha ostream", "string": "string", "vector": "vector", "algorithm": "sort max transform count",
        "numeric": "accumulate inner_product", "array": "array", "utility": "move", "stdexcept": "runtime_error exception",
        "memory": "unique_ptr make_unique shared_ptr make_shared weak_ptr", "thread": "thread", "mutex": "mutex lock_guard",
        "type_traits": "is_same_v is_integral_v enable_if_t", "string_view": "string_view"}.items()}
    home = {n: h for h, names in tools.items() for n in names} | {"size_t": ""}

    def homeless(now: dict[str, str]) -> list[str]:
        dump, order = lint(now, final=True, qids=items)[2]["dump"], list(TITLES["cpp"])
        at = {}
        for x in dump["prose"]:
            for h in re.findall(r"<(\w+)>", x["text"]):
                at.setdefault(h, order.index(x["section"]) if x["section"] in order else 0)
        used = {(n, x["section"]) for x in dump["blocks"] for n in re.findall(r"\bstd::(\w+)", x["code"])
                if order.index(x["section"]) >= order.index("ama.headers")}
        return sorted(f"std::{n} in {sid}" for n, sid in used if home.get(n) != "" and at.get(home.get(n), 99) > order.index(sid))

    check(not (rows := homeless(texts)), "B43: each tool of chapters 4 to 6 has its header in the text by then", str(rows))
    check(homeless({**texts, EXP: texts[EXP].replace("`<stdexcept>`", "its header")}) == ["std::exception in exp.errors", "std::runtime_error in exp.errors"],
          "B43: a tool whose header is never named is red")
    check(homeless({**texts, MAS: texts[MAS].replace("`<string_view>`", "its header")}) == ["std::string_view in mas.views"],
          "B43: a tool of the last chapter whose header is never named is red")
    # What readers typed (tests/fixtures/book_replies.json) goes to cells that are there; the gate checks the replies.
    _, _, out = lint(texts, final=True, qids=items)
    cells = [w for w in out["dump"]["widgets"] if w["kind"] == "cell" and w["d"]["form"] == "task"]
    typed = json.loads((REPO / "tests" / "fixtures" / "book_replies.json").read_text(encoding="utf-8"))
    there = {f"{w['section']}/{w['id']}" for w in cells}
    check(set(typed) == there, "R81: every task cell of the book has answers that readers typed, and no answer waits for a cell",
          str(sorted(set(typed) ^ there)))
    # A box that the reader must name is not called like a word of the book: `cast` for votes, after static_cast.
    words = {w.lower() for e in out["dump"]["glossary"] for w in (e["term"], *e["also"])}
    named = {n: f"{w['section']}/{w['id']}" for w in cells for n in re.findall(r"\b(?:named|called|call the element) ([a-z_]+)", w["d"]["task"])}
    check(len(named) > 10 and not words & set(named), "B11: no task asks for a name that is a word of the glossary", str({n: at for n, at in named.items() if n in words}))
    broken = [{**w, "d": {**w["d"], "coach": [[r">=" if "200" in r and ">=" in r else r, s] for r, s in w["d"]["coach"]]}} for w in cells]
    r = subprocess.run(["node", "tests/lib/book_cells.mjs"], cwd=REPO, input=json.dumps(broken).encode(), capture_output=True)
    check(r.returncode == 1 and b"[R81]" in r.stdout and b">= 230" in r.stdout, "R81: a reply that is not true of what was typed is red",
          r.stdout.decode("utf-8", "replace"))
    loose = [{**w, "d": {k: v for k, v in w["d"].items() if k != "needs"}} for w in cells]
    r = subprocess.run(["node", "tests/lib/book_cells.mjs"], cwd=REPO, input=json.dumps(loose).encode(), capture_output=True)
    check(any("needs" in w["d"] for w in cells) and r.returncode == 1 and b'the reject "int eggs(int dozens)' in r.stdout,
          "R81: without `needs`, a function that forgets its constexpr would pass", r.stdout.decode("utf-8", "replace"))
    # Must fail, on the chapter that ships.
    for what, rel, old, new, says in (
            ("a section without its checkpoint", BEG, "```checkpoint", "```text", "[B14]"),
            ("a section that never says what you can do now", BEG, "You can now say what", "Now you can say what", "[B14]"),
            ("a word that is never shown in its section", BEG, "[[braces]]", "braces", "[[braces]]"),
            ("a word before its section", BEG, "The shop is open\n```", "The shop is open\n```\n\nA variable.", "[B11] 'variable'"),
            ("a recap line without a link", BEG, ": <<sec:cpp:beg.errors|When the compiler says no>>", "", "[B15]"),
            ("a link to an item that is not there", BEG, "<<qid:cpp_beg_01>>", "<<qid:cpp_beg_11>>", "[R65]"),
            ("an entry that is missing", G + "beg.md", "id: braces", "id: bracess", "the entry braces is not written"),
            ("a section that is missing", BEG, "{#beg.math}", "{#beg.maths}", "sections not written: beg.math"),
            ("a word of chapter 2 without its link in chapter 1", BEG, "[[block-scope|scope]]", "scope", "[B11] 'scope'"),
            ("a word before its section in chapter 2", INTRO, "That is a loop.", "That is a loop, not a function.", "[B11] 'function'"),
            ("a word of chapter 3 without its link in chapter 2", INTRO, "That is a loop.", "That is a loop, not a std::vector.", "[B11] 'std::vector'"),
            ("a link of chapter 3 to a section that is not there", AMA, "<<sec:cpp:ama.headers|", "<<sec:cpp:ama.header|", "[R65]"),
            ("a word of chapter 4 in chapter 3", AMA, "At closing time the baker", "At closing time the destructor", "[B11] 'destructor'"),
            ("a word of chapter 4 that its section never shows", INT, "[[raii|RAII]]", "RAII", "[[raii]]"),
            ("a word of chapter 5 in chapter 4", INT, "The lamp does it.", "The lamp does it. No smart pointer is needed.", "[B11] 'smart pointer'"),
            ("a word of chapter 5 that its section never shows", EXP, "[[weak-ptr|std::weak_ptr]]", "std::weak_ptr", "[[weak-ptr]]"),
            ("a link of chapter 5 to a section that is not there", EXP, "<<sec:cpp:exp.threads|", "<<sec:cpp:exp.thread|", "[R65]"),
            ("a word of chapter 6 in chapter 5", EXP, "Even the text came out well", "Even the padding came out well", "[B11] 'padding'"),
            ("a word of chapter 6 that its section never shows", MAS, "[[stride]]", "stride", "[[stride]]"),
            ("a word of chapter 6 before its section", MAS, "Memory is counted in", "The cache is counted in", "[B11] 'cache'"),
            ("a link of chapter 6 to a section that is not there", MAS, "<<sec:cpp:mas.simd|", "<<sec:cpp:mas.avx|", "[R65]"),
            ("an idea that is folded away and never linked", INTRO, "[[static-cast|static_cast]]", "static_cast", "[[static-cast]]"),
            ("a recap with a fence that is no text", INTRO, "One chapter ago, a loop was something on a jumper.",
             "```cpp body id=recap-code\nint one = 1;\n```\n\nOne chapter ago.", "[B15]"),
            ("a cell without its last word", INTRO, "\nmiss: From left to right: the cast around rolls, the slash, trays, the semicolon.", "", "[R81]")):
        check(old in texts[rel], f"the shipped {rel} still holds {old!r}")
        rows = faults({**texts, rel: texts[rel].replace(old, new, 1)})
        check(any(says in x for x in rows), f"{says}: {what} is red in the shipped chapter", "\n".join(rows) or "no error")


def wiring_cases() -> None:
    """What nothing else would notice: a course that the page or the service worker does not know, and a
    book-reader.js that is not the one of src/book-reader.js (docs/evals/ENGINEERING.md, job 1)."""
    src, tidy = "src/book-reader.js", lambda text, **k: (lambda errors: (b.drop_comment_lines(text, label="x", errors=errors, **k), errors))([])
    keep = {rel: bg.read(rel) for rel in (bg.TEMPLATE, "sw.js", src, "book-reader.js")}

    def red(what: str, rel, old: str, new: str, says: str) -> None:
        check(keep[rel].count(old) == 1, f"{rel} still holds {old[:50]!r} once")
        bg.write(rel, keep[rel].replace(old, new))
        code, out = bg.build("--check")
        check(code == 1 and says in out, f"{what} is red", out[-600:])
        bg.write(rel, keep[rel])

    code, out = bg.build("--check")
    check(code == 0, "the page, the service worker and the reader as they are pass", out[-600:])
    for c in b.COURSES:
        entry = re.search(rf"(?:(?<=\n)    |(?<= )){c}: \{{ label: .*? \}},?\s", keep[bg.TEMPLATE])
        check(entry is not None, f"the page has the course {c}")
        red(f"a course that the page does not know ({c})", bg.TEMPLATE, entry[0], "", "template: const COURSES has the courses")
        for kind, key in (("book", "book"), ("glossary", "gloss")):
            line = next(x for x in keep["sw.js"].split("\n") if f"'/{kind}-{c}.json'" in x)
            red(f"{kind}-{c}.json that the service worker does not know", "sw.js", line + "\n", "", f"sw.js: VERSIONED has no `'/{kind}-{c}.json'")
    red("a course that build.py does not know", bg.TEMPLATE, "  const COURSES = {", "  const COURSES = {\n    beer: { label: 'Beer', title: 'Beer', langs: ['sql'], about: 'Beer' },", "template: const COURSES has the courses {'beer'")
    red("a course with other languages in the page", bg.TEMPLATE, "title: 'Testing AI Output', langs: ['python', 'sql']", "title: 'Testing AI Output', langs: ['sql', 'python']", "'evals': ('sql', 'python')}, build.py has")
    red("a course without its line for the home screen", bg.TEMPLATE, ", about: 'Say how good an answer is, with numbers'", "", "template: const COURSES has the courses {'data'")
    red("a file of the service worker under the key of another", "sw.js", "PARAMS.get('gloss_data')", "PARAMS.get('book_data')", "sw.js: VERSIONED has no `'/glossary-data.json'")
    first = "  const KEEP = 5;\n"
    red("a template literal over two lines in the reader", src, first, first + "  const TWO = `one\n  // two`;\n", "src/book-reader.js: [E83] a template literal over more than one line: 'const TWO")
    red("code behind a comment on its line", src, first, "  /* five */ const KEEP = 5;\n", "[E83] code behind a comment")
    red("a template literal in a template literal over two lines", src, first, first + "  const LIST = (xs) => `<ul>${xs.map((x) => `\n    // ${x}\n  `)}</ul>`;\n",
        "src/book-reader.js: [E83] a template literal over more than one line: 'const LIST")
    red("a quoted string over two lines", src, first, first + "  const TWO = 'one\\\n  // two';\n", "[E83] a quoted string that does not end on its line")
    red("a comment that begins behind code and runs on", src, first, "  const KEEP = 5; /* five\n  // or six */\n", "[E83] a comment behind code that does not end on its line")
    red("a comment that does not end", src, "\n})();\n", "\n})();\n/* the end\n", "[E83] a comment that does not end: '/* the end'")
    red("a reader whose source was changed without a build", src, first, "  const KEEP = 6;\n", "book-reader.js: differs from src/book-reader.js")
    red("a reader that was edited by hand", "book-reader.js", first, "  const KEEP = 6;\n", "book-reader.js: differs from src/book-reader.js")
    bg.write("book-reader.js", "x")
    code, out = bg.build()
    check(code == 0 and bg.read("book-reader.js") == keep["book-reader.js"], "the build writes the reader anew", out[-600:])
    (bg.TREE / "book-reader.js").unlink()
    code, out = bg.build("--check")
    check(code == 1 and "book-reader.js: differs from" in out, "a reader that is missing is red", out[-600:])
    bg.write("book-reader.js", keep["book-reader.js"])

    code, out = in_tree("node", "--check", "book-reader.js")
    lines = keep["book-reader.js"].split("\n")
    check(code == 0 and not [x for x in lines[1:] if x.strip().startswith(("//", "/*", "* "))], "the reader that the page loads is a program without comment lines", out)
    bare = re.sub(r"^[ \t]*(?:/\*.*?\*/|//[^\n]*)[ \t]*\n", "", keep[src], flags=re.M | re.S).split("\n")
    check(bare == lines[1:], "and each line of code in it is that of the source, in the same order", str([x for x in zip(bare, lines[1:]) if x[0] != x[1]][:2]))
    odd = ("a = x.split('`');", "a = { '`': 'backtick', \"`\": 1 };", "a = x.replace(/`/g, '');", "a = [/`(?:\\\\[^]|[^`\\\\])*`/];", "f(!/[`'\"]/.test(x));")
    check(all(tidy(x) == (x, []) for x in odd), "a backtick in a quoted string or a regular expression opens nothing", str([tidy(x) for x in odd]))
    bad = ("a = `one\n// two`;", "a = '`' + `one\n/* two */`;", "a = f(\"it's\", `one\n// two\n`);", "a = x / 2 + `one / 3\n// two`;",
           "a = `${b.map((x) => `\n// ${x}`)}`;", "a = `it's ${'`'}\n// two`;", "a = `${{ b: '}' }.b} ${`c`}\n// two`;", "if (x) /`/.test(y) && `one\n// two`;", "a = x++ / 2 + `/\n// two`;", "a = 'one\\\n// two';")
    check(all(tidy(x, blocks=k)[1] for x in bad for k in (True, False)), "a template literal over two lines is refused beside them, too", str([tidy(x) for x in bad]))
    whole = ("a = `${b.map((x) => `${x / 2}`).join('')}`;", "a = `it's`;  // it's `", "a = b / 2 + '/' + c / 2;", "a = '//' + `http://${b}`;", "a = [/[/`]/, /\\/`/];", "a = b; /* ` */ c = '\\'';")
    check(all(tidy(x, blocks=k) == (x, []) for x in whole for k in (True, False)), "a line that closes all that it opens stays as it is", str([tidy(x) for x in whole]))
    check(tidy("a = (b) / 2 + `/${c}`;")[1], "a slash that may divide or open a regular expression is refused where the two differ: a doubt is an error, and no line is lost")
    check(tidy("a; /* one\n// two */\nb;\n// three") == ("a; /* one\n// two */\nb;", []), "without `blocks` a comment behind code keeps all its lines, for the last of them ends it", str(tidy("a; /* one\n// two */\nb;")))
    check(tidy("a;\n  /* one\n   two `\n   // three */\n// four\nb;  // five\n/** six */\nc;", blocks=True) == ("a;\nb;  // five\nc;", [])
          and tidy("/* one */\na;") == ("/* one */\na;", []), "comments of one line and of many go, and one behind code stays; without `blocks` only those with //")


def map_cases() -> None:
    """The real concept map meets the shipped files: what a card shows under "Used in" (B26), and the section
    of each C++ tier item (E84). Each track writes its own part of the map, and one build reads them all."""
    cmap = json.loads((SRC / "concepts.json").read_text(encoding="utf-8"))
    bank = (REPO / "src" / "index.template.html").read_text(encoding="utf-8")
    ids = list(dict.fromkeys(re.findall(r'\bid"?:\s*["\']((?:py|sql|js|rs|cpp|cuda|hip)_(?:intro|ama?|int|exp|mas)_\d+)["\']', bank)))
    check(len(ids) == 350, f"the bank has 350 core questions (found {len(ids)})")
    cards = {}
    for track, prefix in b.BEG_PREFIX.items():
        mine = [q for q in ids if q.startswith(prefix + "_")]
        words = json.loads((REPO / "books" / f"glossary-{track}.json").read_text(encoding="utf-8"))["entries"]
        cards[track] = [(e["id"], e["q"], [q for q in mine if e["id"] in cmap["assumes"][q]]) for e in words]
    wrong = [f"{t} {cid}: {sorted(set(need) - set(q))} missing" for t, rows in cards.items() for cid, q, need in rows if set(need) - set(q)]
    check(not wrong, "B26: each card names every core question whose `assumes` lists its word, in all seven tracks", "; ".join(wrong[:3]))
    wrong = [f"{t} {cid}" for t, rows in cards.items() for cid, q, _ in rows if len(set(q)) != len(q) or q != sorted(q, key=ids.index)]
    check(not wrong, "B26: the questions of a card stand in the order of the track, each once", "; ".join(wrong[:3]))
    tiers = {t: {q.split("_")[1][:2] for _, q, _ in rows for q in q} for t, rows in cards.items()}
    check(all({"in", "am", "ex"} <= x for x in tiers.values()), "B26: no tier name is lost (`py_am_01` and `cpp_ama_01`)", str(tiers))
    index = (REPO / "beginner-bundle.js").read_text(encoding="utf-8")
    of = json.loads(re.search(r'"of":\s*(\{[^{}]*\})', index).group(1))
    lost = [f"cpp_beg_{k:02}" for k in range(1, 11) if f"cpp_beg_{k:02}" not in of]
    check(not lost, "E84: each C++ tier item leads to a book section", ", ".join(lost))


def build_cases() -> None:
    page = json.loads(read_or("books/book-cpp.json", "null"))
    code, out = bg.build()
    check(code == 0 and not page and not (bg.TREE / "books" / "book-cpp.json").exists(), "E80: without text there is no book file", out)
    shipped = bg.read("index.html")
    for rel, text in TEXTS.items():
        bg.write(bg.CONTENT / rel, text)
    code, out = bg.build()
    page = json.loads(read_or("books/book-cpp.json", "null"))
    check(code == 0 and page and page["track"] == "cpp" and "beg.variables" in out and "words in widgets" in out,
          "E80, B3: with the samples the build writes books/book-cpp.json and prints the word table", out)
    bare = lambda s: re.sub(r"'sha256-[^']+'|/\*@ASSET_V\*/.*?/\*@END_ASSET_V\*/", "", s)
    now = bg.read("index.html")
    check(now != shipped and bare(now) == bare(shipped) and "/*@BOOKS_ON*/[]/*@END_BOOKS_ON*/" in now,
          "E79, E81: the text of a book changes only hashes in the page, and a book that is not `final` stays off")
    words = json.loads(read_or("books/glossary-cpp.json", "null"))
    entry = next((e for e in (words or {}).get("entries", []) if e["id"] == "variable"), {})
    check(words and words["schema"] == 1 and set(entry) == {"id", "term", "also", "keys", "section", "def", "h", "example", "x", "see", "q"}
          and entry["section"] == "beg.variables" and "variable-use" in entry["keys"] and "<" not in entry["def"],
          "R125: the glossary file has what the page and `glossary <word>` show", str(entry))
    first = (bg.TREE / "books" / "book-cpp.json").read_bytes()
    bg.build()
    check(first == (bg.TREE / "books" / "book-cpp.json").read_bytes() and b"\r" not in first, "E91: the same input gives the same bytes")
    src = bg.read("build.py")
    bg.write("build.py", src.replace('f"books/book-{t}.json": (620, 180)', 'f"books/book-{t}.json": (4, 180)'))
    code, out = bg.build("--check")
    check(code == 1 and bg.tags(out) == {"E83"}, "E83: a book over its budget is red", out)
    bg.write("build.py", src)
    for f in (bg.TREE / bg.CONTENT / "books" / "cpp").glob("*.md"):
        f.unlink()
    code, out = bg.build("--check")
    check(code == 1 and "left over" in out, "E80: the file of a book that has no text now is red", out)
    code, out = bg.build()
    check(code == 0 and not list((bg.TREE / "books").glob("book-cpp*")), "E80: the build takes that file away", out)
    for rel, text in TEXTS.items():
        bg.write(bg.CONTENT / rel, text)
    code, out = bg.build("--content", "tests/fixtures/book")
    check(code == 2, "--content without --dump-book is refused", out)
    shutil.rmtree(bg.TREE / bg.CONTENT / "books" / "sql", ignore_errors=True)
    (bg.TREE / bg.CONTENT / "glossary" / "sql" / "terms.json").unlink(missing_ok=True)
    sql = bg.CONTENT / "glossary" / "sql" / "beg.md"
    bg.write(sql, "id: where\nterm: WHERE\nsection: sql_beg_99\ndef: Keeps some rows.\nexample: SELECT 1;\n")
    code, out = bg.build("--check")
    check(code == 1 and "B23" in bg.tags(out), "B23: an entry of a track without a book names a beginner item", out)
    (bg.TREE / sql).unlink()
    sheet = bg.CONTENT / "cpp" / "cheatsheet.md"
    keep = bg.read(sheet)
    bg.write(sheet, keep + "\nMore: <<sec:cpp:beg.variables>>.\n")
    code, out = bg.build("--check")
    check(code == 1 and "the cpp book is not final yet" in out, "R17: a lesson that links to a book which is not out is red", out)
    bg.write(sheet, keep)
    with tempfile.TemporaryDirectory() as d:
        for track, text in (("cpp", '{"final": true}'), ("sql", '{"final": false}'), ("rust", "["), ("hip", "[]"), ("cuda", '{"final": 1}')):
            (Path(d) / "books" / track).mkdir(parents=True)
            (Path(d) / "books" / track / "book.json").write_text(text, encoding="utf-8")
        check(b.final_books(Path(d)) == ("cpp",), "R17: only `final: true` lets lessons link to a book", str(b.final_books(Path(d))))


def read_or(rel: str, default: str) -> str:
    return bg.read(rel) if (bg.TREE / rel).is_file() else default


def in_tree(*command: str) -> tuple[int, str]:
    r = subprocess.run(command, cwd=bg.TREE, capture_output=True)
    return r.returncode, (r.stdout + r.stderr).decode("utf-8", "replace")


def write_book(texts: dict[str, str]) -> str:
    shutil.rmtree(bg.TREE / "mutated", ignore_errors=True)
    for rel, text in texts.items():
        bg.write("mutated/" + rel, text)
    return "mutated"


def gate_cases() -> None:
    for rule, what, rows, says in (
            ("B48", "an accept line that does not pass", [(BEG, "accept: int trays{6};", "accept: int trays{6;")], "must pass"),
            ("B48", "a reject that passes", [(BEG, "reject: trays = 6;", "reject: int trays = 6;")], "must fail"),
            ("B48", "a reject with another message", [(BEG, "=> missing `;`", "=> wrong type")], "without"),
            ("R81", "a reject that no coach line or `miss` answers in plain words",
             [(BEG, "The box does not exist yet.", "The structure is off.")], "the engine's words"),
            ("B48", "a starting text that is the answer", [(BEG, "start: int\n", "start: int trays = 6;\n")], "the answer already"),
            ("B49", "a screen line that the block never prints", [(BEG, "  screen 12\n", "  screen 30\n")], "no line of the output"),
            ("B49", "a scene that stops before the last line", [(EXP, "  screen kitchen closed\n", "  screen timer gone after 25\n")],
             "not the last line"),
            ("B49", "screen lines in another order", [(EXP, "  screen baking for 25\n", "  screen timer gone after 25\n"),
                                                      (EXP, "minutes=25 gone\n  screen timer gone after 25\n", "minutes=25 gone\n  screen baking for 25\n")],
             "no line of the output here"),
            ("R81", "a coach pattern that hangs, in a book without questions", None, "ms"),
            ("E77.4", "a typed answer that is also listed as wrong", [(BEG, "  answer: 3\n", "  answer: 3\n  wrong: 3 => No, that is the other one.\n")],
             "should be wrong")):
        texts = changed(*rows) if rows else {BEG: NO_QUESTIONS}
        code, out = in_tree(sys.executable, "tests/book_gate.py", "--dry-run", "--content", write_book(texts))
        check(code == 1 and says in out, f"{rule}: {what} is red in the gate", out)
    code, out = in_tree(sys.executable, "tests/book_gate.py", "--dry-run", "--content", write_book(TEXTS))
    check(code == 0 and "no compiler" not in out, "the samples pass the gate's offline checks", out)
    keep = (REPO / "docs" / "v5" / "BOOK-CPP.md").read_text(encoding="utf-8").replace("\r\n", "\n")      # the copy has no docs/
    bg.write("docs/v5/BOOK-CPP.md", keep.replace("piece: = | the equals sign", "piece: = | the equal sign", 1).replace(
        "  int eggs = 24;\n  double flour_kg", "  int eggs = 25;\n  double flour_kg", 1))
    code, out = in_tree(sys.executable, "tests/book_gate.py", "--dry-run")
    check(code == 1 and "is not sample A" in out and "is not the fifteen entries" in out and "is not sample B" not in out,
          "a sample that differs from the text of the spec is red", out)
    recorded = "tests/fixtures/book_gate_selftest.json"
    keep = bg.read(recorded)
    bg.write(recorded, "{}\n")
    code, out = in_tree(sys.executable, "tests/book_gate.py", "--dry-run", "--content", write_book(TEXTS))
    check(code == 1 and "no recorded result" in out, "B50: a self-test without its recorded results is red", out)
    bg.write(recorded, keep)


def leak_cases() -> None:
    """Books with every kind of leak, in every place that the page shows."""
    template = bg.read(bg.TEMPLATE)
    question = lambda qid: json.JSONDecoder().raw_decode(template, template.rindex("{", 0, re.search(rf'"id":\s*"{qid}"', template).start()))[0]
    key = lambda qid: question(qid)["assertion"]["structure"]
    prompt = lambda qid: " ".join(question(qid)["prompt"].replace("`", "").split()[:9])
    bg.install(bg.ITEMS, bg.POOL)
    write_item = next(i for i in bg.ITEMS["items"] if i["fmt"] == "write")
    secret = next(i for i in bg.POOL["items"] if len(i.get("code", [])) and len(" ".join(i["code"]).split()) > 5)

    def leaks(*rows: tuple[str, str, str]) -> tuple:
        code, out = in_tree("node", "tests/answer_leak.mjs", "--book", write_book(changed(*rows)))
        lines = [x.strip() for x in out.split("\n") if re.match(r"\s+B3\d ", x)]
        return code, "\n".join(lines) or out, lambda *parts: any(all(p in x for p in parts) for x in lines)

    one_hot = key("cpp_ama_09")
    for old, new in (("one_hot", "tray_row"), ("label", "spot"), ("num_classes", "slots")):
        one_hot = re.sub(rf"\b{old}\b", new, one_hot)
    larger = re.sub(r"\bmax_of\b", "bigger_tray", key("cpp_intro_10"))
    full = key("cpp_ama_03").split(" = ")
    code, out, found = leaks((BEG, "\n```checkpoint\n", (
        f"\nThe line is `{key('cpp_intro_01')}` here. It reads: {prompt('cpp_intro_01')}.\n\n"
        f"### Now `{key('cpp_intro_02')}` and {prompt('cpp_intro_02')}\n\n"
        f"```text\n{key('cpp_intro_04')}\n{prompt('cpp_intro_04')}\n```\n\n"
        f"A pair of `{full[0]} =` and `{full[1]}` spans.\n\n"
        f"Inline: `{' '.join(secret['code'])}`, and `int epsilon = 9;` too.\n\n"
        f"```cpp body id=copy-one\n{write_item['q']['assertion']['structure']}\n```\n\n"
        f"```cpp body id=copy-two\n{one_hot}\n```\n\n```cpp item id=copy-three\n{larger}\n```\n\n"
        "```cpp item id=names\nstruct Crate {\n  int size() const { return 3; }\n};\nint tile_count = 2;\nint pans = 1, scale = 2;\n"
        "#define ratio 4\ntypedef int owned;\nenum Shelf { top, full };\n```\n\n"
        f"```cpp body id=same-line\nif (queue.empty()) {{ {key('cpp_ama_02')} }}\n```\n\n"
        f"```cpp body id=in-lines\nint pans = 3;\n{key('cpp_ama_07')}  // {prompt('cpp_ama_07')}\nint more = 4;\n```\n\n"
        f"```cpp body id=printed\nint pans = 3;\n```\n\n```output\n{key('cpp_intro_05')}\n```\n\n"
        "```cpp body id=secret\n" + "\n".join(secret["code"]) + "\n```\n\n```checkpoint\n")))
    check(code == 1 and found("B30", "inline code", "cpp_intro_01"), "B30: an answer in backticks is found", out)
    check(found("B35", "cpp_intro_01"), "B35: a quoted prompt is found", out)
    check(found("B30", "cpp_intro_02") and found("B35", "cpp_intro_02"), "B30, B35: a key and a prompt in a heading are found", out)
    check(found("B30", "text fence", "cpp_intro_04") and found("B35", "cpp_intro_04"), "B30, B35: the same in a `text` fence", out)
    check(found("B30", "the output of printed", "cpp_intro_05"), "B30: an answer in an output is found", out)
    check(found("B30", "inline code joined", "cpp_ama_03"), "B30: an answer in two pairs of backticks is found", out)
    check(found("B30", write_item["id"]), "B30: the answer of a beginner `write` item is found", out)
    check(found("B30", "cpp_ama_02", "same-line", "one statement"), "B30: an answer beside other code on its line is found", out)
    check(found("B30", "cpp_ama_07", "in-lines"), "B30: an answer between other lines is found", out)
    check(found("B35", "cpp_ama_07"), "B35: a prompt in a comment is found", out)
    check(found("B31", "cpp_ama_09") and not found("B30", "cpp_ama_09"), "B31: a key under other names is found", out)
    check(found("B31", "cpp_intro_10"), "B31, B33: a key whose function has another name is found", out)
    check(all(found("B32", f"`{n}`") for n in ("tile_count", "size", "scale", "ratio", "owned", "full")),
          "B32: reserved names are found, also behind a comma and in #define, typedef and enum", out)
    check(found("B32", "inline code", "`epsilon`"), "B32: a reserved name in inline code is found", out)
    places = {re.search(r"B34 (\S+):", x).group(1) for x in out.split("\n") if x.startswith("B34 ") and secret["id"] in x}
    check(len(places) == 2, "B34: the code of an exam item is found, in a block and in inline code", out)
    code, out, found = leaks(
        (BEG, "title: Two boxes on a shelf", "title: " + prompt("cpp_intro_01")),
        (BEG, "accept: int trays{6};", "accept: " + key("cpp_intro_01")),
        (BEG, "start: int\n", "start: " + key("cpp_intro_02") + "\n"),
        (BEG, 'std::cout << "loaves";', key("cpp_intro_04")),
        (BEG, "    int jam_jars = 4;", "    " + key("cpp_ama_07")),
        (BEG, "```cpp body id=first-box\n", f"```cpp body id=half-one\n{full[0]} =\n```\n\n```cpp body id=half-two\n{full[1]}\n```\n\n"
              "```cpp body id=first-box\n"),
        (G + "beg.md", "example:\n  int eggs = 24;", "example:\n  " + key("cpp_ama_02")),
        (EXP, "code: auto timer = std::make_unique<OvenTimer>(25);", "given: " + key("cpp_intro_05").replace("\n", " ")
              + "\ncode: auto timer = std::make_unique<OvenTimer>(25);"))
    check(found("B35", "cpp_intro_01"), "B35: a prompt in the title of a widget is found", out)
    check(found("B30", "(cell,", "cpp_intro_01") and found("B30", "(cell,", "cpp_intro_02"), "B30: answers in `accept` and `start` are found", out)
    check(found("B30", "(question,", "cpp_intro_04"), "B30: an answer in the code of a `predict` is found", out)
    check(found("B30", "(question,", "cpp_ama_07"), "B30: an answer in a checkpoint is found", out)
    check(found("B30", "blocks of the section joined", "cpp_ama_03"), "B30: an answer in two blocks is found", out)
    check(found("B30", "glossary/cpp/beg.md", "(example,", "cpp_ama_02"), "B30: an answer in a glossary example is found", out)
    check(found("(anatomy", "cpp_intro_05"), "B30: an answer in the `given` of a piece widget is found", out)
    code, out = in_tree("node", "tests/answer_leak.mjs", "--book", write_book(TEXTS))
    check(code == 0 and "PASS  cpp book" in out, "the samples leak nothing, also beside the beginner fixture", out)
    code, out = in_tree("node", "tests/answer_leak.mjs", "--book", "no/such/dir")
    check(code == 2 and "no such folder" in out, "a folder that is not there is an error", out)
    names = in_tree("node", "--input-type=module", "-e", """
import { loadPatternEngines, readTemplate, loadTrackQuestions, flattenTiers } from './tests/lib/template_extract.mjs';
import { reservedNames } from './tests/lib/book_leak.mjs';
const t = readTemplate();
console.log([...reservedNames(loadPatternEngines(t).CppEngine, flattenTiers(loadTrackQuestions(t, 'cpp')).map((x) => x.q)).keys()].join(' '));""")[1]
    listed = re.search(r"\| B32 \| Reserved names\. The book declares nothing named: `([^`]+)`",
                       (REPO / "docs" / "v5" / "BOOK-CPP.md").read_text(encoding="utf-8")).group(1)
    check(set(names.split()) == set(listed.split()), "B32: the names found in the bank are the list of the spec",
          str(set(names.split()) ^ set(listed.split())))
    names = in_tree("node", "--input-type=module", "-e", """
import { langFor } from './tests/lib/book_langs.mjs';
import { reservedNames } from './tests/lib/book_leak.mjs';
const key = 'class Crate:\\n    def __init__(self, kg):\\n        self.kg = kg\\n    def lift(self):\\n        return self.kg';
console.log([...reservedNames(langFor('python', {}), [{ id: 'q' }], { q: [key] }).keys()].join(' '));""")[1]
    check(sorted(names.split()) == ["Crate", "lift"], "B32: in Python the names of a key are reserved, `__init__` is not", names)


# (track, rule, what is broken, old text in its 01-beg.md or book.json, new text, part of the message)
OTHER_MUTATIONS = [
    ("python", "R81", "a cell with `expect` and no `key`", 'key: print("Closed")\n', "", "`key`"),
    ("javascript", "R81", "a cell with a `key` and no `expect`", "expect: Closed\n", "", "`key`"),
    ("python", "B42", "a `file` fence in a book of one language", "```widget cell id=own-sign", "```file name=coats.csv\n```\n\n```widget cell id=own-sign", "unknown fence `file"),
    ("python", "R70", "an `accept` on the line and below it", "accept: print('Closed')", "accept: print('Closed')\n  print('Closed')", "one line, or a block"),
    ("python", "R70", "a widget with `lang` in a book of one language", "title: Write your own sign\n",
     "title: Write your own sign\nlang: python\n", "unknown key `lang`"),
    ("sql", "R70", "a question with `lang` in a book of one language", "  code: SELECT [[1]] FROM mechanics;\n",
     "  lang: sql\n  code: SELECT [[1]] FROM mechanics;\n", "unknown key `lang`"),
    ("python", "B42", "the fence of another language in a book of one language", "```python body id=sign\n", "```sql body id=sign\n", "`python`"),
    ("python", "B43", "flags that only C++ has", "```python body id=sign\n", "```python body threads id=sign\n", ""),
    ("python", "B40", "`warn=` where no compiler warns", "danger id=endless", 'danger id=endless warn="loop"', "warn"),
    ("cuda", "B40", "an output below code that the compiler refuses", "__global__ int rooms() {\n  return 1;\n}\n```",
     "__global__ int rooms() {\n  return 1;\n}\n```\n\n```output\n1\n```", ""),
    ("sql", "R100", "a row that is too long", "    Nissan 1996\n", "    Nissan 1996 4 5\n", "does not fit"),
    ("sql", "R100", "a test on a column that is not there", "where year > 1996", "where years > 1996", "no column"),
    ("sql", "R100", "a test that compares a number with a text", "where year > 1996", "where year > old", "another kind"),
    ("python", "R100", "a table outside SQL", "  box jars int 4 new\n", "  table jars n\n    4\n", "SQL"),
    ("cuda", "R100", "local numbers without groups", "groups=8 as=block ids=local", "ids=local", "whole part"),
    ("rust", "R70", "a `vary` cell", "key: println!(\"Closed\");\nreject: print(\"Closed\"); => structure mismatch\ncoach: ^\\s*print\\( => Rust wants println with a ! behind it.\n"
     "miss: The name, a !, brackets, a text and a semicolon.\noutput: Closed\n", "code: let a = {{n:int 1..9=2}};\noutput: {{n}}\n", ""),
    ("python", "B40", "an `error=` of one letter", "error=\"NameError: name 'tray' is not defined\"", 'error="n"', "no phrase"),
    ("python", "B47", "a wrong result without what the fixed code shows", "output: 6\n", "", "`output`"),
    ("python", "B47", "a `because` that nobody knows", "because: wrong result", "because: it is slow", "`because`"),
    ("rust", "B47", "`endless` where the page runs nothing", "widget spot id=no-mut\n", "widget spot id=no-mut\nbecause: endless\nfixed: let pans = 4;\n", "`because`"),
    ("python", "B46", "`asks` outside SQL", "widget predict id=order\n", "widget predict id=order\nasks: rows\n", "`asks`"),
    ("python", "R81", "a coach line in a cell without a task", "task: Show the word Closed.\ncode: print(\"Open\")\nkey: print(\"Closed\")\naccept: print('Closed')\nreject: print(\"closed\")\n",
     "code: print(\"Open\")\n", "`coach`"),
    ("python", "R81", "a `syntax` line in a book of one language", "miss: ", "syntax: ,$ => A comma too many.\nmiss: ", "is for a course"),
    ("rust", "B40", "an async function in a program", "body async id=wait-for-it", "item async id=wait-for-it", "the kind"),
    ("cuda", "B40", "`async` outside Rust", "```cuda body id=", "```cuda body async id=", ""),
    ("hip", "B82", "a lane counted in groups of 32", "```hip item id=", "```hip item id=lane-of\nint lane_of(int t) { return t % 32; }\n```\n\n```hip item id=", "64 lanes"),
    ("hip", "R65", "a link to a section that is not there", "<<sec:cuda:beg.kernels|", "<<sec:cuda:beg.kernel|", ""),
]
# A piece of each book that the gate must refuse, and what it says.
OTHER_GATE = [
    ("python", 'print("Open")\nprint(2 + 3)', 'print("Open")\nprint(2 + 4)', "the book says"),
    ("sql", "    Honda 1995\n", "    Honda 1885\n", "has no row Honda | 1885"),
    ("sql", "3  | Frank Castillo\n", "4  | Frank Castillo\n", "the book says"),
    ("javascript", "expect: Closed\n", "expect: Shut\n", "the key prints"),
    ("rust", "reject: let lid = 7;", "reject: let lid = 6;", "must fail"),
    ("cuda", "reject: int chair = 0;", "reject: int chair = threadIdx.x;", "must fail"),
    ("hip", "reject: int chair = 0;", "reject: int chair = threadIdx.x;", "must fail"),
]


def other_cases() -> None:
    """The six books beside C++ (BOOK-CPP.md 9): the parser, the build, the gate and the leak test, each once green and then red."""
    def dump(track: str, texts: dict[str, str]) -> tuple[int, str]:
        cpp = {k: v for k, v in TEXTS.items() if k.startswith("books/cpp/")}
        whole = {**{k: v for t in OTHERS for k, v in OTHERS[t].items()}, **cpp, **texts}
        whole["books/cpp/book.json"] = (SRC / "books" / "cpp" / "book.json").read_text(encoding="utf-8")
        return in_tree(sys.executable, "build.py", "--dump-book", track, "--content", write_book(whole))
    for track in OTHERS:
        code, out = dump(track, {})
        check(code == 0 and f'"track": "{track}"' in out or f'"track":"{track}"' in out, f"the {track} fixture is clean", out[-600:])
    for track, rule, what, old, new, part in OTHER_MUTATIONS:
        rel = f"books/{track}/01-beg.md"
        text = OTHERS[track][rel]
        check(text.count(old) >= 1, f"the {track} fixture still holds {old[:40]!r}")
        code, out = dump(track, {rel: text.replace(old, new, 1)})
        said = [x for x in out.split("\n") if re.search(r"\[[A-Z]+[\d.]+\]", x[:300]) and not x.startswith("{")]
        check(code == 1 and any(f"[{rule}]" in x and part in x for x in said), f"{rule}: {track}: {what} is red", "\n".join(said)[:600] or out[-300:])

    # An idea of another track's map with its home in this book: `hip:intro.memory` on `cuda:byte` (L-28).
    place = lambda ref: {"taught": [{"kind": "book", "ref": ref, "probe": ""}]}
    tracks = {"cpp": {"byte": place("hip:intro.memory"), "int": place("beg.names")}, "hip": {"wave": place("beg.waves")},
              "cuda": {"byte": {"taught": place("intro.bytes")["taught"] + place("hip:intro.memory")["taught"]}}}
    homes = lambda t, errors: {c: [p["ref"] for p in e["taught"]] for c, e in b.book_ideas(tracks, t, errors).items()}
    errors: list[str] = []
    check(homes("hip", errors) == {"wave": ["beg.waves"], "byte": ["intro.memory"] * 2} and homes("cuda", errors) == {"byte": ["intro.bytes"]}
          and homes("cpp", errors) == {"byte": [], "int": ["beg.names"]} and not errors, "B63: a borrowed idea has its home in the book that teaches it", str(errors))
    tracks["cpp"]["byte"] = place("hip:beg.waves")
    homes("hip", errors)
    check(len(errors) == 1 and "'byte' has its home in" in errors[0], "B63: one idea, two homes in one book is red", str(errors))

    # Build: planned books, not final. Their files are there, nothing on the page names them.
    keep = {}
    for texts in OTHERS.values():
        for rel, text in texts.items():
            path = bg.TREE / bg.CONTENT / rel
            keep[path] = path.read_bytes() if path.is_file() else None
            bg.write(bg.CONTENT / rel, text)
    for path in [p for t in OTHERS for part, what in (("glossary", "*"), ("books", "*.md")) for p in (bg.TREE / bg.CONTENT / part / t).glob(what)
                 if p not in keep]:
        keep[path] = path.read_bytes()
        path.unlink()
    code, out = bg.build()
    made = [t for t in OTHERS if (bg.TREE / "books" / f"book-{t}.json").is_file()]
    page = bg.read("index.html")
    check(code == 0 and made == list(OTHERS), "B56, B62: a planned book of each track builds, unwritten chapters are notices", out[-1500:])
    check("/*@BOOKS_ON*/[]/*@END_BOOKS_ON*/" in page and "is not ready yet" in page and "arrives in v5" not in page,
          "B56, R23: a book that is not `final` stays switched off, and no text names a later version")
    for path, text in keep.items():
        # The shipped chapters stay away: they link to the first tier of their track, and this tree has the one of cpp.
        if text is not None and path.suffix + path.parent.parent.name != ".mdbooks":
            path.write_bytes(text)
        elif path.exists():
            path.unlink()
    for t in OTHERS:            # a folder without its book.json is a mistake (E77.1), an absent one is not
        if (folder := bg.TREE / bg.CONTENT / "books" / t).is_dir() and not any(folder.iterdir()):
            folder.rmdir()
    code, out = bg.build()
    check(code == 0 and not [t for t in OTHERS if (bg.TREE / "books" / f"book-{t}.json").is_file()], "E80: and the files go when the text goes", out[-600:])

    bg.write("mutated/x", "")
    for track, old, new, says in OTHER_GATE:
        rel = f"books/{track}/01-beg.md"
        text = OTHERS[track][rel]
        check(old in text, f"the {track} fixture still holds {old[:40]!r}")
        dump(track, {rel: text.replace(old, new, 1)})       # writes the folder
        code, out = in_tree(sys.executable, "tests/book_gate.py", "--book", track, "--dry-run", "--content", "mutated")
        check(code == 1 and says in out, f"the gate refuses it in {track}: {says}", out[-900:])

    # Leaks: the answer of a question, its prompt, and a long key with other names, in each book.
    template = bg.read(bg.TEMPLATE)
    garage = "Define a variable garage_name and set it to 'Terminal Auto'."
    asked = {"python": ["py_intro_01", garage, "garage_name = 'Terminal Auto'"], "javascript": ["js_intro_01", garage, "const garage_name = 'Terminal Auto';"],
             "sql": ["sql_intro_01", "Select all columns from the customers table.", "SELECT * FROM customers;"]}
    for track, prefix in (("rust", "rs"), ("cuda", "cuda"), ("hip", "hip")):
        for qid in re.findall(rf'"id":\s*"({prefix}_intro_\d+)"', template):
            q = json.JSONDecoder().raw_decode(template, template.rindex("{", 0, re.search(rf'"id":\s*"{qid}"', template).start()))[0]
            if answer := (q.get("qa") or {}).get("accept", [None])[0] or q["assertion"].get("structure"):
                asked[track] = [qid, q["prompt"], answer]
                break
    check(all(q in template for q, _, _ in asked.values()), "the questions of the leak cases are in the page")
    for track, (qid, prompt, answer) in asked.items():
        prompt = " ".join(prompt.replace("`", "").split()[:9])
        rel, fence = f"books/{track}/01-beg.md", "js" if track == "javascript" else track
        dump(track, {rel: OTHERS[track][rel].replace("\n```checkpoint\n", f"\n{prompt}.\n\n```{fence} danger id=copy\n{answer}\n```\n\n```checkpoint\n", 1)})
        code, out = in_tree("node", "tests/answer_leak.mjs", "--track", track, "--book", "mutated")
        rows = [x for x in out.split("\n") if re.match(r"\s+B3\d ", x)]
        check(code == 1 and any("B30" in x and qid in x for x in rows), f"B30: an answer in the {track} book is found", out[-900:])
        check(any("B35" in x and qid in x for x in rows) or len(prompt.split()) < 8, f"B35: a prompt in the {track} book is found", out[-900:])
        loop = {"python": "while True:\n    pass", "rust": "loop {}"}.get(track, "while (true) {}")
        for what, text in (("beside a loop that never ends", f"```{fence} danger id=copy\n{answer}\n{loop}\n```"),
                           ("in a sentence", f"Now write {answer.rstrip(';')} and look.")):
            if track == "sql" and "loop" in what or "sentence" in what and "\n" in answer:
                continue
            dump(track, {rel: OTHERS[track][rel].replace("\n```checkpoint\n", f"\n{text}\n\n```checkpoint\n", 1)})
            code, out = in_tree("node", "tests/answer_leak.mjs", "--track", track, "--book", "mutated")
            check(code == 1 and re.search(rf"B30 .*{qid}", out), f"B30: an answer {what} in the {track} book is found", out[-900:])


TABLES, LOAD, PLAN = "books/data/01-tables.md", "books/data/02-load.md", "books/data/book.json"
MAY = "books/data/07-may.md"
COATS, WORLD = "books/data/files/coats.csv", "books/data/world.sql"
ANSWERS, CASES = "books/data/files/answers.csv", "books/data/files/cases.csv"
SAVED = "```file name=answers.csv ids=Q2,Q1 version=2,1 fields=question,answer with=cases.csv\n```\n"
MARKED = "```file name=answers.csv ids=Q1 version=1 fields=answer,mark with=marks.csv\n```\n"
# Files that only some broken copies and cases read.
SPARE = {f"books/data/files/{name}.csv": text for name, text in {
    "pairs": "id,b\nQ1,x\n", "twice": "id,b\nQ1,x\nQ1,y\n", "marks": "id,version,mark\nQ1,1,fail\nQ2,1,pass\n", "later": "id,version,mark\nQ3,2,fail\n",
    "sheet": "no,fact,note\n1,A coat <b>costs</b> two pence.,\n2,\"No umbrellas, please.\",wet\n", "gap": "no,fact\n1,One.\n3,Three.\n", "wide": "no,fact\n1,One  two.\n"}.items()}
LISTED = "```file name=sheet.csv list=fact\n```\n"
SCHEMA = b.page_schema((REPO / "src" / "index.template.html").read_text(encoding="utf-8"))
# (rule, what is broken, file of the two-language sample, old text, new text, part of the message)
COURSE_MUTATIONS = [
    ("R70", "a widget in a language that the course does not have", TABLES, "lang: python\ntitle: Give", "lang: rust\ntitle: Give", "not 'rust'"),
    ("R70", "a question in a language that the course does not have", TABLES, "  lang: python\n  code: ticket", "  lang: js\n  code: ticket", "not 'js'"),
    ("R70", "an entry in a language that the course does not have", "glossary/data/load.md", "lang: python", "lang: cpp", "not 'cpp'"),
    ("R70", "`lang` twice", TABLES, "lang: python\ntitle: Give", "lang: python\nlang: sql\ntitle: Give", "there twice"),
    ("R70", "`lang` on a scene that follows a block, and has that of it", TABLES, "title: Where the zeros go\n", "title: Where the zeros go\nlang: python\n",
     "speaks its language"),
    ("R100", "a `table` in a scene of Python", TABLES, "title: Two coats, one number\n", "title: Two coats, one number\nlang: python\n", "`table` is a part of the SQL book"),
    ("R70", "a word that a `text` does not know", MAY, "```text copy\n", "```text take\n", "take is unknown in a `text` fence"),
    ("B42", "the fence of a third language", TABLES, "```python body id=lost-zeros uses=as-number", "```js body id=lost-zeros", "use `sql`, `python`"),
    ("B41", "a block that uses one of the other language", TABLES, "body id=lost-zeros uses=as-number", "body id=lost-zeros uses=coats",
     "that block is sql, and this is python"),
    ("B41", "a piece widget that uses a block of the other language", TABLES, "id=number-line uses=as-number", "id=number-line uses=coats",
     "that block is sql, and this is python"),
    ("R81", "a cell with a task and no `miss`", TABLES, "miss: Three signs, with zeros in front.\n", "", "in a course"),
    ("R81", "a cell with a task and no `coach`", TABLES, "coach: zfill\\(2\\) => That makes two signs. The paper has three.\n", "", "in a course"),
    # What the language of a part decides: the rules of SQL and of Python, side by side.
    ("B46", "`asks` for a question in Python", TABLES, "code: print(int(\"007\")", "asks: rows\ncode: print(int(\"007\")", "`asks`"),
    ("B45", "a result in a comment of a Python widget", TABLES, "code: print(int(\"007\") == int(\"7\"))", "code: print(int(\"007\") == int(\"7\"))  # True", "'True'"),
    ("B45", "a result in a comment of a SQL widget", TABLES, "code: SELECT '007';", "code: SELECT '007'; -- 007", "'007'"),
    ("B45", "a result in a comment of a Python block", TABLES, "    print(as_number(ticket))", "    print(as_number(ticket))  # 8", "'8'"),
    ("B45", "a result in a comment of a SQL block", TABLES, "ORDER BY ticket;", "ORDER BY ticket; -- 8", "'8'"),
    ("B45", "a result in a Python entry that names no value", "glossary/data/load.md", '  name = "Ida ".strip()   # "Ida"', '  "Ida ".strip()   # "Ida"', ""),
    ("R100", "a table in a scene that follows a Python block", TABLES, "  box ticket str 007 new\n", "  table coats ticket\n    7\n", "SQL"),
    # The lists of the course.
    ("B60", "a section of another chapter", TABLES, "{#tables.tickets}", "{#load.tickets}", "not a section of this chapter"),
    ("B60", "a tier of the tracks as a chapter", PLAN, '"id": "clean"', '"id": "ama"', "tables, load, clean, match, checks, quality, may"),
    ("B60", "a section id that does not start with its chapter", PLAN, '"id": "load.blanks"', '"id": "beg.blanks"', "`load.<slug>`"),
    ("B65", "a core question in the plan", PLAN, '"words": 90, "for": []', '"words": 90, "for": ["sql_intro_01"]', "not a core data question"),
    ("B2", "a section of 9 words in the plan", PLAN, '"words": 90', '"words": 9', "50 to 1000"),
    # The files and the tables.
    ("B81", "a tab as it is in a file", COATS, r"\tblue", "\tblue", "files/coats.csv:3: [B81] holds U+0009"),
    ("B81", "a hidden mark as it is in a file", COATS, r"\ufeff", "\ufeff", "U+FEFF"),
    ("B81", "a carriage return as it is in a file", COATS, "note\\r", "note\r", "U+000D"),
    ("B81", "a no-break space as it is in a file", COATS, r"\u00a0", "\u00a0", "U+00A0"),
    ("B81", "a backslash that is none of the four", COATS, "Ida ;", "Ida\\n;", "a backslash that starts none"),
    ("B81", "a table of a file with a field too many", COATS, "031;Ida;", "031;Ida;;", "line 4 has another number of fields than the 3"),
    ("B81", "a table of a file with a field too few", COATS, "031;Ida;", "031;Ida", "line 4 has another number"),
    ("B81", "a table of a file with an empty line", COATS, "031;Ida;\\r\n", "\\r\n031;Ida;\\r\n", "line 4 has another number"),
    ("B81", "a table of a file with quote marks that never close", COATS, 'hood"', "hood", "unexpected end of data"),
    ("B81", "a table of a file with the wrong sign between the fields", WORLD, " delimiter=;", "", "the names of the columns"),
    ("B81", "a table of a file with a column named line", COATS, "ticket;name", "line;name", "none `line`"),
    ("B81", "a table of a file with a name twice in the header", COATS, "ticket;name", "Name;name", "each once"),
    ("B81", "a load line with a file that is not there", WORLD, "load coats.csv", "load caps.csv", "no file files/caps.csv"),
    ("B81", "a load line that is written another way", WORLD, "as raw_coats", "into raw_coats", "world.sql:1: [B81] a table from a file is"),
    ("B81", "a load line whose table is not called raw", WORLD, "as raw_coats", "as coats_raw", "a table from a file is"),
    ("B81", "a world that deletes", WORLD, "CREATE TABLE customers", "DROP TABLE raw_coats;\nCREATE TABLE customers", "CREATE and INSERT statements"),
    ("B81", "a fence with a file that is not there", LOAD, "name=coats.csv", "name=caps.csv", "no file files/caps.csv"),
    ("B81", "a fence without the name of its file", LOAD, "file name=coats.csv", "file", "no file files/"),
    ("R70", "a fence with a line that the file does not have", LOAD, "rows=1-3", "rows=1-5", "coats.csv has 4"),
    ("R70", "a fence with its lines in the wrong order", LOAD, "rows=1-3", "rows=3-1", "`rows=`"),
    ("R70", "a fence that starts at line 0", LOAD, "rows=1-3", "rows=0-3", "`rows=`"),
    ("R70", "a fence with an option that nobody knows", LOAD, "rows=1-3 marks", "rows=1-3 signs", "signs is unknown"),
    ("R70", "a fence with rows of its own", LOAD, "marks\n```", "marks\n007;Ida\n```", "is empty: the build fills it"),
    ("R70", "`marks` where nothing is hidden", LOAD, "name=coats.csv rows=1-3 marks", "name=plain.csv marks", "nothing to draw"),
    ("R73", "a line of a file that is wider than the page", COATS, "red;", "red;" + "x" * 60, "code line of"),
    # Saved answers as text.
    ("B81", "saved answers from a file that is not there", LOAD, "name=answers.csv", "name=replies.csv", "no file files/replies.csv"),
    ("B81", "saved answers with a second file that is not there", LOAD, "with=cases.csv", "with=asks.csv", "no file files/asks.csv"),
    ("B81", "saved answers from a file with a field too many", ANSWERS, "lost,Yes.", "lost,Yes,sir.", "line 4 has another number of fields"),
    ("R176", "saved answers with an id that is not there", LOAD, "ids=Q2,Q1", "ids=Q2,Q9", "answers.csv has no records with id Q9, version 2"),
    ("R176", "saved answers with an id that the second file has not got", CASES, "Q2,plain", "Q7,plain", "cases.csv has no records with id Q2"),
    ("R176", "saved answers with a version that is not there", LOAD, "version=2,1", "version=2,5", "no records with id Q2, version 5"),
    ("R176", "saved answers with a version from a file that has none", LOAD, SAVED, "```file name=cases.csv ids=Q1 version=1 fields=question\n```\n", "cases.csv has no column `version`"),
    ("R176", "saved answers with a version that neither file has", LOAD, SAVED, "```file name=cases.csv ids=Q1 version=1 fields=question,b with=pairs.csv\n```\n", "cases.csv and pairs.csv have no column `version`"),
    ("R176", "saved answers with a version that the second file has not got", LOAD, SAVED, MARKED.replace("version=1", "version=2"), "marks.csv has no records with id Q1, version 2"),
    ("R176", "saved answers of one version beside a mark of another", LOAD, SAVED, MARKED.replace("ids=Q1 version=1", "ids=Q3").replace("marks", "later"), "answers.csv has version 1 of Q3, and later.csv has version 2"),
    ("R176", "saved answers whose second file has several versions", LOAD, SAVED, "```file name=cases.csv ids=Q2 fields=question,answer with=answers.csv\n```\n", "answers.csv has 2 records with id Q2: say which with `version=`"),
    ("R176", "saved answers with two rows for one id that no version tells apart", LOAD, SAVED, "```file name=twice.csv ids=Q1 fields=b\n```\n", "twice.csv has 2 records with id Q1, and no `version` to tell them apart"),
    ("R176", "saved answers of four versions without `version=`", LOAD, " version=2,1", "", "answers.csv has 2 records with id Q2: say which with `version=`"),
    ("R176", "saved answers from a file without the column id", LOAD, "name=answers.csv", "name=plain.csv", "plain.csv has no column `id`, only a, b"),
    ("R176", "saved answers with a field that neither file has", LOAD, "fields=question,answer", "fields=question,reply", "no field `reply` in answers.csv and cases.csv"),
    ("R176", "saved answers with a field of a second file that is not named", LOAD, " with=cases.csv", "", "no field `question` in answers.csv"),
    ("R176", "saved answers with a field that both files have", LOAD, "fields=question,answer", "fields=question,kind,answer", "`kind` stands in answers.csv and in cases.csv"),
    ("R176", "saved answers with a second file that gives nothing", LOAD, "fields=question,answer", "fields=answer", "no field comes from cases.csv"),
    ("R176", "saved answers with two rows for one id in the second file", CASES, "Q3,plain", "Q1,plain", "cases.csv has 2 records with id Q1"),
    ("R176", "saved answers with two rows for one version", ANSWERS, "Q3,1", "Q2,1", "answers.csv has 2 records with id Q2, version 1"),
    ("R176", "saved answers without the names of the fields", LOAD, " fields=question,answer", "", "`fields=` names one or more values"),
    ("R176", "saved answers with fields and no ids", LOAD, " ids=Q2,Q1", "", "`ids=` names one or more values"),
    ("R176", "saved answers with an id twice", LOAD, "ids=Q2,Q1", "ids=Q2,Q2", "each once"),
    ("R176", "saved answers with a comma too many", LOAD, "version=2,1", "version=2,", "each once"),
    ("R176", "six saved answers", LOAD, "ids=Q2,Q1", "ids=Q2,Q1,Q3", "6 records, at most 5"),
    ("R176", "saved answers with a gap that a paragraph does not show", ANSWERS, "for thirty", "for  thirty", "would not show"),
    ("R176", "saved answers with a tab that a paragraph does not show", CASES, "How long", r"How\tlong", "would not show"),
    ("R176", "saved answers with a mark that nobody sees", CASES, "How long", r"How \ufefflong", "would not show"),
    # A whole file as a list.
    ("B81", "a list of a file that is not there", LOAD, SAVED, LISTED.replace("sheet", "sheets"), "no file files/sheets.csv"),
    ("R177", "a list of a field that is not there", LOAD, SAVED, LISTED.replace("=fact", "=facts"), "no field `facts` in sheet.csv"),
    ("R177", "a list of a file without the column no", LOAD, SAVED, LISTED.replace("sheet", "cases").replace("fact", "question"), "cases.csv needs a column `no`"),
    ("R177", "a list whose numbers have a gap", LOAD, SAVED, LISTED.replace("sheet", "gap"), "gap.csv needs a column `no` that counts"),
    ("R177", "a list with an empty line", LOAD, SAVED, LISTED.replace("=fact", "=note"), "`note` of 1 is empty"),
    ("R177", "a list with a gap that it does not show", LOAD, SAVED, LISTED.replace("sheet", "wide"), "`fact` of 1 is empty, or holds a space"),
    ("R70", "a list of some records", LOAD, SAVED, LISTED.replace("list=fact", "list=fact rows=1-2"), "rows= is unknown"),
    ("R70", "saved answers with rows", LOAD, "ids=Q2,Q1", "ids=Q2,Q1 rows=1-3", "rows= is unknown"),
    ("R70", "saved answers with marks", LOAD, "with=cases.csv", "with=cases.csv marks", "marks is unknown"),
    ("R70", "saved answers typed into the fence", LOAD, "with=cases.csv\n", "with=cases.csv\nThirty days.\n", "is empty: the build fills it"),
    ("R70", "a `reject` on the line and below it", LOAD, 'reject: print("ticket")', 'reject: print("ticket")\n  print("ticket")', "one line, or a block"),
    # What an answer needs, lines for code that Python cannot read, and answers in other words.
    ("R175", "a `needs` without its code", TABLES, "shows the table.\n  SELECT ticket, colour FROM coats;\n", "shows the table.\n", "with the code below it"),
    ("R175", "a `needs` of nothing but a comment", TABLES, "shows the table.\n  SELECT ticket, colour FROM coats;\n", "shows the table.\n  -- the table\n", "with the code below it"),
    ("R175", "a `needs` that the answer has not got", TABLES, "shows the table.\n  SELECT ticket, colour", "shows the table.\n  SELECT colour, ticket", "has not got this code"),
    ("R175", "a `needs` that a second right answer has not got", TABLES, "reject: SELECT '031', 'blue';\n",
     "accept: CREATE TABLE coats (ticket TEXT, colour TEXT); INSERT INTO coats VALUES ('031', 'blue'); SELECT * FROM coats;\nreject: SELECT '031', 'blue';\n", "ask for less"),
    ("R175", "a step whose `needs` the answer has not got", MAY, "file works too.\n  raw_coats", "file works too.\n  raw_caps", "has not got this code"),
    ("R81", "a `needs` in a cell without a right answer", TABLES, 'code: print("007" + "012")', 'code: print("007" + "012")\nneeds: Join them.\n  print', "belong to such a cell"),
    ("R81", "a `syntax` pattern that can hang", TABLES, "syntax: \\([^)]*\\)[^)]*\\([^)]*\\)$", "syntax: ^(\\w+)+!", ""),
    ("R95", "an `also` that `wrong` names too", TABLES, "also: yes =>", "also: false =>", "no other line of the question names"),
    ("R70", "an `also` without its reply", TABLES, "also: yes => Yes, they are the same. Python writes it as True.", "also: yes", "`typed => text`"),
    ("R95", "an `also` beside choices", TABLES, "answer: True\nalso: yes => Yes, they are the same. Python writes it as True.\nwrong: False => As numbers they are the same.\nwhy: Both are the number 7.",
     "option: True (x)\n  why: Both are the number 7.\noption: False\n  why: As numbers they are the same.\nalso: yes => Yes, they are the same.", ""),
    # The steps of a guided project.
    ("R70", "a step without its answer", MAY, "key:\n  CREATE", "start:\n  CREATE", "missing: key"),
    ("R70", "a step without a hint for the idea", MAY, "idea: First make the table with its rule, then fill it with a SELECT.\n", "", "missing: idea"),
    ("R70", "a step with a `coach`, which looks at the wording", MAY, "ask: What must be", "coach: trim => Good.\nask: What must be", "unknown here: coach"),
    ("R70", "a check with a key that nobody knows", MAY, "  rows: 4\n", "  rows: 4\n  columns: 2\n", "`columns`"),
    ("R70", "a known mistake without the program that makes it", MAY,
     "    from: CREATE TABLE pegs (ticket TEXT PRIMARY KEY, name TEXT);\ncheck", "check", "`from`"),
    ("R171", "a check that says nothing of what must be there", MAY, "  rows: 4\n", "  ask: How many lines?\n", "a check has one of"),
    ("R171", "a check with two of the three", MAY, "  rows: 4\n", "  rows: 4\n  row: 007 3\n", "a check has one of"),
    ("R171", "a number of lines in words", MAY, "  rows: 4\n", "  rows: four\n", "a check has one of"),
    ("R171", "`gives` without a `run`", MAY, "  rows: 4\n", "  gives: 3 coats\n", "a check has one of"),
    ("R171", "a check that `expect` does not pass", MAY, "  row: 3 coats\n", "  row: 4 coats\n", "and not '4 coats'"),
    ("R171", "a number of lines that `expect` does not have", MAY, "  rows: 4\n", "  rows: 5\n", "it has 4 lines"),
    ("R171", "a check with nothing to look at", MAY, "  run: SELECT ticket FROM pegs ORDER BY ticket;\n  gives:\n    007\n    012\n    031\n", "  row: 007\n",
     "needs a `run`"),
    ("R171", "several rows in no order", MAY, "SELECT ticket FROM pegs ORDER BY ticket;", "SELECT ticket FROM pegs;", "needs an ORDER BY"),
    ("R171", "two checks of one name", MAY, "check: No name ends in a blank", "check: Every coat is there", "a name of its own"),
    ("R173", "a known mistake that looks like the right answer", MAY, "    shows: Ida !\n", "    shows: Ida*\n", "the right answer looks like"),
    ("R173", "a known mistake that nothing shows", MAY, "    shows: Ida !\n", "", "`shows` or `lacks`"),
    ("R173", "an error that is known by what it lacks", MAY, "  shows: *no such table: pegs*\n", "  lacks: *no such table: pegs*\n", "the message of the error"),
    ("R174", "a first hint that is no question", MAY, "ask: What must be true of a ticket, so that it names one coat?", "ask: Think of the ticket.", "is a question"),
    ("R174", "a hint that leads to the section it stands in", MAY, "see: tables.tickets", "see: may.table", "no earlier section"),
    ("R174", "a hint that leads to a section that is not planned", MAY, "see: tables.tickets", "see: tables.nothing", "no earlier section"),
    ("R174", "an example from a later section", MAY, "example: may.count/one-line", "example: may.table/one-rule", "up to here"),
    ("R174", "an example that is not there", MAY, "example: may.count/one-line", "example: may.count/two-lines", "has no `body` or `program` block"),
    ("R174", "an example that does not show what the idea names", MAY, "idea: A file is read line by line.", "idea: `sorted` is no help here. A file is read line by line.", "does not show it"),
    ("R174", "an example that is the answer", MAY,
     "CREATE TABLE hooks (hook INTEGER PRIMARY KEY);\nINSERT INTO hooks VALUES (1), (2);\nINSERT OR IGNORE INTO hooks VALUES (2);\nSELECT COUNT(*) AS hooks FROM hooks;",
     "CREATE TABLE pegs (\n  ticket TEXT PRIMARY KEY, name TEXT);\nINSERT INTO pegs\nSELECT ticket, trim(name)\nFROM raw_coats;", "is the answer of the step"),
]


def course_lint(texts: dict[str, str], *, final: bool = False) -> tuple[list, list, dict | None]:
    """The same as `lint` for the sample in two languages."""
    root = bg.TREE / write_book(texts)
    errors: list[str] = []
    notices: list[str] = []
    book = b.lint_book("data", root / "books" / "data", core_ids=b.core_of("data", CORE), errors=errors, notices=notices)
    if not book:
        return errors, notices, None
    book["final"] = final
    links = b.Links({**TITLES, **b.book_titles(root)})
    return errors, notices, b.read_book("data", book, root, links, valid_qids=set(CORE), concepts={}, errors=errors, notices=notices,
                                        schema=SCHEMA)


def course_cases() -> None:
    """A course is a book with two languages beside the tracks (docs/data/ENGINEERING.md 3.1, 3.2). These stand
    before `build_cases`, which takes the SQL book out of the copy: the sample links to it."""
    change = lambda rel, old, new: {**COURSE, rel: COURSE[rel].replace(old, new, 1)}
    errors, notices, out = course_lint(COURSE)
    check(not errors and out and out["written"], "the sample in two languages is clean", "\n".join(errors))
    dump, page = out["dump"], out["page"]
    want = {"blocks": {"coats": "sql", "all-coats": "sql", "twice": "sql", "not-in-sql": "sql",
                       "as-number": "python", "lost-zeros": "python", "not-the-same": "python",
                       "one-line": "python", "one-rule": "sql"},
            "widgets": {"walk": "python", "same-ticket": "sql", "key-line": "sql", "number-line": "python", "how-many": "sql", "as-numbers": "python",
                        "hang-up": "sql", "three-signs": "python", "look-around": "python", "too-early": "python", "wrong-side": "sql",
                        "hidden-mark": "python", "trim-names": "sql", "count-coats": "python", "build-pegs": "sql"},
            "glossary": {"ticket": "sql", "blank": "python"}}
    got = {k: {x["id"]: x.get("lang") for x in dump[k]} for k in want}
    check(got == want, "lang: each block, widget and entry of the dump has its language, a scene that of its block", str(got))
    asked = {x["item"]["id"]: x.get("lang") for x in dump["items"] if "/check-" in x["item"]["id"]}
    check(asked == {"tables.tickets/check-1": "sql", "tables.tickets/check-2": "python", "tables.tickets/check-3": "sql",
                    "load.blanks/check-1": "python", "load.blanks/check-2": "sql",
                    **{f"may.{x}/check-{k}": "sql" for x in ("count", "table") for k in (1, 2)}},
          "lang: each question of the dump has its own, and without a line that is the first of the course", str(asked))
    blocks = {(s["id"], x.get("id", "check")): x for c in page["chapters"] for s in c["sections"] for x in s["blocks"] if x["t"] != "html"}
    shown = {k[1]: x.get("lang") for k, x in blocks.items() if x["t"] in ("code", "w")}
    check(shown == {**want["blocks"], **want["widgets"]}
          and [q.get("lang") for q in blocks["tables.tickets", "check"]["d"]] == ["sql", "python", "sql"],
          "lang: the page gets it on each code block, widget and question of a checkpoint", str(shown))
    widget = lambda wid: next(x for (_, i), x in blocks.items() if i == wid)
    check(widget("how-many")["title"] == "What comes back?" and widget("as-numbers")["title"] == "What does this print?"
          and "two rows" in widget("how-many")["d"]["accept"] and "ordered" in widget("hang-up")["d"] and "ordered" not in widget("three-signs")["d"],
          "lang: titles, number words and the order of rows follow the language of the widget")
    amber = f'<span class="{b.HTML_CLASS["amber"]}">'
    cards = {e["id"]: e["x"] for e in out["glossary"]["entries"]}
    check(f"{amber}SELECT</span>" in widget("all-coats")["h"] and f"{amber}for</span>" in widget("lost-zeros")["h"]
          and f"{amber}SELECT</span>" in cards["ticket"] and "--" in cards["ticket"].split("</span>")[0] and "# 3</span>" in cards["blank"],
          "lang: code has the colours of its own language, in the text and on the cards", str(cards))
    check('data-r-sec="sql:beg.tables"' in str(page) and 'href="#glossary/data/ticket"' in str(page),
          "B60: links of a course lead to its own words and to the book of a track")
    check([(c["id"], c["tier"]) for c in page["chapters"]] == [(s, t) for s, (t, _) in b.COURSES["data"]["chapters"].items()]
          and {t for _, t in ((c["id"], c["tier"]) for c in page["chapters"])} <= set(b.BOOK_CHAPTERS.values()),
          "B60: the chapters of a course have their own ids, and colours that the reader knows")
    check(all(e["q"] == [] for e in out["glossary"]["entries"]), "B26: a card of a course names no core question")
    silent = lambda rows: [n for n in rows if "has no `lang:`" in n]
    check(not silent(notices), "lang: a cell that names its language gives no notice")
    errors, now, out = course_lint(change(TABLES, "```widget cell id=hang-up\nlang: sql\n", "```widget cell id=hang-up\n"))
    check(not errors and len(silent(now)) == 1 and "hang-up" in silent(now)[0] and "so it is sql" in silent(now)[0]
          and next(w["lang"] for w in out["dump"]["widgets"] if w["id"] == "hang-up") == "sql",
          "lang: a cell without it is SQL, and a notice says so", "\n".join(errors + silent(now)))
    for rule, what, rel, old, new, part in COURSE_MUTATIONS:
        check(COURSE[rel].count(old) >= 1, f"the sample {rel} still holds {old!r}")
        errors, _, _ = course_lint({**change(rel, old, new), "books/data/files/plain.csv": "a,b\n1,2\n", **SPARE})
        check(any(f"[{rule}]" in e and part in e for e in errors), f"{rule}: course: {what} is red", "\n".join(errors) or "no error")
    for rel, says in (("books/data/01-beg.md", "unknown file"), ("glossary/data/beg.md", "named after its chapter")):
        text = COURSE[TABLES if rel.startswith("books") else "glossary/data/tables.md"]
        errors, _, _ = course_lint({**COURSE, rel: text})
        check(any(says in e for e in errors), f"B60, B61: course: {rel} is red, for the chapters are not the tiers", "\n".join(errors))
    slow = change(LOAD, "A database compares every sign too:", ("one " * 15 + "end. ") * 30)
    for rule, what, texts, part in (("B10", "16 words a sentence in the second chapter", slow, "at most 14"),
                                    ("B2", "a chapter of half its planned words", COURSE, "load: [B2] the chapter has")):
        now, then = course_lint(texts), course_lint(texts, final=True)
        has = lambda rows: any(f"[{rule}]" in x and part in x for x in rows)
        check(not has(now[0]) and has(now[1]) and has(then[0]), f"{rule}: course: {what} is a notice, and red in a finished book", "\n".join(now[1] + then[0]))
    long_plan = json.loads(COURSE[PLAN])
    for words, red in ((1000, True), (900, False)):
        doc = json.loads(json.dumps(long_plan))
        doc["chapters"][2]["sections"] = [{"id": f"clean.s{k}", "title": f"Part {k}", "words": words, "for": []} for k in range(17)]
        _, now, _ = course_lint({**COURSE, PLAN: json.dumps(doc)})
        check(any("[B2]" in n and "a data book has 13500 to 17000" in n for n in now) == red, f"B2: course: 17 sections of {words} words more are {'too many' if red else 'fine'}")
    check(not set(b.COURSES) & set(b.TRACKS) and b.BOOKS[:7] == b.TRACKS and b.core_of("data", CORE) == [] and b.core_of("cpp", CORE) == CORE,
          "a course is no track, stands behind the tracks and has no core question")
    loose = [t for t in b.TRACKS for k in ("book", "glossary") if '"lang":' in (REPO / "books" / f"{k}-{t}.json").read_text(encoding="utf-8")]
    check(not loose, "lang: the books of the tracks have no such field", str(loose))
    errors = []
    with tempfile.TemporaryDirectory() as d:
        (Path(d) / "beg.md").write_text("id: aa\nterm: aa\nsection: beg.a\ndef: One.\nlang: sql\nexample: SELECT 1;\n", encoding="utf-8")
        b.read_glossary("sql", Path(d), {"beg.a": 0}, {}, b.BookLint("x", True, errors, []), has_book=True)
    check(any("[R70]" in e and "unknown key `lang`" in e for e in errors), "R70: an entry with `lang` in a book of one language is red", str(errors))

    # The tool and the build.
    whole = {**COURSE, "books/cpp/book.json": (SRC / "books" / "cpp" / "book.json").read_text(encoding="utf-8")}
    code, out = in_tree(sys.executable, "build.py", "--dump-book", "data", "--content", write_book(whole))
    check(code == 0 and '"track": "data"' in out, "`--dump-book data` prints the course", out[-600:])
    code, out = in_tree(sys.executable, "build.py", "--dump-book", "beer", "--content", "mutated")
    check(code == 2 and "invalid choice" in out, "`--dump-book` refuses a name that is no book", out[-600:])
    keep = {rel: bg.read(rel) for rel in (bg.TEMPLATE, "build.py")}
    for part, c in itertools.product(("books", "glossary"), b.COURSES):
        shutil.rmtree(bg.TREE / bg.CONTENT / part / c, ignore_errors=True)
    with_keys = re.sub(rf',?"(?:book|gloss)_(?:{"|".join(b.COURSES)})":""', "", keep[bg.TEMPLATE])
    bg.write(bg.TEMPLATE, with_keys)
    code, out = bg.build()
    before = bg.read("index.html")
    check(code == 0 and not any(f"_{c}" in re.search(r"/\*@ASSET_V\*/.*?/\*@END_ASSET_V\*/", before).group(0) for c in b.COURSES),
          "the page needs no key for a course that has no text", out[-600:])
    for rel, text in COURSE.items():
        bg.write(bg.CONTENT / rel, text)
    code, out = bg.build("--check")
    check(code == 1 and "ASSET_V has no key book_data" in out and "ASSET_V has no key gloss_data" in out,
          "a course with a text and no key in the page is red", out[-600:])
    bg.write(bg.TEMPLATE, with_keys.replace('"book_cpp":""', '"book_cpp":"","book_data":"","gloss_data":""', 1))
    code, out = bg.build()
    after = bg.read("index.html")
    made = [f"{k}-data.json" for k in ("book", "glossary") if (bg.TREE / "books" / f"{k}-data.json").is_file()]
    stamp = json.loads(re.search(r"/\*@ASSET_V\*/(.*?)/\*@END_ASSET_V\*/", after).group(1))
    check(code == 0 and len(made) == 2 and stamp["book_data"] and stamp["gloss_data"] and "/*@BOOKS_ON*/[]/*@END_BOOKS_ON*/" in after,
          "E80: the build writes the two files of a course, stamps them, and one that is not `final` stays off", out[-900:])
    bare = lambda s: re.sub(r"'sha256-[^']+'|/\*@ASSET_V\*/.*?/\*@END_ASSET_V\*/", "", s)
    check(bare(after) == bare(before), "E79: the text of a course changes only hashes in the page")
    index = json.loads(bg.read("beginner-bundle.js").partition(" = ")[2].rstrip().rstrip(";"))
    check([*index["books"]][-1] == "data" and len(index["books"]) > 1 and index["books"]["data"]["of"] == {} and "data" not in index["tracks"],
          "E84: a course stands behind the tracks in the index, with no question and no tier", str([*index["books"]]))
    bg.write("build.py", keep["build.py"].replace('f"books/book-{t}.json": (740, 180)', 'f"books/book-{t}.json": (1, 180)'))
    code, out = bg.build("--check")
    check(code == 1 and "books/book-data.json: [E83]" in out, "E83: a course over its budget is red", out[-600:])
    bg.write("build.py", keep["build.py"])
    for part in ("books", "glossary"):
        shutil.rmtree(bg.TREE / bg.CONTENT / part / "data")
    code, out = bg.build("--check")
    check(code == 1 and "book-data.json: [E80] left over" in out, "E80: the file of a course that has no text now is red", out[-600:])
    code, out = bg.build()
    check(code == 0 and not [*(bg.TREE / "books").glob("*-data.json")], "E80: the build takes it away", out[-600:])
    bg.write(bg.CONTENT / "books" / "beer" / "book.json", COURSE[PLAN])
    code, out = bg.build("--check")
    check(code == 1 and "books/beer: [B60] not a track and not a course" in out, "B60: a folder of no track and no course is red", out[-600:])
    shutil.rmtree(bg.TREE / bg.CONTENT / "books" / "beer")
    bg.write(bg.TEMPLATE, keep[bg.TEMPLATE])

    # A course that begins with Python: a scene of its own can have a table, if it says that it speaks SQL (R106).
    langs, scene = b.COURSES["data"]["langs"], "title: Two coats, one number\n"
    try:
        b.COURSES["data"]["langs"] = langs[::-1]
        said = [[e for e in course_lint({**COURSE, TABLES: COURSE[TABLES].replace(scene, scene + more)})[0] if "[R100]" in e or "`lang`" in e] for more in ("", "lang: sql\n")]
    finally:
        b.COURSES["data"]["langs"] = langs
    check("`table` is a part of the SQL book" in str(said[0]) and not said[1], "R106: `lang: sql` gives a scene its table in a course that begins with Python", str(said))


def python_run(setup: str, code: str, folder: Path) -> tuple[int, str]:
    """`setup` and then `code` in one empty namespace, as pyodide-worker.js runs them."""
    program = "import sys\nns = {'__name__': '__main__'}\nfor text in sys.argv[1:]:\n    exec(text, ns)\n"
    r = subprocess.run([sys.executable, "-X", "utf8", "-c", program, setup, code], cwd=folder, capture_output=True)
    return r.returncode, (r.stdout + r.stderr).decode("utf-8", "replace").replace("\r\n", "\n")


def world_cases() -> None:
    """The files and the tables of a course, as its cells find them (docs/data/ENGINEERING.md 4)."""
    change = lambda rel, old, new: {**COURSE, rel: COURSE[rel].replace(old, new, 1)}
    errors, notices, out = course_lint(COURSE)
    check(not errors and "B81" not in str(notices), "the sample with a file and a world is clean", "\n".join(errors + notices))
    page, dump = out["page"], out["dump"]
    blocks = lambda p: {x.get("id", x["t"]): x for c in p["chapters"] for s in c["sections"] for x in s["blocks"] if not x.get("copy")}
    raw = '\ufeffticket;name;note\r\n007;Ida ;"red; with a hood"\r\n012;Zo\u00eb\u00a0Arlo;\tblue \r\n031;Ida;\r\n'
    check(set(dump["files"]) == {"coats.csv", "answers.csv", "cases.csv"} and dump["files"]["coats.csv"] == raw, "B81: the dump has the files as a cell reads them", ascii(dump["files"]))

    # What is shown is the file.
    shown, dim = blocks(page)["text"], f'<span class="{b.HTML_CLASS["dim"]}">'
    check(shown["h"].split("\n") == [f"{dim}\u25ca</span>ticket;name;note{dim}\u21b5</span>", f"007;Ida ;&quot;red; with a hood&quot;{dim}\u21b5</span>",
                                     f"012;Zo\u00eb{dim}\u00b0</span>Arlo;{dim}\u2192</span>blue{dim}\u00b7</span>{dim}\u21b5</span>"],
          "`file`: `marks` draws each sign that nobody sees, and a space only at the end of its line", ascii(shown["h"]))
    check(shown["name"].startswith("coats.csv, lines 1 to 3 of 4 (\u25ca byte-order mark, ") and "\u21b5 carriage return" in shown["name"],
          "`file`: the caption has the name, the lines and what the signs mean", ascii(shown["name"]))
    _, now, bare = course_lint(change(LOAD, "rows=1-3 marks", "rows=1-1"))
    shown = blocks(bare["page"])["text"]
    check(shown["h"] == "ticket;name;note" and shown["name"] == "coats.csv, line 1 of 4" and any("[B81]" in n and "`marks` draws it" in n for n in now),
          "`file`: without `marks` the page shows what an editor would, and a notice says that something hides", str(shown))
    _, _, bare = course_lint({**change(LOAD, "name=coats.csv rows=1-3 marks", "name=plain.csv"), "books/data/files/plain.csv": "a,b\n<b>,2\n"})
    shown = blocks(bare["page"])["text"]
    check((shown["h"], shown["name"]) == ("a,b\n&lt;b&gt;,2", "plain.csv"), "`file`: a whole file has its name alone as the caption, and no HTML of its own", str(shown))
    # Saved answers as text (R176): the question once, then its versions, each with its own name in front.
    said = [(x["file"], x.get("name"), x["text"]) for x in dump["texts"] if x.get("name") in ("answers.csv", "cases.csv")]
    small, long = f'<p><small class="{b.HTML_CLASS["dim"]}">', "Your ticket names one coat, so go to the counter, say its number <b>in words</b> & wait until somebody has looked at every hook in the row behind it."
    want = [("Q2, question:", "How long do you keep a coat?"), ("Q2, version 2, answer:", "(empty)"), ("Q2, version 1, answer:", "We keep it for thirty days."),
            ("Q1, question:", 'I lost my "blue" coat. What now?'), ("Q1, version 2, answer:", long), ("Q1, version 1, answer:", "Look for the coat behind the counter, please.")]
    told = [x["h"] for c in page["chapters"] for s in c["sections"] for x in s["blocks"] if x["t"] == "html" and "<small" in x["h"]]
    check(told == ["".join(f"{small}{k}</small> {html.escape(v)}</p>" for k, v in want)] and "&lt;b&gt;in words&lt;/b&gt; &amp; wait" in told[0],
          "R176: saved answers are paragraphs in the order of the fence, the question once, and no HTML of their own", str(told))
    check([x[2] for x in said] == ["" if v == "(empty)" else v for _, v in want] and [x[1] for x in said] == ["cases.csv", "answers.csv", "answers.csv"] * 2,
          "R176: the dump has each of them for the leak test, with its file", str(said))
    words = lambda texts: next(r[2] for r in course_lint(texts)[2]["words"] if r[1] == "load.blanks")
    count = lambda more: sum(len(f"{k} {v}".split()) for k, v in more)
    check(words(COURSE) - words(change(LOAD, SAVED, "")) == count(want), "R176: their words count for the section")
    errors, _, one = course_lint(change(LOAD, SAVED, "```file name=cases.csv ids=Q3,<i> fields=kind,question\n```\n") | {CASES: COURSE[CASES] + "<i>,plain,Who?\n"})
    told = [x["h"] for c in (one or out)["page"]["chapters"] for s in c["sections"] for x in s["blocks"] if x["t"] == "html" and "<small" in x["h"]]
    check(not errors and told == [f"{small}Q3, kind:</small> plain</p>{small}Q3, question:</small> Is it warm?</p>{small}&lt;i&gt;, kind:</small> plain</p>{small}&lt;i&gt;, question:</small> Who?</p>"],
          "R176: a file without versions alone, and an id is no HTML either", str(errors or told))
    # The version belongs to the file that has it, first or second, and a value never stands beside the version of another (R176).
    first = "Look for the coat behind the counter, please."
    for what, fence, want in (
            ("two files with versions", MARKED, [("Q1, version 1, answer:", first), ("Q1, version 1, mark:", "fail")]),
            ("a version of the second file alone", "```file name=cases.csv ids=Q2 version=2,1 fields=question,answer with=answers.csv\n```\n",
             [("Q2, question:", "How long do you keep a coat?"), ("Q2, version 2, answer:", "(empty)"), ("Q2, version 1, answer:", "We keep it for thirty days.")]),
            ("the only version of an id, which nobody asked for", "```file name=cases.csv ids=Q2 fields=question,mark with=marks.csv\n```\n",
             [("Q2, question:", "How long do you keep a coat?"), ("Q2, version 1, mark:", "pass")])):
        errors, _, one = course_lint(change(LOAD, SAVED, fence) | SPARE)
        told = [x["h"] for c in (one or out)["page"]["chapters"] for s in c["sections"] for x in s["blocks"] if x["t"] == "html" and "<small" in x["h"]]
        check(not errors and told == ["".join(f"{small}{k}</small> {html.escape(v)}</p>" for k, v in want)], f"R176: {what}", str(errors or told))
    errors, _, one = course_lint(change(LOAD, SAVED, LISTED) | SPARE)
    listed = (one or out)["dump"]
    told = [x["h"] for c in (one or out)["page"]["chapters"] for s in c["sections"] for x in s["blocks"] if x["t"] == "html" and "<ol" in x["h"]]
    check(not errors and told == ["<ol><li>A coat &lt;b&gt;costs&lt;/b&gt; two pence.</li><li>No umbrellas, please.</li></ol>"]
          and [x["text"] for x in listed["texts"] if x.get("name") == "sheet.csv"] == ["A coat <b>costs</b> two pence.", "No umbrellas, please."]
          and next(r[2] for r in listed["words"] if r[1] == "load.blanks") - words(change(LOAD, SAVED, "")) == 8,
          "R177: a whole file as a list: its numbers, no HTML of its own, its words count, and the leak test reads it", str(errors or told))
    # A text and a page are files of a course too (docs/rag/ENGINEERING.md, job 1): shown as text, opened by a cell, and no table.
    rules, visit = "# Animals\nDogs stay out.\n\ufb03 and \ufb00 are one sign each.\n", "<html><script>count('visit')</script>\n<p hidden>Bus 7 & more</p></html>\n"
    more = {"books/data/files/rules.txt": rules, "books/data/files/visit.html": visit}
    errors, _, texts = course_lint({**COURSE, **more})
    check(not errors and (texts["dump"]["files"]["rules.txt"], texts["dump"]["files"]["visit.html"]) == (rules, visit) and ascii(rules.encode("utf-8")) in texts["page"]["setup"]
          and ascii(visit.encode("utf-8")) in texts["page"]["setup"], "B81: name.txt and name.html are files of a course, and a cell finds them letter by letter", "\n".join(errors))
    for fence, want in (("name=visit.html", ("&lt;html&gt;&lt;script&gt;count(&#x27;visit&#x27;)&lt;/script&gt;\n&lt;p hidden&gt;Bus 7 &amp; more&lt;/p&gt;&lt;/html&gt;", "visit.html")),
                        ("name=rules.txt rows=2-3", ("Dogs stay out.\n\ufb03 and \ufb00 are one sign each.", "rules.txt, lines 2 to 3 of 3"))):
        errors, now, one = course_lint({**change(LOAD, "name=coats.csv rows=1-3 marks", fence), **more})
        shown = blocks((one or out)["page"])["text"]
        check(not errors and (html.unescape(shown["h"]), shown["name"]) == (html.unescape(want[0]), want[1]) and "<" not in shown["h"] and not [n for n in now if "[B81]" in n],
              f"`file`: {fence} is shown as text, and nothing in it is HTML", str(errors or shown))
    for what, texts, says in (
            ("a load line with a .txt", change(WORLD, "-- load coats.csv", "-- load rules.txt as raw_rules\n-- load coats.csv"), "world.sql:1: [B81] a table from a file is `-- load <name>.csv"),
            ("a load line with a .html", change(WORLD, "-- load coats.csv", "-- load visit.html as raw_visit\n-- load coats.csv"), "world.sql:1: [B81] a table from a file is `-- load <name>.csv"),
            ("a load line with a .txt that looks like a table", {**change(WORLD, "-- load coats.csv", "-- load rules.txt as raw_rules\n-- load coats.csv"), "books/data/files/rules.txt": "a,b\n1,2\n"}, "world.sql:1: [B81] a table from a file is"),
            ("`ids=` on a .txt", {**change(LOAD, "name=answers.csv", "name=rules.txt"), "books/data/files/rules.txt": COURSE[ANSWERS]}, "rules.txt is no table"),
            ("`with=` on a .txt", {**change(LOAD, "with=cases.csv", "with=rules.txt"), "books/data/files/rules.txt": COURSE[CASES]}, "rules.txt is no table"),
            ("`list=` on a .html", {**change(LOAD, SAVED, "```file name=visit.html list=fact\n```\n"), "books/data/files/visit.html": "no,fact\n1,One.\n"}, "visit.html is no table"),
            ("a tab as it is in a .txt", {"books/data/files/rules.txt": "a\tb\n"}, "files/rules.txt:1: [B81] holds U+0009"),
            ("a backslash in a .html", {"books/data/files/visit.html": "<p>\\n</p>\n"}, "files/visit.html:1: [B81] a backslash")):
        errors, _, _ = course_lint({**COURSE, **more, **texts} if len(texts) == 1 else {**more, **texts})
        check(any(says in e for e in errors), f"B81: {what} is red", "\n".join(errors) or "no error")
    for name in ("Caps.csv", "caps.js", "caps.HTML", "a.b.txt", "caps.htm", "caps.txt.js"):
        errors, _, _ = course_lint({**COURSE, f"books/data/files/{name}": "a,b\n1,2\n"})
        check(any("[B81]" in e and "`name.csv`, `name.txt` or `name.html`, with a-z" in e for e in errors), f"B81: a file named {name} is red", "\n".join(errors))
    root = bg.TREE / write_book(COURSE)
    (root / COATS).write_bytes("id\nZo\u00eb\n".encode("cp1252"))
    b.course_files(b.BookLint("x", True, errors := [], []), root / "books" / "data" / "files")
    check(any("is no UTF-8" in e for e in errors), "B81: a file in another encoding is red", str(errors))
    for track, extra, red in (("sql", "files", True), ("python", "world.sql", True), ("data", "files", False), ("data", "world.sql", False)):
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / "book.json").write_text(COURSE[PLAN] if track == "data" else (SRC / "books" / track / "book.json").read_text(encoding="utf-8"), encoding="utf-8")
            (Path(d) / extra).mkdir() if extra == "files" else (Path(d) / extra).write_text("CREATE TABLE a (b);")
            ids = list(dict.fromkeys(re.findall(r'"id":\s*"(\w+_(?:intro|ama?|int|exp|mas)_\d+)"', bg.read(bg.TEMPLATE))))
            b.lint_book(track, Path(d), core_ids=b.core_of(track, ids), errors=(errors := []), notices=[])
        check(any(f"{extra}: [B60] unknown file" in e for e in errors) == red, f"B60: {extra} in the {track} book is {'red' if red else 'fine'}", str(errors))

    # The tables, in the page's own SQLite.
    whole = (REPO / "src" / "index.template.html").read_text(encoding="utf-8")
    site = SCHEMA + re.search(r"\bconst SEED_SQL = `([^`]*)`", whole)[1]
    def ask(query: str) -> list:
        db = page_sqlite.connect()
        try:
            db.executescript(site)
            db.executescript(page["world"])
            return db.execute(query).fetchall()
        except page_sqlite.Error as e:
            return [str(e)]
        finally:
            db.close()
    for turn in ("first", "second"):
        got = ask("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
        check(got == [("customers",), ("raw_coats",)] and ask("SELECT * FROM customers") == [("007", "Ida"), ("012", "Zo\u00eb; Arlo")],
              f"world: the {turn} SQL cell sees the tables of the course and none of the page's four", str(got))
    got = ask("SELECT *, typeof(line), typeof(ticket) FROM raw_coats ORDER BY line")
    check(got == [(2, "007", "Ida ", "red; with a hood", "integer", "text"), (3, "012", "Zo\u00eb\u00a0Arlo", "\tblue ", "integer", "text"),
                  (4, "031", "Ida", "", "integer", "text")], "world: a load line gives each record its line, and every field as the text it is", ascii(got))
    table = b.raw_table("raw_a", "a,b\r\n\"it's\r\ntwo\",1\r\n3,4\r\n", ",")
    check("(3,'it''s\r\ntwo','1')" in table and "(4,'3','4')" in table, "world: `line` is the line where a record ends, and a quote mark stays a quote mark", ascii(table))
    for size, red in ((15_999, False), (16_001, True)):
        text = COURSE[WORLD].strip() + "\nCREATE TABLE b (c TEXT);\nINSERT INTO b VALUES ('"
        have = len(b.load_lines(b.BookLint("x", True, [], []), text, dump["files"]))
        errors, _, _ = course_lint({**COURSE, WORLD: text + "x" * (size - have - 3) + "');\n"})
        check(any("at most 16000 characters" in e for e in errors) == red, f"B81: a world of {size} characters is {'red' if red else 'fine'}", "\n".join(errors)[:300])
    b.lint_world(b.BookLint("x", True, errors := [], []), "CREATE TABLE a (b);" + " " * 6000 + "CREATE TABLE c (d);", b.BOOK_WORLD_SIZE["sql"])
    check(any("at most 6000" in e for e in errors), "B81: the world of the SQL book keeps its 6000 characters", str(errors))
    b.drop_tables(b.BookLint("x", True, errors := [], []), "")
    check(any("[B81]" in e for e in errors), "B81: a page whose tables cannot be read is red", str(errors))
    # Without files and without a world: the page's tables are gone all the same, and the folder is empty.
    bare = {k: v for k, v in change(LOAD, "```file name=coats.csv rows=1-3 marks\n```\n", "").items() if k not in (COATS, WORLD, ANSWERS, CASES)}
    bare[LOAD] = bare[LOAD].replace(SAVED, "")
    errors, _, out = course_lint(bare)
    check(not errors and out["page"]["world"].count("DROP TABLE") == 4 and "CREATE" not in out["page"]["world"] and "in {}.items()" in out["page"]["setup"],
          "world: a course without files has the setup too", "\n".join(errors))

    # The files, as the setup leaves them. In the page it runs in the folder of Pyodide, here in one of its own.
    check(page["setup"].count(repr(b.PYODIDE_HOME)) == 1 and page["setup"].isascii(), "setup: it names its folder once")
    with tempfile.TemporaryDirectory() as d:
        home, away = Path(d) / "home", Path(d) / "away"
        (home / "old" / "older").mkdir(parents=True)
        (home / "old" / "older" / "list.csv").write_text("x")
        away.mkdir()
        (away / "keep.csv").write_text("x")
        here = page["setup"].replace("'posix'", repr(os.name))      # on Windows the module has another name
        code, said = python_run(here, "print(1)", away)
        check(code == 1 and "FileNotFoundError" in said and (away / "keep.csv").is_file(), "setup: outside the page it stops at once and removes nothing", said)
        setup = here.replace(repr(b.PYODIDE_HOME), repr(str(home)))
        cell = ("import os\nprint(sorted(os.listdir()))\nprint(open('coats.csv', 'rb').read())\nprint([x for x in globals() if x[:2] != '__'])\n"
                "open('mine.txt', 'w').close()\nos.mkdir('mine')\nopen('mine/a', 'w').close()\nopen('coats.csv', 'a').write('more')\n")
        want = f"{sorted(dump['files'])}\n{raw.encode('utf-8')!r}\n['os']\n"
        for turn in ("first", "second"):
            code, said = python_run(setup, cell, away)
            check(code == 0 and said == want, f"setup: the {turn} Python cell finds the file byte for byte, and nothing else", said)
        # The Python of the page goes on from cell to cell, so the setup may not lean on a module that a cell has changed.
        for mess in ("os.path = 'coats.csv'", "os.remove = None", "os.walk = os.listdir = os.chdir = os.rmdir = None", f"import {os.name} as p; p.unlink = p.remove = p.listdir = None"):
            code, said = python_run(f"import os\n{mess}\ndel os", f"exec({setup!r}, {{}})\nprint(open('coats.csv', 'rb').read()[:3])", away)
            check(code == 0 and said == "b'\\xef\\xbb\\xbf'\n", f"setup: it works after a cell that did `{mess}`", said)
    books = {t: json.loads((REPO / "books" / f"book-{t}.json").read_text(encoding="utf-8")) for t in b.TRACKS}
    loose = [t for t, doc in books.items() if "setup" in doc or ("world" in doc) != (t == "sql") or any(
        x["t"] == "text" and set(x) - {"copy"} != {"t", "h"} for c in doc["chapters"] for s in c["sections"] for x in s["blocks"])]
    check(not loose, "setup: the books of the tracks have none, and no block with the name of a file", str(loose))

    # Answers of more than one line.
    cells = {w["id"]: w for w in dump["widgets"]}
    check(cells["hidden-mark"]["accept"] == ['with open("coats.csv", "rb") as f:\n    text = f.read()[3:].decode("utf-8")\n\nprint(ascii(text.splitlines()[0]))']
          and [x.count("\n") for x in cells["hidden-mark"]["reject"]] == [1, 0] and [x.count("\n") for x in cells["trim-names"]["reject"]] == [3],
          "an `accept` and a `reject` may stand below their key, with an empty line inside", str(cells["hidden-mark"]))
    check(not {"accept", "reject"} & set(blocks(page)["hidden-mark"]["d"]), "the page does not get them")
    rel = "books/python/01-beg.md"
    long = "accept: print('Closed')", "accept:\n  sign = 'Closed'\n  print(sign)"
    wrong = 'reject: print("closed")', 'reject:\n  sign = "closed"\n  print(sign)'
    for what, rows, says in (("are right", (long, wrong), ""), ("hold a wrong `accept`", ((long[0], long[1].replace("Cl", "cl")), wrong), "accept 1"),
                             ("hold a `reject` that does the task", (long, (wrong[0], wrong[1].replace("cl", "Cl"))), "does the task")):
        text = OTHERS["python"][rel]
        for old, new in rows:
            check(old in text, f"the python fixture still holds {old!r}")
            text = text.replace(old, new, 1)
        code, said = in_tree(sys.executable, "tests/book_gate.py", "--book", "python", "--content", write_book({**OTHERS["python"], rel: text}))
        check((code == 1 and says in said) if says else code == 0, f"B48: answers of two lines that {what}: the gate is {'red' if says else 'green'}", said[-900:])


def step_cases() -> None:
    """The steps of a guided project (docs/data/ENGINEERING.md 11): each check, each planted mistake, and the ones nobody planted."""
    change = lambda old, new: {**COURSE, MAY: COURSE[MAY].replace(old, new, 1)}
    errors, notices, out = course_lint(COURSE)
    check(not errors and not any("[R173]" in n or "[R174]" in n for n in notices), "the sample project is clean", "\n".join(errors))
    page, dump = out["page"], out["dump"]
    site = SCHEMA + re.search(r"\bconst SEED_SQL = `([^`]*)`", (REPO / "src" / "index.template.html").read_text(encoding="utf-8"))[1] + page["world"]
    steps = {w["id"]: w for w in dump["widgets"] if "checks" in w["d"]}
    check([w["d"]["step"] for w in steps.values()] == [[1, 2], [2, 2]], "R172: each step knows its number", str([w["d"]["step"] for w in steps.values()]))
    bare = re.sub(r"^( *)known: .*\n(?:\1 +.*\n)+", "", COURSE[MAY], flags=re.M)
    errors, _, _ = course_lint({**COURSE, MAY: bare})
    check("known:" not in bare and len([e for e in errors if "[R173]" in e and "at least one mistake" in e]) == 2, "R173: a step that knows no mistake is red", "\n".join(errors))
    short = lambda rows: any("[R172]" in x and "has 2 steps" in x for x in rows)
    now, then = course_lint(COURSE), course_lint(COURSE, final=True)
    check(short(now[1]) and not short(now[0]) and short(then[0]), "R172: a project of two steps is a notice, and red in a finished book")
    step = steps["count-coats"]
    helps = [[step["d"]["rungs"][k] for k in c["help"]] for c in step["d"]["checks"]]
    check(all([name for name, _ in h] == ["a question", "the idea", "a similar example", "the answer of this step"] for h in helps),
          "R174: each check has its four hints, and the answer is the last", str([[n for n, _ in h] for h in helps]))
    check("Which sign" in str(helps[1][0]) and "What does each line" in str(helps[0][0]) and helps[1][1] == helps[0][1] and helps[1][2] != helps[0][2]
          and 'href="#book/data/load.blanks"' in str(helps[0][1]), "R174: a check has its own hints in place of those of the step, and the idea has a link")
    seen = json.dumps(page, ensure_ascii=False)
    check(all(m["code"] not in seen and json.dumps(m["code"])[1:-1] not in seen for w in steps.values() for m in w["known"]), "R173: the page gets no wrong program")

    def sql(code: str) -> tuple[str, str]:
        """As the page answers: the rows of all queries, or the message of the first error and no row."""
        db, rows = page_sqlite.connect(), []
        try:
            db.executescript(site)
            now = ""
            for part in re.findall(r"[^;]*;|[^;]+$", code):
                now += part
                if page_sqlite.complete_statement(now) and now.strip(" \n;"):
                    rows += db.execute(now).fetchall()
                    now = ""
            return "\n".join(" | ".join("NULL" if v is None else str(v) for v in r) for r in rows), ""
        except page_sqlite.Error as e:
            return "", str(e)
        finally:
            db.close()

    def python(code: str) -> tuple[str, str]:
        with tempfile.TemporaryDirectory() as d:
            for name, text in dump["files"].items():
                (Path(d) / name).write_bytes(text.encode("utf-8"))
            failed, said = python_run("", code, Path(d))
            return ("", said.strip().split("\n")[-1]) if failed else (said, "")

    run = {"sql": sql, "python": python}
    prove = lambda w: step_checks.prove(w, run[w["lang"]])
    for wid, w in steps.items():
        wrong = prove(w)
        check(not wrong and len(w["known"]) >= 3, f"{wid}: the key passes, each of the {len(w['known'])} planted mistakes gets its cause, and the others get none", "\n".join(wrong))
    for wid, what, old, new, says in (
            ("count-coats", "a key that is wrong", 'name = row["name"].strip()', 'name = row["name"]', "the key does not pass"),
            ("count-coats", "an `accept` that is wrong", 'print("012 8")', 'print("012 7")', "an `accept` does not pass"),
            ("count-coats", "a `reject` that is right", 'print("012 9")', 'print("012 8")', "a `reject` passes every check"),
            ("count-coats", "a `reject` that looks like a known mistake", 'reject: print("x" * 3)', 'reject: print("4 coats")', "names a cause for it"),
            ("count-coats", "a known mistake that its program does not make", "    shows: 007 4\n", "    shows: 007 5\n", "is not recognised"),
            ("count-coats", "a program with a second known mistake in it", 'len(row["name"]))\n      print(len(rows), "coats")', 'len(row["name"]))\n      print(len(rows) + 1, "coats")',
             "gets another cause too"),
            ("build-pegs", "an error that is not known by its message", "  shows: *no such table: pegs*\n", "  shows: no such table\n", "is not recognised"),
            ("build-pegs", "a starting code that is done", "  CREATE TABLE pegs (\n    ticket TEXT, name TEXT);\nkey:",
             "  CREATE TABLE pegs (ticket TEXT PRIMARY KEY, name TEXT);\n  INSERT INTO pegs SELECT ticket, trim(name) FROM raw_coats;\nkey:", "passes already")):
        check(COURSE[MAY].count(old) >= 1, f"the sample project still holds {old!r}")
        errors, _, out = course_lint(change(old, new))
        wrong = "" if errors else "\n".join(prove(next(w for w in out["dump"]["widgets"] if w["id"] == wid)))
        check(says in wrong, f"steps: {what} is found when the programs run", "\n".join(errors) or wrong or "no problem")

    # What is no output is never judged as one: the message of a check that stops, and a check whose code had no turn.
    pegs, tried = steps["build-pegs"], lambda w, code: step_checks.attempt(w["d"], code, run[w["lang"]], w["lang"])
    states = lambda found: [f["state"] for f in found[0]]
    for end in ("/* pegs is ready", "\n/* pegs is\nready", "-- ready"):
        check(states(tried(pegs, f"{pegs['key']}\n{end}")) == ["pass"] * 4, f"steps: a right program that ends in {end!r} passes", str(tried(pegs, f"{pegs['key']}\n{end}")))
    errors, _, out = course_lint({**COURSE, MAY: re.sub(
        r"check: Every coat is there\n.*?\nknown: The table pegs", "check: One coat\n  run: SELECT ticket FROM pegs;\n  rows: 1\n  known: Ticket 031 is missing.\n    lacks: 031\n"
        "    from: CREATE TABLE pegs (ticket TEXT, name TEXT);\ncheck: No name is empty\n  run: SELECT ticket FROM pegs WHERE name = '';\n  rows: 0\nknown: The table pegs", COURSE[MAY], count=1, flags=re.S)})
    check(not errors, "a sample of checks with `run` and `rows` builds", "\n".join(errors))
    odd = next(w for w in out["dump"]["widgets"] if w["id"] == "build-pegs")
    odd["d"]["checks"].pop()      # that of its `needs`, which looks at no output
    for code in ("", "SELECT 1;", "CREATE TABLE coats (ticket TEXT);"):
        found = tried(odd, code)
        check(states(found) == ["fail", "fail"] and all(f["got"] == ["no such table: pegs"] and not f["cause"] for f in found[0]),
              f"steps: a check that stops with an error does not pass, and its message is no row: {code!r}", str(found))
    check(states(tried(odd, "CREATE TABLE pegs (ticket TEXT, name TEXT); INSERT INTO pegs VALUES ('031', 'Mia');")) == ["pass", "pass"], "steps: the same checks pass when the table is there")
    mark = b.STEP_MARK["python"]
    calls = {"lang": "python", "d": {"checks": [{"name": "Two letters", "want": ["2"], "run": mark + "print(how_many('ab'))", "known": [[[[0, "^2$"]], "Two is missing."]]},
                                                {"name": "One line", "want": [], "rows": 1, "run": mark + "print(how_many(''))"}]}}
    for what, code, want, got in (("a function that is not there", "pass", ["fail", "fail"], "NameError: name 'how_many' is not defined"),
                                  ("a function that is right", "def how_many(x): return len(x)", ["pass", "pass"], ""),
                                  ("a program that ends itself", "def how_many(x): return len(x)  # \"a\" \\\nexit()", ["pass", "pass"], ""),
                                  ("a program with an emoji that ends itself", "def how_many(x): return len(x)  # \U0001f600 '\u00eb' \u2028 \\n\nexit()", ["pass", "pass"], ""),
                                  ("a program that takes `print` away", "def how_many(x): return len(x)\nprint = str", ["fail", "fail"], "(could not run)"),
                                  ("a program that prints the sign itself", "def how_many(x): return 5\nprint('\\x1e2')", ["fail", "pass"], "5")):
        found = tried(calls, code)
        check(states(found) == want and all(f["got"] == [got] and not (f["cause"] and got != "5") for f in found[0] if f["state"] == "fail"), f"steps: {what}", str(found))
    code, said = in_tree(sys.executable, "-c", "import sys; sys.path.insert(0, 'tests'); import book_bench as k; p = k.Python(1)\n"
                         "print([p.answers(x) for x in ('print(1)\\nexit()', 'import sys; sys.exit(3)', 'import sys; sys.exit(\"no\")', 'raise ValueError(\"one\\\\ntwo\")', 'print(x)')])")
    check(code == 0 and "[('1\\n', ''), ('', 'SystemExit: 3'), ('', 'SystemExit: no'), ('', 'ValueError: one'), ('', \"NameError: name 'x' is not defined\")]" in said,
          "the gate knows the end of a program by the words that the page shows", said)

    # R171: a line too many is seen in any step, without a word of the author. In every other case nothing is said.
    right = step["d"]["expect"]
    over = lambda lines, d=step["d"], **more: next(((f["over"], f["cause"]) for f in step_checks.judge(d, ["\n".join(lines)], **more) if f.get("over")), None)
    ask = "All the others are right. Did you print it to look at something? Then take that print out."
    check(over(["look", *right]) == (["look"], ask) and over([*right[:2], "", *right[2:]]) == ([""], ask) and over([*right, *right])[0] == right, "R171: a line too many is shown, with what to do")
    check(not any(over(x) for x in (right, ["a"], right[:3], ["look", *right[:3]], [*right[::-1], "a"], ["007 4", "a", *right[1:]], [*right, *"abcde"])), "R171: and nothing is guessed about another output")
    rows = {"checks": [{"name": "All", "want": ["1", "2"], "last": 1}], "expect": ["1", "2"]}
    check(over(["2", "9", "1"], {**rows, "ordered": False}, unit="row")[0] == ["9"] and over(["2", "9", "1"], rows, unit="row") is None, "R171: rows in any order, where the task asks for none")
    text = step_checks.report(step["d"], step_checks.judge(step["d"], ["\n".join(["look", *right])]))
    check("  too many:\n    look\n  cause: " + ask in text, "the report on the command line says it, too", text)
    # A program without an end has one name in the page and in every bench.
    check(step_checks.attempt(steps["build-pegs"]["d"], "", lambda code: ("", "interrupted"), "sql") == ([], "no end"), "R173: `shows: no end*` fits a query that SQLite had to stop")
    known = {**steps["build-pegs"]["d"], "checks": [{"name": "It ends", "run": "SELECT 1;", "want": ["1"], "known": [[[[1, "^no end.*$"]], "It never stops."]]}]}
    found, error = step_checks.attempt(known, "-", lambda code: ("", "interrupted" if code != "-" else ""), "sql")
    check(not error and found[0].get("cause") == "It never stops.", "R173: and the `run` of a check that had to be stopped", str(found))

    # CLAUDE.md: a key of the page has its reset rule and its import rule in the storage table.
    table = [[x.strip() for x in line.strip("|").split("|")] for line in (REPO / "docs" / "ARCHITECTURE.md").read_text(encoding="utf-8").replace("\\|", "/").split("\n") if line.startswith("| `ghost")]
    ruled = {k for row in table if len(row) == 4 and all(row) for k in re.findall(r"`([\w.]+)`", row[0])}
    used = {k for f in ("src/index.template.html", "theme-boot.js", "book-reader.js", "book-work.js") for k in re.findall(r"['\"`](ghost\.[\w.]+)['\"`]", (REPO / f).read_text(encoding="utf-8"))}
    check("ghost.course.v1" in used and not used - ruled, "each storage key of the page has a row in the table of ARCHITECTURE.md", str(sorted(used - ruled)))

    # The report of a checker on the command line, word for word (docs/data/ENGINEERING.md 11).
    whole = lambda w, code: step_checks.report(w["d"], *step_checks.attempt(w["d"], code, run[w["lang"]], w["lang"]), w["title"])
    said = whole(step, step["known"][0]["code"])
    text = re.sub(r"\s+", " ", (REPO / "docs" / "data" / "ENGINEERING.md").read_text(encoding="utf-8"))
    check(re.sub(r"\s+", " ", said) in text, "ENGINEERING.md 11 shows the report that the checker prints", said)
    check("STOP NameError: name 'undefined_name' is not defined\n  cause: not known\nRESULT 0 of 4 checks passed\nNEXT hint 1" in whole(step, step["reject"][-1]),
          "the report of a program that stops says so, and guesses nothing", whole(step, step["reject"][-1]))
    check(whole(step, step["key"]).endswith("RESULT 4 of 4 checks passed"), "the report of the answer has no next hint")


def course_gate_cases() -> None:
    """The course in the gate, in the leak test and in the set of books (docs/data/ENGINEERING.md 8). Its good and bad
    examples are in tests/book_bench_selftest.py; here its sample is broken in many places at once."""
    def broken(*rows: tuple[str, str, str]) -> str:
        texts = dict(COURSE)
        for rel, old, new in rows:
            check(old in texts[rel], f"the sample {rel} still holds {old[:50]!r}")
            texts[rel] = texts[rel].replace(old, new, 1)
        return write_book(texts)

    folder = broken((TABLES, "012    | green\n", "012    | blue\n"), (TABLES, "```output\n7\n12\n", "```output\n7\n13\n"),
                    (TABLES, "  box ticket str 012 read\n", "  box ticket str 013 read\n"), (TABLES, 'reject: print("07")', "reject: print('007')"),
                    (TABLES, "  answer: 007\n", "  answer: 7\n"), (LOAD, "  SELECT ticket, name || '!'\n", "  SELECT ticket, trim(name) || '!'\n"),
                    (LOAD, 'text = f.read()[3:]', 'text = f.read()[4:]'), ("glossary/data/load.md", "# 3", "# 4"),
                    (MAY, 'name = row["name"].strip()', 'name = row["name"]'), (MAY, "    shows: Ida !\n", "    shows: Ida ?\n"))
    code, out = in_tree(sys.executable, "tests/book_gate.py", "--book", "data", "--dry-run", "--content", folder)
    found = [x for x in out.split("\n") if x.startswith("PROBLEM ")]
    for name, what in (("tables.tickets/all-coats:", "a wrong output of a SQL block"), ("tables.tickets/lost-zeros:", "a wrong output of a Python block"),
                       ("tables.tickets/walk:", "a wrong box behind a Python block"), ("tables.tickets/three-signs reject 1:", "a `reject` that is right, in Python"),
                       ("tables.tickets/check-3:", "a wrong answer to a SQL question"), ("load.blanks/trim-names reject 1:", "a `reject` that is right, in SQL"),
                       ("load.blanks/hidden-mark accept 1:", "an `accept` that reads other bytes of the file"), ("glossary/blank:", "a wrong value on a card"),
                       ("may.count/count-coats key:", "a step whose key does not pass"), ("may.table/build-pegs known 2:", "a mistake that its step does not recognise")):
        check(code == 1 and any(name in x for x in found), f"course: the gate finds {what}", "\n".join(found) or out[-900:])
    check(len(found) == 11 and any("`screen 12` is no line" in x for x in found), "and it says nothing of the rest", "\n".join(found))

    # The data of a course: a rule that sees no mistake, falls over it, has no broken copy, or one that changes nothing.
    import book_gate
    dump = {"files": {"coats.csv": "id\n1\n2\n"}, "page": {"world": ""}, "widgets": [], "blocks": []}
    bench = type("Bench", (), {"jobs": 2})()

    def data(holds, *copies):
        rule = lambda dump, bench: [("two coats", lambda: holds(dump["files"]["coats.csv"].split()))]
        with contextlib.redirect_stdout(io.StringIO()):
            return book_gate.world_proof(dump, bench, False, (rule, [("two coats", "coats.csv", *x) for x in copies], "count the coats"))

    two = lambda x: None if len(x) == 3 else "it is not so"
    less = ("2\n", "")
    check(data(two, less) == [], "world_proof: a rule that is red on its broken copy alone is fine")
    for holds, copies, said, what in ((two, [], "no broken copy", "a rule without a broken copy"), (lambda x: None, [less], "does not see", "a rule that is always green"),
                                      (lambda x: "it is not so", [less], "it is not so", "a rule that the course breaks"), (two, [("7\n", "")], "has not got", "a broken copy that changes nothing"),
                                      (lambda x: None if len(x) == 3 else "stops: IndexError", [less], "fall over", "a rule that only stops on its broken copy")):
        found = data(holds, *copies)
        check(len(found) == 1 and said in found[0], f"world_proof: {what} is red", str(found))
    cell = {"final": True, "widgets": [{"kind": "cell", "section": "a.b", "id": "c"}]}
    with contextlib.redirect_stdout(io.StringIO()) as out:
        found = [book_gate.typed_without_cell(cell, {"a.b/c": {}}), book_gate.typed_without_cell(cell, {"a.b/d": {}}), book_gate.typed_without_cell({**cell, "final": False}, {"a.b/d": {}})]
    check(found[0] == found[2] == [] and "a.b/d" in str(found[1]) and "1 of 1 cells" in out.getvalue(), "answers of readers for a cell that is not there are red in a finished book, and wait in a draft", str(found))

    # Leaks: in each language, wherever the page of a course shows code or words.
    template = bg.read(bg.TEMPLATE)
    asked = [{"id": m[1], "prompt": json.loads(m[2]), "expected_query": json.loads(m[3])} for m in re.finditer(
        r"""\bid:\s*['"](sql_\w+)['"](?:(?!\bid:).)*?\bprompt:\s*("(?:\\.|[^"\\])*"),\s*expected_query:\s*("(?:\\.|[^"\\])*")""", template, re.S)]
    rows = [q for q in asked if "\n" not in q["expected_query"] and len(q["expected_query"]) < 60][:6]
    check(len(rows) == 6, "the SQL track still has six answers of one line")
    block, quoted, hint, idea, looked, start = (q["expected_query"].strip() for q in rows)
    words = lambda q: " ".join(q["prompt"].replace("`", "").split()[:9])
    told = next(q for q in asked[6:] if q not in rows and len(words(q).split()) == 9)
    py, py_told = "garage_name = 'Terminal Auto'", "Define a variable garage_name and set it to 'Terminal Auto'."
    check(py_told in template, "the question py_intro_01 still reads as it did")
    folder = broken((TABLES, "Now it is your turn", f"```sql danger id=copy-one\n{block}\n```\n\n```python danger id=copy-two\n# {words(told)}\n{py}\n"
                                                    f'db.execute("{quoted}")\n```\n\n{py_told}\n\nNow it is your turn'),
                    (MAY, "FROM raw_coats;\ncheck: Every coat is there", f"FROM raw_coats;\n  {hint}\ncheck: Every coat is there"),
                    (MAY, "idea: First make the table with its rule", f"idea: Try `{idea}` first. Make the table with its rule"),
                    (MAY, "  run: SELECT ticket FROM pegs ORDER BY ticket;", f"  run: {looked}"),
                    (MAY, "    ticket TEXT, name TEXT);\nkey:", f"    ticket TEXT, name TEXT);\n  {start}\nkey:"))
    code, out = in_tree("node", "tests/answer_leak.mjs", "--track", "data", "--book", folder)
    sql, _, python = out.partition("against python:")
    has = lambda text, *parts: any(all(p in x for p in parts) for x in text.split("\n"))
    check(code == 1 and "against sql:" in sql and python, "the leak test reads a course once for each language", out[-900:])
    for q, where, what in zip(rows, ("block copy-one", "between quote marks", "the key of a cell", "inline code", "a check of a step", "(cell"),
                              ("a SQL block", "a Python program that holds it as a text", "the answer of a step", "the idea of a step", "what a check runs", "the starting code of a step")):
        check(has(sql, "B30", where, f"passes {q['id']}"), f"B30: course: a SQL answer in {what} is found", sql[-1500:])
    check(has(python, "B30", "block copy-two", "passes py_intro_01"), "B30: course: a Python answer in a Python block is found", python[-1500:])
    check(has(sql, "B35", told["id"]) and has(python, "B35", "py_intro_01"), "B35: course: a prompt of either track is found, also in a comment of the other language", out[-1500:])
    check(not has(python, "copy-one") and not has(python, "sql_") and not has(sql, "py_"), "the code of one language is not graded in the other", out[-1500:])
    hints = in_tree("node", "--input-type=module", "-e", """
import { langFor } from './tests/lib/book_langs.mjs';
import { bookPieces, quotedSql } from './tests/lib/book_leak.mjs';
const d = { form: 'run', code: [], expect: [], checks: [{ run: "\\nprint('\\\\x1e')\\nz = 3" }, { run: '\\n/**/;\\nSELECT char(30);\\nz = 4' }], known: [], rungs: [['a question', [{ t: 'html', h: '<p>Is &lt;b&gt; <code>x = 1</code> it?</p>' }]], ['the answer of this step', [{ t: 'code', lang: 'python', h: '<span class="a">y</span> = &quot;2&quot;' }]]] };
const dump = { track: 'data', blocks: [], texts: [], items: [], prose: [], glossary: [], widgets: [{ kind: 'cell', lang: 'python', section: 'a.b', file: 'f', line: 1, title: '', key: '', d }] };
const p = bookPieces(langFor('python'), dump, 'python');
console.log(JSON.stringify([p.codes.map((c) => c.code), p.texts.map((t) => t.text), quotedSql('a("SELECT 1 "\\n  "FROM b")\\nc(\\'\\'\\'WITH d\\nAS e\\'\\'\\')\\nf("no")')]));""")[1]
    check('["z = 3","z = 4","x = 1","y = \\"2\\""]' in hints and "Is <b> `x = 1` it?" in hints and '["SELECT 1 FROM b","WITH d\\nAS e"]' in hints,
          "the hints of a step are read as words and as code, and SQL in quote marks as one text", hints)
    code, out = in_tree("node", "tests/answer_leak.mjs", "--track", "data", "--book", write_book(COURSE))
    check(code == 0 and out.count("PASS  data book") == 2, "the sample of the course leaks nothing in either language", out[-900:])
    code, out = in_tree("node", "tests/answer_leak.mjs", "--track", "data", "--beginner", "src/content/beginner")
    check(code == 2 and "no beginner tier" in out, "a course has no beginner tier, and asking for one is an error", out[-300:])

    # The set of books: seven and the course.
    with tempfile.TemporaryDirectory() as d:
        content = Path(d) / "src" / "content"
        shutil.copytree(SRC, content, ignore=shutil.ignore_patterns("data"))
        shutil.copyfile(REPO / "src" / "index.template.html", Path(d) / "src" / "index.template.html")
        look = lambda: in_tree(sys.executable, str(REPO / "tests" / "book_set.py"), "--root", d)
        for rel, text in COURSE.items():
            (content / rel).parent.mkdir(parents=True, exist_ok=True)
            (content / rel).write_text(text, encoding="utf-8", newline="\n")
        code, out = look()
        check(code == 0, "book_set: seven books and the course are fine", out)
        text = (content / "books" / "python" / "01-beg.md").read_text(encoding="utf-8")
        twin = next(m[0] for m in re.finditer(r"^```widget cell\b[^\n]*\n(.*?)^```", text, re.M | re.S) if "\ntitle:" in m[0] and len(set(re.findall(r"\d+", m[1]))) > 1)
        (content / TABLES).write_text(COURSE[TABLES] + twin + "\n", encoding="utf-8", newline="\n")
        code, out = look()
        check(code == 1 and "exercise:" in out and "data/01-tables.md" in out, "book_set: an exercise that the course takes from a book is red", out)
        (content / TABLES).write_text(COURSE[TABLES], encoding="utf-8", newline="\n")
        shutil.copytree(content / "books" / "sql", content / "books" / "beer")
        code, out = look()
        check(code == 1 and "seven books expected" in out and "beer" in out, "book_set: an eighth book that is no course is red", out[:300])


def main() -> int:
    named = [x for x in sys.argv[1:] if not x.startswith("-")]      # such as `wiring`: only these cases, while one works on them
    bg.make_tree()
    bg.close_books()
    for part in ("books", "glossary"):      # the copy starts without the text of the C++ book: the samples take its place
        for f in (bg.TREE / bg.CONTENT / part / "cpp").glob("*.md"):
            f.unlink()
        (bg.TREE / "books" / f"{part.removesuffix('s')}-cpp.json").unlink(missing_ok=True)
    for t in (*OTHERS, *b.COURSES):         # nor with the chapters of the other six and of the course, which are being written
        for f in (*(bg.TREE / bg.CONTENT / "books" / t).glob("*.md"), bg.TREE / "books" / f"book-{t}.json"):
            f.unlink(missing_ok=True)
    try:
        for cases in (parser_cases, shipped_cases, wiring_cases, map_cases, course_cases, world_cases, step_cases, course_gate_cases,
                      build_cases, gate_cases, leak_cases, other_cases):
            if not named or cases.__name__.removesuffix("_cases") in named:
                cases()
    finally:
        if "--keep" not in sys.argv:
            shutil.rmtree(bg.TREE, ignore_errors=True)
    print(f"\nbook_guards: {bg.failures} failure(s)" if bg.failures else "\nbook_guards: all green")
    return 1 if bg.failures else 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
