#!/usr/bin/env python3
"""The SQL Absolute Beginner tier, checked in the page's own SQLite and tables. tests/beginner_gate.py
runs the code of the items (docs/v5/ENGINEERING.md E94); this file has what is about SQL alone, and the
requirements of docs/v5/LEARNING.md that need to run a learner's answer:

  E94     the made-up table `tools` is the same on page 1 and in items 1, 3 and 7; each query on a page and
          in the glossary finds something, with the answer that the page draws below it; numbers and names
          that a text states about the tables (FACTS) are true
  L-7     no glossary example passes a core question or item 10 (answer_leak does pages, items and hints)
  L-23    item 10's key with other names is sql_intro_03's key, and with the star of item 5 sql_intro_01's
  L-18    tests/coach_rows/sql.json: each wrong answer to items 2, 5 and 10 fails and gets its text, and
          each coach text is somebody's text
  L-19    the accepted spellings of item 10 pass
  L-48    `not` in that file: input that must not get a text, because the text would be untrue for it;
          a text that says a part is right has at least 5 of them

Then each rule is shown to be red on a broken copy. Usage: python3 tests/beginner_sql.py
Needs node (tests/lib/beg_bank.mjs reads the core bank and the coach texts). Exit 0 clean, 1 problems.
"""
from __future__ import annotations

import argparse
import copy
import functools
import json
import re
import sys
from pathlib import Path

import page_sqlite as sqlite3
from beginner_gate import Sql
from beginner_python import PRAISE, TAG, bank, glossary_examples, glossary_stops

REPO = Path(__file__).resolve().parent.parent
TIER = REPO / "src" / "content" / "beginner" / "sql"
SQL = Sql(argparse.Namespace(jobs=1))
WORDS = "zero one two three four five six seven eight nine ten".split()
COUNT, NAMES = "count", "names"
# (page or item, what its text says, a query, what has to come out): COUNT the number of rows, NAMES the columns.
FACTS = [
    ("page-1.md", "This table has {} rows", "SELECT * FROM tools", COUNT),
    ("page-3.md", "'lamp' finds nothing", "SELECT * FROM tools WHERE name = 'lamp'", ""),
    ("page-3.md", "answer is Wrench", "SELECT name FROM tools WHERE price = 8", "Wrench"),
    ("sql_beg_01", "This table has {} of them", "SELECT * FROM tools", COUNT),
    ("sql_beg_02", "the names of all {} mechanics", "SELECT * FROM mechanics", COUNT),
    ("sql_beg_05", "{} columns: id, name and specialty", "SELECT * FROM mechanics", NAMES),
    ("sql_beg_07", "the jack and the lamp stay", "SELECT name FROM tools WHERE price = 20", "Jack\nLamp"),
    ("sql_beg_07", "The wrench costs 8", "SELECT price FROM tools WHERE name = 'Wrench'", "8"),
    ("sql_beg_08", "one row: Grace Park", "SELECT name FROM mechanics WHERE specialty = 'Brakes'", "Grace Park"),
    ("sql_beg_08", "With a small b in brakes it would be empty", "SELECT * FROM mechanics WHERE specialty = 'brakes'", ""),
    ("glossary", "The garage has {} tables", "SELECT * FROM sqlite_master WHERE type = 'table' AND name <> 'tools'", COUNT),
]


def answers(code: str, drawn: tuple = ()) -> list | None:
    """[(columns, rows)] for each query in `code`, or None when one does not run."""
    return asked(code, tuple(drawn), SQL.site)


@functools.cache        # the key of a question is asked again for every answer that is tried
def asked(code: str, drawn: tuple, site: str) -> list | None:
    tables, rest = SQL.drawings([*drawn, *code.split("\n")])
    db = sqlite3.connect(":memory:")
    try:
        db.executescript(site)
        for name, (columns, rows) in tables.items():
            db.execute(f"CREATE TABLE {name} ({', '.join(columns)})")
            db.executemany(f"INSERT INTO {name} VALUES ({', '.join('?' * len(columns))})", rows)
        out = []
        for part in SQL.statements(rest):
            got = db.execute("\n".join(t for _, t in part))
            if got.description:
                out.append(([c[0] for c in got.description], got.fetchall()))
        return out
    except sqlite3.Error:
        return None
    finally:
        db.close()


def passes(code: str, q: dict) -> bool:
    """As SqlEngine grades it: the same number of answers, columns and rows, in any order unless asked."""
    got, want = answers(code), answers(q["expected_query"])
    rows = lambda r: list(map(repr, r)) if q.get("order_sensitive") else sorted(map(repr, r))
    return bool(want) and got is not None and len(got) == len(want) and all(
        len(a[0]) == len(b[0]) and rows(a[1]) == rows(b[1]) for a, b in zip(got, want))


def item_passes(code: str, q: dict) -> bool:
    """As item 10 is graded: BeginnerFlow also wants each column under the name in the key, because
    `SELECT model make` is one column with a new heading for SQLite."""
    names = re.findall(r"\w+", re.split(r"\bfrom\b", q["expected_query"].lower())[0])[1:]
    return passes(code, q) and all(
        re.sub(r"^\w+\s*\.|\W", "", c.lower()) in names for columns, _ in answers(code) for c in columns)


def shown(answer) -> str:
    return "\n".join(" | ".join("NULL" if v is None else str(v) for v in r) for r in answer[1])


def blocks(page: str) -> list[list[str]]:
    """The indented blocks of a page, without colours."""
    out, last = [], False
    for line in page.split("\n"):
        code = line.startswith("      ")
        if code and not last:
            out.append([])
        if code:
            out[-1].append(line[6:].rstrip())
        last = code
    return out


def page_problems(name: str, page: str, tools: list[str]) -> list[str]:
    out, found = [], blocks(page)
    query = lambda b: b[0].upper().startswith("SELECT ") and b[-1].endswith(";")
    for k, block in enumerate(found):
        if not query(block):
            continue
        code = "\n".join(block)
        got = answers(code, tools)
        if not got or not got[0][1]:
            out.append(f"[E94] {name}: {code!r} does not run, or finds nothing")
            continue
        for below in found[k + 1:]:
            if query(below):
                break
            if len(below) > 2 and re.fullmatch(r"-+", below[1]):           # the answer, one column
                if [below[0], *below[2:]] != [got[0][0][0], *(str(r[0]) for r in got[0][1])]:
                    out.append(f"[E94] {name}: below {code!r} stands {below}, the answer is {got[0]}")
            elif below[0].endswith("stays?"):                               # each row with its yes or no
                rows = [[c.strip() for c in x.split("|")] for x in below[2:]]
                stay = [r[0] for r in rows if r[-1] == "yes"]
                if stay != [str(r[0]) for r in got[0][1]] or [r[:-1] for r in rows] != [
                        [c.strip() for c in x.split("|")][:len(rows[0]) - 1] for x in tools[3:]]:
                    out.append(f"[E94] {name}: the yes and no of {rows} are not the answer to {code!r}")
    return out


def check(repo: Path, data: dict) -> tuple[list[str], str]:
    items = {i["id"]: i for i in data["items"]["items"]}
    out, ten = [], items["sql_beg_10"]
    # The drawn table: page 1 and items 1, 3 and 7.
    drawn = next((b for b in blocks(data["pages"]["page-1.md"]) if len(b) > 1 and SQL.RULER.fullmatch(b[1])), [])
    tools = ["tools", *drawn]
    for i in ("sql_beg_01", "sql_beg_03", "sql_beg_07"):
        code = items[i]["code"]
        if code[0] != "tools (a table we made up)" or code[1:len(drawn) + 1] != drawn or not drawn:
            out.append(f"[E94] {i}: its table is not the one of page 1")
    for name, page in data["pages"].items():
        out += page_problems(name, page, tools)
    # A text in one line, spaces folded: a page breaks its lines anywhere.
    texts = {**data["pages"], "glossary": data["glossary"], **{i: json.dumps(x, ensure_ascii=False) for i, x in items.items()}}
    for at, says, query, want in FACTS:
        got = answers(query, tools)[0]
        number = len(got[1]) if want is COUNT else len(got[0])
        if says.format(WORDS[number]) not in " ".join(texts[at].split()):
            out.append(f"[E94] {at}: does not say {says.format(WORDS[number])!r}, which is what the tables say")
        if want is NAMES and " and ".join(", ".join(got[0]).rsplit(", ", 1)) not in says or want not in (COUNT, NAMES, shown(got)):
            out.append(f"[E94] {at}: {says!r} is not true: {got}")
    examples, stops = glossary_examples(data["glossary"]), glossary_stops(data["glossary"])
    template = (repo / "src/index.template.html").read_text(encoding="utf-8")
    for k, code in examples.items():
        lines = code.strip().split("\n")
        if k in stops:                                                      # book_gate.py compares the message
            out += [f"[E94] glossary {k}: has an `error:` line, but it runs"] if answers(code) is not None else []
        elif any(SQL.RULER.fullmatch(x) for x in lines):
            SQL.drawings(lines)                                             # stops the test when it cannot be read
        elif len(lines) == 1 and f"'{lines[0]}'" in re.search(r"\bmetaWords\s*=\s*\[(.*?)\]", template, re.S).group(1):
            continue                                                        # a word for the terminal
        elif k == "empty-answer":                                           # the card about it has to show one
            if not (got := answers(code)) or len(got) != 1 or got[0][1]:
                out.append(f"[E94] glossary {k}: {code!r} does not run, or finds rows")
        elif not (got := answers(code)) or len(got) != 1 or not got[0][1]:
            out.append(f"[E94] glossary {k}: {code!r} does not run, or finds nothing")

    # The rows of wrong answers: [item id, what is typed, the start of the text it gets].
    rows = data["rows"]
    typed = [(i, x) for i, x, _ in rows["refused"]] + [(i, x) for i, x, _ in rows["not"]]
    js = bank(repo, [{"item": items[i], "input": x} for i, x in typed], "sql")
    said = dict(zip(typed, js["texts"]))
    for i, x, want in rows["refused"]:
        if not said[i, x].startswith(want) or not want:
            out.append(f"[L-18] {i}: {x!r} should get {want!r}, gets {said[i, x]!r}")
        if i == ten["id"] and item_passes(x, ten["q"]):
            out.append(f"[L-18] {i}: {x!r} is listed as wrong, but it passes")
    for x in rows["accepted"]:
        if not item_passes(x, ten["q"]):
            out.append(f"[L-19] {ten['id']}: {x!r} is refused")
    for i, x, text in rows["not"]:
        if not any(t.startswith(text) for _, t in items[i]["coach"]):
            out.append(f"[L-48] {i}: no coach text starts with {text!r}")
        if said[i, x].startswith(text):
            out.append(f"[L-48] {i}: {x!r} gets {said[i, x]!r}, which is not true for it")
    for i in ("sql_beg_02", "sql_beg_05", "sql_beg_10"):
        got = {said[a, x] for a, x, _ in rows["refused"] if a == i}
        for _, text in items[i]["coach"]:
            if text not in got:
                out.append(f"[L-18] {i}: no row gets the coach text {text!r}")
            if PRAISE.search(text) and sum(a == i and text.startswith(t) for a, _, t in rows["not"]) < 5:
                out.append(f"[L-48] {i}: fewer than 5 near misses for {text!r}")

    # L-7, and proof that the comparison works: each core key passes its own question.
    questions = [*js["questions"], ten["q"]]
    dead = [q["id"] for q in questions if not passes(q["expected_query"], q)]
    if dead or len(questions) != 51:
        out.append(f"[L-7] {len(questions)} questions, and these refuse their own key here: {dead}")
    out += [f"[L-7] glossary {k}: {code!r} passes {q['id']}" for k, code in examples.items() for q in questions if passes(code, q)]

    # L-23: one step to the first core questions. Their keys end without the semicolon.
    core, key = {q["id"]: q["expected_query"] for q in questions}, ten["q"]["expected_query"].rstrip(";")
    for qid, names in (("sql_intro_03", {"model": "name", "vehicles": "customers"}), ("sql_intro_01", {"model": "*", "vehicles": "customers"})):
        if re.sub(r"\w+", lambda m: names.get(m.group(0), m.group(0)), key) != core[qid]:
            out.append(f"[L-23] {key!r} with other names is not the key of {qid}: {core[qid]!r}")
    if "star" not in items["sql_beg_05"]["concepts"]:
        out.append("[L-23] item 5 does not teach the star, which sql_intro_01 needs")
    return out, (f"{len(data['pages'])} pages, {len(FACTS)} facts, {len(examples)} glossary examples against {len(questions)} questions; "
                 f"{len(rows['refused'])} wrong answers with their texts, {len(rows['accepted'])} accepted, {len(rows['not'])} near misses")


def selftest(repo: Path, data: dict) -> tuple[list[str], int]:
    """Breaks one thing at a time. Each case names the rule that must be red."""
    def item(d: dict, k: int) -> dict:
        return d["items"]["items"][k - 1]

    def page(name: str, a: str, b: str):
        def change(d: dict) -> None:
            assert a in d["pages"][name], a
            d["pages"][name] = d["pages"][name].replace(a, b, 1)
        return change

    def glossary(a: str, b: str):
        def change(d: dict) -> None:
            assert a in d["glossary"], a
            d["glossary"] = d["glossary"].replace(a, b, 1)
        return change

    cases = [
        ("E94", "another price in the table of item 7", lambda d: item(d, 7)["code"].__setitem__(4, "Wrench | 9     | B")),
        ("E94", "an answer on a page that is not the answer", page("page-2.md", "      Lamp\n", "      Hammer\n")),
        ("E94", "a wrong yes on a page", page("page-3.md", "20    | no", "20    | yes")),
        ("E94", "a query on a page that finds nothing", page("page-3.md", "'Lamp';", "'lamp';")),
        ("E94", "a wrong number in a text", lambda d: item(d, 2).update(why=item(d, 2)["why"].replace("six", "seven"))),
        ("E94", "a glossary example that stops", glossary("SELECT total_cost FROM", "SELECT cost FROM")),
        ("E94", "an example with `error:` that runs", lambda d: d.update(glossary=re.sub(r"(?m)(^example:\n  SELECT .*\n(?:  .*\n)*)", r"\1error: no such column\n", d["glossary"], count=1))),
        ("L-7", "a core answer in the glossary", glossary("SELECT * FROM vehicles;", "SELECT * FROM customers;")),
        ("L-7", "item 10's answer in the glossary", glossary("SELECT make FROM vehicles;", "SELECT model FROM vehicles;")),
        ("L-23", "an item 10 of another shape", lambda d: item(d, 10)["q"].update(expected_query="SELECT model, year FROM vehicles;")),
        ("L-18", "a missing coach text", lambda d: item(d, 10)["coach"].pop(3)),
        ("L-18", "a right answer listed as wrong", lambda d: d["rows"]["refused"].append(["sql_beg_10", "select model from vehicles", "Not yet."])),
        ("L-18", "a coach text that nothing gets", lambda d: item(d, 5)["coach"].append(["^zzz$", "This text belongs to nobody."])),
        ("L-19", "two names for one column listed as accepted", lambda d: d["rows"]["accepted"].append("SELECT model make FROM vehicles;")),
        ("L-19", "a wrong answer listed as accepted", lambda d: d["rows"]["accepted"].append("SELECT make FROM vehicles;")),
        ("L-48", "a text for what it does not fit", lambda d: item(d, 10)["coach"].insert(0, ["\\S", item(d, 10)["coach"][-3][1]])),
        ("L-48", "praise without near misses", lambda d: item(d, 2)["coach"][0].__setitem__(1, "The order is right. Take the quote marks away.")),
    ]
    out = []
    for rule, what, change in cases:
        broken = copy.deepcopy(data)
        change(broken)
        got = check(repo, broken)[0]
        if not any(p.startswith(f"[{rule}]") for p in got):
            out.append(f"[selftest] {what} must be red with [{rule}]; got {got[:3]}")
    return out, len(cases)


def load() -> dict:
    text = lambda p: p.read_text(encoding="utf-8")
    return {"items": json.loads(text(TIER / "items.json")), "pages": {p.name: TAG.sub("", text(p)) for p in sorted(TIER.glob("page-*.md"))},
            "glossary": text(REPO / "src" / "content" / "glossary" / "sql" / "beg.md"),
            "rows": json.loads(text(REPO / "tests" / "coach_rows" / "sql.json"))}


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    data = load()
    problems, summary = check(REPO, data)
    if not problems:
        problems, n = selftest(REPO, data)
        summary += f"; {n} broken copies, {n - len(problems)} red"
    for p in problems[:60]:
        print("FAIL " + p)
    print(summary)
    print("beginner_sql:", "RED" if problems else "clean")
    return bool(problems)


if __name__ == "__main__":
    raise SystemExit(main())
