#!/usr/bin/env python3
"""The Python Absolute Beginner tier, checked by a real CPython. tests/beginner_gate.py runs the
code of the items (docs/v5/ENGINEERING.md E94); this file has what is about Python alone, and the
requirements of docs/v5/LEARNING.md that need to run a learner's answer:

  E94     the code of each page and glossary example runs, and `print(x)   # v` prints v; options
          in words say what is printed; an error message names the line of the answer
  L-7     no code of the tier (items, exam, hints, pages, glossary) passes a core question or item 10
  L-17    item 10's key with the core question's name and value is py_intro_01's key
  L-18    tests/coach_rows/python.json: each wrong answer to items 1, 4 and 10 fails and gets its text
  L-19    the accepted spellings of item 10 pass
  L-48    a text that says a part is right has 5 near misses that do not get it
  K3, K4  each concept is explained before it is needed, and is needed (LEARNING.md 4.5; the
          full check comes with concepts.json)

Then each rule is shown to be red on a broken copy. Usage: python3 tests/beginner_python.py
Needs node (tests/lib/beg_bank.mjs reads the core bank and the coach texts). Exit 0 clean, 1 problems.
"""
from __future__ import annotations

import ast
import contextlib
import copy
import io
import itertools
import json
import re
import subprocess
import sys
import textwrap
import warnings
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
BLANK = re.compile(r"\[\[([1-3])\]\]")
PRAISE = re.compile(r"\b(is|are) right\b|Everything is|Good, that is|in the right place")   # as in guided_qa
AWARE = {"comment"}                       # explained, not tested (LEARNING.md 3.1)
FIRST_CORE = "py_intro_01"
warnings.simplefilter("ignore", SyntaxWarning)   # `x is 'Apex'` is one of the wrong answers


def run(code: str) -> tuple[str, str, int]:
    """(stdout, last line of the error or "", line the error names or 0), in this process: nothing in
    the tier reads input, loops or imports."""
    out, ns = io.StringIO(), {"__name__": "__main__"}
    try:
        with contextlib.redirect_stdout(out):
            exec(compile(code, "<item>", "exec"), ns)
    except SyntaxError as e:
        return out.getvalue(), f"SyntaxError: {e.msg}", e.lineno or 0
    except Exception as e:                # noqa: BLE001 - any error is a result here
        tb = e.__traceback__
        while tb.tb_next:
            tb = tb.tb_next
        return out.getvalue(), f"{type(e).__name__}: {e}", tb.tb_lineno
    return out.getvalue(), "", 0


def as_json(v):
    """A value as pyodide-worker.js sends it: tuples are lists, and the keys of a dict are texts."""
    if isinstance(v, (list, tuple)):
        return [as_json(x) for x in v]
    return {str(k): as_json(x) for k, x in v.items()} if isinstance(v, dict) else v


def passes(code: str, checks: list[dict]) -> bool:
    """Would `code` pass a question with these [{setup, assertion}]? As pyodide-worker.js runs it."""
    for c in checks:
        a, out, ns = c["assertion"], io.StringIO(), {}
        try:
            with contextlib.redirect_stdout(out):
                exec(c.get("setup") or "", ns)
                out.truncate(0), out.seek(0)
                exec(textwrap.dedent(code), ns)      # Pyodide takes away the space in front of every line
                kind = a["type"]
                got = (out.getvalue().strip() if kind == "stdout" else ns[a["name"]] if kind == "binding"
                       else eval(a.get("call") or a["expression"], ns))
        except Exception:                 # noqa: BLE001
            return False
        want = str(a["value"]).strip() if kind == "stdout" else a["value"] if kind == "binding" else a["expected"]
        got = as_json(got)
        if got != want or isinstance(got, bool) != isinstance(want, bool):
            return False
    return True


def filled(item: dict) -> list[list[str]]:
    fills = item.get("sets") or itertools.product(*(b["accept"] for b in item["blanks"]))
    return [[BLANK.sub(lambda m: f[int(m.group(1)) - 1], line) for line in item["code"]] for f in fills]


def is_code(line: str) -> bool:
    try:
        tree = ast.parse(line)
    except SyntaxError:
        return False
    return bool(tree.body) and all(isinstance(n, ast.Assign) or isinstance(n, ast.Expr) and isinstance(n.value, ast.Call)
                                   for n in tree.body)


def item_problems(item: dict) -> list[str]:
    """What tests/beginner_gate.py leaves to a reader: answers in words, and the line an error names."""
    out, at, want = [], item["id"], item.get("run", {}).get("stdout", "").rstrip("\n")
    if item["fmt"] == "spot_mistake":
        _, error, line = run("\n".join(item["code"]) + "\n")
        if error and line != item["answer"]:
            out.append(f"[E94] {at}: {error}, and Python names line {line}, not {item['answer']}")
    for o in item.get("options", []) if item["fmt"] == "predict" else []:
        # "Two lines: A, then B", "A, then B on a new line", "One line: A", or the text itself
        text = re.sub(r"^(One line|Two lines): | on a new line$", "", o["text"])
        if ("\n".join(text.split(", then ")) == want) != bool(o.get("ok")):
            out.append(f"[E94] {at}: option {o['text']!r} is {'' if o.get('ok') else 'not '}marked right; it prints {want!r}")
    return out


def commented(code: str, at: str) -> list[str]:
    """Runs `code`; a comment after a print states what that print shows."""
    lines = [x for x in code.split("\n") if x.strip()]
    said = [m.group(1).strip() for x in lines if (m := re.match(r"\s*print\(.*\)\s+# (.*)$", x))]
    shown, error, _ = run("\n".join(lines) + "\n")
    if error:
        return [f"[E94] {at}: {error}"]
    prints = sum("print(" in x for x in lines)
    if said and (len(said) != prints or shown.splitlines() != said):
        return [f"[E94] {at}: the comments say {said}, Python prints {shown.splitlines()}"]
    return []


def page_code(text: str) -> list[str]:
    return [x.strip() for x in text.split("\n") if x.startswith("      ") and is_code(x.strip())]


def glossary_examples(text: str) -> dict[str, str]:
    out = {}
    for entry in re.split(r"(?m)^(?=id:)", text)[1:]:
        m = re.search(r"(?m)^example:\n((?:  .*\n?)+)", entry)
        out[entry.split("\n")[0][3:].strip()] = re.sub(r"(?m)^  ", "", m.group(1)) if m else ""
    return out


def pieces(data: dict) -> list[tuple[str, str]]:
    """(place, code) of everything a learner could copy (L-7)."""
    out = []
    for item in [*data["items"]["items"], *data["exam"]["items"]]:
        at, q = item["id"], item.get("q", {})
        blocks = filled(item) if item["fmt"] == "fill_gap" else [item["code"]] if "code" in item else []
        blocks += [[s["line"] for s in item.get("steps", [])]] + [[o["text"]] for o in item.get("options", [])]
        blocks += [[item["fix"]], [*item["code"][:item["answer"] - 1], item["fix"], *item["code"][item["answer"]:]]] if "fix" in item else []
        texts = [item.get("prompt", ""), q.get("prompt", ""), item["why"], item.get("miss", ""), *item.get("hints", []),
                 *q.get("hints", []), *(s for _, s in item.get("coach", [])), *(o.get("why", "") for o in item.get("options", []))]
        for t in texts:
            spans = re.findall(r"`([^`]+)`", t)
            blocks += [[s] for s in spans] + [spans] + [t.split("\n")]
        out += [(at, "\n".join(b)) for b in blocks if b and any(b)]
        out += [(at, line) for b in blocks for line in b if len(b) > 1]
    for name, text in data["pages"].items():
        out += [(name, "\n".join(page_code(text)))] + [(name, x) for x in page_code(text)]
    return out + [(f"glossary {k}", v) for k, v in glossary_examples(data["glossary"]).items()]


def order_problems(data: dict) -> list[str]:
    """K3 and K4 with what items.json itself says."""
    out, known, items = [], set(), data["items"]["items"]
    on_page = {c for p in data["items"]["pages"] for c in p["concepts"]}
    taught = on_page | {c for i in items for c in i["concepts"]}
    for k, item in enumerate(items, 1):
        for p in data["items"]["pages"]:
            if p["before"] == k:
                known |= set(p["concepts"])
        known |= set(item["concepts"]) - on_page        # explained by the item itself
        late = {*item["concepts"], *item["assumes"]} - known
        if late:
            out.append(f"[K3] {item['id']}: needs {', '.join(sorted(late))}, which no page or item before it explains")
    for name, series in (("tier item", items), ("exam item", data["exam"]["items"])):
        used = {c for i in series for c in (*i["concepts"], *i["assumes"])}
        out += [f"[K4] {c}: no {name} needs it" for c in sorted(taught - used - AWARE)]
    return out


def bank(repo: Path, asked: list[dict]) -> dict:
    r = subprocess.run(["node", str(repo / "tests/lib/beg_bank.mjs"), "python"], input=json.dumps(asked),
                       capture_output=True, encoding="utf-8")
    if r.returncode:
        raise SystemExit("tests/lib/beg_bank.mjs: " + r.stderr.strip()[-400:])
    return json.loads(r.stdout)


def check(repo: Path, data: dict) -> tuple[list[str], str]:
    items = {i["id"]: i for i in data["items"]["items"]}
    out, ten = [], items["py_beg_10"]
    key, own = ten["q"]["fallback_expected"], [{"assertion": ten["q"]["assertion"]}]
    every = [*items.values(), *data["exam"]["items"]]
    for item in every:
        out += item_problems(item)
    for name, text in data["pages"].items():
        code = page_code(text)
        out += commented("\n".join(code), name) if code else [f"[E94] {name}: no code was found on this page"]
    examples = glossary_examples(data["glossary"])
    for k, code in examples.items():
        out += commented(code, f"glossary {k}")
    out += order_problems(data)

    # The rows of wrong answers: [item id, what is typed, the start of the text it gets].
    rows = data["rows"]
    typed = [{"item": items[i], "input": x} for i, x, _ in rows["refused"]]
    js = bank(repo, typed)
    said = js["texts"]
    for (i, x, want), text in zip(rows["refused"], said):
        if not text.startswith(want):
            out.append(f"[L-18] {i}: {x!r} should get {want!r}, gets {text!r}")
        if i == ten["id"] and passes(x, own):
            out.append(f"[L-18] {i}: {x!r} is listed as wrong, but it passes")
    for x in rows["accepted"]:
        if not passes(x, own):
            out.append(f"[L-19] {ten['id']}: {x!r} is refused")
    for i in ("py_beg_01", "py_beg_04", "py_beg_10"):
        got = [(x, text) for (at, x, _), text in zip(rows["refused"], said) if at == i]
        for rx, text in items[i]["coach"]:
            if not any(t == text for _, t in got):
                out.append(f"[L-18] {i}: no row gets the coach text {text!r}")
            near = [x for x, _ in rows["near"].get(text, [])]
            if PRAISE.search(text) and len(near) < 5:
                out.append(f"[L-48] {i}: {len(near)} near misses for {text!r}, at least 5")
    praised = [(text, i, x) for text, xs in rows["near"].items() for x, i in xs]
    for (text, i, x), t in zip(praised, bank(repo, [{"item": items[i], "input": x} for _, i, x in praised])["texts"]):
        if t == text:
            out.append(f"[L-48] {i}: {x!r} gets {text!r}")

    # L-7, and proof that the comparison works: each core key passes its own question.
    questions = {q["id"]: [{"setup": q.get("setup"), "assertion": q["assertion"]}, *(
        {"setup": h.get("setup", q.get("setup")), "assertion": h["assertion"]} for h in js["hidden"].get(q["id"], []))]
        for q in js["questions"]}
    dead = [q["id"] for q in js["questions"] if not passes(q["fallback_expected"], questions[q["id"]])]
    if dead or len(questions) != 50:
        out.append(f"[L-7] {len(questions)} core questions, and these refuse their own key here: {dead}")
    found = list(dict.fromkeys(pieces(data)))
    for at, code in found:
        try:
            compile(code, "x", "exec")
        except (SyntaxError, ValueError):
            continue
        out += [f"[L-7] {at}: {code!r} passes {q}" for q, checks in {**questions, ten["id"]: own}.items() if passes(code, checks)]

    first = next(q for q in js["questions"] if q["id"] == FIRST_CORE)
    a, b = ten["q"]["assertion"], first["assertion"]
    if key.replace(a["name"], b["name"]).replace(a["value"], b["value"]) != first["fallback_expected"]:
        out.append(f"[L-17] {key!r} with other names is not {first['fallback_expected']!r}")
    return out, (f"{len(every)} items, {len(data['pages'])} pages, {len(examples)} glossary examples; {len(found)} pieces "
                 f"against {len(questions)} core questions; {len(rows['refused'])} wrong answers with their texts, "
                 f"{len(praised)} near misses")


def selftest(repo: Path, data: dict) -> tuple[list[str], int]:
    """Breaks one thing at a time. Each case names the rule that must be red."""
    def item(d: dict, i: str) -> dict:
        return next(x for x in [*d["items"]["items"], *d["exam"]["items"]] if x["id"] == i)

    def put(i: str, **changes):
        return lambda d: item(d, i).update(changes)

    def page(name: str, a: str, b: str):
        def change(d: dict) -> None:
            assert a in d["pages"][name], a
            d["pages"][name] = d["pages"][name].replace(a, b)
        return change

    cases = [
        ("E94", "an answer that is not the line Python names", put("py_bx_12", answer=3, fix="print('Seats')")),
        ("E94", "the wrong option marked right", lambda d: (item(d, "py_beg_02")["options"][1].pop("ok"), item(d, "py_beg_02")["options"][2].update(ok=True))),
        ("E94", "a comment on a page that is not the result", page("page-3.md", "# 4", "# 5")),
        ("E94", "a glossary example that stops", lambda d: d.update(glossary=d["glossary"].replace("tables = 6", "tables = '6").replace("  print(tables)", "  print(tables"))),
        ("L-7", "a core answer in a hint", lambda d: item(d, "py_beg_03")["hints"].__setitem__(2, "`print('Shop open')` has both.")),
        ("L-7", "item 10's answer on a page", page("page-4.md", "wash_day = 'Monday'", "tire_brand = 'Apex'")),
        ("L-17", "an item 10 of another shape", lambda d: item(d, "py_beg_10")["q"].update(fallback_expected="tire_brand='Apex'")),
        ("L-18", "a missing coach text", lambda d: item(d, "py_beg_10")["coach"].pop(3)),
        ("L-18", "a right answer listed as wrong", lambda d: d["rows"]["refused"].append(["py_beg_10", 'tire_brand = "Apex"', ""])),
        ("L-19", "a wrong answer listed as accepted", lambda d: d["rows"]["accepted"].append("tire_brand = Apex")),
        ("L-48", "a text that praises too much", lambda d: item(d, "py_beg_01")["coach"][-1].__setitem__(0, "^\\s*print")),
        ("L-48", "praise without near misses", lambda d: d["rows"]["near"].clear()),
        ("K3", "a concept explained too late", lambda d: d["items"]["pages"][2].update(before=9)),
        ("K4", "a concept that the exam never needs", lambda d: [x["assumes"].clear() or x.update(concepts=["print"])
                                                               for x in d["exam"]["items"] if "line-end" in (*x["concepts"], *x["assumes"])]),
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
    root, text = REPO / "src" / "content", lambda p: p.read_text(encoding="utf-8")
    tier = root / "beginner" / "python"
    return {"items": json.loads(text(tier / "items.json")), "exam": json.loads(text(tier / "exam.json")),
            "pages": {p.name: text(p) for p in sorted(tier.glob("page-*.md"))},
            "glossary": text(root / "glossary" / "python" / "beg.md"),
            "rows": json.loads(text(REPO / "tests" / "coach_rows" / "python.json"))}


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
    print("beginner_python:", "RED" if problems else "clean")
    return bool(problems)


if __name__ == "__main__":
    raise SystemExit(main())
