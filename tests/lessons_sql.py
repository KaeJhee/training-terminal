#!/usr/bin/env python3
"""The five SQL lessons and the 50 core questions after the audit (docs/v5/LEARNING.md 5), in sqlite3 with
the page's own tables. tests/concept_check.py says where an idea is explained; this checks what stands there:

  OUT   each query of a lesson runs, and the table drawn below it is what SQLite gives. Three dots at the
        end stand for the rows left out. A drawing with no query above it has its proof in DRAWN
  SAYS  what a lesson says in words about the garage or about SQLite, FACTS
  L-33  ids, order, tiers, keys, setup, `required` and `qa` of the 50 questions are those of the pin
        tests/lessons_sql.sha256 (one line per tier)
  L-34  a prompt names each table of its key, and each text and number that the key looks for
  HEAD  a header that a hint names ("See SORTING.") stands in the lesson of that tier
  L-35  docs/v5/AUDIT.md has one row for each question, in order; L-36: no S0, no S1 in the first two
        tiers, and an open S1 has its reason

Then each rule is shown to be red on a broken copy. Usage: python3 tests/lessons_sql.py [--pin]
--pin writes the pin anew: only for a change of the questions that is meant (it moves share codes).
"""
from __future__ import annotations

import copy
import hashlib
import json
import re
import sqlite3
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
TEMPLATE = REPO / "src" / "index.template.html"
PIN = REPO / "tests" / "lessons_sql.sha256"
TIERS = ("introductory", "amateur", "intermediate", "experienced", "master")
TAG = re.compile(r"<<(?:/?[a-z]+|qid:[a-z0-9_]+)>>")
RULER = re.compile(r"-+(?:-\+-+)*")
START = re.compile(r"(SELECT|WITH|CREATE|DELETE|UPDATE)\b(?!\s{2})")
FREE = ("prompt", "hint", "hints")         # what an audit may change (L-33); the rest is pinned

# Drawings that stand under no query: header -> a query that gives them.
DRAWN = {
    "cost | RANK | DENSE_RANK | ROW_NUMBER":
        "WITH jobs(cost) AS (VALUES (40), (30), (30), (20)) SELECT cost, RANK() OVER w, DENSE_RANK() OVER w, ROW_NUMBER() OVER w "
        "FROM jobs WINDOW w AS (ORDER BY cost DESC)",
    "round | n so far | is n < 8? | new row":
        "WITH RECURSIVE r(k, n) AS (SELECT 1, 2 UNION ALL SELECT k + 1, n + 2 FROM r WHERE n < 8) SELECT 'start', '', '', 2 "
        "UNION ALL SELECT k, n, iif(n < 8, 'yes', 'no'), iif(n < 8, n + 2, 'none, stop') FROM r",
}
# Two tables side by side: the line above their headers, and the row that must stand in the drawing.
PAIR = ("customers              vehicles", "SELECT customers.id, name, vehicles.id, customer_id, model FROM customers JOIN vehicles "
        "ON customer_id = customers.id WHERE vehicles.id = 3")
N = "SELECT COUNT(*) FROM "
FACTS = [      # (tier, what the lesson says, a query, its first value; ERROR: SQLite refuses the query)
    ("introductory", "shows the word model on every row", "SELECT COUNT(DISTINCT x) || MIN(x) || COUNT(*) FROM (SELECT 'model' AS x FROM vehicles)", "1model11"),
    ("introductory", "so 'nsx' finds nothing", N + "vehicles WHERE model = 'nsx'", 0),
    ("introductory", "the car from 2020 comes first", "SELECT year FROM vehicles ORDER BY year DESC", 2020),
    ("introductory", "The garage knows eleven cars", N + "vehicles", 11),
    ("introductory", "Fifteen jobs stand in work_orders", N + "work_orders", 15),
    ("introductory", "has four tables", N + "sqlite_master WHERE type = 'table'", 4),
    ("amateur", "one car passes both", N + "vehicles WHERE make = 'Toyota' AND year = 1998", 1),
    ("amateur", "two cars pass one", N + "vehicles WHERE make = 'Mazda' OR make = 'Honda'", 2),
    ("amateur", "you would only get the Mazda", "SELECT group_concat(make) FROM vehicles WHERE make = 'Mazda' OR 'Honda'", "Mazda"),
    ("amateur", "Job 10 costs exactly 1500", "SELECT total_cost FROM work_orders WHERE id = 10", 1500),
    ("amateur", "a test with = NULL is never true", N + "customers WHERE phone = NULL OR phone <> NULL", 0),
    ("amateur", "Riley Evans gave no phone number", N + "customers WHERE name = 'Riley Evans' AND phone IS NULL", 1),
    ("amateur", "LIKE does not care about capitals, so 's%' and 'S%' find the same rows",
     "SELECT (" + N + "vehicles WHERE model LIKE 's%') = (" + N + "vehicles WHERE model LIKE 'S%')", 1),
    ("amateur", "Job 2 costs 850", "SELECT total_cost FROM work_orders WHERE id = 2", 850),
    ("amateur", "The answers are 2 and 1. There are eight makes",
     "SELECT SUM(make = 'Toyota') || SUM(make = 'Honda') || COUNT(DISTINCT make) FROM vehicles", "218"),
    ("intermediate", "COUNT(*) in a WHERE is an error", "SELECT make FROM vehicles WHERE COUNT(*) > 1 GROUP BY make", "ERROR"),
    ("intermediate", "The query runs, and the numbers are wrong",
     "SELECT COUNT(*) FROM (SELECT mechanic_id FROM work_orders GROUP BY mechanic_id HAVING status = 'Open' OR status <> 'Open')", 6),
    ("intermediate", "Riley Evans has no car", N + "vehicles WHERE customer_id = 9", 0),
    ("experienced", "The alias cars is not known yet inside the brackets",
     "SELECT customer_id, COUNT(*) AS cars, RANK() OVER (ORDER BY cars DESC) FROM vehicles GROUP BY customer_id", "ERROR"),
    ("experienced", "because MAX(COUNT(*)) is an error", "SELECT MAX(COUNT(*)) FROM vehicles GROUP BY make", "ERROR"),
    ("experienced", "total_cost > AVG(total_cost) is an error", N + "work_orders WHERE total_cost > AVG(total_cost)", "ERROR"),
    ("experienced", "The inner query gives 2020", "SELECT MAX(year) FROM vehicles", 2020),
    ("experienced", "The Ferrari is from 2014", "SELECT year FROM vehicles WHERE make = 'Ferrari'", 2014),
    ("experienced", "Two mechanics out of these three know engines", N + "mechanics WHERE id < 4 AND specialty = 'Engines'", 2),
    ("master", "all three Nissans would show the same number",
     "SELECT COUNT(DISTINCT n) || COUNT(*) FROM (SELECT make, COUNT(*) OVER (ORDER BY make) AS n FROM vehicles) WHERE make = 'Nissan'", "13"),
    ("master", "OVER () is 2020 on every row", "SELECT MIN(x) || MAX(x) FROM (SELECT MAX(year) OVER () AS x FROM vehicles)", "20202020"),
    ("master", "When it finds no job, that value is 0", "SELECT (SELECT COUNT(*) FROM work_orders WHERE vehicle_id = 99)", 0),
]


def site(template: str) -> str:
    return "".join(re.search(rf"\bconst {n} = `(.*?)`", template, re.S).group(1) for n in ("SCHEMA_SQL", "SEED_SQL"))


def bank(template: Path) -> dict:
    js = ("const t=require('fs').readFileSync(process.argv[1],'utf8'),s=t.indexOf('const QUESTIONS'),a=new Proxy({},{get:()=>null});"
          "process.stdout.write(JSON.stringify(new Function('RUST_ALTERNATIVES_LIBRARY',t.slice(s,t.indexOf('/* QUESTIONS_END */',s))+'};return QUESTIONS;')(a).sql))")
    return json.loads(subprocess.run(["node", "-e", js, str(template)], capture_output=True, encoding="utf-8", check=True).stdout)


def run(tables: str, code: str):
    """(columns, rows) of the last statement that answers; a text when SQLite refuses the code."""
    db, last = sqlite3.connect(":memory:"), None
    try:
        db.executescript(tables)
        part = ""
        for line in code.split("\n"):
            part += line + "\n"
            if sqlite3.complete_statement(part):
                got = db.execute(part)
                if got.description:
                    last = [c[0] for c in got.description], got.fetchall()
                part = ""
        if part.strip():
            got = db.execute(part)
            last = [c[0] for c in got.description], got.fetchall()
        return last
    except sqlite3.Error as e:
        return str(e)
    finally:
        db.close()


def shown(v) -> str:
    return "NULL" if v is None else str(int(v)) if isinstance(v, float) and v == int(v) else str(v)


def blocks(text: str) -> list[tuple[int, list[str]]]:
    """The code of a lesson: (line number, lines without their indent). A blank line ends a block."""
    out, last = [], False
    for n, line in enumerate(text.split("\n"), 1):
        code = line.startswith("    ")
        if code and not last:
            out.append((n, []))
        if code:
            out[-1][1].append(line[6:].rstrip())
        last = code
    return out


def drawing(block: list[str]) -> tuple[list[str], list[list[str]], bool]:
    more = block[-1] == "..."
    cut = [m.start() for m in re.finditer(r"\+", block[1])]
    cells = lambda x: [x.ljust(200)[a:b].strip(" ") for a, b in zip([0, *(c + 1 for c in cut)], [*cut, 200])]
    return cells(block[0]), [cells(x) for x in block[2:-1 if more else None]], more


def lesson_problems(tier: str, text: str, tables: str) -> list[str]:
    out, answer = [], None
    for n, block in blocks(text):
        code, at = "\n".join(block), f"tier-{tier}.md:{n}"
        if block[0] == PAIR[0]:
            want = [shown(v) for v in run(tables, PAIR[1])[1][0]]
            if re.split(r"\s*\|\s*|\s{3,}", block[3]) != want:
                out.append(f"[OUT] {at}: draws {block[3]!r}, the garage has {want}")
        elif len(block) > 2 and RULER.fullmatch(block[1].rstrip()) or block[0] in DRAWN:
            if answer is None and block[0] not in DRAWN:
                out.append(f"[OUT] {at}: a table without a query above it, and not in DRAWN")
                continue
            proof = run(tables, DRAWN[block[0]]) if block[0] in DRAWN else answer
            columns, rows, more = drawing(block)
            real = [[shown(v) for v in r] for r in proof[1]]
            head = block[0] not in DRAWN and columns != proof[0]
            if head or rows != real[:len(rows)] or more != (len(real) > len(rows)):
                out.append(f"[OUT] {at}: draws {columns} {rows}{' ...' if more else ''}, SQLite gives {proof[0]} {real[:len(rows) + 1]}")
            answer = None
        elif START.match(block[0]) and block[-1].endswith(";"):
            answer = run(tables, code)
            if isinstance(answer, str) or answer is None or not answer[1]:
                out.append(f"[OUT] {at}: {block[0]!r} ... gives {answer}")
                answer = None
        elif not code.startswith(("CASE ", "WITH  ", "SELECT  ", "FROM ", "WHERE ", "COUNT(", "SUM(", "RANK() ", "total_cost ", "vehicles.")):
            out.append(f"[OUT] {at}: a block that is no query, no drawing and no known form: {block[0]!r}")
    return out


def frozen(questions: dict) -> str:
    """One line per tier: the sha256 of everything an audit may not touch, ids and their order included."""
    lines = []
    for tier in questions:
        fixed = [{k: v for k, v in q.items() if k not in FREE} for q in questions[tier]]
        lines.append(hashlib.sha256(json.dumps(fixed, sort_keys=True).encode()).hexdigest() + f"  sql {tier} {len(fixed)}")
    return "\n".join(lines) + "\n"


def prompt_problems(q: dict) -> list[str]:
    key, prompt, out = q["expected_query"], q["prompt"].lower(), []
    for table in ("customers", "mechanics", "vehicles", "work_orders"):
        # A table is named by its own word, or by one of its things: "each mechanic".
        word = table if table == "work_orders" else table[:-1]
        if re.search(rf"\b{table}\b", key) and not re.search(rf"\b{word}", prompt):
            out.append(f"the table {table}")
    if "LIKE" not in key:
        out += [f"the text {x}" for x in re.findall(r"'[^']*'", key) if x not in q["prompt"]]
    for x in re.findall(r"(?<![\w.])\d+(?![\w.])", re.sub(r"'[^']*'|THEN 1 ELSE 0|SELECT 1 FROM|n \+ 1|LIMIT 1|> 1\b", "", key)):
        if not re.search(rf"\b{x}\b", prompt):
            out.append(f"the number {x}")
    return out


def check(d: dict) -> list[str]:
    out = []
    for tier in TIERS:
        out += lesson_problems(tier, d["lessons"][tier], d["tables"])
    flat = {t: " ".join(x.split()) for t, x in d["lessons"].items()}
    for tier, says, query, want in FACTS:
        got = run(d["tables"], query)
        value = "ERROR" if isinstance(got, str) else got[1][0][0]
        if says not in flat[tier]:
            out.append(f"[SAYS] {tier}: does not say {says!r}")
        if value != want:
            out.append(f"[SAYS] {tier}: {says!r} is not true: {got}")
    if frozen(d["questions"]) != d["pin"]:
        out.append("[L-33] an id, an order, a key, `setup`, `required` or `qa` of an SQL question has changed (tests/lessons_sql.sha256)")
    order = []
    for tier in TIERS:
        heads = [x[2:] for x in d["lessons"][tier].split("\n") if x.startswith("# ")]
        for q in d["questions"][tier]:
            order.append((q["id"], tier))
            out += [f"[L-34] {q['id']}: the prompt does not name {x}" for x in prompt_problems(q)]
            for k, hint in enumerate(q["hints"], 1):
                for part in re.findall(r"See ([^.]+)\.", re.sub(r"`[^`]*`", "", hint)):
                    for name in re.split(r", and ", part):
                        form = name.removeprefix("the section on ")
                        if form not in heads and not (form != name and any(h.startswith(form + ":") for h in heads)):
                            out.append(f"[HEAD] {q['id']}: hint {k} names {name!r}, which is no header of the {tier} lesson")
    part = re.search(r"(?m)^## SQL$(.*?)(?=^## |\Z)", d["audit"], re.S)
    rows = [[c.strip() for c in x.strip().strip("|").split(" | ")] for x in (part.group(1) if part else "").split("\n") if x.startswith("| `")]
    if [r[0].strip("`") for r in rows] != [q for q, _ in order] or any(len(r) != 5 or not all(r) for r in rows):
        out.append("[L-35] docs/v5/AUDIT.md, SQL: not one full row for each of the 50 questions, in their order")
    for r, (_, tier) in zip(rows, order):
        now = r[-1]
        if not re.match(r"(ok|S2|S1)\b", now) or now.startswith("S1") and (tier in TIERS[:2] or len(now.split()) < 4):
            out.append(f"[L-36] {r[0]}: is left at {now!r}")
        if not re.fullmatch(r"ok|S[012]", r[2]):
            out.append(f"[L-35] {r[0]}: {r[2]!r} is no severity")
    return out


def selftest(data: dict) -> tuple[list[str], int]:
    def lesson(tier: str, old: str, new: str):
        def change(d: dict) -> None:
            assert old in d["lessons"][tier], old
            d["lessons"][tier] = d["lessons"][tier].replace(old, new, 1)
        return change

    def q(qid: str, field: str, old: str, new: str):
        def change(d: dict) -> None:
            x = next(x for t in TIERS for x in d["questions"][t] if x["id"] == qid)
            k = 1 if field == "hints" else None
            text = x[field] if k is None else x[field][k]
            assert old in text, (qid, old)
            text = text.replace(old, new, 1)
            if k is None:
                x[field] = text
            else:
                x[field][k] = text
        return change

    def audit(old: str, new: str):
        def change(d: dict) -> None:
            assert old in d["audit"], old
            d["audit"] = d["audit"].replace(old, new, 1)
        return change

    def swap(d: dict) -> None:
        x = d["questions"]["master"]
        x[3], x[4] = x[4], x[3]

    row = lambda qid: next(x for x in data["audit"].split("\n") if x.startswith(f"| `{qid}`"))
    cases = [
        ("OUT", "a wrong value in a drawn answer", lesson("introductory", "Supra MK4        | 1998", "Supra MK4        | 1999")),
        ("OUT", "a drawn answer that leaves out rows and does not say so", lesson("introductory", "| 1998\n      ...", "| 1998")),
        ("OUT", "another column name", lesson("amateur", "id | big", "id | huge")),
        ("OUT", "a query that does not run", lesson("intermediate", "GROUP BY make;", "GROUP make;")),
        ("OUT", "a query that finds nothing", lesson("introductory", "'Riley Evans';", "'riley evans';")),
        ("OUT", "a wrong place in the table of ties", lesson("experienced", "20   | 4    | 3", "20   | 3    | 3")),
        ("OUT", "a wrong round of the recursion", lesson("master", "4     | 8        | no", "4     | 8        | yes")),
        ("OUT", "a car of somebody else", lesson("intermediate", "3  | 2           | Supra", "3  | 1           | Supra")),
        ("OUT", "a drawing that nobody checks", lesson("amateur", "# THE TOP FEW", "      a | b\n      --+--\n      1 | 2\n\n# THE TOP FEW")),
        ("SAYS", "a sentence that is gone", lesson("amateur", "Job 10 costs exactly", "Job 11 costs exactly")),
        ("SAYS", "a table that has changed", lambda d: d.update(tables=d["tables"].replace("'Completed',1500.00", "'Completed',1501.00"))),
        ("L-33", "another key", q("sql_int_06", "expected_query", ">= 2", ">= 3")),
        ("L-33", "another order", swap),
        ("L-33", "a qa case less", lambda d: d["questions"]["master"][0]["qa"]["reject"].pop()),
        ("L-34", "a prompt without its table", q("sql_intro_04", "prompt", "vehicles", "cars")),
        ("L-34", "a prompt without its text", q("sql_int_02", "prompt", "'Completed'", "completed")),
        ("L-34", "a prompt without its border", q("sql_am_10", "prompt", "2000", "much")),
        ("HEAD", "a hint that names no header", q("sql_intro_08", "hints", "See SORTING", "See ORDERING")),
        ("HEAD", "a header that is renamed", lesson("master", "# NTILE", "# QUARTILES")),
        ("L-35", "a question without its row", audit(row("sql_int_07") + "\n", "")),
        ("L-36", "an open S0", audit(row("sql_mas_02"), row("sql_mas_02")[:-5] + " S0 |")),
        ("L-36", "an open S1 in Amateur", audit(row("sql_am_02"), row("sql_am_02")[:-5] + " S1: because it is not so bad |")),
        ("L-36", "an open S1 without a reason", audit(row("sql_exp_02"), row("sql_exp_02")[:-5] + " S1 |")),
    ]
    out = []
    for rule, what, change in cases:
        broken = copy.deepcopy(data)
        change(broken)
        got = check(broken)
        if not any(p.startswith(f"[{rule}]") for p in got):
            out.append(f"[selftest] {what} must be red with [{rule}]; got {got[:3]}")
    return out, len(cases)


def load() -> dict:
    text = lambda p: p.read_text(encoding="utf-8")
    return {"lessons": {t: TAG.sub("", text(REPO / "src" / "content" / "sql" / f"tier-{t}.md")) for t in TIERS},
            "tables": site(text(TEMPLATE)), "questions": bank(TEMPLATE), "audit": text(REPO / "docs" / "v5" / "AUDIT.md"),
            "pin": text(PIN) if PIN.is_file() else ""}


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    data = load()
    if sys.argv[1:] == ["--pin"]:
        PIN.write_text(frozen(data["questions"]), encoding="utf-8", newline="\n")
        print(f"lessons_sql: wrote {PIN.name}")
        return 0
    problems, n = check(data), 0
    if not problems:
        problems, n = selftest(data)
    for p in problems[:60]:
        print("FAIL " + p)
    queries = sum(bool(START.match(b[0]) and b[-1].endswith(";")) for t in TIERS for _, b in blocks(data["lessons"][t]))
    print(f"{queries} queries of the lessons run, {len(FACTS)} facts, 50 questions; {n} broken copies")
    print("lessons_sql:", "RED" if problems else "clean")
    return bool(problems)


if __name__ == "__main__":
    sys.exit(main())
