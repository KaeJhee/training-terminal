#!/usr/bin/env python3
"""Guards of the Absolute Beginner content pipeline (docs/v5/ENGINEERING.md E77,
E80, E81, E83, E84, E85, E101; BOOK-CPP.md B60, B62, B65).

    python tests/beginner_guards.py [--keep]

Works on one throwaway copy of the working tree under .tmp/beginner_guards/ (git
ignores it); nothing in the checkout is changed. `python build.py` runs there with
the C++ fixture tests/fixtures/beginner/ installed as if it were real content.

  shipped    the tree as it is: lints clean, BEG_TRACKS is what index.json says, BOOKS_ON the books
             that are `final`; the other cases run with no book open.
  fixture    LEARNING.md's ten items, four pages and twelve exam items pass every
             lint but E77.3, which needs the full pool of 36; with a pool of 36
             made here they pass all.
  mutations  one break per rule must turn `--check` red with that rule's tag. While
             a track is not in `ready`, only E77.1 is red and the rest are notices.
  switch     `open` fills BEG_TRACKS; `"open": []` is the rollback build (E101), proven on the shipped
             tiers too, also with one track less; sw.js
             installs without beginner-bundle.js (tests/lib/sw_selfcheck.mjs).
  book       `"final": false` gives a notice, `true` an error; B60 and B65 mutations.
  leaks      answer_leak.mjs --beginner: a core key on a page, item 10's answer in a hint
             or in an exam question is red.
  tiers      with every shipped tier at once: all of `ready` in `open` is clean and fills
             BEG_TRACKS; a tier without its glossary, or with an entry missing, is red (E87).
  redteam    redteam.mjs --track guided and the labels in beginner_gate.py: red on a false accept,
             an unlisted false reject, one of spacing, too many, too few cases, a padded or
             relabelled set, and an item without cases (E93).
  size       every budget of E83 that applies now fails when it is exceeded.
  E66        tables of code lines the token rule can and cannot grade; build.py and
             GuidedEngine.problems give the same verdict on them and on every line
             of tests/guided_qa.mjs.
  grader     tests/lib/guided_selfcheck.mjs: GuidedEngine accepts every item's own
             answers and refuses the listed wrong ones, and no `coach` pattern is
             slow. Stand-in classes prove that the check itself can pass and fail.
Exit 0 when every case behaves, 1 otherwise.
"""
from __future__ import annotations

import argparse
import copy
import importlib.util
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
TREE = REPO / ".tmp" / "beginner_guards"
FIXTURE = REPO / "tests" / "fixtures" / "beginner"
CONTENT = Path("src") / "content"
CPP = CONTENT / "beginner" / "cpp"
HIP = CONTENT / "beginner" / "hip"
TEMPLATE = Path("src") / "index.template.html"
BOOK = CONTENT / "books" / "cpp" / "book.json"

failures = 0


def check(ok: bool, label: str, detail: str = "") -> None:
    global failures
    failures += not ok
    print(("PASS  " if ok else "FAIL  ") + label + (f"\n      {detail[:2400]}" if detail and not ok else ""))


def read(rel) -> str:
    return (TREE / rel).read_text(encoding="utf-8")


def write(rel, text: str) -> None:
    (TREE / rel).parent.mkdir(parents=True, exist_ok=True)
    (TREE / rel).write_bytes(text.encode("utf-8"))


def write_json(rel, doc) -> None:
    write(rel, json.dumps(doc, ensure_ascii=False, indent=1) + "\n")


def build(*args: str) -> tuple[int, str]:
    r = subprocess.run([sys.executable, "build.py", *args], cwd=TREE, capture_output=True)
    return r.returncode, (r.stdout + r.stderr).decode("utf-8", "replace")


def tags(out: str) -> set[str]:
    """The rules named in the error list (not in the notices)."""
    return set(re.findall(r"\[((?:E|L-|B)[\d.]+)\]", out.partition("Lint warnings:")[2]))


def make_tree() -> None:
    if TREE.exists():
        shutil.rmtree(TREE)
    files = subprocess.run(["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"], cwd=REPO,
                           check=True, capture_output=True).stdout.decode("utf-8").split("\0")
    for rel in filter(None, files):
        if (REPO / rel).is_file() and not rel.startswith("docs/"):
            (TREE / rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(REPO / rel, TREE / rel)


def final_tracks() -> list[str]:
    """The tracks whose book is finished. A course beside them (docs/data/ENGINEERING.md) has no beginner tier."""
    books = [f.parent.name for f in sorted((TREE / CONTENT / "books").glob("*/book.json")) if json.loads(f.read_text(encoding="utf-8"))["final"]]
    return [t for t in books if (TREE / CONTENT / "beginner" / t).is_dir()]


def close_books() -> list[str]:
    """No book of the copy is `final` from here on; returns the tracks whose book was. The cases about a
    book that is not out keep their meaning, whatever is out in the checkout."""
    was = []
    for f in sorted((TREE / CONTENT / "books").glob("*/book.json")):
        doc = json.loads(f.read_text(encoding="utf-8"))
        if doc["final"]:
            was.append(f.parent.name)
            doc["final"] = False
            write_json(f.relative_to(TREE), doc)
    return was


def install(items: dict, exam: dict, *, ready: bool = True, opened: bool = False, concepts: bool = True) -> None:
    """The fixture as src/content/beginner/cpp, and nothing else in that folder. The glossary of a
    track without a book names its beginner pages (B23), so it and its built file go too."""
    shutil.rmtree(TREE / CONTENT / "beginner")
    for d in (TREE / CONTENT / "glossary").iterdir():
        if not (TREE / CONTENT / "books" / d.name).is_dir():
            shutil.rmtree(d)
            (TREE / "books" / f"glossary-{d.name}.json").unlink(missing_ok=True)   # its built file (E80)
    for d in (TREE / CONTENT / "books").iterdir():      # the chapters of the other books link to tiers that are gone
        if d.name != "cpp":
            for f in (*d.glob("*.md"), TREE / "books" / f"book-{d.name}.json"):
                f.unlink(missing_ok=True)
            b = CONTENT / "books" / d.name / "book.json"    # a finished book may not miss its chapters
            write(b, read(b).replace('"final": true', '"final": false'))
    for f in FIXTURE.glob("cpp/page-*.md"):
        write(CPP / f.name, f.read_text(encoding="utf-8"))
    write_json(CPP / "items.json", items)
    write_json(CPP / "exam.json", exam)
    write_json(CONTENT / "beginner" / "index.json",
               {"v": 1, "ready": ["cpp"] if ready else [], "open": ["cpp"] if opened else []})
    if concepts:
        write(CONTENT / "concepts.json", (FIXTURE / "concepts.json").read_text(encoding="utf-8"))
    else:
        (TREE / CONTENT / "concepts.json").unlink(missing_ok=True)


def full_pool(items: dict, exam: dict) -> dict:
    """The fixture's 12 exam items and 24 made-up ones: 3 typed, 3 with options per group."""
    pool = copy.deepcopy(exam)
    for g in items["groups"]:
        for k in range(4):
            n = len(pool["items"]) + 1
            it = {"id": f"cpp_bx_{n:02d}", "group": g["id"], "concepts": g["concepts"][:1], "assumes": ["cout"],
                  "prompt": f"Made-up item {n}. What does the screen show?",
                  "code": [f"std::cout << {n};"], "why": "The number is shown as it is.",
                  "run": {"stdout": str(n)}, "fmt": "predict"}
            it.update({"expect": str(n)} if k < 2 else
                      {"options": [{"text": f"The number {n}", "ok": True}, {"text": "Nothing"}]})
            pool["items"].append(it)
    return pool


ITEMS = json.loads((FIXTURE / "cpp" / "items.json").read_text(encoding="utf-8"))
EXAM = json.loads((FIXTURE / "cpp" / "exam.json").read_text(encoding="utf-8"))
POOL = full_pool(ITEMS, EXAM)


# ---------------------------------------------------------------- mutations of the fixture
# (rule, what is broken, change(items, exam)); i[n] is tier item n+1, x[n] exam item n+1.

def at(series, k):
    return series["items"][k]


def swap(series, a, b):
    series["items"][a], series["items"][b] = series["items"][b], series["items"][a]


def make_type_along(item, n):
    src = {**item.get("q", {}), **item}
    keep = {k: src[k] for k in ("id", "concepts", "assumes", "prompt", "why", "hints")}
    item.clear()
    item.update(keep, fmt="type_along", miss="Compare it with the line above.", run={"stdout": ""},
                steps=[{"line": f"int extra_{n} = 1;", "parts": [["int", "the type"]]}])


def with_sets(item, *values):
    """`accept` of a one-gap item as `sets`."""
    item["blanks"][0].pop("accept")
    item["blanks"][0].pop("wrong", None)
    item["sets"] = [[v] for v in values]


def options(*texts, right=0):
    return [{"text": t, "ok": True} if k == right else {"text": t, "why": "That one does something else."}
            for k, t in enumerate(texts)]


def pieces(item, *tokens, answer=1):
    item.update(target="token", tokens=list(tokens), answer=answer,
                whys=[None if k == answer else "This piece is fine as it is." for k in range(1, len(tokens) + 1)])


def as_choose(item):
    keep = {k: item[k] for k in ("id", "concepts", "assumes", "prompt", "why", "hints")}
    item.clear()
    item.update(keep, fmt="choose", options=options("Four of them", "Five of them"))


MUTATIONS = [
    ("E77.1", "an unknown key on an item", lambda i, x: at(i, 0).update(hint="x")),
    ("E77.1", "one option", lambda i, x: at(i, 8).update(options=at(i, 8)["options"][2:3])),
    ("E77.1", "six options", lambda i, x: at(i, 8).update(options=options(*(f"Line {k} runs" for k in "abcdef")))),
    ("E77.1", "two options with the same text", lambda i, x: at(i, 8).update(options=options("int a = 6;", "int b;", "int a = 6;"))),
    ("E77.1", "two options that differ by a space", lambda i, x: at(i, 8).update(options=options("int a = 6;", "int a  = 6; "))),
    ("E77.1", "options of one letter that move", lambda i, x: at(i, 8).update(options=options("b", "a", "c"))),
    ("E77.1", "options of one letter in backticks or quote marks that move", lambda i, x: at(i, 8).update(options=options("`b`", "'a'", "c"))),
    ("E77.1", "options of one letter at another letter's place", lambda i, x: at(i, 8).update(fixed=True, options=options("b)", "a)", "c)"))),
    ("E77.1", "seven `tokens`", lambda i, x: pieces(at(i, 4), "int", "van_count", "=", ";", "nt", "van", "count")),
    ("E77.1", "the same token twice", lambda i, x: pieces(at(i, 4), "int", "=", "int")),
    ("E77.1", "a token that is the number of another piece", lambda i, x: pieces(at(i, 4), "int", "1", "=")),
    ("E77.1", "a `say` of 11 characters", lambda i, x: at(i, 5)["blanks"][0].update(miss="Not that, n")),
    ("E77.1", "a `say` of 261 characters", lambda i, x: at(i, 5)["blanks"][0].update(miss=("word " * 53)[:261])),
    ("E77.1", "a `why` of 39 characters", lambda i, x: at(i, 5).update(why="The type is first, and the name is nxt.")),
    ("E77.1", "a page before the page before it", lambda i, x: i["pages"][2].update(before=3)),
    ("E77.1", "a repeated item id", lambda i, x: at(i, 1).update(id="cpp_beg_01")),
    ("E77.1", "two items in the wrong order", lambda i, x: swap(i, 1, 2)),
    ("E77.1", "nine items", lambda i, x: i["items"].pop(3)),
    ("E77.1", "one page", lambda i, x: i["pages"].__delitem__(slice(1, 4))),
    ("E77.1", "a page before item 11", lambda i, x: i["pages"][3].update(before=11)),
    ("E77.1", "a page that explains nine concepts", lambda i, x: i["pages"][0].update(
        concepts=["program", "run-order", "statement", "cout", "string-literal", "semicolon", "type", "int", "name"])),
    ("E77.1", "an unknown format", lambda i, x: at(i, 1).update(fmt="guess")),
    ("E77.1", "three ids in `concepts`", lambda i, x: at(i, 5).update(concepts=["int", "type", "name"])),
    ("E77.1", "a concept id in capitals", lambda i, x: at(i, 5).update(concepts=["Int"])),
    ("E77.1", "two hints", lambda i, x: at(i, 0)["hints"].pop()),
    ("E77.1", "a code line of 38 characters", lambda i, x: at(i, 4)["code"].__setitem__(
        0, "int a_rather_long_lift_count_n = 3000;")),
    ("E77.1", "an accepted answer that makes the line too long", lambda i, x: at(i, 5)["blanks"][0].update(
        accept=["int", "a_type_with_a_long_name"])),
    ("E77.1", "a labelled piece that is not in the line", lambda i, x: at(i, 0)["steps"][0]["parts"][1].__setitem__(0, ">>")),
    ("E77.1", "a blank without its marker", lambda i, x: at(i, 5).update(code=["[[1]] seat_count = 5;"])),
    ("E77.1", "a blank without `miss`", lambda i, x: at(i, 5)["blanks"][0].pop("miss")),
    ("E77.1", "a wrong answer that is also accepted", lambda i, x: at(i, 5)["blanks"][1]["wrong"][0].update(input="=")),
    ("E77.1", "an answer out of range", lambda i, x: at(i, 4).update(answer=4)),
    ("E77.1", "a wrong line without a reason", lambda i, x: at(i, 4)["whys"].__setitem__(0, None)),
    ("E77.1", "a fix that changes nothing", lambda i, x: at(i, 4).update(fix="int van_count = 1;")),
    ("E77.1", "two right options", lambda i, x: at(i, 1)["options"][0].update(ok=True)),
    ("E77.1", "a wrong tier option without its reason", lambda i, x: at(i, 1)["options"][0].pop("why")),
    ("E77.1", "a typed predict with `options` too", lambda i, x: at(i, 7).update(options=at(i, 6)["options"])),
    ("E77.1", "`run.stdout` that is not `expect`", lambda i, x: at(i, 7)["run"].update(stdout="7")),
    ("E77.1", "an item with code and no `run`", lambda i, x: at(i, 1).pop("run")),
    ("E77.1", "`run.stops` on a `predict`", lambda i, x: at(i, 1).update(run={"stops": True})),
    ("E77.1", "`run.stops` beside `stdout`", lambda i, x: at(i, 8).update(run={"stops": True, "stdout": ""})),
    ("E77.1", "`run.stops` that is not `true`", lambda i, x: at(i, 8).update(run={"stops": 1.5})),
    ("E77.1", "`proof` in C++", lambda i, x: at(i, 1).update(proof="Checked by hand, twice.")),
    ("E77.1", "a coach regex that does not compile", lambda i, x: at(i, 3)["coach"][0].__setitem__(0, "(int")),
    ("E77.1", "a coach regex with a nested quantifier", lambda i, x: at(i, 3)["coach"][0].__setitem__(0, r"(\s*int)+x")),
    ("E77.1", "a coach regex that repeats a choice", lambda i, x: at(i, 3)["coach"][0].__setitem__(0, r"(\s|\t)*x")),
    ("E77.1", "a coach regex that repeats an optional part", lambda i, x: at(i, 3)["coach"][0].__setitem__(0, r"(?:a?b?)*x")),
    ("E77.1", r"a coach regex with \Z", lambda i, x: at(i, 3)["coach"][0].__setitem__(0, r"int\Z")),
    ("E77.1", "a coach regex with {,3}", lambda i, x: at(i, 3)["coach"][0].__setitem__(0, r"x{,3}y")),
    ("E77.1", "an unknown key in `q`", lambda i, x: at(i, 9)["q"].update(free_name=["x"])),
    ("E77.1", "a second `coach` in `q`", lambda i, x: at(i, 9)["q"].update(coach=at(i, 9)["coach"])),
    ("E77.1", "a misspelt key in `q.assertion`", lambda i, x: at(i, 9)["q"]["assertion"].update(structure_alt=["int tire_count{8};"])),
    ("E77.1", "a misspelt key in `q.ctx`", lambda i, x: at(i, 9)["q"]["ctx"].update(preludes="x")),
    ("E77.1", "a `write` item with `tags`", lambda i, x: at(i, 9)["q"].update(tags=["variables"])),
    ("E77.1", "a `write` item without decl_types", lambda i, x: at(i, 9)["q"]["assertion"].pop("decl_types")),
    ("E77.1", "a `write` prompt that does not explain Enter", lambda i, x: at(i, 9)["q"].update(prompt="Your turn.")),
    ("E77.1", "a hint on an exam item", lambda i, x: at(x, 0).update(hints=["a", "b", "c"])),
    ("E77.1", "a reason on an exam option", lambda i, x: at(x, 1)["options"][0].update(why="This is why it fails.")),
    ("E77.1", "`type_along` in the exam", lambda i, x: at(x, 0).update(fmt="type_along")),
    ("E77.1", "an exam answer of 13 characters", lambda i, x: at(x, 6)["blanks"][0].update(accept=["Bay_Total_Two"])),
    ("E77.1", "an exam item of an unknown group", lambda i, x: at(x, 0).update(group="step")),
    ("E77.2", "item 10 is not `write`", lambda i, x: make_type_along(at(i, 9), 9)),
    ("E77.2", "no `type_along`", lambda i, x: [at(i, k).update(fmt="choose", options=at(i, 8)["options"])
                                             or [at(i, k).pop(f) for f in ("steps", "coach", "miss")] for k in (0, 3)]),
    ("E77.2", "four `type_along`", lambda i, x: [make_type_along(at(i, k), k) for k in (1, 2)]),
    ("E77.2", "three formats", lambda i, x: [make_type_along(at(i, 1), 1)] + [as_choose(at(i, k)) for k in (2, 4, 5, 6, 7)]),
    ("E77.3", "35 exam items", lambda i, x: x["items"].pop()),
    ("E77.3", "a group with four typed items", lambda i, x: at(x, 35).update(
        {"expect": "36", "options": None}) or at(x, 35).pop("options")),
    ("E77.4", "a comment in a line to type", lambda i, x: at(i, 3)["steps"][0].update(line="int door_count = 2; // two")),
    ("E77.4", "a letter outside ASCII in an accepted answer", lambda i, x: at(i, 5)["blanks"][0]["accept"].append("ínt")),
    ("E77.4", "a comment in a `fix`", lambda i, x: at(i, 4).update(fix="int van_count = 1; // one")),
    ("E77.4", "a comment in an entry of `sets`", lambda i, x: with_sets(at(x, 6), "Bay_Total", "a /* b */")),
    ("E77.4", "a long dash that the page would replace", lambda i, x: at(i, 7).update(expect="a \u2014 b", run={"stdout": "a \u2014 b"})),
    ("E77.4", "a curly quote in a line to type", lambda i, x: at(i, 0)["steps"][0].update(
        line='std::cout << "It\u2019s on!";', parts=[["std::cout", "the screen"]])),
    ("E77.5", "an entry of `sets` that is a command", lambda i, x: with_sets(at(x, 6), "Bay_Total", "back")),
    ("E77.5", "an answer that is a command with a word (`rank cpp`)", lambda i, x: at(i, 7).update(expect="rank cpp", run={"stdout": "rank cpp"})),
    ("E77.5", "an answer that is a command today (`hint`)", lambda i, x: at(i, 7).update(expect="hint", run={"stdout": "hint"})),
    ("E77.5", "an answer that is a beginner command (`show`)", lambda i, x: at(x, 0).update(expect="show", run={"stdout": "show"})),
    ("E77.5", "an answer that starts a track (`start cpp`)", lambda i, x: at(i, 7).update(expect="start cpp", run={"stdout": "start cpp"})),
    ("E77.5", "an answer that is a command in the exam (`book cpp 1`)", lambda i, x: at(i, 7).update(expect="book cpp 1", run={"stdout": "book cpp 1"})),
    ("E77.5", "an answer that is a command in the exam (`glossary a b`)", lambda i, x: at(i, 7).update(expect="glossary a b", run={"stdout": "glossary a b"})),
    ("E77.5", "an answer that is a command in the exam (`start`)", lambda i, x: at(x, 0).update(expect="start", run={"stdout": "start"})),
    ("E77.5", "an answer that is a command in the exam (`share`)", lambda i, x: at(x, 0).update(expect="share", run={"stdout": "share"})),
    ("E77.5", "an answer that starts an import (`import {a}`)", lambda i, x: at(x, 0).update(expect="import {a}", run={"stdout": "import {a}"})),
    ("E77.5", "a command as the page prints it, in backticks", lambda i, x: at(x, 6)["blanks"][0]["accept"].append("`back`")),
    ("E77.5", "a filled gap that is a command (`back`)", lambda i, x: at(x, 6)["blanks"][0]["accept"].append("back")),
    ("E77.6", "a name that a core key declares", lambda i, x: at(i, 3)["steps"][0].update(line="int bay_count = 2;", parts=[["int", "the type"]])),
    ("E77.6", "a core name that the key of the `write` item declares", lambda i, x: at(i, 9)["q"]["assertion"].update(
        structure="int bay_count = 8;", decl_types={"bay_count": {"type": "int", "deduce": "int prvalue"}})),
    ("E77.7", "an unknown concept", lambda i, x: at(i, 3).update(assumes=["variables"])),
    ("E77.7", "an unknown book section", lambda i, x: i["groups"][0]["read"][0].update(ref="beg.programs")),
    ("E77.7", "an unknown item in `read`", lambda i, x: i["groups"][0]["read"][2].update(ref="cpp_beg_11")),
    ("E77.7", "a link in an item, where it is not rendered", lambda i, x: at(i, 1).update(prompt="See <<qid:cpp_beg_01>>.")),
    ("L-39", "a banned word", lambda i, x: at(i, 1).update(prompt="This one is easy. What will the screen show?")),
    ("L-39", "a banned word in an option", lambda i, x: at(i, 8)["options"][0].update(text="a syntax expression")),
    ("L-39", "a banned word in the label of a group", lambda i, x: i["groups"][0].update(label="Easy syntax")),
    ("L-39", "a banned word in the title of a page", lambda i, x: i["pages"][0].update(title="Easy syntax")),
    ("L-38", "sentences of 24 words all over the tier", lambda i, x: [at(x, k).update(why=" ".join(["word"] * 24) + ".")
                                                                     for k in range(36)]
     and [at(x, k).update(prompt=(" ".join(["word"] * 24) + ". ") * 6) for k in range(36)]),
    ("L-38", "a sentence of 26 words", lambda i, x: at(i, 1).update(prompt=" ".join(["word"] * 26) + ".")),
]


def fixture_cases() -> None:
    install(ITEMS, EXAM)
    code, out = build("--check")
    check(code == 1 and tags(out) == {"E77.3"} and out.count("[E77.3]") == 6,
          "fixture: ten items, four pages, twelve exam items pass E77.1, .2, .4 to .7 (E77.3 wants the full pool)", out)
    install(ITEMS, POOL)
    code, out = build("--check")
    check(code == 0 and "Lint clean." in out and out.count("[E") == 0, "fixture with a pool of 36: clean", out)
    install(ITEMS, POOL, concepts=False)
    code, out = build("--check")
    check(code == 0, "the same without concepts.json (as before build chunk 9): clean", out)

    seen = set()
    for rule, what, change in MUTATIONS:
        items, exam = copy.deepcopy(ITEMS), copy.deepcopy(POOL)
        change(items, exam)
        install(items, exam)
        code, out = build("--check")
        check(code == 1 and tags(out) == {rule}, f"{rule}: {what} is red", f"exit {code}, tags {tags(out)}\n{out}")
        if rule in seen:
            continue
        seen.add(rule)
        install(items, exam, ready=False)
        code, out = build("--check")
        if rule == "E77.1":
            check(code == 1 and "[E77.1]" in out, "E77.8: a broken shape is red in a track that is not in `ready` too", out)
        else:
            check(code == 0 and f"[{rule}]" in out and "Notices" in out,
                  f"E77.8: {rule} is a printed notice while the track is not in `ready`", out)

    # E77.3 also wants every group's concepts taught, which only the map can tell.
    install(ITEMS, POOL)
    cmap = json.loads(read(CONTENT / "concepts.json"))
    cmap["tracks"]["cpp"]["std-prefix"]["taught"].pop(0)
    write_json(CONTENT / "concepts.json", cmap)
    code, out = build("--check")
    check(code == 1 and tags(out) == {"E77.3"}, "E77.3: a group concept that only the book teaches is red", out)
    # E84 asks for the book place of the first concept.
    cmap = json.loads((FIXTURE / "concepts.json").read_text(encoding="utf-8"))
    cmap["tracks"]["cpp"]["run-order"]["taught"].pop()
    write_json(CONTENT / "concepts.json", cmap)
    code, out = build("--check")
    check(code == 1 and tags(out) == {"E84"}, "E84: a tier item whose first concept has no section is red", out)
    # A map that this build cannot read is an error with a name, not a crash.
    for what, change in (("a concept that is a text", lambda m: m["tracks"]["cpp"].update({"int": "whole numbers"})),
                         ("a place without a ref", lambda m: m["tracks"]["cpp"]["int"]["taught"][0].pop("ref")),
                         ("a question that assumes a text", lambda m: m.update(assumes={"cpp_beg_01": "program"}))):
        cmap = json.loads((FIXTURE / "concepts.json").read_text(encoding="utf-8"))
        change(cmap)
        write_json(CONTENT / "concepts.json", cmap)
        code, out = build("--check")
        check(code == 1 and "E77.7" in tags(out) and "Traceback" not in out, f"E77.7: concepts.json with {what} is red", out)
    # E77.7 with the real map: a typing mistake in a tier item, now that the map and not the tier says what exists.
    write(CONTENT / "concepts.json", (REPO / CONTENT / "concepts.json").read_text(encoding="utf-8"))
    items = copy.deepcopy(ITEMS)
    items["items"][3]["assumes"] = [*items["items"][3]["assumes"], "semi-colon"]
    write_json(CPP / "items.json", items)
    code, out = build("--check")
    check(code == 1 and tags(out) == {"E77.7"}, "E77.7: an id that the real concepts.json does not have is red", out)


def file_cases() -> None:
    page = CPP / "page-1.md"
    text = (FIXTURE / "cpp" / "page-1.md").read_text(encoding="utf-8")
    for rule, what, new in (
            ("E77.1", "a page line of 42 columns", text.replace("  A program is a list of instructions for\n", "  A program is a list of instructions for a\n")),
            ("E77.1", "a page with 171 words of prose", text + "\n" + "\n".join(["  more words here to read"] * 20) + "\n"),
            ("E77.1", "a page with two headers", text + "\n# AGAIN\n"),
            ("L-39", "a banned word on a page", text.replace("list of instructions", "list of parameters"))):
        install(ITEMS, POOL)
        check(new != text, f"(the page mutation applies: {what})")
        write(page, new)
        code, out = build("--check")
        check(code == 1 and tags(out) == {rule}, f"{rule}: {what} is red", out)
    install(ITEMS, POOL)
    write(page, text + "\n  See <<qid:cpp_beg_11>>.\n")
    code, out = build("--check")
    check(code == 1 and "cpp_beg_11" in out, "E77.7: a page link to an item that does not exist is red", out)
    write(page, text + "\n  See <<qid:cpp_beg_03>>.\n")
    code, out = build("--check")
    check(code == 0, "E49: a page link to a beginner item is fine", out)
    write(CPP / "page-5.md", text)
    code, out = build("--check")
    check(code == 1 and "page-5.md" in out, "E77.1: a page file that is not listed is red", out)
    install(ITEMS, POOL)
    write(CPP / "items.json", read(CPP / "items.json").replace('"track": "cpp"', '"track": "cpp", "track": "cpp"', 1))
    code, out = build("--check")
    check(code == 1 and "there twice" in out, "E77.1: a repeated JSON key is red", out)

    index = CONTENT / "beginner" / "index.json"
    for what, doc in (("`open` that is not in `ready`", {"v": 1, "ready": [], "open": ["cpp"]}),
                      ("a ready track without content", {"v": 1, "ready": ["cpp", "sql"], "open": []}),
                      ("an unknown track", {"v": 1, "ready": ["cpp", "c++"], "open": []})):
        install(ITEMS, POOL)
        write_json(index, doc)
        code, out = build("--check")
        check(code == 1 and tags(out) == {"E77.8"}, f"E77.8: {what} is red", out)
    install(ITEMS, POOL)
    (TREE / CPP / "exam.json").unlink()
    code, out = build("--check")
    check(code == 1 and "E77.8" in tags(out), "E77.8: a ready track without its exam pool is red", out)
    write_json(index, {"v": 1, "ready": [], "open": []})
    code, out = build("--check")
    check(code == 0, "E77.8: a track in the making may have no exam pool yet", out)


def switch_cases() -> None:
    def beg_tracks() -> str:
        return re.search(r"const BEG_TRACKS = (.*?);", read("index.html")).group(1)

    install(ITEMS, POOL, opened=True)
    code, out = build()
    bundle = json.loads(re.fullmatch(r"window\.BEGINNER_BUNDLE = (.*);\n", read("beginner-bundle.js")).group(1))
    cpp = bundle["tracks"].get("cpp", {})
    check(code == 0 and beg_tracks() == '/*@BEG_TRACKS*/["cpp"]/*@END_BEG_TRACKS*/',
          "switch: `open` reaches BEG_TRACKS", f"{beg_tracks()}\n{out}")
    check([len(cpp.get(k, [])) for k in ("groups", "pages", "items", "exam")] == [6, 4, 10, 36],
          "E80: the bundle holds the track's groups, pages, items and exam")
    check(all(p["ansi"] and '<h3 class="cs-h">' in p["html"] for p in cpp.get("pages", []))
          and not re.search(r'"(run|proof|assumes)":', json.dumps(cpp)),
          "E80: pages are rendered to ANSI and HTML; `run`, `proof`, `assumes` stay in the sources")
    book = bundle["books"]["cpp"]
    ids = [s[0] for s in book["sections"]]
    core = [q for q in book["of"] if "_beg_" not in q]
    beg = {q: s for q, s in book["of"].items() if "_beg_" in q}
    check(len(ids) == 60 and len(core) == 50 and len(beg) == 10 and set(book["of"].values()) <= set(ids)
          and beg["cpp_beg_01"] == "beg.program" and book["of"]["cpp_intro_01"] == "beg.variables",
          "E84: 60 sections; each of the 50 questions and 10 items has one that exists", str(beg))
    hashed = re.search(r"/\*@ASSET_V\*/(\{.*?\})", read("index.html")).group(1)
    check(re.fullmatch(r"[0-9a-f]{12}", json.loads(hashed)["beginner"]) is not None,
          "E81: ASSET_V carries the hash of beginner-bundle.js", hashed)

    write_json(CONTENT / "beginner" / "index.json", {"v": 1, "ready": ["cpp"], "open": []})
    page_on = read("index.html")
    code, out = build()
    page_off = read("index.html")
    strip = lambda s: re.sub(r"'sha256-[^']+'", "", s)
    same = strip(page_on).replace('/*@BEG_TRACKS*/["cpp"]', "/*@BEG_TRACKS*/[]") == strip(page_off)
    check(code == 0 and beg_tracks() == "/*@BEG_TRACKS*/[]/*@END_BEG_TRACKS*/" and same,
          'E101: `"open": []` builds, empties BEG_TRACKS and changes nothing else in the page', out)

    t = read(TEMPLATE)
    for what, new in (("no BEG_TRACKS marker", t.replace("/*@BEG_TRACKS*/[]/*@END_BEG_TRACKS*/", "[]")),
                      ("no BOOKS_ON marker", t.replace("/*@BOOKS_ON*/[]/*@END_BOOKS_ON*/", "[]")),
                      ("no `beginner` in ASSET_V", t.replace('"beginner":"dev",', ""))):
        write(TEMPLATE, new)
        code, out = build("--check")
        check(new != t and code == 1 and "template:" in out, f"E81: a template with {what} is red", out)
    write(TEMPLATE, t)

    sw = read("sw.js")
    asset_keys = set(json.loads(hashed))
    check(asset_keys == set(re.findall(r"PARAMS\.get\('(\w+)'\)", sw)),
          "E81: sw.js reads every key of ASSET_V from its registration URL", str(asset_keys))
    lists = dict(re.findall(r"^const (PRECACHE\w*) = \[(.*?)^\];", sw, re.M | re.S))
    check("beginner-bundle.js" not in lists["PRECACHE"] and "book" not in "".join(lists.values())
          and "versioned('./beginner-bundle.js'" in lists["PRECACHE_OPTIONAL"],
          "E82: beginner-bundle.js is precached as a file the page can do without, books are not")
    r = subprocess.run(["node", "tests/lib/sw_selfcheck.mjs"], cwd=REPO, capture_output=True)
    print(r.stdout.decode("utf-8"), end="")
    check(r.returncode == 0, "E82: a bundle that fails or hangs does not stop the install", r.stderr.decode("utf-8", "replace"))


def book_cases() -> None:
    install(ITEMS, POOL)
    # Every chapter of the C++ book is written, so its last one goes away for the two rows about an unwritten book.
    last = CONTENT / "books" / "cpp" / "06-mas.md"
    text_of_last = read(last)
    (TREE / last).unlink()
    code, out = build("--check")
    check(code == 0 and "[B62] no text yet" in out and "Notices" in out, "E85: an unwritten book is a printed notice", out)
    book = json.loads(read(BOOK))
    keep = read(BOOK)

    def broken(rule: str, what: str, change) -> None:
        doc = copy.deepcopy(book)
        change(doc)
        write_json(BOOK, doc)
        rc, text = build("--check")
        check(rc == 1 and rule in tags(text), f"{rule}: {what} is red", text)
        write(BOOK, keep)

    first = book["chapters"][0]["sections"]
    n_var = [s["id"] for s in first].index("beg.variables")
    broken("B62", "the same book with `final: true`", lambda d: d.update(final=True))
    write(last, text_of_last)
    broken("B60", "59 sections", lambda d: d["chapters"][0]["sections"].pop(2))
    broken("B60", "a section id of another chapter", lambda d: d["chapters"][0]["sections"][2].update(id="intro.first-program"))
    broken("B60", "a repeated section id", lambda d: d["chapters"][0]["sections"][2].update(id="beg.program"))
    broken("B65", "a question with no section", lambda d: d["chapters"][0]["sections"][n_var].update({"for": []}))
    broken("B65", "a question in two sections", lambda d: d["chapters"][0]["sections"][0].update({"for": ["cpp_intro_01"]}))
    broken("B65", "a question sent to a later chapter", lambda d: (d["chapters"][0]["sections"][n_var].update({"for": []}),
                                                               d["chapters"][2]["sections"][0]["for"].append("cpp_intro_01")))


def size_cases() -> None:
    install(ITEMS, POOL)
    src = read("build.py")
    for name, old, new in (("beginner-bundle.js", "BEG_BUNDLE: (420, 110)", "BEG_BUNDLE: (10, 110)"),
                           ("beginner-bundle.js (gzip)", "BEG_BUNDLE: (420, 110)", "BEG_BUNDLE: (420, 1)"),
                           ("index.html", '"index.html": (160, 48)', '"index.html": (0, 40)'),
                           ("question index of the cpp book (E84)", "QUESTION_INDEX_BUDGET = (8, 3)", "QUESTION_INDEX_BUDGET = (1, 3)")):
        write("build.py", src.replace(old, new))
        code, out = build("--check")
        check(src.count(old) == 1 and code == 1 and tags(out) == {"E83"} and name.split(" (gzip")[0] in out,
              f"E83: {name} over its budget is red", out)
    write("build.py", src)


def e66_cases() -> None:
    spec = importlib.util.spec_from_file_location("ghost_build", REPO / "build.py")
    b = importlib.util.module_from_spec(spec)
    sys.modules["ghost_build"] = b
    spec.loader.exec_module(b)
    bad = [("python", "x = 1  # one"), ("python", "x = '''a'''"), ("python", r"p = r'\d'"), ("python", "x = 'Reno"),
           ("sql", "SELECT a FROM b -- all"), ("sql", "SELECT /* x */ a"), ("javascript", "const a = `x`"),
           ("javascript", "const r = /ab/"), ("javascript", "x = 1 // one"), ("rust", 'let a = r#"x"#;'),
           ("rust", "let a = 1; // one"), ("cpp", 'auto s = R"(x)";'), ("cuda", "int a = 1; /* x */"),
           ("hip", "int a = 1; // x"), ("cpp", "int a = 1\u00a0;"), ("cpp", "int caf\u00e9 = 1;"),
           ("rust", 'let a = r"x";'), ("sql", "SELECT 'Reno"), ("sql", "SELECT [work orders"),
           ("javascript", "case /a/:"), ("javascript", "x = a + /b/"), ("javascript", "return /a/"),
           ("cpp", '#define S "caf\u00e9"'), ("cuda", "#define N 4 // four"), ("cpp", "char c = 'a"),
           ("cpp", "int n = 1' ;"), ("cpp", "int n = a1'0;")]
    good = [("python", "x = '# no comment'"), ("python", "y = 7 // 2"), ("python", 'print(f"{n}")'),
            ("sql", "WHERE name = 'it''s -- ok';"), ("javascript", "const a = b / 2"), ("javascript", "c = 'http://x'"),
            ("rust", 'println!("// {}", x);'), ("cpp", 'std::cout << "caf\u00e9 // bar";'), ("cpp", "int n = 1'000;"),
            ("cpp", "#include <iostream>"), ("cuda", "wash<<<4, 128>>>(out, n);"), ("hip", "char c = '\\'';"),
            ("python", 'print(f"{n:{w}}")'), ("python", 'print(f"{{{n}}}")'), ("python", 'print("vitamin r")'),
            ("python", 'x = "' + "\x27" * 3 + '"'), ("sql", "SELECT [bay's -- no] FROM t"), ("rust", "let c: &'static str = \"a\";"),
            ("rust", "let c = '\\'';"), ("rust", "let c = 'a';"), ("cpp", "int n = 0xFF'FF;"), ("cpp", "int n = 0b1'0;"),
            ("hip", "int n = 1'000'000u;"), ("cpp", "char c = u8'a';"), ("javascript", "x = a++ / 2;"),
            ("javascript", "x = a-- / b / 2"), ("javascript", "x = (a) / 2 / b"), ("cpp", "#include <a/b.h>")]
    for want, rows in ((True, bad), (False, good)):
        wrong = [(t, s, b.beg_target_problem(t, s)) for t, s in rows if bool(b.beg_target_problem(t, s)) != want]
        check(not wrong, f"E66: {len(rows)} lines the token rule {'cannot' if want else 'can'} grade", str(wrong))
    # Two lexers judge a line: the lint before it ships, the engine when it is graded.
    r = subprocess.run(["node", "tests/guided_qa.mjs", "--lines"], cwd=REPO, capture_output=True)
    known = json.loads(r.stdout.decode("utf-8")) if r.returncode == 0 else []
    own = [*bad, *good]
    r = subprocess.run(["node", "tests/lib/guided_selfcheck.mjs", "--problems"], cwd=REPO, capture_output=True,
                       input=json.dumps(own).encode())
    known += [[*row, why] for row, why in zip(own, json.loads(r.stdout.decode("utf-8")) if r.returncode == 0 else [])]
    apart = [(t, s, b.beg_target_problem(t, s), why) for t, s, why in known
             if set(why) - {"empty", "line break"} and not b.beg_target_problem(t, s) or not why and b.beg_target_problem(t, s)]
    check(len(known) > 150 and not apart,
          f"E66: build.py and GuidedEngine.problems agree on {len(known)} lines", f"{len(known)} lines; {apart}")
    r = subprocess.run(["node", "tests/lib/guided_selfcheck.mjs", "--folded"], cwd=REPO, capture_output=True)
    folded = json.loads(r.stdout.decode("utf-8")) if r.returncode == 0 else []
    check(len(folded) > 30 and folded == [k for k in range(0x10000) if b.BEG_FOLDED_RE.match(chr(k))],
          "E77.4: build.py and GuidedEngine name the same characters that typing cannot give", str(len(folded)))
    rx = {None: [r"^\s*int\s+\w+\s*=", r"(?:std::)?cout", r"(a|b){2}", r"int|float", r"(?!tire_count\b)\w", r"[|?*]+x", r"\\Z", r"(?<!a)b+"],
          "|": [r"(a|a)*b", r"^(\w|_)*!$", r"(?:x?)+y", r"((a|b)c)*", r"(\s*x)+", r"(a|b){1,}"],
          "JavaScript": [r"int\Z", r"\Aint", r"x{,3}y", r"[]a]", r"[^]a]", r"\a", r"[\a]", r"(?P<n>a)", r"(?i)a"]}
    wrong = [(s, b.coach_regex_problem(s)) for want, rows in rx.items() for s in rows
             if (b.coach_regex_problem(s) is None) != (want is None) or want and want not in b.coach_regex_problem(s)]
    check(not wrong, "L-12: coach patterns that JavaScript reads otherwise or slowly are named", str(wrong))
    # Rules that only a GPU track has: the C++ fixture cannot show them.
    predict = {"id": "cuda_beg_08", "fmt": "predict", "concepts": ["kernel"], "assumes": [], "prompt": "How many run? Type only the number.",
               "hints": ["a", "b", "c"], "expect": "4", "miss": "Count them one at a time.", "code": ["int n = 4;"],
               "why": "Four of them run, one for each place in the row.", "proof": "Checked by hand against the guide.", "run": {}}
    writes = copy.deepcopy(ITEMS["items"][9])
    for track, base, good, change in (("cuda", predict, {}, {"proof": None}), ("hip", predict, {}, {"proof": None}),
                                      ("hip", writes, {"hip_specific": True}, {}),
                                      ("hip", writes, {"hip_specific": True}, {"hip_specific": "yes"}),
                                      ("cuda", writes, {}, {"hip_specific": True})):
        def errors_of(more: dict) -> list[str]:
            item, errors = copy.deepcopy(base), []
            for k, v in more.items():
                place = item["q"] if k == "hip_specific" else item
                place.update({k: v}) if v is not None else place.pop(k)
            b.lint_beg_item(b.BegLint("x", True, errors, []), item, item["id"], track=track, exam=False)
            return errors
        word = "proof" if base is predict else "hip_specific"
        check(not errors_of(good) and len(errors_of(change)) >= 1 and all(word in e for e in errors_of(change)),
              f"E77.1: {track} {base['fmt']} with `{word}` {change.get(word, 'missing')!r} is an error, and only that",
              f"{errors_of(good)} {errors_of(change)}")
    # L-44: an SQL or GPU question that wants a number says so; a word answer needs no such line (chunk 8).
    for track in ("sql", "cuda", "hip"):
        def told(prompt: str, expect: str = "4") -> list[str]:
            item, errors = {**copy.deepcopy(predict), "prompt": prompt, "expect": expect, "run": {}}, []
            b.lint_beg_item(b.BegLint("x", True, errors, []), item, item["id"], track=track, exam=False)
            return [e for e in errors if "Type only" in e]
        check(not told("How many run? Type only the number.") and told("How many run?") and told("How many run? Type the number.")
              and not told("What is it called?", "ROCm"), f"E77.1: a {track} number question without `Type only the number.` is an error")
    names = [("cpp", "std::vector<int> a = {1};\nfor (int i = 0; i < 3; ++i) {\n  int b2 = f(a);\n}", {"a", "b2"}),
             ("cuda", "__global__ void warm_up(int* row, int n) {\n  int spot = blockIdx.x;\n}", {"warm_up", "spot"}),
             ("cpp", 'std::cout << "int x = 1;";\nx = 3;\nreturn y;', set()), ("rust", "let mut fuel = 10;", {"fuel"}),
             ("python", "a = 1\nif a == 2:\n    b = 3", {"a", "b"}), ("javascript", "let q = 1; const r = q", {"q", "r"}),
             ("sql", "SELECT COUNT(*) AS n FROM t;", {"n"})]
    wrong = [(t, s, b.declared_names(t, s)) for t, s, w in names if b.declared_names(t, s) != w]
    check(not wrong, "E77.6: declared names are read in every language", str(wrong))
    errors: list[str] = []
    template = (REPO / TEMPLATE).read_text(encoding="utf-8")
    words = b.meta_command_words(template, errors=errors)
    check(not errors and {"hint", "exit", "schema", "tables", "sprint", "next", "show"} <= words,
          "E77.5: the command words are read from _tryMetaCommand", str(sorted(words)))
    bank = b.question_bank(template)
    counts = {t: len(b.core_declared_names(t, bank, REPO)) for t in b.TRACKS}
    check(all(n >= 5 for t, n in counts.items()) and "bay_count" in b.core_declared_names("cpp", bank, REPO),
          "E77.6: names of core keys are found in all seven tracks", str(counts))
    check("tire_brand" not in b.core_declared_names("javascript", bank, REPO),
          "E77.6: the beginner key in tests/js_solutions.json is not a core key")
    item, errors = json.loads((REPO / "src/content/beginner/javascript/items.json").read_text(encoding="utf-8"))["items"][9], []
    item["q"].pop("fallback_expected")
    b.lint_beg_item(b.BegLint("x", True, errors, []), item, item["id"], track="javascript", exam=False)
    check(any("fallback_expected" in e for e in errors), "E77.1: a JavaScript `write` item without the key that `show` prints is an error", str(errors))


STUB = """
  class GuidedEngine {
    static problems(line) { return line.includes('//') ? ['comment'] : []; }
    static grade(item, input, ctx) {
      const no = { ok: false, graded: true, code: 'no', detail: '' };
      const ok = (v) => Object.assign({}, no, { ok: v });
      if (item.fmt === 'type_along') return ok(input === item.steps[ctx.step].line);
      if (item.fmt === 'fill_gap') return ok(item.blanks.every((b, k) => b.accept.includes(input[k])));
      if (item.fmt === 'spot_mistake') return ok(Number(input) === item.answer);
      if (item.options) return ok(!!item.options[ctx.order[input.charCodeAt(0) - 65]].ok);
      return ok(input === item.expect);
    }
  }
  /* END_GUIDED_ENGINE */
"""


def grader_cases() -> None:
    def run(*dirs: str) -> tuple[int, str]:
        r = subprocess.run(["node", "tests/lib/guided_selfcheck.mjs", *dirs], cwd=TREE, capture_output=True)
        return r.returncode, (r.stdout + r.stderr).decode("utf-8", "replace")

    fx = "tests/fixtures/beginner/cpp"
    real = [d.parent.relative_to(REPO).as_posix() for d in sorted((REPO / CONTENT / "beginner").glob("*/items.json"))]
    code, out = run(fx, *real)
    print("".join(f"      {x}\n" for x in out.strip().split("\n")), end="")
    real_out = out
    check(code == 0 and "0 problems" in out, "E77.4: GuidedEngine accepts each item's own answers and refuses the listed wrong ones", out)
    t = read(TEMPLATE)
    start = re.search(r"^  class GuidedEngine \{$", t, re.M)
    end = t.index("/* END_GUIDED_ENGINE */") + len("/* END_GUIDED_ENGINE */")
    bare = t[:start.start()] + t[end:]
    mark = "  /* END_HIP_ENGINE */\n"
    check(bare.count(mark) == 1, "(the stand-in class has its place after the HIP engine)")
    write(TEMPLATE, bare)
    code, out = run(fx)
    check(code == 1 and "answers graded" not in out, "grader: a template without the class is red", out)
    write(TEMPLATE, bare.replace(mark, mark + STUB))
    code, out = run(fx)
    check(code == 0 and "0 problems" in out, "grader: a stand-in that follows E65 is green", out)
    write(TEMPLATE, bare.replace(mark, mark + STUB.replace("input === item.expect", "false")))
    code, out = run(fx)
    check(code == 1 and "cpp_beg_08" in out, "grader: one that refuses a typed answer is red", out)
    write(TEMPLATE, bare.replace(mark, mark + STUB.replace("Number(input) === item.answer", "true")))
    code, out = run(fx)
    check(code == 1 and "cpp_beg_05" in out, "grader: one that accepts any line number is red", out)
    write(TEMPLATE, t)
    install(ITEMS, POOL, opened=True)
    built, out = build()
    code, text = run("beginner-bundle.js")
    check(built == 0 and code == 0 and "0 problems" in text and text != real_out,
          "E80 and E65: GuidedEngine grades the items as beginner-bundle.js ships them", out + text)
    commented = copy.deepcopy(ITEMS)
    step = next(i for i in commented["items"] if i["fmt"] == "type_along")["steps"][0]
    step["line"] += "  // note"
    write_json(Path(fx) / "items.json", commented)
    code, out = run(fx)
    check(code == 1 and "E66" in out and "comment" in out, "grader: a target that breaks E66 is red", out)
    # Two rules that need the engine or a clock.
    for what, k, change in (("a slow `coach` pattern", 3, {"coach": [[r"\w*\w*\w*\w*!$", "Look at the end."]]}),
                            ("a slow `coach` pattern after a right start", 3, {"coach": [[r"^int door\w*\w*\w*\w*!$", "Look at the end."]]}),
                            ("a `fix` that only moves spaces", 4, {"fix": ITEMS["items"][4]["code"][0].replace(" = ", "  =")})):
        doc = copy.deepcopy(ITEMS)
        doc["items"][k].update(change)
        write_json(Path(fx) / "items.json", doc)
        code, out = run(fx)
        check(code == 1 and "1 problems" in out and doc["items"][k]["id"] in out, f"grader: {what} is red", out)
    write_json(Path(fx) / "items.json", ITEMS)


def leak_cases() -> None:
    fx = Path("tests/fixtures/beginner/cpp")

    def run() -> tuple[int, str]:
        r = subprocess.run(["node", "tests/answer_leak.mjs", "--track", "cpp", "--beginner", "tests/fixtures/beginner"],
                           cwd=TREE, capture_output=True)
        return r.returncode, (r.stdout + r.stderr).decode("utf-8", "replace")

    code, out = run()
    check(code == 0 and "PASS  cpp beginner tier: 0 leak(s)" in out, "leaks: the fixture shows no answer", out)
    page = read(fx / "page-4.md")
    write(fx / "page-4.md", page + "\n      int bay_count = 4;   <<dim>>// 4<</dim>>\n")
    code, out = run()
    check(code == 1 and "page-4.md" in out and "passes cpp_intro_01" in out, "leaks: a core key on a page is red", out)
    write(fx / "page-4.md", page)
    hint, line = copy.deepcopy(ITEMS), copy.deepcopy(EXAM)
    hint["items"][5]["hints"][2] = "Write `int tire_count = 8;` with your own name."
    write_json(fx / "items.json", hint)
    code, out = run()
    check(code == 1 and "passes cpp_beg_10" in out, "leaks: item 10's answer in the hint of another item is red", out)
    write_json(fx / "items.json", ITEMS)
    line["items"][10].update(code=["int [[1]] = [[2]];"], blanks=[{"accept": ["tire_count"], "label": "a"}, {"accept": ["8"], "label": "b"}])
    write_json(fx / "exam.json", line)
    code, out = run()
    check(code == 1 and "exam.json" in out and "passes cpp_beg_10" in out, "leaks: item 10's answer in filled gaps is red", out)
    write_json(fx / "exam.json", EXAM)


def shipped_cases() -> None:
    """The tiers as they are shipped, all together, before a fixture takes their place."""
    index = json.loads(read(CONTENT / "beginner" / "index.json"))
    ready, was = index["ready"], read("index.html")
    # E7, E101: the switch, and the way back. Without `open`, or without one bad track, the page differs in
    # that list alone (and the hash of its script) and the lessons stay as they are, so nothing a learner has is lost.
    tracks, files = index["open"], ("beginner-bundle.js", "content-bundle.js", "sw.js")
    check(sorted(tracks) == sorted(ready) and len(tracks) == 7, "E7: all seven tiers are ready and open", str(index))
    code, out = build()
    same = lambda page, now: re.sub(r"'sha256-[^']+'|/\*@BEG_TRACKS\*/.*?/\*@END_BEG_TRACKS\*/", "", page) == re.sub(
        r"'sha256-[^']+'|/\*@BEG_TRACKS\*/.*?/\*@END_BEG_TRACKS\*/", "", now)
    check(code == 0 and read("index.html") == was, "switch: the committed page is what the seven open tiers build", out)
    kept = [read(f) for f in files]
    for what, left in (('`"open": []`', []), ("one track less", [t for t in tracks if t != "rust"])):
        write_json(CONTENT / "beginner" / "index.json", {**index, "open": left})
        code, out = build()
        page = read("index.html")
        got = json.loads(re.search(r"/\*@BEG_TRACKS\*/(.*?)/\*@END_BEG_TRACKS\*/", page).group(1))
        check(code == 0 and got == left and same(was, page) and page != was and [read(f) for f in files] == kept,
              f"E101: rollback with {what}: the list is all that changes", out)
        code, out = build("--check")
        check(code == 0, f"E101: {what}, and --check is clean", out)
    write_json(CONTENT / "beginner" / "index.json", index)
    write("index.html", was)
    for t in ready:
        if (TREE / CONTENT / "books" / t).is_dir():
            continue                                   # a track with a book: B62 and book_guards.py
        rel = CONTENT / "glossary" / t / "beg.md"
        text = read(rel)
        pages = json.loads(read(CONTENT / "beginner" / t / "items.json"))["pages"]
        gone = next(c for p in pages for c in p["concepts"] if f"id: {c}\n" in text)
        entries = [e for e in re.split(r"(?m)^(?=id: )", text) if not e.startswith(f"id: {gone}\n")]
        others = lambda m: ", ".join(x for x in m.group(1).split(", ") if x != gone)
        write(rel, re.sub(r"(?m)^see: (.*)\n", lambda m: f"see: {others(m)}\n" if others(m) else "", "".join(entries)))
        code, out = build("--check")
        check(code == 1 and f"no entry or alias for the concept '{gone}'" in out and "B28" in tags(out), f"tiers: {t}, a glossary without an entry is red", out)
        (TREE / rel).unlink()
        code, out = build("--check")
        check(code == 1 and "B28" in tags(out), f"tiers: {t} without a glossary is red", out)
        write(rel, text)


def redteam_cases() -> None:
    """E93, on the tiers as they are shipped."""
    cases, base = Path("tests/redteam_guided.json"), Path("tests/redteam_baseline.json")
    was = {p: read(p) for p in (cases, base, TEMPLATE, CPP / "items.json", HIP / "items.json")}
    rows, floors = json.loads(was[cases]), json.loads(was[base])

    def run(*cmd: str) -> tuple[int, str]:
        r = subprocess.run([*(cmd or ("node", "tests/redteam.mjs", "--track", "guided"))], cwd=TREE, capture_output=True)
        return r.returncode, (r.stdout + r.stderr).decode("utf-8", "replace")

    def red(what: str, says: str, *, team=None, listed=None, counts=None, files=None, cmd=()) -> str:
        if team is not None:
            write_json(cases, team)
        write_json(base, {**floors, "guided": floors["guided"] if listed is None else listed,
                          "counts": {**floors["counts"], "guided": counts or floors["counts"]["guided"]}})
        for rel, text in (files or {}).items():
            check(text != was[rel], f"(redteam: {what}: the change is in place)")
            write(rel, text)
        code, out = run(*cmd)
        check(code == 1 and says in out, f"redteam: {what} is red", out)
        for p, text in was.items():
            write(p, text)
        return out

    code, out = run()
    check(code == 0 and "false accepts 0" in out and "WARN" not in out, "redteam: the set as shipped is green", out)
    engine, low = was[TEMPLATE], {"accept": 0, "reject": 0}
    loose = engine.replace("return lang === 'sql' && /^[A-Za-z_$]", "return /^[A-Za-z_$]")
    out = red("a grader that ignores capitals", "false accept cpp_beg_04.x4", files={TEMPLATE: loose})
    check("mutation accepted: cpp_beg_04 case" in out, "redteam: and the mutation property sees it", out)
    red("a wrong text in `accept`", "false accept cpp_beg_06.x1",
        files={CPP / "items.json": was[CPP / "items.json"].replace('"accept": ["int", "long"', '"accept": ["int", "Int", "long"')})
    red("a verdict that depends on the mode", "the verdict depends on the mode",
        files={TEMPLATE: engine.replace("if (ctx.exam) return { ok: r.ok,", "if (ctx.exam) return { ok: true,")})
    red("a false reject that is not listed", f"false reject {floors['guided'][0]} (not in", listed=floors["guided"][1:])
    strict = {TEMPLATE: engine.replace("if (this._sameLine(form, target, ctx.lang, around)) return", "if (form === target) return")}
    out = red("a grader that wants every space", "false reject cpp_beg_01.a1 (not in", files=strict)
    out = red("the same, with each of them listed", "only the spacing differs", files=strict,
              listed=floors["guided"] + re.findall(r"false reject (\S+) \(not in", out))
    check("more than 2% (E93)" in out and "(0 new)" in out and "mutation refused" in out, "redteam: so are more than 2%, and the respaced targets", out)
    red("a listed id without a case", "has no case in", listed=[*floors["guided"], "cpp_beg_01.a99"])
    red("an empty set", "must be a JSON list with cases", team=[])
    red("one case fewer", "below the floor of", team=rows[:-1])
    copy_of = {**rows[0], "id": "cpp_beg_01.a99", "input": rows[0]["input"].replace(" ", "  ")}
    red("a copy with more spaces in place of a case", "below the floor of", team=[*rows[:-1], copy_of])
    red("the same case twice", "same item and input", team=[*rows, {**rows[0], "id": "cpp_beg_01.a99"}])
    red("a floor that was lowered to fit", "below 800 (E93)", team=rows[:700], counts=low)
    thin = [c for c in rows if not re.match(r"cuda_\w+_\d\d\.", c["id"])] + [c for c in rows if c["id"].startswith("cuda_beg_03.")]
    red("a track with too few cases for a format", "0 cases for fill_gap in cuda, below 15", team=thin, counts=low)
    # the seam of chunk 8: HIP's items and the red team's cases
    red("HIP without its type_along cases", "0 cases for type_along in hip, below 15",
        team=[c for c in rows if not c["id"].startswith("hip_beg_02.")], counts=low)
    red("a wrong place in HIP's `accept`", "false accept hip_beg_04.x2",
        files={HIP / "items.json": was[HIP / "items.json"].replace('"accept": ["0"],', '"accept": ["0", "1"],')})
    red("an item without cases", "at least 1 accept and 2 reject cases: rs_bx_21", team=[c for c in rows if not c["id"].startswith("rs_bx_21.")], counts=low)
    red("a reject that is never graded (an empty gap)", "cpp_beg_06.x99: never graded",
        team=[*rows, {"id": "cpp_beg_06.x99", "input": ["int", ""], "expect": "reject", "reason": "an empty gap"}])
    red("a reject that is never graded (a line that is not there)", "cpp_beg_05.x99: never graded",
        team=[*rows, {"id": "cpp_beg_05.x99", "input": "2 3", "expect": "reject", "reason": "two lines"}])
    red("a case relabelled", "malformed case", team=[{**c, "expect": "accept"} if c["id"] == "cpp_beg_01.x1" else c for c in rows])
    red("a case for an item that is gone", "is in no tier of `ready`", team=[*rows, {**rows[0], "id": "cpp_beg_11.a1"}])
    gate = (sys.executable, "tests/beginner_gate.py", "--track", "python")
    turn = lambda a, b, **more: [{**c, "id": b, **more} if c["id"] == a else c for c in rows]
    red("an accept that does not run (beginner_gate)", "called right, but it stops", cmd=gate, team=turn("py_beg_01.x1", "py_beg_01.a99", expect="accept"))
    red("an accept that is not the output (beginner_gate)", "the answer is wrong", cmd=gate, team=turn("py_beg_08.x1", "py_beg_08.a99", expect="accept"))
    red("a reject that prints the same, unmarked (beginner_gate --rejects)", "needs `\"works\": true`", cmd=(*gate, "--rejects"),
        team=[{k: v for k, v in c.items() if k != "works"} if c["id"] == "py_beg_04.x6" else c for c in rows])
    red("a track without cases (beginner_gate)", "python: no case in", cmd=gate, team=[c for c in rows if not c["id"].startswith("py_")])


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--keep", action="store_true", help="keep .tmp/beginner_guards/")
    args = ap.parse_args()
    make_tree()
    try:
        code, out = build("--check")
        index = json.loads(read(CONTENT / "beginner" / "index.json"))
        shipped = json.loads(re.search(r"/\*@BEG_TRACKS\*/(.*?)/\*@END_BEG_TRACKS\*/", read("index.html")).group(1))
        check(code == 0 and shipped == index["open"], f"shipped: lints clean, BEG_TRACKS is {index['open']}", out)
        # E77.7, R19: a failed exam points to the book of every track that has a finished one.
        final, course = final_tracks(), CONTENT / "books" / "data" / "book.json"
        was = read(course) if (TREE / course).is_file() else None
        write(course, '{"final": true}')
        check(final_tracks() == final and len(final) == 7, "E77.7: a finished course does not count: it has no groups of questions", str(final_tracks()))
        write(course, was) if was else shutil.rmtree((TREE / course).parent)
        kept = {t: read(CONTENT / "beginner" / t / "items.json") for t in final}
        for t in final:
            items = json.loads(kept[t])
            items["groups"][1]["read"] = [r for r in items["groups"][1]["read"] if r["kind"] != "book"]
            write_json(CONTENT / "beginner" / t / "items.json", items)
        code, out = build("--check")
        red = {t for t in final if re.search(rf"beginner/{t}: group \S+: \[E77\.7\] `read` names no section", out)}
        check(code == 1 and final and red == set(final) and tags(out) == {"E77.7"}, "E77.7: a group without a section of the finished book is red in every track", out)
        for t in final:
            write(CONTENT / "beginner" / t / "items.json", kept[t])
        # E79, B62: `final` alone opens a book. The page differs in that list and in hashes, nothing else.
        bare = lambda s: re.sub(r"'sha256-[^']+'|/\*@ASSET_V\*/.*?/\*@END_ASSET_V\*/|/\*@BOOKS_ON\*/.*?/\*@END_BOOKS_ON\*/", "", s)
        books_on = lambda s: json.loads(re.search(r"/\*@BOOKS_ON\*/(.*?)/\*@END_BOOKS_ON\*/", s).group(1))
        page, out_now = read("index.html"), close_books()
        code, out = build()
        check(code == 0 and sorted(books_on(page)) == out_now and books_on(read("index.html")) == [] and bare(page) == bare(read("index.html")),
              f"B62, E79: BOOKS_ON is {out_now}; without `final` it is empty and the page is the same but for hashes", out)
        shipped_cases()
        redteam_cases()
        fixture_cases()
        file_cases()
        switch_cases()
        book_cases()
        size_cases()
        e66_cases()
        leak_cases()
        grader_cases()
    finally:
        if not args.keep:
            shutil.rmtree(TREE, ignore_errors=True)
    print(f"\nbeginner_guards: {failures} failure(s)" if failures else "\nbeginner_guards: all green")
    return 1 if failures else 0


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
