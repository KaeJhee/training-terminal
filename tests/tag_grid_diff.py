#!/usr/bin/env python3
"""tests/tag_grid_diff.py - grid differential of build.py's tag-shape reader.

Renders a grid of short inputs (left operand x `<` run x slash x name x `>`
run x tail) as a prose line and as a header line through two versions of
build.py, and lists where they disagree on "this is a build error", in both
directions, grouped by the shape without its left operand and tail. Where
neither reader flags an input, the ANSI and HTML must be byte-identical.
It also lists the shapes NEW lets through that still render tag-like text
(`<<name`, `<</`, `name>>`, `<<qid`): each is either legitimate code-like
prose or a gap worth a look.

    python3 tests/tag_grid_diff.py                       # 114e279 (first v4.3.1 reader) vs this tree
    python3 tests/tag_grid_diff.py b2219b2               # shipped v4.3.1 vs this tree
    python3 tests/tag_grid_diff.py OLD NEW [--show N]    # each a git revision or a path to a build.py

Dev-only (needs the git history for a revision); not run in CI. Exit 1 when
OLD flags an input that NEW lets through (a lost detection), or when an
input both let through renders differently.
"""
from __future__ import annotations

import importlib.util
import html
import itertools
import re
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
# v4.4.0 fix round: tag-like text NEW renders without an error.
TAGLIKE = re.compile(r"<<\/?[A-Za-z]|<\/?[A-Za-z][A-Za-z0-9_]*>>|<<qid")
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


def shape_errors(mod, line: str, header: bool) -> tuple[list[str], str, str]:
    """Build errors for one line, without the unclosed-tag ones (a line that
    opens a colour tag also fails at EOF; that is not the reader's call),
    and the rendered ANSI and HTML."""
    errs: list[str] = []
    md = ("# " if header else "  ") + line + "\n"
    mod.warn_legacy_tag_usage(md, file_label="g", errors=errs)
    ansi, out = mod.render_markdown(md, want_html=True, file_label="g", errors=errs)
    return [e for e in errs if "EOF reached" not in e and "still open" not in e], ansi, out


def main(argv: list[str]) -> int:
    show = int(argv[argv.index("--show") + 1]) if "--show" in argv else 12
    args = [a for k, a in enumerate(argv) if not a.startswith("--") and (k == 0 or argv[k - 1] != "--show")]
    old_spec = args[0] if args else "114e279"
    new_spec = args[1] if len(args) > 1 else str(ROOT / "build.py")
    lost_total = 0
    with tempfile.TemporaryDirectory() as td:
        old, new = load(old_spec, "old", Path(td)), load(new_spec, "new", Path(td))
        for header in (False, True):
            lost, gained, silent = defaultdict(int), defaultdict(int), defaultdict(int)
            n = both = 0
            render_diff: list[str] = []
            for left, lt, sl, name, gt, tail in itertools.product(LEFTS, LTS, SLASHES, NAMES, GTS, TAILS):
                if sl and name.startswith("qid"):
                    continue
                s = left + lt + sl + name + gt + tail
                n += 1
                (eo, ao, ho), (en, an, hn) = shape_errors(old, s, header), shape_errors(new, s, header)
                core = lt + sl + name + gt
                if eo and not en:
                    lost[core] += 1
                elif en and not eo:
                    gained[core] += 1
                elif eo:
                    both += 1
                elif ao != an or ho != hn:
                    render_diff.append(s)
                if not en and TAGLIKE.search(html.unescape(re.sub(r"<[^>]+>", "", hn))):
                    silent[core] += 1
            where = "header" if header else "prose"
            print(f"[{where}] {n} inputs: both flag {both}; OLD only {sum(lost.values())} "
                  f"({len(lost)} shapes); NEW only {sum(gained.values())} ({len(gained)} shapes); "
                  f"clean in both but rendered differently {len(render_diff)}; "
                  f"NEW silent tag-like {sum(silent.values())} ({len(silent)} shapes)")
            for s in render_diff[:show]:
                print(f"   RENDER    {s!r}")
            for label, d in (("OLD only", lost), ("NEW only", gained), ("silent", silent)):
                for core in sorted(d)[:show]:
                    print(f"   {label:8}  {core!r} x{d[core]}")
                if len(d) > show:
                    print(f"   {label:8}  ... {len(d) - show} more shapes")
            lost_total += sum(lost.values()) + len(render_diff)
    return 1 if lost_total else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
