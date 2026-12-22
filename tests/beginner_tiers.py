#!/usr/bin/env python3
"""What has to hold in every Absolute Beginner tier that is in `ready`, and between them. build.py
lints each file by itself; this reads a tier in the order a learner meets it:

  K3      each concept is explained on an earlier page, or by the pieces or prompt of the item (LEARNING.md
          L-2). What an item lists in `concepts` is a claim, not a proof: the exceptions stand in PIECES
  K4      each concept is needed by a tier item and by an exam question (L-3, L-41)
          Both with what items.json says; concept_check.py asks the same of concepts.json, as notices until
          the track is in its HARD list (E64, L-31).
  voice   no text of a tier, nor the glossary of a track without a book, names another language or its print statement: tiers are written next to
          each other, and a sentence is easily copied with one word too many. CUDA and HIP are C++.
  colour  each page has colour tags, as the pages of the other tiers do
  CI      ci.yml runs beginner_gate.py for each track in `ready`: every job names its tracks, so a
          tier that no job names would never be compiled, and nothing else would say so

Then each rule is shown to be red on a broken copy. Usage: python3 tests/beginner_tiers.py
Exit 0 clean, 1 problems.
"""
from __future__ import annotations

import copy
import json
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
BEGINNER = REPO / "src" / "content" / "beginner"
GLOSSARY = REPO / "src" / "content" / "glossary"
TAG = re.compile(r"<</?(?:bold|amber|teal|green|blue|purple|red|dim)>>")
AWARE = {"*": {"comment", "task-given"}, "sql": {"semicolon"}}     # explained, not tested (LEARNING.md 2.1, 3)
PIECES = {"cpp_beg_01": {"std-prefix"}, "cpp_beg_03": {"newline"}}     # explained by the pieces or the prompt of the item (2.1, 2.4)
WORDS = {"python": r"\bPython\b|(?<![\w.])print\(", "sql": r"\bSQL\b", "javascript": r"\bJavaScript\b|\bconsole\.log\b",
         "rust": r"\bRust\b|\bprintln!", "cpp": r"C\+\+|\bstd::", "cuda": r"\bCUDA\b", "hip": r"\bHIP\b"}
OWN = {"cuda": {"cuda", "cpp"}, "hip": {"hip", "cuda", "cpp"}}


def load(track: str) -> dict:
    d, text = BEGINNER / track, lambda p: p.read_text(encoding="utf-8")
    return {"items": json.loads(text(d / "items.json")), "exam": json.loads(text(d / "exam.json")),
            "pages": {p.name: text(p) for p in sorted(d.glob("page-*.md"))},
            "glossary": text(g) if (g := GLOSSARY / track / "beg.md").is_file() else ""}


def order_problems(items: dict, exam: dict) -> list[str]:
    out, known, series = [], set(), items["items"]
    aware = AWARE["*"] | AWARE.get(items["track"], set())
    taught = {c for p in items["pages"] for c in p["concepts"]} | {c for i in series for c in PIECES.get(i["id"], ())}
    for k, item in enumerate(series, 1):
        for p in items["pages"]:
            if p["before"] == k:
                known |= set(p["concepts"])
        known |= PIECES.get(item["id"], set())
        late = {*item["concepts"], *item["assumes"]} - known
        if late:
            out.append(f"[K3] {item['id']}: needs {', '.join(sorted(late))}, which no page or item before it explains")
    for item in exam["items"]:
        new = {*item["concepts"], *item["assumes"]} - taught
        if new:
            out.append(f"[K3] {item['id']}: needs {', '.join(sorted(new))}, which the tier does not explain")
    for name, part in (("tier item", series), ("exam item", exam["items"])):
        used = {c for i in part for c in (*i["concepts"], *i["assumes"])}
        out += [f"[K4] {c}: no {name} needs it" for c in sorted(taught - used - aware)]
    return out


def strings(v) -> list[str]:
    if isinstance(v, str):
        return [v]
    return [s for x in (v.values() if isinstance(v, dict) else v if isinstance(v, list) else ()) for s in strings(x)]


def check(track: str, data: dict) -> list[str]:
    out = order_problems(data["items"], data["exam"])
    texts = [(name, TAG.sub("", t)) for name, t in data["pages"].items()]
    texts += [(i["id"], s) for part in ("items", "exam") for i in data[part]["items"] for s in strings(i)]
    texts += [("groups", g["label"]) for g in data["items"]["groups"]] + [("glossary", data["glossary"])]
    for other in WORDS.keys() - OWN.get(track, {track}):
        out += [f"[voice] {at}: {m.group(0)!r} belongs to the {other} tier: {s[max(0, m.start() - 30):m.end() + 30]!r}"
                for at, s in texts if (m := re.search(WORDS[other], s))]
    out += [f"[colour] {name}: no colour tag" for name, t in data["pages"].items() if not TAG.search(t)]
    return [f"{p.split('] ')[0]}] {track}: {p.split('] ', 1)[1]}" for p in out]


def selftest(track: str, data: dict) -> list[str]:
    def exam_without(d: dict, concept: str) -> None:
        for x in d["exam"]["items"]:
            x["concepts"] = [c for c in x["concepts"] if c != concept]
            x["assumes"] = [c for c in x["assumes"] if c != concept]

    other = "Python" if track != "python" else "C++"
    last = data["items"]["pages"][-1]
    first = next(c for c in data["items"]["pages"][0]["concepts"] if c not in AWARE["*"])
    # The last concept that a page explains and an item names itself: the item's word for it is not enough.
    own = {c for i in data["items"]["items"] for c in i["concepts"]}
    page, taught = next((p, c) for p in reversed(range(len(data["items"]["pages"]))) for c in data["items"]["pages"][p]["concepts"] if c in own)
    cases = [
        ("K3", "a page after the items that need it", lambda d: d["items"]["pages"][0].update(before=9)),
        ("K3", "a page that no longer explains what an item lists", lambda d: d["items"]["pages"][page]["concepts"].remove(taught)),
        ("K3", "an exam question on something new", lambda d: d["exam"]["items"][20]["assumes"].append("loop")),
        ("K4", "a concept that no exam question needs", lambda d: exam_without(d, first)),
        ("K4", "a concept that no item needs", lambda d: d["items"]["pages"][-1].update(concepts=[*last["concepts"], "loop"])),
        ("voice", "another language in a coach text", lambda d: d["items"]["items"][0].update(miss=f"In {other} this is fine.")),
        ("voice", "another language on a page", lambda d: d["pages"].update({"page-1.md": d["pages"]["page-1.md"] + f"\n  This is <<bold>>{other}<</bold>>.\n"})),
        ("voice", "another language in the glossary", lambda d: d.update(glossary=d["glossary"] + f"\nLike in {other}.\n")),
        ("colour", "a page without colours", lambda d: d["pages"].update({"page-2.md": TAG.sub("", d["pages"]["page-2.md"])})),
    ]
    out = []
    for rule, what, change in cases:
        broken = copy.deepcopy(data)
        change(broken)
        if not any(p.startswith(f"[{rule}]") for p in check(track, broken)):
            out.append(f"[selftest] {track}: {what} must be red with [{rule}]")
    return out


def ci_problems(ready: list[str], ci: str) -> list[str]:
    named = {t for line in ci.splitlines() if not line.lstrip().startswith("#") and "--dry-run" not in line
             for m in re.finditer(r"beginner_gate\.py --track ([a-z,]+)", line) for t in m.group(1).split(",")}
    return [f"[CI] {t}: no step in ci.yml runs beginner_gate.py --track {t}" for t in ready if t not in named]


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    ready = json.loads((BEGINNER / "index.json").read_text(encoding="utf-8"))["ready"]
    problems = [] if ready else ["[E94] no track is in `ready`"]
    for track in ready:
        data = load(track)
        found = check(track, data)
        problems += found or selftest(track, data)
    ci = (REPO / ".github" / "workflows" / "ci.yml").read_text(encoding="utf-8")
    problems += ci_problems(ready, ci)
    for track in ready:                     # its step gone, only a comment, or a run that compiles nothing
        for change in (r"\1none", r"# \1\2", r"\1\2 --dry-run"):
            broken = re.sub(rf"(?m)^(.*beginner_gate\.py --track )(.*\b{track}\b)", change, ci)
            if not ci_problems([track], broken):
                problems.append(f"[selftest] {track}: without its step in ci.yml it must be red with [CI]")
    for p in problems[:60]:
        print("FAIL " + p)
    print("beginner_tiers:", "RED" if problems else f"clean: {', '.join(ready)}; 9 broken copies each, all red")
    return bool(problems)


if __name__ == "__main__":
    raise SystemExit(main())
