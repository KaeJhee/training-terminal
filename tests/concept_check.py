#!/usr/bin/env python3
"""The concept map: is every question's vocabulary explained before the question? (E64)

src/content/concepts.json says which places explain an idea, and what each question assumes.
This checks the map against the texts a learner reads (docs/v5/LEARNING.md 4):

  K1  an assumed concept has a page, item or lesson that explains it, within the reach of the question
  K2  each place exists, and its text holds the `probe`: the words that explain the idea
  K3  inside a beginner tier, the explanation comes before the item that needs it
  K4  what a beginner tier explains, one of its items and one of its exam questions need
  K5  a key with a token of a concept lists that concept
  K6  every core question, tier item and exam question has its line in `assumes`
  K7  no word of the jargon list in an Introductory prompt or hint without its concept, and none in an
      Introductory lesson above the line that explains it. A place explains a word only if it says it
  L25 every concept is needed by a question, or has a place in the book

They are notices for a track until its audit chunk is merged (HARD, L-31): the list of notices is the
work of the audit. A map that is broken is an error at once [map]: its shape, the form of an id
(L-26), a place or an id that does not exist, a copied id (L-28), 3-10 ids for a core question (L-29).

Usage: python3 tests/concept_check.py [--track cpp,cuda] [--map FILE] [--json FILE] [--brief]
Without --track it also shows each rule red on a broken copy of the C++ part (L-32).
Exit 0 clean (notices allowed), 1 errors, 2 usage. Needs node, which reads the question bank.
"""
from __future__ import annotations

import argparse
import bisect
import copy
import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
CONTENT = REPO / "src" / "content"
TRACKS = ("python", "sql", "javascript", "rust", "cpp", "cuda", "hip")
CORE_TIERS = ("introductory", "amateur", "intermediate", "experienced", "master")
TIERS = ("beginner", *CORE_TIERS)
COUNTS = {"core": 50, "item": 10, "exam": 36}

# Tracks whose audit is done: K1-K7 are failures there (L-31), and so are the rules of tests/audit_check.py.
# Since chunk 11 that is every track.
HARD: tuple[str, ...] = ("python", "sql", "javascript", "rust", "cpp", "cuda", "hip")

# 4.2: the last tier of another track that a question may lean on. `reach` in concepts.json says the same.
REACH = {"cuda": {"beginner": {"cpp": "introductory"}, "core": {"cpp": "intermediate"}},
         "hip": {"beginner": {"cpp": "introductory"}, "core": {"cuda": "intermediate", "cpp": "intermediate"}}}
BASES = {t: tuple(REACH.get(t, {}).get("core", {})) for t in TRACKS}

# L-28: ids that two tracks of one family explain, by name. A pair that is not here is a copy.
# Third line of a pair: the base track teaches it only above the reach of 4.2, so the other one has to.
REPEATED = {
    ("cpp", "cuda"): {"pointer", "task-words", "thread",        # a C++ thread and a GPU thread are two ideas
                      "byte", "ceiling-division"},
    ("cpp", "hip"): {"pointer", "task-words", "thread"},
    # what the HIP beginner tier teaches again, for a learner who never did CUDA
    ("cuda", "hip"): {"cpu-gpu", "thread", "kernel", "same-code", "global", "data-row", "pointer", "block", "grid",
                      "host-device", "launch-read", "block-index", "thread-index", "block-size", "grid-size", "component",
                      "global-index", "task-words",
                      "atomic", "event", "lane", "lane-broadcast", "lane-mask", "lane-shuffle", "mask-argument",
                      "pinned-memory", "shuffle-down", "shuffle-reduction", "shuffle-xor", "stream"},
}
ID = re.compile(r"[a-z][a-z0-9-]{1,31}")
# The words of 7.3. Each needs its line in `jargon`: a word that is left out would switch K7 off without a sound.
JARGON = ("bind", "literal", "qualifier", "macro", "mutable", "truthy", "concatenate", "interpolation", "parse", "stdout", "scope",
          "exhaustive", "slice", "stream", "constexpr", "modulo", "ascending", "projection",
          "narrowing", "truncate", "operand", "expression", "initialiser", "machine code", "standard output")
# Jargon that only lesson text must explain; the other words count in prompts and hints too (7.3).
LESSON_ONLY = {"narrowing", "truncate", "operand", "expression", "initialiser", "machine code", "standard output"}
LESSON_TOP = "TOP"            # `introductory#TOP`: what stands under the title, above the first section

READ_BANK = r"""
const fs = require('fs'), t = fs.readFileSync(process.argv[1], 'utf8'), s = t.indexOf('const QUESTIONS');
const any = new Proxy({}, {get: () => null});            // the Rust grader's table of other spellings: not needed here
const bank = new Function('RUST_ALTERNATIVES_LIBRARY', t.slice(s, t.indexOf('/* QUESTIONS_END */', s)) + '};return QUESTIONS;')(any);
const js = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), out = [];
for (const [track, tiers] of Object.entries(bank)) for (const [tier, qs] of Object.entries(tiers)) for (const q of qs)
  out.push({track, tier, id: q.id, prompt: q.prompt, hints: q.hints && q.hints.length ? q.hints : [q.hint || ''],
    key: q.expected_query || q.fallback_expected || (q.assertion || {}).structure || js[q.id] || ''});
process.stdout.write(JSON.stringify(out));
"""


def load_build():
    spec = importlib.util.spec_from_file_location("build", REPO / "build.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules["build"] = module
    spec.loader.exec_module(module)
    return module


def in_book(track: str, ref: str) -> str:
    """The key of a book section in World.prose: a bare id is a section of the track's own book."""
    return ref if ":" in ref else f"{track}:{ref}"


class Text:
    """A place's text on one line, that still knows which line a character came from."""

    def __init__(self, lines: list[str], strip) -> None:
        self.flat, self.starts = "", []
        for line in lines:
            self.starts.append(len(self.flat))
            piece = " ".join(strip(line).split())
            self.flat += piece + " " if piece else ""

    def find(self, probe: str) -> int:
        """The line on which the probe starts, -1 when the text does not hold it."""
        at = self.flat.find(" ".join(probe.split())) if probe.strip() else -1
        return bisect.bisect_right(self.starts, at) - 1 if at >= 0 else -1


class World:
    """What the learner reads: questions, pages, items, lessons and the book. The self-test changes copies."""

    def __init__(self) -> None:
        b = load_build()
        self.strip = b._strip_valid_tags
        done = subprocess.run(["node", "-e", READ_BANK, str(REPO / "src" / "index.template.html"),
                               str(REPO / "tests" / "js_solutions.json")], capture_output=True, encoding="utf-8")
        if done.returncode:
            sys.exit(f"concept_check: node could not read the question bank: {done.stderr[:400]}")
        self.core = json.loads(done.stdout)
        self.items, self.exam, self.pages, self.lessons = {}, {}, {}, {}
        self.sections, self.prose, self.final = {}, {}, {}
        read = lambda p: p.read_text(encoding="utf-8")
        for t in TRACKS:
            d = CONTENT / "beginner" / t
            self.items[t] = json.loads(read(d / "items.json"))
            self.exam[t] = json.loads(read(d / "exam.json"))["items"]
            self.pages[t] = {p["id"]: read(d / p["file"]) for p in self.items[t]["pages"]}
            self.lessons[t] = {}
            for tier in CORE_TIERS:
                lines = read(CONTENT / t / f"tier-{tier}.md").split("\n")
                cut = next((k for k, x in enumerate(lines) if b.DIVIDER_RE.match(x)), len(lines))
                self.lessons[t][tier] = "\n".join(lines[:cut])           # `examples` show, they do not explain (5.2)
            book = CONTENT / "books" / t / "book.json"
            if book.is_file():
                doc = json.loads(read(book))
                self.sections[t] = [s["id"] for c in doc["chapters"] for s in c["sections"]]
                self.final[t] = bool(doc.get("final"))
                for f in sorted(book.parent.glob("[0-9][0-9]-*.md")):
                    for part in re.split(r"(?m)^(?=## )", read(f)):
                        m = re.match(r"## .*\{#([a-z0-9.-]+)\}", part)
                        if m:
                            self.prose[f"{t}:{m.group(1)}"] = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1", part).replace("`", "")

    def lesson_parts(self, t: str, tier: str) -> dict[str, list[tuple[int, str]]]:
        """{header: [(line number, line)]} of one lesson."""
        parts: dict[str, list[tuple[int, str]]] = {LESSON_TOP: []}
        name = LESSON_TOP
        for n, line in enumerate(self.lessons[t][tier].split("\n"), 1):
            if line.startswith("# "):
                name = LESSON_TOP if n == 1 else " ".join(self.strip(line[2:]).split())
                parts.setdefault(name, [])
            else:
                parts[name].append((n, line))
        return parts


def item_texts(item: dict) -> tuple[list[str], list[str]]:
    """(what an item says before it is answered: the prompt and the named pieces; what it says after: `why`)"""
    before = (item["prompt"] if "prompt" in item else item["q"]["prompt"]).split("\n")       # item 10 wraps a question
    for step in item.get("steps", []):
        before += [f"{a} {b}" for a, b in step["parts"]]
    return before, [item.get("why", "")]


# ------------------------------------------------------------------ tokens and words (K5, K7)

OPERATORS = sorted("<<< >>> <<= >>= ... ..= <=> === !== -> => ++ -- && || << >> <= >= == != += -= *= /= %= :: ?. ?? ** .. "
                   ".await + - * / % < > = ! & | ^ ~ ? : ; , . ( ) [ ] { } @ #".split(), key=len, reverse=True)
# A number is one piece: neither the point in 0.5 nor the minus in 1e-6 is a sign. `a.1.len()` and `0..n` keep theirs.
NUMBER = r"(?<![\w.])\d[\d_]*(?:\.(?:\d[\d_]*|f\b|(?![\w.])))?(?:[eE][+-]?\d+)?\w*"
LEX = re.compile("|".join([NUMBER, *map(re.escape, OPERATORS)]))
COMMENT = {"python": r"#[^\n]*", "sql": r"--[^\n]*|/\*.*?\*/"}
TEXT = {"any": r'"(?:\\.|[^"\\\n])*"|\x27(?:\\.|[^\x27\\\n])*\x27', "rust": r'"(?:\\.|[^"\\])*"|\x27(?:\\.|[^\x27\\])\x27'}   # \x27 is '
TEXT |= {"python": r'""".*?"""|\x27{3}.*?\x27{3}|' + TEXT["any"], "javascript": TEXT["any"] + r"|`(?:\\.|[^`\\])*`"}


def bare_code(key: str, track: str) -> str:
    """The key with its texts emptied and its comments gone, so that no word in them counts as code. One pass:
    a comment sign inside a text is text, and a quote mark inside a comment is comment."""
    def empty(m: re.Match) -> str:
        piece = m.group(0)
        if piece[0] == "`":                     # what stands in ${ } is code again
            return "``" + "".join(f" ${{{bare_code(x, track)}}} " for x in re.findall(r"\$\{([^{}]*)\}", piece))
        return piece[0] * 2 if m.group("text") else " "
    return re.sub(rf"(?P<text>{TEXT.get(track, TEXT["any"])})|{COMMENT.get(track, r'//[^\n]*|/[*].*?[*]/')}", empty, key, flags=re.S)


def has_token(code: str, token: str, track: str) -> bool:
    if token in OPERATORS:
        for m in LEX.finditer(code):
            # < and > ask a question only with a space on both sides; else they are the brackets of a type.
            if m.group(0) == token and (token not in "<>" or code[m.start() - 1:m.start()].isspace()
                                        and code[m.end():m.end() + 1].isspace()):
                return True
        return False
    rx = r"\s+".join(map(re.escape, token.split()))
    rx = (r"(?<!\w)" if re.match(r"\w", token) else "") + rx + (r"(?!\w)" if re.search(r"\w$", token) else "")
    return re.search(rx, code, re.I if track == "sql" else 0) is not None


def word_rx(word: str) -> re.Pattern:
    """A jargon word in its common forms: parse, parses, parsed, parsing; macro, macros; bind, bound."""
    forms = f"{re.escape(word[:-1])}(?:e|es|ed|er|ing|ion)" if word[-1] == "e" else f"{re.escape(word)}(?:s|es|ed|ing)?"
    forms = "(?:bound|" + forms + ")" if word == "bind" else forms
    return re.compile(rf"(?<![\w-]){forms}(?![\w-])", re.I)


# ------------------------------------------------------------------ the checks

def rank(tier: str) -> int:
    return TIERS.index(tier)


class Report:
    def __init__(self) -> None:
        self.rows: list[dict] = []

    def add(self, check: str, track: str, tier: str, where: str, text: str, *, concept: str = "", fix: str = "",
            kind: str = "") -> None:
        self.rows.append({"check": check, "track": track, "tier": tier, "where": where, "concept": concept,
                          "text": text, "fix": fix, "kind": kind})

    def errors(self, hard: tuple[str, ...] = HARD) -> list[dict]:
        return [r for r in self.rows if r["check"] == "map" or r["track"] in hard and r["kind"] != "book"]


def check_shape(doc, w: World, tracks: tuple[str, ...], r: Report) -> bool:
    """The rules that a map may never break. False when it cannot be read further."""
    before = len(r.rows)
    bad = lambda track, where, text: r.add("map", track, "", where, text)
    top = ("v", "reach", "tracks", "jargon", "assumes")
    if not isinstance(doc, dict) or doc.get("v") != 1 or not {"tracks", "assumes"} <= set(doc) <= set(top) \
            or not all(isinstance(doc.get(k, {}), dict) for k in top[1:]):
        bad("", "top", 'must be {"v": 1, "reach": {}, "tracks": {}, "jargon": {}, "assumes": {}}')
        return False
    if doc.get("reach", REACH) != REACH:
        bad("", "reach", f"must say what LEARNING.md 4.2 says: {json.dumps(REACH)}")
    known = {t: set(v) if isinstance(v, dict) else set() for t, v in doc["tracks"].items()}
    for t, v in doc["tracks"].items():
        if t not in TRACKS or not isinstance(v, dict):
            bad(t, "tracks", "one of the seven tracks, with an object of concepts")
    for t in (t for t in TRACKS if isinstance(doc["tracks"].get(t), dict)):
        pages, items = {p["id"] for p in w.items[t]["pages"]}, {i["id"] for i in w.items[t]["items"]}
        heads = {f"{tier}#{h}" for tier in CORE_TIERS for h in w.lesson_parts(t, tier)}
        for cid, e in doc["tracks"][t].items():
            if not ID.fullmatch(cid):
                bad(t, cid, "a concept id is 2-32 small letters, digits and hyphens, and starts with a letter (L-26)")
            if not isinstance(e, dict) or not {"label", "tier", "taught"} <= set(e) <= {"label", "tier", "taught", "tokens", "aware"}:
                bad(t, cid, "needs `label`, `tier` and `taught`, and may have `tokens` and `aware`")
                continue
            if not isinstance(e["label"], str) or not 2 <= len(e["label"]) <= 90:
                bad(t, cid, "`label` is a text of 2-90 characters")
            if e["tier"] not in TIERS:
                bad(t, cid, f"`tier` must be one of {', '.join(TIERS)}")
            if e.get("aware", True) is not True:
                bad(t, cid, "`aware` is true or not there")
            if "tokens" in e and not (isinstance(e["tokens"], list) and e["tokens"]
                                      and all(isinstance(x, str) and x.strip() for x in e["tokens"])):
                bad(t, cid, "`tokens` is a list of code tokens")
            if not isinstance(e["taught"], list):
                bad(t, cid, "`taught` is a list of places")
                continue
            seen = set()
            for p in e["taught"]:
                if not isinstance(p, dict) or set(p) != {"kind", "ref", "probe"} or not all(isinstance(x, str) for x in p.values()):
                    bad(t, cid, "a place is {kind, ref, probe}, three texts")
                    continue
                kind, ref, probe = p["kind"], p["ref"], p["probe"]
                # The book of a track that builds on this one may be the home of the idea too: `hip:intro.memory`.
                refs = {"page": pages, "beg": items, "lesson": heads, "book": set(w.sections.get(t, ())) | {
                    f"{x}:{s}" for x in TRACKS if t in BASES[x] for s in w.sections.get(x, ())}}.get(kind)
                if refs is None:
                    bad(t, cid, f"kind {kind!r} must be page, beg, lesson or book")
                elif ref not in refs:
                    near = sorted(h for h in heads if kind == "lesson" and h.startswith(ref.partition("#")[0] + "#"))
                    bad(t, cid, f"no {kind} {ref!r} in {t}" + (f"; the lesson has {', '.join(near)}" if near else ""))
                elif len(probe.split()) < 2 and (probe or kind != "book" or in_book(t, ref) in w.prose):
                    bad(t, cid, f"probe {probe!r} for {ref}: quote at least two of the words that explain it "
                                "(empty only for a book section that is not written yet)")
                if (kind, ref) in seen:
                    bad(t, cid, f"names {ref} twice")
                seen.add((kind, ref))
    for (a, b), listed in REPEATED.items():
        for cid in sorted((known.get(a, set()) & known.get(b, set())) - listed):
            bad(b, cid, f"is a concept of {a} too: write {a}:{cid} and do not copy it (L-28), or list it in REPEATED with a reason")

    ids = {q["id"]: (q["track"], q["tier"]) for q in w.core}
    ids |= {i["id"]: (t, "beginner") for t in TRACKS for i in (*w.items[t]["items"], *w.exam[t])}
    for qid, listed in doc["assumes"].items():
        if qid not in ids:
            bad("", qid, "no question, tier item or exam question has this id")
            continue
        t, tier = ids[qid]
        if t not in tracks:
            continue
        if not isinstance(listed, list) or not listed or not all(isinstance(c, str) for c in listed):
            bad(t, qid, "`assumes` is a list of concept ids")
            continue
        if len(set(listed)) != len(listed):
            bad(t, qid, "lists a concept twice")
        if tier != "beginner" and not 3 <= len(listed) <= 10:
            bad(t, qid, f"lists {len(listed)} concepts, a core question has 3-10 (L-29)")
        for c in listed:
            base, _, bare = c.rpartition(":")
            if base and base not in BASES[t]:
                bad(t, qid, f"{c!r}: a {t} question cannot name a concept of {base!r}" + (" (write it bare)" if base == t else ""))
            elif bare not in known.get(base or t, {bare}):
                near = [f"{b}:{bare}" for b in BASES[t] if not base and bare in known.get(b, ())]
                bad(t, qid, f"unknown concept {c!r}" + (f"; is it {' or '.join(near)}?" if near else ""))
    for word in (x for x in JARGON if x not in doc.get("jargon", {})):
        bad("", f"jargon {word}", "is a word of LEARNING.md 7.3 and needs its line here, or K7 never looks for it")
    for word, cids in doc.get("jargon", {}).items():
        cids = [cids] if isinstance(cids, str) else cids
        if not isinstance(cids, list) or not all(isinstance(c, str) and ID.fullmatch(c) for c in cids):
            bad("", f"jargon {word}", "names a concept id, or a list of them (empty: no track explains the word)")
        elif set(TRACKS) <= set(known):
            for c in cids:
                if not any(c in known[t] for t in TRACKS):
                    bad("", f"jargon {word}", f"no track has the concept {c!r}")
    return len(r.rows) == before


class Checker:
    def __init__(self, doc: dict, w: World, tracks: tuple[str, ...]) -> None:
        self.w, self.r, self.tracks = w, Report(), tracks
        self.map, self.assumes = doc["tracks"], doc["assumes"]
        self.jargon = {k: [v] if isinstance(v, str) else v for k, v in doc.get("jargon", {}).items()}
        self.missing_base: set[str] = set()
        self.places: dict[str, dict[str, list[dict]]] = {}
        self.needed: dict[tuple[str, str], str] = {}        # (track, concept): the first tier of that track that needs it

    def read_places(self, t: str) -> None:
        """The places of a track whose text holds the probe (K2). `pos` orders the beginner tier: the page
        before item 4 is 3.5, the prompt of item 4 is 4, its `why` 4.2."""
        w, out = self.w, {}
        before = {p["id"]: p["before"] for p in w.items[t]["pages"]}
        order = {i["id"]: (k, i) for k, i in enumerate(w.items[t]["items"], 1)}
        holds = lambda lines, probe: Text(lines, w.strip).find(probe) >= 0
        flat = lambda lines: Text(lines, w.strip).flat
        for cid, e in self.map[t].items():
            real = []
            for p in e["taught"]:
                kind, ref, probe, found = p["kind"], p["ref"], p["probe"], None
                tier = {"page": "beginner", "beg": "beginner", "lesson": ref.partition("#")[0]}.get(kind, "")
                if kind == "page" and holds(w.pages[t][ref].split("\n"), probe):
                    found = {"pos": before[ref] - 0.5, "text": flat(w.pages[t][ref].split("\n"))}
                elif kind == "beg":
                    k, item = order[ref]
                    first, after = item_texts(item)
                    found = {"pos": k, "text": flat(first)} if holds(first, probe) else \
                        {"pos": k + 0.2, "text": flat(first + after)} if holds(after, probe) else None
                elif kind == "lesson":
                    lines = w.lesson_parts(t, tier)[ref.partition("#")[2]]
                    at = Text([x for _, x in lines], w.strip).find(probe)
                    found = {"line": lines[at][0], "text": flat([x for _, x in lines])} if at >= 0 else None
                elif kind == "book":
                    text = w.prose.get(in_book(t, ref))
                    found = {} if text is not None and holds(text.split("\n"), probe) else None
                if found is not None:
                    real.append({"kind": kind, "ref": ref, "tier": tier, **found})
                else:
                    self.r.add("K2", t, tier or "book", ref, f"the text does not hold {probe!r}, which should explain {cid}" if probe
                               else f"not written yet, will explain {cid}", concept=cid, fix=ref,
                               kind="book" if kind == "book" and not w.final.get(in_book(t, ref).partition(":")[0]) else "")
            out[cid] = real
            here = [p["tier"] for p in real if p["tier"]]
            if here and min(here, key=rank) != e["tier"]:
                self.r.add("K2", t, min(here, key=rank), cid, f"`tier` says {e['tier']}, but the first place that explains it "
                                                              f"is in {min(here, key=rank)}", concept=cid, fix="concepts.json")
        self.places[t] = out
        for p in w.items[t]["pages"]:
            for cid in p["concepts"]:
                if not any(x["ref"] == p["id"] for x in out.get(cid, [])):
                    self.r.add("K2", t, "beginner", p["id"], f"items.json says that this page explains {cid}, the map does not",
                               concept=cid, fix=p["id"])

    def of(self, t: str, cid: str) -> tuple[str, str]:
        base, _, bare = cid.rpartition(":")
        return base or t, bare

    def explained(self, t: str, tier: str, cid: str, *, until: float = 99, word: re.Pattern | None = None) -> bool | None:
        """Is there a real place inside the terminal, in reach (one that says `word`)? None: the base track is
        not in this map."""
        home, bare = self.of(t, cid)
        if home not in self.places:
            self.missing_base.add(home)
            return None
        last = tier if home == t else REACH[t]["beginner" if tier == "beginner" else "core"].get(home)
        return last is not None and any(
            p["tier"] and rank(p["tier"]) <= rank(last) and (tier != "beginner" or home != t or p["pos"] <= until)
            and (word is None or word.search(p["text"])) for p in self.places[home].get(bare, []))

    def where_now(self, t: str, cid: str) -> str:
        home, bare = self.of(t, cid)
        inside = [f"{home} {p['ref']}" if home != t else p["ref"] for p in self.places[home].get(bare, []) if p["tier"]]
        book = next((p["ref"] for p in self.map[home].get(bare, {}).get("taught", []) if p["kind"] == "book" and ":" not in p["ref"]), None)
        return "explained only in " + ", ".join(inside) if inside else \
            "explained nowhere in the terminal" + (f" (home in the book: {book})" if book else "")

    def fix_place(self, t: str, tier: str, cid: str) -> tuple[str, str]:
        """(track, tier) of the text that should explain it: where a question of its own track needs it first. Out of
        the reach of 4.2 (a CUDA idea in a HIP beginner item) that is this track itself."""
        home, bare = self.of(t, cid)
        need = self.needed.get((home, bare))
        last = tier if home == t else REACH[t]["beginner" if tier == "beginner" else "core"].get(home)
        return (home, need) if need and last and (home == t or rank(need) <= rank(last)) else (t, tier)

    def needs(self, t: str, tier: str, qid: str, listed: list[str], until: float = 99) -> None:
        for cid in listed:
            if self.explained(t, tier, cid, until=until) is False:
                late = until < 99 and self.of(t, cid)[0] == t and self.explained(t, tier, cid)
                where, at = self.fix_place(t, tier, cid)
                fix = f"{where} {at}: " + ("a page or an earlier item" if at == "beginner" else "the lesson")
                self.r.add("K3" if late else "K1", t, tier, qid, f"needs {cid}, {self.where_now(t, cid)}", concept=cid, fix=fix)

    def ids_of(self, t: str) -> list[str]:
        return [q["id"] for q in self.w.core if q["track"] == t] + [i["id"] for i in (*self.w.items[t]["items"], *self.w.exam[t])]

    def track(self, t: str) -> None:
        w, r, concepts = self.w, self.r, self.map[t]
        core = [q for q in w.core if q["track"] == t]
        items, exam = w.items[t]["items"], w.exam[t]
        for kind, part in (("core", core), ("item", items), ("exam", exam)):
            if len(part) != COUNTS[kind]:
                r.add("K6", t, "", kind, f"{len(part)} of this kind, must be {COUNTS[kind]}")
        for q, tier in [(q, q["tier"]) for q in core] + [(i, "beginner") for i in (*items, *exam)]:
            if q["id"] not in self.assumes:
                r.add("K6", t, tier, q["id"], "has no line in `assumes`", fix="concepts.json")
        listed = lambda q: self.assumes.get(q["id"], [])

        for q in core:
            self.needs(t, q["tier"], q["id"], listed(q))
        for k, i in enumerate(items, 1):
            self.needs(t, "beginner", i["id"], listed(i), until=k)
        for i in exam:
            self.needs(t, "beginner", i["id"], listed(i))
        for i in (*items, *exam):
            gone = [c for c in dict.fromkeys((*i["concepts"], *i["assumes"])) if c not in listed(i)]
            if gone and listed(i):
                r.add("K6", t, "beginner", i["id"], f"its own file also lists {', '.join(gone)}", fix="concepts.json")

        needed = {name: {c for i in part for c in listed(i)} for name, part in (("tier item", items), ("exam question", exam))}
        for cid, e in concepts.items():
            if any(p["kind"] in ("page", "beg") for p in self.places[t][cid]) and not e.get("aware"):
                for name, used in needed.items():
                    if cid not in used:
                        r.add("K4", t, "beginner", cid, f"the tier explains it, but no {name} needs it", concept=cid)

        # K5. In CUDA and HIP the tokens of a base track count only where the idea is out of reach: there, a
        # question that does not list it hides a gap. What is in reach need not be listed for each loop and dot,
        # but it answers for its token: with `cuda:byte-count`, `sizeof` is no gap although C++ explains it later.
        for q in (q for q in core if q["id"] in self.assumes):
            code, hits, asks = bare_code(q["key"], t), {}, set()
            for home in (t, *BASES[t]):
                for cid, e in self.map.get(home, {}).items():
                    full = cid if home == t else f"{home}:{cid}"
                    in_reach = home != t and self.explained(t, q["tier"], full)
                    for token in e.get("tokens", []):
                        if has_token(code, token, t):
                            hits.setdefault(token, []).append(full)
                            if not in_reach:
                                asks.add(token)
            for token, cids in ((k, v) for k, v in hits.items() if k in asks):
                if len(listed(q)) == 10 and any(self.explained(t, q["tier"], c) for c in cids):
                    continue                    # no room for it (L-29), and no gap: it is explained
                if not set(cids) & set(listed(q)):
                    r.add("K5", t, q["tier"], q["id"], f"the key has `{token}`, so it needs {' or '.join(cids)}",
                          concept=cids[0], fix="concepts.json")

        self.words(t, [q for q in core if q["tier"] == "introductory"])
        used = {self.of(t2, c) for t2 in TRACKS for q in self.ids_of(t2) for c in self.assumes.get(q, [])}
        for cid, e in concepts.items():
            if (t, cid) not in used and not e.get("aware") and not any(p["kind"] == "book" for p in e["taught"]):
                r.add("L25", t, e["tier"], cid, "no question, item or book section needs it", concept=cid, fix="concepts.json")

    def words(self, t: str, intro: list[dict]) -> None:
        """K7."""
        plain, rx = self.w.strip, {word: word_rx(word) for word in self.jargon}
        for q in (q for q in intro if q["id"] in self.assumes):
            listed = self.assumes[q["id"]]
            for name, text in [("prompt", q["prompt"]), *((f"hint {k}", h) for k, h in enumerate(q["hints"], 1))]:
                for word, cids in self.jargon.items():
                    m = None if word in LESSON_ONLY else rx[word].search(plain(text))
                    mine = [c for c in listed if self.of(t, c)[1] in cids]
                    if m and all(self.explained(t, "introductory", c, word=rx[word]) is False for c in mine):
                        why = f"no place that explains {mine[0]} says the word" if mine else f"{' or '.join(cids) or 'its concept'} is not in its `assumes`"
                        self.r.add("K7", t, "introductory", q["id"], f"{name} says {m.group(0)!r}, and {why}", concept=(mine or cids or [""])[0],
                                   fix="plain words, or a lesson that explains the word")
        lines = self.w.lessons[t]["introductory"].split("\n")
        for word, cids in self.jargon.items():
            homes = [c for c in cids if c in self.map[t]] + [f"{b}:{c}" for b in BASES[t] for c in cids if c in self.map.get(b, {})]
            if any(self.explained(t, "beginner", c, word=rx[word]) for c in homes):
                continue
            told = [p["line"] for c in homes if ":" not in c for p in self.places[t][c]
                    if p["tier"] == "introductory" and rx[word].search(p["text"])]
            limit = min(told, default=len(lines) + 1)
            for n, line in enumerate(lines, 1):
                m = rx[word].search(plain(line)) if n < limit and not line.startswith("# ") else None
                if m:
                    self.r.add("K7", t, "introductory", "lesson", f"line {n} says {m.group(0)!r}, which "
                               + (f"only line {limit} explains" if told else "the lesson does not explain"),
                               concept=(homes or cids or [""])[0], fix="lesson introductory")
                    break

    def run(self) -> Report:
        for t in TRACKS:
            tiers = {q["id"]: q["tier"] for q in self.w.core if q["track"] == t}
            for qid in self.ids_of(t):
                tier = tiers.get(qid, "beginner")
                for cid in self.assumes.get(qid, []):
                    if self.of(t, cid)[0] == t:
                        self.needed[t, cid] = min(tier, self.needed.get((t, cid), tier), key=rank)
        for t in (t for t in TRACKS if t in self.map):
            n = len(self.r.rows)
            self.read_places(t)
            if t not in self.tracks:
                del self.r.rows[n:]            # a base track: only its places count here
        for t in self.tracks:
            if t in self.map:
                self.track(t)
            else:
                self.r.add("K6", t, "", "tracks", "the map does not have this track yet")
        return self.r


# ------------------------------------------------------------------ in and out

def no_twins(pairs: list[tuple]) -> dict:
    out = dict(pairs)
    if len(out) != len(pairs):
        keys = [k for k, _ in pairs]
        raise ValueError(f"the key {next(k for k in keys if keys.count(k) > 1)!r} is there twice")
    return out


def check(doc, w: World, tracks: tuple[str, ...]) -> tuple[Report, Checker | None]:
    r = Report()
    if not check_shape(doc, w, tracks, r):
        return r, None
    c = Checker(doc, w, tracks)
    return c.run(), c


def show(r: Report, c: Checker | None, tracks: tuple[str, ...], brief: bool) -> None:
    """The audit's work list, per track and tier. K1 stands once per idea, at the tier whose text should
    explain it, with every question that waits for it."""
    for row in (x for x in r.rows if x["check"] == "map"):
        print(f"FAIL [map] {row['track'] + ' ' if row['track'] else ''}{row['where']}: {row['text']}")
    for t in tracks:
        mine = [x for x in r.rows if x["track"] == t and x["check"] != "map"]
        waits = [x for x in mine if x["kind"] == "book"]
        if mine:
            print(f"\n== {t}: {len(mine) - len(waits)} " + ("FAILURES" if t in HARD else "notices, work for the audit"))
        if waits:
            print(f"  book: {len(waits)} places wait for their text (K2, until `final`)")
        for tier in ("", *TIERS, "book"):
            rows = [x for x in mine if x["tier"] == tier and x["kind"] != "book"]
            ideas: dict[tuple, list[str]] = {}
            for x in mine:
                if x["check"] == "K1" and x["fix"].split(":")[0].split()[-1] == tier:
                    ideas.setdefault((x["concept"], x["fix"], x["text"].partition(", ")[2]), []).append(x["where"])
            if rows or ideas:
                names = [x["check"] for x in rows]
                print(f"  -- {tier or 'track'}: {', '.join(f'{k} {names.count(k)}' for k in sorted(set(names))) or 'to explain'}")
            if brief:
                continue
            for (cid, fix, now), where in sorted(ideas.items(), key=lambda kv: -len(kv[1])):
                print(f"     K1 {cid}: {now} -> {fix}, for {', '.join(where)}")
            for x in rows:
                if x["check"] != "K1":
                    print(f"     {x['check']} {x['where']}: {x['text']}" + (f" -> {x['fix']}" if x["check"] == "K3" else ""))
    if c and c.missing_base:
        print(f"\nnot checked: concepts of {', '.join(sorted(c.missing_base))}, which this map does not have")


# ------------------------------------------------------------------ the check has teeth (L-32)



def reading_errors(w: World) -> list[str]:
    """How the texts are read: a lesson ends at its `---`, and which signs and words of a key or a text count."""
    out, cut = [], 0
    for t in TRACKS:
        for tier in CORE_TIERS:
            n, lines = w.lessons[t][tier].count("\n") + 1, (CONTENT / t / f"tier-{tier}.md").read_text(encoding="utf-8").split("\n")
            cut += n < len(lines)
            if any(re.match(r"---+\s*$", x) for x in lines[:n]):
                out.append(f"{t} {tier}: text below `---` counts as an explanation")
    if not cut:
        out.append("no lesson is cut at its `---`")
    for track, code, token, want in (
            ("cpp", "// static_cast<int> here\nint x = 1;", "static_cast", False), ("cpp", "/* a\n / b */ int x = 1;", "/", False),
            ("cpp", 'f("// no comment"); static_cast<int>(y);', "static_cast", True), ("cpp", "x = 7 / 2; // it's cut", "/", True),
            ("cpp", "float x = 0.5f + 1.f;", ".", False), ("cpp", "x = 1e-6f;", "-", False), ("cpp", "v.size()", ".", True),
            ("python", "x = 1  # a / b", "/", False), ("python", "x = '#' + str(a / b)", "/", True), ("python", '"""a / b"""', "/", False),
            ("sql", "SELECT 1 -- a / b", "/", False), ("sql", "SELECT 'it''s -- ' || a / b", "/", True),
            ("javascript", "x = `a / b`;", "/", False), ("javascript", "x = `a ${b / c}`;", "/", True),
            ("javascript", "x = `a ${b}`;", "${", True), ("javascript", "x = 1; // a => b", "=>", False),
            ("rust", "let x = 0.5; // a.len()", ".", False), ("rust", "a.1.max(b)", ".", True), ("rust", "for i in 0..5 {}", "..", True),
            ("rust", "f().await", ".", False), ("rust", "f().await", ".await", True), ("rust", "fn f<'a>(x: &'a str) { x.len() }", ".", True)):
        if has_token(bare_code(code, track), token, track) != want:
            out.append(f"K5: {token!r} in the {track} key {code!r} must {'count' if want else 'not count'}")
    for word, text, want in (("bind", "a name bound to it", True), ("bind", "the bounds check", False), ("parse", "parsing", True), ("macro", "macros", True)):
        if bool(word_rx(word).search(text)) != want:
            out.append(f"K7: {word!r} must {'be' if want else 'not be'} found in {text!r}")
    return out


def joint_cases(doc: dict, w: World) -> list[tuple]:
    """What only the whole map can show: (what, change, rows, tracks). The seams between C++, CUDA and HIP, and for
    each track that a changed lesson, a missing line and a token without its idea are seen there too, not only in C++."""
    def forget(home: str, cid: str):
        def change(d: dict, w2: World) -> None:
            d["tracks"][home][cid]["taught"] = []
        return change

    def only_later(d: dict, w2: World) -> None:
        master = next(c for c in d["tracks"]["cuda"].values() if c["tier"] == "master" and c["taught"])     # a true place, too late for HIP
        d["tracks"]["cuda"]["byte-count"].update(tier="master", taught=copy.deepcopy(master["taught"]))

    add = lambda qid, cid: lambda d, w2: d["assumes"][qid].append(cid)
    out = [
        ("4.2: a CUDA beginner item leans on C++ Amateur", add("cuda_beg_05", "cpp:vector"),
         [("K1", "cuda_beg_05", "needs cpp:vector, explained only in cpp")], "cuda", ""),
        ("4.2: a HIP beginner item leans on CUDA", add("hip_beg_05", "cuda:kernel"),
         [("K1", "hip_beg_05", "needs cuda:kernel, explained only in cuda")], "hip", ""),
        ("4.2: a HIP exam question leans on CUDA", add("hip_bx_01", "cuda:kernel"), [("K1", "hip_bx_01", "needs cuda:kernel")], "hip", ""),
        ("L-28: HIP copies an id of C++", lambda d, w2: d["tracks"]["hip"].update({"vector": d["tracks"]["cpp"]["vector"] | {"taught": []}}),
         [("map", "vector", "cpp:vector")], "hip", ""),
        ("4.2: C++ forgets what a HIP question needs", forget("cpp", "declaration"), None, "hip", "cpp:declaration"),
        ("4.2: CUDA forgets what a HIP question needs", forget("cuda", "byte-count"), None, "hip", "cuda:byte-count"),
        ("4.2: CUDA explains it only above the reach of HIP", only_later, None, "hip", "cuda:byte-count"),
        ("K5: `sizeof` without an idea that explains it", lambda d, w2: d["assumes"]["hip_ama_04"].remove("cuda:byte-count"),
         [("K5", "hip_ama_04", "`sizeof`")], "hip", ""),
    ]
    for t in TRACKS:
        # the first idea of a core question that one lesson place alone explains
        for q in (q for q in w.core if q["track"] == t):
            cid = next((c for c in doc["assumes"].get(q["id"], []) if [p["kind"] for p in doc["tracks"][t].get(c, {"taught": []})["taught"]
                                                                       if p["kind"] != "book"] == ["lesson"]), None)
            if cid:
                break
        tier, _, head = next(p for p in doc["tracks"][t][cid]["taught"] if p["kind"] == "lesson")["ref"].partition("#")

        def empty(d: dict, w2: World, t=t, tier=tier, head=head) -> None:
            gone = {n for n, _ in w2.lesson_parts(t, tier)[head]}
            w2.lessons[t][tier] = "\n".join("" if n in gone else x for n, x in enumerate(w2.lessons[t][tier].split("\n"), 1))

        out.append((f"{t}: the text of {tier}#{head} is gone", empty,
                    [("K2", f"{tier}#{head}", f"should explain {cid}"), ("K1", q["id"], f"needs {cid},")], t, ""))
        for qid in (next(q["id"] for q in reversed(w.core) if q["track"] == t), w.items[t]["items"][0]["id"], w.exam[t][0]["id"]):
            out.append((f"{t}: {qid} is not mapped", lambda d, w2, qid=qid: d["assumes"].pop(qid), [("K6", qid, "no line")], t, ""))
        # the first question whose key has a token that one listed idea alone answers for
        def alone(q: dict, cid: str, t=t) -> str:
            code, own = bare_code(q["key"], t), doc["tracks"][t]
            return next((x for x in own.get(cid, {}).get("tokens", []) if has_token(code, x, t)
                         and not any(x in own.get(c, {}).get("tokens", []) for c in doc["assumes"][q["id"]] if c != cid)), "")
        qid, cid, token = next(((q["id"], c, alone(q, c)) for q in w.core if q["track"] == t and 3 < len(doc["assumes"].get(q["id"], [])) < 10
                                for c in doc["assumes"][q["id"]] if alone(q, c)), ("-", "", ""))
        out.append((f"{t}: {qid} has `{token}` and does not list {cid}", lambda d, w2, qid=qid, cid=cid: cid and d["assumes"][qid].remove(cid),
                    [("K5", qid, f"`{token}`" if cid else "no idea of this track has a `tokens` that a key needs")], t, ""))
    rows = []
    for what, change, want, t, cid in out:
        if want is None:            # each question of the track that lists the idea
            want = [("K1", q["id"], f"needs {cid},") for q in w.core if q["track"] == t and cid in doc["assumes"].get(q["id"], [])]
            if not want:
                want = [("K1", "-", f"no {t} question lists {cid}: choose another idea for this case")]
        rows.append((what, change, want, (t,)))
    return rows


def selftest(doc: dict, w: World) -> list[str]:
    """Each rule must be red on a copy with one change, in the C++ part of the map; `hard` is on for the
    copies, so a notice counts as the failure that it will be after the audit. Then joint_cases()."""
    cpp = ("cpp",)
    lesson = lambda w2: w2.lessons["cpp"]["introductory"]

    def cut_asking(d: dict, w2: World) -> None:
        text = lesson(w2)
        a = text.index("# ASKING QUESTIONS")
        b = text.find("\n# ", a)
        w2.lessons["cpp"]["introductory"] = text[:a] + (text[b + 1:] if b >= 0 else "")

    def drop_places(d: dict, w2: World, cid: str, kinds: tuple[str, ...] = ("page", "beg", "lesson")) -> None:
        e = d["tracks"]["cpp"][cid]
        e["taught"] = [p for p in e["taught"] if p["kind"] not in kinds]

    def cut_asking_and_places(d: dict, w2: World) -> None:
        cut_asking(d, w2)
        for cid, e in d["tracks"]["cpp"].items():
            if any(p["ref"] == "introductory#ASKING QUESTIONS" for p in e["taught"]):
                drop_places(d, w2, cid)

    def change_probe_word(d: dict, w2: World) -> None:
        word = next(p for p in d["tracks"]["cpp"]["static-cast"]["taught"] if p["kind"] == "lesson")["probe"].split()[-1]
        w2.lessons["cpp"]["introductory"] = re.sub(rf"\b{re.escape(word)}\b", "x" + word, lesson(w2))

    def move_page(d: dict, w2: World) -> None:
        next(p for p in w2.items["cpp"]["pages"] if p["id"] == "cpp_beg_r3")["before"] = 9

    def drop_items_concept(d: dict, w2: World, cid: str) -> None:
        for i in w2.items["cpp"]["items"]:
            i["concepts"], i["assumes"] = ([c for c in i[k] if c != cid] for k in ("concepts", "assumes"))
            d["assumes"][i["id"]] = [c for c in d["assumes"][i["id"]] if c != cid]

    def hint(d: dict, w2: World, qid: str, text: str) -> None:
        next(q for q in w2.core if q["id"] == qid)["hints"][-1] += text

    def ask(d: dict, w2: World, qid: str, text: str) -> None:
        next(q for q in w2.core if q["id"] == qid)["prompt"] += text

    def full_and_untaught(d: dict, w2: World) -> None:
        """L-29 excuses a full list only from ideas that something explains."""
        drop_places(d, w2, "static-cast")
        d["assumes"]["cpp_intro_09"] = [c for c in d["tracks"]["cpp"] if "tokens" not in d["tracks"]["cpp"][c]][:10]

    a = lambda d, q: d["assumes"][f"cpp_{q}"]
    entry = lambda d, c: d["tracks"]["cpp"][c]
    # (what, change, the rows that must appear: check, where, a piece of the text)
    cases = [
        ("L-32: the ASKING QUESTIONS section is gone", cut_asking, [("map", "comparison", "no lesson 'introductory#ASKING QUESTIONS'")]),
        ("L-32: the section and its places are gone", cut_asking_and_places,
         [("K1", "cpp_intro_07", "needs comparison,"), ("K1", "cpp_intro_10", "needs comparison,")]),
        ("L-32: page 3 comes after item 8", move_page, [("K3", "cpp_beg_07", "needs variable-use"), ("K3", "cpp_beg_08", "needs assignment")]),
        ("L-32: static-cast is not listed", lambda d, w2: a(d, "intro_09").remove("static-cast"), [("K5", "cpp_intro_09", "`static_cast`")]),
        ("L-32: a word of a probe changes in the lesson", change_probe_word,
         [("K2", "introductory#DIVIDING", "static-cast"), ("K1", "cpp_intro_09", "needs static-cast")]),
        ("E64: only the book explains `variable`", lambda d, w2: drop_places(d, w2, "variable"),
         [("K1", "cpp_intro_01", "needs variable, explained nowhere"), ("K1", "cpp_beg_04", "needs variable")]),
        ("L-30: an empty `taught`", lambda d, w2: entry(d, "variable").update(taught=[]), [("K1", "cpp_intro_01", "needs variable")]),
        ("K1: a lesson of a later tier does not count", lambda d, w2: a(d, "intro_01").append("constexpr"),
         [("K1", "cpp_intro_01", "explained only in master#WORK FOR THE COMPILER")]),
        ("K1: an exam question", lambda d, w2: a(d, "bx_01").append("constexpr"), [("K1", "cpp_bx_01", "explained only in master#WORK FOR THE COMPILER")]),
        ("K2: `tier` is not the first place", lambda d, w2: entry(d, "int").update(tier="amateur"), [("K2", "int", "`tier` says amateur")]),
        ("K2: a page explains more than the map says", lambda d, w2: drop_places(d, w2, "type", ("page",)), [("K2", "cpp_beg_r2", "explains type")]),
        ("K3: the `why` of an item comes too late for the item", lambda d, w2: entry(d, "newline").update(
            taught=[{"kind": "beg", "ref": "cpp_beg_03", "probe": "will start on a fresh line"}]), [("K3", "cpp_beg_03", "needs newline")]),
        ("K4: no item needs what a page explains", lambda d, w2: drop_items_concept(d, w2, "assignment"),
         [("K4", "assignment", "no tier item")]),
        ("K4: no exam question needs it", lambda d, w2: [d["assumes"][i["id"]].remove("newline") for i in w2.exam["cpp"]
                                                         if "newline" in d["assumes"][i["id"]]], [("K4", "newline", "no exam question")]),
        ("K6: a question without its line", lambda d, w2: d["assumes"].pop("cpp_mas_10"), [("K6", "cpp_mas_10", "no line")]),
        ("K6: an exam question without its line", lambda d, w2: d["assumes"].pop("cpp_bx_36"), [("K6", "cpp_bx_36", "no line")]),
        ("K6: 49 core questions", lambda d, w2: w2.core.remove(next(q for q in w2.core if q["id"] == "cpp_exp_05")) or d["assumes"].pop("cpp_exp_05"),
         [("K6", "core", "49 of this kind")]),
        ("K6: the map leaves out what the item's file lists", lambda d, w2: a(d, "beg_04").remove("name"), [("K6", "cpp_beg_04", "also lists name")]),
        ("K7: jargon in a prompt", lambda d, w2: ask(d, w2, "cpp_intro_01", " Parse it."), [("K7", "cpp_intro_01", "prompt says 'Parse'")]),
        ("K7: jargon in a hint", lambda d, w2: hint(d, w2, "cpp_intro_01", " Parse it."), [("K7", "cpp_intro_01", "says 'Parse'")]),
        ("7.3: a jargon word without its line", lambda d, w2: d["jargon"].pop("bind"), [("map", "jargon bind", "7.3")]),
        ("K7: jargon in a lesson above its explanation", lambda d, w2: w2.lessons["cpp"].update(introductory=lesson(w2).replace(
            "\n", "\n  Narrowing is bad.\n", 1)), [("K7", "lesson", "line 2 says 'Narrowing', which")]),
        ("L-25: a concept nobody needs", lambda d, w2: d["tracks"]["cpp"].update({"spare-idea": {"label": "a spare", "tier": "master", "taught": []}}),
         [("L25", "spare-idea", "no question")]),
        ("a place that does not exist", lambda d, w2: entry(d, "int")["taught"][0].update(ref="cpp_beg_r9"), [("map", "int", "no page 'cpp_beg_r9'")]),
        ("a book section that does not exist", lambda d, w2: entry(d, "int")["taught"][-1].update(ref="beg.integers"), [("map", "int", "no book")]),
        ("L-24: a probe of one word", lambda d, w2: entry(d, "int")["taught"][0].update(probe="int"), [("map", "int", "at least two of the words")]),
        ("a book section that is written, and an empty probe", lambda d, w2: entry(d, "int")["taught"][-1].update(probe=""), [("map", "int", "at least two")]),
        ("an unknown id", lambda d, w2: a(d, "intro_01").append("intt"), [("map", "cpp_intro_01", "unknown concept 'intt'")]),
        ("L-26: a bad id", lambda d, w2: d["tracks"]["cpp"].update({"Big_Idea": entry(d, "int")}), [("map", "Big_Idea", "L-26")]),
        ("L-28: a copied id", lambda d, w2: d["tracks"].setdefault("cuda", {}).update({"for-loop": entry(d, "nullptr") | {"taught": []}}),
         [("map", "for-loop", "cpp:for-loop")]),
        ("a place in a book that does not build on this track", lambda d, w2: entry(d, "int")["taught"].append({"kind": "book", "ref": "python:beg.names", "probe": ""}),
         [("map", "int", "no book 'python:beg.names'")]),
        ("a place in a section that the CUDA book does not have", lambda d, w2: (w2.sections.update(cuda=[*w2.sections.get("cuda", []), "beg.gpu"]), entry(d, "int")["taught"].append(
            {"kind": "book", "ref": "cuda:beg.gpus", "probe": ""})), [("map", "int", "no book 'cuda:beg.gpus'")]),
        ("a written section of the CUDA book, and an empty probe", lambda d, w2: (w2.sections.update(cuda=[*w2.sections.get("cuda", []), "beg.gpu"]), w2.prose.update({"cuda:beg.gpu": "Text."}),
            entry(d, "int")["taught"].append({"kind": "book", "ref": "cuda:beg.gpu", "probe": ""})), [("map", "int", "at least two")]),
        ("a finished CUDA book that does not explain it", lambda d, w2: (w2.sections.update(cuda=[*w2.sections.get("cuda", []), "beg.gpu"]), w2.prose.update({"cuda:beg.gpu": "Text."}), w2.final.update(cuda=True),
            entry(d, "int")["taught"].append({"kind": "book", "ref": "cuda:beg.gpu", "probe": "whole numbers"})), [("K2", "cuda:beg.gpu", "'whole numbers'")]),
        ("L-28: a concept of a track out of reach", lambda d, w2: a(d, "intro_01").append("python:print"), [("map", "cpp_intro_01", "cannot name a concept of 'python'")]),
        ("L-29: two ids", lambda d, w2: d["assumes"].update(cpp_int_01=["struct", "float"]), [("map", "cpp_int_01", "lists 2 concepts")]),
        ("L-29: eleven ids", lambda d, w2: d["assumes"].update(cpp_int_01=list(d["tracks"]["cpp"])[:11]), [("map", "cpp_int_01", "lists 11 concepts")]),
        ("K5: ten ids are full, but the idea of the token is explained nowhere", full_and_untaught,
         [("K5", "cpp_intro_09", "`static_cast`")]),
        ("a place that is named twice", lambda d, w2: entry(d, "int")["taught"].append(dict(entry(d, "int")["taught"][0])), [("map", "int", "twice")]),
        ("a label of one character", lambda d, w2: entry(d, "int").update(label="x"), [("map", "int", "2-90 characters")]),
        ("a label of 91 characters", lambda d, w2: entry(d, "int").update(label="x" * 91), [("map", "int", "2-90 characters")]),
        ("a concept that is listed twice", lambda d, w2: a(d, "intro_01").append(a(d, "intro_01")[0]), [("map", "cpp_intro_01", "twice")]),
        ("a question that does not exist", lambda d, w2: d["assumes"].update(cpp_intro_11=["int", "name", "type"]), [("map", "cpp_intro_11", "no question")]),
        ("another reach than LEARNING.md 4.2", lambda d, w2: d.update(reach={}), [("map", "reach", "4.2")]),
    ]
    out = []
    base_doc, base_w = copy.deepcopy(doc), copy.deepcopy(w)
    clean = {(x["check"], x["where"], x["text"]) for x in check(base_doc, base_w, cpp)[0].rows}
    if any(k == "map" for k, _, _ in clean) or any(k == "K1" and "needs comparison" in text for k, _, text in clean):
        out.append("the lesson must have a sound ASKING QUESTIONS section that explains `comparison`")
    cases = [(*case, cpp) for case in cases]
    before = {cpp: clean}
    if set(TRACKS) <= set(doc["tracks"]):
        cases += joint_cases(doc, w)
        before |= {(t,): {(x["check"], x["where"], x["text"]) for x in check(base_doc, base_w, (t,))[0].rows} for t in TRACKS if t != "cpp"}
    for what, change, want, on in cases:
        d, w2 = copy.deepcopy(base_doc), copy.deepcopy(base_w)
        change(d, w2)
        red = [(x["check"], x["where"], x["text"]) for x in check(d, w2, on)[0].errors(hard=on)]
        new = [x for x in red if x not in before[on]]
        out += [f"{what}: must be red with [{k}] {where} ... {text!r}, got {new[:4]}" for k, where, text in want
                if not any(k == a and where == b and text in c for a, b, c in new)]
    if any(x["check"] != "map" for x in check(doc, w, cpp)[0].errors(hard=())):
        out.append("L-31: a notice of a track before its audit must not fail")
    try:
        json.loads('{"a": 1, "a": 2}', object_pairs_hook=no_twins)
        out.append("a key that stands twice must be red")
    except ValueError:
        pass
    out += reading_errors(w)
    print(f"concept_check self-test: {len(cases)} broken copies" + (", all red" if not out else ""))
    return out


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description="Check src/content/concepts.json against the texts (E64).")
    p.add_argument("--track", default=",".join(TRACKS), help="comma-separated tracks")
    p.add_argument("--map", type=Path, default=CONTENT / "concepts.json", help="another concepts.json")
    p.add_argument("--json", type=Path, help="write all rows, for the audit's work list")
    p.add_argument("--brief", action="store_true", help="only the counts per tier")
    a = p.parse_args()
    tracks = tuple(t for t in TRACKS if t in a.track.split(","))
    if len(tracks) != len(a.track.split(",")):
        p.error(f"--track takes names of {', '.join(TRACKS)}")
    try:
        doc = json.loads(a.map.read_text(encoding="utf-8"), object_pairs_hook=no_twins)
    except (OSError, ValueError) as e:
        print(f"FAIL [map] {a.map}: {e}")
        return 1
    w = World()
    r, c = check(doc, w, tracks)
    show(r, c, tracks, a.brief)
    if a.json:
        a.json.write_text(json.dumps(r.rows, indent=1, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    n, book = len(r.errors()), sum(x["kind"] == "book" for x in r.rows)
    ids = [q for t in tracks if c for q in c.ids_of(t) if q in doc["assumes"]]
    beg, pool = sum("_beg_" in q for q in ids), sum("_bx_" in q for q in ids)
    print(f"\nconcept_check: {f'RED, {n} errors' if n else 'ok'}; {len(r.rows) - n - book} notices, {book} book places wait; mapped: "
          f"{len(ids) - beg - pool} core + {beg} tier + {pool} exam questions of {', '.join(tracks)}")
    broken = selftest(doc, w) if a.track == p.get_default("track") and c and "cpp" in doc["tracks"] else []
    for line in broken:
        print(f"FAIL [selftest] {line}")
    return bool(n or broken)


if __name__ == "__main__":
    sys.exit(main())
