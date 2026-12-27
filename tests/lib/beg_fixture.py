#!/usr/bin/env python3
"""Print beginner-bundle.js as build.py makes it from tests/fixtures/beginner/ (the
C++ tier) and nothing else, for the browser tests: see fixtureBundle in beg_seed.mjs.
A lint error is printed to stderr and exits 1. Writes only to a temporary folder."""
import importlib.util
import json
import re
import shutil
import sys
import tempfile
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent.parent
FIXTURE = REPO / "tests" / "fixtures" / "beginner"

spec = importlib.util.spec_from_file_location("ghost_build", REPO / "build.py")
build = importlib.util.module_from_spec(spec)
sys.modules["ghost_build"] = build
spec.loader.exec_module(build)

template = (REPO / "src" / "index.template.html").read_text(encoding="utf-8")
errors: list[str] = []
with tempfile.TemporaryDirectory() as tmp:
    content = Path(tmp)
    shutil.copytree(FIXTURE / "cpp", content / "beginner" / "cpp")
    shutil.copyfile(FIXTURE / "concepts.json", content / "concepts.json")
    # The titles of the sections only: the text of a book needs its glossary, and no test here reads it.
    shutil.copytree(REPO / "src" / "content" / "books", content / "books", ignore=shutil.ignore_patterns("*.md"))
    for plan in content.glob("books/*/book.json"):      # without its text no book can be `final`
        plan.write_text(json.dumps({**json.loads(plan.read_text(encoding="utf-8")), "final": False}), encoding="utf-8")
    # Not in `ready`: the fixture's exam has 12 items, not the pool of 36.
    (content / "beginner" / "index.json").write_text('{"v": 1, "ready": [], "open": []}', encoding="utf-8")
    bundle, _, _ = build.build_beginner(REPO, content, template, valid_qids=build.extract_valid_qids(template),
                                        links=build.Links(build.book_titles(content)), errors=errors, notices=[])
if errors or not re.search(r'"cpp_beg_10"', build.compact_json(bundle)):
    sys.exit("\n".join(["beg_fixture: the fixture did not build", *errors]))
sys.stdout.write("window.BEGINNER_BUNDLE = " + build.compact_json(bundle) + ";\n")
