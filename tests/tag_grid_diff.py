#!/usr/bin/env python3
"""tests/tag_grid_diff.py - grid differential of build.py's tag-shape reader.

Renders a grid of short inputs (left operand x `<` run x slash x name x `>`
run x tail) as a prose line and as a header line through two versions of
build.py, and lists where they disagree on "this is a build error", in both
directions, grouped by the shape without its left operand and tail.

    python3 tests/tag_grid_diff.py                       # 114e279 (first v4.3.1 reader) vs this tree
    python3 tests/tag_grid_diff.py b2219b2               # shipped v4.3.1 vs this tree
    python3 tests/tag_grid_diff.py OLD NEW [--show N]    # each a git revision or a path to a build.py

Dev-only (needs the git history for a revision); not run in CI. Exit 1 when
OLD flags an input that NEW lets through (a lost detection).
"""
from __future__ import annotations

import importlib.util
import itertools
import subprocess
import sys
import tempfile
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

LEFTS = ["", "x", "1", "a ", "(", "arr[i]", "f(x)", "k"]
LTS = ["<", "<<", "<<<", "<<<<"]
SLASHES = ["", "/"]
NAMES = ["amber", "Amber", "aMber", "AMBER", "amber1", "amber_x", "amberX",
         "dim", "diM", "dim3", "dim_x", "red", "bold", "foo", "Foo", "fOo", "foo1",
         "b", "n", "EOF", "T", "Vec", "qid", "qid:foo", "qid:ABC"]
GTS = ["", ">", ">>", ">>>", ">>>>"]
TAILS = ["", "x", " x", "(x)", "=2", ",y"]


def load(spec: str, tag: str, tmp: Path):
    path = Path(spec)
    if not path.is_file():
        src = subprocess.run(["git", "show", f"{spec}:build.py"], cwd=ROOT, check=True,
                             capture_output=True, text=True, encoding="utf-8").stdout
        path = tmp / f"build_{tag}.py"
        path.write_text(src, encoding="utf-8")
    sp = importlib.util.spec_from_file_location(f"build_{tag}", path)
    mod = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(mod)
    return mod


def shape_errors(mod, line: str, header: bool) -> list[str]:
    """Build errors for one line, without the unclosed-tag ones (a line that
    opens a colour tag also fails at EOF; that is not the reader's call)."""
    errs: list[str] = []
    md = ("# " if header else "  ") + line + "\n"
    mod.warn_legacy_tag_usage(md, file_label="g", errors=errs)
    mod.render_markdown(md, want_html=True, file_label="g", errors=errs)
    return [e for e in errs if "EOF reached" not in e and "still open" not in e]


def main(argv: list[str]) -> int:
    show = int(argv[argv.index("--show") + 1]) if "--show" in argv else 12
    args = [a for k, a in enumerate(argv) if not a.startswith("--") and (k == 0 or argv[k - 1] != "--show")]
    old_spec = args[0] if args else "114e279"
    new_spec = args[1] if len(args) > 1 else str(ROOT / "build.py")
    lost_total = 0
    with tempfile.TemporaryDirectory() as td:
        old, new = load(old_spec, "old", Path(td)), load(new_spec, "new", Path(td))
        for header in (False, True):
            lost, gained = defaultdict(int), defaultdict(int)
            n = both = 0
            for left, lt, sl, name, gt, tail in itertools.product(LEFTS, LTS, SLASHES, NAMES, GTS, TAILS):
                if sl and name.startswith("qid"):
                    continue
                s = left + lt + sl + name + gt + tail
                n += 1
                eo, en = shape_errors(old, s, header), shape_errors(new, s, header)
                core = lt + sl + name + gt
                if eo and not en:
                    lost[core] += 1
                elif en and not eo:
                    gained[core] += 1
                elif eo:
                    both += 1
            where = "header" if header else "prose"
            print(f"[{where}] {n} inputs: both flag {both}; OLD only {sum(lost.values())} "
                  f"({len(lost)} shapes); NEW only {sum(gained.values())} ({len(gained)} shapes)")
            for label, d in (("OLD only", lost), ("NEW only", gained)):
                for core in sorted(d)[:show]:
                    print(f"   {label:8}  {core!r} x{d[core]}")
                if len(d) > show:
                    print(f"   {label:8}  ... {len(d) - show} more shapes")
            lost_total += sum(lost.values())
    return 1 if lost_total else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
