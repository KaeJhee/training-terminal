#!/usr/bin/env python3
"""Move the data of the Python book into src/content (docs/v5/BOOK-PYTHON.md 9.1). Run it once the
tools take a second book, then `python build.py`, and delete this folder.

    python docs/v5/book-python/apply.py

It writes books/python/book.json and glossary/python/terms.json, gives each Python concept of
concepts.json its place in the book (an existing `book` place is kept) and adds the new concepts,
and points the sixteen entries of glossary/python/beg.md at book sections. A second run changes nothing."""
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE.parent.parent.parent / "src" / "content"
J = lambda x: json.dumps(x, ensure_ascii=False)
read = lambda p: p.read_text(encoding="utf-8")


def write(p, text):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_bytes(text.encode("utf-8"))      # LF on every system


for name, home in (("book.json", "books/python"), ("terms.json", "glossary/python")):
    if not (SRC / home / name).exists():
        write(SRC / home / name, read(HERE / name))

plan = json.loads(read(HERE / "concepts.json"))
path = SRC / "concepts.json"
lines = read(path).split("\n")
start = lines.index('"python": {') + 1
end = next(i for i in range(start, len(lines)) if lines[i].startswith("}"))
have = json.loads("{" + "\n".join(lines[start:end]) + "}")
lost = [c for c in have if c not in plan]
assert not lost, f"concepts without a section in the book: {lost}"
for cid, row in plan.items():
    entry = have.setdefault(cid, {"label": row.get("label"), "tier": row.get("tier"), "taught": []})
    assert entry["label"], f"{cid}: not in concepts.json, and the plan does not call it new"
    if not any(p["kind"] == "book" for p in entry["taught"]):
        entry["taught"].append({"kind": "book", "ref": row["book"], "probe": ""})
rows = [f"  {J(c)}: {J(e)}" for c, e in have.items()]
lines[start:end] = [r + "," for r in rows[:-1]] + rows[-1:]
write(path, "\n".join(lines))

# These words have an entry of their own now, so the older entry gives them up (B22).
GIVE_UP = {"line-end": {"new line"}, "error-message": {"SyntaxError"}, "arithmetic-operator": {"sum"},
           "text-vs-number": {"type"}, "task-words": {"set"}}
path, eid, out = SRC / "glossary/python/beg.md", "", []
for line in read(path).split("\n"):
    key, _, value = line.partition(": ")
    if key == "id":
        eid = value
    if key == "section" and re.fullmatch(r"py_beg_\w+", value):
        line = f"section: {plan[eid]['book']}"
    if key == "also":
        line = "also: " + ", ".join(w for w in value.split(", ") if w not in GIVE_UP.get(eid, ()))
    out.append(line)
write(path, "\n".join(out))
print(f"python: {len(plan)} concepts, {len(plan) - len([c for c in have if 'label' not in plan[c]])} of them new")
