#!/usr/bin/env python3
"""tests/book_guards.py - the lints of the C++ book are seen to fail (docs/v5/READER.md 4, 5; BOOK-CPP.md 2, 6-8).

The two sample sections under tests/fixtures/book are broken in one way at a time:

  parser   build.py must name the rule (R65, R70-R74, R81-R83, R90, R95, R100, R105, R110, B10-B62)
  build    with the samples as src/content, `python build.py` writes books/book-cpp.json; without
           them the page gets nothing new
  gate     tests/book_gate.py --dry-run finds cells, scenes and questions that are wrong (B48, B49, R95)
  leak     tests/answer_leak.mjs finds copied, renamed and quoted answers (B30-B35)

It works in .tmp/book_guards/, a copy of the repo. Exit 0 when every case behaves, 1 otherwise.
"""
from __future__ import annotations

import importlib.util
import json
import re
import shutil
import subprocess
import sys

import beginner_guards as bg
from beginner_guards import REPO, check

bg.TREE = REPO / ".tmp" / "book_guards"
FIXTURE = REPO / "tests" / "fixtures" / "book"
TEXTS = {f.relative_to(FIXTURE).as_posix(): f.read_text(encoding="utf-8").replace("\r\n", "\n")
         for f in sorted(FIXTURE.rglob("*.md"))}
BEG, EXP = "books/cpp/01-beg.md", "books/cpp/05-exp.md"
G = "glossary/cpp/"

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

# (rule, what is broken, file, old text, new text); an old text of "" appends.
MUTATIONS = [
    ("R65", "a glossary id that does not exist", BEG, "[[variable]]", "[[varable]]"),
    ("R65", "a section that does not exist", BEG, "<<qid:cpp_intro_01>>", "<<sec:cpp:beg.varables>>"),
    ("R65", "a section link without a track", BEG, "<<qid:cpp_intro_01>>", "<<sec:beg.printing>>"),
    ("R65", "a question that does not exist", BEG, "<<qid:cpp_intro_01>>", "<<qid:cpp_intro_99>>"),
    ("R65", "a backtick without its partner", BEG, "write `burnt_loaves`, not", "write `burnt_loaves, not"),
    ("R65", "a glossary id in a piece", BEG, "a whole number.\npiece: loaves", "a whole number. | intt\npiece: loaves"),
    ("R70", "an unknown widget kind", BEG, "```widget anatomy", "```widget anatmy"),
    ("R70", "an unknown key", BEG, "prompt: What does the second", "question: What does the second"),
    ("R70", "a key twice", BEG, "ctx: fn void _q()\n", "ctx: fn void _q()\nctx: item\n"),
    ("R70", "a key that is missing", BEG, "prompt: What does the second line print?\n", ""),
    ("R70", "a tab", BEG, "  box loaves int 12 new", "\tbox loaves int 12 new"),
    ("R70", "a line that is neither key nor indented", BEG, "start: int\n", "start: int\nMake it.\n"),
    ("R70", "a cell that mixes two forms", BEG, "start: int\n", "start: int\ncode: int a = 1;\n"),
    ("R70", "a fence that never closes", BEG, "match a name.\n```", "match a name.\n"),
    ("R70", "a link inside a widget", BEG, "You choose it.\npiece", "You choose it, see [[name]].\npiece"),
    ("R71", "an id in capitals", BEG, "id=loaves-line", "id=Loaves"),
    ("R71", "an id twice in a section", BEG, "id=quotes", "id=two-boxes"),
    ("R70", "a scene without a title (R72)", BEG, "title: Two boxes on a shelf\n", ""),
    ("R73", "a code line of 61 characters", BEG, "int rolls = 30;\nstd", "int rolls = 30;" + " " * 40 + "// ten\nstd"),
    ("B13", "a banned word in a widget (R74)", BEG, "That is what the box holds.", "That is simply what it holds."),
    ("B11", "a later term in a widget (R74)", BEG, "That is what the box holds.", "That is what the pointer holds."),
    ("R81", "a first cell without `miss`", BEG, "miss: Fill this from left to right: type name = value;\n", ""),
    ("R81", "a coach pattern that can hang", BEG, r"^\s*auto\b", r"^(\w+)+!"),
    ("R82", "a slot without a range", BEG, "{{n:int 0..999=12}}", "{{n:int}}"),
    ("R82", "a first value outside its range", BEG, "0..999=12", "20..999=12"),
    ("R83", "an output with a division", BEG, "output: {{n}}", "output: {{n/2}}"),
    ("R83", "a sum that leaves int", BEG, "output: {{n}}", "output: {{n*3000000}}"),
    ("R90", "a semicolon with no piece", BEG, "piece: ; | the semicolon | Ends the statement, like a full stop.\n", ""),
    ("R90", "pieces out of order", BEG, "piece: 12 | the value", "piece: 13 | the value"),
    ("R95", "two right choices", BEG, "option: 12\n", "option: 12 (x)\n"),
    ("R95", "a mistake on a line that is not there", BEG, "answer: 2\n  why: A name", "answer: 4\n  why: A name"),
    ("E77.1", "two choices with one text", BEG, "option: Nothing, it is an error", "option: 12"),
    ("R100", "a name twice in one step", BEG, SHELF, SHELF.replace("rolls", "loaves")),
    ("R100", "an unknown part", BEG, SHELF, SHELF.replace("box rolls", "bag rolls")),
    ("R100", "a box without its value", BEG, SHELF, SHELF.replace("int 30", "30")),
    ("R100", "nine parts", BEG, SHELF, SHELF + "".join(f"  box b{k} int {k}\n" for k in range(6))),
    ("R100", "a caption of 31 words", BEG, "step: The last line looks inside loaves.", "step: " + LONG),
    ("R100", "an arrow to nothing", EXP, "stack timer -> A new", "stack timer -> B new"),
    ("R100", "a table before the SQL book (R107)", BEG, SHELF, SHELF + "  table rolls\n"),
    ("R105", "a scene that follows nothing", BEG, "follows=two-lines", "follows=two-line"),
    ("R110", "a checkpoint of one question", EXP, TEXTS[EXP][TEXTS[EXP].index("spot: Which line"):].removesuffix("```\n"), ""),
    ("R110", "a blank with no mark", BEG, "predict: What does this print?", "fill: Fill it.\n  code: int a = 1;\n"
     "  blank: int | the type\n  why: It is whole.\npredict: What does this print?"),
    ("B40", "`output` under a `danger` block", BEG, "std::cout << rolls;\n```", "std::cout << rolls;\n```\n\n```output\n0\n```"),
    ("B40", "an unknown block kind", BEG, "cpp body id=first-box", "cpp main id=first-box"),
    ("B41", "`uses` of a block that is no item", EXP, "id=no-copy uses=oven-timer", "id=no-copy uses=one-owner"),
    ("B42", "a fence that nothing compiles", BEG, "```cpp body id=first-box", "```c++ body id=first-box"),
    ("B45", "a comment with a result that no output shows", BEG, "int rolls = 30;\n", "int rolls = 30;  // 31\n"),
    ("B47", "`because` without the corrected line", EXP, "  answer: 2\n", "  answer: 2\n  because: danger\n"),
    ("B48", "a cell with output inside another function", EXP, "ctx: fn void _q()\n", "ctx: fn void _r()\noutput: 3\n"),
    ("B13", "a banned word", BEG, "A few words are taken.", "Of course, a few words are taken."),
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
    ("B20", "an entry twice", G + "beg.md", "id: declaration", "id: variable"),
    ("B22", "an alias of two entries", G + "beg.md", "also: declare,", "also: declare, variable,"),
    ("B22", "an alias at home before its entry", G + "exp.md", "also: move\n", "also: move @ beg.variables\n"),
    ("B23", "an entry in no section", G + "ama.md", "section: ama.pointers", "section: ama.pointer"),
    ("B24", "a definition of 60 words", G + "ama.md", "id: pointer\nterm: pointer", "id: pointer\nterm: pointer"),
    ("B25", "an example of five lines", G + "exp.md", "    guests += 1;\n", "    guests += 1;\n    guests += 1;\n"),
    ("B27", "`see` to no entry", G + "beg.md", "see: initialisation, function", "see: initialisation, functoin"),
    ("B27", "`see` to four entries", G + "beg.md", "see: initialisation, function", "see: initialisation, function, int, char"),
    ("B45", "an example result in another form", G + "mas.md", "constexpr int oven_time = to_seconds(2);", "to_seconds(2);"),
    ("B61", "an entry in another chapter's file", G + "ama.md", "section: ama.pointers", "section: beg.variables"),
    ("R70", "an entry without a definition", G + "beg.md", "def: A line that tells", "dif: A line that tells"),
    ("R125", "a line before the first entry", G + "beg.md", "id: variable", "Words.\n\nid: variable"),
    ("R65", "a definition that links nowhere", G + "beg.md", "[[function]]", "[[functoin]]"),
]


def lint(texts: dict[str, str], *, final: bool = False, common: list[str] | None = None) -> tuple[list, list, dict]:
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
    out = b.read_book("cpp", book, root, b.Links(TITLES), valid_qids=set(CORE), concepts={}, errors=errors, notices=notices,
                      fallback=SRC)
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
    check(any("[R73]" in n and "a phone shows 37" in n for n in notices), "R73: a line of 38 to 60 characters is a notice")
    check(any("[B62]" in n for n in notices), "B62: sections not written are a notice")
    for rule, what, rel, old, new in MUTATIONS:
        if rule == "B24":
            old, new = "def: ", "def: " + "word " * 60
        errors, _, _ = lint(changed((rel, old, new)))
        check(any(f"[{rule}]" in e for e in errors), f"{rule}: {what} is red", "\n".join(errors) or "no error")
    # What only a finished book must have: a notice now, an error with `final`.
    for rule, what, rows in (("B62", "a section that is not written", []),
                             ("B10", "a sentence of 31 words", [(BEG, "A few words are taken.", LONG + ".")]),
                             ("B2", "a section of half its planned words", [(BEG, TEXTS[BEG][TEXTS[BEG].index("### Quotes"):
                                                                            TEXTS[BEG].index("### Your turn")], "")])):
        now, later = lint(changed(*rows)), lint(changed(*rows), final=True)
        check(not any(f"[{rule}]" in e for e in now[0]) and any(f"[{rule}]" in n for n in now[1])
              and any(f"[{rule}]" in e for e in later[0]), f"{rule}: {what} is a notice, and red in a finished book",
              "\n".join(now[0] + later[0]))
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
    check(bg.read("index.html") == shipped, "the page itself does not change with the text of the book")
    first = (bg.TREE / "books" / "book-cpp.json").read_bytes()
    bg.build()
    check(first == (bg.TREE / "books" / "book-cpp.json").read_bytes() and b"\r" not in first, "E91: the same input gives the same bytes")
    src = bg.read("build.py")
    bg.write("build.py", src.replace('"books/book-cpp.json": (400, 115)', '"books/book-cpp.json": (4, 115)'))
    code, out = bg.build("--check")
    check(code == 1 and bg.tags(out) == {"E83"}, "E83: a book over its budget is red", out)
    bg.write("build.py", src)
    sql = bg.CONTENT / "glossary" / "sql" / "beg.md"
    bg.write(sql, "id: where\nterm: WHERE\nsection: sql_beg_99\ndef: Keeps some rows.\nexample: SELECT 1;\n")
    code, out = bg.build("--check")
    check(code == 1 and "B23" in bg.tags(out), "B23: an entry of a track without a book names a beginner item", out)
    (bg.TREE / sql).unlink()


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
            ("E77.4", "a typed answer that is also listed as wrong", [(BEG, "  answer: 3\n", "  answer: 3\n  wrong: 3 => No, that is the other one.\n")],
             "should be wrong")):
        code, out = in_tree(sys.executable, "tests/book_gate.py", "--dry-run", "--content", write_book(changed(*rows)))
        check(code == 1 and says in out, f"{rule}: {what} is red in the gate", out)
    code, out = in_tree(sys.executable, "tests/book_gate.py", "--dry-run", "--content", write_book(TEXTS))
    check(code == 0 and "no compiler" not in out, "the samples pass the gate's offline checks", out)
    recorded = "tests/fixtures/book_gate_selftest.json"
    keep = bg.read(recorded)
    bg.write(recorded, "{}\n")
    code, out = in_tree(sys.executable, "tests/book_gate.py", "--dry-run", "--content", write_book(TEXTS))
    check(code == 1 and "no recorded result" in out, "B50: a self-test without its recorded results is red", out)
    bg.write(recorded, keep)


def leak_cases() -> None:
    """One book with every kind of leak, read once."""
    template = bg.read(bg.TEMPLATE)
    question = lambda qid: json.JSONDecoder().raw_decode(template, template.rindex("{", 0, template.index(f'"id":"{qid}"')))[0]
    bay = question("cpp_intro_01")
    bg.install(bg.ITEMS, bg.POOL)
    write_item = next(i for i in bg.ITEMS["items"] if i["fmt"] == "write")
    secret = next(i for i in bg.POOL["items"] if len(i.get("code", [])) and len(" ".join(i["code"]).split()) > 5)
    one_hot = question("cpp_ama_09")["assertion"]["structure"]
    for old, new in (("one_hot", "tray_row"), ("label", "spot"), ("num_classes", "slots")):
        one_hot = re.sub(rf"\b{old}\b", new, one_hot)
    prompt = " ".join(bay["prompt"].replace("`", "").split()[:9])
    leaks = (f"\nThe line is `{bay['assertion']['structure']}` here. It reads: {prompt}.\n\n"
             f"```cpp body id=copy-one\n{write_item['q']['assertion']['structure']}\n```\n\n"
             f"```cpp body id=copy-two\n{one_hot}\n```\n\n"
             "```cpp item id=names\nstruct Crate {\n  int size() const { return 3; }\n};\nint tile_count = 2;\n```\n\n"
             "```cpp body id=secret\n" + "\n".join(secret["code"]) + "\n```\n")
    where = write_book(changed((BEG, "\n```checkpoint\n", leaks + "\n```checkpoint\n")))
    code, out = in_tree("node", "tests/answer_leak.mjs", "--book", where)
    out = "\n".join(x for x in out.split("\n") if re.match(r"\s+B3\d ", x)) or out
    found = lambda rule, part: any(line.strip().startswith(rule) and part in line for line in out.split("\n"))
    check(code == 1 and found("B30", bay["id"]), "B30: an answer in backticks is found", out)
    check(found("B30", write_item["id"]), "B30: the answer of a beginner `write` item is found", out)
    check(found("B31", "cpp_ama_09") and not found("B30", "cpp_ama_09"), "B31: a key under other names is found", out)
    check(found("B32", "`tile_count`") and found("B32", "`size`"), "B32: reserved names are found", out)
    check(found("B34", secret["id"]), "B34: the code of an exam item is found", out)
    check(found("B35", bay["id"]), "B35: a quoted prompt is found", out)
    code, out = in_tree("node", "tests/answer_leak.mjs", "--book", write_book(TEXTS))
    check(code == 0 and "PASS  cpp book" in out, "the samples leak nothing, also beside the beginner fixture", out)
    names = in_tree("node", "--input-type=module", "-e", """
import { loadPatternEngines, readTemplate, loadTrackQuestions, flattenTiers } from './tests/lib/template_extract.mjs';
import { reservedNames } from './tests/lib/book_leak.mjs';
const t = readTemplate();
console.log([...reservedNames(loadPatternEngines(t).CppEngine, flattenTiers(loadTrackQuestions(t, 'cpp')).map((x) => x.q)).keys()].join(' '));""")[1]
    listed = re.search(r"\| B32 \| Reserved names\. The book declares nothing named: `([^`]+)`",
                       (REPO / "docs" / "v5" / "BOOK-CPP.md").read_text(encoding="utf-8")).group(1)
    check(set(names.split()) == set(listed.split()), "B32: the names found in the bank are the list of the spec",
          str(set(names.split()) ^ set(listed.split())))


def main() -> int:
    bg.make_tree()
    try:
        parser_cases()
        build_cases()
        gate_cases()
        leak_cases()
    finally:
        if "--keep" not in sys.argv:
            shutil.rmtree(bg.TREE, ignore_errors=True)
    print(f"\nbook_guards: {bg.failures} failure(s)" if bg.failures else "\nbook_guards: all green")
    return 1 if bg.failures else 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
