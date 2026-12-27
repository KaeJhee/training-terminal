#!/usr/bin/env python3
"""The Rust Absolute Beginner tier: what tests/beginner_gate.py (the code of the items, docs/v5/ENGINEERING.md
E94) leaves open, and the requirements of docs/v5/LEARNING.md that need a learner's answer:

  E94     the code of each page and glossary example compiles and runs, and `// v` behind a println! is
          what it prints; an example with `error:` stops with that message; options in words say what is printed
  L-7     no glossary example passes a core question or item 10 (tests/answer_leak.mjs has the rest)
  L-17    item 10's key with the core question's name and value is rs_intro_01's key
  L-18    tests/coach_rows/rust.json: each wrong answer is refused and gets its text; one to item 10
          that rustc takes all the same, with 8 in the box, stands in `works_too` with the reason
  L-19    item 10 takes the accepted spellings of rs_intro_01, renamed, and those of the rows; all compile
  L-48    a text that says a part is right has 5 near misses that do not get it

Then each rule is shown to be red on a broken copy.
  python3 tests/beginner_rust.py                              rustc (CI) and node
  python3 tests/beginner_rust.py --godbolt [--cache DIR]      Compiler Explorer instead of rustc
Exit 0 clean, 1 problems.
"""
from __future__ import annotations

import argparse
import copy
import json
import re
import subprocess
import sys
from pathlib import Path

import beginner_gate

REPO = Path(__file__).resolve().parent.parent
TAG = re.compile(r"<</?(?:bold|amber|teal|green|blue|purple|dim)>>")
PRAISE = re.compile(r"\b(is|are) right\b|Everything is|Good, that is|in the right place|Nearly there")
FIRST_CORE, WITH_COACH = "rs_intro_01", ("rs_beg_01", "rs_beg_04", "rs_beg_10")


def is_code(line: str) -> bool:
    return bool(re.match(r"(?:let .*=.*;|println!\(.*\);|\w+ = .*;|//.*)(?:\s+//.*)?$", line))


def page_code(text: str) -> list[str]:
    return [x.strip() for x in text.split("\n") if x.startswith("      ") and is_code(x.strip())]


def glossary(text: str) -> dict[str, tuple[str, str]]:
    """{entry: (its example, the phrase of the message when it has to stop)}"""
    out = {}
    for entry in re.split(r"(?m)^(?=id:)", text)[1:]:
        m = re.search(r"(?m)^example:\n((?:  .*\n?)+)", entry)
        out[entry.split("\n")[0][3:].strip()] = (re.sub(r"(?m)^  ", "", m.group(1)).strip("\n") if m else "", (re.search(r"(?m)^error: *(.*)$", entry) or ["", ""])[1].strip())
    return out


def commented(run, code: str, at: str, stops: str = "") -> list[str]:
    """Runs `code`. A comment behind a println!, or alone on the line after it, states what it shows."""
    lines, said = [x for x in code.split("\n") if x.strip()], []
    for k, x in enumerate(lines):
        if x.startswith("println!"):
            note = re.search(r"\);\s+// (.*)$", x) or re.match(r"// (.*)$", (lines + [""])[k + 1])
            said.append(note and note.group(1).strip())
    r = run([], lines, [], True)
    if stops:
        number, phrase = re.match(r"(E\d{4} )?(.*)", stops).groups()
        if r["ok"]:
            return [f"[E94] {at}: has `error:`, but it runs"]
        return [] if phrase in r["error"] and (number or "").strip() in r["error"] else [f"[E94] {at}: {r['error']}, without {stops!r}"]
    if not r["ok"]:
        return [f"[E94] {at}: {r['error']}"]
    if any(said) and said != r["stdout"].splitlines():
        return [f"[E94] {at}: the comments say {said}, it prints {r['stdout'].splitlines()}"]
    return []


def node(texts: list[dict], grade: list[dict]) -> dict:
    r = subprocess.run(["node", str(REPO / "tests/lib/beg_rust.mjs")], input=json.dumps({"texts": texts, "grade": grade}),
                       capture_output=True, encoding="utf-8")
    if r.returncode:
        raise SystemExit("tests/lib/beg_rust.mjs: " + r.stderr.strip()[-400:])
    return json.loads(r.stdout)


def check(data: dict, run) -> tuple[list[str], str]:
    out, rows = [], data["rows"]
    items = {i["id"]: i for i in [*data["items"]["items"], *data["exam"]["items"]]}
    ten = items["rs_beg_10"]
    q, key = ten["q"], ten["q"]["assertion"]["structure"]
    shape = re.compile(r"let (\w+) = (\w+);")
    if not shape.fullmatch(key):
        return [f"[L-17] {key!r} has not the shape of {FIRST_CORE}"], ""
    name, value = shape.fullmatch(key).groups()

    for item in items.values():
        want = item.get("run", {}).get("stdout")
        for o in item.get("options", []) if item["fmt"] == "predict" else []:
            # "Three lines: A, then B, then C", "A, then B on a new line", "One line: A", or the text itself
            text = re.sub(r"^(One line|Two lines|Three lines): | on a new line$", "", o["text"])
            if ("\n".join(text.split(", then ")) == want) != bool(o.get("ok")):
                out.append(f"[E94] {item['id']}: option {o['text']!r} is {'' if o.get('ok') else 'not '}marked right; it prints {want!r}")
    for page, text in data["pages"].items():
        code = page_code(text)
        # Two examples on one page may make the same box: `let` twice is fine in Rust.
        out += commented(run, "\n".join(code), page) if code else [f"[E94] {page}: no code was found on this page"]
    examples = glossary(data["glossary"])
    for k, (code, stops) in examples.items():
        out += commented(run, code, f"glossary {k}", stops)

    first = node([], [])["questions"]
    core = next(x for x in first if x["id"] == FIRST_CORE)
    core_name, core_value = shape.fullmatch(core["assertion"]["structure"]).groups()
    swap = lambda t, pairs: re.sub(r"\w+", lambda m: pairs.get(m.group(0), m.group(0)), t)
    if swap(key, {name: core_name, value: core_value}) != core["assertion"]["structure"]:
        out.append(f"[L-17] {key!r} with other names is not {core['assertion']['structure']!r}")
    accepted = [swap(x, {core_name: name, core_value: value, "bool": "i32"}) for x in core["qa"]["accept"]] + rows["accepted"]
    pieces = [(k, code) for k, (code, _) in examples.items()] + [(k, x) for k, (code, _) in examples.items() for x in code.split("\n")]
    asked = [(k, code, c) for k, code in pieces for c in (*(x["id"] for x in first), q)]
    praised = [(text, i, x) for text, xs in rows["near"].items() for i, x in xs]
    js = node([{"item": items[i], "input": x} for i, x, _ in rows["refused"]] + [{"item": items[i], "input": x} for _, i, x in praised],
              [{"q": q, "code": x} for x in accepted] + [{"q": c, "code": code} for _, code, c in asked]
              + [{"q": x["id"], "code": x["assertion"]["structure"]} for x in first])
    ok, said = js["ok"], js["texts"]
    out += [f"[L-19] {ten['id']}: {x!r} is refused" for x, good in zip(accepted, ok) if not good]
    out += [f"[L-7] glossary {k}: {code!r} passes {c if isinstance(c, str) else ten['id']}"
            for (k, code, c), good in zip(asked, ok[len(accepted):]) if good]
    if len(first) != 50 or not all(ok[len(accepted) + len(asked):]):
        out.append(f"[L-7] {len(first)} core questions, and some refuse their own key here")
    for (i, x, want), text in zip(rows["refused"], said):
        if text != want:
            out.append(f"[L-18] {i}: {x!r} should get {want!r}, gets {text or 'Correct'!r}")
    for i in WITH_COACH:
        got = {text for (at, _, _), text in zip(rows["refused"], said) if at == i}
        for _, text in items[i]["coach"]:
            if text not in got:
                out.append(f"[L-18] {i}: no row gets the coach text {text!r}")
            if PRAISE.search(text) and len(rows["near"].get(text, [])) < 5:
                out.append(f"[L-48] {i}: {len(rows['near'].get(text, []))} near misses for {text!r}, at least 5")
    for (text, i, x), t in zip(praised, said[len(rows["refused"]):]):
        if t in ("", text):
            out.append(f"[L-48] {i}: {x!r} gets {text!r}" if t else f"[L-48] {i}: {x!r} is right")

    # What the pattern takes and refuses, against rustc: is there a box with this name and 8 in it?
    show = [f'println!("{{}}", {name});']
    works = lambda x: (r := run([], x.split("\n"), show, False))["ok"] and r["stdout"].split("\n")[-2:-1] == [value]
    out += [f"[L-19] {ten['id']}: {x!r} is accepted, but it does not do the task" for x in accepted if not works(x)]
    for i, x, _ in rows["refused"]:
        if i == ten["id"] and works(x) != (x in rows["works_too"]):
            out.append(f"[L-18] {i}: {x!r} " + ("does not work, so it does not belong in `works_too`" if x in rows["works_too"] else
                                                "works in Rust: accept it, or give the reason in `works_too`"))
    return out, (f"{len(items)} items, {len(data['pages'])} pages, {len(examples)} glossary examples; {len(accepted)} accepted spellings, "
                 f"{len(rows['refused'])} wrong answers with their texts, {len(praised)} near misses")


def selftest(data: dict, run) -> tuple[list[str], int]:
    """Breaks one thing at a time. Each case names the rule that must be red."""
    item = lambda d, i: next(x for x in [*d["items"]["items"], *d["exam"]["items"]] if x["id"] == i)

    def swap(where: str, a: str, b: str, page: str | None = None):
        def change(d: dict) -> None:
            text = d[where][page] if page else d[where]
            assert a in text, a
            if page:
                d[where][page] = text.replace(a, b)
            else:
                d[where] = text.replace(a, b)
        return change

    cases = [
        ("E94", "the wrong option marked right", lambda d: (item(d, "rs_beg_02")["options"][1].pop("ok"), item(d, "rs_beg_02")["options"][2].update(ok=True))),
        ("E94", "a comment on a page that is not the result", swap("pages", "// keys: 10", "// keys: 9", "page-3.md")),
        ("E94", "a page whose code stops", swap("pages", "let mut key_total", "let key_total", "page-3.md")),
        ("E94", "a glossary example that stops", swap("glossary", "let mut tables", "let tables")),
        ("E94", "an example with `error:` that runs", swap("glossary", 'println("Tea");', 'println!("Tea");')),
        ("E94", "an example that stops with another message", swap("glossary", "error: E0384 cannot assign twice", "error: E0384 cannot borrow twice")),
        ("L-7", "a core answer in the glossary", swap("glossary", 'println!("Two eggs");', 'println!("Shop open");')),
        ("L-7", "item 10's answer in the glossary", swap("glossary", "let spoons = 8;", "let spare_count = 8;")),
        ("L-17", "an item 10 of another shape", lambda d: item(d, "rs_beg_10")["q"]["assertion"].update(structure="let mut spare_count = 8;")),
        ("L-18", "a missing coach text", lambda d: item(d, "rs_beg_10")["coach"].pop(3)),
        ("L-18", "a right answer listed as wrong", lambda d: d["rows"]["refused"].append(["rs_beg_10", "let spare_count = 8i32;", "Not yet."])),
        ("L-18", "a line that works, without its reason", lambda d: d["rows"]["works_too"].clear()),
        ("L-19", "a wrong answer listed as accepted", lambda d: d["rows"]["accepted"].append("let spare_count = 8")),
        ("L-48", "a text that praises too much", lambda d: item(d, "rs_beg_01")["coach"][-1].__setitem__(0, "^\\s*println")),
        ("L-48", "praise without near misses", lambda d: d["rows"]["near"].clear()),
    ]
    out = []
    for rule, what, change in cases:
        broken = copy.deepcopy(data)
        change(broken)
        got = check(broken, run)[0]
        if not any(p.startswith(f"[{rule}]") for p in got):
            out.append(f"[selftest] {what} must be red with [{rule}]; got {got[:3]}")
    return out, len(cases)


def load() -> dict:
    root, text = REPO / "src" / "content", lambda p: p.read_text(encoding="utf-8")
    tier = root / "beginner" / "rust"
    return {"items": json.loads(text(tier / "items.json")), "exam": json.loads(text(tier / "exam.json")),
            "pages": {p.name: TAG.sub("", text(p)) for p in sorted(tier.glob("page-*.md"))},
            "glossary": text(root / "glossary" / "rust" / "beg.md"),
            "rows": json.loads(text(REPO / "tests" / "coach_rows" / "rust.json"))}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--godbolt", action="store_true", help="Compiler Explorer instead of the local rustc")
    ap.add_argument("--cache", help="folder for compiler results")
    ap.add_argument("--jobs", type=int, default=4)
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    runner, done = beginner_gate.Rust(args), {}

    def run(pre, code, post, strict):         # the broken copies repeat nearly every program
        k = "\n".join(["pre", *pre, "code", *code, "post", *post])
        if k not in done:
            done[k] = runner.run(pre, code, post, strict)
        return done[k]

    data = load()
    problems, summary = check(data, run)
    if not problems:
        problems, n = selftest(data, run)
        summary += f"; {n} broken copies, {n - len(problems)} red"
    for p in problems[:60]:
        print("FAIL " + p)
    print(f"{runner.name}; {summary}")
    print("beginner_rust:", "RED" if problems else "clean")
    return bool(problems)


if __name__ == "__main__":
    raise SystemExit(main())
