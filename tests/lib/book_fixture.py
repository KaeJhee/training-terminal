#!/usr/bin/env python3
"""Print, as one JSON object of file name to text, what build.py makes from tests/fixtures/book
and tests/fixtures/beginner: books/book-cpp.json, books/glossary-cpp.json and beginner-bundle.js.
Also books/book-<track>.json for each file of tests/fixtures/book/widgets: one chapter with the
widgets that the C++ fixture has no example of. They go through the same parser as a book.
For tests/lib/book_site.mjs. `--content DIR` takes the books and the glossaries of all tracks from
DIR instead (a folder like src/content). `--all` gives the two-section books of the other six
tracks in tests/fixtures/book/books, and the course (data), in place of the ones with widgets only. A lint error is printed to stderr and exits 1. Writes only to a
temporary folder."""
import argparse
import importlib.util
import json
import re
import shutil
import sys
import tempfile
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent.parent
FIXTURES, SRC = REPO / "tests" / "fixtures", REPO / "src" / "content"

spec = importlib.util.spec_from_file_location("ghost_build", REPO / "build.py")
build = importlib.util.module_from_spec(spec)
sys.modules["ghost_build"] = build
spec.loader.exec_module(build)

ap = argparse.ArgumentParser()
ap.add_argument("--content", type=Path, default=FIXTURES / "book")
ap.add_argument("--all", action="store_true")
args = ap.parse_args()
texts = args.content.resolve()

template = (REPO / "src" / "index.template.html").read_text(encoding="utf-8")
errors: list[str] = []
with tempfile.TemporaryDirectory() as tmp:
    content = Path(tmp)
    shutil.copytree(FIXTURES / "beginner" / "cpp", content / "beginner" / "cpp")
    shutil.copyfile(FIXTURES / "beginner" / "concepts.json", content / "concepts.json")
    for part in ("books", "glossary"):
        (content / part / "cpp").mkdir(parents=True)
        for home in (SRC, texts):
            for f in (home / part / "cpp").glob("*.json" if home == SRC != texts else "*"):
                shutil.copyfile(f, content / part / "cpp" / f.name)
    if texts == FIXTURES / "book":      # two sections of the book, however far the real one is
        plan = content / "books" / "cpp" / "book.json"
        plan.write_text(json.dumps({**json.loads(plan.read_text(encoding="utf-8")), "final": False}), encoding="utf-8")
    others = [t for t in build.BOOKS if t != "cpp" and (texts / "books" / t / "book.json").is_file()] if args.all or texts != FIXTURES / "book" else []
    for part in ("books", "glossary"):
        for t in others:
            shutil.copytree(texts / part / t, content / part / t)
    (content / "beginner" / "index.json").write_text('{"v": 1, "ready": [], "open": []}', encoding="utf-8")
    # A real book links to the beginner items of its track, and only those of C++ have a fixture.
    items = {q for t in others for f in (texts / "beginner" / t).glob("*.json") for q in re.findall(r'"id": "(\w+_(?:beg|bx)_\d+)"', f.read_text(encoding="utf-8"))}
    bundle, _, books = build.build_beginner(REPO, content, template, valid_qids=build.extract_valid_qids(template) | items,
                                            links=build.Links(build.book_titles(content)), errors=errors, notices=[])
small = {}
for f in () if others else sorted((FIXTURES / "book" / "widgets").glob("*.md")):
    track, text = f.stem, f.read_text(encoding="utf-8")
    ids = {sid: (f"1.{k}", title) for k, (title, sid) in enumerate(re.findall(r"^## (.+) \{#(.+)\}$", text, re.M), 1)}
    parser = build.BookParser(track, build.BookLint(f"widgets/{track}", True, errors, []),
                              build.Links({track: ids}, track, {"kernel": "kernel"}), set())
    parser.read(f.name, text, "beg")
    small[f"books/book-{track}.json"] = build.compact_json({
        "schema": build.BOOK_SCHEMA, "track": track, "title": f"Widgets of {track}", "final": True, "welcome": [],
        "chapters": [{"id": "beg", "title": build.BOOK_TITLES["beg"], "tier": "beginner", "sections": [
            {**s, "min": 1, "concepts": []} for s in parser.sections.values()]}]})
if errors:
    sys.exit("\n".join(["book_fixture: the fixture did not build", *errors]))
print(json.dumps({"beginner-bundle.js": "window.BEGINNER_BUNDLE = " + build.compact_json(bundle) + ";\n",
                  **{f"books/book-{t}.json": build.compact_json(books[t]["page"]) for t in ("cpp", *others)}, **small,
                  **{f"books/glossary-{t}.json": build.compact_json(books[t]["glossary"]) for t in ("cpp", *others)}}))
