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
      Introductory lesson above the line that explains it
  L25 every concept is needed by a question, or has a place in the book

They are notices for a track until its audit chunk is merged (HARD, L-31): the list of notices is the
work of the audit. A map that is broken is an error at once [map]: its shape, the form of an id
(L-26), a place or an id that does not exist, a copied id (L-28), 3-10 ids for a core question (L-29).

Usage: python3 tests/concept_check.py [--track cpp,cuda] [--map FILE] [--json FILE] [--brief]
Exit 0 clean (notices allowed), 1 errors, 2 usage. Needs node, which reads the question bank.
"""
from __future__ import annotations

import argparse
import bisect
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

# Tracks whose audit chunk is merged: K1-K7 are failures there (L-31). Chunks 10 and 11 add theirs.
HARD: tuple[str, ...] = ()

# 4.2: the last tier of another track that a question may lean on. `reach` in concepts.json says the same.
REACH = {"cuda": {"beginner": {"cpp": "introductory"}, "core": {"cpp": "intermediate"}},
         "hip": {"beginner": {"cpp": "introductory"}, "core": {"cuda": "intermediate", "cpp": "intermediate"}}}
BASES = {t: tuple(REACH.get(t, {}).get("core", {})) for t in TRACKS}

# L-28: ids that two tracks of one family explain, by name. A pair that is not here is a copy.
REPEATED = {
    ("cpp", "cuda"): {"pointer", "task-words", "thread"},       # a C++ thread and a GPU thread are two ideas
    ("cpp", "hip"): {"pointer", "task-words", "thread"},
    # what the HIP beginner tier teaches again, for a learner who never did CUDA
    ("cuda", "hip"): {"cpu-gpu", "thread", "kernel", "same-code", "global", "data-row", "pointer", "block", "grid",
                      "host-device", "launch-read", "block-index", "thread-index", "block-size", "grid-size", "component",
                      "global-index", "task-words"},
}
ID = re.compile(r"[a-z][a-z0-9-]{1,23}")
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
                            self.prose[f"{t}:{m.group(1)}"] = part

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
    before = item["prompt"].split("\n")
    for step in item.get("steps", []):
        before += [f"{a} {b}" for a, b in step["parts"]]
    return before, [item.get("why", "")]


# ------------------------------------------------------------------ tokens and words (K5, K7)

OPERATORS = sorted("<<< >>> <<= >>= ... ..= <=> === !== -> => ++ -- && || << >> <= >= == != += -= *= /= %= :: ?. ?? ** .. "
                   "+ - * / % < > = ! & | ^ ~ ? : ; , . ( ) [ ] { } @ #".split(), key=len, reverse=True)
LEX = re.compile("|".join(map(re.escape, OPERATORS)))


def bare_code(key: str, track: str) -> str:
    """The key with its texts emptied, so that no word inside quotes counts as code."""
    key = re.sub(r'"(?:\\.|[^"\\\n])*"', '""', key)
    return re.sub(r"'(?:\\.|[^'\\])'" if track == "rust" else r"'(?:\\.|[^'\\\n])*'", "''", key)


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
    """A jargon word in its common forms: parse, parses, parsed, parsing; macro, macros."""
    forms = f"{re.escape(word[:-1])}(?:e|es|ed|er|ing|ion)" if word[-1] == "e" else f"{re.escape(word)}(?:s|es|ed|ing)?"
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

    def errors(self) -> list[dict]:
        return [r for r in self.rows if r["check"] == "map" or r["track"] in HARD and r["kind"] != "book"]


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
                bad(t, cid, "a concept id is 2-24 small letters, digits and hyphens, and starts with a letter (L-26)")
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
                refs = {"page": pages, "beg": items, "lesson": heads, "book": set(w.sections.get(t, ()))}.get(kind)
                if refs is None:
                    bad(t, cid, f"kind {kind!r} must be page, beg, lesson or book")
                elif ref not in refs:
                    near = sorted(h for h in heads if kind == "lesson" and h.startswith(ref.partition("#")[0] + "#"))
                    bad(t, cid, f"no {kind} {ref!r} in {t}" + (f"; the lesson has {', '.join(near)}" if near else ""))
                elif len(probe.split()) < 2 and (probe or kind != "book" or f"{t}:{ref}" in w.prose):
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
    for word, cids in doc.get("jargon", {}).items():
        cids = [cids] if isinstance(cids, str) else cids
        if not isinstance(cids, list) or not cids or not all(isinstance(c, str) and ID.fullmatch(c) for c in cids):
            bad("", f"jargon {word}", "names a concept id, or a list of them")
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

    def read_places(self, t: str) -> None:
        """The places of a track whose text holds the probe (K2). `pos` orders the beginner tier: the page
        before item 4 is 3.5, the prompt of item 4 is 4, its `why` 4.2."""
        w, out = self.w, {}
        before = {p["id"]: p["before"] for p in w.items[t]["pages"]}
        order = {i["id"]: (k, i) for k, i in enumerate(w.items[t]["items"], 1)}
        holds = lambda lines, probe: Text(lines, w.strip).find(probe) >= 0
        for cid, e in self.map[t].items():
            real = []
            for p in e["taught"]:
                kind, ref, probe, found = p["kind"], p["ref"], p["probe"], None
                tier = {"page": "beginner", "beg": "beginner", "lesson": ref.partition("#")[0]}.get(kind, "")
                if kind == "page" and holds(w.pages[t][ref].split("\n"), probe):
                    found = {"pos": before[ref] - 0.5}
                elif kind == "beg":
                    k, item = order[ref]
                    first, after = item_texts(item)
                    found = {"pos": k} if holds(first, probe) else {"pos": k + 0.2} if holds(after, probe) else None
                elif kind == "lesson":
                    lines = w.lesson_parts(t, tier)[ref.partition("#")[2]]
                    at = Text([x for _, x in lines], w.strip).find(probe)
                    found = {"line": lines[at][0]} if at >= 0 else None
                elif kind == "book":
                    text = w.prose.get(f"{t}:{ref}")
                    found = {} if text is not None and holds(text.split("\n"), probe) else None
                if found is not None:
                    real.append({"kind": kind, "ref": ref, "tier": tier, **found})
                else:
                    self.r.add("K2", t, tier or "book", ref, f"the text does not hold {probe!r}, which should explain {cid}" if probe
                               else f"not written yet, will explain {cid}", concept=cid, fix=ref,
                               kind="book" if kind == "book" and not w.final.get(t) else "")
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

    def explained(self, t: str, tier: str, cid: str, *, until: float = 99) -> bool | None:
        """Is there a real place inside the terminal, in reach? None: the base track is not in this map."""
        home, bare = self.of(t, cid)
        if home not in self.places:
            self.missing_base.add(home)
            return None
        last = tier if home == t else REACH[t]["beginner" if tier == "beginner" else "core"].get(home)
        return last is not None and any(
            p["tier"] and rank(p["tier"]) <= rank(last) and (tier != "beginner" or home != t or p["pos"] <= until)
            for p in self.places[home].get(bare, []))

    def where_now(self, t: str, cid: str) -> str:
        home, bare = self.of(t, cid)
        inside = [f"{home} {p['ref']}" if home != t else p["ref"] for p in self.places[home].get(bare, []) if p["tier"]]
        book = next((p["ref"] for p in self.map[home].get(bare, {}).get("taught", []) if p["kind"] == "book"), None)
        return "explained only in " + ", ".join(inside) if inside else \
            "explained nowhere in the terminal" + (f" (home in the book: {book})" if book else "")

    def needs(self, t: str, tier: str, qid: str, listed: list[str], until: float = 99) -> None:
        for cid in listed:
            if self.explained(t, tier, cid, until=until) is False:
                late = until < 99 and self.of(t, cid)[0] == t and self.explained(t, tier, cid)
                fix = "a page or an earlier item of the beginner tier" if tier == "beginner" else f"lesson {tier}, before the question"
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
        # question that does not list it hides a gap. What is in reach need not be listed for each loop and dot.
        for q in (q for q in core if q["id"] in self.assumes):
            code, hits = bare_code(q["key"], t), {}
            for home in (t, *BASES[t]):
                for cid, e in self.map.get(home, {}).items():
                    full = cid if home == t else f"{home}:{cid}"
                    if home != t and self.explained(t, q["tier"], full):
                        continue
                    for token in e.get("tokens", []):
                        if has_token(code, token, t):
                            hits.setdefault(token, []).append(full)
            for token, cids in hits.items():
                if not set(cids) & set(listed(q)):
                    r.add("K5", t, q["tier"], q["id"], f"the key has `{token}`, so it needs {' or '.join(cids)}",
                          concept=cids[0], fix="concepts.json")

        self.words(t, [q for q in core if q["tier"] == "introductory"])
        used = {self.of(t2, c) for t2 in TRACKS for q in self.ids_of(t2) for c in self.assumes.get(q, [])}
        for cid, e in concepts.items():
            if (t, cid) not in used and not any(p["kind"] == "book" for p in e["taught"]):
                r.add("L25", t, e["tier"], cid, "no question, item or book section needs it", concept=cid, fix="concepts.json")

    def words(self, t: str, intro: list[dict]) -> None:
        """K7."""
        for q in (q for q in intro if q["id"] in self.assumes):
            bare = {self.of(t, c)[1] for c in self.assumes[q["id"]]}
            for name, text in [("prompt", q["prompt"]), *((f"hint {k}", h) for k, h in enumerate(q["hints"], 1))]:
                for word, cids in self.jargon.items():
                    m = None if word in LESSON_ONLY or bare & set(cids) else word_rx(word).search(self.w.strip(text))
                    if m:
                        self.r.add("K7", t, "introductory", q["id"], f"{name} says {m.group(0)!r}, and {' or '.join(cids)} "
                                   "is not in its `assumes`", concept=cids[0], fix="plain words, or list the concept")
        lines = self.w.lessons[t]["introductory"].split("\n")
        for word, cids in self.jargon.items():
            homes = [c for c in cids if c in self.map[t]] + [f"{b}:{c}" for b in BASES[t] for c in cids if c in self.map.get(b, {})]
            if any(self.explained(t, "beginner", c) for c in homes):
                continue
            told = [p["line"] for c in homes if ":" not in c for p in self.places[t][c] if p["tier"] == "introductory"]
            limit = min(told, default=len(lines) + 1)
            for n, line in enumerate(lines, 1):
                m = word_rx(word).search(self.w.strip(line)) if n < limit and not line.startswith("# ") else None
                if m:
                    self.r.add("K7", t, "introductory", "lesson", f"line {n} says {m.group(0)!r}, which "
                               + (f"only line {limit} explains" if told else "the lesson does not explain"),
                               concept=(homes or cids)[0], fix="lesson introductory")
                    break

    def run(self) -> Report:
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
            if rows:
                names = [x["check"] for x in rows]
                print(f"  -- {tier or 'track'}: {', '.join(f'{k} {names.count(k)}' for k in sorted(set(names)))}")
            for x in rows if not brief else ():
                print(f"     {x['check']} {x['where']}: {x['text']}" + (f" -> {x['fix']}" if x["check"] in ("K1", "K3") else ""))
    if c and c.missing_base:
        print(f"\nnot checked: concepts of {', '.join(sorted(c.missing_base))}, which this map does not have")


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
    r, c = check(doc, World(), tracks)
    show(r, c, tracks, a.brief)
    if a.json:
        a.json.write_text(json.dumps(r.rows, indent=1, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    n = len(r.errors())
    ids = [q for t in tracks if c for q in c.ids_of(t)]
    print(f"\nconcept_check: {f'RED, {n} errors' if n else 'ok'}; {len(r.rows) - n} notices; "
          f"{sum(q in doc['assumes'] for q in ids) if c else 0} of {len(tracks) * sum(COUNTS.values())} questions mapped; {', '.join(tracks)}")
    return bool(n)


if __name__ == "__main__":
    sys.exit(main())
