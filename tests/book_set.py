#!/usr/bin/env python3
"""What only shows when the seven books, the courses, the lessons and the glossaries are read together.

  welcome   the book of a track that opens later says on its welcome page after which tier its questions open
            (TRACK_META in src/index.template.html)
  exercise  no exercise stands in two books with the same title and the same numbers (two or more)
  joke      a joke or an aside belongs to one book (docs/v5/BOOK-CPP.md 9.3)
  fact      a sentence that was corrected in one text does not come back in another

Reads the sources, runs nothing. Exit 0 when every rule holds.   python3 tests/book_set.py [--root DIR]
"""
import argparse
import importlib.util
import re
import sys
from pathlib import Path

# Books beside the seven. They tell no exercise and no joke of another book either.
spec = importlib.util.spec_from_file_location("ghost_build", Path(__file__).resolve().parent.parent / "build.py")
build = sys.modules["ghost_build"] = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build)
COURSES = set(build.COURSES)
# A phrase, in small letters, that at most one book may use. A new twin: reword one of the two and add it here.
JOKES = ("save an evening", "raised an eyebrow", "five complaints", "done this for thirty years", "note that says where to look",
         "even your typos", "does not proofread", "that reader is often you", "has no sign for much", "odd for a day or two",
         "has not moved an inch", "more than a lucky one")
# (tracks, what a text may not say, how it is). Colour tags and line ends count as one space.
FACTS = (
    ("cuda hip", r"threads of a group run the same line at the same moment", "a warp usually goes in step; only a wave always does"),
    ("cuda hip", r"DeviceSynchronize\(\) waits[^.]* and returns (?:such an error|errors from inside)", "trouble inside a kernel may never show"),
    ("cuda", r"(?<!As a rule, )cudaMemcpy keeps the host waiting", "after a copy down the host may go on early"),
    ("cuda hip", r"[Aa]sync copies need pinned", "they work with ordinary memory too, perhaps with a wait"),
    ("cuda", r"in pieces of 32 bytes", "a trip brings 32, 64 or 128 bytes"),
    ("cpp", r"many compilers give a warning", "of the three big ones only g++ warns about 'Cake'"),
    ("hip", r"hipFreeHost =>|giving it back\. tile CUDA cudaFreeHost", "hipFreeHost is a current name (docs/HIP-FACTS.md 3)"),
)


def plain(text: str) -> str:
    """Prose without colour tags, links and line ends."""
    text = re.sub(r"\[\[[^\]|]*\|([^\]]*)\]\]", r"\1", text)
    return re.sub(r"\s+", " ", re.sub(r"<</?\w+>>|\[\[|\]\]|`", "", text))


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--root", type=Path, default=Path(__file__).resolve().parent.parent)
    root = ap.parse_args().root
    content, bad = root / "src" / "content", []
    template = (root / "src" / "index.template.html").read_text(encoding="utf-8")
    books = {d.name: {f.name: f.read_text(encoding="utf-8") for f in sorted(d.glob("*.md"))} for d in sorted((content / "books").iterdir())}
    tracks = [t for t in books if t not in COURSES]
    if len(tracks) != 7 or not all(books[t] for t in tracks):
        bad.append(f"seven books expected, found {', '.join(tracks)}")

    needs = re.findall(r"^    (\w+): +\{ label: '[^']+'[^}]*?requires: \{ track: '(\w+)', tier: '(\w+)' \}", template, re.M | re.S)
    labels = dict(re.findall(r"^    (\w+): +\{ label: '([^']+)'", template, re.M))
    if len(needs) < 2:
        bad.append("welcome: TRACK_META of the template names no track that opens later")
    for track, before, tier in needs:
        want = f"open after the {tier.capitalize()} tier of {labels[before]}."
        if want not in plain(books[track]["00-welcome.md"]):
            bad.append(f"welcome: books/{track}/00-welcome.md does not say that its questions {want}")

    seen: dict[tuple, str] = {}
    count = 0
    for track, files in books.items():
        for name, text in files.items():
            for m in re.finditer(r"^```widget (?:predict|spot|cell|blocks?)\b[^\n]*\n(.*?)^```", text, re.M | re.S):
                title = re.search(r"^title: *(.+)$", m[1], re.M)
                if not title:
                    continue
                count += 1
                key = title[1].strip().lower(), tuple(sorted(set(re.findall(r"\d+", m[1].split("\noption:")[0]))))
                at = f"{track}/{name}:{text[:m.start()].count(chr(10)) + 1}"
                if len(key[1]) > 1 and seen.setdefault(key, at).partition("/")[0] != track:
                    bad.append(f"exercise: {title[1]!r} with the numbers {', '.join(key[1])} stands in {seen[key]} and in {at}")
    if count < 100:
        bad.append(f"exercise: only {count} exercises with a title found")

    whole = {t: plain("\n".join(f.values())) for t, f in books.items()}
    for joke in JOKES:
        where = [t for t, text in whole.items() if joke in text.lower()]
        if len(where) > 1:
            bad.append(f"joke: {joke!r} stands in {' and '.join(where)}")

    for tracks, pattern, truth in FACTS:
        for track in tracks.split():
            files = [f for d in (content / track, content / "books" / track, content / "glossary" / track, content / "beginner" / track)
                     for f in sorted(d.rglob("*")) if f.suffix in (".md", ".json")]
            for name, text in [(f.relative_to(root).as_posix(), f.read_text(encoding="utf-8")) for f in files] + [("the template", template)]:
                m = re.search(pattern, plain(text))
                if m:
                    bad.append(f"fact: {name} says {m[0]!r}; {truth}")
    bad = list(dict.fromkeys(bad))
    print("\n".join(bad) if bad else f"book_set: ok; {len(needs)} welcome pages, {count} exercises, {len(JOKES)} jokes, {len(FACTS)} facts")
    return 1 if bad else 0


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
