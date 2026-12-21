#!/usr/bin/env python3
"""Print, as one JSON object of file name to text, what build.py makes from tests/fixtures/book
and tests/fixtures/beginner: books/book-cpp.json, books/glossary-cpp.json and beginner-bundle.js.
For tests/lib/book_site.mjs. `--content DIR` takes the book and the glossary from DIR instead (a
folder like src/content). A lint error is printed to stderr and exits 1. Writes only to a
temporary folder."""
import argparse
import importlib.util
import json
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
texts = ap.parse_args().content.resolve()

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
    (content / "beginner" / "index.json").write_text('{"v": 1, "ready": [], "open": []}', encoding="utf-8")
    bundle, _, books = build.build_beginner(REPO, content, template, valid_qids=build.extract_valid_qids(template),
                                            links=build.Links(build.book_titles(content)), errors=errors, notices=[])
if errors:
    sys.exit("\n".join(["book_fixture: the fixture did not build", *errors]))
print(json.dumps({"beginner-bundle.js": "window.BEGINNER_BUNDLE = " + build.compact_json(bundle) + ";\n",
                  "books/book-cpp.json": build.compact_json(books["cpp"]["page"]),
                  "books/glossary-cpp.json": build.compact_json(books["cpp"]["glossary"])}))
